<?php

namespace Tests\Feature;

use App\Mail\ContactEnquiryReceived;
use App\Mail\SubscriptionConfirmedMail;
use App\Mail\SubscriptionVerificationMail;
use App\Mail\UnsubscribeConfirmedMail;
use App\Models\ContactEnquiry;
use App\Models\EmailSubscriber;
use App\Models\OrganisationDetail;
use App\Models\SocialMediaLink;
use App\Models\SubscriptionCategory;
use App\Models\User;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Tests\TestCase;

class OrganisationAndEngagementTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // Ensure default organisation detail state
        OrganisationDetail::updateOrCreate(
            ['id' => 1],
            [
                'org_name' => 'Open Civic AI Lab Kenya',
                'official_email' => 'info@civicwatch.ke',
                'primary_phone' => '+254 20 123 4567',
                'country' => 'Kenya',
                'city' => 'Nairobi',
                'is_public' => true,
            ]
        );
    }
    /**
     * Verify public organisation details endpoint returns database-driven information.
     */
    public function test_organisation_details_public_endpoint(): void
    {
        $response = $this->getJson('/api/organisation/details');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'org_name' => 'Open Civic AI Lab Kenya',
                    'official_email' => 'info@civicwatch.ke',
                    'country' => 'Kenya',
                    'city' => 'Nairobi',
                    'is_public' => true,
                ]
            ]);
    }

    /**
     * Verify dynamic social media links endpoint returns active links in display order.
     */
    public function test_social_media_links_public_endpoint(): void
    {
        $response = $this->getJson('/api/social-links');

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
            ]);

        $links = $response->json('data');
        $this->assertNotEmpty($links);

        $platforms = array_column($links, 'platform');
        $this->assertContains('x', $platforms);
        $this->assertContains('linkedin', $platforms);
        $this->assertContains('youtube', $platforms);
        $this->assertContains('github', $platforms);

        // Verify inactive links are not included
        $inactiveLink = SocialMediaLink::create([
            'platform' => 'pinterest',
            'url' => 'https://pinterest.com/civicwatchke',
            'display_label' => 'Pinterest',
            'is_active' => false,
            'display_order' => 99,
        ]);

        $freshResponse = $this->getJson('/api/social-links');
        $freshPlatforms = array_column($freshResponse->json('data'), 'platform');
        $this->assertNotContains('pinterest', $freshPlatforms);

        $inactiveLink->delete();
    }

    /**
     * Verify contact form submission saves enquiry and triggers email notification.
     */
    public function test_contact_form_submission_success_and_notification(): void
    {
        Mail::fake();

        $payload = [
            'full_name' => 'Wanjiku Mwangi',
            'email' => 'wanjiku.mwangi@example.ke',
            'phone' => '+254722001122',
            'subject' => 'Partnership on Grassroots Civic Tech',
            'category' => 'Partnerships and collaboration',
            'message' => 'We are interested in integrating CivicWatch AI alerts into community radio stations in Nakuru.',
            'consent' => true,
        ];

        $response = $this->postJson('/api/contact/submit', $payload);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
            ])
            ->assertJsonStructure([
                'success',
                'reference_number',
                'message',
                'data' => ['reference_number', 'created_at']
            ]);

        $ref = $response->json('reference_number');
        $this->assertStringStartsWith('ENQ-', $ref);

        $this->assertDatabaseHas('contact_enquiries', [
            'reference_number' => $ref,
            'email' => 'wanjiku.mwangi@example.ke',
            'status' => 'NEW',
        ]);

        Mail::assertSent(ContactEnquiryReceived::class, function ($mail) use ($ref) {
            return $mail->enquiry->reference_number === $ref;
        });
    }

    /**
     * Verify contact form validates required fields and explicit consent.
     */
    public function test_contact_form_validation(): void
    {
        $response = $this->postJson('/api/contact/submit', [
            'full_name' => '',
            'email' => 'invalid-email',
            'consent' => false,
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['full_name', 'email', 'subject', 'category', 'message', 'consent']);
    }

    /**
     * Verify double opt-in email subscription flow: intake, verification token, and activation.
     */
    public function test_email_subscription_double_opt_in_flow(): void
    {
        Mail::fake();

        $category = SubscriptionCategory::first();
        $testEmail = 'subscriber_' . uniqid() . '@example.ke';

        // 1. Initial subscription intake
        $subResponse = $this->postJson('/api/subscriptions/subscribe', [
            'email' => $testEmail,
            'category_ids' => [$category->id],
            'consent' => true,
        ]);

        $subResponse->assertStatus(200)
            ->assertJson([
                'success' => true,
                'status' => 'PENDING_VERIFICATION',
            ]);

        $subscriber = EmailSubscriber::where('email', $testEmail)->first();
        $this->assertNotNull($subscriber);
        $this->assertEquals('PENDING_VERIFICATION', $subscriber->status);
        $this->assertNotNull($subscriber->verification_token);
        $this->assertNotNull($subscriber->unsubscribe_token);
        $this->assertTrue($subscriber->consent_given);

        Mail::assertSent(SubscriptionVerificationMail::class, function ($mail) use ($testEmail) {
            return $mail->subscriber->email === $testEmail;
        });

        // 2. Token verification
        $verifyResponse = $this->getJson("/api/subscriptions/verify?token={$subscriber->verification_token}");

        $verifyResponse->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'email' => $testEmail,
                    'status' => 'ACTIVE',
                ]
            ]);

        $subscriber->refresh();
        $this->assertEquals('ACTIVE', $subscriber->status);
        $this->assertNotNull($subscriber->verified_at);
        $this->assertNull($subscriber->verification_token);

        Mail::assertSent(SubscriptionConfirmedMail::class, function ($mail) use ($testEmail) {
            return $mail->subscriber->email === $testEmail;
        });

        // 3. Manage preferences using secure token without login
        $prefResponse = $this->getJson("/api/subscriptions/preferences?token={$subscriber->unsubscribe_token}");
        $prefResponse->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'email' => $testEmail,
                    'status' => 'ACTIVE',
                ]
            ]);

        // 4. Unsubscribe using token without login
        $unsubResponse = $this->postJson('/api/subscriptions/unsubscribe', [
            'token' => $subscriber->unsubscribe_token,
            'reason' => 'Too many emails',
        ]);

        $unsubResponse->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'email' => $testEmail,
                    'status' => 'UNSUBSCRIBED',
                ]
            ]);

        $subscriber->refresh();
        $this->assertEquals('UNSUBSCRIBED', $subscriber->status);
        $this->assertEquals('Too many emails', $subscriber->unsubscribe_reason);
        $this->assertNotNull($subscriber->unsubscribed_at);

        Mail::assertSent(UnsubscribeConfirmedMail::class, function ($mail) use ($testEmail) {
            return $mail->subscriber->email === $testEmail;
        });

        // Cleanup
        $subscriber->delete();
    }

    /**
     * Verify expired verification tokens are rejected.
     */
    public function test_expired_verification_token_is_rejected(): void
    {
        $subscriber = EmailSubscriber::create([
            'email' => 'expired_' . uniqid() . '@example.ke',
            'status' => 'PENDING_VERIFICATION',
            'verification_token' => Str::random(64),
            'verification_token_expires_at' => now()->subDay(),
            'unsubscribe_token' => Str::random(64),
            'consent_given' => true,
        ]);

        $response = $this->getJson("/api/subscriptions/verify?token={$subscriber->verification_token}");
        $response->assertStatus(410);

        $subscriber->delete();
    }

    /**
     * Verify Administrator can update organisation contact and address information.
     */
    public function test_admin_can_manage_organisation_details(): void
    {
        $admin = User::where('role', 'Admin')->first();

        $updatePayload = [
            'org_name' => 'Open Civic AI Lab Kenya (National Hub)',
            'official_email' => 'official@civicwatch.ke',
            'primary_phone' => '+254 20 790 9999',
            'secondary_phone' => '+254 711 000 111',
            'website_url' => 'https://civicwatch.ke',
            'country' => 'Kenya',
            'county' => 'Nairobi',
            'city' => 'Nairobi',
            'physical_address' => 'Civic Innovation Centre, Floor 6',
            'building_street' => 'Kilimani Road',
            'postal_address' => 'P.O. Box 12345',
            'postal_code' => '00100',
            'general_inquiries_email' => 'hello@civicwatch.ke',
            'working_hours' => 'Monday – Friday: 8:30 AM – 4:30 PM',
            'is_public' => true,
        ];

        $response = $this->actingAs($admin)->putJson('/api/admin/organisation-details', $updatePayload);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'data' => [
                    'org_name' => 'Open Civic AI Lab Kenya (National Hub)',
                    'official_email' => 'official@civicwatch.ke',
                ]
            ]);

        // Verify public endpoint reflects updated database values
        $pubResponse = $this->getJson('/api/organisation/details');
        $pubResponse->assertStatus(200)
            ->assertJsonPath('data.org_name', 'Open Civic AI Lab Kenya (National Hub)')
            ->assertJsonPath('data.official_email', 'official@civicwatch.ke');
    }

    /**
     * Verify Administrator can manage social media accounts.
     */
    public function test_admin_can_manage_social_media_accounts(): void
    {
        $admin = User::where('role', 'Admin')->first();

        // 1. Create a new social platform link
        $createResponse = $this->actingAs($admin)->postJson('/api/admin/social-links', [
            'platform' => 'threads',
            'url' => 'https://threads.net/@civicwatchke',
            'display_label' => '@civicwatchke',
            'display_order' => 10,
            'is_active' => true,
        ]);

        $createResponse->assertStatus(201)
            ->assertJson([
                'success' => true,
                'data' => [
                    'platform' => 'threads',
                    'display_label' => '@civicwatchke',
                ]
            ]);

        $linkId = $createResponse->json('data.id');

        // 2. Toggle status
        $this->actingAs($admin)->patchJson("/api/admin/social-links/{$linkId}/toggle-status")
            ->assertStatus(200)
            ->assertJsonPath('data.is_active', false);

        // 3. Delete
        $this->actingAs($admin)->deleteJson("/api/admin/social-links/{$linkId}")
            ->assertStatus(200);
    }

    /**
     * Verify unauthorized users cannot mutate organisation settings or view subscriber lists.
     */
    public function test_unauthorized_users_blocked_from_admin_endpoints(): void
    {
        $citizen = User::where('role', 'Citizen')->first();

        // Guest attempting to access organisation details mutation
        $this->putJson('/api/admin/organisation-details', [
            'org_name' => 'Hacked Org',
            'official_email' => 'hacked@example.com',
            'primary_phone' => '12345',
        ])->assertStatus(401);

        // Citizen attempting to mutate organisation details
        $this->actingAs($citizen)->putJson('/api/admin/organisation-details', [
            'org_name' => 'Hacked Org',
            'official_email' => 'hacked@example.com',
            'primary_phone' => '12345',
        ])->assertStatus(403);

        // Citizen attempting to export subscriber list
        $this->actingAs($citizen)->getJson('/api/admin/subscribers/export')
            ->assertStatus(403);
    }
}

<?php

namespace Tests\Feature;

use App\Models\ContactEnquiry;
use App\Models\EmailSubscriber;
use App\Models\OrganisationSetting;
use App\Models\SocialMediaAccount;
use App\Models\SubscriptionCategory;
use App\Models\User;
use Database\Seeders\ContactAndSocialEngagementSeeder;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class ContactAndPublicEngagementTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
        $this->seed(ContactAndSocialEngagementSeeder::class);
    }

    public function test_public_organisation_contact_endpoint_returns_configured_data(): void
    {
        $response = $this->getJson('/api/organisation/contact');

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.name', 'Open Civic AI Lab')
            ->assertJsonPath('data.official_email', 'info@civicwatch.ke')
            ->assertJsonPath('data.primary_phone', '+254 20 790 3000')
            ->assertJsonPath('data.country', 'Kenya')
            ->assertJsonPath('data.county', 'Nairobi County');

        // Test visibility toggle: when show_phone is disabled, phone is not in public response
        $settings = OrganisationSetting::instance();
        $settings->update(['show_phone' => false]);

        $hiddenResp = $this->getJson('/api/organisation/contact');
        $hiddenResp->assertStatus(200);
        $this->assertArrayNotHasKey('primary_phone', $hiddenResp->json('data'));

        // Restore
        $settings->update(['show_phone' => true]);
    }

    public function test_public_social_media_endpoint_returns_active_ordered_accounts(): void
    {
        $response = $this->getJson('/api/organisation/social-media');

        $response->assertStatus(200)
            ->assertJsonPath('success', true);

        $accounts = $response->json('data');
        $this->assertNotEmpty($accounts);

        // Verify that only active accounts are returned
        $platforms = array_column($accounts, 'platform');
        $this->assertContains('x', $platforms);
        $this->assertContains('linkedin', $platforms);
        $this->assertContains('youtube', $platforms);
        $this->assertContains('instagram', $platforms);
        $this->assertContains('tiktok', $platforms);
        $this->assertContains('facebook', $platforms);
        $this->assertContains('github', $platforms);

        // Inactive accounts seeded with is_active = false should not be present
        $this->assertNotContains('threads', $platforms);
        $this->assertNotContains('pinterest', $platforms);
    }

    public function test_contact_enquiry_submission_and_notification(): void
    {
        $payload = [
            'full_name' => 'Wanjiku Kamau',
            'email' => 'wanjiku@example.ke',
            'phone' => '+254 711 000 111',
            'subject' => 'Partnership Inquiry for Kilifi Civic Lab',
            'category' => 'Partnerships and Collaboration',
            'message' => 'We would like to partner with Open Civic AI Lab on digital rights training in Kilifi County.',
            'privacy_acknowledged' => true,
        ];

        $response = $this->postJson('/api/contact/enquiries', $payload);

        $response->assertStatus(201)
            ->assertJsonPath('success', true);

        $ref = $response->json('data.reference_number');
        $this->assertNotNull($ref);
        $this->assertStringStartsWith('ENQ-', $ref);

        $this->assertDatabaseHas('contact_enquiries', [
            'reference_number' => $ref,
            'email' => 'wanjiku@example.ke',
            'status' => 'NEW',
        ]);
    }

    public function test_email_subscription_double_opt_in_and_unsubscribe_flow(): void
    {
        // 1. Subscribe request
        $subPayload = [
            'email' => 'subscriber.test@example.com',
            'categories' => ['organisational-alerts', 'public-participation'],
            'consent' => true,
        ];

        $subResponse = $this->postJson('/api/subscriptions/subscribe', $subPayload);

        $subResponse->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'PENDING_VERIFICATION');

        $subscriber = EmailSubscriber::where('email', 'subscriber.test@example.com')->first();
        $this->assertNotNull($subscriber);
        $this->assertEquals('PENDING_VERIFICATION', $subscriber->status);
        $this->assertNotNull($subscriber->verification_token);
        $this->assertNotNull($subscriber->unsubscribe_token);
        $this->assertCount(2, $subscriber->categories);

        // 2. Verify token
        $verifyResponse = $this->getJson("/api/subscriptions/verify/{$subscriber->verification_token}");
        $verifyResponse->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'ACTIVE');

        $this->assertEquals('ACTIVE', $subscriber->fresh()->status);
        $this->assertNull($subscriber->fresh()->verification_token);

        // 3. Manage preferences using unguessable unsubscribe token (without login)
        $prefResponse = $this->getJson("/api/subscriptions/manage/{$subscriber->unsubscribe_token}");
        $prefResponse->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.email', 'subscriber.test@example.com');

        // 4. Update preferences
        $allCatIds = SubscriptionCategory::pluck('id')->all();
        $updateResp = $this->postJson("/api/subscriptions/update-preferences/{$subscriber->unsubscribe_token}", [
            'categories' => [$allCatIds[0]],
        ]);
        $updateResp->assertStatus(200)
            ->assertJsonPath('success', true);
        $this->assertCount(1, $subscriber->fresh()->categories);

        // 5. Unsubscribe using token
        $unsubResp = $this->postJson("/api/subscriptions/unsubscribe/{$subscriber->unsubscribe_token}");
        $unsubResp->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'UNSUBSCRIBED');

        $this->assertEquals('UNSUBSCRIBED', $subscriber->fresh()->status);

        // Clean up
        $subscriber->categories()->detach();
        $subscriber->delete();
    }

    public function test_email_subscription_accepts_frontend_numeric_ids_category_ids_and_put_manage_endpoint(): void
    {
        $allCatIds = SubscriptionCategory::active()->orderBy('id')->pluck('id')->all();
        $this->assertNotEmpty($allCatIds);
        $subsetIds = array_slice($allCatIds, 0, min(2, count($allCatIds)));

        // 1. Subscribe with numeric IDs via `categories` (frontend form payload)
        $subResp = $this->postJson('/api/subscriptions/subscribe', [
            'email' => 'frontend.ids.test@example.com',
            'categories' => $subsetIds,
            'consent' => true,
        ]);

        $subResp->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'PENDING_VERIFICATION');

        $subscriber = EmailSubscriber::where('email', 'frontend.ids.test@example.com')->firstOrFail();
        $this->assertCount(count($subsetIds), $subscriber->categories);

        // 2. Subscribe with legacy `category_ids` key
        $legacyResp = $this->postJson('/api/subscriptions/subscribe', [
            'email' => 'frontend.legacy.test@example.com',
            'category_ids' => $subsetIds,
            'consent' => true,
        ]);

        $legacyResp->assertStatus(200)
            ->assertJsonPath('success', true);

        $legacySubscriber = EmailSubscriber::where('email', 'frontend.legacy.test@example.com')->firstOrFail();
        $this->assertCount(count($subsetIds), $legacySubscriber->categories);

        // 3. Missing both `categories` and `category_ids` still fails with 422
        $invalidResp = $this->postJson('/api/subscriptions/subscribe', [
            'email' => 'missing.cats.test@example.com',
            'consent' => true,
        ]);
        $invalidResp->assertStatus(422)
            ->assertJsonValidationErrors(['categories']);

        // 4. Verify returns `unsubscribe_token` so SubscriptionVerifyPage can link to preference management
        $verifyResp = $this->getJson("/api/subscriptions/verify/{$subscriber->verification_token}");
        $verifyResp->assertStatus(200)
            ->assertJsonPath('data.unsubscribe_token', $subscriber->unsubscribe_token);

        // 5. GET /manage/{token} returns selected_category_ids and available_categories
        $manageResp = $this->getJson("/api/subscriptions/manage/{$subscriber->unsubscribe_token}");
        $manageResp->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'email',
                    'status',
                    'selected_category_ids',
                    'available_categories',
                ],
            ]);

        // 6. PUT /manage/{token} accepts both `categories` and `category_ids`
        $putResp = $this->putJson("/api/subscriptions/manage/{$subscriber->unsubscribe_token}", [
            'categories' => [$allCatIds[0]],
        ]);
        $putResp->assertStatus(200)
            ->assertJsonPath('success', true);
        $this->assertCount(1, $subscriber->fresh()->categories);

        $putLegacyResp = $this->putJson("/api/subscriptions/manage/{$subscriber->unsubscribe_token}", [
            'category_ids' => $subsetIds,
        ]);
        $putLegacyResp->assertStatus(200)
            ->assertJsonPath('success', true);
        $this->assertCount(count($subsetIds), $subscriber->fresh()->categories);

        // Clean up
        $subscriber->categories()->detach();
        $subscriber->delete();
        $legacySubscriber->categories()->detach();
        $legacySubscriber->delete();
    }

    public function test_admin_contact_and_subscriber_management_rbac(): void
    {
        $citizen = User::where('role', 'Citizen')->first();
        if (!$citizen) {
            $citizen = User::factory()->create(['role' => 'Citizen']);
        }

        $admin = User::where('role', 'Admin')->first();
        if (!$admin) {
            $admin = User::factory()->create(['role' => 'Admin']);
        }

        // Citizen blocked
        $this->actingAs($citizen)->getJson('/api/admin/organisation/settings')->assertStatus(403);
        $this->actingAs($citizen)->getJson('/api/admin/social-media')->assertStatus(403);
        $this->actingAs($citizen)->getJson('/api/admin/contact-enquiries')->assertStatus(403);
        $this->actingAs($citizen)->getJson('/api/admin/subscribers')->assertStatus(403);

        // Admin can get and update organisation settings
        $settingsResp = $this->actingAs($admin)->getJson('/api/admin/organisation/settings');
        $settingsResp->assertStatus(200)
            ->assertJsonPath('success', true);

        $updateResp = $this->actingAs($admin)->putJson('/api/admin/organisation/settings', [
            'name' => 'Open Civic AI Lab Kenya',
            'official_email' => 'admin@civicwatch.ke',
            'primary_phone' => '+254 20 790 3000',
            'country' => 'Kenya',
            'working_hours' => 'Mon-Fri 8am-5pm EAT',
        ]);
        $updateResp->assertStatus(200)
            ->assertJsonPath('data.name', 'Open Civic AI Lab Kenya');

        // Admin can create a new social media link
        $socialResp = $this->actingAs($admin)->postJson('/api/admin/social-media', [
            'platform' => 'github',
            'label' => 'Open Civic AI Codebase',
            'url' => 'https://github.com/open-civic-ai-lab',
            'is_active' => true,
        ]);
        $socialResp->assertStatus(201)
            ->assertJsonPath('success', true);

        // Admin can export active subscribers
        $exportResp = $this->actingAs($admin)->postJson('/api/admin/subscribers/export');
        $exportResp->assertStatus(200)
            ->assertJsonPath('success', true);
    }
}


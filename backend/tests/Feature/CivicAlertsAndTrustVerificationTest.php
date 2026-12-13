<?php

namespace Tests\Feature;

use App\Models\AlertSubscription;
use App\Models\CivicAlert;
use App\Models\CivicAlertAudit;
use App\Models\Notification;
use App\Models\Source;
use App\Models\User;
use App\Models\UserNotificationPreference;
use App\Models\VerificationRecord;
use App\Models\VerificationReference;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class CivicAlertsAndTrustVerificationTest extends TestCase
{
    private User $citizen;
    private User $admin;
    private User $analyst;

    protected function setUp(): void
    {
        parent::setUp();

        $this->citizen = User::firstOrCreate(
            ['email' => 'citizen_alerts_test@civicwatch.ke'],
            [
                'full_name' => 'Alerts Citizen',
                'password_hash' => Hash::make('Password123!'),
                'phone' => '+254744000001',
                'role' => 'Citizen',
                'county' => 'Nairobi',
                'status' => 'active',
                'identity_status' => 'VERIFIED',
                'is_county_liaison' => false,
            ]
        );

        $this->admin = User::firstOrCreate(
            ['email' => 'admin_alerts_test@civicwatch.ke'],
            [
                'full_name' => 'Alerts Admin',
                'password_hash' => Hash::make('Password123!'),
                'phone' => '+254744000002',
                'role' => 'Admin',
                'county' => 'Nairobi',
                'status' => 'active',
                'identity_status' => 'VERIFIED',
                'is_county_liaison' => false,
            ]
        );

        $this->analyst = User::firstOrCreate(
            ['email' => 'analyst_alerts_test@civicwatch.ke'],
            [
                'full_name' => 'Alerts Analyst',
                'password_hash' => Hash::make('Password123!'),
                'phone' => '+254744000003',
                'role' => 'Analyst',
                'county' => 'Nairobi',
                'status' => 'active',
                'identity_status' => 'VERIFIED',
                'is_county_liaison' => false,
            ]
        );
    }

    public function test_public_alerts_feed_and_filtering(): void
    {
        // Seed official active alert
        $activeAlert = CivicAlert::create([
            'title' => 'Scheduled Water Infrastructure Maintenance In Mombasa',
            'description' => 'Maweni pipeline replacement will cause intermittent water outages.',
            'alert_type' => 'UTILITY_DOWNTIME',
            'severity' => 'MODERATE',
            'scope' => 'COUNTY',
            'county' => 'Mombasa',
            'utility_type' => 'WATER',
            'outage_status' => 'PLANNED',
            'status' => 'PUBLISHED',
            'author_id' => $this->admin->id,
            'published_at' => now(),
        ]);

        $feedRes = $this->getJson('/api/alerts');
        $feedRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['data', 'pagination']);

        $this->assertNotEmpty($feedRes->json('data'));

        // Utility filter
        $utilRes = $this->getJson('/api/alerts?type=UTILITIES');
        $utilRes->assertStatus(200);

        // County filter
        $mombasaRes = $this->getJson('/api/alerts?county=Mombasa');
        $mombasaRes->assertStatus(200);

        // Detail
        $detailRes = $this->getJson("/api/alerts/{$activeAlert->id}");
        $detailRes->assertStatus(200)
            ->assertJsonPath('data.id', $activeAlert->id)
            ->assertJsonPath('data.is_official', true)
            ->assertJsonPath('data.is_demo', false);

        // 404 on non-existent alert
        $this->getJson('/api/alerts/999999')->assertStatus(404);
    }

    public function test_citizen_community_advisory_submission_and_lifecycle(): void
    {
        // Unauthenticated blocked
        $this->postJson('/api/alerts/community', [
            'title' => 'Illegal dumping near Mathare River',
            'description' => 'Uncontrolled waste piling up near the school bridge.',
            'county' => 'Nairobi',
        ])->assertStatus(401);

        // Citizen submits
        $subRes = $this->actingAs($this->citizen)->postJson('/api/alerts/community', [
            'title' => 'Illegal dumping near Mathare River',
            'description' => 'Uncontrolled waste piling up near the school bridge.',
            'county' => 'Nairobi',
            'sub_county' => 'Ruaraka',
            'severity' => 'MODERATE',
        ]);

        $subRes->assertStatus(201)
            ->assertJson(['success' => true])
            ->assertJsonPath('data.is_official', false)
            ->assertJsonPath('data.status', 'PENDING_REVIEW');

        $advId = $subRes->json('data.id');

        // Advisory is hidden from public before verification
        $this->getJson("/api/alerts/{$advId}")->assertStatus(404);

        // Citizen blocked from admin verification
        $this->actingAs($this->citizen)->postJson("/api/admin/alerts/{$advId}/verify")->assertStatus(403);

        // Admin verifies advisory
        $verifyRes = $this->actingAs($this->admin)->postJson("/api/admin/alerts/{$advId}/verify");
        $verifyRes->assertStatus(200)
            ->assertJsonPath('data.status', 'ACTIVE')
            ->assertJsonPath('data.verification_status', 'VERIFIED');

        // Now public can see it, and it preserves is_official = false
        $pubRes = $this->getJson("/api/alerts/{$advId}");
        $pubRes->assertStatus(200)
            ->assertJsonPath('data.id', $advId)
            ->assertJsonPath('data.is_official', false);
    }

    public function test_admin_and_analyst_rbac_on_alerts(): void
    {
        // Citizen blocked from admin routes
        $this->actingAs($this->citizen)->getJson('/api/admin/alerts/summary')->assertStatus(403);
        $this->actingAs($this->citizen)->postJson('/api/admin/alerts', [
            'title' => 'Fake alert',
            'description' => 'Should fail',
            'severity' => 'HIGH',
        ])->assertStatus(403);

        // Analyst can read summary
        $analystSum = $this->actingAs($this->analyst)->getJson('/api/admin/alerts/summary');
        $analystSum->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['data' => ['total', 'published', 'drafts']]);

        // Analyst cannot mutate
        $this->actingAs($this->analyst)->postJson('/api/admin/alerts', [
            'title' => 'Analyst alert',
            'description' => 'Should fail',
            'severity' => 'HIGH',
        ])->assertStatus(403);

        // Admin creates official alert draft
        $createRes = $this->actingAs($this->admin)->postJson('/api/admin/alerts', [
            'title' => 'National Weather Warning: Heavy Downpours',
            'description' => 'Coastal and Rift Valley regions expected to receive heavy rainfall.',
            'alert_type' => 'WEATHER_ENVIRONMENTAL',
            'severity' => 'HIGH',
            'scope' => 'NATIONAL',
        ]);

        $createRes->assertStatus(201)
            ->assertJsonPath('data.status', 'DRAFT');

        $alertId = $createRes->json('data.id');

        // Admin edits alert
        $editRes = $this->actingAs($this->admin)->putJson("/api/admin/alerts/{$alertId}", [
            'title' => 'National Weather Warning: Heavy Downpours (Updated)',
        ]);
        $editRes->assertStatus(200);

        // Check audits
        $detailRes = $this->actingAs($this->admin)->getJson("/api/admin/alerts/{$alertId}");
        $detailRes->assertStatus(200);
        $this->assertGreaterThanOrEqual(2, count($detailRes->json('data.audits')));

        // Admin publishes alert -> in-app notifications generated
        $pubRes = $this->actingAs($this->admin)->postJson("/api/admin/alerts/{$alertId}/publish");
        $pubRes->assertStatus(200)
            ->assertJsonPath('data.status', 'PUBLISHED');

        // Citizen received notification
        $notif = Notification::where('user_id', $this->citizen->id)
            ->where('type', 'ALERT_PUBLISHED')
            ->first();
        $this->assertNotNull($notif);

        // Admin archives alert
        $archiveRes = $this->actingAs($this->admin)->postJson("/api/admin/alerts/{$alertId}/archive");
        $archiveRes->assertStatus(200)
            ->assertJsonPath('data.status', 'ARCHIVED');
    }

    public function test_notification_preferences_and_alert_subscriptions(): void
    {
        // Unauthenticated blocked
        $this->getJson('/api/notifications/preferences')->assertStatus(401);

        // Citizen gets preferences
        $prefRes = $this->actingAs($this->citizen)->getJson('/api/notifications/preferences');
        $prefRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonPath('data.inAppEnabled', true)
            ->assertJsonPath('data.emailConfigured', false);

        // Alias route works
        $this->actingAs($this->citizen)->getJson('/api/notification-preferences/preferences')->assertStatus(200);

        // Update preferences
        $updateRes = $this->actingAs($this->citizen)->putJson('/api/notifications/preferences', [
            'in_app_notifications' => true,
            'frequency' => 'DAILY_DIGEST',
        ]);
        $updateRes->assertStatus(200);

        // Alert subscriptions - create
        $subRes = $this->actingAs($this->citizen)->postJson('/api/alert-subscriptions', [
            'alert_type' => 'PUBLIC_SAFETY',
            'severity_threshold' => 'HIGH',
            'county' => 'Nairobi',
        ]);
        $subRes->assertStatus(201)
            ->assertJsonPath('data.alertType', 'PUBLIC_SAFETY');

        $subId = $subRes->json('data.id');

        // Duplicate subscription handles safely
        $dupRes = $this->actingAs($this->citizen)->postJson('/api/alert-subscriptions', [
            'alert_type' => 'PUBLIC_SAFETY',
            'county' => 'Nairobi',
        ]);
        $dupRes->assertStatus(201)
            ->assertJsonPath('data.isDuplicate', true)
            ->assertJsonPath('data.id', $subId);

        // List subscriptions
        $listRes = $this->actingAs($this->citizen)->getJson('/api/alert-subscriptions');
        $listRes->assertStatus(200);
        $this->assertNotEmpty($listRes->json('data'));

        // Delete subscription
        $delRes = $this->actingAs($this->citizen)->deleteJson("/api/alert-subscriptions/{$subId}");
        $delRes->assertStatus(200);
        $this->assertNull(AlertSubscription::find($subId));
    }

    public function test_trust_verification_layer_and_provenance_dossier(): void
    {
        // Public can inspect canonical sources
        $sourcesRes = $this->getJson('/api/trust/sources');
        $sourcesRes->assertStatus(200)->assertJson(['success' => true]);

        // Analyst can access queue and stats (read-only)
        $analystQueue = $this->actingAs($this->analyst)->getJson('/api/trust/admin/queue');
        $analystQueue->assertStatus(200)->assertJson(['success' => true]);

        $analystStats = $this->actingAs($this->analyst)->getJson('/api/trust/admin/stats');
        $analystStats->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['data' => ['totalTracked', 'counts']]);

        // Analyst is blocked from verifying
        $this->actingAs($this->analyst)->postJson('/api/trust/verify/ALERT/1001', [
            'status' => 'VERIFIED',
        ])->assertStatus(403);

        // Admin verifies entity
        $verifyRes = $this->actingAs($this->admin)->postJson('/api/trust/verify/ALERT/1001', [
            'status' => 'VERIFIED',
            'summary' => 'Direct verification by County Disaster Management Operations Desk',
            'confidence_rating' => 5,
        ]);

        $verifyRes->assertStatus(200)
            ->assertJsonPath('data.verificationStatus', 'VERIFIED');

        // Admin attaches external reference
        $refRes = $this->actingAs($this->admin)->postJson('/api/trust/verify/ALERT/1001/references', [
            'title' => 'Official County Gazette Notice No. 441',
            'url' => 'https://gazette.county.example.com/notices/441',
            'document_number' => 'CGN-441-2026',
            'issuing_authority' => 'County Secretary',
        ]);
        $refRes->assertStatus(201);

        // Public provenance dossier retrieval
        $dossierRes = $this->getJson('/api/trust/verify/ALERT/1001');
        $dossierRes->assertStatus(200)
            ->assertJsonPath('data.trustIndicators.isVerified', true);
        $this->assertStringContainsString('Verified', $dossierRes->json('data.trustIndicators.badgeText'));
        $this->assertGreaterThanOrEqual(1, count($dossierRes->json('data.references')));
    }
}

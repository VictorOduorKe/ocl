<?php

namespace Tests\Feature;

use App\Models\AuditEvent;
use App\Models\CivicAlert;
use App\Models\Notification;
use App\Models\ReportCategory;
use App\Models\SecurityPolicy;
use App\Models\User;
use App\Services\AuditService;
use Tests\TestCase;

class AuditLedgerAndGovernanceTest extends TestCase
{
    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::firstOrCreate(
            ['email' => 'admin_governance_test@civicwatch.org'],
            [
                'full_name' => 'Lead Governance Officer',
                'phone' => '+254700000001',
                'password_hash' => bcrypt('AdminPass123!'),
                'county' => 'Nairobi',
                'role' => 'Admin',
                'is_active' => true,
                'status' => 'ACTIVE',
                'identity_status' => 'VERIFIED',
            ]
        );
    }

    public function test_audit_ledger_maintains_sha256_cryptographic_chain_and_detects_tampering(): void
    {
        // 1. Log two sequential audit events
        $event1 = AuditService::logEvent(
            action: 'SECURITY_SCAN',
            resourceType: 'SYSTEM',
            resourceId: 'node-01',
            actor: $this->admin,
            outcome: 'SUCCESS',
            severity: 'INFO',
            metadata: ['check' => 'port_scan']
        );

        $event2 = AuditService::logEvent(
            action: 'POLICY_UPDATE',
            resourceType: 'GOVERNANCE',
            resourceId: 'pw_policy',
            actor: $this->admin,
            outcome: 'SUCCESS',
            severity: 'SECURITY',
            metadata: ['minLength' => 12]
        );

        // Event 2 previous_hash must match Event 1 event_hash
        $this->assertEquals($event1->event_hash, $event2->previous_hash);

        // 2. Verify integrity check returns valid
        $integrity = AuditService::verifyChainIntegrity();
        $this->assertTrue($integrity['is_valid']);

        // 3. API endpoint returns valid integrity
        $response = $this->actingAs($this->admin, 'sanctum')->getJson('/api/admin/audit/integrity');
        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.is_valid', true);

        // 4. Intentionally tamper with event1 action in the database
        try {
            $event1->action = 'TAMPERED_ACTION';
            $event1->save();

            // 5. Verify integrity check detects the breach
            $tamperedCheck = AuditService::verifyChainIntegrity();
            $this->assertFalse($tamperedCheck['is_valid']);
            $this->assertEquals($event1->id, $tamperedCheck['broken_at_id']);
        } finally {
            // Clean up test events to keep the ledger chain pristine
            $event2->delete();
            $event1->delete();
        }
    }

    public function test_admin_can_manage_categories(): void
    {
        $uniqueSuffix = time() . '_' . rand(100, 999);
        $uniqueSlug = 'gov-test-' . $uniqueSuffix;
        $uniqueName = 'Governance Test ' . $uniqueSuffix;
        $updatedName = 'Updated Governance ' . $uniqueSuffix;

        // Create Category
        $createRes = $this->actingAs($this->admin, 'sanctum')->postJson('/api/admin/categories', [
            'name' => $uniqueName,
            'slug' => $uniqueSlug,
            'description' => 'Category dedicated to testing governance',
            'requires_location' => true,
        ]);

        $createRes->assertStatus(201)
            ->assertJsonPath('success', true);

        $catId = $createRes->json('data.id');

        // Update Category
        $updateRes = $this->actingAs($this->admin, 'sanctum')->putJson("/api/admin/categories/{$catId}", [
            'name' => $updatedName,
            'description' => 'Updated description for test category',
        ]);

        $updateRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.name', $updatedName);

        // Archive Category
        $archiveRes = $this->actingAs($this->admin, 'sanctum')->postJson("/api/admin/categories/{$catId}/archive");
        $archiveRes->assertStatus(200)
            ->assertJsonPath('success', true);

        $category = ReportCategory::find($catId);
        $this->assertFalse((bool) $category->is_active);
    }

    public function test_admin_can_create_rotate_and_revoke_api_keys(): void
    {
        // 1. Generate API Key
        $createRes = $this->actingAs($this->admin, 'sanctum')->postJson('/api/admin/api-keys', [
            'name' => 'Civic Open Data Integration',
            'scopes' => ['read:reports'],
            'rateLimit' => 500,
        ]);

        $createRes->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonStructure(['data' => ['apiKey' => ['id', 'name', 'key_prefix'], 'secretKey']]);

        $keyId = $createRes->json('data.apiKey.id');
        $rawKey = $createRes->json('data.secretKey');
        $this->assertNotEmpty($rawKey);

        // 2. Rotate API Key
        $rotateRes = $this->actingAs($this->admin, 'sanctum')->postJson("/api/admin/api-keys/{$keyId}/rotate");
        $rotateRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonStructure(['data' => ['apiKey', 'secretKey']]);

        // 3. Revoke API Key
        $revokeRes = $this->actingAs($this->admin, 'sanctum')->postJson("/api/admin/api-keys/{$keyId}/revoke");
        $revokeRes->assertStatus(200)
            ->assertJsonPath('success', true);
    }

    public function test_admin_can_register_webhook_and_test_dispatch(): void
    {
        $createRes = $this->actingAs($this->admin, 'sanctum')->postJson('/api/admin/webhooks', [
            'name' => 'Transparency Alert Webhook',
            'url' => 'https://example.org/webhook-receiver',
            'events' => ['incident.created', 'alert.published'],
        ]);

        $createRes->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonStructure(['data' => ['id', 'name', 'secret_token']]);

        $webhookId = $createRes->json('data.id');

        // Test webhook dispatch
        $testRes = $this->actingAs($this->admin, 'sanctum')->postJson("/api/admin/webhooks/{$webhookId}/test");
        $testRes->assertStatus(200)
            ->assertJsonPath('success', true);
    }

    public function test_admin_can_update_security_policies(): void
    {
        $updateRes = $this->actingAs($this->admin, 'sanctum')->putJson('/api/admin/security-policies', [
            'password_min_length' => 14,
            'max_login_attempts' => 4,
            'lockout_duration_minutes' => 30,
            'require_mfa_for_staff' => true,
            'change_reason' => 'Quarterly hardening compliance review',
        ]);

        $updateRes->assertStatus(200)
            ->assertJsonPath('success', true);

        // Verify retrieval
        $getRes = $this->actingAs($this->admin, 'sanctum')->getJson('/api/admin/security-policies');
        $getRes->assertStatus(200)
            ->assertJsonPath('success', true);
    }

    public function test_admin_alert_lifecycle_and_citizen_broadcast(): void
    {
        // 1. Create Alert Draft
        $createRes = $this->actingAs($this->admin, 'sanctum')->postJson('/api/admin/alerts', [
            'title' => 'Critical Grid Maintenance in Nairobi West',
            'description' => 'Substation emergency upgrade scheduled between 09:00 and 15:00.',
            'alertType' => 'UTILITY_DOWNTIME',
            'severity' => 'HIGH',
            'scope' => 'COUNTY',
            'county' => 'Nairobi',
            'utilityType' => 'ELECTRICITY',
            'outageStatus' => 'PLANNED',
        ]);

        $createRes->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'DRAFT');

        $alertId = $createRes->json('data.id');

        // 2. Verify Alert
        $verifyRes = $this->actingAs($this->admin, 'sanctum')->postJson("/api/admin/alerts/{$alertId}/verify", [
            'notes' => 'Confirmed with national utility operator.',
        ]);
        $verifyRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'VERIFIED');

        // 3. Publish Alert & Verify notifications generated
        $publishRes = $this->actingAs($this->admin, 'sanctum')->postJson("/api/admin/alerts/{$alertId}/publish");
        $publishRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'PUBLISHED');

        $alert = CivicAlert::find($alertId);
        $this->assertEquals('PUBLISHED', $alert->status);

        // Verify notification was created
        $notification = Notification::where('metadata->alert_id', $alertId)->first();
        $this->assertNotNull($notification);

        // 4. Archive Alert
        $archiveRes = $this->actingAs($this->admin, 'sanctum')->postJson("/api/admin/alerts/{$alertId}/archive");
        $archiveRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.status', 'ARCHIVED');
    }
}

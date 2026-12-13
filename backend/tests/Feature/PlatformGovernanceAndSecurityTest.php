<?php

namespace Tests\Feature;

use App\Models\ApiKey;
use App\Models\AuditEvent;
use App\Models\ReportCategory;
use App\Models\SecurityEvent;
use App\Models\SecurityPolicy;
use App\Models\User;
use App\Models\Webhook;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class PlatformGovernanceAndSecurityTest extends TestCase
{
    private User $admin;
    private User $citizen;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::firstOrCreate(
            ['email' => 'admin_gov_test@civicwatch.ke'],
            [
                'full_name' => 'Governance Admin',
                'password_hash' => Hash::make('Password123!'),
                'phone' => '+254733000001',
                'role' => 'Admin',
                'county' => 'Nairobi',
                'status' => 'active',
                'identity_status' => 'VERIFIED',
                'is_county_liaison' => false,
            ]
        );

        $this->citizen = User::firstOrCreate(
            ['email' => 'citizen_gov_test@civicwatch.ke'],
            [
                'full_name' => 'Ordinary Citizen',
                'password_hash' => Hash::make('Password123!'),
                'phone' => '+254733000002',
                'role' => 'Citizen',
                'county' => 'Nairobi',
                'status' => 'active',
                'identity_status' => 'VERIFIED',
                'is_county_liaison' => false,
            ]
        );
    }

    public function test_citizen_blocked_from_all_governance_and_security_endpoints_with_403(): void
    {
        $this->actingAs($this->citizen)->getJson('/api/admin/categories')->assertStatus(403);
        $this->actingAs($this->citizen)->getJson('/api/admin/api-keys')->assertStatus(403);
        $this->actingAs($this->citizen)->getJson('/api/admin/webhooks')->assertStatus(403);
        $this->actingAs($this->citizen)->getJson('/api/admin/security-policies')->assertStatus(403);
        $this->actingAs($this->citizen)->getJson('/api/admin/audit')->assertStatus(403);
        $this->actingAs($this->citizen)->getJson('/api/admin/security-events')->assertStatus(403);
    }

    public function test_admin_can_manage_dynamic_categories(): void
    {
        $name = 'Civic Tech Innovation ' . rand(1000, 9999);
        $createRes = $this->actingAs($this->admin)->postJson('/api/admin/categories', [
            'name' => $name,
            'description' => 'Issues and opportunities related to civic technology deployment.',
        ]);

        $createRes->assertStatus(201)
            ->assertJson(['success' => true])
            ->assertJsonPath('data.name', $name);

        $catId = $createRes->json('data.id');

        // Update category
        $updatedName = $name . ' (Updated)';
        $updateRes = $this->actingAs($this->admin)->putJson("/api/admin/categories/{$catId}", [
            'name' => $updatedName,
            'description' => 'Updated description for testing.',
            'is_active' => true,
        ]);
        $updateRes->assertStatus(200)->assertJson(['success' => true]);

        // Archive category
        $archiveRes = $this->actingAs($this->admin)->postJson("/api/admin/categories/{$catId}/archive");
        $archiveRes->assertStatus(200)->assertJson(['success' => true]);
        $this->assertFalse((bool) ReportCategory::find($catId)->is_active);
    }

    public function test_admin_can_manage_api_keys_with_secret_reveal_and_rotation(): void
    {
        $createRes = $this->actingAs($this->admin)->postJson('/api/admin/api-keys', [
            'name' => 'Transparency Partner Key ' . rand(100, 999),
            'scopes' => ['read:incidents', 'read:alerts'],
            'rate_limit' => 150,
        ]);

        $createRes->assertStatus(201)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['data' => ['apiKey', 'rawSecret']]);

        $keyId = $createRes->json('data.apiKey.id');

        // Rotate Key
        $rotateRes = $this->actingAs($this->admin)->postJson("/api/admin/api-keys/{$keyId}/rotate");
        $rotateRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['data' => ['apiKey', 'newRawSecret']]);

        // Revoke Key
        $revokeRes = $this->actingAs($this->admin)->postJson("/api/admin/api-keys/{$keyId}/revoke", [
            'reason' => 'Routine security rotation test',
        ]);
        $revokeRes->assertStatus(200)->assertJson(['success' => true]);
        $this->assertFalse((bool) ApiKey::find($keyId)->is_active);
    }

    public function test_admin_can_manage_webhooks_and_test_dispatch(): void
    {
        $createRes = $this->actingAs($this->admin)->postJson('/api/admin/webhooks', [
            'name' => 'County Dispatch Webhook ' . rand(100, 999),
            'url' => 'https://dispatch.county.example.com/events',
            'events' => ['incident.created', 'alert.published'],
            'is_active' => true,
        ]);

        $createRes->assertStatus(201)
            ->assertJson(['success' => true])
            ->assertJsonPath('data.is_active', true);

        $hookId = $createRes->json('data.id');

        // Test webhook dispatch
        $testRes = $this->actingAs($this->admin)->postJson("/api/admin/webhooks/{$hookId}/test");
        $testRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['data' => ['delivery']]);

        // Deliveries list
        $delivRes = $this->actingAs($this->admin)->getJson("/api/admin/webhooks/{$hookId}/deliveries");
        $delivRes->assertStatus(200)->assertJson(['success' => true]);

        // Delete webhook
        $delRes = $this->actingAs($this->admin)->deleteJson("/api/admin/webhooks/{$hookId}");
        $delRes->assertStatus(200)->assertJson(['success' => true]);
        $this->assertNull(Webhook::find($hookId));
    }

    public function test_admin_can_manage_security_policies_with_history(): void
    {
        $getRes = $this->actingAs($this->admin)->getJson('/api/admin/security-policies');
        $getRes->assertStatus(200)->assertJson(['success' => true]);

        // Update a policy
        $updateRes = $this->actingAs($this->admin)->putJson('/api/admin/security-policies', [
            'policies' => [
                'session_timeout_minutes' => 60,
                'require_mfa_for_staff' => true,
            ],
            'reason' => 'Quarterly security policy review compliance',
        ]);
        $updateRes->assertStatus(200)->assertJson(['success' => true]);

        // History
        $histRes = $this->actingAs($this->admin)->getJson('/api/admin/security-policies/history');
        $histRes->assertStatus(200)->assertJson(['success' => true]);
    }

    public function test_admin_can_inspect_audit_events_and_verify_integrity(): void
    {
        $listRes = $this->actingAs($this->admin)->getJson('/api/admin/audit?limit=15');
        $listRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['data', 'pagination']);

        $verifyRes = $this->actingAs($this->admin)->getJson('/api/admin/audit/integrity');
        $verifyRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['data' => ['isChainValid', 'totalBlocksVerified']]);
    }

    public function test_admin_can_query_security_events_and_stats(): void
    {
        $eventsRes = $this->actingAs($this->admin)->getJson('/api/admin/security-events?limit=10');
        $eventsRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['data', 'pagination']);

        $statsRes = $this->actingAs($this->admin)->getJson('/api/admin/security-events/stats');
        $statsRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['data' => ['totalEvents', 'severityBreakdown']]);
    }
}

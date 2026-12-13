<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\UserManagementAudit;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class UserAndRoleManagementTest extends TestCase
{
    private User $admin1;
    private User $admin2;
    private User $moderator;
    private User $citizen;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin1 = User::firstOrCreate(
            ['email' => 'primary_admin_m14@civicwatch.ke'],
            [
                'full_name' => 'Primary Administrator',
                'password_hash' => Hash::make('Password123!'),
                'phone' => '+254722000001',
                'role' => 'Admin',
                'county' => 'Nairobi',
                'status' => 'active',
                'is_active' => true,
                'identity_status' => 'VERIFIED',
                'is_county_liaison' => false,
            ]
        );

        $this->admin2 = User::firstOrCreate(
            ['email' => 'secondary_admin_m14@civicwatch.ke'],
            [
                'full_name' => 'Secondary Administrator',
                'password_hash' => Hash::make('Password123!'),
                'phone' => '+254722000002',
                'role' => 'Admin',
                'county' => 'Nairobi',
                'status' => 'active',
                'is_active' => true,
                'identity_status' => 'VERIFIED',
                'is_county_liaison' => false,
            ]
        );

        $this->moderator = User::firstOrCreate(
            ['email' => 'moderator_m14@civicwatch.ke'],
            [
                'full_name' => 'Staff Moderator',
                'password_hash' => Hash::make('Password123!'),
                'phone' => '+254722000003',
                'role' => 'Moderator',
                'county' => 'Nairobi',
                'status' => 'active',
                'is_active' => true,
                'identity_status' => 'VERIFIED',
                'is_county_liaison' => false,
            ]
        );

        $this->citizen = User::firstOrCreate(
            ['email' => 'citizen_m14@civicwatch.ke'],
            [
                'full_name' => 'Civil Citizen',
                'password_hash' => Hash::make('Password123!'),
                'phone' => '+254722000004',
                'role' => 'Citizen',
                'county' => 'Nakuru',
                'status' => 'active',
                'is_active' => true,
                'identity_status' => 'UNVERIFIED',
                'is_county_liaison' => false,
            ]
        );
    }

    public function test_unauthenticated_requests_blocked_with_401(): void
    {
        $this->getJson('/api/admin/users')->assertStatus(401);
        $this->getJson('/api/admin/users/stats')->assertStatus(401);
    }

    public function test_citizen_blocked_from_admin_user_endpoints_with_403(): void
    {
        $this->actingAs($this->citizen)->getJson('/api/admin/users')->assertStatus(403);
        $this->actingAs($this->citizen)->getJson('/api/admin/users/stats')->assertStatus(403);
        $this->actingAs($this->citizen)->patchJson("/api/admin/users/{$this->citizen->id}/role", [
            'role' => 'Admin',
        ])->assertStatus(403);
    }

    public function test_admin_can_list_users_and_view_stats(): void
    {
        $listRes = $this->actingAs($this->admin1)->getJson('/api/admin/users?limit=10');
        $listRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['data', 'pagination']);

        $statsRes = $this->actingAs($this->admin1)->getJson('/api/admin/users/stats');
        $statsRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['data' => ['byRole', 'byStatus', 'byIdentity', 'total']]);
    }

    public function test_admin_can_promote_and_demote_users_with_audit_trail(): void
    {
        $promoteRes = $this->actingAs($this->admin1)->patchJson("/api/admin/users/{$this->citizen->id}/role", [
            'role' => 'Moderator',
            'notes' => 'Promoted to Moderator for community leadership',
        ]);

        $promoteRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonPath('data.role', 'Moderator');

        $this->assertDatabaseHas('user_management_audits', [
            'target_user_id' => $this->citizen->id,
            'actor_id' => $this->admin1->id,
            'action' => 'ROLE_CHANGE',
        ]);

        // Demote back to Citizen
        $demoteRes = $this->actingAs($this->admin1)->patchJson("/api/admin/users/{$this->citizen->id}/role", [
            'role' => 'Citizen',
            'notes' => 'Demoted back to Citizen',
        ]);
        $demoteRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonPath('data.role', 'Citizen');
    }

    public function test_last_admin_lockout_protection_blocks_demotion_and_suspension(): void
    {
        // Self demotion guard
        $selfDemote = $this->actingAs($this->admin1)->patchJson("/api/admin/users/{$this->admin1->id}/role", [
            'role' => 'Citizen',
        ]);
        $selfDemote->assertStatus(403);

        // Self suspend guard
        $selfSuspend = $this->actingAs($this->admin1)->postJson("/api/admin/users/{$this->admin1->id}/suspend", [
            'reason' => 'Accidental test suspension',
        ]);
        $selfSuspend->assertStatus(403);
    }

    public function test_admin_can_suspend_and_reactivate_user(): void
    {
        $target = User::create([
            'email' => 'suspend_target_' . rand(1000, 9999) . '@civicwatch.ke',
            'full_name' => 'Target User',
            'password_hash' => Hash::make('Password123!'),
            'phone' => '+254722' . rand(100000, 999999),
            'role' => 'Citizen',
            'county' => 'Nairobi',
            'status' => 'active',
            'is_active' => true,
            'identity_status' => 'UNVERIFIED',
            'is_county_liaison' => false,
        ]);

        $suspendRes = $this->actingAs($this->admin1)->postJson("/api/admin/users/{$target->id}/suspend", [
            'reason' => 'Violation of community reporting guidelines',
        ]);

        $suspendRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonPath('data.status', 'SUSPENDED');

        $this->assertEquals('SUSPENDED', $target->fresh()->status);
        $this->assertFalse((bool) $target->fresh()->is_active);

        // Reactivate
        $reactivateRes = $this->actingAs($this->admin1)->postJson("/api/admin/users/{$target->id}/reactivate");
        $reactivateRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonPath('data.status', 'ACTIVE');

        $this->assertEquals('ACTIVE', $target->fresh()->status);
        $this->assertTrue((bool) $target->fresh()->is_active);
    }

    public function test_admin_can_provision_county_liaison(): void
    {
        $liaisonRes = $this->actingAs($this->admin1)->patchJson("/api/admin/users/{$this->moderator->id}/liaison", [
            'is_county_liaison' => true,
            'liaison_county' => 'Mombasa',
            'liaison_sub_county' => 'Nyali',
        ]);

        $liaisonRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonPath('data.is_county_liaison', true)
            ->assertJsonPath('data.liaison_county', 'Mombasa');

        $this->assertTrue((bool) $this->moderator->fresh()->is_county_liaison);
        $this->assertEquals('Mombasa', $this->moderator->fresh()->liaison_county);
    }

    public function test_admin_can_update_identity_verification_status(): void
    {
        $idRes = $this->actingAs($this->admin1)->patchJson("/api/admin/users/{$this->citizen->id}/identity", [
            'identityStatus' => 'VERIFIED',
            'notes' => 'Official national ID verified against IPRS database',
        ]);

        $idRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonPath('data.identity_status', 'VERIFIED');

        $this->assertEquals('VERIFIED', $this->citizen->fresh()->identity_status);
    }

    public function test_admin_can_invite_staff(): void
    {
        $inviteRes = $this->actingAs($this->admin1)->postJson('/api/admin/users/invite', [
            'email' => 'new_analyst_' . rand(1000, 9999) . '@civicwatch.ke',
            'role' => 'Analyst',
        ]);

        $inviteRes->assertStatus(201)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['data' => ['invitation', 'invitationToken']]);
    }
}

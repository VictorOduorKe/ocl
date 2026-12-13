<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class RoleArchitectureAndWorkspacesTest extends TestCase
{
    private User $admin;
    private User $moderator;
    private User $analyst;
    private User $countyLiaison;
    private User $citizen;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::firstOrCreate(
            ['email' => 'admin_role_test@civicwatch.ke'],
            [
                'full_name' => 'System Admin',
                'password_hash' => Hash::make('Password123!'),
                'phone' => '+254711000001',
                'role' => 'Admin',
                'county' => 'Nairobi',
                'status' => 'active',
                'identity_status' => 'VERIFIED',
                'is_county_liaison' => false,
            ]
        );

        $this->moderator = User::firstOrCreate(
            ['email' => 'moderator_role_test@civicwatch.ke'],
            [
                'full_name' => 'Content Moderator',
                'password_hash' => Hash::make('Password123!'),
                'phone' => '+254711000002',
                'role' => 'Moderator',
                'county' => 'Nairobi',
                'status' => 'active',
                'identity_status' => 'VERIFIED',
                'is_county_liaison' => false,
            ]
        );

        $this->analyst = User::firstOrCreate(
            ['email' => 'analyst_role_test@civicwatch.ke'],
            [
                'full_name' => 'Policy Analyst',
                'password_hash' => Hash::make('Password123!'),
                'phone' => '+254711000003',
                'role' => 'Analyst',
                'county' => 'Nairobi',
                'status' => 'active',
                'identity_status' => 'VERIFIED',
                'is_county_liaison' => false,
            ]
        );

        $this->countyLiaison = User::firstOrCreate(
            ['email' => 'liaison_kisumu_role_test@civicwatch.ke'],
            [
                'full_name' => 'Kisumu County Liaison',
                'password_hash' => Hash::make('Password123!'),
                'phone' => '+254711000004',
                'role' => 'Moderator',
                'county' => 'Kisumu',
                'liaison_county' => 'Kisumu',
                'status' => 'active',
                'identity_status' => 'VERIFIED',
                'is_county_liaison' => true,
            ]
        );

        $this->citizen = User::firstOrCreate(
            ['email' => 'citizen_role_test@civicwatch.ke'],
            [
                'full_name' => 'Public Citizen',
                'password_hash' => Hash::make('Password123!'),
                'phone' => '+254711000005',
                'role' => 'Citizen',
                'county' => 'Nairobi',
                'status' => 'active',
                'identity_status' => 'VERIFIED',
                'is_county_liaison' => false,
            ]
        );
    }

    public function test_moderator_can_access_moderator_workspace_and_sub_routes(): void
    {
        $dashRes = $this->actingAs($this->moderator)->getJson('/api/moderator/dashboard');
        $dashRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['data' => ['metrics', 'urgentQueue', 'recentActions']]);

        $queueRes = $this->actingAs($this->moderator)->getJson('/api/moderator/queue');
        $queueRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['data' => ['items', 'pagination']]);

        $sensitiveRes = $this->actingAs($this->moderator)->getJson('/api/moderator/sensitive-cases');
        $sensitiveRes->assertStatus(200)->assertJson(['success' => true]);

        $petitionsRes = $this->actingAs($this->moderator)->getJson('/api/moderator/petitions');
        $petitionsRes->assertStatus(200)->assertJson(['success' => true]);

        $legRes = $this->actingAs($this->moderator)->getJson('/api/moderator/legislative');
        $legRes->assertStatus(200)->assertJson(['success' => true]);
    }

    public function test_citizen_blocked_from_moderator_analyst_county_liaison_with_403(): void
    {
        $modRes = $this->actingAs($this->citizen)->getJson('/api/moderator/dashboard');
        $modRes->assertStatus(403);

        $anaRes = $this->actingAs($this->citizen)->getJson('/api/analyst/dashboard');
        $anaRes->assertStatus(403);

        $liaRes = $this->actingAs($this->citizen)->getJson('/api/county-liaison/dashboard');
        $liaRes->assertStatus(403);
    }

    public function test_analyst_can_access_analyst_workspace_and_export_data(): void
    {
        $dashRes = $this->actingAs($this->analyst)->getJson('/api/analyst/dashboard');
        $dashRes->assertStatus(200)->assertJson(['success' => true]);

        $insightsRes = $this->actingAs($this->analyst)->getJson('/api/analyst/insights');
        $insightsRes->assertStatus(200)->assertJson(['success' => true]);

        $trendsRes = $this->actingAs($this->analyst)->getJson('/api/analyst/trends');
        $trendsRes->assertStatus(200)->assertJson(['success' => true]);

        $geoRes = $this->actingAs($this->analyst)->getJson('/api/analyst/geographic');
        $geoRes->assertStatus(200)->assertJson(['success' => true]);

        $exportRes = $this->actingAs($this->analyst)->postJson('/api/analyst/exports', [
            'format' => 'csv',
            'dataset' => 'incidents',
        ]);
        $exportRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonStructure(['data' => ['downloadUrl', 'format', 'recordsCount']]);
    }

    public function test_analyst_blocked_from_moderator_endpoints_with_403(): void
    {
        $res = $this->actingAs($this->analyst)->getJson('/api/moderator/dashboard');
        $res->assertStatus(403);
    }

    public function test_county_liaison_can_access_county_workspace_and_enforces_jurisdiction(): void
    {
        $dashRes = $this->actingAs($this->countyLiaison)->getJson('/api/county-liaison/dashboard');
        $dashRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonPath('data.county', 'Kisumu');

        $reportsRes = $this->actingAs($this->countyLiaison)->getJson('/api/county-liaison/reports');
        $reportsRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonPath('data.county', 'Kisumu');

        $hearingsRes = $this->actingAs($this->countyLiaison)->getJson('/api/county-liaison/hearings');
        $hearingsRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonPath('data.county', 'Kisumu');

        $petitionsRes = $this->actingAs($this->countyLiaison)->getJson('/api/county-liaison/petitions');
        $petitionsRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonPath('data.county', 'Kisumu');

        $actRes = $this->actingAs($this->countyLiaison)->getJson('/api/county-liaison/activities');
        $actRes->assertStatus(200)
            ->assertJson(['success' => true])
            ->assertJsonPath('data.county', 'Kisumu');
    }

    public function test_admin_can_access_all_workspaces(): void
    {
        $this->actingAs($this->admin)->getJson('/api/moderator/dashboard')->assertStatus(200);
        $this->actingAs($this->admin)->getJson('/api/analyst/dashboard')->assertStatus(200);
        $this->actingAs($this->admin)->getJson('/api/county-liaison/dashboard?county=Mombasa')->assertStatus(200);
        $this->actingAs($this->admin)->getJson('/api/admin/dashboard/summary')->assertStatus(200);
    }
}

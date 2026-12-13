<?php

namespace Tests\Feature;

use App\Models\AuditEvent;
use App\Models\BudgetHearing;
use App\Models\CivicAlert;
use App\Models\IncidentReport;
use App\Models\Petition;
use App\Models\User;
use Database\Seeders\ParticipationSeeder;
use Tests\TestCase;

class RoleWorkspacesTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ParticipationSeeder::class);
    }

    public function test_unauthenticated_requests_are_rejected(): void
    {
        $this->getJson('/api/moderator/dashboard')->assertStatus(401);
        $this->getJson('/api/analyst/dashboard')->assertStatus(401);
        $this->getJson('/api/county-liaison/dashboard')->assertStatus(401);
    }

    public function test_citizen_cannot_access_moderator_analyst_or_liaison_workspaces(): void
    {
        $citizen = User::factory()->create([
            'role' => 'Citizen',
            'is_county_liaison' => false,
            'is_active' => true,
        ]);

        $this->actingAs($citizen, 'sanctum')->getJson('/api/moderator/dashboard')
            ->assertStatus(403);

        $this->actingAs($citizen, 'sanctum')->getJson('/api/analyst/dashboard')
            ->assertStatus(403);

        $this->actingAs($citizen, 'sanctum')->getJson('/api/county-liaison/dashboard')
            ->assertStatus(403);
    }

    public function test_moderator_can_access_moderation_queue_and_workflows(): void
    {
        $moderator = User::factory()->create([
            'role' => 'Moderator',
            'is_active' => true,
        ]);

        // Dashboard
        $dashboardRes = $this->actingAs($moderator, 'sanctum')->getJson('/api/moderator/dashboard');
        $dashboardRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonStructure(['data' => ['metrics', 'urgentQueue', 'recentActions']]);

        // Queue
        $queueRes = $this->actingAs($moderator, 'sanctum')->getJson('/api/moderator/queue');
        $queueRes->assertStatus(200)
            ->assertJsonPath('success', true);

        // Reports
        $reportsRes = $this->actingAs($moderator, 'sanctum')->getJson('/api/moderator/reports');
        $reportsRes->assertStatus(200)
            ->assertJsonPath('success', true);

        // Sensitive Cases
        $sensitiveRes = $this->actingAs($moderator, 'sanctum')->getJson('/api/moderator/sensitive-cases');
        $sensitiveRes->assertStatus(200)
            ->assertJsonPath('success', true);

        // Petitions
        $petitionsRes = $this->actingAs($moderator, 'sanctum')->getJson('/api/moderator/petitions');
        $petitionsRes->assertStatus(200)
            ->assertJsonPath('success', true);

        // Legislative Feedback
        $legislativeRes = $this->actingAs($moderator, 'sanctum')->getJson('/api/moderator/legislative');
        $legislativeRes->assertStatus(200)
            ->assertJsonPath('success', true);
    }

    public function test_analyst_can_access_intelligence_and_export_data(): void
    {
        $analyst = User::factory()->create([
            'role' => 'Analyst',
            'is_active' => true,
        ]);

        // Dashboard
        $dashboardRes = $this->actingAs($analyst, 'sanctum')->getJson('/api/analyst/dashboard');
        $dashboardRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonStructure(['data' => ['summary', 'categoryDistribution', 'countyDistribution', 'recentTrends']]);

        // Insights
        $insightsRes = $this->actingAs($analyst, 'sanctum')->getJson('/api/analyst/insights');
        $insightsRes->assertStatus(200)
            ->assertJsonPath('success', true);

        // Trends
        $trendsRes = $this->actingAs($analyst, 'sanctum')->getJson('/api/analyst/trends');
        $trendsRes->assertStatus(200)
            ->assertJsonPath('success', true);

        // Geographic
        $geoRes = $this->actingAs($analyst, 'sanctum')->getJson('/api/analyst/geographic');
        $geoRes->assertStatus(200)
            ->assertJsonPath('success', true);

        // Export JSON Dataset and verify audit log recorded
        $initialAuditCount = AuditEvent::count();

        $exportRes = $this->actingAs($analyst, 'sanctum')->postJson('/api/analyst/exports', [
            'dataset' => 'reports',
            'format' => 'json',
        ]);
        $exportRes->assertStatus(200)
            ->assertJsonPath('success', true);

        $newAuditCount = AuditEvent::count();
        $this->assertGreaterThan($initialAuditCount, $newAuditCount);

        $latestAudit = AuditEvent::orderBy('id', 'desc')->first();
        $this->assertEquals('ANALYST_EXPORT', $latestAudit->action);
        $this->assertEquals($analyst->id, $latestAudit->actor_id);
    }

    public function test_county_liaison_can_access_scoped_county_data(): void
    {
        $liaison = User::factory()->create([
            'role' => 'Citizen',
            'is_county_liaison' => true,
            'liaison_county' => 'Nairobi',
            'county' => 'Nairobi',
            'is_active' => true,
        ]);

        // Dashboard
        $dashboardRes = $this->actingAs($liaison, 'sanctum')->getJson('/api/county-liaison/dashboard');
        $dashboardRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.county', 'Nairobi')
            ->assertJsonStructure(['data' => ['county', 'metrics', 'recentReports']]);

        // Reports
        $reportsRes = $this->actingAs($liaison, 'sanctum')->getJson('/api/county-liaison/reports');
        $reportsRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.county', 'Nairobi');

        // Hearings
        $hearingsRes = $this->actingAs($liaison, 'sanctum')->getJson('/api/county-liaison/hearings');
        $hearingsRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.county', 'Nairobi');

        // Petitions
        $petitionsRes = $this->actingAs($liaison, 'sanctum')->getJson('/api/county-liaison/petitions');
        $petitionsRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.county', 'Nairobi');

        // Activities
        $activitiesRes = $this->actingAs($liaison, 'sanctum')->getJson('/api/county-liaison/activities');
        $activitiesRes->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.county', 'Nairobi');
    }
}

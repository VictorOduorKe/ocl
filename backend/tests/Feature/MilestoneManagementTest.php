<?php

namespace Tests\Feature;

use App\Models\Milestone;
use App\Models\MilestoneApprovalAudit;
use App\Models\MilestoneChangeAudit;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Str;
use Tests\TestCase;

class MilestoneManagementTest extends TestCase
{
    use DatabaseTransactions;

    public function test_public_milestone_api_is_unavailable_and_admin_api_is_protected(): void
    {
        $this->getJson('/api/milestones')->assertNotFound();
        $this->getJson('/api/milestones/1')->assertNotFound();
        $this->getJson('/api/admin/milestones')->assertUnauthorized();
        $this->postJson('/api/admin/milestones', $this->milestonePayload())->assertUnauthorized();

        $citizen = User::factory()->create(['role' => 'Citizen']);

        $this->actingAs($citizen, 'sanctum')
            ->getJson('/api/milestones')
            ->assertNotFound();
        $this->actingAs($citizen, 'sanctum')
            ->getJson('/api/milestones/1')
            ->assertNotFound();
        $this->actingAs($citizen, 'sanctum')
            ->getJson('/api/admin/milestones')
            ->assertForbidden();

        $this->actingAs($citizen, 'sanctum')
            ->postJson('/api/admin/milestones', $this->milestonePayload())
            ->assertForbidden();

        $admin = User::factory()->create(['role' => 'Admin']);

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/admin/milestones')
            ->assertOk()
            ->assertJsonPath('success', true);
    }

    public function test_admin_can_create_update_and_manage_milestones(): void
    {
        $admin = User::factory()->create(['role' => 'Admin']);
        $payload = $this->milestonePayload();

        $created = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/admin/milestones', $payload)
            ->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.milestone_code', $payload['milestone_code'])
            ->assertJsonPath('data.status', 'NOT_STARTED');

        $milestoneId = $created->json('data.id');
        $this->assertDatabaseHas('milestone_roadmap', [
            'id' => $milestoneId,
            'milestone_code' => $payload['milestone_code'],
            'order_index' => $payload['order_index'],
        ]);

        $this->getJson('/api/admin/milestones/' . $milestoneId)
            ->assertOk()
            ->assertJsonPath('data.id', $milestoneId)
            ->assertJsonPath('data.verification_criteria.0', 'Confirm delivery.');

        $this->putJson('/api/admin/milestones/' . $milestoneId, [
            'title' => 'Updated test milestone',
            'status' => 'IN_PROGRESS',
            'order_index' => 42,
        ])
            ->assertOk()
            ->assertJsonPath('data.title', 'Updated test milestone')
            ->assertJsonPath('data.order_index', 42);

        $this->postJson('/api/admin/milestones/' . $milestoneId . '/approve')
            ->assertOk()
            ->assertJsonPath('data.status', 'COMPLETED');

        $this->postJson('/api/admin/milestones/' . $milestoneId . '/reject')
            ->assertOk()
            ->assertJsonPath('data.status', 'IN_PROGRESS');

        $this->postJson('/api/admin/milestones/' . $milestoneId . '/regression')
            ->assertOk()
            ->assertJsonPath('data.status', 'REGRESSION_REPORTED');

        $this->assertSame(
            3,
            MilestoneApprovalAudit::where('milestone_id', $milestoneId)->count()
        );
        $this->assertSame(
            3,
            MilestoneChangeAudit::where('milestone_id', $milestoneId)->count()
        );
        $this->assertSame('REGRESSION_REPORTED', Milestone::findOrFail($milestoneId)->status);
    }

    private function milestonePayload(): array
    {
        return [
            'milestone_code' => 'TEST-' . Str::upper(Str::random(8)),
            'title' => 'Test milestone',
            'description' => 'Milestone created in a transactional feature test.',
            'status' => 'NOT_STARTED',
            'order_index' => 41,
            'verification_criteria' => ['Confirm delivery.'],
        ];
    }
}

<?php

namespace Tests\Feature;

use App\Models\Notification;
use App\Models\Report;
use App\Models\ReportCategory;
use App\Models\ReportInternalNote;
use App\Models\ReportStatusHistory;
use App\Models\ReportUpdate;
use App\Models\User;
use App\Models\UserNotificationPreference;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use Tests\TestCase;

class ReportFeedbackTest extends TestCase
{
    use DatabaseTransactions;

    public function test_authorized_staff_feedback_is_owner_scoped_ordered_and_notified(): void
    {
        $owner = User::factory()->create(['role' => 'Citizen']);
        $otherOwner = User::factory()->create(['role' => 'Citizen']);
        $admin = User::factory()->create(['role' => 'Admin']);
        $moderator = User::factory()->create(['role' => 'Moderator']);
        $report = $this->createReport($owner);

        ReportInternalNote::create([
            'report_id' => $report->id,
            'author_id' => $admin->id,
            'note' => 'Confidential internal note.',
            'created_at' => now(),
        ]);
        ReportStatusHistory::create([
            'report_id' => $report->id,
            'status' => 'Submitted',
            'changed_by' => $owner->id,
            'note' => 'Status history entry.',
            'is_public' => true,
        ]);

        $this->postJson('/api/admin/incidents/' . $report->reference . '/updates', [
            'updateText' => 'Guest attempt.',
        ])->assertUnauthorized();

        $this->actingAs($owner, 'sanctum')
            ->postJson('/api/admin/incidents/' . $report->reference . '/updates', [
                'updateText' => 'Citizen attempt.',
            ])
            ->assertForbidden();

        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/admin/incidents/' . $report->reference . '/updates', [
                'message' => 'Wrong request property.',
            ])
            ->assertUnprocessable();

        $firstTimestamp = now()->startOfSecond();
        Carbon::setTestNow($firstTimestamp);
        try {
            $firstResponse = $this->actingAs($admin, 'sanctum')
                ->postJson('/api/admin/incidents/' . $report->reference . '/updates', [
                    'updateText' => 'First staff response.',
                ]);
            $firstResponse->assertCreated()
                ->assertJsonPath('data.update_text', 'First staff response.')
                ->assertJsonPath('data.author.full_name', $admin->full_name)
                ->assertJsonPath('data.author.role', 'Admin');

            Carbon::setTestNow($firstTimestamp->copy()->addMinute());
            $secondResponse = $this->actingAs($moderator, 'sanctum')
                ->postJson('/api/admin/incidents/' . $report->reference . '/updates', [
                    'updateText' => 'Second staff response.',
                ]);
            $secondResponse->assertCreated()
                ->assertJsonPath('data.update_text', 'Second staff response.');
        } finally {
            Carbon::setTestNow();
        }

        $updates = ReportUpdate::where('report_id', $report->id)
            ->orderBy('created_at')
            ->get();
        $this->assertCount(2, $updates);
        $this->assertSame($report->id, $updates[0]->report_id);
        $this->assertSame($admin->id, $updates[0]->author_id);
        $this->assertSame($moderator->id, $updates[1]->author_id);
        $this->assertNotNull($updates[0]->created_at);
        $this->assertDatabaseHas('notifications', [
            'user_id' => $owner->id,
            'type' => 'REPORT_UPDATE',
            'title' => 'New feedback on your report',
        ]);
        $this->assertSame(2, Notification::where('user_id', $owner->id)->where('type', 'REPORT_UPDATE')->count());
        $this->assertSame(0, Notification::where('user_id', $otherOwner->id)->where('type', 'REPORT_UPDATE')->count());

        $detailResponse = $this->actingAs($owner, 'sanctum')
            ->getJson('/api/reports/my/' . $report->reference)
            ->assertOk()
            ->assertJsonPath('data.status_history.0.status', 'Submitted')
            ->assertJsonPath('data.updates.0.update_text', 'First staff response.')
            ->assertJsonPath('data.updates.0.author.full_name', $admin->full_name)
            ->assertJsonPath('data.updates.1.update_text', 'Second staff response.')
            ->assertJsonMissingPath('data.updates.0.author.email')
            ->assertJsonMissingPath('data.internal_notes.0.note');

        $this->assertLessThanOrEqual(
            strtotime($detailResponse->json('data.updates.1.created_at')),
            strtotime($detailResponse->json('data.updates.0.created_at'))
        );

        $this->actingAs($otherOwner, 'sanctum')
            ->getJson('/api/reports/my/' . $report->reference)
            ->assertNotFound();

        $this->actingAs($owner, 'sanctum')
            ->getJson('/api/notifications')
            ->assertOk()
            ->assertJsonPath('data.0.type', 'REPORT_UPDATE')
            ->assertJsonPath('data.0.message', 'A staff member added feedback to one of your reports. Sign in to view it.');

        $this->actingAs($otherOwner, 'sanctum')
            ->getJson('/api/notifications')
            ->assertOk()
            ->assertJsonPath('data', []);
    }

    public function test_feedback_rejects_empty_or_oversized_content_and_respects_notification_preferences(): void
    {
        $owner = User::factory()->create(['role' => 'Citizen']);
        $admin = User::factory()->create(['role' => 'Admin']);
        $report = $this->createReport($owner);

        UserNotificationPreference::create([
            'user_id' => $owner->id,
            'in_app_notifications' => false,
        ]);

        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/admin/incidents/' . $report->reference . '/updates', [
                'updateText' => '   ',
            ])
            ->assertUnprocessable();

        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/admin/incidents/' . $report->reference . '/updates', [
                'updateText' => str_repeat('a', 5001),
            ])
            ->assertUnprocessable();

        $this->actingAs($admin, 'sanctum')
            ->postJson('/api/admin/incidents/' . $report->reference . '/updates', [
                'updateText' => 'A valid response.',
            ])
            ->assertCreated();

        $this->assertSame(1, ReportUpdate::where('report_id', $report->id)->count());
        $this->assertSame(0, Notification::where('user_id', $owner->id)->where('type', 'REPORT_UPDATE')->count());
    }

    private function createReport(User $owner): Report
    {
        $category = ReportCategory::query()->firstOrCreate(
            ['name' => 'Feedback test category'],
            ['description' => 'Category used by feedback feature tests.']
        );

        return Report::create([
            'reference' => 'CWK-FB-' . Str::upper(Str::random(10)),
            'user_id' => $owner->id,
            'category_id' => $category->id,
            'title' => 'Feedback test report',
            'description' => 'Test report description.',
            'county' => 'Nairobi',
            'incident_date' => now(),
            'status' => 'Submitted',
        ]);
    }
}

<?php

namespace Tests\Feature;

use App\Models\Report;
use App\Models\ReportCategory;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Tests\TestCase;

class AdminDashboardSummaryRangeTest extends TestCase
{
    use DatabaseTransactions;

    public function test_report_totals_and_breakdowns_reconcile_while_trend_range_is_applied(): void
    {
        $admin = User::factory()->create(['role' => 'Admin']);
        $citizen = User::factory()->create(['role' => 'Citizen']);
        $category = ReportCategory::create([
            'name' => 'Analytics range ' . Str::upper(Str::random(8)),
            'description' => 'Category used to verify dashboard aggregates.',
        ]);

        $this->createReport($citizen, $category, 'Submitted', now()->subDay());
        $this->createReport($citizen, $category, 'Closed', now()->subYears(2));

        $expectedTotal = Report::count();
        $expectedYearTrends = Report::where('created_at', '>=', now()->startOfYear())->count();

        $allTimeResponse = $this->actingAs($admin, 'sanctum')
            ->getJson('/api/admin/dashboard/summary?range=all')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.stats.totalReports', $expectedTotal);

        $allTimeData = $allTimeResponse->json('data');
        $this->assertSame(
            $expectedTotal,
            array_sum(array_map('intval', $allTimeData['statusBreakdown']))
        );
        $this->assertSame(
            $expectedTotal,
            (int) collect($allTimeData['categoryBreakdown'])->sum('count')
        );
        $this->assertSame(
            $expectedTotal,
            (int) collect($allTimeData['trends'])->sum('count')
        );

        $yearResponse = $this->actingAs($admin, 'sanctum')
            ->getJson('/api/admin/dashboard/summary?range=year')
            ->assertOk();

        $this->assertSame($expectedTotal, $yearResponse->json('data.stats.totalReports'));
        $this->assertSame(
            $expectedYearTrends,
            (int) collect($yearResponse->json('data.trends'))->sum('count')
        );

        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/admin/dashboard/summary?range=quarter')
            ->assertUnprocessable();
    }

    private function createReport(User $owner, ReportCategory $category, string $status, Carbon $createdAt): Report
    {
        $report = Report::create([
            'reference' => 'CWK-AN-' . Str::upper(Str::random(12)),
            'user_id' => $owner->id,
            'category_id' => $category->id,
            'title' => 'Analytics range test report',
            'description' => 'Used to verify report aggregation.',
            'county' => 'Analytics Test County',
            'incident_date' => $createdAt,
            'status' => $status,
        ]);

        DB::table('reports')
            ->where('id', $report->id)
            ->update([
                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ]);

        return $report;
    }
}

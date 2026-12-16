<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Report;
use App\Models\ReportCategory;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function summary(Request $request): JsonResponse
    {
        if ($request->has('range')) {
            $range = $request->validate([
                'range' => 'required|in:7d,30d,90d,year,all',
            ])['range'];

            $since = match ($range) {
                '7d' => now()->subDays(7),
                '30d' => now()->subDays(30),
                '90d' => now()->subDays(90),
                'year' => now()->startOfYear(),
                'all' => null,
            };
        } else {
            $days = (int) $request->input('days', 30);
            $since = now()->subDays($days);
        }

        $totalReports = Report::count();
        $activeReports = Report::whereIn('status', ['Submitted', 'Under Review', 'Verified', 'Assigned', 'In Progress'])->count();
        $resolvedReports = Report::where('status', 'Resolved')->count();
        $totalUsers = User::count();

        // Status breakdown
        $statusBreakdown = Report::select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->pluck('count', 'status');

        // Category breakdown
        $categoryBreakdown = ReportCategory::leftJoin('reports', 'report_categories.id', '=', 'reports.category_id')
            ->select('report_categories.name', DB::raw('count(reports.id) as count'))
            ->groupBy('report_categories.id', 'report_categories.name')
            ->get();

        // County breakdown (top 10)
        $countyBreakdown = Report::select('county', DB::raw('count(*) as count'))
            ->groupBy('county')
            ->orderBy('count', 'desc')
            ->take(10)
            ->get();

        // Trends over time
        $trendQuery = Report::query();
        if ($since !== null) {
            $trendQuery->where('created_at', '>=', $since);
        }

        $trends = $trendQuery
            ->select(DB::raw('DATE(created_at) as date'), DB::raw('count(*) as count'))
            ->groupBy(DB::raw('DATE(created_at)'))
            ->orderBy('date', 'asc')
            ->get();

        // User breakdown by role
        $roleBreakdown = User::select('role', DB::raw('count(*) as count'))
            ->groupBy('role')
            ->pluck('count', 'role');

        return response()->json([
            'success' => true,
            'data' => [
                'stats' => [
                    'totalReports' => $totalReports,
                    'activeReports' => $activeReports,
                    'resolvedReports' => $resolvedReports,
                    'totalUsers' => $totalUsers,
                ],
                'statusBreakdown' => $statusBreakdown,
                'categoryBreakdown' => $categoryBreakdown,
                'countyBreakdown' => $countyBreakdown,
                'trends' => $trends,
                'roleBreakdown' => $roleBreakdown,
            ],
        ]);
    }
}


<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CivicAlert;
use App\Models\Petition;
use App\Models\Report;
use App\Models\ReportCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AnalyticsController extends Controller
{
    public function overview(Request $request): JsonResponse
    {
        $totalReports = Report::count();
        $resolvedReports = Report::where('status', 'Resolved')->count();
        $totalPetitions = Petition::count();
        $totalAlerts = CivicAlert::where('status', 'PUBLISHED')->count();

        $resolutionRate = $totalReports > 0 ? round(($resolvedReports / $totalReports) * 100, 1) : 0;

        return response()->json([
            'success' => true,
            'data' => [
                'totalReports' => $totalReports,
                'resolvedReports' => $resolvedReports,
                'resolutionRate' => $resolutionRate,
                'totalPetitions' => $totalPetitions,
                'totalAlerts' => $totalAlerts,
            ],
        ]);
    }

    public function reports(Request $request): JsonResponse
    {
        $days = (int) $request->input('days', 30);
        $since = now()->subDays($days);

        $trends = Report::where('created_at', '>=', $since)
            ->select(DB::raw('DATE(created_at) as date'), DB::raw('count(*) as count'))
            ->groupBy(DB::raw('DATE(created_at)'))
            ->orderBy('date', 'asc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $trends,
        ]);
    }

    public function categories(Request $request): JsonResponse
    {
        $categories = ReportCategory::leftJoin('reports', 'report_categories.id', '=', 'reports.category_id')
            ->select('report_categories.name', DB::raw('count(reports.id) as count'))
            ->groupBy('report_categories.id', 'report_categories.name')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $categories,
        ]);
    }

    public function status(Request $request): JsonResponse
    {
        $statuses = Report::select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $statuses,
        ]);
    }

    public function geography(Request $request): JsonResponse
    {
        $counties = Report::select('county', DB::raw('count(*) as count'))
            ->groupBy('county')
            ->orderBy('count', 'desc')
            ->take(15)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $counties,
        ]);
    }

    public function alerts(Request $request): JsonResponse
    {
        $alerts = CivicAlert::select('alert_type', DB::raw('count(*) as count'))
            ->groupBy('alert_type')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $alerts,
        ]);
    }

    public function trends(Request $request): JsonResponse
    {
        // Category velocity over the last 14 days
        $recentCategories = Report::where('created_at', '>=', now()->subDays(14))
            ->join('report_categories', 'reports.category_id', '=', 'report_categories.id')
            ->select('report_categories.name', DB::raw('count(*) as count'))
            ->groupBy('report_categories.name')
            ->orderBy('count', 'desc')
            ->take(5)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $recentCategories,
        ]);
    }

    public function adminOverview(Request $request): JsonResponse
    {
        return $this->overview($request);
    }

    public function adminReports(Request $request): JsonResponse
    {
        return $this->reports($request);
    }
}


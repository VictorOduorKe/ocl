<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BudgetHearing;
use App\Models\LegislativeFeedback;
use App\Models\Petition;
use App\Models\Report;
use App\Models\ReportCategory;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AnalystController extends Controller
{
    public function dashboard(Request $request): JsonResponse
    {
        $statusCounts = Report::select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->get();

        $totalReports = Report::count();
        $resolvedReports = Report::whereIn('status', ['Resolved', 'RESOLVED'])->count();
        $resolutionRate = $totalReports > 0 ? (int) round(($resolvedReports / $totalReports) * 100) : 0;

        $categoryDistribution = Report::leftJoin('report_categories', 'report_categories.id', '=', 'reports.category_id')
            ->select(DB::raw("COALESCE(report_categories.name, 'Uncategorized') as category_name"), DB::raw('count(reports.id) as count'))
            ->groupBy('report_categories.name')
            ->orderBy('count', 'desc')
            ->take(8)
            ->get();

        $countyDistribution = Report::whereNotNull('county')
            ->where('county', '!=', '')
            ->select('county', DB::raw('count(id) as count'))
            ->groupBy('county')
            ->orderBy('count', 'desc')
            ->take(8)
            ->get();

        $petitionsCount = Petition::count();
        $totalSignatures = (int) Petition::sum('total_signatures');
        $hearingsCount = BudgetHearing::count();
        $feedbackCount = LegislativeFeedback::count();

        $recentTrends = Report::select(DB::raw('DATE(created_at) as date'), DB::raw('count(*) as report_count'))
            ->where('created_at', '>=', now()->subDays(30))
            ->groupBy(DB::raw('DATE(created_at)'))
            ->orderBy('date', 'asc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'summary' => [
                    'totalReports' => $totalReports,
                    'resolvedReports' => $resolvedReports,
                    'resolutionRate' => $resolutionRate,
                    'totalPetitions' => $petitionsCount,
                    'totalSignatures' => $totalSignatures,
                    'totalHearings' => $hearingsCount,
                    'totalFeedback' => $feedbackCount,
                ],
                'categoryDistribution' => $categoryDistribution,
                'countyDistribution' => $countyDistribution,
                'recentTrends' => $recentTrends,
            ],
        ]);
    }

    public function insights(): JsonResponse
    {
        $topCategories = ReportCategory::leftJoin('reports', 'reports.category_id', '=', 'report_categories.id')
            ->select(
                'report_categories.name',
                DB::raw('count(reports.id) as count'),
                DB::raw("SUM(CASE WHEN reports.status IN ('Resolved', 'RESOLVED') THEN 1 ELSE 0 END) as resolved_count")
            )
            ->groupBy('report_categories.id', 'report_categories.name')
            ->orderBy('count', 'desc')
            ->get();

        $verificationBreakdown = Report::select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->get()
            ->map(fn($v) => ['severity' => $v->status, 'count' => $v->count]);

        return response()->json([
            'success' => true,
            'data' => [
                'topCategories' => $topCategories,
                'severityBreakdown' => $verificationBreakdown,
            ],
        ]);
    }

    public function reports(Request $request): JsonResponse
    {
        $page = max(1, (int) $request->input('page', 1));
        $limit = min(50, max(1, (int) $request->input('limit', 20)));

        $reports = Report::with(['category'])
            ->select('id', 'reference', 'title', 'county', 'sub_county', 'ward', 'status', 'created_at', 'category_id')
            ->orderBy('created_at', 'desc')
            ->paginate($limit, ['*'], 'page', $page);

        return response()->json([
            'success' => true,
            'data' => [
                'reports' => $reports->items(),
                'pagination' => [
                    'page' => $reports->currentPage(),
                    'limit' => $reports->perPage(),
                    'total' => $reports->total(),
                    'totalPages' => $reports->lastPage(),
                ],
            ],
        ]);
    }

    public function trends(): JsonResponse
    {
        $monthlyData = Report::query()
            ->where('created_at', '>=', now()->subMonths(12))
            ->get()
            ->groupBy(fn (Report $report) => $report->created_at?->format('Y-m') ?? '')
            ->map(fn ($reports, $month) => [
                'month' => $month,
                'count' => $reports->count(),
                'resolved' => $reports->filter(fn (Report $report) => in_array(strtolower((string) $report->status), ['resolved'], true))->count(),
            ])
            ->sortKeys()
            ->values();

        return response()->json([
            'success' => true,
            'data' => $monthlyData,
        ]);
    }

    public function geographic(): JsonResponse
    {
        $countyBreakdown = Report::whereNotNull('county')
            ->where('county', '!=', '')
            ->select(
                'county',
                DB::raw('count(*) as total_reports'),
                DB::raw("SUM(CASE WHEN status = 'Verified' THEN 1 ELSE 0 END) as critical_count"),
                DB::raw("SUM(CASE WHEN status IN ('Resolved', 'RESOLVED') THEN 1 ELSE 0 END) as resolved_count")
            )
            ->groupBy('county')
            ->orderBy('total_reports', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $countyBreakdown,
        ]);
    }

    public function exports(Request $request)
    {
        $format = strtolower($request->input('format', 'json'));
        $dataset = $request->input('dataset', 'reports');

        if ($dataset === 'reports') {
            $exportData = Report::with(['category'])
                ->select('id', 'reference', 'title', 'county', 'sub_county', 'status', 'created_at', 'category_id')
                ->orderBy('created_at', 'desc')
                ->take(500)
                ->get()
                ->map(fn($r) => [
                    'reference' => $r->reference,
                    'title' => $r->title,
                    'county' => $r->county,
                    'sub_county' => $r->sub_county,
                    'status' => $r->status,
                    'category' => $r->category?->name ?? 'Uncategorized',
                    'created_at' => $r->created_at?->toISOString(),
                ])
                ->all();
        } else {
            $exportData = Report::select('county', DB::raw('count(*) as report_count'))
                ->whereNotNull('county')
                ->groupBy('county')
                ->get()
                ->toArray();
        }

        // Record Audit Event
        AuditService::record([
            'actor_id' => $request->user()->id,
            'actor_email' => $request->user()->email,
            'actor_role' => $request->user()->role,
            'action' => 'ANALYST_EXPORT',
            'resource_type' => 'ANALYTICS_DATASET',
            'resource_id' => $dataset,
            'outcome' => 'SUCCESS',
            'severity' => 'INFO',
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'metadata' => [
                'format' => $format,
                'dataset' => $dataset,
                'recordCount' => count($exportData),
            ],
        ]);

        if ($format === 'csv') {
            $headers = array_keys($exportData[0] ?? []);
            $lines = [];
            if (!empty($headers)) {
                $lines[] = implode(',', $headers);
                foreach ($exportData as $row) {
                    $lines[] = implode(',', array_map(fn($v) => '"' . str_replace('"', '""', (string) $v) . '"', array_values($row)));
                }
            }
            $csv = implode("\n", $lines);

            $accept = (string) $request->header('Accept', '');
            if (str_contains($accept, 'application/json') && !str_contains($accept, 'text/csv')) {
                return response()->json([
                    'success' => true,
                    'data' => [
                        'downloadUrl' => 'data:text/csv;base64,' . base64_encode($csv),
                        'format' => 'csv',
                        'recordsCount' => count($exportData),
                    ],
                ]);
            }

            return response($csv, 200, [
                'Content-Type' => 'text/csv',
                'Content-Disposition' => "attachment; filename=\"civicwatch_analytics_{$dataset}.csv\"",
            ]);
        }

        return response()->json([
            'success' => true,
            'data' => $exportData,
        ]);
    }
}

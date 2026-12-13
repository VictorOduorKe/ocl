<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BudgetHearing;
use App\Models\Petition;
use App\Models\Report;
use App\Models\ReportStatusHistory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CountyLiaisonController extends Controller
{
    private function resolveAuthoritativeCounty(Request $request): ?string
    {
        $user = $request->user();
        if ($user->role === 'Admin') {
            return $request->query('county') ?? $user->liaison_county ?? $user->county ?? 'Nairobi';
        }
        return $user->liaison_county ?? $user->county;
    }

    public function dashboard(Request $request): JsonResponse
    {
        $county = $this->resolveAuthoritativeCounty($request);
        if (! $county) {
            return response()->json([
                'success' => false,
                'message' => 'No county jurisdiction assigned to your account.',
            ], 403);
        }

        $reportsQuery = Report::whereRaw('LOWER(county) = ?', [strtolower($county)]);
        $totalReports = (clone $reportsQuery)->count();
        $pendingReports = (clone $reportsQuery)->whereIn('status', ['Submitted', 'Under Review', 'Triaged', 'SUBMITTED', 'UNDER_REVIEW', 'TRIAGED'])->count();
        $resolvedReports = (clone $reportsQuery)->whereIn('status', ['Resolved', 'RESOLVED'])->count();

        $hearingsCount = BudgetHearing::whereRaw('LOWER(county) = ?', [strtolower($county)])->count();
        $petitionsCount = Petition::whereRaw('LOWER(county) = ?', [strtolower($county)])->count();
        $totalSignatures = (int) Petition::whereRaw('LOWER(county) = ?', [strtolower($county)])->sum('total_signatures');

        $recentReports = Report::with(['category'])
            ->whereRaw('LOWER(county) = ?', [strtolower($county)])
            ->orderBy('created_at', 'desc')
            ->take(6)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'county' => $county,
                'metrics' => [
                    'totalReports' => $totalReports,
                    'pendingReports' => $pendingReports,
                    'resolvedReports' => $resolvedReports,
                    'hearingsCount' => $hearingsCount,
                    'petitionsCount' => $petitionsCount,
                    'totalSignatures' => $totalSignatures,
                ],
                'recentReports' => $recentReports,
                // Backward-compatibility keys
                'reportsCount' => $totalReports,
            ],
        ]);
    }

    public function reports(Request $request): JsonResponse
    {
        $county = $this->resolveAuthoritativeCounty($request);
        $page = max(1, (int) $request->input('page', 1));
        $limit = min(50, max(1, (int) $request->input('limit', 15)));

        $query = Report::with(['category', 'user'])
            ->whereRaw('LOWER(county) = ?', [strtolower($county)])
            ->orderBy('created_at', 'desc');

        $reports = $query->paginate($limit, ['*'], 'page', $page);

        return response()->json([
            'success' => true,
            'data' => [
                'county' => $county,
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

    public function hearings(Request $request): JsonResponse
    {
        $county = $this->resolveAuthoritativeCounty($request);

        $hearings = BudgetHearing::whereRaw('LOWER(county) = ?', [strtolower($county)])
            ->orderBy('hearing_date', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'county' => $county,
                'hearings' => $hearings,
            ],
        ]);
    }

    public function petitions(Request $request): JsonResponse
    {
        $county = $this->resolveAuthoritativeCounty($request);

        $petitions = Petition::with(['creator'])
            ->whereRaw('LOWER(county) = ?', [strtolower($county)])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'county' => $county,
                'petitions' => $petitions,
            ],
        ]);
    }

    public function activities(Request $request): JsonResponse
    {
        $county = $this->resolveAuthoritativeCounty($request);

        $activities = ReportStatusHistory::with(['report', 'user'])
            ->whereHas('report', function ($q) use ($county) {
                $q->whereRaw('LOWER(county) = ?', [strtolower($county)]);
            })
            ->orderBy('created_at', 'desc')
            ->take(20)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'county' => $county,
                'activities' => $activities,
            ],
        ]);
    }
}

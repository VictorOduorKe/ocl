<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CivicAlert;
use App\Models\LegislativeFeedback;
use App\Models\LegislativeItem;
use App\Models\Petition;
use App\Models\Report;
use App\Models\ReportStatusHistory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ModeratorController extends Controller
{
    public function dashboard(): JsonResponse
    {
        $pendingReports = Report::whereIn('status', ['Submitted', 'Under Review', 'SUBMITTED', 'UNDER_REVIEW'])->count();
        $sensitiveCases = Report::whereIn('status', ['Under Review', 'UNDER_REVIEW', 'Submitted'])
            ->count();
        $pendingPetitions = Petition::whereIn('status', ['DRAFT', 'SUBMITTED', 'PENDING_REVIEW'])->count();
        $pendingFeedback = LegislativeFeedback::whereIn('moderation_status', ['PENDING', 'SUBMITTED'])->count();

        $urgentQueue = Report::with(['category'])
            ->whereIn('status', ['Submitted', 'Under Review', 'SUBMITTED', 'UNDER_REVIEW'])
            ->orderBy('created_at', 'asc')
            ->take(5)
            ->get();

        $recentActions = ReportStatusHistory::with(['report', 'user'])
            ->orderBy('created_at', 'desc')
            ->take(6)
            ->get();

        return response()->json([
            'success' => true,
            'data' => [
                'metrics' => [
                    'pendingReportsCount' => $pendingReports,
                    'sensitiveCasesCount' => $sensitiveCases,
                    'pendingPetitionsCount' => $pendingPetitions,
                    'pendingFeedbackCount' => $pendingFeedback,
                ],
                'urgentQueue' => $urgentQueue,
                'recentActions' => $recentActions,
                // Backward-compatibility keys
                'pendingReports' => $pendingReports,
                'pendingAdvisories' => CivicAlert::where('status', 'PENDING_VERIFICATION')->count(),
                'pendingPetitions' => $pendingPetitions,
                'pendingFeedback' => $pendingFeedback,
            ],
        ]);
    }

    public function queue(Request $request): JsonResponse
    {
        $page = max(1, (int) $request->input('page', 1));
        $limit = min(50, max(1, (int) $request->input('limit', 15)));

        $query = Report::with(['category', 'user'])
            ->whereIn('status', ['Submitted', 'Under Review', 'SUBMITTED', 'UNDER_REVIEW'])
            ->orderBy('created_at', 'asc');

        $reports = $query->paginate($limit, ['*'], 'page', $page);

        return response()->json([
            'success' => true,
            'data' => [
                'items' => $reports->items(),
                'pagination' => [
                    'page' => $reports->currentPage(),
                    'limit' => $reports->perPage(),
                    'total' => $reports->total(),
                    'totalPages' => $reports->lastPage(),
                ],
            ],
        ]);
    }

    public function reports(Request $request): JsonResponse
    {
        return (new Admin\IncidentController())->index($request);
    }

    public function sensitiveCases(): JsonResponse
    {
        $reports = Report::with(['category'])
            ->whereIn('status', ['Under Review', 'UNDER_REVIEW', 'Submitted'])
            ->orderBy('created_at', 'desc')
            ->take(30)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $reports,
        ]);
    }

    public function legislativeItems(): JsonResponse
    {
        $rows = LegislativeItem::withCount(['feedback as pending_feedback_count' => function ($q) {
            $q->whereIn('moderation_status', ['PENDING', 'Pending']);
        }])
            ->orderBy('created_at', 'desc')
            ->take(20)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $rows,
        ]);
    }

    public function petitions(): JsonResponse
    {
        $petitions = Petition::with(['creator'])
            ->orderBy('created_at', 'desc')
            ->take(30)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $petitions,
        ]);
    }

    public function legislative(): JsonResponse
    {
        $feedback = LegislativeFeedback::with(['item', 'user'])
            ->orderBy('created_at', 'desc')
            ->take(30)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $feedback,
        ]);
    }
}

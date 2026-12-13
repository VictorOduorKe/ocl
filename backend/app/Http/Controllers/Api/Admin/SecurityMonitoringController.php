<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\SecurityEvent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SecurityMonitoringController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = SecurityEvent::with('user');

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('severity')) {
            $query->where('severity', $request->severity);
        }

        $events = $query->orderBy('created_at', 'desc')->paginate($request->input('limit', 20));

        return response()->json([
            'success' => true,
            'data' => $events->items(),
            'pagination' => [
                'total' => $events->total(),
                'page' => $events->currentPage(),
                'limit' => $events->perPage(),
                'totalPages' => $events->lastPage(),
            ],
        ]);
    }

    public function stats(): JsonResponse
    {
        $byStatus = SecurityEvent::select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->pluck('count', 'status');

        $bySeverity = SecurityEvent::select('severity', DB::raw('count(*) as count'))
            ->groupBy('severity')
            ->pluck('count', 'severity');

        $total = SecurityEvent::count();

        return response()->json([
            'success' => true,
            'data' => [
                'total' => $total,
                'totalEvents' => $total,
                'detectedEvents' => $byStatus['OPEN'] ?? 0,
                'reviewingEvents' => $byStatus['INVESTIGATING'] ?? 0,
                'resolvedEvents' => $byStatus['RESOLVED'] ?? 0,
                'highSeverityEvents' => ($bySeverity['HIGH'] ?? 0) + ($bySeverity['CRITICAL'] ?? 0),
                'byStatus' => $byStatus,
                'bySeverity' => $bySeverity,
                'severityBreakdown' => $bySeverity,
            ],
        ]);
    }

    public function show(int $id): JsonResponse
    {
        $event = SecurityEvent::with('user')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $event,
        ]);
    }

    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|string|in:OPEN,INVESTIGATING,RESOLVED,FALSE_POSITIVE',
            'notes' => 'nullable|string',
        ]);

        $event = SecurityEvent::findOrFail($id);
        $event->update([
            'status' => $validated['status'],
            'resolution_notes' => $validated['notes'] ?? $event->resolution_notes,
        ]);

        return response()->json([
            'success' => true,
            'message' => "Security event status updated to {$validated['status']}.",
            'data' => $event,
        ]);
    }
}


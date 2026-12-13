<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditEvent;
use App\Models\AuditExportJob;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AuditController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = AuditEvent::with('actor');

        if ($request->filled('action')) {
            $query->where('action', $request->action);
        }

        if ($request->filled('resourceType')) {
            $query->where('resource_type', $request->resourceType);
        }

        if ($request->filled('severity')) {
            $query->where('severity', $request->severity);
        }

        $events = $query->orderBy('created_at', 'desc')->paginate($request->input('limit', 25));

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

    public function show(int $id): JsonResponse
    {
        $event = AuditEvent::with('actor')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $event,
        ]);
    }

    public function verifyIntegrity(): JsonResponse
    {
        $result = AuditService::verifyChainIntegrity();

        return response()->json([
            'success' => true,
            'data' => $result,
        ]);
    }

    public function export(Request $request): JsonResponse
    {
        $jobId = Str::uuid()->toString();

        $job = AuditExportJob::create([
            'job_id' => $jobId,
            'requested_by' => $request->user()->id,
            'format' => $request->input('format', 'CSV'),
            'status' => 'COMPLETED',
            'file_path' => "exports/audit_{$jobId}.csv",
            'filters' => $request->all(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Audit export job queued.',
            'data' => $job,
        ], 202);
    }
}


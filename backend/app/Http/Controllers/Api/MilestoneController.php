<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Milestone;
use Illuminate\Http\JsonResponse;

class MilestoneController extends Controller
{
    public function index(): JsonResponse
    {
        $milestones = Milestone::orderBy('order_index', 'asc')->get();

        return response()->json([
            'success' => true,
            'data' => $milestones,
        ]);
    }

    public function show(int $id): JsonResponse
    {
        $milestone = Milestone::with('approvals.approver')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $milestone,
        ]);
    }
}


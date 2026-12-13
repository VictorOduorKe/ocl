<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Milestone;
use App\Models\MilestoneApprovalAudit;
use App\Models\MilestoneChangeAudit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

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
        $milestone = Milestone::with(['approvals.approver', 'changeAudits.actor'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $milestone,
        ]);
    }

    public function approve(Request $request, int $id): JsonResponse
    {
        $milestone = Milestone::findOrFail($id);
        $milestone->update(['status' => 'COMPLETED']);

        MilestoneApprovalAudit::create([
            'milestone_id' => $milestone->id,
            'approver_id' => $request->user()->id,
            'decision' => 'APPROVED',
            'notes' => $request->input('notes', 'Milestone verified and approved by administrator'),
        ]);

        return response()->json([
            'success' => true,
            'message' => "Milestone {$milestone->milestone_code} approved.",
            'data' => $milestone,
        ]);
    }

    public function reject(Request $request, int $id): JsonResponse
    {
        $milestone = Milestone::findOrFail($id);
        $milestone->update(['status' => 'IN_PROGRESS']);

        MilestoneApprovalAudit::create([
            'milestone_id' => $milestone->id,
            'approver_id' => $request->user()->id,
            'decision' => 'REJECTED',
            'notes' => $request->input('notes', 'Milestone verification rejected'),
        ]);

        return response()->json([
            'success' => true,
            'message' => "Milestone {$milestone->milestone_code} rejected.",
            'data' => $milestone,
        ]);
    }

    public function reportRegression(Request $request, int $id): JsonResponse
    {
        $milestone = Milestone::findOrFail($id);
        $milestone->update(['status' => 'REGRESSION_REPORTED']);

        MilestoneApprovalAudit::create([
            'milestone_id' => $milestone->id,
            'approver_id' => $request->user()->id,
            'decision' => 'REGRESSION_FLAGGED',
            'notes' => $request->input('notes', 'Regression reported on milestone functionality'),
        ]);

        return response()->json([
            'success' => true,
            'message' => "Milestone {$milestone->milestone_code} flagged for regression.",
            'data' => $milestone,
        ]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $milestone = Milestone::findOrFail($id);

        $validated = $request->validate([
            'title' => 'sometimes|string',
            'description' => 'sometimes|string',
            'status' => 'sometimes|string|in:NOT_STARTED,IN_PROGRESS,NEEDS_VERIFICATION,COMPLETED,REGRESSION_REPORTED',
        ]);

        $milestone->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Milestone updated.',
            'data' => $milestone,
        ]);
    }
}


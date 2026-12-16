<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Milestone;
use App\Models\MilestoneApprovalAudit;
use App\Models\MilestoneChangeAudit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class MilestoneController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'milestone_code' => 'required|string|max:32|unique:milestone_roadmap,milestone_code',
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'status' => 'sometimes|string|in:NOT_STARTED,IN_PROGRESS,NEEDS_VERIFICATION,COMPLETED,REGRESSION_REPORTED',
            'order_index' => 'sometimes|integer|min:0',
            'verification_criteria' => 'nullable|array',
            'verification_criteria.*' => 'string',
        ]);

        $milestone = Milestone::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Milestone created.',
            'data' => $milestone,
        ], 201);
    }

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
            'milestone_code' => 'sometimes|required|string|max:32|unique:milestone_roadmap,milestone_code,' . $milestone->id,
            'title' => 'sometimes|required|string|max:255',
            'description' => 'sometimes|required|string',
            'status' => 'sometimes|string|in:NOT_STARTED,IN_PROGRESS,NEEDS_VERIFICATION,COMPLETED,REGRESSION_REPORTED',
            'order_index' => 'sometimes|required|integer|min:0',
            'verification_criteria' => 'sometimes|nullable|array',
            'verification_criteria.*' => 'string',
        ]);

        DB::transaction(function () use ($milestone, $validated, $request) {
            $oldValues = [];
            foreach (array_keys($validated) as $field) {
                $oldValues[$field] = $milestone->getAttribute($field);
            }

            $milestone->update($validated);

            foreach ($validated as $field => $value) {
                $oldValue = $this->auditValue($oldValues[$field]);
                $newValue = $this->auditValue($milestone->getAttribute($field));
                if ($oldValue === $newValue) {
                    continue;
                }

                MilestoneChangeAudit::create([
                    'milestone_id' => $milestone->id,
                    'actor_id' => $request->user()->id,
                    'field_changed' => $field,
                    'old_value' => $oldValue,
                    'new_value' => $newValue,
                ]);
            }
        });

        $milestone->refresh();

        return response()->json([
            'success' => true,
            'message' => 'Milestone updated.',
            'data' => $milestone,
        ]);
    }

    private function auditValue(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        return is_array($value) ? json_encode($value, JSON_THROW_ON_ERROR) : (string) $value;
    }
}


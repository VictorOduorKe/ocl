<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Models\Report;
use App\Models\ReportAssignment;
use App\Models\ReportAttachment;
use App\Models\ReportInternalNote;
use App\Models\ReportReferral;
use App\Models\ReportStatusHistory;
use App\Models\ReportUpdate;
use App\Models\User;
use App\Models\UserNotificationPreference;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class IncidentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Report::with(['category', 'user', 'assignments.assignee']);

        // County liaison jurisdiction restriction
        if ($request->user()->is_county_liaison && $request->user()->liaison_county) {
            $query->where('county', $request->user()->liaison_county);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%")
                  ->orWhere('reference', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('category')) {
            $query->where('category_id', $request->category);
        }

        if ($request->filled('county') && ! $request->user()->is_county_liaison) {
            $query->where('county', $request->county);
        }

        $page = (int) $request->input('page', 1);
        $limit = (int) $request->input('limit', 15);

        $total = $query->count();
        $incidents = $query->orderBy('created_at', 'desc')
            ->skip(($page - 1) * $limit)
            ->take($limit)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $incidents,
            'pagination' => [
                'total' => $total,
                'page' => $page,
                'limit' => $limit,
                'totalPages' => (int) ceil($total / max($limit, 1)),
            ],
        ]);
    }

    public function assignees(): JsonResponse
    {
        $staff = User::whereIn('role', ['Admin', 'Moderator', 'Analyst'])
            ->where('is_active', true)
            ->get(['id', 'full_name', 'email', 'role']);

        return response()->json([
            'success' => true,
            'data' => $staff,
        ]);
    }

    public function show(string $reference): JsonResponse
    {
        $incident = Report::with([
            'category',
            'user',
            'attachments',
            'statusHistory.changedByUser',
            'assignments.assignee',
            'assignments.assigner',
            'internalNotes.author',
            'updates.author',
            'referrals.referrer',
        ])->where('reference', $reference)->firstOrFail();

        return response()->json([
            'success' => true,
            'data' => $incident,
        ]);
    }

    public function updateStatus(Request $request, string $reference): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|string|in:Submitted,Under Review,Verified,Assigned,In Progress,Resolved,Closed,Rejected,Dismissed',
            'note' => 'nullable|string',
        ]);

        $incident = Report::where('reference', $reference)->firstOrFail();

        DB::transaction(function () use ($incident, $validated, $request) {
            $incident->update(['status' => $validated['status']]);

            ReportStatusHistory::create([
                'report_id' => $incident->id,
                'status' => $validated['status'],
                'changed_by' => $request->user()->id,
                'note' => $validated['note'] ?? "Status updated to {$validated['status']}",
                'is_public' => true,
            ]);
        });

        return response()->json([
            'success' => true,
            'message' => "Incident status updated to {$validated['status']}.",
            'data' => $incident->fresh(['statusHistory']),
        ]);
    }

    public function assign(Request $request, string $reference): JsonResponse
    {
        $validated = $request->validate([
            'assignedTo' => 'required|integer|exists:users,id',
            'notes' => 'nullable|string',
        ]);

        $incident = Report::where('reference', $reference)->firstOrFail();

        DB::transaction(function () use ($incident, $validated, $request) {
            // Unassign any currently active assignment
            ReportAssignment::where('report_id', $incident->id)
                ->whereNull('unassigned_at')
                ->update(['unassigned_at' => now()]);

            ReportAssignment::create([
                'report_id' => $incident->id,
                'assigned_to' => $validated['assignedTo'],
                'assigned_by' => $request->user()->id,
                'assigned_at' => now(),
                'notes' => $validated['notes'] ?? null,
            ]);

            if ($incident->status === 'Submitted' || $incident->status === 'Under Review') {
                $incident->update(['status' => 'Assigned']);
                ReportStatusHistory::create([
                    'report_id' => $incident->id,
                    'status' => 'Assigned',
                    'changed_by' => $request->user()->id,
                    'note' => 'Case assigned to officer.',
                    'is_public' => true,
                ]);
            }
        });

        return response()->json([
            'success' => true,
            'message' => 'Incident assigned successfully.',
        ]);
    }

    public function unassign(Request $request, string $reference): JsonResponse
    {
        $incident = Report::where('reference', $reference)->firstOrFail();

        ReportAssignment::where('report_id', $incident->id)
            ->whereNull('unassigned_at')
            ->update([
                'unassigned_at' => now(),
                'notes' => $request->input('notes', 'Unassigned by administrator'),
            ]);

        return response()->json([
            'success' => true,
            'message' => 'Incident unassigned successfully.',
        ]);
    }

    public function addInternalNote(Request $request, string $reference): JsonResponse
    {
        $validated = $request->validate([
            'note' => 'required|string',
        ]);

        $incident = Report::where('reference', $reference)->firstOrFail();

        $note = ReportInternalNote::create([
            'report_id' => $incident->id,
            'author_id' => $request->user()->id,
            'note' => $validated['note'],
            'created_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Internal note recorded.',
            'data' => $note->load('author'),
        ], 201);
    }

    public function addUpdate(Request $request, string $reference): JsonResponse
    {
        $validated = $request->validate([
            'updateText' => 'required|string|max:5000',
        ]);

        $incident = Report::where('reference', $reference)->firstOrFail();

        $update = DB::transaction(function () use ($incident, $request, $validated) {
            $update = ReportUpdate::create([
                'report_id' => $incident->id,
                'author_id' => $request->user()->id,
                'update_text' => trim($validated['updateText']),
                'created_at' => now(),
            ]);

            $preferences = UserNotificationPreference::where('user_id', $incident->user_id)->first();
            if ($preferences?->in_app_notifications ?? true) {
                Notification::create([
                    'user_id' => $incident->user_id,
                    'type' => 'REPORT_UPDATE',
                    'title' => 'New feedback on your report',
                    'message' => 'A staff member added feedback to one of your reports. Sign in to view it.',
                    'action_url' => '/reports/my',
                    'dedupe_key' => 'report_update_' . $update->id,
                    'created_at' => now(),
                ]);
            }

            return $update->load('author:id,full_name,role');
        });

        return response()->json([
            'success' => true,
            'message' => 'Citizen-facing update published.',
            'data' => $update,
        ], 201);
    }

    public function createReferral(Request $request, string $reference): JsonResponse
    {
        $validated = $request->validate([
            'agencyName' => 'required|string|max:255',
            'agencyType' => 'required|string|max:100',
            'contactPerson' => 'nullable|string|max:255',
            'contactEmail' => 'nullable|email|max:255',
            'referralReference' => 'nullable|string|max:100',
            'notes' => 'nullable|string',
        ]);

        $incident = Report::where('reference', $reference)->firstOrFail();

        $referral = ReportReferral::create([
            'report_id' => $incident->id,
            'agency_name' => $validated['agencyName'],
            'agency_type' => $validated['agencyType'],
            'contact_person' => $validated['contactPerson'] ?? null,
            'contact_email' => $validated['contactEmail'] ?? null,
            'referral_reference' => $validated['referralReference'] ?? null,
            'status' => 'SENT',
            'referred_by' => $request->user()->id,
            'notes' => $validated['notes'] ?? null,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'External agency referral created.',
            'data' => $referral->load('referrer'),
        ], 201);
    }

    public function updateReferral(Request $request, string $reference, int $referralId): JsonResponse
    {
        $validated = $request->validate([
            'status' => 'required|string|in:PENDING,SENT,ACKNOWLEDGED,ACTION_TAKEN,CLOSED',
            'notes' => 'nullable|string',
        ]);

        $incident = Report::where('reference', $reference)->firstOrFail();
        $referral = ReportReferral::where('id', $referralId)
            ->where('report_id', $incident->id)
            ->firstOrFail();

        $referral->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Referral status updated.',
            'data' => $referral,
        ]);
    }

    public function downloadAttachment(string $reference, int $attachmentId): BinaryFileResponse|JsonResponse
    {
        $incident = Report::where('reference', $reference)->firstOrFail();
        $attachment = ReportAttachment::where('id', $attachmentId)
            ->where('report_id', $incident->id)
            ->firstOrFail();

        if (! Storage::disk('local')->exists($attachment->file_path)) {
            return response()->json([
                'success' => false,
                'message' => 'Attachment file not found.',
            ], 404);
        }

        $fullPath = Storage::disk('local')->path($attachment->file_path);

        return response()->download($fullPath, $attachment->original_filename, [
            'Content-Type' => $attachment->mime_type,
        ]);
    }
}


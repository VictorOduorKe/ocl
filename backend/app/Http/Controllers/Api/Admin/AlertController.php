<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\CivicAlert;
use App\Models\CivicAlertAudit;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AlertController extends Controller
{
    public function summary(): JsonResponse
    {
        $total = CivicAlert::count();
        $published = CivicAlert::whereIn('status', ['PUBLISHED', 'ACTIVE'])->count();
        $pending = CivicAlert::whereIn('status', ['PENDING_VERIFICATION', 'PENDING_REVIEW'])->count();
        $drafts = CivicAlert::where('status', 'DRAFT')->count();

        $stats = [
            'total' => $total,
            'published' => $published,
            'active' => $published,
            'pending' => $pending,
            'pending_review' => $pending,
            'drafts' => $drafts,
        ];

        return response()->json([
            'success' => true,
            'data' => [
                'total' => $total,
                'published' => $published,
                'active' => $published,
                'pending' => $pending,
                'drafts' => $drafts,
                'summary' => $stats,
            ],
        ]);
    }

    public function index(Request $request): JsonResponse
    {
        $query = CivicAlert::with(['author', 'verifier']);

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('type')) {
            $query->where('alert_type', $request->type);
        }

        if ($request->filled('severity')) {
            $query->where('severity', $request->severity);
        }

        if ($request->filled('county')) {
            $query->where('county', $request->county);
        }

        $alerts = $query->orderBy('created_at', 'desc')->paginate($request->input('limit', 15));

        return response()->json([
            'success' => true,
            'data' => $alerts->items(),
            'pagination' => [
                'total' => $alerts->total(),
                'page' => $alerts->currentPage(),
                'limit' => $alerts->perPage(),
                'totalPages' => $alerts->lastPage(),
            ],
        ]);
    }

    public function show(int $id): JsonResponse
    {
        $alert = CivicAlert::with(['author', 'verifier', 'audits.actor'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $alert,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'alertType' => 'nullable|string',
            'alert_type' => 'nullable|string',
            'severity' => 'required|string|in:INFO,LOW,MODERATE,HIGH,CRITICAL',
            'scope' => 'nullable|string|in:NATIONAL,COUNTY,SUB_COUNTY,WARD',
            'county' => 'nullable|string|max:100',
            'subCounty' => 'nullable|string|max:100',
            'sub_county' => 'nullable|string|max:100',
            'ward' => 'nullable|string|max:100',
            'utilityType' => 'nullable|string',
            'utility_type' => 'nullable|string',
            'utility_service' => 'nullable|string',
            'outageStatus' => 'nullable|string',
            'outage_status' => 'nullable|string',
            'downtime_status' => 'nullable|string',
            'expectedRestoration' => 'nullable|date',
            'expected_restoration' => 'nullable|date',
            'status' => 'nullable|string',
        ]);

        $alertType = $validated['alert_type'] ?? $validated['alertType'] ?? 'OFFICIAL_COUNTY_ALERT';
        $scope = $validated['scope'] ?? 'COUNTY';

        $alert = CivicAlert::create([
            'title' => $validated['title'],
            'description' => $validated['description'],
            'alert_type' => $alertType,
            'severity' => $validated['severity'],
            'scope' => $scope,
            'county' => $validated['county'] ?? null,
            'sub_county' => $validated['sub_county'] ?? $validated['subCounty'] ?? null,
            'ward' => $validated['ward'] ?? null,
            'utility_type' => $validated['utility_service'] ?? $validated['utility_type'] ?? $validated['utilityType'] ?? 'NONE',
            'outage_status' => $validated['downtime_status'] ?? $validated['outage_status'] ?? $validated['outageStatus'] ?? 'NOT_APPLICABLE',
            'expected_restoration' => $validated['expected_restoration'] ?? $validated['expectedRestoration'] ?? null,
            'status' => $validated['status'] ?? 'DRAFT',
            'author_id' => $request->user()->id,
        ]);

        CivicAlertAudit::create([
            'alert_id' => $alert->id,
            'actor_id' => $request->user()->id,
            'action' => 'CREATED',
            'new_state' => $alert->toArray(),
            'notes' => 'Alert draft created.',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Alert created as draft.',
            'data' => $alert,
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $alert = CivicAlert::findOrFail($id);
        $oldState = $alert->toArray();

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'alertType' => 'nullable|string',
            'alert_type' => 'nullable|string',
            'severity' => 'sometimes|string|in:INFO,LOW,MODERATE,HIGH,CRITICAL',
            'scope' => 'sometimes|string|in:NATIONAL,COUNTY,SUB_COUNTY,WARD',
            'county' => 'nullable|string|max:100',
            'subCounty' => 'nullable|string|max:100',
            'sub_county' => 'nullable|string|max:100',
            'ward' => 'nullable|string|max:100',
            'utilityType' => 'nullable|string',
            'utility_type' => 'nullable|string',
            'utility_service' => 'nullable|string',
            'outageStatus' => 'nullable|string',
            'outage_status' => 'nullable|string',
            'downtime_status' => 'nullable|string',
            'expectedRestoration' => 'nullable|date',
            'expected_restoration' => 'nullable|date',
            'status' => 'nullable|string',
        ]);

        $updateData = [];
        if (isset($validated['title'])) $updateData['title'] = $validated['title'];
        if (isset($validated['description'])) $updateData['description'] = $validated['description'];
        if (isset($validated['alert_type']) || isset($validated['alertType'])) {
            $updateData['alert_type'] = $validated['alert_type'] ?? $validated['alertType'];
        }
        if (isset($validated['severity'])) $updateData['severity'] = $validated['severity'];
        if (isset($validated['scope'])) $updateData['scope'] = $validated['scope'];
        if (isset($validated['county'])) $updateData['county'] = $validated['county'];
        if (isset($validated['sub_county']) || isset($validated['subCounty'])) {
            $updateData['sub_county'] = $validated['sub_county'] ?? $validated['subCounty'];
        }
        if (isset($validated['ward'])) $updateData['ward'] = $validated['ward'];
        if (isset($validated['utility_service']) || isset($validated['utility_type']) || isset($validated['utilityType'])) {
            $updateData['utility_type'] = $validated['utility_service'] ?? $validated['utility_type'] ?? $validated['utilityType'];
        }
        if (isset($validated['downtime_status']) || isset($validated['outage_status']) || isset($validated['outageStatus'])) {
            $updateData['outage_status'] = $validated['downtime_status'] ?? $validated['outage_status'] ?? $validated['outageStatus'];
        }
        if (isset($validated['expected_restoration']) || isset($validated['expectedRestoration'])) {
            $updateData['expected_restoration'] = $validated['expected_restoration'] ?? $validated['expectedRestoration'];
        }
        if (isset($validated['status'])) $updateData['status'] = $validated['status'];

        $alert->update($updateData);

        CivicAlertAudit::create([
            'alert_id' => $alert->id,
            'actor_id' => $request->user()->id,
            'action' => 'EDITED',
            'previous_state' => $oldState,
            'new_state' => $alert->fresh()->toArray(),
            'notes' => 'Alert details updated.',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Alert updated successfully.',
            'data' => $alert,
        ]);
    }

    public function verify(Request $request, int $id): JsonResponse
    {
        $alert = CivicAlert::findOrFail($id);

        $targetStatus = $request->input(
            'status',
            $alert->alert_type === 'COMMUNITY_ADVISORY' ? 'ACTIVE' : 'VERIFIED'
        );
        if ($request->input('verification_status') === 'REJECTED' || $request->input('action') === 'REJECT') {
            $targetStatus = 'REJECTED';
        }

        $alert->update([
            'status' => $targetStatus,
            'verified_by' => $request->user()->id,
            'verified_at' => now(),
        ]);

        CivicAlertAudit::create([
            'alert_id' => $alert->id,
            'actor_id' => $request->user()->id,
            'action' => 'VERIFIED',
            'notes' => $request->input('notes', 'Alert verified by moderator'),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Alert verified successfully.',
            'data' => $alert->fresh(),
        ]);
    }

    public function publish(Request $request, int $id): JsonResponse
    {
        $alert = CivicAlert::findOrFail($id);

        DB::transaction(function () use ($alert, $request) {
            $alert->update([
                'status' => 'PUBLISHED',
                'published_at' => now(),
            ]);

            CivicAlertAudit::create([
                'alert_id' => $alert->id,
                'actor_id' => $request->user()->id,
                'action' => 'PUBLISHED',
                'notes' => 'Alert published to live public feed.',
            ]);

            // Broadcast in-app notifications to targeted users (or all if national)
            $usersQuery = User::where('is_active', true);
            if ($alert->scope !== 'NATIONAL' && $alert->county) {
                $usersQuery->where('county', $alert->county);
            }
            $targetUserIds = $usersQuery->pluck('id');

            foreach ($targetUserIds as $uId) {
                Notification::create([
                    'user_id' => $uId,
                    'type' => 'ALERT_PUBLISHED',
                    'title' => "Civic Alert: {$alert->title}",
                    'message' => substr($alert->description, 0, 200),
                    'action_url' => "/alerts/{$alert->id}",
                    'metadata' => ['alert_id' => $alert->id, 'severity' => $alert->severity],
                    'dedupe_key' => "alert_pub_{$alert->id}_{$uId}",
                ]);
            }
        });

        return response()->json([
            'success' => true,
            'message' => 'Alert published and notifications dispatched.',
            'data' => $alert,
        ]);
    }

    public function archive(Request $request, int $id): JsonResponse
    {
        $alert = CivicAlert::findOrFail($id);

        $alert->update([
            'status' => 'ARCHIVED',
            'archived_at' => now(),
        ]);

        CivicAlertAudit::create([
            'alert_id' => $alert->id,
            'actor_id' => $request->user()->id,
            'action' => 'ARCHIVED',
            'notes' => 'Alert archived.',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Alert archived.',
            'data' => $alert,
        ]);
    }
}


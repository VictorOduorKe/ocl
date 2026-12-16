<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CivicAlert;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AlertController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = CivicAlert::query()
            ->whereIn('status', ['PUBLISHED', 'ACTIVE']);

        if ($request->filled('category') || $request->filled('type') || $request->filled('alert_type')) {
            $cat = $request->input('category', $request->input('type', $request->input('alert_type')));
            if ($cat === 'UTILITIES' || $cat === 'UTILITY_DOWNTIME') {
                $query->where('alert_type', 'UTILITY_DOWNTIME');
            } else {
                $query->where('alert_type', $cat);
            }
        }

        if ($request->filled('severity')) {
            $query->where('severity', $request->severity);
        }

        if ($request->filled('county')) {
            $query->where(function ($q) use ($request) {
                $q->where('county', $request->county)
                  ->orWhere('scope', 'NATIONAL');
            });
        }

        if ($request->filled('search')) {
            $s = $request->search;
            $query->where(function ($q) use ($s) {
                $q->where('title', 'like', "%{$s}%")
                  ->orWhere('description', 'like', "%{$s}%");
            });
        }

        $alerts = $query->orderBy('created_at', 'desc')->paginate($request->input('limit', 12));

        return response()->json([
            'success' => true,
            'data' => collect($alerts->items())->map(fn (CivicAlert $alert) => $this->publicAlert($alert))->all(),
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
        $alert = CivicAlert::query()
            ->where('id', $id)
            ->whereIn('status', ['PUBLISHED', 'ACTIVE'])
            ->firstOrFail();

        return response()->json([
            'success' => true,
            'data' => $this->publicAlert($alert),
        ]);
    }

    public function storeCommunity(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'summary' => 'nullable|string',
            'county' => 'required|string|max:100',
            'sub_county' => 'nullable|string|max:100',
            'subCounty' => 'nullable|string|max:100',
            'ward' => 'nullable|string|max:100',
            'severity' => 'nullable|string',
            'alert_type' => 'nullable|string',
            'alertType' => 'nullable|string',
            'location_text' => 'nullable|string',
            'recommended_action' => 'nullable|string',
        ]);

        $alert = CivicAlert::create([
            'title' => $validated['title'],
            'description' => $validated['description'],
            'alert_type' => 'COMMUNITY_ADVISORY',
            'severity' => in_array($validated['severity'] ?? '', ['LOW', 'MODERATE']) ? $validated['severity'] : 'MODERATE',
            'scope' => 'COUNTY',
            'county' => $validated['county'],
            'sub_county' => $validated['sub_county'] ?? $validated['subCounty'] ?? null,
            'ward' => $validated['ward'] ?? null,
            'utility_type' => 'NONE',
            'outage_status' => 'NOT_APPLICABLE',
            'status' => 'PENDING_REVIEW',
            'author_id' => $request->user()->id,
        ]);

        \App\Models\CivicAlertAudit::create([
            'alert_id' => $alert->id,
            'actor_id' => $request->user()->id,
            'action' => 'SUBMITTED_COMMUNITY',
            'notes' => 'Community advisory submitted for moderator verification.',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Community advisory submitted. It will appear on the feed once verified by moderators.',
            'data' => $alert,
        ], 201);
    }

    private function publicAlert(CivicAlert $alert): array
    {
        $description = (string) $alert->description;

        return [
            'id' => $alert->id,
            'title' => $alert->title,
            'summary' => Str::limit($description, 240),
            'content' => $description,
            'category' => $alert->alert_type,
            'severity' => match ($alert->severity) {
                'CRITICAL' => 'CRITICAL',
                'HIGH' => 'WARNING',
                'MODERATE' => 'ADVISORY',
                default => 'INFO',
            },
            'county' => $alert->county,
            'ward' => $alert->ward,
            'scope' => $alert->scope === 'NATIONAL' ? 'National' : 'County',
            'status' => $alert->status,
            'sourceAuthority' => null,
            'verificationStatus' => $alert->verification_status,
            'createdAt' => ($alert->published_at ?? $alert->created_at)?->toISOString(),
        ];
    }
}


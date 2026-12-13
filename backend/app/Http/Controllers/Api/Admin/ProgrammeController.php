<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Programme;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProgrammeController extends Controller
{
    /**
     * List all programmes with pagination, relations, and filters.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Programme::ordered()->with(['thematicAreas', 'focusAreas']);

        if ($request->filled('thematic_area_id')) {
            $tId = $request->thematic_area_id;
            $query->whereHas('thematicAreas', function ($q) use ($tId) {
                $q->where('thematic_areas.id', $tId);
            });
        }

        if ($request->filled('focus_area_id')) {
            $fId = $request->focus_area_id;
            $query->whereHas('focusAreas', function ($q) use ($fId) {
                $q->where('focus_areas.id', $fId);
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('summary', 'like', "%{$search}%");
            });
        }

        $programmes = $query->paginate($request->input('limit', 20));

        return response()->json([
            'success' => true,
            'data' => $programmes->items(),
            'pagination' => [
                'total' => $programmes->total(),
                'page' => $programmes->currentPage(),
                'limit' => $programmes->perPage(),
                'totalPages' => $programmes->lastPage(),
            ],
        ]);
    }

    /**
     * Store a newly created programme with associated thematic and focus areas.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:programmes,slug',
            'summary' => 'nullable|string',
            'description' => 'nullable|string',
            'status' => 'required|in:PLANNED,ACTIVE,COMPLETED,ON_HOLD,ARCHIVED',
            'lead_person_or_team' => 'nullable|string|max:255',
            'contact_email' => 'nullable|email|max:255',
            'target_audience' => 'nullable|string|max:255',
            'coverage_area' => 'nullable|string|max:255',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'is_featured' => 'nullable|boolean',
            'is_active' => 'nullable|boolean',
            'display_order' => 'nullable|integer',
            'thematic_area_ids' => 'nullable|array',
            'thematic_area_ids.*' => 'exists:thematic_areas,id',
            'focus_area_ids' => 'nullable|array',
            'focus_area_ids.*' => 'exists:focus_areas,id',
        ]);

        $slug = !empty($validated['slug']) ? Str::slug($validated['slug']) : Str::slug($validated['title']);

        $programme = Programme::create([
            'title' => $validated['title'],
            'slug' => $slug,
            'summary' => $validated['summary'] ?? null,
            'description' => $validated['description'] ?? null,
            'status' => $validated['status'],
            'lead_person_or_team' => $validated['lead_person_or_team'] ?? null,
            'contact_email' => $validated['contact_email'] ?? null,
            'target_audience' => $validated['target_audience'] ?? null,
            'coverage_area' => $validated['coverage_area'] ?? null,
            'start_date' => $validated['start_date'] ?? null,
            'end_date' => $validated['end_date'] ?? null,
            'is_featured' => $validated['is_featured'] ?? false,
            'is_active' => $validated['is_active'] ?? true,
            'display_order' => $validated['display_order'] ?? 0,
        ]);

        if (!empty($validated['thematic_area_ids'])) {
            $programme->thematicAreas()->sync($validated['thematic_area_ids']);
        }

        if (!empty($validated['focus_area_ids'])) {
            $programme->focusAreas()->sync($validated['focus_area_ids']);
        }

        AuditService::logEvent(
            action: 'PROGRAMME_CREATED',
            resourceType: 'PROGRAMME',
            resourceId: (string) $programme->id,
            actor: $request->user(),
            metadata: ['title' => $programme->title, 'slug' => $programme->slug, 'status' => $programme->status],
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => 'Programme created successfully.',
            'data' => $programme->load(['thematicAreas', 'focusAreas']),
        ], 201);
    }

    /**
     * Show a single programme.
     */
    public function show(int $id): JsonResponse
    {
        $programme = Programme::with(['thematicAreas', 'focusAreas'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $programme,
        ]);
    }

    /**
     * Update an existing programme.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $programme = Programme::findOrFail($id);

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'slug' => 'sometimes|required|string|max:255|unique:programmes,slug,' . $programme->id,
            'summary' => 'nullable|string',
            'description' => 'nullable|string',
            'status' => 'sometimes|required|in:PLANNED,ACTIVE,COMPLETED,ON_HOLD,ARCHIVED',
            'lead_person_or_team' => 'nullable|string|max:255',
            'contact_email' => 'nullable|email|max:255',
            'target_audience' => 'nullable|string|max:255',
            'coverage_area' => 'nullable|string|max:255',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'is_featured' => 'nullable|boolean',
            'is_active' => 'nullable|boolean',
            'display_order' => 'nullable|integer',
            'thematic_area_ids' => 'nullable|array',
            'thematic_area_ids.*' => 'exists:thematic_areas,id',
            'focus_area_ids' => 'nullable|array',
            'focus_area_ids.*' => 'exists:focus_areas,id',
        ]);

        if (isset($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['slug']);
        }

        $programme->update($validated);

        if ($request->has('thematic_area_ids')) {
            $programme->thematicAreas()->sync($request->input('thematic_area_ids', []));
        }

        if ($request->has('focus_area_ids')) {
            $programme->focusAreas()->sync($request->input('focus_area_ids', []));
        }

        AuditService::logEvent(
            action: 'PROGRAMME_UPDATED',
            resourceType: 'PROGRAMME',
            resourceId: (string) $programme->id,
            actor: $request->user(),
            metadata: ['status' => $programme->status, 'title' => $programme->title],
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => 'Programme updated successfully.',
            'data' => $programme->fresh(['thematicAreas', 'focusAreas']),
        ]);
    }

    /**
     * Toggle visibility (activate / deactivate).
     */
    public function toggleStatus(Request $request, int $id): JsonResponse
    {
        $programme = Programme::findOrFail($id);
        $programme->is_active = !$programme->is_active;
        $programme->save();

        AuditService::logEvent(
            action: $programme->is_active ? 'PROGRAMME_ACTIVATED' : 'PROGRAMME_DEACTIVATED',
            resourceType: 'PROGRAMME',
            resourceId: (string) $programme->id,
            actor: $request->user(),
            metadata: ['is_active' => $programme->is_active],
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => 'Programme status changed to ' . ($programme->is_active ? 'active' : 'inactive') . '.',
            'data' => $programme,
        ]);
    }

    /**
     * Delete a programme.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $programme = Programme::findOrFail($id);
        $programme->thematicAreas()->detach();
        $programme->focusAreas()->detach();
        $programme->delete();

        AuditService::logEvent(
            action: 'PROGRAMME_DELETED',
            resourceType: 'PROGRAMME',
            resourceId: (string) $id,
            actor: $request->user(),
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => 'Programme deleted successfully.',
        ]);
    }
}


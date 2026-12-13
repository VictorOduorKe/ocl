<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\FocusArea;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class FocusAreaController extends Controller
{
    /**
     * List all focus areas with parent thematic area and programmes count.
     */
    public function index(Request $request): JsonResponse
    {
        $query = FocusArea::ordered()->with('thematicArea')->withCount('programmes');

        if ($request->filled('thematic_area_id')) {
            $query->where('thematic_area_id', $request->thematic_area_id);
        }

        return response()->json([
            'success' => true,
            'data' => $query->get(),
        ]);
    }

    /**
     * Store a newly created focus area.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'thematic_area_id' => 'required|exists:thematic_areas,id',
            'name' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:focus_areas,slug',
            'description' => 'required|string',
            'display_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        $slug = !empty($validated['slug']) ? Str::slug($validated['slug']) : Str::slug($validated['name']);

        $focusArea = FocusArea::create([
            'thematic_area_id' => $validated['thematic_area_id'],
            'name' => $validated['name'],
            'slug' => $slug,
            'description' => $validated['description'],
            'display_order' => $validated['display_order'] ?? 0,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        AuditService::logEvent(
            action: 'FOCUS_AREA_CREATED',
            resourceType: 'FOCUS_AREA',
            resourceId: (string) $focusArea->id,
            actor: $request->user(),
            metadata: ['name' => $focusArea->name, 'thematic_area_id' => $focusArea->thematic_area_id],
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => 'Focus area created successfully.',
            'data' => $focusArea->load('thematicArea'),
        ], 201);
    }

    /**
     * Show a focus area.
     */
    public function show(int $id): JsonResponse
    {
        $focusArea = FocusArea::with(['thematicArea', 'programmes'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $focusArea,
        ]);
    }

    /**
     * Update an existing focus area.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $focusArea = FocusArea::findOrFail($id);

        $validated = $request->validate([
            'thematic_area_id' => 'sometimes|required|exists:thematic_areas,id',
            'name' => 'sometimes|required|string|max:255',
            'slug' => 'sometimes|required|string|max:255|unique:focus_areas,slug,' . $focusArea->id,
            'description' => 'sometimes|required|string',
            'display_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        if (isset($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['slug']);
        }

        $focusArea->update($validated);

        AuditService::logEvent(
            action: 'FOCUS_AREA_UPDATED',
            resourceType: 'FOCUS_AREA',
            resourceId: (string) $focusArea->id,
            actor: $request->user(),
            metadata: ['new' => $focusArea->only(array_keys($validated))],
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => 'Focus area updated successfully.',
            'data' => $focusArea->fresh(['thematicArea']),
        ]);
    }

    /**
     * Toggle visibility (activate / deactivate).
     */
    public function toggleStatus(Request $request, int $id): JsonResponse
    {
        $focusArea = FocusArea::findOrFail($id);
        $focusArea->is_active = !$focusArea->is_active;
        $focusArea->save();

        AuditService::logEvent(
            action: $focusArea->is_active ? 'FOCUS_AREA_ACTIVATED' : 'FOCUS_AREA_DEACTIVATED',
            resourceType: 'FOCUS_AREA',
            resourceId: (string) $focusArea->id,
            actor: $request->user(),
            metadata: ['is_active' => $focusArea->is_active],
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => 'Focus area status changed to ' . ($focusArea->is_active ? 'active' : 'inactive') . '.',
            'data' => $focusArea,
        ]);
    }

    /**
     * Delete a focus area (only if no programmes associated).
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $focusArea = FocusArea::withCount('programmes')->findOrFail($id);

        if ($focusArea->programmes_count > 0) {
            return response()->json([
                'success' => false,
                'message' => "Cannot delete focus area because it is associated with {$focusArea->programmes_count} programme(s). Deactivate it instead.",
            ], 422);
        }

        $focusArea->delete();

        AuditService::logEvent(
            action: 'FOCUS_AREA_DELETED',
            resourceType: 'FOCUS_AREA',
            resourceId: (string) $id,
            actor: $request->user(),
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => 'Focus area deleted successfully.',
        ]);
    }
}


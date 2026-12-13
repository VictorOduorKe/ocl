<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ThematicArea;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ThematicAreaController extends Controller
{
    /**
     * List all thematic areas (including inactive) with counts.
     */
    public function index(): JsonResponse
    {
        $thematicAreas = ThematicArea::ordered()
            ->withCount(['focusAreas', 'programmes'])
            ->with('focusAreas')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $thematicAreas,
        ]);
    }

    /**
     * Store a newly created thematic area.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:thematic_areas,name',
            'slug' => 'nullable|string|max:255|unique:thematic_areas,slug',
            'definition' => 'required|string',
            'description' => 'nullable|string',
            'icon' => 'nullable|string|max:64',
            'display_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        $slug = !empty($validated['slug']) ? Str::slug($validated['slug']) : Str::slug($validated['name']);

        $thematicArea = ThematicArea::create([
            'name' => $validated['name'],
            'slug' => $slug,
            'definition' => $validated['definition'],
            'description' => $validated['description'] ?? null,
            'icon' => $validated['icon'] ?? 'Cpu',
            'display_order' => $validated['display_order'] ?? 0,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        AuditService::logEvent(
            action: 'THEMATIC_AREA_CREATED',
            resourceType: 'THEMATIC_AREA',
            resourceId: (string) $thematicArea->id,
            actor: $request->user(),
            metadata: ['name' => $thematicArea->name, 'slug' => $thematicArea->slug],
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => 'Thematic area created successfully.',
            'data' => $thematicArea,
        ], 201);
    }

    /**
     * Show a single thematic area with its focus areas and programmes.
     */
    public function show(int $id): JsonResponse
    {
        $thematicArea = ThematicArea::with(['focusAreas', 'programmes'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $thematicArea,
        ]);
    }

    /**
     * Update an existing thematic area.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $thematicArea = ThematicArea::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255|unique:thematic_areas,name,' . $thematicArea->id,
            'slug' => 'sometimes|required|string|max:255|unique:thematic_areas,slug,' . $thematicArea->id,
            'definition' => 'sometimes|required|string',
            'description' => 'nullable|string',
            'icon' => 'nullable|string|max:64',
            'display_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        if (isset($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['slug']);
        }

        $oldValues = $thematicArea->only(['name', 'definition', 'is_active', 'display_order']);
        $thematicArea->update($validated);

        AuditService::logEvent(
            action: 'THEMATIC_AREA_UPDATED',
            resourceType: 'THEMATIC_AREA',
            resourceId: (string) $thematicArea->id,
            actor: $request->user(),
            metadata: ['old' => $oldValues, 'new' => $thematicArea->only(array_keys($validated))],
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => 'Thematic area updated successfully.',
            'data' => $thematicArea->fresh(['focusAreas']),
        ]);
    }

    /**
     * Toggle visibility (activate / deactivate).
     */
    public function toggleStatus(Request $request, int $id): JsonResponse
    {
        $thematicArea = ThematicArea::findOrFail($id);
        $thematicArea->is_active = !$thematicArea->is_active;
        $thematicArea->save();

        AuditService::logEvent(
            action: $thematicArea->is_active ? 'THEMATIC_AREA_ACTIVATED' : 'THEMATIC_AREA_DEACTIVATED',
            resourceType: 'THEMATIC_AREA',
            resourceId: (string) $thematicArea->id,
            actor: $request->user(),
            metadata: ['is_active' => $thematicArea->is_active],
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => 'Thematic area status changed to ' . ($thematicArea->is_active ? 'active' : 'inactive') . '.',
            'data' => $thematicArea,
        ]);
    }

    /**
     * Delete a thematic area (only if no programmes or focus areas associated).
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $thematicArea = ThematicArea::withCount(['focusAreas', 'programmes'])->findOrFail($id);

        if ($thematicArea->focus_areas_count > 0 || $thematicArea->programmes_count > 0) {
            return response()->json([
                'success' => false,
                'message' => "Cannot delete thematic area because it has {$thematicArea->focus_areas_count} focus area(s) and {$thematicArea->programmes_count} programme(s) associated. Deactivate it instead.",
            ], 422);
        }

        $thematicArea->delete();

        AuditService::logEvent(
            action: 'THEMATIC_AREA_DELETED',
            resourceType: 'THEMATIC_AREA',
            resourceId: (string) $id,
            actor: $request->user(),
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => 'Thematic area deleted successfully.',
        ]);
    }
}


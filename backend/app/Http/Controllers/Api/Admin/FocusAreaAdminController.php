<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\FocusArea;
use App\Models\ThematicArea;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class FocusAreaAdminController extends Controller
{
    /**
     * List all focus areas with optional filter by thematic area.
     */
    public function index(Request $request): JsonResponse
    {
        $query = FocusArea::with('thematicArea')->withCount('programmes');

        if ($request->filled('thematic_area_id')) {
            $query->where('thematic_area_id', $request->input('thematic_area_id'));
        }

        $focusAreas = $query->orderBy('thematic_area_id', 'asc')
            ->orderBy('display_order', 'asc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $focusAreas
        ]);
    }

    /**
     * Create a new focus area.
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

        if (empty($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['name']);
            // Ensure unique slug
            $originalSlug = $validated['slug'];
            $count = 1;
            while (FocusArea::where('slug', $validated['slug'])->exists()) {
                $validated['slug'] = "{$originalSlug}-{$count}";
                $count++;
            }
        }

        $validated['display_order'] = $validated['display_order'] ?? (FocusArea::where('thematic_area_id', $validated['thematic_area_id'])->max('display_order') + 1);
        $validated['is_active'] = $validated['is_active'] ?? true;

        $focusArea = FocusArea::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Focus area created successfully.',
            'data' => $focusArea->load('thematicArea')
        ], 201);
    }

    /**
     * Get single focus area.
     */
    public function show(int $id): JsonResponse
    {
        $focusArea = FocusArea::with(['thematicArea', 'programmes'])->find($id);

        if (!$focusArea) {
            return response()->json([
                'success' => false,
                'message' => 'Focus area not found.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $focusArea
        ]);
    }

    /**
     * Update an existing focus area.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $focusArea = FocusArea::find($id);

        if (!$focusArea) {
            return response()->json([
                'success' => false,
                'message' => 'Focus area not found.'
            ], 404);
        }

        $validated = $request->validate([
            'thematic_area_id' => 'required|exists:thematic_areas,id',
            'name' => 'required|string|max:255',
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('focus_areas', 'slug')->ignore($id)],
            'description' => 'required|string',
            'display_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        if (empty($validated['slug']) && $validated['name'] !== $focusArea->name) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        $focusArea->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Focus area updated successfully.',
            'data' => $focusArea->fresh(['thematicArea'])
        ]);
    }

    /**
     * Toggle active status.
     */
    public function toggleStatus(int $id): JsonResponse
    {
        $focusArea = FocusArea::find($id);

        if (!$focusArea) {
            return response()->json([
                'success' => false,
                'message' => 'Focus area not found.'
            ], 404);
        }

        $focusArea->is_active = !$focusArea->is_active;
        $focusArea->save();

        return response()->json([
            'success' => true,
            'message' => 'Focus area status updated.',
            'data' => [
                'id' => $focusArea->id,
                'is_active' => $focusArea->is_active
            ]
        ]);
    }

    /**
     * Soft delete a focus area.
     */
    public function destroy(int $id): JsonResponse
    {
        $focusArea = FocusArea::withCount('programmes')->find($id);

        if (!$focusArea) {
            return response()->json([
                'success' => false,
                'message' => 'Focus area not found.'
            ], 404);
        }

        if ($focusArea->programmes_count > 0) {
            return response()->json([
                'success' => false,
                'message' => "Cannot delete focus area associated with {$focusArea->programmes_count} programmes. Reassign or archive the programmes first."
            ], 422);
        }

        $focusArea->delete();

        return response()->json([
            'success' => true,
            'message' => 'Focus area deleted successfully.'
        ]);
    }
}

<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ThematicArea;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ThematicAreaAdminController extends Controller
{
    /**
     * List all thematic areas (active and inactive) for admin management.
     */
    public function index(): JsonResponse
    {
        $thematicAreas = ThematicArea::orderBy('display_order', 'asc')
            ->with(['focusAreas' => function ($q) {
                $q->orderBy('display_order', 'asc');
            }])
            ->withCount(['programmes', 'focusAreas'])
            ->get();

        return response()->json([
            'success' => true,
            'data' => $thematicAreas
        ]);
    }

    /**
     * Create a new thematic area.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:thematic_areas,name',
            'slug' => 'nullable|string|max:255|unique:thematic_areas,slug',
            'definition' => 'required|string',
            'summary' => 'nullable|string',
            'icon' => 'nullable|string|max:50',
            'display_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        if (empty($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        $validated['display_order'] = $validated['display_order'] ?? (ThematicArea::max('display_order') + 1);
        $validated['is_active'] = $validated['is_active'] ?? true;

        $thematicArea = ThematicArea::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Thematic area created successfully.',
            'data' => $thematicArea->load('focusAreas')
        ], 201);
    }

    /**
     * Get single thematic area details for admin.
     */
    public function show(int $id): JsonResponse
    {
        $thematicArea = ThematicArea::with(['focusAreas', 'programmes.focusArea'])->find($id);

        if (!$thematicArea) {
            return response()->json([
                'success' => false,
                'message' => 'Thematic area not found.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $thematicArea
        ]);
    }

    /**
     * Update an existing thematic area.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $thematicArea = ThematicArea::find($id);

        if (!$thematicArea) {
            return response()->json([
                'success' => false,
                'message' => 'Thematic area not found.'
            ], 404);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', Rule::unique('thematic_areas', 'name')->ignore($id)],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('thematic_areas', 'slug')->ignore($id)],
            'definition' => 'required|string',
            'summary' => 'nullable|string',
            'icon' => 'nullable|string|max:50',
            'display_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        if (empty($validated['slug']) && $validated['name'] !== $thematicArea->name) {
            $validated['slug'] = Str::slug($validated['name']);
        }

        $thematicArea->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Thematic area updated successfully.',
            'data' => $thematicArea->fresh(['focusAreas'])
        ]);
    }

    /**
     * Toggle active/inactive status of a thematic area.
     */
    public function toggleStatus(int $id): JsonResponse
    {
        $thematicArea = ThematicArea::find($id);

        if (!$thematicArea) {
            return response()->json([
                'success' => false,
                'message' => 'Thematic area not found.'
            ], 404);
        }

        $thematicArea->is_active = !$thematicArea->is_active;
        $thematicArea->save();

        return response()->json([
            'success' => true,
            'message' => 'Thematic area status updated.',
            'data' => [
                'id' => $thematicArea->id,
                'is_active' => $thematicArea->is_active
            ]
        ]);
    }

    /**
     * Reorder thematic areas.
     */
    public function reorder(Request $request): JsonResponse
    {
        $request->validate([
            'orders' => 'required|array',
            'orders.*.id' => 'required|exists:thematic_areas,id',
            'orders.*.display_order' => 'required|integer',
        ]);

        foreach ($request->input('orders') as $item) {
            ThematicArea::where('id', $item['id'])->update(['display_order' => $item['display_order']]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Thematic areas reordered successfully.'
        ]);
    }

    /**
     * Soft delete a thematic area.
     */
    public function destroy(int $id): JsonResponse
    {
        $thematicArea = ThematicArea::withCount('programmes')->find($id);

        if (!$thematicArea) {
            return response()->json([
                'success' => false,
                'message' => 'Thematic area not found.'
            ], 404);
        }

        if ($thematicArea->programmes_count > 0) {
            return response()->json([
                'success' => false,
                'message' => "Cannot delete thematic area associated with {$thematicArea->programmes_count} programmes. Reassign or archive the programmes first."
            ], 422);
        }

        $thematicArea->delete();

        return response()->json([
            'success' => true,
            'message' => 'Thematic area deleted successfully.'
        ]);
    }
}

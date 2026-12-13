<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Programme;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ProgrammeAdminController extends Controller
{
    /**
     * List all programmes with pagination and filters.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Programme::with(['thematicArea', 'focusArea', 'focusAreas', 'creator']);

        if ($request->filled('thematic_area_id')) {
            $query->where('thematic_area_id', $request->input('thematic_area_id'));
        }

        if ($request->filled('focus_area_id')) {
            $focusAreaId = $request->input('focus_area_id');
            $query->where(function ($q) use ($focusAreaId) {
                $q->where('focus_area_id', $focusAreaId)
                  ->orWhereHas('focusAreas', function ($sub) use ($focusAreaId) {
                      $sub->where('focus_areas.id', $focusAreaId);
                  });
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        if ($request->filled('visibility')) {
            $query->where('visibility', $request->input('visibility'));
        }

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        $programmes = $query->orderBy('created_at', 'desc')
            ->paginate($request->input('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => $programmes->items(),
            'pagination' => [
                'current_page' => $programmes->currentPage(),
                'last_page' => $programmes->lastPage(),
                'per_page' => $programmes->perPage(),
                'total' => $programmes->total(),
            ]
        ]);
    }

    /**
     * Create a new programme.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'thematic_area_id' => 'required|exists:thematic_areas,id',
            'focus_area_id' => 'nullable|exists:focus_areas,id',
            'focus_area_ids' => 'nullable|array',
            'focus_area_ids.*' => 'exists:focus_areas,id',
            'title' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:programmes,slug',
            'description' => 'required|string',
            'objectives' => 'nullable|array',
            'status' => ['nullable', Rule::in(['PLANNING', 'ACTIVE', 'COMPLETED', 'ON_HOLD', 'ARCHIVED'])],
            'visibility' => ['nullable', Rule::in(['DRAFT', 'PUBLISHED', 'ARCHIVED'])],
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'lead_person' => 'nullable|string|max:255',
            'budget' => 'nullable|numeric|min:0',
            'location' => 'nullable|string|max:255',
        ]);

        if (empty($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['title']);
            $originalSlug = $validated['slug'];
            $count = 1;
            while (Programme::withTrashed()->where('slug', $validated['slug'])->exists()) {
                $validated['slug'] = "{$originalSlug}-{$count}";
                $count++;
            }
        }

        $validated['status'] = $validated['status'] ?? 'PLANNING';
        $validated['visibility'] = $validated['visibility'] ?? 'DRAFT';
        $validated['created_by'] = $request->user()?->id;

        $focusAreaIds = $validated['focus_area_ids'] ?? [];
        unset($validated['focus_area_ids']);

        $programme = Programme::create($validated);

        if (!empty($focusAreaIds)) {
            $programme->focusAreas()->sync($focusAreaIds);
        } elseif (!empty($programme->focus_area_id)) {
            $programme->focusAreas()->sync([$programme->focus_area_id]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Programme created successfully.',
            'data' => $programme->load(['thematicArea', 'focusArea', 'focusAreas'])
        ], 201);
    }

    /**
     * Get single programme for admin.
     */
    public function show(int $id): JsonResponse
    {
        $programme = Programme::with(['thematicArea', 'focusArea', 'focusAreas', 'creator'])->find($id);

        if (!$programme) {
            return response()->json([
                'success' => false,
                'message' => 'Programme not found.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $programme
        ]);
    }

    /**
     * Update an existing programme.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $programme = Programme::find($id);

        if (!$programme) {
            return response()->json([
                'success' => false,
                'message' => 'Programme not found.'
            ], 404);
        }

        $validated = $request->validate([
            'thematic_area_id' => 'required|exists:thematic_areas,id',
            'focus_area_id' => 'nullable|exists:focus_areas,id',
            'focus_area_ids' => 'nullable|array',
            'focus_area_ids.*' => 'exists:focus_areas,id',
            'title' => 'required|string|max:255',
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('programmes', 'slug')->ignore($id)],
            'description' => 'required|string',
            'objectives' => 'nullable|array',
            'status' => ['nullable', Rule::in(['PLANNING', 'ACTIVE', 'COMPLETED', 'ON_HOLD', 'ARCHIVED'])],
            'visibility' => ['nullable', Rule::in(['DRAFT', 'PUBLISHED', 'ARCHIVED'])],
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'lead_person' => 'nullable|string|max:255',
            'budget' => 'nullable|numeric|min:0',
            'location' => 'nullable|string|max:255',
        ]);

        if (empty($validated['slug']) && $validated['title'] !== $programme->title) {
            $validated['slug'] = Str::slug($validated['title']);
            $originalSlug = $validated['slug'];
            $count = 1;
            while (Programme::withTrashed()->where('slug', $validated['slug'])->where('id', '!=', $id)->exists()) {
                $validated['slug'] = "{$originalSlug}-{$count}";
                $count++;
            }
        }

        $focusAreaIds = $validated['focus_area_ids'] ?? null;
        unset($validated['focus_area_ids']);

        $programme->update($validated);

        if (is_array($focusAreaIds)) {
            $programme->focusAreas()->sync($focusAreaIds);
        } elseif (!empty($programme->focus_area_id)) {
            $programme->focusAreas()->syncWithoutDetaching([$programme->focus_area_id]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Programme updated successfully.',
            'data' => $programme->fresh(['thematicArea', 'focusArea', 'focusAreas'])
        ]);
    }

    /**
     * Quick update of status and visibility.
     */
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $programme = Programme::find($id);

        if (!$programme) {
            return response()->json([
                'success' => false,
                'message' => 'Programme not found.'
            ], 404);
        }

        $validated = $request->validate([
            'status' => ['nullable', Rule::in(['PLANNING', 'ACTIVE', 'COMPLETED', 'ON_HOLD', 'ARCHIVED'])],
            'visibility' => ['nullable', Rule::in(['DRAFT', 'PUBLISHED', 'ARCHIVED'])],
        ]);

        $programme->update(array_filter($validated));

        return response()->json([
            'success' => true,
            'message' => 'Programme status updated successfully.',
            'data' => [
                'id' => $programme->id,
                'status' => $programme->status,
                'visibility' => $programme->visibility,
            ]
        ]);
    }

    /**
     * Soft delete a programme.
     */
    public function destroy(int $id): JsonResponse
    {
        $programme = Programme::find($id);

        if (!$programme) {
            return response()->json([
                'success' => false,
                'message' => 'Programme not found.'
            ], 404);
        }

        $programme->delete();

        return response()->json([
            'success' => true,
            'message' => 'Programme deleted successfully.'
        ]);
    }
}

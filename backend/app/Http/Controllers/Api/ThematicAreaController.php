<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ThematicArea;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ThematicAreaController extends Controller
{
    /**
     * Display a listing of active thematic areas with active focus areas.
     */
    public function index(): JsonResponse
    {
        $thematicAreas = ThematicArea::active()
            ->ordered()
            ->with(['focusAreas' => function ($query) {
                $query->active()->ordered();
            }])
            ->withCount(['focusAreas' => function ($query) {
                $query->active();
            }])
            ->withCount(['programmes' => function ($query) {
                $query->active();
            }])
            ->get();

        return response()->json([
            'success' => true,
            'data' => $thematicAreas,
        ]);
    }

    /**
     * Display the specified thematic area by slug or id.
     */
    public function show(string $identifier): JsonResponse
    {
        $thematicArea = ThematicArea::active()
            ->where(function ($query) use ($identifier) {
                $query->where('slug', $identifier)
                    ->orWhere('id', $identifier);
            })
            ->with(['focusAreas' => function ($query) {
                $query->active()->ordered();
            }])
            ->with(['programmes' => function ($query) {
                $query->active()->ordered()->with('focusAreas');
            }])
            ->firstOrFail();

        return response()->json([
            'success' => true,
            'data' => $thematicArea,
        ]);
    }

    /**
     * List focus areas for a thematic area.
     */
    public function focusAreas(string $identifier): JsonResponse
    {
        $thematicArea = ThematicArea::active()
            ->where(function ($query) use ($identifier) {
                $query->where('slug', $identifier)
                    ->orWhere('id', $identifier);
            })
            ->firstOrFail();

        $focusAreas = $thematicArea->focusAreas()
            ->active()
            ->ordered()
            ->withCount(['programmes' => function ($query) {
                $query->active();
            }])
            ->get();

        return response()->json([
            'success' => true,
            'thematic_area' => [
                'id' => $thematicArea->id,
                'name' => $thematicArea->name,
                'slug' => $thematicArea->slug,
            ],
            'data' => $focusAreas,
        ]);
    }
}


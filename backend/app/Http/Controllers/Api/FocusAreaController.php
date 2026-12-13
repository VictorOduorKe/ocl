<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FocusArea;
use Illuminate\Http\JsonResponse;

class FocusAreaController extends Controller
{
    /**
     * Display a listing of all active focus areas with their parent thematic area.
     */
    public function index(): JsonResponse
    {
        $focusAreas = FocusArea::active()
            ->ordered()
            ->with(['thematicArea' => function ($query) {
                $query->active();
            }])
            ->withCount(['programmes' => function ($query) {
                $query->active();
            }])
            ->get();

        return response()->json([
            'success' => true,
            'data' => $focusAreas,
        ]);
    }

    /**
     * Display the specified focus area by slug or id.
     */
    public function show(string $identifier): JsonResponse
    {
        $focusArea = FocusArea::active()
            ->where(function ($query) use ($identifier) {
                $query->where('slug', $identifier)
                    ->orWhere('id', $identifier);
            })
            ->with(['thematicArea' => function ($query) {
                $query->active();
            }])
            ->with(['programmes' => function ($query) {
                $query->active()->ordered();
            }])
            ->firstOrFail();

        return response()->json([
            'success' => true,
            'data' => $focusArea,
        ]);
    }
}


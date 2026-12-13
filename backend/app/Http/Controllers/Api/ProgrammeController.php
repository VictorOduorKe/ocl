<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Programme;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProgrammeController extends Controller
{
    /**
     * Display a listing of active programmes with filters.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Programme::active()->ordered()->with(['thematicAreas', 'focusAreas']);

        if ($request->filled('thematic_area')) {
            $thematic = $request->thematic_area;
            $query->whereHas('thematicAreas', function ($q) use ($thematic) {
                $q->where('slug', $thematic)->orWhere('thematic_areas.id', $thematic);
            });
        }

        if ($request->filled('focus_area')) {
            $focus = $request->focus_area;
            $query->whereHas('focusAreas', function ($q) use ($focus) {
                $q->where('slug', $focus)->orWhere('focus_areas.id', $focus);
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('summary', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->boolean('featured')) {
            $query->featured();
        }

        $programmes = $query->paginate($request->input('limit', 15));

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
     * Display the specified programme by slug or id.
     */
    public function show(string $identifier): JsonResponse
    {
        $programme = Programme::active()
            ->where(function ($query) use ($identifier) {
                $query->where('slug', $identifier)
                    ->orWhere('id', $identifier);
            })
            ->with(['thematicAreas', 'focusAreas'])
            ->firstOrFail();

        return response()->json([
            'success' => true,
            'data' => $programme,
        ]);
    }
}


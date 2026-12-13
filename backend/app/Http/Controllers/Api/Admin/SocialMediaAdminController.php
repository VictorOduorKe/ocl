<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\SocialMediaLink;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SocialMediaAdminController extends Controller
{
    /**
     * List all social media accounts.
     */
    public function index(): JsonResponse
    {
        $links = SocialMediaLink::orderBy('display_order', 'asc')->get();

        return response()->json([
            'success' => true,
            'data' => $links
        ]);
    }

    /**
     * Create a new social media link.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'platform' => 'required|string|max:50',
            'url' => 'required|url|max:500',
            'display_label' => 'required|string|max:100',
            'display_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        $validated['display_order'] = $validated['display_order'] ?? (SocialMediaLink::max('display_order') + 1);
        $validated['is_active'] = $validated['is_active'] ?? true;

        $link = SocialMediaLink::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Social media account created successfully.',
            'data' => $link
        ], 201);
    }

    /**
     * Update social media account.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $link = SocialMediaLink::findOrFail($id);

        $validated = $request->validate([
            'platform' => 'required|string|max:50',
            'url' => 'required|url|max:500',
            'display_label' => 'required|string|max:100',
            'display_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        $link->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Social media account updated successfully.',
            'data' => $link->fresh()
        ]);
    }

    /**
     * Toggle active/inactive status.
     */
    public function toggleStatus(int $id): JsonResponse
    {
        $link = SocialMediaLink::findOrFail($id);
        $link->is_active = !$link->is_active;
        $link->save();

        return response()->json([
            'success' => true,
            'message' => 'Social media link status updated.',
            'data' => [
                'id' => $link->id,
                'is_active' => $link->is_active
            ]
        ]);
    }

    /**
     * Delete social media link.
     */
    public function destroy(int $id): JsonResponse
    {
        $link = SocialMediaLink::findOrFail($id);
        $link->delete();

        return response()->json([
            'success' => true,
            'message' => 'Social media account removed.'
        ]);
    }
}

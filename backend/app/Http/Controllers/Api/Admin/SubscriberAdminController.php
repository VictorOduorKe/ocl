<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\EmailSubscriber;
use App\Models\SubscriptionCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SubscriberAdminController extends Controller
{
    /**
     * List email subscribers with filtering and pagination.
     */
    public function index(Request $request): JsonResponse
    {
        $query = EmailSubscriber::with('categories');

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        if ($request->filled('category_id')) {
            $catId = $request->input('category_id');
            $query->whereHas('categories', function ($q) use ($catId) {
                $q->where('subscription_categories.id', $catId);
            });
        }

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where('email', 'like', "%{$search}%");
        }

        $subscribers = $query->orderBy('created_at', 'desc')
            ->paginate($request->input('per_page', 20));

        return response()->json([
            'success' => true,
            'data' => $subscribers->items(),
            'pagination' => [
                'current_page' => $subscribers->currentPage(),
                'last_page' => $subscribers->lastPage(),
                'per_page' => $subscribers->perPage(),
                'total' => $subscribers->total(),
            ]
        ]);
    }

    /**
     * Update subscriber status (e.g. Suppress, Re-activate).
     */
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $subscriber = EmailSubscriber::findOrFail($id);

        $validated = $request->validate([
            'status' => ['required', Rule::in(['PENDING_VERIFICATION', 'ACTIVE', 'UNSUBSCRIBED', 'SUPPRESSED'])],
            'suppression_reason' => 'nullable|string|max:255',
        ]);

        $subscriber->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Subscriber status updated.',
            'data' => $subscriber->fresh(['categories'])
        ]);
    }

    /**
     * Export permitted subscriber records.
     */
    public function export(Request $request): JsonResponse
    {
        $subscribers = EmailSubscriber::where('status', 'ACTIVE')
            ->with('categories')
            ->get()
            ->map(function ($s) {
                return [
                    'email' => $s->email,
                    'status' => $s->status,
                    'verified_at' => $s->verified_at?->toDateTimeString(),
                    'categories' => $s->categories->pluck('name')->implode('; '),
                    'consent_recorded_at' => $s->consent_recorded_at?->toDateTimeString(),
                ];
            });

        return response()->json([
            'success' => true,
            'total_active' => $subscribers->count(),
            'data' => $subscribers
        ]);
    }

    /**
     * Delete / Suppress subscriber.
     */
    public function destroy(int $id): JsonResponse
    {
        $subscriber = EmailSubscriber::findOrFail($id);
        $subscriber->delete();

        return response()->json([
            'success' => true,
            'message' => 'Subscriber record removed.'
        ]);
    }

    // --- SUBSCRIPTION CATEGORIES MANAGEMENT ---

    public function categories(): JsonResponse
    {
        $categories = SubscriptionCategory::withCount('subscribers')
            ->orderBy('display_order', 'asc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $categories
        ]);
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100|unique:subscription_categories,name',
            'slug' => 'nullable|string|max:100|unique:subscription_categories,slug',
            'description' => 'nullable|string|max:500',
            'display_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        if (empty($validated['slug'])) {
            $validated['slug'] = \Illuminate\Support\Str::slug($validated['name']);
        }

        $validated['display_order'] = $validated['display_order'] ?? (SubscriptionCategory::max('display_order') + 1);
        $validated['is_active'] = $validated['is_active'] ?? true;

        $category = SubscriptionCategory::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Subscription category created.',
            'data' => $category
        ], 201);
    }

    public function updateCategory(Request $request, int $id): JsonResponse
    {
        $category = SubscriptionCategory::findOrFail($id);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100', Rule::unique('subscription_categories', 'name')->ignore($id)],
            'description' => 'nullable|string|max:500',
            'display_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        $category->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Subscription category updated.',
            'data' => $category
        ]);
    }

    public function destroyCategory(int $id): JsonResponse
    {
        $category = SubscriptionCategory::withCount('subscribers')->findOrFail($id);

        if ($category->subscribers_count > 0) {
            return response()->json([
                'success' => false,
                'message' => "Cannot delete category associated with {$category->subscribers_count} active subscribers."
            ], 422);
        }

        $category->delete();

        return response()->json([
            'success' => true,
            'message' => 'Subscription category deleted.'
        ]);
    }
}

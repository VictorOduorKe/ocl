<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\EmailSubscriber;
use App\Models\SubscriptionCategory;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminSubscriberController extends Controller
{
    // --- SUBSCRIBER MANAGEMENT ---

    public function getSubscribers(Request $request): JsonResponse
    {
        $query = EmailSubscriber::with('categories')->orderBy('created_at', 'desc');

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('category_id')) {
            $catId = $request->category_id;
            $query->whereHas('categories', function ($q) use ($catId) {
                $q->where('subscription_categories.id', $catId);
            });
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where('email', 'like', "%{$search}%");
        }

        $subscribers = $query->paginate($request->input('limit', 25));

        return response()->json([
            'success' => true,
            'data' => $subscribers->items(),
            'pagination' => [
                'total' => $subscribers->total(),
                'page' => $subscribers->currentPage(),
                'limit' => $subscribers->perPage(),
                'totalPages' => $subscribers->lastPage(),
            ],
        ]);
    }

    public function updateSubscriberStatus(Request $request, int $id): JsonResponse
    {
        $subscriber = EmailSubscriber::findOrFail($id);

        $validated = $request->validate([
            'status' => 'required|in:PENDING_VERIFICATION,ACTIVE,UNSUBSCRIBED,SUPPRESSED',
        ]);

        $old = $subscriber->status;
        $subscriber->update([
            'status' => $validated['status'],
            'unsubscribed_at' => in_array($validated['status'], ['UNSUBSCRIBED', 'SUPPRESSED']) ? now() : $subscriber->unsubscribed_at,
        ]);

        AuditService::logEvent(
            action: 'SUBSCRIBER_STATUS_UPDATED',
            resourceType: 'EMAIL_SUBSCRIBER',
            resourceId: (string) $subscriber->id,
            actor: $request->user(),
            metadata: ['old_status' => $old, 'new_status' => $subscriber->status, 'email' => $subscriber->email],
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => 'Subscriber status updated.',
            'data' => $subscriber->fresh(['categories']),
        ]);
    }

    public function deleteSubscriber(Request $request, int $id): JsonResponse
    {
        $subscriber = EmailSubscriber::findOrFail($id);
        $email = $subscriber->email;
        $subscriber->categories()->detach();
        $subscriber->delete();

        AuditService::logEvent(
            action: 'SUBSCRIBER_DELETED',
            resourceType: 'EMAIL_SUBSCRIBER',
            resourceId: (string) $id,
            actor: $request->user(),
            metadata: ['email' => $email],
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => 'Subscriber deleted.',
        ]);
    }

    public function exportSubscribers(Request $request): JsonResponse
    {
        $subscribers = EmailSubscriber::with('categories')
            ->where('status', 'ACTIVE')
            ->get();

        $rows = [];
        $rows[] = ['Email', 'Status', 'Verified At', 'Consent Recorded At', 'Categories'];

        foreach ($subscribers as $s) {
            $rows[] = [
                $s->email,
                $s->status,
                $s->verified_at?->toISOString() ?? 'N/A',
                $s->consent_recorded_at?->toISOString() ?? 'N/A',
                $s->categories->pluck('name')->implode('; '),
            ];
        }

        AuditService::logEvent(
            action: 'SUBSCRIBERS_EXPORTED',
            resourceType: 'EMAIL_SUBSCRIBER',
            actor: $request->user(),
            metadata: ['count' => count($rows) - 1],
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'data' => $rows,
            'total_active_subscribers' => count($rows) - 1,
        ]);
    }

    // --- SUBSCRIPTION CATEGORIES ---

    public function getCategories(): JsonResponse
    {
        $categories = SubscriptionCategory::ordered()
            ->withCount('subscribers')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $categories,
        ]);
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'slug' => 'nullable|string|max:100|unique:subscription_categories,slug',
            'description' => 'nullable|string',
            'display_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        $slug = !empty($validated['slug']) ? Str::slug($validated['slug']) : Str::slug($validated['name']);

        $category = SubscriptionCategory::create([
            'name' => $validated['name'],
            'slug' => $slug,
            'description' => $validated['description'] ?? null,
            'display_order' => $validated['display_order'] ?? 0,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        AuditService::logEvent(
            action: 'SUBSCRIPTION_CATEGORY_CREATED',
            resourceType: 'SUBSCRIPTION_CATEGORY',
            resourceId: (string) $category->id,
            actor: $request->user(),
            metadata: ['name' => $category->name],
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => 'Subscription category created.',
            'data' => $category,
        ], 201);
    }

    public function updateCategory(Request $request, int $id): JsonResponse
    {
        $category = SubscriptionCategory::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:100',
            'slug' => 'sometimes|required|string|max:100|unique:subscription_categories,slug,' . $category->id,
            'description' => 'nullable|string',
            'display_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        if (isset($validated['slug'])) {
            $validated['slug'] = Str::slug($validated['slug']);
        }

        $category->update($validated);

        AuditService::logEvent(
            action: 'SUBSCRIPTION_CATEGORY_UPDATED',
            resourceType: 'SUBSCRIPTION_CATEGORY',
            resourceId: (string) $category->id,
            actor: $request->user(),
            metadata: ['name' => $category->name],
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => 'Subscription category updated.',
            'data' => $category,
        ]);
    }

    public function toggleCategoryStatus(Request $request, int $id): JsonResponse
    {
        $category = SubscriptionCategory::findOrFail($id);
        $category->is_active = !$category->is_active;
        $category->save();

        AuditService::logEvent(
            action: $category->is_active ? 'SUBSCRIPTION_CATEGORY_ACTIVATED' : 'SUBSCRIPTION_CATEGORY_DEACTIVATED',
            resourceType: 'SUBSCRIPTION_CATEGORY',
            resourceId: (string) $category->id,
            actor: $request->user(),
            metadata: ['is_active' => $category->is_active],
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => 'Category status changed to ' . ($category->is_active ? 'active' : 'inactive') . '.',
            'data' => $category,
        ]);
    }
}


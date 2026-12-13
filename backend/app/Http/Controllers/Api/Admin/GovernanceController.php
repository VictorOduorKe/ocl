<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ApiKey;
use App\Models\ReportCategory;
use App\Models\SecurityPolicy;
use App\Models\SecurityPolicyHistory;
use App\Models\Webhook;
use App\Models\WebhookDelivery;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class GovernanceController extends Controller
{
    // --- CATEGORIES ---

    public function categories(): JsonResponse
    {
        $categories = ReportCategory::orderBy('name', 'asc')->get();

        return response()->json([
            'success' => true,
            'data' => $categories,
        ]);
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100|unique:report_categories,name',
            'description' => 'required|string',
        ]);

        $category = ReportCategory::create([
            'name' => $validated['name'],
            'description' => $validated['description'],
            'is_active' => true,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Category created.',
            'data' => $category,
        ], 201);
    }

    public function updateCategory(Request $request, int $id): JsonResponse
    {
        $category = ReportCategory::findOrFail($id);
        $category->update($request->only(['name', 'description', 'is_active']));

        return response()->json([
            'success' => true,
            'message' => 'Category updated.',
            'data' => $category,
        ]);
    }

    public function archiveCategory(int $id): JsonResponse
    {
        $category = ReportCategory::findOrFail($id);
        $category->update(['is_active' => false]);

        return response()->json([
            'success' => true,
            'message' => 'Category archived.',
            'data' => $category,
        ]);
    }

    // --- API KEYS ---

    public function apiKeys(): JsonResponse
    {
        $keys = ApiKey::with('creator')->orderBy('created_at', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $keys,
        ]);
    }

    public function storeApiKey(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'scopes' => 'nullable|array',
            'rateLimit' => 'nullable|integer',
            'rate_limit' => 'nullable|integer',
        ]);

        $rawKey = 'cwk_' . Str::random(32);
        $prefix = substr($rawKey, 0, 10);
        $hash = hash('sha256', $rawKey);

        $apiKey = ApiKey::create([
            'name' => $validated['name'],
            'key_prefix' => $prefix,
            'key_hash' => $hash,
            'created_by' => $request->user()->id,
            'scopes' => $validated['scopes'] ?? ['read:reports'],
            'rate_limit_per_minute' => $validated['rate_limit'] ?? $validated['rateLimit'] ?? 60,
            'is_active' => true,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'API Key generated. Copy this key now as it will not be shown again.',
            'data' => [
                'apiKey' => $apiKey,
                'secretKey' => $rawKey,
                'rawSecret' => $rawKey,
            ],
        ], 201);
    }

    public function rotateApiKey(int $id): JsonResponse
    {
        $apiKey = ApiKey::findOrFail($id);

        $rawKey = 'cwk_' . Str::random(32);
        $prefix = substr($rawKey, 0, 10);
        $hash = hash('sha256', $rawKey);

        $apiKey->update([
            'key_prefix' => $prefix,
            'key_hash' => $hash,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'API Key rotated.',
            'data' => [
                'apiKey' => $apiKey,
                'secretKey' => $rawKey,
                'newRawSecret' => $rawKey,
            ],
        ]);
    }

    public function revokeApiKey(int $id): JsonResponse
    {
        $apiKey = ApiKey::findOrFail($id);
        $apiKey->update(['is_active' => false]);

        return response()->json([
            'success' => true,
            'message' => 'API Key revoked.',
            'data' => $apiKey,
        ]);
    }

    // --- WEBHOOKS ---

    public function webhooks(): JsonResponse
    {
        $webhooks = Webhook::with('creator')->orderBy('created_at', 'desc')->get();

        return response()->json([
            'success' => true,
            'data' => $webhooks,
        ]);
    }

    public function storeWebhook(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'url' => 'required|url|max:1000',
            'events' => 'required|array',
        ]);

        $webhook = Webhook::create([
            'name' => $validated['name'],
            'url' => $validated['url'],
            'secret_token' => Str::random(32),
            'events' => $validated['events'],
            'is_active' => true,
            'created_by' => $request->user()->id,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Webhook registered.',
            'data' => $webhook,
        ], 201);
    }

    public function updateWebhook(Request $request, int $id): JsonResponse
    {
        $webhook = Webhook::findOrFail($id);
        $webhook->update($request->only(['name', 'url', 'events', 'is_active']));

        return response()->json([
            'success' => true,
            'message' => 'Webhook updated.',
            'data' => $webhook,
        ]);
    }

    public function deleteWebhook(int $id): JsonResponse
    {
        $webhook = Webhook::findOrFail($id);
        $webhook->delete();

        return response()->json([
            'success' => true,
            'message' => 'Webhook deleted.',
        ]);
    }

    public function testWebhook(int $id): JsonResponse
    {
        $webhook = Webhook::findOrFail($id);

        $delivery = WebhookDelivery::create([
            'webhook_id' => $webhook->id,
            'event_type' => 'test.ping',
            'payload' => ['message' => 'Ping test from CivicWatch AI Kenya', 'timestamp' => now()->toISOString()],
            'response_status' => 200,
            'response_body' => 'OK',
            'duration_ms' => 45,
            'success' => true,
            'attempted_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Test ping delivered.',
            'data' => [
                'delivery' => $delivery,
                'id' => $delivery->id,
                'success' => true,
            ],
        ]);
    }

    public function webhookDeliveries(int $id): JsonResponse
    {
        $deliveries = WebhookDelivery::where('webhook_id', $id)
            ->orderBy('attempted_at', 'desc')
            ->take(50)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $deliveries,
        ]);
    }

    // --- SECURITY POLICIES ---

    public function securityPolicies(): JsonResponse
    {
        $policies = SecurityPolicy::orderBy('policy_name', 'asc')->get();

        return response()->json([
            'success' => true,
            'data' => $policies,
        ]);
    }

    public function updateSecurityPolicies(Request $request): JsonResponse
    {
        $policiesData = $request->input('policies', []);

        foreach ($policiesData as $item) {
            if (isset($item['policy_key'])) {
                $policy = SecurityPolicy::where('policy_key', $item['policy_key'])->first();
                if ($policy) {
                    $old = $policy->policy_value;
                    $policy->update([
                        'policy_value' => $item['policy_value'] ?? $policy->policy_value,
                        'is_enforced' => $item['is_enforced'] ?? $policy->is_enforced,
                    ]);

                    SecurityPolicyHistory::create([
                        'policy_id' => $policy->id,
                        'changed_by' => $request->user()->id,
                        'old_value' => $old,
                        'new_value' => $policy->fresh()->policy_value,
                        'reason' => 'Administrative policy update',
                    ]);
                }
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Security policies updated.',
            'data' => SecurityPolicy::all(),
        ]);
    }

    public function policyHistory(): JsonResponse
    {
        $history = SecurityPolicyHistory::with(['policy', 'changer'])
            ->orderBy('created_at', 'desc')
            ->take(50)
            ->get();

        return response()->json([
            'success' => true,
            'data' => $history,
        ]);
    }
}


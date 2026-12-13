<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AlertSubscription;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SubscriptionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $subscriptions = AlertSubscription::where('user_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $subscriptions,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'county' => 'nullable|string|max:100',
            'alertType' => 'nullable|string',
            'alert_type' => 'nullable|string',
            'severityThreshold' => 'nullable|string|in:INFO,LOW,MODERATE,HIGH,CRITICAL',
            'severity_threshold' => 'nullable|string|in:INFO,LOW,MODERATE,HIGH,CRITICAL',
            'channel' => 'nullable|string|in:IN_APP,EMAIL,SMS',
        ]);

        $user = $request->user();
        $county = $validated['county'] ?? null;
        $alertType = $validated['alertType'] ?? $validated['alert_type'] ?? null;
        $severityThreshold = $validated['severityThreshold'] ?? $validated['severity_threshold'] ?? 'MODERATE';
        $channel = $validated['channel'] ?? 'IN_APP';

        $existing = AlertSubscription::where('user_id', $user->id)
            ->when($county, fn($q) => $q->where('county', $county))
            ->when($alertType, fn($q) => $q->where('alert_type', $alertType))
            ->first();

        if ($existing) {
            $data = array_merge($existing->toArray(), ['isDuplicate' => true, 'is_duplicate' => true]);
            return response()->json([
                'success' => true,
                'message' => 'Subscription already active.',
                'data' => $data,
            ], 201);
        }

        $sub = AlertSubscription::create([
            'user_id' => $user->id,
            'county' => $county,
            'alert_type' => $alertType,
            'severity_threshold' => $severityThreshold,
            'channel' => $channel,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Alert subscription registered.',
            'data' => $sub,
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $sub = AlertSubscription::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        $validated = $request->validate([
            'county' => 'nullable|string|max:100',
            'alertType' => 'nullable|string',
            'alert_type' => 'nullable|string',
            'severityThreshold' => 'nullable|string|in:INFO,LOW,MODERATE,HIGH,CRITICAL',
            'severity_threshold' => 'nullable|string|in:INFO,LOW,MODERATE,HIGH,CRITICAL',
            'channel' => 'nullable|string|in:IN_APP,EMAIL,SMS',
        ]);

        $sub->update([
            'county' => $validated['county'] ?? $sub->county,
            'alert_type' => $validated['alertType'] ?? $validated['alert_type'] ?? $sub->alert_type,
            'severity_threshold' => $validated['severityThreshold'] ?? $validated['severity_threshold'] ?? $sub->severity_threshold,
            'channel' => $validated['channel'] ?? $sub->channel,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Subscription updated.',
            'data' => $sub,
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $sub = AlertSubscription::where('id', $id)
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        $sub->delete();

        return response()->json([
            'success' => true,
            'message' => 'Subscription removed.',
        ]);
    }

    public function unsubscribe(Request $request): JsonResponse
    {
        if ($request->filled('id')) {
            AlertSubscription::where('id', $request->id)
                ->where('user_id', $request->user()?->id)
                ->delete();
        }

        return response()->json([
            'success' => true,
            'message' => 'Unsubscribed successfully.',
        ]);
    }
}


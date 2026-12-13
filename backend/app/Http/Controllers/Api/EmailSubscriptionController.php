<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\SubscriptionConfirmedMail;
use App\Mail\SubscriptionVerificationMail;
use App\Mail\UnsubscribeConfirmedMail;
use App\Models\EmailSubscriber;
use App\Models\SubscriptionCategory;
use App\Services\EmailDeliveryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class EmailSubscriptionController extends Controller
{
    /**
     * Get active subscription categories.
     */
    public function getCategories(): JsonResponse
    {
        $categories = SubscriptionCategory::active()
            ->orderBy('display_order', 'asc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $categories
        ]);
    }

    /**
     * Public email subscription intake (Double Opt-In).
     */
    public function subscribe(Request $request): JsonResponse
    {
        if (!$request->has('category_ids') && $request->has('categories')) {
            $request->merge(['category_ids' => $request->input('categories')]);
        }
        $validated = $request->validate([
            'email' => 'required|email|max:255',
            'category_ids' => 'required|array|min:1',
            'category_ids.*' => 'exists:subscription_categories,id',
            'consent' => 'required|boolean|accepted',
        ]);

        $email = strtolower(trim($validated['email']));
        $categoryIds = $validated['category_ids'];

        $frontendUrl = rtrim(config('app.frontend_url', env('FRONTEND_URL', 'http://localhost:5173')), '/');

        $subscriber = EmailSubscriber::where('email', $email)->first();

        if ($subscriber && $subscriber->status === 'ACTIVE') {
            // Already active subscriber: update category preferences
            $subscriber->categories()->sync($categoryIds);
            return response()->json([
                'success' => true,
                'status' => 'ACTIVE',
                'message' => 'Your subscription preferences have been successfully updated.',
            ]);
        }

        // Generate tokens
        $verificationToken = Str::random(64);
        $unsubscribeToken = $subscriber?->unsubscribe_token ?: Str::random(64);

        if (!$subscriber) {
            $subscriber = EmailSubscriber::create([
                'email' => $email,
                'status' => 'PENDING_VERIFICATION',
                'verification_token' => $verificationToken,
                'verification_token_expires_at' => now()->addHours(48),
                'unsubscribe_token' => $unsubscribeToken,
                'consent_given' => true,
                'consent_recorded_at' => now(),
                'consent_ip' => $request->ip(),
            ]);
        } else {
            $subscriber->update([
                'status' => 'PENDING_VERIFICATION',
                'verification_token' => $verificationToken,
                'verification_token_expires_at' => now()->addHours(48),
                'consent_given' => true,
                'consent_recorded_at' => now(),
                'consent_ip' => $request->ip(),
                'unsubscribed_at' => null,
            ]);
        }

        $subscriber->categories()->sync($categoryIds);

        // Send verification email
        $verificationUrl = "{$frontendUrl}/subscriptions/verify?token={$verificationToken}";

        app(EmailDeliveryService::class)->send(
            $email,
            new SubscriptionVerificationMail($subscriber, $verificationUrl)
        );

        return response()->json([
            'success' => true,
            'status' => 'PENDING_VERIFICATION',
            'message' => 'Please check your email to confirm and activate your subscription.',
        ], 201);
    }

    /**
     * Verify subscription via token.
     */
    public function verify(Request $request): JsonResponse
    {
        $token = $request->input('token') ?: $request->query('token');

        if (!$token || strlen($token) < 16) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or missing verification token.'
            ], 400);
        }

        $subscriber = EmailSubscriber::where('verification_token', $token)->first();

        if (!$subscriber) {
            return response()->json([
                'success' => false,
                'message' => 'Verification token not found or already verified.'
            ], 404);
        }

        if ($subscriber->verification_token_expires_at && $subscriber->verification_token_expires_at->isPast()) {
            return response()->json([
                'success' => false,
                'message' => 'This verification token has expired. Please subscribe again to receive a fresh verification link.'
            ], 410);
        }

        $subscriber->update([
            'status' => 'ACTIVE',
            'verified_at' => now(),
        ]);

        $subscriber->load('categories');

        $frontendUrl = rtrim(config('app.frontend_url', env('FRONTEND_URL', 'http://localhost:5173')), '/');
        $manageUrl = "{$frontendUrl}/subscriptions/manage?token={$subscriber->unsubscribe_token}";

        app(EmailDeliveryService::class)->send(
            $subscriber->email,
            new SubscriptionConfirmedMail($subscriber, $manageUrl)
        );

        $subscriber->update([
            'verification_token' => null,
            'verification_token_expires_at' => null,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Your email subscription is now active! Thank you for engaging with Open Civic AI Lab.',
            'data' => [
                'email' => $subscriber->email,
                'status' => 'ACTIVE',
                'categories' => $subscriber->categories->pluck('name'),
            ]
        ]);
    }

    /**
     * Get subscriber preferences using secure unsubscribe token (no login required).
     */
    public function getPreferences(Request $request): JsonResponse
    {
        $token = $request->query('token') ?: $request->input('token');

        if (!$token) {
            return response()->json([
                'success' => false,
                'message' => 'Security token is required to manage subscription preferences.'
            ], 400);
        }

        $subscriber = EmailSubscriber::where('unsubscribe_token', $token)
            ->with('categories')
            ->first();

        if (!$subscriber) {
            return response()->json([
                'success' => false,
                'message' => 'Subscriber record not found for this token.'
            ], 404);
        }

        $allCategories = SubscriptionCategory::active()->orderBy('display_order')->get();

        return response()->json([
            'success' => true,
            'data' => [
                'email' => $subscriber->email,
                'status' => $subscriber->status,
                'selected_category_ids' => $subscriber->categories->pluck('id'),
                'available_categories' => $allCategories,
            ]
        ]);
    }

    /**
     * Update subscriber preferences using secure token.
     */
    public function updatePreferences(Request $request): JsonResponse
    {
        $token = $request->route('token') ?: $request->input('token');
        if (!$request->has('category_ids') && $request->has('categories')) {
            $request->merge(['category_ids' => $request->input('categories')]);
        }
        if ($token) {
            $request->merge(['token' => $token]);
        }
        $validated = $request->validate([
            'token' => 'required|string',
            'category_ids' => 'required|array|min:1',
            'category_ids.*' => 'exists:subscription_categories,id',
        ]);

        $subscriber = EmailSubscriber::where('unsubscribe_token', $validated['token'])->first();

        if (!$subscriber) {
            return response()->json([
                'success' => false,
                'message' => 'Subscriber record not found.'
            ], 404);
        }

        $subscriber->categories()->sync($validated['category_ids']);

        if ($subscriber->status === 'UNSUBSCRIBED') {
            $subscriber->update([
                'status' => 'ACTIVE',
                'unsubscribed_at' => null,
                'unsubscribe_reason' => null,
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Your subscription preferences have been successfully updated.',
            'data' => [
                'status' => $subscriber->status,
                'categories' => $subscriber->fresh('categories')->categories->pluck('name')
            ]
        ]);
    }

    /**
     * Unsubscribe from all updates using secure token (no login required).
     */
    public function unsubscribe(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'token' => 'required|string',
            'reason' => 'nullable|string|max:255',
        ]);

        $subscriber = EmailSubscriber::where('unsubscribe_token', $validated['token'])->first();

        if (!$subscriber) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or expired unsubscribe token.'
            ], 404);
        }

        $subscriber->update([
            'status' => 'UNSUBSCRIBED',
            'unsubscribed_at' => now(),
            'unsubscribe_reason' => $validated['reason'] ?? 'User requested via unsubscribe link',
        ]);

        // Send confirmation
        app(EmailDeliveryService::class)->send(
            $subscriber->email,
            new UnsubscribeConfirmedMail($subscriber)
        );

        return response()->json([
            'success' => true,
            'message' => 'You have been successfully unsubscribed from all updates.',
            'data' => [
                'email' => $subscriber->email,
                'status' => 'UNSUBSCRIBED',
            ]
        ]);
    }
}

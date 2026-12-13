<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\SubscriptionActivatedMail;
use App\Mail\SubscriptionVerificationMail;
use App\Mail\UnsubscribeConfirmationMail;
use App\Models\EmailDeliveryRecord;
use App\Models\EmailSubscriber;
use App\Models\SubscriptionCategory;
use App\Services\EmailDeliveryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class NewsletterSubscriptionController extends Controller
{
    /**
     * Get active subscription categories for public selection.
     */
    public function getCategories(): JsonResponse
    {
        $categories = SubscriptionCategory::active()
            ->ordered()
            ->get(['id', 'name', 'slug', 'description']);

        return response()->json([
            'success' => true,
            'data' => $categories,
        ]);
    }

    /**
     * Submit an email subscription request (Double opt-in workflow).
     */
    public function subscribe(Request $request): JsonResponse
    {
        $this->normalizeCategoriesInput($request);
        $activeCategoriesExist = SubscriptionCategory::active()->exists();

        $validated = $request->validate([
            'email' => 'required|email|max:255',
            'categories' => $activeCategoriesExist ? 'required|array|min:1' : 'nullable|array',
            'categories.*' => [
                'required',
                function (string $attribute, mixed $value, \Closure $fail): void {
                    if (!is_string($value) && !is_int($value)) {
                        $fail("The {$attribute} must be a valid category slug or ID.");
                    }
                },
            ],
            'consent' => 'required|accepted',
        ]);

        $email = strtolower(trim($validated['email']));

        // Resolve category IDs from either slugs or numeric IDs
        $categoryIds = $this->resolveCategoryIds($validated['categories'] ?? []);

        if (empty($categoryIds) && $activeCategoriesExist) {
            $categoryIds = SubscriptionCategory::active()->pluck('id')->toArray();
        }

        $subscriber = EmailSubscriber::where('email', $email)->first();

        // If suppressed by admin due to spam or legal notice, reject
        if ($subscriber && $subscriber->status === 'SUPPRESSED') {
            return response()->json([
                'success' => false,
                'message' => 'This email address is suppressed from automated subscriptions. Please contact info@civicwatch.ke for assistance.',
            ], 422);
        }

        $verificationToken = Str::random(48);
        $expiresAt = now()->addHours(48);
        $unsubscribeToken = $subscriber?->unsubscribe_token ?? Str::random(48);

        if (!$subscriber) {
            $subscriber = EmailSubscriber::create([
                'email' => $email,
                'status' => 'PENDING_VERIFICATION',
                'consent_given' => true,
                'consent_recorded_at' => now(),
                'consent_ip' => $request->ip(),
                'consent_text' => 'Subscriber provided explicit consent to receive updates under Kenya Data Protection Act standards.',
                'verification_token' => $verificationToken,
                'verification_token_expires_at' => $expiresAt,
                'unsubscribe_token' => $unsubscribeToken,
            ]);
        } else {
            $subscriber->update([
                'status' => $subscriber->status === 'UNSUBSCRIBED' ? 'PENDING_VERIFICATION' : $subscriber->status,
                'unsubscribed_at' => $subscriber->status === 'UNSUBSCRIBED' ? null : $subscriber->unsubscribed_at,
                'verification_token' => $verificationToken,
                'verification_token_expires_at' => $expiresAt,
                'unsubscribe_token' => $unsubscribeToken,
                'consent_given' => true,
                'consent_recorded_at' => now(),
                'consent_ip' => $request->ip(),
            ]);
        }

        // Sync preferences
        $subscriber->categories()->sync($categoryIds);

        // Send verification email
        try {
            $frontendUrl = rtrim(config('app.frontend_url', env('FRONTEND_URL', 'http://localhost:5173')), '/');
            $verificationUrl = "{$frontendUrl}/subscriptions/verify?token={$verificationToken}";
            app(EmailDeliveryService::class)->send(
                $subscriber->email,
                new SubscriptionVerificationMail($subscriber, $verificationUrl)
            );
        } catch (\Throwable $e) {
            EmailDeliveryRecord::create([
                'recipient_email' => $subscriber->email,
                'email_type' => 'SUBSCRIPTION_CONFIRMATION',
                'reference_id' => (string) $subscriber->id,
                'status' => 'FAILED',
                'error_message' => $e->getMessage(),
            ]);

            throw $e;
        }

        EmailDeliveryRecord::create([
            'recipient_email' => $subscriber->email,
            'email_type' => 'SUBSCRIPTION_CONFIRMATION',
            'reference_id' => (string) $subscriber->id,
            'status' => 'SENT',
            'sent_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'status' => $subscriber->status,
            'message' => 'Please check your email inbox to confirm and activate your subscription.',
            'data' => [
                'email' => $subscriber->email,
                'status' => $subscriber->status,
            ],
        ], 200);
    }

    /**
     * Verify an email subscription using the secure verification token.
     */
    public function verify(string $token): JsonResponse
    {
        $subscriber = EmailSubscriber::where('verification_token', $token)->first();

        if (!$subscriber) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or expired subscription verification link.',
            ], 404);
        }

        if ($subscriber->verification_token_expires_at && $subscriber->verification_token_expires_at->isPast()) {
            return response()->json([
                'success' => false,
                'message' => 'This verification token has expired. Please subscribe again to receive a fresh verification link.',
            ], 410);
        }

        $subscriber->update([
            'status' => 'ACTIVE',
            'verified_at' => now(),
            'unsubscribed_at' => null,
            'unsubscribe_token' => $subscriber->unsubscribe_token ?? Str::random(48),
        ]);

        // Send confirmation of activation
        try {
            app(EmailDeliveryService::class)->send(
                $subscriber->email,
                new SubscriptionActivatedMail($subscriber)
            );
        } catch (\Throwable $e) {
            EmailDeliveryRecord::create([
                'recipient_email' => $subscriber->email,
                'email_type' => 'SUBSCRIPTION_ACTIVATED',
                'reference_id' => (string) $subscriber->id,
                'status' => 'FAILED',
                'error_message' => $e->getMessage(),
            ]);

            throw $e;
        }

        EmailDeliveryRecord::create([
            'recipient_email' => $subscriber->email,
            'email_type' => 'SUBSCRIPTION_ACTIVATED',
            'reference_id' => (string) $subscriber->id,
            'status' => 'SENT',
            'sent_at' => now(),
        ]);

        $subscriber->update([
            'verification_token' => null,
            'verification_token_expires_at' => null,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Your subscription has been verified successfully. Welcome to CivicWatch AI Kenya updates!',
            'data' => [
                'email' => $subscriber->email,
                'status' => 'ACTIVE',
                'categories' => $subscriber->categories()->pluck('name'),
                'unsubscribe_token' => $subscriber->unsubscribe_token,
            ],
        ]);
    }

    /**
     * Manage subscriber preferences (using secure unsubscribe token).
     */
    public function getPreferences(string $token): JsonResponse
    {
        $subscriber = EmailSubscriber::with('categories')
            ->where('unsubscribe_token', $token)
            ->firstOrFail();

        $allCategories = SubscriptionCategory::active()->ordered()->get();

        return response()->json([
            'success' => true,
            'data' => [
                'email' => $subscriber->email,
                'status' => $subscriber->status,
                'selected_category_ids' => $subscriber->categories->pluck('id'),
                'available_categories' => $allCategories,
            ],
        ]);
    }

    /**
     * Update subscriber preferences.
     */
    public function updatePreferences(Request $request, string $token): JsonResponse
    {
        $subscriber = EmailSubscriber::where('unsubscribe_token', $token)->firstOrFail();

        $this->normalizeCategoriesInput($request);

        $validated = $request->validate([
            'categories' => 'required|array|min:1',
            'categories.*' => 'integer|exists:subscription_categories,id',
        ]);

        $subscriber->categories()->sync($validated['categories']);

        return response()->json([
            'success' => true,
            'message' => 'Your subscription preferences have been updated.',
            'data' => [
                'email' => $subscriber->email,
                'status' => $subscriber->status,
                'categories' => $subscriber->categories()->pluck('name'),
                'selected_category_ids' => $subscriber->categories()->pluck('subscription_categories.id'),
            ],
        ]);
    }

    /**
     * Unsubscribe from all updates.
     */
    public function unsubscribe(Request $request, string $token): JsonResponse
    {
        $subscriber = EmailSubscriber::where('unsubscribe_token', $token)->firstOrFail();

        $subscriber->update([
            'status' => 'UNSUBSCRIBED',
            'unsubscribed_at' => now(),
            'unsubscribe_reason' => $request->input('reason') ?: 'User requested via unsubscribe link',
        ]);

        try {
            app(EmailDeliveryService::class)->send(
                $subscriber->email,
                new UnsubscribeConfirmationMail($subscriber)
            );
        } catch (\Throwable $e) {
            EmailDeliveryRecord::create([
                'recipient_email' => $subscriber->email,
                'email_type' => 'UNSUBSCRIBE_CONFIRMATION',
                'reference_id' => (string) $subscriber->id,
                'status' => 'FAILED',
                'error_message' => $e->getMessage(),
            ]);

            throw $e;
        }

        EmailDeliveryRecord::create([
            'recipient_email' => $subscriber->email,
            'email_type' => 'UNSUBSCRIBE_CONFIRMATION',
            'reference_id' => (string) $subscriber->id,
            'status' => 'SENT',
            'sent_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'You have been unsubscribed from all email updates.',
            'data' => [
                'email' => $subscriber->email,
                'status' => 'UNSUBSCRIBED',
            ],
        ]);
    }

    /**
     * Accept legacy `category_ids` key when canonical `categories` key is absent.
     */
    private function normalizeCategoriesInput(Request $request): void
    {
        if ($request->missing('categories') && $request->has('category_ids')) {
            $request->merge(['categories' => $request->input('category_ids')]);
        }
    }

    /**
     * Resolve mixed category slugs and numeric IDs to active category primary keys.
     *
     * @param  array<int, int|string>  $rawCategories
     * @return array<int, int>
     */
    private function resolveCategoryIds(array $rawCategories): array
    {
        $numericIds = [];
        $slugs = [];

        foreach ($rawCategories as $item) {
            if (is_int($item) || (is_string($item) && ctype_digit($item))) {
                $numericIds[] = (int) $item;
            } elseif (is_string($item) && trim($item) !== '') {
                $slugs[] = trim($item);
            }
        }

        if (empty($numericIds) && empty($slugs)) {
            return [];
        }

        return SubscriptionCategory::active()
            ->where(function ($query) use ($numericIds, $slugs) {
                if (!empty($numericIds)) {
                    $query->whereIn('id', $numericIds);
                }
                if (!empty($slugs)) {
                    $method = !empty($numericIds) ? 'orWhereIn' : 'whereIn';
                    $query->{$method}('slug', $slugs);
                }
            })
            ->pluck('id')
            ->toArray();
    }
}


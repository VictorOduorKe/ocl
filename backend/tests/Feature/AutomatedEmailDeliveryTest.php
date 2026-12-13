<?php

namespace Tests\Feature;

use App\Models\EmailSubscriber;
use App\Models\SubscriptionCategory;
use Database\Seeders\ContactAndSocialEngagementSeeder;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use RuntimeException;
use Tests\TestCase;

class AutomatedEmailDeliveryTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ContactAndSocialEngagementSeeder::class);
    }

    public function test_contact_submission_fails_when_notification_cannot_be_sent(): void
    {
        Mail::shouldReceive('to')
            ->once()
            ->andThrow(new RuntimeException('SMTP transport unavailable'));

        $response = $this->postJson('/api/contact/submit', [
            'full_name' => 'Mail Failure Test',
            'email' => 'mail.failure@example.test',
            'subject' => 'Delivery failure test',
            'category' => 'GENERAL',
            'message' => 'This contact enquiry tests failed mail delivery reporting.',
            'consent' => true,
        ]);

        $response->assertStatus(500);
        $this->assertDatabaseHas('email_delivery_records', [
            'email_type' => 'CONTACT_NOTIFICATION',
            'status' => 'FAILED',
        ]);
    }

    public function test_subscription_request_fails_when_verification_email_cannot_be_sent(): void
    {
        $category = SubscriptionCategory::active()->firstOrFail();
        Mail::shouldReceive('to')
            ->once()
            ->andThrow(new RuntimeException('SMTP transport unavailable'));

        $response = $this->postJson('/api/subscriptions/subscribe', [
            'email' => 'subscription.failure.' . Str::uuid() . '@example.test',
            'categories' => [$category->id],
            'consent' => true,
        ]);

        $response->assertStatus(500);
        $this->assertDatabaseHas('email_delivery_records', [
            'email_type' => 'SUBSCRIPTION_CONFIRMATION',
            'status' => 'FAILED',
        ]);
    }

    public function test_verification_email_failure_is_reported_and_token_can_be_retried(): void
    {
        $subscriber = $this->createSubscriber();
        $token = $subscriber->verification_token;
        Mail::shouldReceive('to')
            ->once()
            ->andThrow(new RuntimeException('SMTP transport unavailable'));

        $this->getJson("/api/subscriptions/verify/{$token}")->assertStatus(500);

        $this->assertSame($token, $subscriber->fresh()->verification_token);
        $this->assertDatabaseHas('email_delivery_records', [
            'email_type' => 'SUBSCRIPTION_ACTIVATED',
            'status' => 'FAILED',
        ]);
    }

    public function test_unsubscribe_confirmation_failure_is_reported(): void
    {
        $subscriber = $this->createSubscriber();
        Mail::shouldReceive('to')
            ->once()
            ->andThrow(new RuntimeException('SMTP transport unavailable'));

        $this->postJson("/api/subscriptions/unsubscribe/{$subscriber->unsubscribe_token}")
            ->assertStatus(500);

        $this->assertSame('UNSUBSCRIBED', $subscriber->fresh()->status);
        $this->assertDatabaseHas('email_delivery_records', [
            'email_type' => 'UNSUBSCRIBE_CONFIRMATION',
            'status' => 'FAILED',
        ]);
    }

    public function test_legacy_verification_failure_is_reported_and_token_can_be_retried(): void
    {
        $subscriber = $this->createSubscriber();
        $token = $subscriber->verification_token;
        Mail::shouldReceive('to')
            ->once()
            ->andThrow(new RuntimeException('SMTP transport unavailable'));

        $this->getJson('/api/subscriptions/verify?token=' . $token)->assertStatus(500);

        $this->assertSame($token, $subscriber->fresh()->verification_token);
    }

    public function test_legacy_unsubscribe_failure_is_reported(): void
    {
        $subscriber = $this->createSubscriber();
        Mail::shouldReceive('to')
            ->once()
            ->andThrow(new RuntimeException('SMTP transport unavailable'));

        $this->postJson('/api/subscriptions/unsubscribe', [
            'token' => $subscriber->unsubscribe_token,
        ])->assertStatus(500);

        $this->assertSame('UNSUBSCRIBED', $subscriber->fresh()->status);
    }

    private function createSubscriber(): EmailSubscriber
    {
        return EmailSubscriber::create([
            'email' => 'mail.failure.' . Str::uuid() . '@example.test',
            'status' => 'PENDING_VERIFICATION',
            'consent_given' => true,
            'verification_token' => Str::random(64),
            'verification_token_expires_at' => now()->addHour(),
            'unsubscribe_token' => Str::random(64),
        ]);
    }
}

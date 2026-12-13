<?php

namespace App\Mail;

use App\Models\EmailSubscriber;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class SubscriptionActivatedMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $manageUrl;

    public function __construct(public EmailSubscriber $subscriber)
    {
        $frontendUrl = rtrim(config('app.frontend_url', env('FRONTEND_URL', 'http://localhost:5173')), '/');
        $this->manageUrl = "{$frontendUrl}/subscriptions/manage/{$this->subscriber->unsubscribe_token}";
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Subscription Confirmed - CivicWatch AI Kenya Updates',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.subscription_activated',
        );
    }
}


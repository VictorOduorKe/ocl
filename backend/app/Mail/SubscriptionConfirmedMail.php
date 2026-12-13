<?php

namespace App\Mail;

use App\Models\EmailSubscriber;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class SubscriptionConfirmedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public EmailSubscriber $subscriber,
        public string $manageUrl
    ) {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Subscription Activated – Open Civic AI Lab",
        );
    }

    public function content(): Content
    {
        $categoriesList = $this->subscriber->categories->pluck('name')->implode(', ');

        return new Content(
            htmlString: "
                <div style='font-family: sans-serif; line-height: 1.6; color: #1e293b; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;'>
                    <h2 style='color: #0f172a; margin-top: 0;'>Subscription Activated</h2>
                    <p>Your email subscription to Open Civic AI Lab Kenya has been successfully confirmed.</p>
                    <p><strong>Active Categories:</strong> " . ($categoriesList ?: 'All general updates') . "</p>
                    <p>You will only receive notifications and announcements for the categories you selected.</p>
                    <p style='margin: 25px 0;'>
                        <a href='{$this->manageUrl}' style='display: inline-block; background-color: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; text-decoration: none; padding: 10px 18px; border-radius: 6px; font-weight: bold; font-size: 13px;'>Manage Preferences or Unsubscribe</a>
                    </p>
                    <hr style='border: none; border-top: 1px solid #e2e8f0; margin: 25px 0;' />
                    <p style='font-size: 11px; color: #94a3b8;'>Open Civic AI Lab Kenya • Committed to data protection under Kenya Data Protection Act 2019.</p>
                </div>
            "
        );
    }
}

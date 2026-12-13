<?php

namespace App\Mail;

use App\Models\EmailSubscriber;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class UnsubscribeConfirmedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public EmailSubscriber $subscriber
    ) {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Unsubscribe Confirmation – Open Civic AI Lab",
        );
    }

    public function content(): Content
    {
        return new Content(
            htmlString: "
                <div style='font-family: sans-serif; line-height: 1.6; color: #1e293b; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;'>
                    <h2 style='color: #0f172a; margin-top: 0;'>You Have Been Unsubscribed</h2>
                    <p>This email confirms that <strong>{$this->subscriber->email}</strong> has been unsubscribed from Open Civic AI Lab public email communications.</p>
                    <p>Your email address has been added to our suppression list to prevent accidental future messages.</p>
                    <p>If this was done in error, you may subscribe again at any time via our website footer.</p>
                    <hr style='border: none; border-top: 1px solid #e2e8f0; margin: 25px 0;' />
                    <p style='font-size: 11px; color: #94a3b8;'>Open Civic AI Lab Kenya • Article 35 & 119 Compliant Digital Platform.</p>
                </div>
            "
        );
    }
}

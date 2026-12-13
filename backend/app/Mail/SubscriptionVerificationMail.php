<?php

namespace App\Mail;

use App\Models\EmailSubscriber;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class SubscriptionVerificationMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public EmailSubscriber $subscriber,
        public string $verificationUrl
    ) {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Confirm your email subscription – Open Civic AI Lab",
        );
    }

    public function content(): Content
    {
        return new Content(
            htmlString: "
                <div style='font-family: sans-serif; line-height: 1.6; color: #1e293b; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;'>
                    <h2 style='color: #0f172a; margin-top: 0;'>Confirm Your Email Subscription</h2>
                    <p>Thank you for subscribing to public updates and announcements from Open Civic AI Lab Kenya.</p>
                    <p>To confirm your subscription and begin receiving updates according to your selected preferences, please click the button below:</p>
                    <p style='margin: 30px 0;'>
                        <a href='{$this->verificationUrl}' style='display: inline-block; background-color: #0f172a; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold; font-size: 14px;'>Confirm Subscription</a>
                    </p>
                    <p style='font-size: 12px; color: #64748b;'>If the button does not work, copy and paste this URL into your browser:<br/><a href='{$this->verificationUrl}'>{$this->verificationUrl}</a></p>
                    <hr style='border: none; border-top: 1px solid #e2e8f0; margin: 25px 0;' />
                    <p style='font-size: 11px; color: #94a3b8;'>If you did not request this subscription, no further action is required. This link will expire in 48 hours.</p>
                </div>
            "
        );
    }
}

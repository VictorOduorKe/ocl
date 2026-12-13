<?php

namespace App\Mail;

use App\Models\EmailSubscriber;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class UnsubscribeConfirmationMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public EmailSubscriber $subscriber)
    {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'You have been unsubscribed from CivicWatch AI Kenya',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.unsubscribe_confirmation',
        );
    }
}


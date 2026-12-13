<?php

namespace App\Mail;

use App\Models\ContactEnquiry;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ContactEnquiryReceived extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public ContactEnquiry $enquiry)
    {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "[{$this->enquiry->reference_number}] New Contact Enquiry: {$this->enquiry->subject}",
        );
    }

    public function content(): Content
    {
        return new Content(
            htmlString: "
                <div style='font-family: sans-serif; line-height: 1.6; color: #1e293b; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;'>
                    <h2 style='color: #0f172a; margin-top: 0;'>New Contact Enquiry Received</h2>
                    <p style='color: #64748b; font-size: 13px;'>Reference: <strong>{$this->enquiry->reference_number}</strong></p>
                    <table style='width: 100%; border-collapse: collapse; margin-bottom: 20px;'>
                        <tr><td style='padding: 6px 0; font-weight: bold; width: 140px;'>Category:</td><td>{$this->enquiry->category}</td></tr>
                        <tr><td style='padding: 6px 0; font-weight: bold;'>From:</td><td>{$this->enquiry->full_name} (&lt;{$this->enquiry->email}&gt;)</td></tr>
                        <tr><td style='padding: 6px 0; font-weight: bold;'>Phone:</td><td>" . ($this->enquiry->phone ?? 'Not provided') . "</td></tr>
                        <tr><td style='padding: 6px 0; font-weight: bold;'>Subject:</td><td>{$this->enquiry->subject}</td></tr>
                    </table>
                    <div style='background-color: #f8fafc; padding: 15px; border-left: 4px solid #d97706; border-radius: 4px; margin-bottom: 20px;'>
                        <p style='margin: 0; white-space: pre-wrap;'>" . htmlspecialchars($this->enquiry->message) . "</p>
                    </div>
                    <p style='font-size: 12px; color: #94a3b8;'>Submitted via Open Civic AI Lab Kenya Contact Portal.</p>
                </div>
            "
        );
    }
}

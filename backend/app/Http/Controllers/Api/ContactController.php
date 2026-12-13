<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\ContactEnquiryReceived;
use App\Models\ContactEnquiry;
use App\Models\EmailDeliveryRecord;
use App\Models\OrganisationSetting;
use App\Models\SocialMediaAccount;
use App\Services\EmailDeliveryService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ContactController extends Controller
{
    /**
     * Retrieve public organisation contact information.
     */
    public function getContactInfo(): JsonResponse
    {
        $settings = OrganisationSetting::instance();

        $data = [
            'name' => $settings->name,
            'tagline' => $settings->tagline,
            'mission' => $settings->mission,
            'official_email' => $settings->official_email,
            'general_enquiries_email' => $settings->general_enquiries_email,
            'partnerships_email' => $settings->partnerships_email,
            'public_engagement_email' => $settings->public_engagement_email,
            'website_url' => $settings->website_url,
            'country' => $settings->country,
            'county' => $settings->county,
            'city' => $settings->city,
            'contact_instructions' => $settings->contact_instructions,
        ];

        if ($settings->show_phone) {
            $data['primary_phone'] = $settings->primary_phone;
            $data['alternative_phone'] = $settings->alternative_phone;
        }

        if ($settings->show_physical_address) {
            $data['physical_address'] = $settings->physical_address;
            $data['building_or_street'] = $settings->building_or_street;
        }

        if ($settings->show_postal_address) {
            $data['postal_address'] = $settings->postal_address;
            $data['postal_code'] = $settings->postal_code;
        }

        if ($settings->show_working_hours) {
            $data['working_hours'] = $settings->working_hours;
        }

        return response()->json([
            'success' => true,
            'data' => $data,
        ]);
    }

    /**
     * Retrieve active social media links for public presentation.
     */
    public function getSocialMedia(): JsonResponse
    {
        $accounts = SocialMediaAccount::active()
            ->ordered()
            ->get(['id', 'platform', 'label', 'url', 'display_order']);

        return response()->json([
            'success' => true,
            'data' => $accounts,
        ]);
    }

    /**
     * Submit a contact enquiry.
     */
    public function submitEnquiry(Request $request): JsonResponse
    {
        if (!$request->has('privacy_acknowledged') && $request->has('consent')) {
            $request->merge(['privacy_acknowledged' => $request->boolean('consent')]);
        }
        if (!$request->has('consent') && $request->has('privacy_acknowledged')) {
            $request->merge(['consent' => $request->boolean('privacy_acknowledged')]);
        }
        $validated = $request->validate([
            'full_name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'nullable|string|max:50',
            'subject' => 'required|string|max:255',
            'category' => 'required|string|max:100',
            'message' => 'required|string|min:10|max:5000',
            'privacy_acknowledged' => 'nullable|boolean',
            'consent' => 'required|accepted',
        ]);

        $year = date('Y');
        $random = strtoupper(Str::random(5));
        $refNumber = "ENQ-{$year}-{$random}";

        while (ContactEnquiry::where('reference_number', $refNumber)->exists()) {
            $random = strtoupper(Str::random(5));
            $refNumber = "ENQ-{$year}-{$random}";
        }

        $enquiry = ContactEnquiry::create([
            'reference_number' => $refNumber,
            'full_name' => $validated['full_name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'subject' => $validated['subject'],
            'category' => $validated['category'],
            'message' => $validated['message'],
            'privacy_acknowledged' => true,
            'status' => 'NEW',
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 500),
        ]);

        // Send email notification to configured organisation address
        $settings = OrganisationSetting::instance();
        $recipient = $settings->general_enquiries_email ?? $settings->official_email;

        try {
            app(EmailDeliveryService::class)->send($recipient, new ContactEnquiryReceived($enquiry));
        } catch (\Throwable $e) {
            EmailDeliveryRecord::create([
                'recipient_email' => $recipient,
                'email_type' => 'CONTACT_NOTIFICATION',
                'reference_id' => $enquiry->reference_number,
                'status' => 'FAILED',
                'error_message' => $e->getMessage(),
            ]);

            throw $e;
        }

        EmailDeliveryRecord::create([
            'recipient_email' => $recipient,
            'email_type' => 'CONTACT_NOTIFICATION',
            'reference_id' => $enquiry->reference_number,
            'status' => 'SENT',
            'sent_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Your message has been received. Our team will review your enquiry promptly.',
            'reference_number' => $enquiry->reference_number,
            'data' => [
                'reference_number' => $enquiry->reference_number,
                'received_at' => $enquiry->created_at->toISOString(),
                'created_at' => $enquiry->created_at->toISOString(),
            ],
        ], 201);
    }

    public function submit(Request $request): JsonResponse
    {
        return $this->submitEnquiry($request);
    }
}


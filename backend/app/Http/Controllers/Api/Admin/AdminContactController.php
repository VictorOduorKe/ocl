<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactEnquiry;
use App\Models\OrganisationSetting;
use App\Models\SocialMediaAccount;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminContactController extends Controller
{
    // --- ORGANISATION SETTINGS ---

    public function getSettings(): JsonResponse
    {
        $settings = OrganisationSetting::instance();

        return response()->json([
            'success' => true,
            'data' => $settings,
        ]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $settings = OrganisationSetting::instance();

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'tagline' => 'nullable|string|max:255',
            'mission' => 'nullable|string',
            'official_email' => 'required|email|max:255',
            'primary_phone' => 'required|string|max:50',
            'alternative_phone' => 'nullable|string|max:50',
            'website_url' => 'nullable|url|max:255',
            'country' => 'required|string|max:100',
            'county' => 'nullable|string|max:100',
            'city' => 'nullable|string|max:100',
            'physical_address' => 'nullable|string|max:255',
            'building_or_street' => 'nullable|string|max:255',
            'postal_address' => 'nullable|string|max:255',
            'postal_code' => 'nullable|string|max:50',
            'general_enquiries_email' => 'nullable|email|max:255',
            'partnerships_email' => 'nullable|email|max:255',
            'public_engagement_email' => 'nullable|email|max:255',
            'working_hours' => 'nullable|string|max:255',
            'contact_instructions' => 'nullable|string',
            'is_public' => 'nullable|boolean',
            'show_phone' => 'nullable|boolean',
            'show_physical_address' => 'nullable|boolean',
            'show_postal_address' => 'nullable|boolean',
            'show_working_hours' => 'nullable|boolean',
        ]);

        $oldValues = $settings->toArray();
        $settings->update($validated);

        AuditService::logEvent(
            action: 'ORGANISATION_SETTINGS_UPDATED',
            resourceType: 'ORGANISATION_SETTINGS',
            resourceId: (string) $settings->id,
            actor: $request->user(),
            metadata: ['updated_fields' => array_keys($validated)],
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => 'Organisation contact details updated successfully.',
            'data' => $settings->fresh(),
        ]);
    }

    // --- SOCIAL MEDIA ACCOUNTS ---

    public function getSocialAccounts(): JsonResponse
    {
        $accounts = SocialMediaAccount::ordered()->get();

        return response()->json([
            'success' => true,
            'data' => $accounts,
        ]);
    }

    public function storeSocialAccount(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'platform' => 'required|string|max:50',
            'label' => 'required|string|max:100',
            'url' => 'required|url|max:500',
            'display_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        $account = SocialMediaAccount::create([
            'platform' => strtolower($validated['platform']),
            'label' => $validated['label'],
            'url' => $validated['url'],
            'display_order' => $validated['display_order'] ?? 0,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        AuditService::logEvent(
            action: 'SOCIAL_MEDIA_ACCOUNT_CREATED',
            resourceType: 'SOCIAL_MEDIA_ACCOUNT',
            resourceId: (string) $account->id,
            actor: $request->user(),
            metadata: ['platform' => $account->platform, 'url' => $account->url],
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => 'Social media account registered.',
            'data' => $account,
        ], 201);
    }

    public function updateSocialAccount(Request $request, int $id): JsonResponse
    {
        $account = SocialMediaAccount::findOrFail($id);

        $validated = $request->validate([
            'platform' => 'sometimes|required|string|max:50',
            'label' => 'sometimes|required|string|max:100',
            'url' => 'sometimes|required|url|max:500',
            'display_order' => 'nullable|integer',
            'is_active' => 'nullable|boolean',
        ]);

        if (isset($validated['platform'])) {
            $validated['platform'] = strtolower($validated['platform']);
        }

        $account->update($validated);

        AuditService::logEvent(
            action: 'SOCIAL_MEDIA_ACCOUNT_UPDATED',
            resourceType: 'SOCIAL_MEDIA_ACCOUNT',
            resourceId: (string) $account->id,
            actor: $request->user(),
            metadata: ['platform' => $account->platform],
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => 'Social media account updated.',
            'data' => $account,
        ]);
    }

    public function toggleSocialAccountStatus(Request $request, int $id): JsonResponse
    {
        $account = SocialMediaAccount::findOrFail($id);
        $account->is_active = !$account->is_active;
        $account->save();

        AuditService::logEvent(
            action: $account->is_active ? 'SOCIAL_MEDIA_ACCOUNT_ACTIVATED' : 'SOCIAL_MEDIA_ACCOUNT_DEACTIVATED',
            resourceType: 'SOCIAL_MEDIA_ACCOUNT',
            resourceId: (string) $account->id,
            actor: $request->user(),
            metadata: ['is_active' => $account->is_active],
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => "Social media account is now " . ($account->is_active ? 'active' : 'inactive') . ".",
            'data' => $account,
        ]);
    }

    public function deleteSocialAccount(Request $request, int $id): JsonResponse
    {
        $account = SocialMediaAccount::findOrFail($id);
        $platform = $account->platform;
        $account->delete();

        AuditService::logEvent(
            action: 'SOCIAL_MEDIA_ACCOUNT_DELETED',
            resourceType: 'SOCIAL_MEDIA_ACCOUNT',
            resourceId: (string) $id,
            actor: $request->user(),
            metadata: ['platform' => $platform],
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => 'Social media link removed.',
        ]);
    }

    // --- CONTACT ENQUIRIES ---

    public function getEnquiries(Request $request): JsonResponse
    {
        $query = ContactEnquiry::with('responder')->orderBy('created_at', 'desc');

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('full_name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('reference_number', 'like', "%{$search}%")
                    ->orWhere('subject', 'like', "%{$search}%");
            });
        }

        $enquiries = $query->paginate($request->input('limit', 20));

        return response()->json([
            'success' => true,
            'data' => $enquiries->items(),
            'pagination' => [
                'total' => $enquiries->total(),
                'page' => $enquiries->currentPage(),
                'limit' => $enquiries->perPage(),
                'totalPages' => $enquiries->lastPage(),
            ],
        ]);
    }

    public function getEnquiry(int $id): JsonResponse
    {
        $enquiry = ContactEnquiry::with('responder')->findOrFail($id);

        // Mark as READ automatically if NEW
        if ($enquiry->status === 'NEW') {
            $enquiry->update(['status' => 'READ']);
        }

        return response()->json([
            'success' => true,
            'data' => $enquiry,
        ]);
    }

    public function updateEnquiryStatus(Request $request, int $id): JsonResponse
    {
        $enquiry = ContactEnquiry::findOrFail($id);

        $validated = $request->validate([
            'status' => 'required|in:NEW,READ,IN_PROGRESS,RESPONDED,CLOSED',
            'admin_notes' => 'nullable|string',
        ]);

        $updateData = [
            'status' => $validated['status'],
            'admin_notes' => $validated['admin_notes'] ?? $enquiry->admin_notes,
        ];

        if ($validated['status'] === 'RESPONDED' && !$enquiry->responded_at) {
            $updateData['responded_at'] = now();
            $updateData['responded_by'] = $request->user()->id;
        }

        $enquiry->update($updateData);

        AuditService::logEvent(
            action: 'CONTACT_ENQUIRY_STATUS_UPDATED',
            resourceType: 'CONTACT_ENQUIRY',
            resourceId: (string) $enquiry->id,
            actor: $request->user(),
            metadata: ['status' => $enquiry->status, 'reference_number' => $enquiry->reference_number],
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => 'Contact enquiry updated.',
            'data' => $enquiry->fresh(['responder']),
        ]);
    }

    public function deleteEnquiry(Request $request, int $id): JsonResponse
    {
        $enquiry = ContactEnquiry::findOrFail($id);
        $ref = $enquiry->reference_number;
        $enquiry->delete();

        AuditService::logEvent(
            action: 'CONTACT_ENQUIRY_DELETED',
            resourceType: 'CONTACT_ENQUIRY',
            resourceId: (string) $id,
            actor: $request->user(),
            metadata: ['reference_number' => $ref],
            ipAddress: $request->ip(),
            userAgent: $request->userAgent()
        );

        return response()->json([
            'success' => true,
            'message' => 'Contact enquiry deleted.',
        ]);
    }
}


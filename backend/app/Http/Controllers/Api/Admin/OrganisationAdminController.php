<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\OrganisationDetail;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrganisationAdminController extends Controller
{
    /**
     * Get organisation contact and address details for administration.
     */
    public function getDetails(): JsonResponse
    {
        $details = OrganisationDetail::firstOrCreate(
            ['id' => 1],
            [
                'org_name' => 'Open Civic AI Lab Kenya',
                'official_email' => 'info@civicwatch.ke',
                'primary_phone' => '+254 20 790 3000',
                'country' => 'Kenya',
                'city' => 'Nairobi',
                'is_public' => true,
            ]
        );

        return response()->json([
            'success' => true,
            'data' => $details
        ]);
    }

    /**
     * Update organisation contact and address details.
     */
    public function updateDetails(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'org_name' => 'required|string|max:255',
            'official_email' => 'required|email|max:255',
            'primary_phone' => 'required|string|max:50',
            'secondary_phone' => 'nullable|string|max:50',
            'website_url' => 'nullable|url|max:255',
            'country' => 'nullable|string|max:100',
            'county' => 'nullable|string|max:100',
            'city' => 'nullable|string|max:100',
            'physical_address' => 'nullable|string|max:1000',
            'building_street' => 'nullable|string|max:255',
            'postal_address' => 'nullable|string|max:255',
            'postal_code' => 'nullable|string|max:50',
            'general_inquiries_email' => 'nullable|email|max:255',
            'partnerships_email' => 'nullable|email|max:255',
            'public_engagement_email' => 'nullable|email|max:255',
            'working_hours' => 'nullable|string|max:255',
            'contact_instructions' => 'nullable|string|max:2000',
            'is_public' => 'nullable|boolean',
        ]);

        $details = OrganisationDetail::firstOrCreate(['id' => 1], $validated);
        $details->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Organisation contact details updated successfully.',
            'data' => $details->fresh()
        ]);
    }
}

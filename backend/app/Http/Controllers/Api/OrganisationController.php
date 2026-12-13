<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\OrganisationDetail;
use App\Models\SocialMediaAccount;
use App\Models\SocialMediaLink;
use Illuminate\Http\JsonResponse;

class OrganisationController extends Controller
{
    /**
     * Get public organisation contact details and address information.
     */
    public function getDetails(): JsonResponse
    {
        $details = OrganisationDetail::where('is_public', true)->first();

        if (!$details) {
            // Return minimal fallback object if not yet seeded
            return response()->json([
                'success' => true,
                'data' => [
                    'org_name' => 'Open Civic AI Lab Kenya',
                    'official_email' => 'info@civicwatch.ke',
                    'primary_phone' => '+254 20 790 3000',
                    'country' => 'Kenya',
                    'city' => 'Nairobi',
                    'is_public' => true,
                ]
            ]);
        }

        return response()->json([
            'success' => true,
            'data' => $details
        ]);
    }

    /**
     * Get active social media links ordered by display_order.
     */
    public function getSocialLinks(): JsonResponse
    {
        $links = SocialMediaLink::active()
            ->orderBy('display_order', 'asc')
            ->get();

        if ($links->isEmpty()) {
            $links = SocialMediaAccount::active()
                ->ordered()
                ->get()
                ->map(fn (SocialMediaAccount $account) => [
                    'id' => $account->id,
                    'platform' => $account->platform,
                    'url' => $account->url,
                    'display_label' => $account->label,
                    'display_order' => $account->display_order,
                    'is_active' => $account->is_active,
                ]);
        }

        return response()->json([
            'success' => true,
            'data' => $links
        ]);
    }
}

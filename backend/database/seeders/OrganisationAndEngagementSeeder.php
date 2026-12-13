<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class OrganisationAndEngagementSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * Populates initial organisation details, social media links, and subscription categories.
     */
    public function run(): void
    {
        // 1. Organisation Identity and Address
        $orgDetails = [
            'org_name' => 'Open Civic AI Lab Kenya',
            'official_email' => 'info@civicwatch.ke',
            'primary_phone' => '+254 20 790 3000',
            'secondary_phone' => '+254 700 000 000',
            'website_url' => 'https://civicwatch.ke',
            'country' => 'Kenya',
            'county' => 'Nairobi',
            'city' => 'Nairobi',
            'physical_address' => 'Civic Tech Innovation Hub, 4th Floor, Kilimani Business Centre',
            'building_street' => 'Argwings Kodhek Road, Kilimani',
            'postal_address' => 'P.O. Box 45678',
            'postal_code' => '00100',
            'general_inquiries_email' => 'contact@civicwatch.ke',
            'partnerships_email' => 'partnerships@civicwatch.ke',
            'public_engagement_email' => 'civic.engagement@civicwatch.ke',
            'working_hours' => 'Monday – Friday: 8:00 AM – 5:00 PM EAT',
            'contact_instructions' => 'For official memoranda, public budget hearings, or research partnerships, reach out directly via our contact channels or office hours.',
            'is_public' => true,
        ];

        DB::table('organisation_details')->updateOrInsert(
            ['id' => 1],
            array_merge($orgDetails, [
                'updated_at' => now(),
                'created_at' => DB::raw('COALESCE(created_at, NOW())'),
            ])
        );

        // 2. Initial Social Media Accounts
        $socialLinks = [
            [
                'platform' => 'x',
                'url' => 'https://x.com/civicwatchke',
                'display_label' => '@CivicWatchKE',
                'display_order' => 1,
            ],
            [
                'platform' => 'linkedin',
                'url' => 'https://linkedin.com/company/open-civic-ai-lab',
                'display_label' => 'Open Civic AI Lab Kenya',
                'display_order' => 2,
            ],
            [
                'platform' => 'youtube',
                'url' => 'https://youtube.com/@civicwatchke',
                'display_label' => 'CivicWatch AI Kenya',
                'display_order' => 3,
            ],
            [
                'platform' => 'instagram',
                'url' => 'https://instagram.com/civicwatch_ke',
                'display_label' => '@civicwatch_ke',
                'display_order' => 4,
            ],
            [
                'platform' => 'facebook',
                'url' => 'https://facebook.com/civicwatchke',
                'display_label' => 'CivicWatch AI Kenya',
                'display_order' => 5,
            ],
            [
                'platform' => 'github',
                'url' => 'https://github.com/open-civic-ai-lab',
                'display_label' => 'open-civic-ai-lab',
                'display_order' => 6,
            ],
            [
                'platform' => 'tiktok',
                'url' => 'https://tiktok.com/@civicwatchke',
                'display_label' => '@CivicWatchKE',
                'display_order' => 7,
            ],
            [
                'platform' => 'whatsapp',
                'url' => 'https://chat.whatsapp.com/civicwatchke',
                'display_label' => 'CivicWatch Community',
                'display_order' => 8,
            ],
            [
                'platform' => 'telegram',
                'url' => 'https://t.me/civicwatchke',
                'display_label' => 'CivicWatch Channel',
                'display_order' => 9,
            ],
        ];

        foreach ($socialLinks as $link) {
            DB::table('social_media_links')->updateOrInsert(
                ['platform' => $link['platform']],
                array_merge($link, [
                    'is_active' => true,
                    'updated_at' => now(),
                    'created_at' => DB::raw('COALESCE(created_at, NOW())'),
                ])
            );
        }

        // 3. Subscription Categories
        $categories = [
            [
                'name' => 'Organisational Alerts',
                'slug' => 'organisational-alerts',
                'description' => 'Critical public advisories, utility service alerts, and platform announcements.',
                'display_order' => 1,
            ],
            [
                'name' => 'Public Participation',
                'slug' => 'public-participation',
                'description' => 'County budget hearing schedules, legislative bills open for memoranda, and citizen petitions.',
                'display_order' => 2,
            ],
            [
                'name' => 'Programmes and Activities',
                'slug' => 'programmes-and-activities',
                'description' => 'Article 4 thematic initiatives, community digital literacy clinics, and civic labs.',
                'display_order' => 3,
            ],
            [
                'name' => 'Events and Invitations',
                'slug' => 'events-and-invitations',
                'description' => 'Town halls, stakeholder symposiums, civil society convening invitations, and webinars.',
                'display_order' => 4,
            ],
            [
                'name' => 'News and Announcements',
                'slug' => 'news-and-announcements',
                'description' => 'Periodic newsletters, policy research whitepapers, and civic tech updates.',
                'display_order' => 5,
            ],
        ];

        foreach ($categories as $cat) {
            DB::table('subscription_categories')->updateOrInsert(
                ['slug' => $cat['slug']],
                array_merge($cat, [
                    'is_active' => true,
                    'updated_at' => now(),
                    'created_at' => DB::raw('COALESCE(created_at, NOW())'),
                ])
            );
        }
    }
}

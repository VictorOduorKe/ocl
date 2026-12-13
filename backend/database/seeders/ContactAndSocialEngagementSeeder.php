<?php

namespace Database\Seeders;

use App\Models\OrganisationSetting;
use App\Models\SocialMediaAccount;
use App\Models\SubscriptionCategory;
use Illuminate\Database\Seeder;

class ContactAndSocialEngagementSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Seed Default Organisation Settings
        OrganisationSetting::updateOrCreate(
            ['id' => 1],
            [
                'name' => 'Open Civic AI Lab',
                'tagline' => 'Sovereign Civic Intelligence & Public Participation Infrastructure',
                'mission' => 'Open Civic AI Lab connects grassroots community observations with verifiable institutional sources to promote constitutional accountability, public trust, and civic agency across Kenya.',
                'official_email' => 'info@civicwatch.ke',
                'primary_phone' => '+254 20 790 3000',
                'alternative_phone' => '+254 700 123 456',
                'website_url' => 'https://civicwatch.ke',
                'country' => 'Kenya',
                'county' => 'Nairobi County',
                'city' => 'Nairobi',
                'physical_address' => 'Kilimani Business Hub, 4th Floor',
                'building_or_street' => 'Argwings Kodhek Road',
                'postal_address' => 'P.O. Box 42100 - 00100',
                'postal_code' => '00100',
                'general_enquiries_email' => 'contact@civicwatch.ke',
                'partnerships_email' => 'partnerships@civicwatch.ke',
                'public_engagement_email' => 'participation@civicwatch.ke',
                'working_hours' => 'Monday - Friday: 8:00 AM - 5:00 PM EAT',
                'contact_instructions' => 'For urgent public utility incidents or whistleblower disclosures, submit an encrypted report directly via our secure citizen reporting portal.',
                'is_public' => true,
                'show_phone' => true,
                'show_physical_address' => true,
                'show_postal_address' => true,
                'show_working_hours' => true,
            ]
        );

        // 2. Seed Default Social Media Platforms (Active and configured)
        $socials = [
            [
                'platform' => 'x',
                'label' => '@CivicWatchKE',
                'url' => 'https://x.com/civicwatchke',
                'display_order' => 1,
                'is_active' => true,
            ],
            [
                'platform' => 'linkedin',
                'label' => 'Open Civic AI Lab',
                'url' => 'https://linkedin.com/company/open-civic-ai-lab',
                'display_order' => 2,
                'is_active' => true,
            ],
            [
                'platform' => 'youtube',
                'label' => 'CivicWatch AI Kenya',
                'url' => 'https://youtube.com/@civicwatchke',
                'display_order' => 3,
                'is_active' => true,
            ],
            [
                'platform' => 'instagram',
                'label' => '@civicwatch.ke',
                'url' => 'https://instagram.com/civicwatch.ke',
                'display_order' => 4,
                'is_active' => true,
            ],
            [
                'platform' => 'tiktok',
                'label' => '@civicwatchke',
                'url' => 'https://tiktok.com/@civicwatchke',
                'display_order' => 5,
                'is_active' => true,
            ],
            [
                'platform' => 'facebook',
                'label' => 'CivicWatch AI Kenya',
                'url' => 'https://facebook.com/civicwatchke',
                'display_order' => 6,
                'is_active' => true,
            ],
            [
                'platform' => 'github',
                'label' => 'open-civic-ai-lab',
                'url' => 'https://github.com/open-civic-ai-lab',
                'display_order' => 7,
                'is_active' => true,
            ],
            [
                'platform' => 'whatsapp',
                'label' => 'CivicWatch Channel',
                'url' => 'https://whatsapp.com/channel/civicwatchke',
                'display_order' => 8,
                'is_active' => true,
            ],
            [
                'platform' => 'telegram',
                'label' => 'CivicWatch Kenya Alerts',
                'url' => 'https://t.me/civicwatchke',
                'display_order' => 9,
                'is_active' => true,
            ],
            [
                'platform' => 'threads',
                'label' => '@civicwatch.ke',
                'url' => 'https://threads.net/@civicwatch.ke',
                'display_order' => 10,
                'is_active' => false,
            ],
            [
                'platform' => 'pinterest',
                'label' => 'Open Civic AI Lab',
                'url' => 'https://pinterest.com/opencivicailab',
                'display_order' => 11,
                'is_active' => false,
            ],
        ];

        foreach ($socials as $s) {
            SocialMediaAccount::updateOrCreate(
                ['platform' => $s['platform']],
                $s
            );
        }

        // 3. Seed Subscription Categories
        $categories = [
            [
                'name' => 'Organisational Alerts',
                'slug' => 'organisational-alerts',
                'description' => 'Immediate notifications on public advisories, critical alerts, and county service disruptions.',
                'display_order' => 1,
            ],
            [
                'name' => 'Public Participation',
                'slug' => 'public-participation',
                'description' => 'County budget hearings, legislative feedback deadlines, and Article 119 public petitions.',
                'display_order' => 2,
            ],
            [
                'name' => 'Programmes and Activities',
                'slug' => 'programmes-and-activities',
                'description' => 'Updates regarding ongoing civic tech deployments, field laboratories, and research milestones.',
                'display_order' => 3,
            ],
            [
                'name' => 'Events and Invitations',
                'slug' => 'events-and-invitations',
                'description' => 'Invitations to civic hackathons, policy dialogue roundtables, and public town halls.',
                'display_order' => 4,
            ],
            [
                'name' => 'News and Announcements',
                'slug' => 'news-and-announcements',
                'description' => 'Official organisational updates, media releases, and sovereign digital public goods bulletins.',
                'display_order' => 5,
            ],
        ];

        foreach ($categories as $cat) {
            SubscriptionCategory::updateOrCreate(
                ['slug' => $cat['slug']],
                [
                    'name' => $cat['name'],
                    'description' => $cat['description'],
                    'display_order' => $cat['display_order'],
                    'is_active' => true,
                ]
            );
        }
    }
}


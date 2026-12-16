<?php

namespace Tests\Feature;

use App\Models\SeoPageMetadata;
use App\Models\CivicAlert;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\TestCase;

class SeoSettingsTest extends TestCase
{
    use DatabaseTransactions;

    public function test_public_seo_config_contains_only_publishable_settings_and_is_noindexed_as_json(): void
    {
        $response = $this->getJson('/api/seo/public')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.settings.canonical_domain', 'https://civicwatch.ke')
            ->assertJsonPath('data.settings.default_social_image_url', '/og-image.jpg')
            ->assertJsonPath('data.pages.0.page_key', 'home')
            ->assertJsonMissingPath('data.settings.database_password')
            ->assertJsonMissingPath('data.reports');

        $response->assertHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
    }

    public function test_only_administrators_can_manage_seo_settings(): void
    {
        $this->getJson('/api/admin/seo/settings')->assertUnauthorized();

        foreach (['Citizen', 'Moderator', 'Analyst'] as $role) {
            $user = User::factory()->create(['role' => $role]);
            $this->actingAs($user, 'sanctum')
                ->getJson('/api/admin/seo/settings')
                ->assertForbidden();
        }

        $admin = User::factory()->create(['role' => 'Admin']);
        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/admin/seo/settings')
            ->assertOk()
            ->assertJsonPath('success', true);
    }

    public function test_admin_can_save_global_and_per_page_settings_without_indexing_blocked_pages(): void
    {
        $admin = User::factory()->create(['role' => 'Admin']);
        $this->actingAs($admin, 'sanctum');

        $this->putJson('/api/admin/seo/settings', [
            'website_name' => 'Open Civic AI Lab',
            'canonical_domain' => 'https://civicwatch.ke',
            'default_page_title' => 'CivicWatch AI Kenya | Open Civic AI Lab',
            'default_meta_description' => 'Open Civic AI Lab supports Kenyan communities with reporting, verification and public participation.',
            'default_social_title' => 'CivicWatch AI Kenya',
            'default_social_description' => 'Civic technology for public participation in Kenya.',
            'default_social_image_url' => '/og-image.jpg',
            'language' => 'en',
            'default_indexable' => true,
            'default_follow' => true,
            'sitemap_enabled' => true,
        ])->assertOk()
            ->assertJsonPath('data.settings.canonical_domain', 'https://civicwatch.ke');

        $this->putJson('/api/admin/seo/pages/insights', [
            'title_template' => 'Civic Insights | Open Civic AI Lab',
            'description_template' => 'Read civic context and platform information from Open Civic AI Lab.',
            'indexable' => true,
            'follow' => true,
            'include_in_sitemap' => true,
            'summary' => 'This page provides background information about civic data.',
            'introduction' => '',
            'faqs' => [],
        ])->assertOk()
            ->assertJsonPath('data.9.indexable', false)
            ->assertJsonPath('data.9.include_in_sitemap', false);

        $this->assertDatabaseHas('seo_page_metadata', [
            'page_key' => 'insights',
            'indexable' => false,
            'include_in_sitemap' => false,
        ]);
    }

    public function test_invalid_or_nonproduction_canonical_domains_are_rejected(): void
    {
        $admin = User::factory()->create(['role' => 'Admin']);
        $this->actingAs($admin, 'sanctum');

        $payload = [
            'website_name' => 'Open Civic AI Lab',
            'default_page_title' => 'CivicWatch AI Kenya',
            'default_meta_description' => 'Open Civic AI Lab supports Kenyan communities with reporting, verification and public participation.',
            'language' => 'en',
            'default_indexable' => true,
            'default_follow' => true,
            'sitemap_enabled' => true,
        ];

        foreach (['http://localhost:5173', 'https://192.168.1.10', 'https://civicwatch.ke/path'] as $domain) {
            $this->putJson('/api/admin/seo/settings', [
                ...$payload,
                'canonical_domain' => $domain,
            ])->assertUnprocessable()
                ->assertJsonValidationErrors('canonical_domain');
        }
    }

    public function test_unknown_page_keys_cannot_be_added_to_the_sitemap_allowlist(): void
    {
        $admin = User::factory()->create(['role' => 'Admin']);

        $this->actingAs($admin, 'sanctum')
            ->putJson('/api/admin/seo/pages/reports', [
                'title_template' => 'Private report',
                'description_template' => 'A description for a private report page.',
                'indexable' => true,
                'follow' => true,
                'include_in_sitemap' => true,
            ])
            ->assertNotFound();

        $this->assertSame(0, SeoPageMetadata::count());
    }

    public function test_public_alert_endpoints_omit_author_and_verifier_details(): void
    {
        $author = User::factory()->create(['role' => 'Moderator']);
        $verifier = User::factory()->create(['role' => 'Admin']);
        $alert = CivicAlert::query()->create([
            'title' => 'Public water service notice',
            'description' => 'Water service will be interrupted in the affected area.',
            'alert_type' => 'UTILITY_DOWNTIME',
            'severity' => 'HIGH',
            'scope' => 'COUNTY',
            'county' => 'Nairobi',
            'utility_type' => 'WATER',
            'outage_status' => 'PLANNED',
            'status' => 'PUBLISHED',
            'author_id' => $author->id,
            'verified_by' => $verifier->id,
            'verified_at' => now(),
            'published_at' => now(),
        ]);

        $this->getJson("/api/alerts/{$alert->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $alert->id)
            ->assertJsonPath('data.severity', 'WARNING')
            ->assertJsonPath('data.summary', 'Water service will be interrupted in the affected area.')
            ->assertJsonMissingPath('data.author')
            ->assertJsonMissingPath('data.verifier')
            ->assertJsonMissingPath('data.author_id')
            ->assertJsonMissingPath('data.verified_by');
    }
}

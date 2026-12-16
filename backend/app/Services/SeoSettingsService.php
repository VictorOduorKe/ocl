<?php

namespace App\Services;

use App\Models\OrganisationSetting;
use App\Models\SeoPageMetadata;
use App\Models\SeoSetting;

class SeoSettingsService
{
    private const PAGE_DEFAULTS = [
        'home' => [
            'label' => 'Homepage',
            'path' => '/',
            'title_template' => 'CivicWatch AI Kenya | Open Civic AI Lab',
            'description_template' => 'Open Civic AI Lab supports Kenyan communities with public-service reporting, trusted information verification and civic participation.',
            'indexable' => true,
            'include_in_sitemap' => true,
        ],
        'contact' => [
            'label' => 'Contact',
            'path' => '/contact',
            'title_template' => 'Contact Open Civic AI Lab | CivicWatch AI Kenya',
            'description_template' => 'Contact Open Civic AI Lab for public enquiries, partnerships and information about its civic technology work in Kenya.',
            'indexable' => true,
            'include_in_sitemap' => true,
        ],
        'sources' => [
            'label' => 'Sources and provenance registry',
            'path' => '/sources',
            'title_template' => 'Public Sources and Provenance | Open Civic AI Lab',
            'description_template' => 'Explore the public registry of institutional data feeds, gazettes and constitutional documents used by CivicWatch AI Kenya.',
            'indexable' => true,
            'include_in_sitemap' => true,
        ],
        'thematic_areas' => [
            'label' => 'Thematic areas',
            'path' => '/thematic-areas',
            'title_template' => 'Thematic Areas and Programmes | Open Civic AI Lab',
            'description_template' => 'Explore the thematic areas and focus areas that guide Open Civic AI Lab’s civic technology and public participation work.',
            'indexable' => true,
            'include_in_sitemap' => true,
        ],
        'thematic_area_detail' => [
            'label' => 'Thematic area detail pages',
            'path' => '/thematic-areas/{slug}',
            'title_template' => '{name} | Open Civic AI Lab',
            'description_template' => '{description}',
            'indexable' => true,
            'include_in_sitemap' => true,
        ],
        'programmes' => [
            'label' => 'Programmes',
            'path' => '/programmes',
            'title_template' => 'Programmes and Initiatives | Open Civic AI Lab',
            'description_template' => 'Discover active community-facing programmes and initiatives delivered under Open Civic AI Lab’s thematic areas.',
            'indexable' => true,
            'include_in_sitemap' => true,
        ],
        'programme_detail' => [
            'label' => 'Programme detail pages',
            'path' => '/programmes/{slug}',
            'title_template' => '{title} | Programme | Open Civic AI Lab',
            'description_template' => '{summary}',
            'indexable' => true,
            'include_in_sitemap' => true,
        ],
        'alerts' => [
            'label' => 'Civic alerts',
            'path' => '/alerts',
            'title_template' => 'Civic Alerts and Public Notices | Open Civic AI Lab',
            'description_template' => 'Read current public-service notices and civic advisories published by CivicWatch AI Kenya.',
            'indexable' => true,
            'include_in_sitemap' => true,
        ],
        'alert_detail' => [
            'label' => 'Published alert detail pages',
            'path' => '/alerts/{id}',
            'title_template' => '{title} | Civic Alert | Open Civic AI Lab',
            'description_template' => '{summary}',
            'indexable' => true,
            'include_in_sitemap' => true,
        ],
        'insights' => [
            'label' => 'Civic insights',
            'path' => '/insights',
            'title_template' => 'Civic Insights | Open Civic AI Lab',
            'description_template' => 'Explore civic context and platform information from Open Civic AI Lab.',
            'indexable' => false,
            'include_in_sitemap' => false,
        ],
    ];

    public function globalSettings(): array
    {
        $stored = SeoSetting::query()->orderBy('id')->first();
        $organisation = OrganisationSetting::query()->first();
        $canonicalDomain = $this->publicOrigin(
            $stored?->canonical_domain ?: $organisation?->website_url
        ) ?? 'https://civicwatch.ke';

        return [
            'website_name' => $stored?->website_name ?: ($organisation?->name ?: 'Open Civic AI Lab'),
            'canonical_domain' => rtrim((string) $canonicalDomain, '/'),
            'default_page_title' => $stored?->default_page_title ?: 'CivicWatch AI Kenya | Open Civic AI Lab',
            'default_meta_description' => $stored?->default_meta_description ?: 'Open Civic AI Lab supports Kenyan communities with public-service reporting, trusted information verification and civic participation.',
            'default_social_title' => $stored?->default_social_title ?: 'CivicWatch AI Kenya | Open Civic AI Lab',
            'default_social_description' => $stored?->default_social_description ?: 'Civic technology for public-service accountability and civic participation in Kenya.',
            'default_social_image_url' => $stored?->default_social_image_url ?: '/og-image.jpg',
            'language' => $stored?->language ?: 'en',
            'default_indexable' => $stored?->default_indexable ?? true,
            'default_follow' => $stored?->default_follow ?? true,
            'sitemap_enabled' => $stored?->sitemap_enabled ?? true,
        ];
    }

    public function pages(): array
    {
        $storedPages = SeoPageMetadata::query()
            ->whereIn('page_key', array_keys(self::PAGE_DEFAULTS))
            ->get()
            ->keyBy('page_key');

        $global = $this->globalSettings();

        return collect(self::PAGE_DEFAULTS)
            ->map(function (array $defaults, string $pageKey) use ($storedPages, $global): array {
                $stored = $storedPages->get($pageKey);
                $indexable = $defaults['indexable']
                    && $global['default_indexable']
                    && ($stored?->indexable ?? true);
                $includeInSitemap = $defaults['include_in_sitemap']
                    && $global['sitemap_enabled']
                    && $indexable
                    && ($stored?->include_in_sitemap ?? true);

                return [
                    'page_key' => $pageKey,
                    'label' => $defaults['label'],
                    'path' => $defaults['path'],
                    'title_template' => $stored?->title_template ?? $defaults['title_template'],
                    'description_template' => $stored?->description_template ?? $defaults['description_template'],
                    'canonical_url' => $stored?->canonical_url,
                    'og_title_template' => $stored?->og_title_template,
                    'og_description_template' => $stored?->og_description_template,
                    'social_image_url' => $stored?->social_image_url,
                    'indexable' => $indexable,
                    'follow' => $defaults['indexable'] && ($stored?->follow ?? $global['default_follow']),
                    'include_in_sitemap' => $includeInSitemap,
                    'summary' => $stored?->summary,
                    'introduction' => $stored?->introduction,
                    'faqs' => $stored?->faqs ?? [],
                ];
            })
            ->values()
            ->all();
    }

    public function pageDefaults(string $pageKey): ?array
    {
        return self::PAGE_DEFAULTS[$pageKey] ?? null;
    }

    public function isPublicHttpsUrl(?string $url): bool
    {
        if (!$url) {
            return false;
        }

        $parts = parse_url($url);
        $host = trim(strtolower($parts['host'] ?? ''), '[]');
        $isPrivateIp = filter_var(
            $host,
            FILTER_VALIDATE_IP,
            FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE
        ) === false && filter_var($host, FILTER_VALIDATE_IP) !== false;

        return ($parts['scheme'] ?? null) === 'https'
            && $host !== ''
            && !isset($parts['user'])
            && !isset($parts['pass'])
            && !in_array($host, ['localhost', '127.0.0.1', '::1'], true)
            && !$isPrivateIp
            && !str_ends_with($host, '.local')
            && !str_ends_with($host, '.test')
            && !str_ends_with($host, '.internal');
    }

    private function publicOrigin(?string $url): ?string
    {
        if (!$this->isPublicHttpsUrl($url)) {
            return null;
        }

        $parts = parse_url($url);
        $host = $parts['host'];
        $port = isset($parts['port']) ? ':'.$parts['port'] : '';

        return 'https://'.strtolower($host).$port;
    }
}

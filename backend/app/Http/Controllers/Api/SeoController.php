<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SeoPageMetadata;
use App\Models\SeoSetting;
use App\Services\AuditService;
use App\Services\SeoSettingsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SeoController extends Controller
{
    public function __construct(private readonly SeoSettingsService $seoSettings) {}

    public function publicConfig(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                'settings' => $this->seoSettings->globalSettings(),
                'pages' => $this->seoSettings->pages(),
            ],
        ]);
    }

    public function adminSettings(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                'settings' => $this->seoSettings->globalSettings(),
                'pages' => $this->seoSettings->pages(),
            ],
        ]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'website_name' => ['required', 'string', 'max:255'],
            'canonical_domain' => ['required', 'url', 'max:255'],
            'default_page_title' => ['required', 'string', 'max:255'],
            'default_meta_description' => ['required', 'string', 'max:320'],
            'default_social_title' => ['nullable', 'string', 'max:255'],
            'default_social_description' => ['nullable', 'string', 'max:320'],
            'default_social_image_url' => ['nullable', 'string', 'max:1000'],
            'language' => ['required', 'string', 'max:10'],
            'default_indexable' => ['required', 'boolean'],
            'default_follow' => ['required', 'boolean'],
            'sitemap_enabled' => ['required', 'boolean'],
        ]);

        if (!$this->isPublicCanonicalDomain($validated['canonical_domain'])) {
            throw ValidationException::withMessages([
                'canonical_domain' => 'The canonical domain must be a public HTTPS URL.',
            ]);
        }

        if (!$this->isSafeImageUrl($validated['default_social_image_url'] ?? null)) {
            throw ValidationException::withMessages([
                'default_social_image_url' => 'The social image must use HTTPS or a site-relative path.',
            ]);
        }

        DB::transaction(function () use ($validated, $request): void {
            SeoSetting::query()->updateOrCreate(
                ['id' => 1],
                [...$validated, 'updated_by' => $request->user()->id],
            );

            AuditService::logEvent(
                action: 'SEO_SETTINGS_UPDATED',
                resourceType: 'SEO_SETTINGS',
                actor: $request->user(),
                metadata: ['fields' => array_keys($validated)],
                ipAddress: $request->ip(),
                userAgent: $request->userAgent(),
            );
        });

        return response()->json([
            'success' => true,
            'message' => 'SEO settings updated successfully.',
            'data' => [
                'settings' => $this->seoSettings->globalSettings(),
                'pages' => $this->seoSettings->pages(),
            ],
        ]);
    }

    public function updatePage(Request $request, string $pageKey): JsonResponse
    {
        $defaults = $this->seoSettings->pageDefaults($pageKey);

        if (!$defaults) {
            return response()->json([
                'success' => false,
                'message' => 'SEO settings for this page are not available.',
            ], 404);
        }

        $validated = $request->validate([
            'title_template' => ['required', 'string', 'max:255'],
            'description_template' => ['required', 'string', 'max:1000'],
            'canonical_url' => ['nullable', 'url', 'max:1000'],
            'og_title_template' => ['nullable', 'string', 'max:255'],
            'og_description_template' => ['nullable', 'string', 'max:1000'],
            'social_image_url' => ['nullable', 'string', 'max:1000'],
            'indexable' => ['required', 'boolean'],
            'follow' => ['required', 'boolean'],
            'include_in_sitemap' => ['required', 'boolean'],
            'summary' => ['nullable', 'string', 'max:5000'],
            'introduction' => ['nullable', 'string', 'max:10000'],
            'faqs' => ['nullable', 'array', 'max:20'],
            'faqs.*.question' => ['required', 'string', 'max:255'],
            'faqs.*.answer' => ['required', 'string', 'max:2000'],
        ]);

        foreach ([
            'canonical_url' => $validated['canonical_url'] ?? null,
            'social_image_url' => $validated['social_image_url'] ?? null,
        ] as $field => $url) {
            if ($url !== null && !$this->seoSettings->isPublicHttpsUrl($url) && $field === 'canonical_url') {
                throw ValidationException::withMessages([
                    $field => 'The canonical URL must be a public HTTPS URL.',
                ]);
            }

            if ($field === 'social_image_url' && !$this->isSafeImageUrl($url)) {
                throw ValidationException::withMessages([
                    $field => 'The social image must use HTTPS or a site-relative path.',
                ]);
            }
        }

        $indexable = $defaults['indexable'] && $validated['indexable'];
        $includeInSitemap = $indexable
            && $defaults['include_in_sitemap']
            && $validated['include_in_sitemap'];

        DB::transaction(function () use ($request, $validated, $pageKey, $indexable, $includeInSitemap): void {
            SeoPageMetadata::query()->updateOrCreate(
                ['page_key' => $pageKey],
                [
                    ...$validated,
                    'indexable' => $indexable,
                    'include_in_sitemap' => $includeInSitemap,
                    'updated_by' => $request->user()->id,
                ],
            );

            AuditService::logEvent(
                action: 'SEO_PAGE_METADATA_UPDATED',
                resourceType: 'SEO_PAGE_METADATA',
                resourceId: $pageKey,
                actor: $request->user(),
                metadata: [
                    'indexable' => $indexable,
                    'include_in_sitemap' => $includeInSitemap,
                ],
                ipAddress: $request->ip(),
                userAgent: $request->userAgent(),
            );
        });

        return response()->json([
            'success' => true,
            'message' => 'Page SEO settings updated successfully.',
            'data' => $this->seoSettings->pages(),
        ]);
    }

    private function isSafeImageUrl(?string $url): bool
    {
        if ($url === null || $url === '') {
            return true;
        }

        if (str_starts_with($url, '/') && !str_starts_with($url, '//')) {
            return true;
        }

        return $this->seoSettings->isPublicHttpsUrl($url);
    }

    private function isPublicCanonicalDomain(string $url): bool
    {
        if (!$this->seoSettings->isPublicHttpsUrl($url)) {
            return false;
        }

        $parts = parse_url($url);

        return !isset($parts['user'])
            && !isset($parts['pass'])
            && !isset($parts['query'])
            && !isset($parts['fragment'])
            && in_array($parts['path'] ?? '', ['', '/'], true);
    }
}

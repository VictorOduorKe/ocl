import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer, loadEnv } from 'vite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
let apiBase = 'http://localhost:8000/api';

const fallbackPage = (page_key, label, route, title_template, description_template, indexable = true) => ({
  page_key,
  label,
  path: route,
  title_template,
  description_template,
  canonical_url: null,
  og_title_template: null,
  og_description_template: null,
  social_image_url: null,
  indexable,
  follow: true,
  include_in_sitemap: indexable,
  summary: null,
  introduction: null,
  faqs: [],
});

const fallbackConfig = {
  settings: {
    website_name: 'Open Civic AI Lab',
    canonical_domain: 'https://civicwatch.ke',
    default_page_title: 'CivicWatch AI Kenya | Open Civic AI Lab',
    default_meta_description: 'Open Civic AI Lab supports Kenyan communities with public-service reporting, trusted information verification and civic participation.',
    default_social_title: 'CivicWatch AI Kenya | Open Civic AI Lab',
    default_social_description: 'Civic technology for public-service accountability and civic participation in Kenya.',
    default_social_image_url: '/og-image.jpg',
    language: 'en',
    default_indexable: true,
    default_follow: true,
    sitemap_enabled: true,
  },
  pages: [
    fallbackPage('home', 'Homepage', '/', 'CivicWatch AI Kenya | Open Civic AI Lab', 'Open Civic AI Lab supports Kenyan communities with public-service reporting, trusted information verification and civic participation.'),
    fallbackPage('contact', 'Contact', '/contact', 'Contact Open Civic AI Lab | CivicWatch AI Kenya', 'Contact Open Civic AI Lab for public enquiries, partnerships and information about its civic technology work in Kenya.'),
    fallbackPage('sources', 'Sources and provenance registry', '/sources', 'Public Sources and Provenance | Open Civic AI Lab', 'Explore the public registry of institutional data feeds, gazettes and constitutional documents used by CivicWatch AI Kenya.'),
    fallbackPage('thematic_areas', 'Thematic areas', '/thematic-areas', 'Thematic Areas and Programmes | Open Civic AI Lab', 'Explore the thematic areas and focus areas that guide Open Civic AI Lab’s civic technology and public participation work.'),
    fallbackPage('thematic_area_detail', 'Thematic area detail pages', '/thematic-areas/{slug}', '{name} | Open Civic AI Lab', '{description}'),
    fallbackPage('programmes', 'Programmes', '/programmes', 'Programmes and Initiatives | Open Civic AI Lab', 'Discover active community-facing programmes and initiatives delivered under Open Civic AI Lab’s thematic areas.'),
    fallbackPage('programme_detail', 'Programme detail pages', '/programmes/{slug}', '{title} | Programme | Open Civic AI Lab', '{summary}'),
    fallbackPage('alerts', 'Civic alerts', '/alerts', 'Civic Alerts and Public Notices | Open Civic AI Lab', 'Read current public-service notices and civic advisories published by CivicWatch AI Kenya.'),
    fallbackPage('alert_detail', 'Published alert detail pages', '/alerts/{id}', '{title} | Civic Alert | Open Civic AI Lab', '{summary}'),
    fallbackPage('insights', 'Civic insights', '/insights', 'Civic Insights | Open Civic AI Lab', 'Explore civic context and platform information from Open Civic AI Lab.', false),
  ],
};

function warn(message, error) {
  console.warn(`[prerender] ${message}${error ? ` ${error.message}` : ''}`);
}

async function fetchJson(endpoint) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch(new URL(endpoint.replace(/^\/+/, ''), `${apiBase}/`), {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`API returned HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchCollection(endpoint, label) {
  try {
    const result = await fetchJson(endpoint);
    if (!Array.isArray(result?.data)) throw new Error('API response did not contain a data array');
    return result.data;
  } catch (error) {
    warn(`Unable to load ${label}; the page will contain only its static public copy.`, error);
    return [];
  }
}

async function fetchPaginatedCollection(endpoint, label) {
  try {
    const first = await fetchJson(`${endpoint}${endpoint.includes('?') ? '&' : '?'}limit=100&page=1`);
    if (!Array.isArray(first?.data)) throw new Error('API response did not contain a data array');
    const totalPages = Math.min(Number(first.pagination?.totalPages) || 1, 100);
    const remaining = await Promise.all(
      Array.from({ length: totalPages - 1 }, (_, index) =>
        fetchJson(`${endpoint}${endpoint.includes('?') ? '&' : '?'}limit=100&page=${index + 2}`)
      )
    );
    if (Number(first.pagination?.totalPages) > 100) {
      warn(`${label} exceeded the 10,000-record prerender limit; later records are omitted.`);
    }
    return [first, ...remaining].flatMap((page) => Array.isArray(page?.data) ? page.data : []);
  } catch (error) {
    warn(`Unable to load ${label}; its public records will be omitted from prerendering.`, error);
    return [];
  }
}

function isPlaceholderRecord(record) {
  const label = String(record.title ?? record.name ?? record.slug ?? '').trim();
  return record.is_demo === true || /^(test|demo|sample|example|placeholder)\b/i.test(label);
}

function isPublicProgramme(record) {
  return record.is_active === true
    && (!Object.hasOwn(record, 'visibility') || record.visibility === 'PUBLISHED')
    && !isPlaceholderRecord(record);
}

function publicFocusArea(item) {
  return {
    id: item.id,
    thematic_area_id: item.thematic_area_id,
    name: item.name,
    slug: item.slug,
    description: item.description,
    display_order: item.display_order,
    is_active: item.is_active,
    programmes_count: item.programmes_count,
  };
}

function publicThematicSummary(item) {
  return {
    id: item.id,
    name: item.name,
    slug: item.slug,
    definition: item.definition,
    description: item.description,
    icon: item.icon,
    display_order: item.display_order,
    is_active: item.is_active,
  };
}

function publicProgramme(item) {
  return {
    id: item.id,
    title: item.title,
    slug: item.slug,
    summary: item.summary,
    description: item.description,
    status: item.status,
    lead_person: item.lead_person ?? item.lead_person_or_team ?? null,
    lead_person_or_team: item.lead_person_or_team ?? null,
    contact_email: item.contact_email ?? null,
    target_audience: item.target_audience ?? null,
    coverage_area: item.coverage_area ?? null,
    location: item.location ?? null,
    start_date: item.start_date ?? null,
    end_date: item.end_date ?? null,
    is_featured: item.is_featured === true,
    is_active: item.is_active === true,
    display_order: item.display_order,
    thematic_areas: Array.isArray(item.thematic_areas)
      ? item.thematic_areas.map(publicThematicSummary)
      : [],
    focus_areas: Array.isArray(item.focus_areas)
      ? item.focus_areas.filter((area) => area.is_active === true).map(publicFocusArea)
      : [],
  };
}

function publicThematicArea(item) {
  return {
    ...publicThematicSummary(item),
    focus_areas: Array.isArray(item.focus_areas)
      ? item.focus_areas.filter((area) => area.is_active === true).map(publicFocusArea)
      : [],
    focus_areas_count: item.focus_areas_count,
    programmes_count: item.programmes_count,
    programmes: Array.isArray(item.programmes)
      ? item.programmes.filter(isPublicProgramme).map(publicProgramme)
      : [],
  };
}

function publicAlert(item) {
  return {
    id: item.id,
    title: item.title,
    summary: item.summary,
    content: item.content,
    category: item.category,
    severity: item.severity,
    county: item.county,
    ward: item.ward,
    scope: item.scope,
    status: item.status,
    sourceAuthority: item.sourceAuthority ?? null,
    verificationStatus: item.verificationStatus,
    createdAt: item.createdAt,
  };
}

function uniquePublicAlerts(records) {
  const seen = new Set();
  return records.filter((record) => {
    if (!['PUBLISHED', 'ACTIVE'].includes(record.status) || isPlaceholderRecord(record)) return false;
    const fingerprint = [
      record.title,
      record.summary,
      record.category,
      record.county,
      String(record.createdAt ?? '').slice(0, 10),
    ].map((part) => String(part ?? '').trim().toLowerCase()).join('|');
    if (seen.has(fingerprint)) return false;
    seen.add(fingerprint);
    return true;
  }).map(publicAlert);
}

function publicContactSettings(value) {
  const contact = value && typeof value === 'object' ? value : {};
  return {
    id: typeof contact.id === 'number' ? contact.id : 0,
    organisation_name: String(contact.organisation_name ?? contact.name ?? ''),
    official_email: String(contact.official_email ?? ''),
    primary_phone: String(contact.primary_phone ?? ''),
    alternative_phone: contact.alternative_phone ?? null,
    official_website_url: contact.official_website_url ?? contact.website_url ?? null,
    country: String(contact.country ?? ''),
    county: String(contact.county ?? ''),
    city: String(contact.city ?? ''),
    physical_address: String(contact.physical_address ?? ''),
    building_or_street: contact.building_or_street ?? null,
    postal_address: contact.postal_address ?? null,
    postal_code: contact.postal_code ?? null,
    general_enquiries_email: String(contact.general_enquiries_email ?? ''),
    partnership_enquiries_email: contact.partnership_enquiries_email ?? contact.partnerships_email ?? null,
    public_engagement_email: contact.public_engagement_email ?? null,
    office_working_hours: contact.office_working_hours ?? contact.working_hours ?? null,
    additional_contact_instructions: contact.additional_contact_instructions ?? contact.contact_instructions ?? null,
    is_publicly_visible: true,
    show_physical_address: Boolean(contact.physical_address || contact.building_or_street || contact.postal_address),
    show_phone_numbers: Boolean(contact.primary_phone || contact.alternative_phone),
    show_working_hours: Boolean(contact.working_hours || contact.office_working_hours),
  };
}

function publicSocialMedia(value) {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const account = item;
    const url = account.url ?? account.account_url;
    const label = account.label ?? account.platform_label ?? account.platform;
    if (typeof account.platform !== 'string' || typeof url !== 'string') return [];
    return [{
      id: account.id,
      platform: account.platform,
      platform_label: typeof label === 'string' ? label : account.platform,
      account_url: url,
      label: typeof label === 'string' ? label : account.platform,
      url,
      display_order: account.display_order,
      is_active: true,
    }];
  });
}

function escapeHtml(value) {
  return String(value ?? '').replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function safeJson(value) {
  return JSON.stringify(value)
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026');
}

function upsertMeta(html, selectorAttribute, key, content) {
  const attr = selectorAttribute.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`<meta\\s+[^>]*${attr}=["']${escapedKey}["'][^>]*>`, 'i');
  const tag = `<meta ${selectorAttribute}="${escapeHtml(key)}" content="${escapeHtml(content)}" />`;
  return pattern.test(html)
    ? html.replace(pattern, tag)
    : html.replace('</head>', `  ${tag}\n  </head>`);
}

function upsertCanonical(html, canonical) {
  const pattern = /<link\s+[^>]*rel=["']canonical["'][^>]*>/i;
  if (!canonical) return html.replace(pattern, '');
  const tag = `<link rel="canonical" href="${escapeHtml(canonical)}" />`;
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace('</head>', `  ${tag}\n  </head>`);
}

function prepareHtml(template, route, config, pageData, metadata, jsonLd) {
  let html = template.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(metadata.title)}</title>`);
  html = upsertMeta(html, 'name', 'description', metadata.description);
  html = upsertMeta(html, 'name', 'robots', `${metadata.indexable ? 'index' : 'noindex'},${metadata.follow ? 'follow' : 'nofollow'}`);
  html = upsertMeta(html, 'property', 'og:type', 'website');
  html = upsertMeta(html, 'property', 'og:title', metadata.socialTitle);
  html = upsertMeta(html, 'property', 'og:description', metadata.socialDescription);
  html = upsertMeta(html, 'property', 'og:url', metadata.canonical ?? '');
  html = upsertMeta(html, 'property', 'og:image', metadata.image ?? '');
  html = upsertMeta(html, 'property', 'og:image:alt', config.settings.website_name);
  html = upsertMeta(html, 'name', 'twitter:card', 'summary_large_image');
  html = upsertMeta(html, 'name', 'twitter:title', metadata.socialTitle);
  html = upsertMeta(html, 'name', 'twitter:description', metadata.socialDescription);
  html = upsertMeta(html, 'name', 'twitter:image', metadata.image ?? '');
  html = upsertCanonical(html, metadata.canonical);
  html = html.replace(/<html([^>]*)>/i, (_match, attributes) => {
    const withoutLanguage = attributes.replace(/\s+lang=["'][^"']*["']/i, '');
    return `<html${withoutLanguage} lang="${escapeHtml(config.settings.language)}">`;
  });
  html = html.replace('<div id="root"></div>', '<div id="root" data-prerendered="true"></div>');
  const schema = `<script id="ocl-seo-jsonld" type="application/ld+json">${safeJson({ '@context': 'https://schema.org', '@graph': jsonLd })}</script>`;
  html = html.replace('</head>', `  ${schema}\n  </head>`);
  const state = `<script>window.__OCL_SEO_CONFIG__=${safeJson(config)};window.__OCL_PAGE_DATA__=${safeJson(pageData)};</script>`;
  html = html.replace(/<script type="module"/i, `${state}\n    <script type="module"`);
  return html;
}

async function writeRoute(route, html) {
  const routeDirectory = route === '/' ? dist : path.join(dist, route.replace(/^\/+|\/+$/g, ''));
  await mkdir(routeDirectory, { recursive: true });
  await writeFile(path.join(routeDirectory, 'index.html'), html);
}

function xmlEscape(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');
}

async function main() {
  const env = loadEnv('production', root, 'VITE_');
  const rawApiBase = process.env.VITE_API_BASE_URL
    || process.env.VITE_API_URL
    || env.VITE_API_BASE_URL
    || env.VITE_API_URL
    || 'http://localhost:8000/api';
  apiBase = rawApiBase.trim().replace(/\/+$/, '').replace(/\/api$/, '') + '/api';

  let config = fallbackConfig;
  try {
    const response = await fetchJson('/seo/public');
    if (!response?.success || !response?.data?.settings || !Array.isArray(response.data.pages)) {
      throw new Error('Public SEO configuration response has an unexpected shape');
    }
    config = response.data;
  } catch (error) {
    if (process.env.SEO_REQUIRE_REMOTE_CONFIG === '1') throw error;
    warn('Public SEO settings are unavailable; built-in safe defaults are being used. Set SEO_REQUIRE_REMOTE_CONFIG=1 to fail instead.', error);
  }

  const [
    sourceRecords,
    thematicAreaRecords,
    programmeRecords,
    alertRecords,
    contactResponse,
    socialResponse,
  ] = await Promise.all([
    fetchCollection('/trust/sources', 'public sources'),
    fetchCollection('/thematic-areas', 'active thematic areas'),
    fetchPaginatedCollection('/programmes', 'active programmes'),
    fetchPaginatedCollection('/alerts', 'published civic alerts'),
    fetchJson('/organisation/contact').catch((error) => {
      warn('Unable to load public organisation contact settings; contact details will be omitted from prerendering.', error);
      return null;
    }),
    fetchJson('/organisation/social-media').catch((error) => {
      warn('Unable to load public social-media links; they will be omitted from prerendering.', error);
      return null;
    }),
  ]);

  const sources = sourceRecords;
  const thematicAreas = thematicAreaRecords
    .filter((record) => record.is_active === true && !isPlaceholderRecord(record))
    .map(publicThematicArea);
  const programmes = programmeRecords.filter(isPublicProgramme).map(publicProgramme);
  const alerts = uniquePublicAlerts(alertRecords);
  const sharedPageData = {
    organisationContact: publicContactSettings(contactResponse?.data),
    socialMedia: publicSocialMedia(socialResponse?.data),
  };

  const pageDataByRoute = new Map([
    ['/', sharedPageData],
    ['/contact', sharedPageData],
    ['/sources', {
      ...sharedPageData,
      sources: sources.map((source) => ({
        id: source.id,
        sourceName: source.name,
        description: source.description,
        sourceUrl: source.website,
        trustTier: source.trust_score ? `Tier ${source.trust_score}` : null,
      })),
    }],
    ['/thematic-areas', { ...sharedPageData, thematicAreas, thematicProgrammes: programmes }],
    ['/programmes', { ...sharedPageData, programmes, thematicAreas }],
    ['/alerts', { ...sharedPageData, alerts }],
    ['/insights', sharedPageData],
  ]);

  const dynamicRoutes = [];
  const allowedSlugs = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  for (const item of thematicAreas) {
    if (typeof item.slug !== 'string' || !allowedSlugs.test(item.slug)) continue;
    try {
      const response = await fetchJson(`/thematic-areas/${encodeURIComponent(item.slug)}`);
      if (response?.success && response.data?.is_active === true && !isPlaceholderRecord(response.data)) {
        dynamicRoutes.push({
          path: `/thematic-areas/${item.slug}`,
          key: 'thematicArea',
          record: publicThematicArea(response.data),
        });
      }
    } catch (error) {
      warn(`Unable to prerender thematic area ${item.slug}; it is omitted from the sitemap.`, error);
    }
  }
  for (const item of programmes) {
    if (typeof item.slug !== 'string' || !allowedSlugs.test(item.slug)) continue;
    try {
      const response = await fetchJson(`/programmes/${encodeURIComponent(item.slug)}`);
      if (response?.success && isPublicProgramme(response.data)) {
        dynamicRoutes.push({
          path: `/programmes/${item.slug}`,
          key: 'programme',
          record: publicProgramme(response.data),
        });
      }
    } catch (error) {
      warn(`Unable to prerender programme ${item.slug}; it is omitted from the sitemap.`, error);
    }
  }
  for (const alert of alerts) {
    const id = Number(alert.id);
    if (!Number.isSafeInteger(id) || id < 1 || !['PUBLISHED', 'ACTIVE'].includes(alert.status)) continue;
    try {
      const response = await fetchJson(`/alerts/${id}`);
      if (response?.success && response.data?.id === id && ['PUBLISHED', 'ACTIVE'].includes(response.data.status)) {
        dynamicRoutes.push({
          path: `/alerts/${id}`,
          key: 'alert',
          record: publicAlert(response.data),
        });
      }
    } catch (error) {
      warn(`Unable to prerender published alert ${id}; it is omitted from the sitemap.`, error);
    }
  }

  const server = await createServer({
    root,
    configFile: path.join(root, 'vite.config.ts'),
    server: { middlewareMode: true },
    appType: 'custom',
  });

  try {
    const { renderPublicRoute } = await server.ssrLoadModule('/src/seo/server.tsx');
    const { resolveSeoMetadata, jsonLdForPage } = await server.ssrLoadModule('/src/seo/metadata.ts');
    const template = await readFile(path.join(dist, 'index.html'), 'utf8');
    const canonicalHost = new URL(config.settings.canonical_domain).host;
    const fallbackMetadata = {
      title: config.settings.default_page_title,
      description: config.settings.default_meta_description,
      socialTitle: config.settings.default_social_title,
      socialDescription: config.settings.default_social_description,
      canonical: null,
      image: null,
      indexable: false,
      follow: false,
      pageKey: null,
      page: null,
      record: null,
      breadcrumbs: [],
    };
    const fallbackHtml = prepareHtml(template, '/__app-shell', config, {}, fallbackMetadata, [])
      .replace('<div id="root" data-prerendered="true"></div>', '<div id="root"></div>')
      .replace(/<script id="ocl-seo-jsonld"[\s\S]*?<\/script>/, '');
    await writeFile(path.join(dist, 'spa.html'), fallbackHtml);
    const sitemapUrls = new Set();
    const routes = [
      ...[...pageDataByRoute.entries()].map(([route, pageData]) => ({ route, pageData })),
      ...dynamicRoutes.map(({ path: route, key, record }) => ({ route, pageData: { ...sharedPageData, [key]: record } })),
    ];

    for (const { route, pageData } of routes) {
      const metadata = resolveSeoMetadata(route, config, pageData, canonicalHost);
      const markup = renderPublicRoute(route, config, pageData);
      const html = prepareHtml(template, route, config, pageData, metadata, jsonLdForPage(metadata, config));
      const rootMarkup = `<div id="root" data-prerendered="true">${markup}</div>`;
      await writeRoute(route, html.replace('<div id="root" data-prerendered="true"></div>', rootMarkup));

      if (
        config.settings.sitemap_enabled
        && metadata.indexable
        && metadata.page?.include_in_sitemap
        && metadata.canonical
      ) {
        sitemapUrls.add(metadata.canonical);
      }
    }

    const sitemap = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...[...sitemapUrls].sort().map((url) => `  <url><loc>${xmlEscape(url)}</loc></url>`),
      '</urlset>',
    ].join('\n');
    await writeFile(path.join(dist, 'sitemap.xml'), `${sitemap}\n`);

    const robots = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin/',
      'Disallow: /moderator/',
      'Disallow: /analyst/',
      'Disallow: /county-liaison/',
      'Disallow: /dashboard',
      'Disallow: /profile',
      'Disallow: /reports/',
      'Disallow: /my-petitions',
      'Disallow: /notifications',
      'Disallow: /settings/',
      'Disallow: /participate/',
      'Disallow: /petitions',
      'Disallow: /hearings',
      'Disallow: /legislative',
      ...(config.settings.sitemap_enabled ? [`Sitemap: ${config.settings.canonical_domain}/sitemap.xml`] : []),
      '',
    ].join('\n');
    await writeFile(path.join(dist, 'robots.txt'), robots);

    const logo = path.join(root, 'src/assets/logo.jpg');
    try {
      await copyFile(logo, path.join(dist, 'og-image.jpg'));
    } catch (error) {
      warn('The configured default social image could not be copied from src/assets/logo.jpg.', error);
    }

    console.info(`[prerender] Generated ${routes.length} public route snapshots and ${sitemapUrls.size} sitemap URLs.`);
  } finally {
    await server.close();
  }
}

main().catch((error) => {
  console.error('[prerender] Build failed.', error);
  process.exitCode = 1;
});

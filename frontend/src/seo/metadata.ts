import { PublicSeoConfig, SeoPageMetadata } from './types';

export interface ResolvedSeoMetadata {
  pageKey: string | null;
  title: string;
  description: string;
  socialTitle: string;
  socialDescription: string;
  canonical: string | null;
  image: string | null;
  indexable: boolean;
  follow: boolean;
  page: SeoPageMetadata | null;
  record: Record<string, unknown> | null;
  breadcrumbs: Array<{ label: string; path: string }>;
}

const NOINDEX_ROUTES = [
  /^\/admin(?:\/|$)/,
  /^\/moderator(?:\/|$)/,
  /^\/analyst(?:\/|$)/,
  /^\/county-liaison(?:\/|$)/,
  /^\/dashboard(?:\/|$)/,
  /^\/profile(?:\/|$)/,
  /^\/reports(?:\/|$)/,
  /^\/my-petitions(?:\/|$)/,
  /^\/notifications(?:\/|$)/,
  /^\/settings(?:\/|$)/,
  /^\/login$/,
  /^\/register$/,
  /^\/auth-success$/,
  /^\/health$/,
  /^\/verify(?:\/|$)/,
  /^\/subscriptions\/(?:verify|manage)\//,
  /^\/participate\/(?:petitions|hearings|legislative)(?:\/|$)/,
  /^\/(?:petitions|hearings|legislative)(?:\/|$)/,
  /^\/citizen\/(?:petitions|hearings|legislative)(?:\/|$)/,
];

export function normalizePath(pathname: string): string {
  const path = pathname.replace(/\/{2,}/g, '/');
  if (path === '/') return path;
  return path.replace(/\/+$/, '');
}

function routeForPath(path: string): {
  key: string | null;
  recordKey: string | null;
  dynamicValue: string | null;
  breadcrumbs: Array<{ label: string; path: string }>;
} {
  if (path === '/') return { key: 'home', recordKey: null, dynamicValue: null, breadcrumbs: [] };
  if (path === '/contact') return { key: 'contact', recordKey: null, dynamicValue: null, breadcrumbs: [] };
  if (path === '/sources') return { key: 'sources', recordKey: null, dynamicValue: null, breadcrumbs: [] };
  if (path === '/thematic-areas') return { key: 'thematic_areas', recordKey: null, dynamicValue: null, breadcrumbs: [] };
  if (path === '/programmes') return { key: 'programmes', recordKey: null, dynamicValue: null, breadcrumbs: [] };
  if (path === '/alerts') return { key: 'alerts', recordKey: null, dynamicValue: null, breadcrumbs: [] };
  if (path === '/insights') return { key: 'insights', recordKey: null, dynamicValue: null, breadcrumbs: [] };

  const thematic = path.match(/^\/thematic-areas\/([^/]+)$/);
  if (thematic) {
    return {
      key: 'thematic_area_detail',
      recordKey: 'thematicArea',
      dynamicValue: thematic[1],
      breadcrumbs: [
        { label: 'Thematic Areas', path: '/thematic-areas' },
      ],
    };
  }
  const programme = path.match(/^\/programmes\/([^/]+)$/);
  if (programme) {
    return {
      key: 'programme_detail',
      recordKey: 'programme',
      dynamicValue: programme[1],
      breadcrumbs: [
        { label: 'Programmes', path: '/programmes' },
      ],
    };
  }
  const alert = path.match(/^\/alerts\/([^/]+)$/);
  if (alert) {
    return {
      key: 'alert_detail',
      recordKey: 'alert',
      dynamicValue: alert[1],
      breadcrumbs: [
        { label: 'Civic Alerts', path: '/alerts' },
      ],
    };
  }

  return { key: null, recordKey: null, dynamicValue: null, breadcrumbs: [] };
}

function interpolate(template: string | null | undefined, values: Record<string, unknown>): string {
  return (template ?? '').replace(/\{([a-z_]+)\}/gi, (_match, key: string) => {
    const value = values[key];
    return typeof value === 'string' || typeof value === 'number' ? String(value) : '';
  }).trim();
}

function recordFromContext(
  key: string | null,
  dynamicValue: string | null,
  data: Record<string, unknown>
): Record<string, unknown> | null {
  if (!key || !dynamicValue) return null;
  const candidate = data[key];
  if (!candidate || typeof candidate !== 'object') return null;
  const record = candidate as Record<string, unknown>;
  const identifiers = [record.slug, record.id].filter((value) => value !== undefined).map(String);
  return identifiers.includes(dynamicValue) ? record : null;
}

export function resolveSeoMetadata(
  pathname: string,
  config: PublicSeoConfig | null,
  pageData: Record<string, unknown>,
  currentHost?: string
): ResolvedSeoMetadata {
  const path = normalizePath(pathname);
  const route = routeForPath(path);
  const page = config?.pages.find((candidate) => candidate.page_key === route.key) ?? null;
  const record = recordFromContext(route.recordKey, route.dynamicValue, pageData);
  const settings = config?.settings;
  const publicRoute = Boolean(route.key && page?.indexable);
  const recordIsPublished = !route.recordKey || Boolean(record);
  const canonicalDomain = settings?.canonical_domain?.replace(/\/+$/, '') ?? '';
  const hostAllowed = !currentHost || !canonicalDomain || (() => {
    try {
      return new URL(canonicalDomain).host.toLowerCase() === currentHost.toLowerCase();
    } catch {
      return false;
    }
  })();

  const values = {
    name: record?.name,
    title: record?.title,
    summary: record?.summary ?? record?.description,
    description: record?.description ?? record?.definition ?? record?.summary,
    slug: record?.slug,
    id: record?.id,
  };
  const title = interpolate(page?.title_template, values)
    || settings?.default_page_title
    || 'Open Civic AI Lab';
  const description = interpolate(page?.description_template, values)
    || settings?.default_meta_description
    || '';
  const socialTitle = interpolate(page?.og_title_template, values) || title;
  const socialDescription = interpolate(page?.og_description_template, values) || description;
  const rawCanonical = interpolate(page?.canonical_url, values);
  const canonical = canonicalDomain
    ? new URL(rawCanonical || path, `${canonicalDomain}/`).toString().replace(/\/$/, path === '/' ? '/' : '')
    : null;
  const imagePath = page?.social_image_url || settings?.default_social_image_url;
  let image: string | null = null;
  if (imagePath && canonicalDomain) {
    try {
      image = new URL(imagePath, `${canonicalDomain}/`).toString();
    } catch {
      image = null;
    }
  }

  const blocked = NOINDEX_ROUTES.some((pattern) => pattern.test(path));

  return {
    pageKey: route.key,
    title,
    description,
    socialTitle,
    socialDescription,
    canonical,
    image,
    indexable: publicRoute && recordIsPublished && hostAllowed && !blocked,
    follow: !blocked && (page?.follow ?? settings?.default_follow ?? true),
    page,
    record,
    breadcrumbs: route.breadcrumbs,
  };
}

export function jsonLdForPage(
  metadata: ResolvedSeoMetadata,
  config: PublicSeoConfig
): Record<string, unknown>[] {
  const canonicalDomain = config.settings.canonical_domain.replace(/\/+$/, '');
  const organization = {
    '@type': 'Organization',
    name: config.settings.website_name,
    url: `${canonicalDomain}/`,
    logo: metadata.image,
  };
  const webPage: Record<string, unknown> = {
    '@type': metadata.pageKey === 'contact' ? 'ContactPage' : 'WebPage',
    name: metadata.title,
    description: metadata.description,
    url: metadata.canonical,
    isPartOf: { '@type': 'WebSite', name: config.settings.website_name, url: `${canonicalDomain}/` },
  };
  const graph: Record<string, unknown>[] = [];

  if (metadata.pageKey === 'home') {
    graph.push(organization, {
      '@type': 'WebSite',
      name: config.settings.website_name,
      url: `${canonicalDomain}/`,
      inLanguage: config.settings.language,
    });
  }
  graph.push(webPage);

  if (metadata.breadcrumbs.length > 0) {
    const items = [
      { label: config.settings.website_name, path: '/' },
      ...metadata.breadcrumbs,
      { label: metadata.title, path: metadata.canonical ?? '/' },
    ];
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.label,
        item: item.path.startsWith('http') ? item.path : new URL(item.path, `${canonicalDomain}/`).toString(),
      })),
    });
  }

  if (metadata.page?.faqs?.length) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: metadata.page.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    });
  }

  return graph;
}

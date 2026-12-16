import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { jsonLdForPage, resolveSeoMetadata } from './metadata';
import { useSeoContext } from './SeoContext';

function setMeta(selector: string, attribute: 'name' | 'property', key: string, value: string): void {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.content = value;
}

function setCanonical(url: string | null): void {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!url) {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement('link');
    element.rel = 'canonical';
    document.head.appendChild(element);
  }
  element.href = url;
}

export default function SeoManager() {
  const location = useLocation();
  const { config, pageData } = useSeoContext();

  useEffect(() => {
    if (!config) return;

    const metadata = resolveSeoMetadata(
      location.pathname,
      config,
      pageData,
      window.location.host
    );
    const robots = `${metadata.indexable ? 'index' : 'noindex'},${metadata.follow ? 'follow' : 'nofollow'}`;
    document.title = metadata.title;
    document.documentElement.lang = config.settings.language;
    setMeta('meta[name="description"]', 'name', 'description', metadata.description);
    setMeta('meta[name="robots"]', 'name', 'robots', robots);
    setMeta('meta[property="og:type"]', 'property', 'og:type', 'website');
    setMeta('meta[property="og:title"]', 'property', 'og:title', metadata.socialTitle);
    setMeta('meta[property="og:description"]', 'property', 'og:description', metadata.socialDescription);
    setMeta('meta[property="og:url"]', 'property', 'og:url', metadata.canonical ?? '');
    if (metadata.image) {
      setMeta('meta[property="og:image"]', 'property', 'og:image', metadata.image);
      setMeta('meta[property="og:image:alt"]', 'property', 'og:image:alt', config.settings.website_name);
      setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', metadata.image);
    }
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', metadata.socialTitle);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', metadata.socialDescription);
    setCanonical(metadata.canonical);

    const schema = document.head.querySelector<HTMLScriptElement>('#ocl-seo-jsonld')
      ?? document.createElement('script');
    schema.id = 'ocl-seo-jsonld';
    schema.type = 'application/ld+json';
    schema.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': jsonLdForPage(metadata, config) });
    document.head.appendChild(schema);
  }, [config, location.pathname, pageData]);

  return null;
}

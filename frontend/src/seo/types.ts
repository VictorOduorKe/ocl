export interface SeoFaq {
  question: string;
  answer: string;
}

export interface SeoPageMetadata {
  page_key: string;
  label: string;
  path: string;
  title_template: string;
  description_template: string;
  canonical_url: string | null;
  og_title_template: string | null;
  og_description_template: string | null;
  social_image_url: string | null;
  indexable: boolean;
  follow: boolean;
  include_in_sitemap: boolean;
  summary: string | null;
  introduction: string | null;
  faqs: SeoFaq[];
}

export interface SeoGlobalSettings {
  website_name: string;
  canonical_domain: string;
  default_page_title: string;
  default_meta_description: string;
  default_social_title: string;
  default_social_description: string;
  default_social_image_url: string;
  language: string;
  default_indexable: boolean;
  default_follow: boolean;
  sitemap_enabled: boolean;
}

export interface PublicSeoConfig {
  settings: SeoGlobalSettings;
  pages: SeoPageMetadata[];
}

export type SeoPageData = Record<string, unknown>;

declare global {
  interface Window {
    __OCL_SEO_CONFIG__?: PublicSeoConfig;
    __OCL_PAGE_DATA__?: SeoPageData;
  }
}

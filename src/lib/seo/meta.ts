/**
 * One place that decides how a path becomes a canonical URL, how the site
 * describes itself, and how a page becomes structured data. Deliberately free
 * of Svelte so it can be unit tested on its own.
 */

export const SITE_ORIGIN = 'https://xiaozhe.dev';
export const SITE_NAME = 'Xiaozhe';
export const SITE_TAGLINE = 'Web / AI / Systems';
export const DEFAULT_OG_IMAGE = '/images/xiaozhe-avatar.jpg';
export const FEED_PATH = '/feed.xml';
export const MANIFEST_PATH = '/manifest.webmanifest';
export const APPLE_TOUCH_ICON = '/icons/apple-touch-icon.png';
export const SITE_LOGO = '/icons/icon-512.png';
export const GITHUB_URL = 'https://github.com/XiaozheQAQ';

const OG_LOCALES: Record<string, string> = { 'zh-CN': 'zh_CN', en: 'en_US' };

export type JsonLd = Record<string, unknown>;
export type Crumb = { name: string; path: string };

/** Absolute URL for a site path, or a pass-through when it is already absolute. */
export function absoluteUrl(path: string, origin: string = SITE_ORIGIN): string {
  if (/^https?:\/\//i.test(path)) return path;
  const suffix = path.startsWith('/') ? path : '/' + path;
  return origin.replace(/\/+$/, '') + suffix;
}

/** Collapse duplicate and trailing slashes so /blog/ and /blog share one URL. */
export function normalizePath(pathname: string): string {
  const clean = (pathname || '/').split(/[?#]/)[0];
  if (!clean.startsWith('/')) return normalizePath('/' + clean);
  const trimmed = clean.replace(/\/{2,}/g, '/');
  if (trimmed.length > 1) return trimmed.replace(/\/+$/, '') || '/';
  return '/';
}

export function canonicalUrl(pathname: string, origin: string = SITE_ORIGIN): string {
  return absoluteUrl(normalizePath(pathname), origin);
}

export function ogLocale(locale: string): string {
  return OG_LOCALES[locale] ?? OG_LOCALES['zh-CN'];
}

/** Structured data wants a machine date, but content dates are free text. */
export function machineDate(value?: string | null): string | undefined {
  if (!value) return undefined;
  const match = String(value).match(/\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : undefined;
}

export function websiteJsonLd(description: string, origin: string = SITE_ORIGIN): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    alternateName: `${SITE_NAME} — ${SITE_TAGLINE}`,
    url: absoluteUrl('/', origin),
    description,
    inLanguage: ['zh-CN', 'en'],
    author: { '@type': 'Person', name: SITE_NAME, url: absoluteUrl('/', origin) },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: absoluteUrl('/search?q={search_term_string}', origin)
      },
      'query-input': 'required name=search_term_string'
    }
  };
}

export function personJsonLd(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: SITE_NAME,
    url: absoluteUrl('/'),
    image: absoluteUrl(DEFAULT_OG_IMAGE),
    description: 'Web, AI and systems — writing and experiments.',
    sameAs: [GITHUB_URL]
  };
}

export function blogJsonLd(options: { name: string; description: string; path: string }): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: options.name,
    description: options.description,
    url: canonicalUrl(options.path),
    inLanguage: ['zh-CN', 'en'],
    author: { '@type': 'Person', name: SITE_NAME, url: absoluteUrl('/') }
  };
}

export function blogPostingJsonLd(options: {
  title: string;
  description: string;
  path: string;
  image?: string;
  published?: string;
  modified?: string;
  tags?: string[];
  category?: string;
  wordCount?: number;
  timeRequired?: string;
  language?: string;
}): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: options.title,
    description: options.description,
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl(options.path) },
    url: canonicalUrl(options.path),
    image: [absoluteUrl(options.image || DEFAULT_OG_IMAGE)],
    datePublished: machineDate(options.published),
    dateModified: machineDate(options.modified || options.published),
    keywords: options.tags && options.tags.length ? options.tags.join(', ') : undefined,
    articleSection: options.category,
    wordCount: options.wordCount,
    timeRequired: options.timeRequired,
    isPartOf: { '@type': 'Blog', name: `${SITE_NAME} — Blog`, url: absoluteUrl('/blog') },
    inLanguage: options.language ? [options.language] : ['zh-CN', 'en'],
    author: { '@type': 'Person', name: SITE_NAME, url: absoluteUrl('/') },
    publisher: { '@type': 'Person', name: SITE_NAME, url: absoluteUrl('/') }
  };
}

export function techArticleJsonLd(options: {
  title: string;
  description: string;
  path: string;
  image?: string;
  published?: string;
  modified?: string;
  tags?: string[];
  category?: string;
  wordCount?: number;
  timeRequired?: string;
  language?: string;
}): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: options.title,
    description: options.description,
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl(options.path) },
    url: canonicalUrl(options.path),
    image: options.image ? [absoluteUrl(options.image)] : undefined,
    datePublished: machineDate(options.published),
    dateModified: machineDate(options.modified || options.published),
    keywords: options.tags && options.tags.length ? options.tags.join(', ') : undefined,
    articleSection: options.category,
    wordCount: options.wordCount,
    timeRequired: options.timeRequired,
    isPartOf: { '@type': 'Blog', name: `${SITE_NAME} — Lab`, url: absoluteUrl('/lab') },
    inLanguage: options.language ? [options.language] : ['zh-CN', 'en'],
    author: { '@type': 'Person', name: SITE_NAME, url: absoluteUrl('/') },
    publisher: { '@type': 'Person', name: SITE_NAME, url: absoluteUrl('/') }
  };
}

/** Structured data for a project (older project records shared at /lab/{slug}). */
export function projectJsonLd(options: {
  title: string;
  description: string;
  path: string;
  github?: string;
  demo?: string;
  tech?: string[];
  published?: string;
  modified?: string;
  image?: string;
}): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: options.title,
    description: options.description,
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl(options.path) },
    url: options.demo ? absoluteUrl(options.demo) : canonicalUrl(options.path),
    codeRepository: options.github ? absoluteUrl(options.github) : undefined,
    programmingLanguage: options.tech && options.tech.length ? options.tech.join(', ') : undefined,
    keywords: options.tech && options.tech.length ? options.tech.join(', ') : undefined,
    image: options.image ? [absoluteUrl(options.image)] : undefined,
    datePublished: machineDate(options.published),
    dateModified: machineDate(options.modified || options.published),
    inLanguage: ['zh-CN', 'en'],
    author: { '@type': 'Person', name: SITE_NAME, url: absoluteUrl('/') }
  };
}

export function collectionPageJsonLd(options: {
  name: string;
  description: string;
  path: string;
  items: Array<{ name: string; url: string }>;
  language?: string;
}): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: options.name,
    description: options.description,
    url: canonicalUrl(options.path),
    inLanguage: options.language ? [options.language] : ['zh-CN', 'en'],
    isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: absoluteUrl('/') },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: options.items.length,
      itemListElement: options.items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: absoluteUrl(item.url),
        name: item.name
      }))
    }
  };
}

export function profilePageJsonLd(options: { path: string; description: string }): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: canonicalUrl(options.path),
    description: options.description,
    inLanguage: ['zh-CN', 'en'],
    mainEntity: {
      '@type': 'Person',
      name: SITE_NAME,
      url: absoluteUrl('/'),
      image: absoluteUrl(DEFAULT_OG_IMAGE),
      description: options.description,
      sameAs: [GITHUB_URL]
    }
  };
}

export function breadcrumbJsonLd(crumbs: Crumb[], origin: string = SITE_ORIGIN): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: canonicalUrl(crumb.path, origin)
    }))
  };
}

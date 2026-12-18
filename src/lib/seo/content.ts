/**
 * Pure helpers for automatic on-page SEO fields. Kept free of Svelte and of the
 * content loader so both the loader and the unit tests can import them safely.
 */
export type SeoFields = {
  title?: string;
  description?: string;
  tags?: string[];
  category?: string;
  seoTitle?: string;
  seoDescription?: string;
  keywords?: string[];
};

/** Collapse whitespace so a derived summary never carries Markdown newlines. */
export function normalizeText(text: string): string {
  return (text || '').replace(/\s+/g, ' ').trim();
}

/**
 * Build a meta description from the visible body text when a post forgot to
 * write one. Cuts on a sentence boundary when possible and caps the length.
 */
export function deriveDescription(text: string, max = 120): string {
  const plain = normalizeText(text);
  if (!plain) return '';
  if (plain.length <= max) return plain;
  const slice = plain.slice(0, max);
  const boundary = Math.max(
    slice.lastIndexOf('。'),
    slice.lastIndexOf('！'),
    slice.lastIndexOf('？'),
    slice.lastIndexOf('. ')
  );
  if (boundary >= Math.floor(max * 0.5)) return slice.slice(0, boundary + 1).trim();
  return slice.replace(/[\s,，、;；:：]+$/, '') + '…';
}

export function pickSeoTitle(data: SeoFields): string {
  return (data.seoTitle || data.title || '').trim();
}

export function pickSeoDescription(data: SeoFields, fallbackText = ''): string {
  const explicit = (data.seoDescription || data.description || '').trim();
  return explicit || deriveDescription(fallbackText);
}

/**
 * Keywords shown in meta keywords and JSON-LD: explicit keywords first, then
 * tags, then the category. Duplicates are removed case-insensitively.
 */
export function collectKeywords(data: SeoFields): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const push = (value: unknown) => {
    const item = String(value ?? '').trim();
    if (!item) return;
    const key = item.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push(item);
  };
  for (const keyword of data.keywords ?? []) push(keyword);
  for (const tag of data.tags ?? []) push(tag);
  if (data.category) push(data.category);
  return out;
}

/** Minutes to ISO 8601 duration for schema.org timeRequired. */
export function readingTimeIso(minutes: number): string {
  const value = Math.max(1, Math.round(minutes || 1));
  return `PT${value}M`;
}

import type { RequestHandler } from './$types';
import { getPosts } from '#lib/content/blog';
import { SITE_NAME, SITE_ORIGIN, machineDate } from '#lib/seo/meta';

export const prerender = true;

function escapeXml(value: string) {
  return value.replace(/[<>&'"]/g, (character) => {
    const entities: Record<string, string> = {
      '<': '&lt;',
      '>': '&gt;',
      '&': '&amp;',
      "'": '&apos;',
      '"': '&quot;'
    };
    return entities[character];
  });
}

function rfcDate(value: string): string {
  const day = machineDate(value);
  const date = day ? new Date(day + 'T00:00:00Z') : new Date(value);
  return Number.isNaN(date.getTime()) ? new Date().toUTCString() : date.toUTCString();
}

export const GET: RequestHandler = () => {
  const posts = getPosts();
  const latest = posts
    .map((post) => machineDate(post.data.updated || post.data.date) || '')
    .sort()
    .at(-1);
  const entries = posts
    .map((post) => {
      const categories = (post.data.tags ?? [])
        .map((tag) => `<category>${escapeXml(tag)}</category>`)
        .join('');
      return `<item>
      <title>${escapeXml(post.data.title)}</title>
      <link>${SITE_ORIGIN}/blog/${post.slug}</link>
      <guid isPermaLink="true">${SITE_ORIGIN}/blog/${post.slug}</guid>
      <description>${escapeXml(post.data.description)}</description>
      <pubDate>${rfcDate(post.data.date)}</pubDate>
      ${post.data.updated ? `<dc:date>${escapeXml(post.data.updated)}</dc:date>` : ''}
      ${categories}
    </item>`;
    })
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel>
<title>${SITE_NAME} — Writing</title>
<link>${SITE_ORIGIN}/blog</link>
<atom:link href="${SITE_ORIGIN}/feed.xml" rel="self" type="application/rss+xml" />
<description>Notes about web, AI and systems.</description>
<language>zh-CN</language>
${latest ? `<lastBuildDate>${rfcDate(latest)}</lastBuildDate>` : ''}
${entries}
</channel></rss>`,
    { headers: { 'content-type': 'application/rss+xml; charset=utf-8' } }
  );
};

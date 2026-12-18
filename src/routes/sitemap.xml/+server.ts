import type { RequestHandler } from './$types';
import { getPosts } from '#lib/content/blog';
import { getLabEntries } from '#lib/content/lab';
import { machineDate, SITE_ORIGIN } from '#lib/seo/meta';

export const prerender = true;

export const GET: RequestHandler = () => {
  // The newest piece of writing tells crawlers when the index itself changed.
  const posts = getPosts();
  const labs = getLabEntries();
  const latest = posts
    .map((item) => machineDate(item.data.updated || item.data.date) || '')
    .sort()
    .at(-1);
  const latestLab = labs
    .map((item) => machineDate(item.data.updated || item.data.date) || '')
    .sort()
    .at(-1);
  const pages: { path: string; lastmod?: string }[] = [
    { path: '/', lastmod: machineDate(latest) },
    { path: '/blog' },
    { path: '/lab' },
    { path: '/status' },
    { path: '/about' },
    ...posts.map((item) => ({ path: `/blog/${item.slug}`, lastmod: machineDate(item.data.updated || item.data.date) }))
  ];
  // Index pages inherit the date of their newest child; lab/project detail pages
  // are included so the older project records stay discoverable too.
  const listLastmod: Record<string, string | undefined> = {
    '/blog': machineDate(latest),
    '/lab': machineDate(latestLab)
  };
  const entries = [
    ...pages,
    ...labs.map((item) => ({
      path: `/lab/${item.slug}`,
      lastmod: machineDate(item.data.updated || item.data.date)
    }))
  ].map((page) => ({ path: page.path, lastmod: page.lastmod ?? listLastmod[page.path] }));
  const body = entries
    .map((page) => `  <url><loc>${SITE_ORIGIN}${page.path}</loc>${page.lastmod ? `<lastmod>${page.lastmod}</lastmod>` : ''}</url>`)
    .join('\n');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>`,
    { headers: { 'content-type': 'application/xml; charset=utf-8' } }
  );
};

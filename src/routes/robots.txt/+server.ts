import type { RequestHandler } from './$types';
import { SITE_ORIGIN } from '#lib/seo/meta';

export const prerender = true;

export const GET: RequestHandler = () =>
  new Response(`User-agent: *
Allow: /
Disallow: /api/

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`, {
    headers: { 'content-type': 'text/plain; charset=utf-8' }
  });

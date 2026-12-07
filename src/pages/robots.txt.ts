import type { APIRoute } from 'astro';
import { MAINTENANCE_MODE } from '../consts';

// robots.txt follows MAINTENANCE_MODE (src/consts.ts), so it can't get out of step with the
// Coming Soon page.
//
// While the Coming Soon page is up, crawlers are still ALLOWED in. Every page carries a noindex
// tag, and Google can only obey noindex on pages it's allowed to crawl; blocking them here would
// hide that tag and let bare URLs show up in results. See Google Search Central:
// https://developers.google.com/search/docs/crawling-indexing/block-indexing
// The sitemap line is left out until launch.
//
// When MAINTENANCE_MODE is false (launch), the noindex goes away with the Coming Soon page and
// this file adds the sitemap link back automatically.
//
// /lp/ pages are NOT disallowed: crawlers must be able to fetch them to see their noindex tag.
// They're kept out of the sitemap instead (astro.config.mjs).
export const GET: APIRoute = ({ site }) => {
  const sitemapURL = new URL('sitemap-index.xml', site);
  const body = MAINTENANCE_MODE
    ? 'User-agent: *\nAllow: /\n'
    : `User-agent: *\nAllow: /\n\nSitemap: ${sitemapURL.href}\n`;
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};

// /sitemap.xml — sitemaps.org 0.9.
//
// Hand-rolled rather than @astrojs/sitemap on purpose: that
// integration emits sitemap-index.xml + sitemap-0.xml, and both
// crawlers and the Is Agentic audit look for /sitemap.xml exactly.
// With four routes an index file buys nothing.

import { absolute } from '../data/site';
import { routes } from './routes';

const escapeXml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

export function sitemapXml(): string {
  const entries = routes
    .map((route) =>
      [
        '  <url>',
        `    <loc>${escapeXml(absolute(route.path))}</loc>`,
        `    <lastmod>${route.updated}</lastmod>`,
        `    <changefreq>${route.changefreq}</changefreq>`,
        `    <priority>${route.priority.toFixed(1)}</priority>`,
        '  </url>',
      ].join('\n'),
    )
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    entries,
    '</urlset>',
    '',
  ].join('\n');
}

export function robotsTxt(): string {
  return [
    '# reneramirez.dev',
    '# Crawling and indexing are permitted. Machine-readable summaries',
    '# live at /llms.txt; every page also has a Markdown twin, served',
    '# when you send `Accept: text/markdown`.',
    '',
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${absolute('/sitemap.xml')}`,
    '',
  ].join('\n');
}

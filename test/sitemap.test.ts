import { describe, it, expect } from 'vitest';
import { sitemapXml, robotsTxt } from '../src/lib/sitemap';
import { routes } from '../src/lib/routes';
import { site } from '../src/data/site';

describe('sitemap.xml', () => {
  const xml = sitemapXml();

  it('declares the sitemaps.org 0.9 namespace', () => {
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain(
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    );
    expect(xml.trimEnd().endsWith('</urlset>')).toBe(true);
  });

  it('lists every indexable route as an absolute URL', () => {
    expect(routes.length).toBeGreaterThan(1);
    for (const route of routes) {
      expect(xml).toContain(`<loc>${new URL(route.path, site.url).href}</loc>`);
    }
    const locCount = (xml.match(/<loc>/g) ?? []).length;
    expect(locCount).toBe(routes.length);
  });

  it('gives every entry a lastmod in W3C date format', () => {
    const lastmods = [...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(
      (m) => m[1],
    );
    expect(lastmods.length).toBe(routes.length);
    for (const value of lastmods) {
      expect(value).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(value))).toBe(false);
    }
  });

  it('stays far under the 50MB sitemap limit', () => {
    expect(Buffer.byteLength(xml, 'utf8')).toBeLessThan(50 * 1024 * 1024);
  });
});

describe('robots.txt', () => {
  const txt = robotsTxt();

  it('allows crawling — the site is meant to be indexed', () => {
    expect(txt).toContain('User-agent: *');
    expect(txt).toContain('Allow: /');
    expect(txt).not.toMatch(/^Disallow: \/$/m);
  });

  it('points at the sitemap with an absolute URL', () => {
    expect(txt).toContain(`Sitemap: ${site.url}/sitemap.xml`);
  });
});

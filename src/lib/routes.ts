// The one registry of indexable routes.
//
// sitemap.xml, llms.txt and the endpoint verification script all read
// from here, so adding a page in one place adds it everywhere. Keep
// non-indexable things (assets, .md twins, robots.txt) out of this.

import { trustPages } from '../data/pages';

export type Route = {
  path: string;
  title: string;
  description: string;
  updated: string;
  /** Relative priority, sitemap convention: 1.0 highest. */
  priority: number;
  changefreq:
    | 'always'
    | 'hourly'
    | 'daily'
    | 'weekly'
    | 'monthly'
    | 'yearly'
    | 'never';
};

export const routes: Route[] = [
  {
    path: '/',
    title: 'Rene Ramirez — System Administrator & Infrastructure Engineer',
    description:
      'Home. Resume, selected work, timeline, and contact details, plus a night side with music and photography.',
    updated: '2026-09-08',
    priority: 1.0,
    changefreq: 'monthly',
  },
  ...trustPages.map((page) => ({
    path: `/${page.slug}`,
    title: page.title,
    description: page.description,
    updated: page.updated,
    priority: page.slug === 'about' ? 0.8 : 0.6,
    changefreq: 'yearly' as const,
  })),
];

/** The Markdown twin of a route, per acceptmarkdown.com. */
export const markdownTwin = (path: string) =>
  path === '/' ? '/index.md' : `${path}.md`;

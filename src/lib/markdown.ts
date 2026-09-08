// Page -> Markdown, for acceptmarkdown.com content negotiation.
//
// The .md twin of every page is generated from the same structured
// content the HTML page renders, so the two can never drift apart.

import type { Page } from '../data/pages';
import { site, absolute } from '../data/site';

/** Render a trust page as CommonMark. */
export function pageToMarkdown(page: Page): string {
  const lines: string[] = [
    `# ${page.title}`,
    '',
    page.lede,
    '',
  ];

  for (const section of page.sections) {
    lines.push(`## ${section.heading}`, '');
    for (const paragraph of section.body) {
      lines.push(paragraph, '');
    }
  }

  lines.push(
    '---',
    '',
    `Canonical URL: ${absolute('/' + page.slug)}`,
    `Last updated: ${page.updated}`,
    `Contact: ${site.email}`,
    '',
  );

  return lines.join('\n');
}

/**
 * The Markdown body returned with a real HTTP 404. Points agents at
 * the machine-readable entry points instead of leaving them to guess
 * which paths exist.
 */
export function notFoundMarkdown(): string {
  return [
    '# 404 — Not Found',
    '',
    'This path does not exist on ' + site.name + '.',
    '',
    'Start from one of these instead:',
    '',
    `- [Site index](${absolute('/')}) — the whole site is one page`,
    `- [llms.txt](${absolute('/llms.txt')}) — what this site covers and when to use it`,
    `- [sitemap.xml](${absolute('/sitemap.xml')}) — every indexable URL`,
    `- [About](${absolute('/about')}) · [Contact](${absolute('/contact')}) · [Privacy](${absolute('/privacy')})`,
    '',
    'Every page on this site is also available as Markdown — send',
    '`Accept: text/markdown` and you will get the Markdown twin.',
    '',
  ].join('\n');
}

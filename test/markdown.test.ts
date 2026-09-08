import { describe, it, expect } from 'vitest';
import { pageToMarkdown, notFoundMarkdown } from '../src/lib/markdown';
import { homeMarkdown } from '../src/lib/home-markdown';
import { trustPages } from '../src/data/pages';
import { site } from '../src/data/site';

describe('trust page markdown twins', () => {
  for (const page of trustPages) {
    describe(`/${page.slug}`, () => {
      const md = pageToMarkdown(page);

      it('opens with a single H1 matching the page title', () => {
        expect(md.startsWith(`# ${page.title}\n`)).toBe(true);
        expect((md.match(/^# /gm) ?? []).length).toBe(1);
      });

      it('renders every section heading and paragraph', () => {
        for (const section of page.sections) {
          expect(md).toContain(`## ${section.heading}`);
          for (const paragraph of section.body) {
            expect(md).toContain(paragraph);
          }
        }
      });

      it('carries the canonical URL and contact address', () => {
        expect(md).toContain(`${site.url}/${page.slug}`);
        expect(md).toContain(site.email);
      });
    });
  }
});

describe('trust page substance', () => {
  // The audit requires at least 500 characters of real content on each
  // trust page. Guard the floor so a future trim cannot regress it.
  for (const page of trustPages) {
    it(`/${page.slug} carries well over 500 characters of prose`, () => {
      const prose = [page.lede, ...page.sections.flatMap((s) => s.body)].join(
        ' ',
      );
      expect(prose.length).toBeGreaterThan(500);
    });
  }
});

describe('404 markdown body', () => {
  const md = notFoundMarkdown();

  it('says plainly that the path does not exist', () => {
    expect(md).toMatch(/^# 404/m);
    expect(md.toLowerCase()).toContain('does not exist');
  });

  it('points agents at the sitemap and llms.txt instead of dead-ending them', () => {
    expect(md).toContain(`${site.url}/sitemap.xml`);
    expect(md).toContain(`${site.url}/llms.txt`);
  });

  it('stays short — it is an error body, not a page', () => {
    expect(md.length).toBeLessThan(1200);
  });
});

describe('homepage markdown twin', () => {
  const md = homeMarkdown();

  it('leads with the person and their role', () => {
    expect(md.startsWith(`# ${site.personName}`)).toBe(true);
    expect(md).toContain(site.jobTitle);
    expect(md).toContain(site.worksFor);
  });

  it('carries the substance of the HTML page, not a stub', () => {
    expect(md).toContain('## Experience');
    expect(md).toContain('## Stack');
    expect(md).toContain('## Selected work');
    expect(md).toContain('## Contact');
    expect(md.length).toBeGreaterThan(2000);
  });

  it('never emits an unresolved placeholder project', () => {
    expect(md).not.toContain('undefined');
    expect(md).not.toContain('placeholder');
  });
});

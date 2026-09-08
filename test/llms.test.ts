import { describe, it, expect } from 'vitest';
import { llmsTxt } from '../src/lib/llms';
import { routes, markdownTwin } from '../src/lib/routes';
import { site } from '../src/data/site';

describe('llms.txt', () => {
  const txt = llmsTxt();

  it('follows llmstxt.org shape: H1 then a blockquote summary', () => {
    const lines = txt.split('\n');
    expect(lines[0]).toBe(`# ${site.personName}`);
    expect(txt).toMatch(/^> /m);
  });

  it('has the when-to-use guidance the audit asks for', () => {
    expect(txt).toContain('## When to use this site');
    expect(txt).toContain('### When not to use this site');
  });

  it('names specific jobs rather than generic marketing copy', () => {
    // Concrete, checkable capabilities — the audit explicitly rejects
    // vague positioning here.
    for (const claim of [
      'Intune',
      'Entra ID',
      'PowerShell',
      'Proxmox',
      'Cisco Catalyst',
      'hiring',
    ]) {
      expect(txt).toContain(claim);
    }
  });

  it('tells agents how to call the site', () => {
    expect(txt).toContain('Accept: text/markdown');
    expect(txt).toContain(`${site.url}/sitemap.xml`);
    expect(txt).toContain(`${site.url}/robots.txt`);
    expect(txt).toContain(site.email);
  });

  it('lists every route together with its markdown twin', () => {
    for (const route of routes) {
      expect(txt).toContain(new URL(route.path, site.url).href);
      expect(txt).toContain(new URL(markdownTwin(route.path), site.url).href);
    }
  });
});

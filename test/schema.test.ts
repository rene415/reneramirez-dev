import { describe, it, expect } from 'vitest';
import { identityGraph, pageGraph, sameAs } from '../src/lib/schema';
import { site } from '../src/data/site';

const graph = identityGraph();
const node = (type: string) =>
  graph['@graph'].find((n: any) => n['@type'] === type) as any;

describe('identity JSON-LD', () => {
  it('is serializable — a graph that cannot be stringified never reaches the page', () => {
    expect(() => JSON.stringify(graph)).not.toThrow();
    expect(JSON.parse(JSON.stringify(graph))['@context']).toBe(
      'https://schema.org',
    );
  });

  it('carries Person, Organization and WebSite nodes', () => {
    expect(node('Person')).toBeDefined();
    expect(node('Organization')).toBeDefined();
    expect(node('WebSite')).toBeDefined();
  });

  it('gives the Person a name, url and image', () => {
    const person = node('Person');
    expect(person.name).toBe(site.personName);
    expect(person.url).toBe(site.url);
    expect(person.image).toMatch(/^https:\/\//);
  });

  it('gives the Organization BOTH contactPoint and address', () => {
    const org = node('Organization');
    expect(Array.isArray(org.contactPoint)).toBe(true);
    expect(org.contactPoint.length).toBeGreaterThan(0);
    for (const cp of org.contactPoint) {
      expect(cp['@type']).toBe('ContactPoint');
      expect(cp.email).toBe(site.email);
      expect(cp.contactType).toBeTruthy();
    }
    expect(org.address['@type']).toBe('PostalAddress');
    expect(org.address.addressLocality).toBe(site.address.locality);
    expect(org.address.addressRegion).toBe(site.address.region);
    expect(org.address.addressCountry).toBe(site.address.country);
  });

  it('cross-references nodes by @id rather than duplicating them', () => {
    expect(node('Organization').founder['@id']).toBe(node('Person')['@id']);
    expect(node('WebSite').publisher['@id']).toBe(node('Organization')['@id']);
    expect(node('WebSite').about['@id']).toBe(node('Person')['@id']);
  });

  it('publishes no street address and no phone number anywhere in the graph', () => {
    // Deliberate product decision: locality-level only on a personal
    // site. This test is the guard rail — if someone adds a home
    // address later it should be on purpose, not by accident.
    const serialized = JSON.stringify(graph);
    expect(serialized).not.toMatch(/streetAddress/);
    expect(serialized).not.toMatch(/telephone/);
  });

  it('lists every profile once in sameAs', () => {
    const list = sameAs();
    expect(list.length).toBeGreaterThan(5);
    expect(new Set(list).size).toBe(list.length);
    expect(list.some((u) => u.includes('linkedin.com'))).toBe(true);
    expect(list.some((u) => u.includes('github.com'))).toBe(true);
    for (const url of list) expect(url).toMatch(/^https:\/\//);
  });
});

describe('per-page JSON-LD', () => {
  it('builds an absolute, graph-linked WebPage node', () => {
    const page = pageGraph({
      path: '/about',
      name: 'About',
      description: 'desc',
      updated: '2026-09-08',
    });
    expect(page['@type']).toBe('WebPage');
    expect(page.url).toBe(`${site.url}/about`);
    expect(page.isPartOf['@id']).toBe(node('WebSite')['@id']);
    expect(page.dateModified).toBe('2026-09-08');
  });
});

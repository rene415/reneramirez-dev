import { describe, it, expect } from 'vitest';
import { routes, markdownTwin } from '../src/lib/routes';

describe('route registry', () => {
  it('maps each route to the markdown twin Caddy actually serves', () => {
    expect(markdownTwin('/')).toBe('/index.md');
    expect(markdownTwin('/about')).toBe('/about.md');
    expect(markdownTwin('/privacy')).toBe('/privacy.md');
  });

  it('includes the homepage and all three trust pages', () => {
    const paths = routes.map((r) => r.path);
    expect(paths).toContain('/');
    expect(paths).toContain('/about');
    expect(paths).toContain('/contact');
    expect(paths).toContain('/privacy');
  });

  it('uses root-relative paths with no trailing slash', () => {
    for (const route of routes) {
      expect(route.path.startsWith('/')).toBe(true);
      if (route.path !== '/') expect(route.path.endsWith('/')).toBe(false);
    }
  });

  it('keeps priorities within the sitemap spec range', () => {
    for (const route of routes) {
      expect(route.priority).toBeGreaterThan(0);
      expect(route.priority).toBeLessThanOrEqual(1);
    }
  });
});

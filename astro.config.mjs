import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import tailwind from '@astrojs/tailwind';

// https://astro.build/config
export default defineConfig({
  site: 'https://reneramirez.dev',
  build: {
    // 'file' emits /about.html rather than /about/index.html, so the
    // canonical URL (/about, no trailing slash) is served directly
    // with a 200 instead of 308-redirecting to /about/. Canonical
    // URLs that redirect are exactly what the audit flags.
    format: 'file',
  },
  integrations: [
    svelte(),
    tailwind({
      applyBaseStyles: false, // we ship our own resets in global.css
    }),
  ],
  vite: {
    ssr: {
      noExternal: ['gsap'],
    },
  },
});

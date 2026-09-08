// Canonical site identity — single source of truth for anything a
// machine reads: JSON-LD, sitemap, llms.txt, OpenGraph, trust pages.
// Change a fact here and every machine-readable surface follows.

export const site = {
  name: 'reneramirez.dev',
  legalName: 'reneramirez.dev',
  personName: 'Rene Ramirez',
  url: 'https://reneramirez.dev',
  email: 'rene@reneramirez.me',
  jobTitle: 'System Administrator',
  worksFor: 'Mattson Technology',

  // Locality only — deliberately no street address or phone number.
  // This is a personal site; a scrapeable home address is a one-way
  // door. schema.org PostalAddress is valid without streetAddress.
  address: {
    locality: 'Fremont',
    region: 'CA',
    country: 'US',
  },

  description:
    'Rene Ramirez — System Administrator and infrastructure engineer in the SF Bay Area. Windows endpoint management, identity, network builds, and self-hosted infrastructure.',

  ogImage: '/og-image.png',
  ogImageWidth: 1200,
  ogImageHeight: 630,
} as const;

export const absolute = (path: string) =>
  new URL(path, site.url).href;

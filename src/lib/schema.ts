// JSON-LD identity graph.
//
// One @graph with stable @id anchors so Person, Organization and
// WebSite cross-reference each other instead of floating as three
// unrelated blobs — that is what lets a consumer resolve "who runs
// this site" in a single parse.
//
// Deliberately no telephone and no streetAddress: this is a personal
// site. schema.org PostalAddress is valid with locality/region/country
// alone, and a scrapeable home address is not a reversible decision.

import { site, absolute } from '../data/site';
import { links } from '../data/links';

const LINKEDIN = 'https://www.linkedin.com/in/rene-a-ramirez';

/** Every profile that is demonstrably the same entity. */
export function sameAs(): string[] {
  const fromLinks = links
    .filter((l) => l.category !== 'business')
    .map((l) => l.url);
  return Array.from(new Set([LINKEDIN, ...fromLinks]));
}

const PERSON_ID = absolute('/#person');
const ORG_ID = absolute('/#organization');
const SITE_ID = absolute('/#website');

const postalAddress = {
  '@type': 'PostalAddress',
  addressLocality: site.address.locality,
  addressRegion: site.address.region,
  addressCountry: site.address.country,
};

export function identityGraph() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': PERSON_ID,
        name: site.personName,
        url: site.url,
        email: `mailto:${site.email}`,
        jobTitle: site.jobTitle,
        description: site.description,
        image: absolute(site.ogImage),
        address: postalAddress,
        worksFor: {
          '@type': 'Organization',
          name: site.worksFor,
        },
        knowsAbout: [
          'Systems administration',
          'Microsoft Intune',
          'Microsoft Entra ID',
          'Windows Autopilot',
          'PowerShell automation',
          'Microsoft Graph API',
          'Enterprise networking',
          'Proxmox VE',
          'Infrastructure as code',
          'Self-hosted infrastructure',
        ],
        sameAs: sameAs(),
      },
      {
        '@type': 'Organization',
        '@id': ORG_ID,
        name: site.name,
        legalName: site.legalName,
        url: site.url,
        description: site.description,
        logo: absolute(site.ogImage),
        image: absolute(site.ogImage),
        email: `mailto:${site.email}`,
        founder: { '@id': PERSON_ID },
        address: postalAddress,
        contactPoint: [
          {
            '@type': 'ContactPoint',
            contactType: 'business inquiries',
            email: site.email,
            url: absolute('/contact'),
            areaServed: site.address.country,
            availableLanguage: ['English', 'Spanish'],
          },
          {
            '@type': 'ContactPoint',
            contactType: 'technical support',
            email: site.email,
            url: absolute('/contact'),
            areaServed: site.address.country,
            availableLanguage: ['English'],
          },
        ],
        sameAs: sameAs(),
      },
      {
        '@type': 'WebSite',
        '@id': SITE_ID,
        name: site.name,
        url: site.url,
        description: site.description,
        inLanguage: 'en',
        publisher: { '@id': ORG_ID },
        about: { '@id': PERSON_ID },
      },
    ],
  };
}

/**
 * A ProfilePage / WebPage node for a specific page, tied back to the
 * graph above. Emitted alongside identityGraph() on subpages.
 */
export function pageGraph(opts: {
  path: string;
  name: string;
  description: string;
  updated?: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': absolute(opts.path) + '#webpage',
    url: absolute(opts.path),
    name: opts.name,
    description: opts.description,
    inLanguage: 'en',
    isPartOf: { '@id': SITE_ID },
    about: { '@id': PERSON_ID },
    ...(opts.updated ? { dateModified: opts.updated } : {}),
  };
}

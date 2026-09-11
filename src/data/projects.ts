// Projects shown on the Day side under "Selected work".
// Each entry renders as a stacked browser-frame embed of the live site.
// To add a project: drop a new object below. To reorder: just rearrange.

export type Project = {
  id: string;             // short slug, used for keys
  name?: string;          // display name (real projects)
  role?: string;          // your role / what you did
  year?: string;          // human-readable year span
  url?: string;           // full URL (iframe src)
  displayUrl?: string;    // what shows in the URL bar (no scheme)
  blurb?: string;         // one short sentence under the header
  placeholder?: boolean;  // renders a "reserved" tile of the same size
};

export const projects: Project[] = [
  {
    id: 'elrubenstamales',
    name: "El Ruben's Tamales",
    role: 'Hosting · dev · maintenance',
    year: '2023 — ongoing',
    url: 'https://elrubenstamales.com',
    displayUrl: 'elrubenstamales.com',
    blurb:
      'Family business. Custom WordPress on a Dockerized stack I run from a closet in the Bay Area.',
  },
  {
    id: 'depth-of-field-studio',
    name: 'Depth of Field Studio',
    role: 'Hosting · dev · deploy',
    year: '2026 — ongoing',
    url: 'https://learn.madm3x.com',
    displayUrl: 'learn.madm3x.com',
    blurb:
      'Photography learning studio. Static site on a self-hosted container, git-deployed behind Cloudflare.',
  },
  {
    id: 'chip-stack',
    name: 'Chip Stack',
    role: 'Design · dev · deploy',
    year: '2026 — ongoing',
    url: 'https://poker.reneramirez.me',
    displayUrl: 'poker.reneramirez.me',
    blurb:
      'Poker companion app for the table. Self-hosted container, git-deployed behind Cloudflare.',
  },
  {
    id: 'lions-den-customs',
    name: "Lion's Den Customs",
    role: 'Design · dev · hosting',
    year: '2026 — ongoing',
    // NOTE: url and displayUrl intentionally differ. The build is staged on
    // my infra at lionsden.reneramirez.dev (iframe src + every link), but the
    // URL bar shows the domain it launches on. Swap displayUrl's twin into
    // `url` once lionsdencustoms.com cuts over.
    url: 'https://lionsden.reneramirez.dev',
    displayUrl: 'lionsdencustoms.com',
    blurb:
      'Harley-Davidson service shop in San Bruno. Temporary holding page on a self-hosted container while the full site is built.',
  },
];

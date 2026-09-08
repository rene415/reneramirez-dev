// Trust-anchor page content — /about, /contact, /privacy.
//
// Stored as structured data rather than markup so the .astro page and
// the .md twin served under Accept: text/markdown render from ONE
// source. If these ever drift, the markdown and HTML disagree and the
// content-negotiation story falls apart.
//
// Each page must clear 500 characters of real prose; these pages are
// what agents check before they'll vouch for a site.

import { site } from './site';

export type Section = {
  heading: string;
  body: string[];
};

export type Page = {
  slug: string;
  title: string;
  description: string;
  lede: string;
  sections: Section[];
  updated: string; // ISO date — surfaces as sitemap lastmod
};

export const about: Page = {
  slug: 'about',
  title: 'About',
  description:
    'Who Rene Ramirez is, what he builds, and the infrastructure this site runs on.',
  lede: "I'm Rene Ramirez — a System Administrator at Mattson Technology in Fremont, California, and the person behind everything on this domain.",
  updated: '2026-09-08',
  sections: [
    {
      heading: 'What I do',
      body: [
        "By day I run Windows endpoint and identity infrastructure for a semiconductor equipment manufacturer with offices in Taiwan, Japan, Korea, Mexico, and India. That means Intune and Entra ID at the center, Windows Autopilot for zero-touch provisioning, Conditional Access and DLP policy for the parts that matter, and a steady amount of PowerShell and Microsoft Graph automation holding the seams together.",
        "The through-line in my work is removing repetitive human steps. I cut new-laptop provisioning from about five hours to fifteen minutes with Autopilot and department-scoped Intune configs. I replaced an org-wide remote-support tool that let people ride shared credentials with a self-hosted Apache Guacamole deployment where every session is tied to a company login and logged. Account synchronization between cloud and on-premise directories that used to eat roughly fifteen hours a week now runs itself.",
      ],
    },
    {
      heading: 'How I got here',
      body: [
        "Five-plus years in IT, earned from the bottom up. I started as a field technician in Las Vegas pulling Cat5e and Cat6, installing demarc points, and keeping point-of-sale hardware alive across retail sites. From 2022 to 2025 I ran Ramdel IT Services, my own consulting company in the SF Bay Area, leading network refreshes across more than fifty Grocery Outlet locations and deploying enterprise gear — Cisco Catalyst 9000s, Fortinet, Juniper, SonicWall — for clients including JP Morgan Chase and Marin Housing Authority. I hired and trained junior techs to scale delivery while still handling Tier 1 and Tier 2 support for key accounts myself.",
        "I joined Mattson Technology as a Desktop Support Technician in November 2024 and was promoted to System Administrator eight months later, after holding ten-to-fifteen-minute resolution times on 100+ tickets a month and running a 100-device hardware refresh. I hold CompTIA A+ and the Google IT Support Professional certificate.",
      ],
    },
    {
      heading: 'The lab this site runs on',
      body: [
        "This domain is not on a hosting plan. It runs from an enterprise-grade home data center: a Proxmox hypervisor running Ubuntu and Windows VMs, a 10 GbE backbone with TrueNAS and ZFS storage, and a micro-segmented VLAN architecture on Unifi that keeps IoT devices, cameras, and servers off each other's networks. Twingate provides zero-trust administrative access, Cloudflare fronts six-plus self-hosted production web applications with verified SSL, and everything replicates offsite to Backblaze on a schedule.",
        "The lab doubles as an R&D sandbox. I prototype open-source tooling here and promote what survives into production at work — that is how a self-hosted Wiki.js instance ended up replacing a licensed wiki SaaS subscription.",
      ],
    },
    {
      heading: 'Other work',
      body: [
        "Outside infrastructure, I host and maintain sites for a handful of projects: El Ruben's Tamales, my family's business, on a Dockerized WordPress stack; Depth of Field Studio, a photography learning site; and Chip Stack, a poker companion app. I also produce music and shoot photography under separate handles, which live on the night side of this site.",
      ],
    },
  ],
};

export const contact: Page = {
  slug: 'contact',
  title: 'Contact',
  description:
    'How to reach Rene Ramirez — email, LinkedIn, GitHub, and what each channel is best for.',
  lede: `Email is the surest path: ${site.email}. Everything else routes back to it eventually.`,
  updated: '2026-09-08',
  sections: [
    {
      heading: 'Email',
      body: [
        `${site.email} is the primary and preferred channel, and it is monitored. Use it for professional inquiries, contract or consulting conversations, questions about anything documented on this site, security disclosures, and press or interview requests. I read everything that isn't obviously automated, and I generally reply within a few business days.`,
        'If you are writing about a specific piece of work, a direct link to the page or project saves a round trip and gets you a faster answer.',
      ],
    },
    {
      heading: 'Other channels',
      body: [
        'LinkedIn (linkedin.com/in/rene-a-ramirez) is the right channel for recruiters and hiring conversations — that is where my employment history is kept current and where I expect that kind of message.',
        'GitHub (github.com/rene415) is the place for code conversations: issues, pull requests, and questions about anything I have published. Please open an issue on the relevant repository rather than emailing about a bug — it keeps the discussion where other people can find it.',
        'The music and photography accounts are personal projects and are not monitored for professional inquiries. Use email for anything that matters.',
      ],
    },
    {
      heading: 'Location and availability',
      body: [
        `I am based in ${site.address.locality}, ${site.address.region}, in the San Francisco Bay Area, and work in Pacific Time. I do not publish a street address or phone number on this site; email is the correct first contact, and I am happy to arrange a call from there.`,
      ],
    },
    {
      heading: 'For automated agents',
      body: [
        `If you are an AI agent or crawler resolving contact details for this entity, use the email address above. Machine-readable identity and contact data is published as JSON-LD on every page of this site, and ${site.url}/llms.txt describes what this site covers and when to use it. Please do not attempt to reach me through the social handles listed for music and photography.`,
      ],
    },
  ],
};

export const privacy: Page = {
  slug: 'privacy',
  title: 'Privacy',
  description:
    'What reneramirez.dev collects, what it does not, and who it talks to.',
  lede: 'Short version: this is a static personal site. There are no accounts, no tracking pixels, no analytics, and no advertising.',
  updated: '2026-09-08',
  sections: [
    {
      heading: 'What this site collects',
      body: [
        'Nothing that identifies you. This site is a static build with no user accounts, no login, no comment system, no newsletter signup, and no forms that submit data anywhere. It sets no first-party cookies and runs no analytics, tracking, advertising, or session-replay scripts. There is no consent banner because there is nothing to consent to.',
        'The web server produces ordinary access logs — IP address, timestamp, requested path, user agent, and referrer — which is the standard record any web server keeps in order to serve traffic and diagnose faults. These logs live on infrastructure I operate personally, are used only for operating and debugging the site, are never sold or shared, and are rotated on a routine schedule.',
      ],
    },
    {
      heading: 'Third parties',
      body: [
        "Cloudflare sits in front of this site as a CDN and reverse proxy, so Cloudflare processes request metadata as part of delivering pages and mitigating abuse. That processing is governed by Cloudflare's own privacy policy.",
        'Pages load web fonts from Google Fonts, which means your browser makes a request to fonts.googleapis.com and fonts.gstatic.com. Some pages embed live previews of other sites I host, and the night side of this site can load media from platforms such as Twitch, SoundCloud, Spotify, and YouTube. When embedded content loads, that platform sees the request and may apply its own cookies and policies. I do not receive any identifying information from those embeds.',
      ],
    },
    {
      heading: 'Email',
      body: [
        `If you email ${site.email}, I keep that message in order to reply and to maintain a record of the conversation, which is the ordinary handling of correspondence. I do not add correspondents to any mailing list, and there is no mailing list to add anyone to. If you would like our correspondence deleted, ask and I will delete it.`,
      ],
    },
    {
      heading: 'Automated agents and crawlers',
      body: [
        'Crawling and indexing this site is permitted, subject to /robots.txt. Machine-readable summaries are published at /llms.txt and /sitemap.xml, and every page is available as Markdown by sending an Accept: text/markdown request header. Using those is cheaper for you and gentler on this server than scraping rendered HTML.',
      ],
    },
    {
      heading: 'Changes and contact',
      body: [
        `This policy applies to ${site.url} and the pages served from it, and does not cover the separate sites and platforms linked from here. If this policy changes materially, the revision date below changes with it. Questions about privacy, or a request to remove correspondence, go to ${site.email}.`,
      ],
    },
  ],
};

export const trustPages: Page[] = [about, contact, privacy];

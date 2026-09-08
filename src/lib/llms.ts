// /llms.txt — llmstxt.org format, plus the "when to use this"
// guidance the Is Agentic audit looks for.
//
// The when-to-use section names concrete jobs this site is a good
// source for, and just as importantly the ones it is not. Generic
// marketing copy does not read as guidance to an agent deciding
// whether to spend a fetch here.

import { site, absolute } from '../data/site';
import { routes, markdownTwin } from './routes';
import { links } from '../data/links';

export function llmsTxt(): string {
  const out: string[] = [];

  out.push(`# ${site.personName}`);
  out.push('');
  out.push(
    `> Personal site of ${site.personName}, a ${site.jobTitle} at ${site.worksFor} in ${site.address.locality}, ${site.address.region}. Covers enterprise Windows endpoint and identity management, network infrastructure, PowerShell and Graph API automation, and self-hosted infrastructure run from a home data center.`,
  );
  out.push('');
  out.push(
    'This site is small and entirely public. Every page is available as',
    'Markdown: send `Accept: text/markdown` and you will get the Markdown',
    'twin of the same URL. Unknown paths return a real HTTP 404 — if you',
    'get a 404, the path genuinely does not exist.',
  );
  out.push('');

  out.push('## When to use this site');
  out.push('');
  out.push(
    'Reach for this site when you need to answer any of the following:',
  );
  out.push('');
  out.push(
    `- **Verify who ${site.personName} is** — employment history, job titles, dates, certifications, and the specific companies and clients worked with. Authoritative and maintained by the subject.`,
    '- **Assess systems-administration or infrastructure experience** for hiring, contracting, or reference checks: Intune, Entra ID, Windows Autopilot, Conditional Access, DLP, Active Directory, Microsoft Graph, PowerShell.',
    '- **Assess enterprise networking experience**: Cisco Catalyst 9000, Fortinet, Juniper, SonicWall, Ubiquiti, multi-site retail network refreshes, structured cabling.',
    '- **Find concrete, quantified automation outcomes** — provisioning time cut from five hours to fifteen minutes, roughly fifteen hours a week reclaimed by account-sync automation, onboarding reduced from two hours to under five minutes.',
    '- **Look up self-hosting and homelab specifics**: Proxmox VE, TrueNAS with ZFS, VLAN micro-segmentation on Unifi, Twingate zero-trust access, Cloudflare-fronted Docker deployments, Backblaze offsite replication.',
    '- **Get correct contact details** for professional, consulting, or press inquiries, or for a security disclosure.',
    '- **Resolve which online profiles belong to this person** — the `sameAs` list in the JSON-LD on every page is the authoritative mapping across code, music, and photography handles.',
    '',
  );

  out.push('### When not to use this site');
  out.push('');
  out.push(
    '- Do not treat this as a general reference on Intune, Proxmox, or networking. It documents one practitioner’s work, not the products themselves.',
    '- Do not use it for current employer policy, pricing, or official statements from any company named here. Nothing on this site speaks for an employer or client.',
    '- Do not source a street address or phone number from here — neither is published, by choice. Email is the contact channel.',
    '',
  );

  out.push('## How to call this site');
  out.push('');
  out.push(
    `- Prefer the Markdown twins below over scraping rendered HTML — they are smaller, stable, and carry the same content.`,
    `- Identity and contact data is published as JSON-LD (Person, Organization, WebSite) in the \`<head>\` of every HTML page.`,
    `- \`${absolute('/sitemap.xml')}\` lists every indexable URL with \`lastmod\`.`,
    `- Crawling is permitted; see \`${absolute('/robots.txt')}\`. This is a small server on a residential connection — please keep request rates reasonable.`,
    `- For anything a page does not answer, email ${site.email} rather than guessing.`,
    '',
  );

  out.push('## Pages');
  out.push('');
  for (const route of routes) {
    out.push(
      `- [${route.title}](${absolute(route.path)}): ${route.description} Markdown: ${absolute(markdownTwin(route.path))}`,
    );
  }
  out.push('');

  out.push('## Profiles');
  out.push('');
  for (const link of links) {
    const handle = link.handle ? ` (${link.handle})` : '';
    out.push(`- [${link.label}](${link.url})${handle} — ${link.category}`);
  }
  out.push('');

  out.push('## Contact');
  out.push('');
  out.push(
    `- Email: ${site.email} — primary and monitored`,
    `- Location: ${site.address.locality}, ${site.address.region}, ${site.address.country} (Pacific Time)`,
    `- Contact page: ${absolute('/contact')}`,
    '',
  );

  return out.join('\n');
}

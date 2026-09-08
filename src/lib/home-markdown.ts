// The Markdown twin of the homepage.
//
// The HTML homepage is a composite of animated Astro/Svelte sections;
// this renders the same underlying data as flat prose so an agent
// asking for text/markdown gets the substance without the scaffolding.

import { site, absolute } from '../data/site';
import { summary, stats, experience, stack, certs, homelab } from '../data/resume';
import { projects } from '../data/projects';
import { links } from '../data/links';

export function homeMarkdown(): string {
  const out: string[] = [];

  out.push(`# ${site.personName}`);
  out.push('');
  out.push(`${site.jobTitle} at ${site.worksFor} — ${site.address.locality}, ${site.address.region}.`);
  out.push('');
  out.push(summary);
  out.push('');

  out.push('## By the numbers');
  out.push('');
  for (const stat of stats) {
    const context = stat.context ? ` — ${stat.context}` : '';
    out.push(`- **${stat.value}** ${stat.label}${context}`);
  }
  out.push('');

  out.push('## Experience');
  out.push('');
  for (const job of experience) {
    out.push(`### ${job.role} — ${job.company}`);
    out.push('');
    out.push(`${job.location} · ${job.start} – ${job.end}`);
    out.push('');
    for (const bullet of job.bullets) {
      out.push(`- **${bullet.label}.** ${bullet.body}`);
      if (bullet.detail) out.push(`  - ${bullet.detail}`);
    }
    out.push('');
  }

  out.push('## Stack');
  out.push('');
  for (const group of stack) {
    out.push(`- **${group.group}:** ${group.items.join(', ')}`);
  }
  out.push('');

  out.push('## Certifications');
  out.push('');
  for (const cert of certs) {
    out.push(`- ${cert.name} (${cert.when})`);
  }
  out.push('');

  out.push(`## ${homelab.title}`);
  out.push('');
  out.push(homelab.body);
  out.push('');
  out.push(homelab.punchline);
  out.push('');

  out.push('## Selected work');
  out.push('');
  for (const project of projects) {
    if (project.placeholder || !project.name) continue;
    out.push(`### ${project.name}`);
    out.push('');
    out.push(`${project.role} · ${project.year} · <${project.url}>`);
    out.push('');
    if (project.blurb) out.push(project.blurb, '');
  }

  out.push('## Profiles');
  out.push('');
  for (const link of links) {
    out.push(`- [${link.label}](${link.url})${link.handle ? ` — ${link.handle}` : ''}`);
  }
  out.push('');

  out.push('## Contact');
  out.push('');
  out.push(`- Email: ${site.email}`);
  out.push(`- Location: ${site.address.locality}, ${site.address.region}, ${site.address.country}`);
  out.push('');

  out.push('---');
  out.push('');
  out.push(`Canonical URL: ${site.url}`);
  out.push(`More for agents: ${absolute('/llms.txt')} · ${absolute('/sitemap.xml')}`);
  out.push('');

  return out.join('\n');
}

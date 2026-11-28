import type { APIRoute } from 'astro';
import { profile } from '../data/profile';
import { projects } from '../data/projects';
import { hackathonWins, winBySlug } from '../data/hackathons';

/**
 * /llms-full.txt: every project write-up as plain text, for AI assistants that want the details
 * behind /llms.txt. Built from src/data so it matches the pages.
 */
export const GET: APIRoute = ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  const plain = (s: string) => s.replace(/`/g, '').replace(/\s+/g, ' ').trim();
  const out: string[] = [
    `# ${profile.name}: projects in full`,
    '',
    `> Every project on ${url('/')}, with what it does, what ${profile.shortName} built and what came of it. ${hackathonWins.length} of them won hackathon prizes.`,
    '',
  ];
  for (const p of projects) {
    const win = winBySlug(p.slug);
    out.push(`## ${p.title}`, '', `URL: ${url(`/projects/${p.slug}/`)}`);
    if (win) out.push(`Hackathon: ${win.event}${win.place ? `, ${win.place}` : ''}. Prizes: ${win.prizes.join('; ')}.`);
    else if (p.award) out.push(`Award: ${p.award}.`);
    if (p.context && !win) out.push(`Context: ${p.context}.`);
    out.push(`Role: ${p.role.kind === 'Solo' ? 'built solo' : `team${'size' in p.role && p.role.size ? ` of ${p.role.size}` : ''}${'mine' in p.role && p.role.mine ? `; ${profile.shortName} built ${p.role.mine}` : ''}`}.`);
    out.push(`Stack: ${p.stack.join(', ')}.`, '', plain(p.pitch), '');
    if (win) for (const para of win.story) out.push(plain(para), '');
    out.push(plain(p.problem), '');
    for (const b of p.built) out.push(`- ${plain(b)}`);
    out.push('');
    for (const r of p.results) out.push(`- ${plain(r)}`);
    out.push('');
  }
  return new Response(out.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

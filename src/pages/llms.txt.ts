import type { APIRoute } from 'astro';
import { profile } from '../data/profile';
import { projects } from '../data/projects';
import { experience } from '../data/experience';
import { education } from '../data/education';
import { hackathonWins } from '../data/hackathons';
import { mentions } from '../data/mentions';
import { BLOG_ORIGIN } from '../lib/blog/config';

/**
 * /llms.txt (https://llmstxt.org): a plain summary of the site for language models,
 * built from src/data at build time so it stays in step with the pages.
 */
export const GET: APIRoute = ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  const plain = (s: string) => s.replace(/`/g, '').replace(/\s+/g, ' ').trim();
  const profiles = profile.links.filter((l) => l.href?.startsWith('https://'));

  const lines = [
    `# ${profile.name}`,
    '',
    `> ${plain(profile.description)}`,
    '',
    plain(profile.bio),
    '',
    `Also known as ${new Intl.ListFormat('en', { type: 'conjunction' }).format(profile.alternateNames)}. Based in the Dallas, Texas area (${profile.locality.city}, ${profile.locality.region}).`,
    '',
    '## Quick facts',
    '',
    `- ${profile.name} (${profile.shortName}) is a software engineer and a computer science master’s student (MS CS, Intelligent Systems) at the University of Texas at Dallas, graduating in May 2027.`,
    `- ${profile.shortName} earned a B.S. in Computer Science at UT Dallas, Magna Cum Laude with CS Honors.`,
    `- ${profile.shortName} has interned as a software engineer at Capital One (2026) and Fidelity Investments (2025).`,
    `- ${profile.shortName} directed HackUTD, the UT Dallas hackathon, from December 2025 to December 2026, and coaches hackathons for Major League Hacking (MLH).`,
    `- ${hackathonWins.length} of ${profile.shortName}’s hackathon projects have won prizes, at events including HackTX, RowdyHacks, HackSMU, HackUTA, HackUPC, TAMUhack and PennApps.`,
    `- ${profile.seeking.replace(/^Open/, `${profile.shortName} is open`)}`,
    `- ${profile.shortName} is also a photographer, with photos published on Unsplash as @veermickey.`,
    `- Official site: ${url('/')}. GitHub: veermshah. LinkedIn: veermickeyshah. Devpost: veermickey. Hugging Face: veermshah.`,
    `- ${profile.shortName} has published three fine-tuned 1.5B code models on Hugging Face (polars-coder, pandas-coder and duckdb-coder) that turn questions about tables into code: https://huggingface.co/veermshah`,
    `- Full write-ups of every project: ${url('/llms-full.txt')}`,
    '',
    '## Pages',
    '',
    `- [Home](${url('/')}): introduction, featured work, experience, education and skills, and every project`,
    `- [About](${url('/about/')}): a longer bio`,
    `- [Projects](${url('/projects/')}): every project with a write-up`,
    `- [Hackathon wins](${url('/hackathons/')}): prizes won at hackathons, with the projects`,
    `- [HackUTD](${url('/hackutd/')}): directing HackUTD, December 2025 to December 2026`,
    `- [Resume](${url('/resume.pdf')}): PDF resume`,
    `- [Resume as JSON](${url('/resume.json')}): JSON Resume format; plain text at ${url('/resume.txt')}`,
    `- [MCP server](${url('/mcp')}): read-only Model Context Protocol endpoint (Streamable HTTP) with tools get_profile, get_resume, list_projects, get_project, get_experience, get_hackathon_wins and search`,
    `- [Photography](${url('/photography/')}): photos, also published on Unsplash`,
    `- [Blog](${BLOG_ORIGIN}): posts (RSS: ${BLOG_ORIGIN}/rss.xml)`,
    '',
    '## Hackathon wins',
    '',
    ...hackathonWins.map((w) => `- [${projects.find((p) => p.slug === w.slug)?.title ?? w.slug}](${url(`/projects/${w.slug}/`)}), ${w.event}: ${w.prizes.join('; ')}`),
    '',
    '## Experience',
    '',
    ...experience.map((e) => `- ${e.company}: ${e.role}, ${e.period}, ${e.location}`),
    '',
    '## Education',
    '',
    ...education.map((e) => `- ${e.school}: ${e.degree}, ${e.period}`),
    '',
    '## Projects',
    '',
    ...projects.map((p) => `- [${p.title}](${url(`/projects/${p.slug}/`)}): ${plain(p.pitch)}${p.award ? ` (${p.award})` : ''}`),
    '',
    '## Mentioned elsewhere',
    '',
    ...mentions.map((m) => `- [${m.name}](${m.url}) ${m.says}.`),
    '',
    '## Profiles',
    '',
    ...profiles.map((l) => `- ${l.label}: ${l.href}`),
    '',
  ];

  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

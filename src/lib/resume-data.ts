/**
 * One source of resume data, served three ways: /resume.json (JSON Resume), /resume.txt (what
 * `curl -L veermickey.com` prints) and the /mcp server that AI tools query. Built from src/data,
 * so it stays in step with the pages. No phone number or street address goes in here.
 */
import { profile } from '../data/profile';
import { experience } from '../data/experience';
import { education, skills } from '../data/education';
import { projects, type Project } from '../data/projects';
import { hackathonWins } from '../data/hackathons';

export const SITE_ORIGIN = 'https://www.veermickey.com';
export const MCP_URL = `${SITE_ORIGIN}/mcp`;

const abs = (path: string) => new URL(path, SITE_ORIGIN).href;
const plain = (s: string) => s.replace(/`/g, '').replace(/\s+/g, ' ').trim();
export const email = profile.links.find((l) => l.label === 'Email')!.href!.replace(/^mailto:/, '');

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "June – August 2026" or "December 2025 – December 2026" to ISO-ish start and end ("2026-06", "2026-08"). */
export const periodToDates = (period: string) => {
  const [from, to] = period.split(/\s*–\s*/);
  const toYear = to?.match(/\d{4}/)?.[0];
  const parse = (part: string | undefined, fallbackYear?: string) => {
    if (!part || /present/i.test(part)) return undefined;
    const month = MONTHS.findIndex((m) => part.startsWith(m));
    const year = part.match(/\d{4}/)?.[0] ?? fallbackYear;
    if (!year) return undefined;
    return month >= 0 ? `${year}-${String(month + 1).padStart(2, '0')}` : year;
  };
  return { startDate: parse(from, toYear), endDate: parse(to) };
};

export const projectUrl = (p: Project) => abs(`/projects/${p.slug}/`);

/** The project fields an AI tool or a curious engineer needs, in plain text. */
export const projectSummary = (p: Project) => ({
  slug: p.slug,
  title: p.title,
  summary: plain(p.pitch),
  ...(p.award ? { award: p.award } : {}),
  ...(p.context ? { context: p.context } : {}),
  role: p.role.kind === 'Solo' ? 'Built solo' : `Team${p.role.size ? ` of ${p.role.size}` : ''}${p.role.mine ? `; Veer built ${p.role.mine}` : ''}`,
  stack: p.stack,
  url: projectUrl(p),
  ...(p.live ? { live: p.live } : {}),
  ...(p.code && !p.codePrivate ? { code: p.code } : {}),
});

export const projectDetail = (p: Project) => ({
  ...projectSummary(p),
  problem: plain(p.problem),
  built: p.built.map(plain),
  results: p.results.map(plain),
});

/** JSON Resume (https://jsonresume.org/schema), v1.0.0. */
export const jsonResume = () => ({
  $schema: 'https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json',
  basics: {
    name: profile.name,
    label: 'Software Engineer',
    email,
    url: abs('/'),
    summary: `${plain(profile.bio)} ${profile.seeking}`,
    location: { city: profile.locality.city, region: profile.locality.region, countryCode: profile.locality.country },
    profiles: [
      { network: 'GitHub', username: 'veermshah', url: 'https://github.com/veermshah' },
      { network: 'LinkedIn', username: 'veermickeyshah', url: 'https://www.linkedin.com/in/veermickeyshah/' },
      { network: 'Devpost', username: 'veermickey', url: 'https://devpost.com/veermickey' },
      { network: 'Unsplash', username: 'veermickey', url: 'https://unsplash.com/@veermickey' },
    ],
  },
  work: experience.map((e) => ({
    name: e.company,
    position: e.role,
    location: e.location,
    ...periodToDates(e.period),
    highlights: e.highlights.map(plain),
  })),
  education: education.map((e) => {
    const [studyType, ...area] = e.degree.split(/(?<=^(?:MS|B\.S\.))\s+/);
    return {
      institution: e.school,
      studyType,
      area: area.join(' ').replace(/^in\s+/, '') || e.degree,
      ...periodToDates(e.period),
      ...(e.detail.match(/GPA (\d+\.\d+)/) ? { score: e.detail.match(/GPA (\d+\.\d+)/)![1] } : {}),
      courses: e.detail.match(/Coursework: (.+?)\.$/)?.[1].split(', ') ?? [],
    };
  }),
  awards: hackathonWins.flatMap((w) =>
    w.prizes.map((prize) => ({
      title: prize,
      date: String(w.year),
      awarder: w.event,
      summary: `${projects.find((p) => p.slug === w.slug)?.title ?? w.slug}: ${abs(`/projects/${w.slug}/`)}`,
    })),
  ),
  certificates: [{ name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services' }],
  skills: skills.filter((s) => s.label !== 'Certifications').map((s) => ({ name: s.label, keywords: s.items.split(/,\s*(?![^()]*\))/) })),
  projects: projects.map((p) => ({
    name: p.title,
    description: plain(p.pitch),
    url: projectUrl(p),
    keywords: p.stack,
    ...(p.award ? { highlights: [p.award] } : {}),
  })),
  meta: { canonical: abs('/resume.json'), version: 'v1.0.0' },
});

/** Wrap text at `width`, indenting every line by `indent`. */
const wrap = (text: string, width = 76, indent = '') => {
  const lines: string[] = [];
  let line = '';
  for (const word of plain(text).split(' ')) {
    if (line && (indent + line + ' ' + word).length > width) {
      lines.push(indent + line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(indent + line);
  return lines.join('\n');
};

const bullet = (text: string) => wrap(text, 76, '    ').replace(/^ {4}/, '  - ');
const heading = (title: string) => `\n${title.toUpperCase()}\n${'-'.repeat(title.length)}`;

/** The plain-text resume `curl -L veermickey.com` prints. Fits an 80-column terminal. */
export const textResume = () => {
  const featured = projects.filter((p) => p.award || ['proofsnap', 'lumvar', 'cambrian', 'kaggle-agent', 'riff'].includes(p.slug)).slice(0, 8);
  return [
    '',
    `  ${profile.name.toUpperCase()}`,
    `  Software engineer, Dallas, Texas`,
    '',
    wrap(profile.seeking, 76, '  '),
    '',
    `  Email     ${email}`,
    `  Site      ${abs('/')}`,
    `  GitHub    https://github.com/veermshah`,
    `  LinkedIn  https://www.linkedin.com/in/veermickeyshah/`,
    `  Resume    ${abs('/resume.pdf')}`,
    heading('Experience'),
    ...experience.flatMap((e) => ['', `${e.company}`, `  ${e.role}`, `  ${e.period} | ${e.location}`, ...e.highlights.map(bullet)]),
    heading('Education'),
    ...education.flatMap((e) => ['', `${e.school}`, `  ${e.degree}, ${e.period}`, wrap(e.detail, 76, '  ')]),
    heading('Selected projects'),
    ...featured.flatMap((p) => ['', `${p.title}${p.award ? ` (${p.award})` : ''}`, wrap(p.pitch, 76, '  '), `  ${projectUrl(p)}`]),
    heading('Skills'),
    ...skills.flatMap((s) => ['', `${s.label}`, wrap(s.items, 76, '  ')]),
    '',
    '-'.repeat(78),
    '  Same data as JSON Resume:   curl -L veermickey.com/resume.json',
    `  For AI tools (MCP server):  ${MCP_URL}`,
    `  Everything else:            ${abs('/')}`,
    '',
  ].join('\n');
};

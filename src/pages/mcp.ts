import type { APIRoute } from 'astro';
import { profile } from '../data/profile';
import { experience } from '../data/experience';
import { education, skills } from '../data/education';
import { projects } from '../data/projects';
import { hackathonWins } from '../data/hackathons';
import { email, jsonResume, periodToDates, projectDetail, projectSummary, projectUrl, SITE_ORIGIN, textResume } from '../lib/resume-data';

/**
 * "Ask Veer" MCP server: a public, read-only Model Context Protocol endpoint so AI assistants
 * (Claude, ChatGPT, a recruiter's sourcing agent) can look up Veer's resume and projects as data.
 *
 * Transport: Streamable HTTP, stateless. Every POST carries one JSON-RPC message and gets one JSON
 * response, so it runs as a plain serverless function with no session store. There is no LLM
 * behind it: tools only return text from src/data, so it costs nothing per call and a prompt
 * sent here can't make it do anything but read.
 */
export const prerender = false;

const SUPPORTED_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26'];
const SERVER_INFO = { name: 'veer-shah', title: 'Ask Veer Shah', version: '1.0.0', websiteUrl: SITE_ORIGIN };
const INSTRUCTIONS = `Public facts about ${profile.name} (${profile.shortName}), a software engineer in Dallas, Texas. ${profile.seeking} Use get_profile first for a summary; get_resume for the full resume; list_projects, get_project and search for his work. Everything here is published on ${SITE_ORIGIN}. To contact him, email ${email}.`;
const MAX_BODY = 32 * 1024;
const MAX_QUERY = 200;

type Json = Record<string, unknown>;
const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

const tools = [
  {
    name: 'get_profile',
    title: 'Profile',
    description: `Who ${profile.shortName} is: headline, the roles he is looking for, location, education, links and how to contact him.`,
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: readOnly,
  },
  {
    name: 'get_resume',
    title: 'Resume',
    description: 'The full resume: experience, education, hackathon awards, skills and projects. format "json" returns JSON Resume; "text" returns plain text.',
    inputSchema: { type: 'object', properties: { format: { type: 'string', enum: ['json', 'text'], default: 'json' } }, additionalProperties: false },
    annotations: readOnly,
  },
  {
    name: 'list_projects',
    title: 'List projects',
    description: 'Every project with a one-line summary, award, stack and links. Optionally keep only award winners or projects using a technology.',
    inputSchema: {
      type: 'object',
      properties: {
        awardsOnly: { type: 'boolean', description: 'Only hackathon prize winners.' },
        technology: { type: 'string', maxLength: 60, description: 'Keep projects whose stack mentions this, e.g. "Rust" or "Solana".' },
      },
      additionalProperties: false,
    },
    annotations: readOnly,
  },
  {
    name: 'get_project',
    title: 'Project details',
    description: 'The full write-up of one project: the problem, what was built, results, role, stack and links.',
    inputSchema: { type: 'object', properties: { slug: { type: 'string', maxLength: 60, description: 'From list_projects, e.g. "lumvar".' } }, required: ['slug'], additionalProperties: false },
    annotations: readOnly,
  },
  {
    name: 'get_experience',
    title: 'Work experience',
    description: 'Jobs and leadership roles with dates, locations and highlights.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: readOnly,
  },
  {
    name: 'get_hackathon_wins',
    title: 'Hackathon wins',
    description: 'Every hackathon prize, with the event, year and project.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: readOnly,
  },
  {
    name: 'search',
    title: 'Search',
    description: 'Keyword search across projects, experience, skills and hackathon wins, e.g. "distributed systems", "AWS", "compilers".',
    inputSchema: { type: 'object', properties: { query: { type: 'string', minLength: 1, maxLength: MAX_QUERY } }, required: ['query'], additionalProperties: false },
    annotations: readOnly,
  },
];

const profileData = () => ({
  name: profile.name,
  alsoKnownAs: profile.alternateNames,
  headline: profile.tagline,
  lookingFor: profile.seeking,
  summary: profile.bio.replace(/\s+/g, ' '),
  location: 'Dallas, Texas, USA',
  education: education.map((e) => `${e.degree}, ${e.school} (${e.period})`),
  hackathonWins: hackathonWins.length,
  contact: { email },
  links: { site: `${SITE_ORIGIN}/`, resumePdf: `${SITE_ORIGIN}/resume.pdf`, github: 'https://github.com/veermshah', linkedin: 'https://www.linkedin.com/in/veermickeyshah/', devpost: 'https://devpost.com/veermickey' },
});

const experienceData = () =>
  experience.map((e) => ({ organization: e.company, role: e.role, period: e.period, ...periodToDates(e.period), location: e.location, highlights: e.highlights }));

const winsData = () =>
  hackathonWins.map((w) => {
    const p = projects.find((x) => x.slug === w.slug);
    return { event: w.event, year: w.year, ...(w.place ? { place: w.place } : {}), prizes: w.prizes, project: p?.title ?? w.slug, url: p ? projectUrl(p) : undefined };
  });

const search = (query: string) => {
  const terms = query.toLowerCase().split(/\W+/).filter((t) => t.length > 1);
  // Whole-word prefix matches, so "rust" finds Rust but not "trust".
  const patterns = terms.map((t) => new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i'));
  const score = (text: string) => patterns.reduce((n, re) => n + (re.test(text) ? 1 : 0), 0);
  const hits = [
    ...projects.map((p) => ({ kind: 'project', title: p.title, url: projectUrl(p), summary: projectSummary(p).summary, score: score([p.title, p.pitch, p.stack.join(' '), p.problem, ...p.built, ...p.results, p.award ?? ''].join(' ')) })),
    ...experience.map((e) => ({ kind: 'experience', title: `${e.role}, ${e.company}`, url: `${SITE_ORIGIN}/#experience`, summary: e.highlights[0], score: score([e.company, e.role, ...e.highlights].join(' ')) })),
    ...skills.map((s) => ({ kind: 'skills', title: s.label, url: `${SITE_ORIGIN}/#experience`, summary: s.items, score: score(s.items) })),
    ...winsData().map((w) => ({ kind: 'hackathon win', title: `${w.prizes.join('; ')}, ${w.event}`, url: w.url, summary: w.project, score: score([w.event, w.project, ...w.prizes].join(' ')) })),
  ];
  return hits.filter((h) => h.score > 0).sort((a, b) => b.score - a.score).slice(0, 10).map(({ score: _s, ...h }) => h);
};

class ToolError extends Error {}

const callTool = (name: string, args: Json) => {
  switch (name) {
    case 'get_profile':
      return profileData();
    case 'get_resume':
      return args.format === 'text' ? textResume() : jsonResume();
    case 'list_projects': {
      const tech = typeof args.technology === 'string' ? args.technology.toLowerCase().slice(0, 60) : '';
      return projects
        .filter((p) => !args.awardsOnly || p.award)
        .filter((p) => !tech || p.stack.some((s) => s.toLowerCase().includes(tech)))
        .map(projectSummary);
    }
    case 'get_project': {
      const p = projects.find((x) => x.slug === String(args.slug ?? '').toLowerCase().trim());
      if (!p) throw new ToolError(`No project with that slug. Call list_projects for the slugs.`);
      return projectDetail(p);
    }
    case 'get_experience':
      return experienceData();
    case 'get_hackathon_wins':
      return winsData();
    case 'search': {
      const q = String(args.query ?? '').slice(0, MAX_QUERY);
      if (!q.trim()) throw new ToolError('query is empty.');
      const results = search(q);
      return results.length ? results : { results: [], note: `Nothing matched. Try list_projects or get_resume, or see ${SITE_ORIGIN}/.` };
    }
    default:
      return undefined;
  }
};

const ok = (id: unknown, result: unknown) => ({ jsonrpc: '2.0', id, result });
const fail = (id: unknown, code: number, message: string) => ({ jsonrpc: '2.0', id: id ?? null, error: { code, message } });

const handle = (msg: Json) => {
  const { id, method } = msg;
  const params = (msg.params ?? {}) as Json;
  switch (method) {
    case 'initialize': {
      const asked = String(params.protocolVersion ?? '');
      return ok(id, {
        protocolVersion: SUPPORTED_VERSIONS.includes(asked) ? asked : SUPPORTED_VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: SERVER_INFO,
        instructions: INSTRUCTIONS,
      });
    }
    case 'ping':
      return ok(id, {});
    case 'tools/list':
      return ok(id, { tools });
    case 'tools/call': {
      const name = String(params.name ?? '');
      const args = (params.arguments && typeof params.arguments === 'object' ? params.arguments : {}) as Json;
      if (!tools.some((t) => t.name === name)) return fail(id, -32602, `Unknown tool: ${name.slice(0, 60)}`);
      try {
        const data = callTool(name, args);
        const text = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
        return ok(id, {
          content: [{ type: 'text', text }],
          ...(data && typeof data === 'object' && !Array.isArray(data) ? { structuredContent: data } : {}),
          isError: false,
        });
      } catch (e) {
        if (e instanceof ToolError) return ok(id, { content: [{ type: 'text', text: e.message }], isError: true });
        throw e;
      }
    }
    default:
      return fail(id, -32601, `Method not found: ${String(method).slice(0, 60)}`);
  }
};

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id, Authorization',
  'Access-Control-Expose-Headers': 'Mcp-Protocol-Version',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', ...CORS } });

export const OPTIONS: APIRoute = () => new Response(null, { status: 204, headers: CORS });

/** A browser or a GET-based check gets a short explanation instead of an SSE stream (this server has none). */
export const GET: APIRoute = ({ request }) => {
  if ((request.headers.get('accept') ?? '').includes('text/event-stream')) {
    return new Response(null, { status: 405, headers: { Allow: 'POST, OPTIONS', ...CORS } });
  }
  return new Response(
    `This is ${profile.shortName}'s MCP server (Model Context Protocol, Streamable HTTP).\nAdd ${SITE_ORIGIN}/mcp as a custom connector in Claude or ChatGPT, then ask about his experience and projects.\nTools: ${tools.map((t) => t.name).join(', ')}.\n`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': 'noindex', ...CORS } },
  );
};

export const POST: APIRoute = async ({ request }) => {
  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > MAX_BODY) return json(fail(null, -32600, 'Request too large.'), 413);
  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return json(fail(null, -32700, 'Could not read the request body.'), 400);
  }
  if (raw.length > MAX_BODY) return json(fail(null, -32600, 'Request too large.'), 413);
  let msg: unknown;
  try {
    msg = JSON.parse(raw);
  } catch {
    return json(fail(null, -32700, 'Parse error.'), 400);
  }
  if (Array.isArray(msg)) return json(fail(null, -32600, 'Batch requests are not supported.'), 400);
  if (!msg || typeof msg !== 'object' || (msg as Json).jsonrpc !== '2.0') return json(fail(null, -32600, 'Invalid JSON-RPC message.'), 400);
  const m = msg as Json;
  // Notifications and responses from the client need no reply.
  if (!('method' in m) || !('id' in m)) return new Response(null, { status: 202, headers: CORS });
  try {
    return json(handle(m));
  } catch {
    return json(fail(m.id, -32603, 'Internal error.'), 500);
  }
};

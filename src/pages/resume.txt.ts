import type { APIRoute } from 'astro';
import { textResume } from '../lib/resume-data';

export const prerender = true;

/** Plain-text resume. Served at / to curl, wget, HTTPie and xh (see integrations/agent-routes.mjs). */
export const GET: APIRoute = () =>
  new Response(textResume(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

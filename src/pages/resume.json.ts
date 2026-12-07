import type { APIRoute } from 'astro';
import { jsonResume } from '../lib/resume-data';

export const prerender = true;

/** JSON Resume. Also served at / to requests that ask for JSON (see integrations/agent-routes.mjs). */
export const GET: APIRoute = () =>
  new Response(`${JSON.stringify(jsonResume(), null, 2)}\n`, {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });

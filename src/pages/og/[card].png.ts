import type { APIRoute, GetStaticPaths } from 'astro';
import { ogCards, renderOgCard, type OgCard } from '../../lib/og-card';

export const prerender = true;

export const getStaticPaths: GetStaticPaths = () => Object.keys(ogCards).map((card) => ({ params: { card } }));

export const GET: APIRoute = async ({ params }) =>
  new Response(new Blob([new Uint8Array(await renderOgCard(params.card as OgCard))]), { headers: { 'Content-Type': 'image/png' } });

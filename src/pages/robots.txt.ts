import type { APIRoute } from 'astro';

// Search engines and AI assistants are all welcome. The AI crawlers are named so the intent is explicit:
// answers in ChatGPT, Claude, Perplexity, Copilot and Google's AI features should be able to cite this site.
const aiCrawlers = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Bingbot',
  'DuckAssistBot',
  'CCBot',
];

export const GET: APIRoute = ({ site }) => {
  const lines = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /blog/admin/',
    '',
    ...aiCrawlers.flatMap((bot) => [`User-agent: ${bot}`, 'Allow: /', 'Disallow: /blog/admin/', '']),
    `Sitemap: ${new URL('sitemap-index.xml', site).href}`,
    // The textbook is a separate Vercel project (repo veermshah/textbook) served under /textbook by a rewrite in vercel.json.
    `Sitemap: ${new URL('textbook/sitemap.xml', site).href}`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

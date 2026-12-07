// Content negotiation for the home page, done in Vercel's routing table so it costs no function call:
//   curl / wget / HTTPie / xh           -> /resume.txt   (try: curl -L veermickey.com)
//   Accept: application/json (only)     -> /resume.json
// Browsers and search engines never match, so they get the same HTML as before (no cloaking).
// Like blog-host.mjs, this edits .vercel/output/config.json after the adapter writes it, because
// vercel.json rewrites run after the filesystem lookup and so can't change what "/" serves.
import { readFile, writeFile } from 'node:fs/promises';

export default function agentRoutes({ blogHost }) {
  let root;
  return {
    name: 'agent-routes',
    hooks: {
      'astro:config:done': ({ config }) => {
        root = config.root;
      },
      'astro:build:done': async ({ logger }) => {
        const file = new URL('./.vercel/output/config.json', root);
        const config = JSON.parse(await readFile(file, 'utf8'));
        const notBlog = blogHost ? [{ type: 'host', value: blogHost }] : [];
        config.routes.unshift(
          {
            src: '^/?$',
            has: [{ type: 'header', key: 'user-agent', value: '^(curl|[Ww]get|HTTPie|httpie|xh)/.*' }],
            missing: notBlog,
            dest: '/resume.txt',
            headers: { 'Content-Type': 'text/plain; charset=utf-8', Vary: 'User-Agent, Accept' },
          },
          {
            src: '^/?$',
            has: [{ type: 'header', key: 'accept', value: '^application/json(\\s*;.*)?$' }],
            missing: notBlog,
            dest: '/resume.json',
            headers: { 'Content-Type': 'application/json; charset=utf-8', Vary: 'User-Agent, Accept' },
          },
        );
        await writeFile(file, JSON.stringify(config, null, 2));
        logger.info('curl and JSON routes for / added');
      },
    },
  };
}

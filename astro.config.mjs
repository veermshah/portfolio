import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';
import blogHost from './integrations/blog-host.mjs';
import agentRoutes from './integrations/agent-routes.mjs';

// Canonical origin used for the sitemap, canonical links and the OG image URL.
// Vercel redirects the apex veermickey.com to www, so www is canonical.
export const SITE = process.env.SITE_URL ?? 'https://www.veermickey.com';
export const BLOG_HOST = process.env.BLOG_HOST ?? 'blog.veermickey.com';

export default defineConfig({
  site: SITE,
  trailingSlash: 'ignore',
  // Inline the CSS so first paint needs no extra request (the render-blocking stylesheets cost ~400 ms on PageSpeed's mobile run).
  build: { format: 'directory', inlineStylesheets: 'always' },
  adapter: vercel({ isr: { expiration: 60 } }),
  integrations: [sitemap({ filter: (page) => !new URL(page).pathname.startsWith('/blog') }), blogHost({ host: BLOG_HOST, mainHosts: ['veermickey.com', 'www.veermickey.com'], aliasHosts: ['portfolio-wheat-xi-reyo27zre0.vercel.app'], canonicalOrigin: SITE.replace(/\/$/, '') }), agentRoutes({ blogHost: BLOG_HOST })],
  image: {
    responsiveStyles: false,
  },
});

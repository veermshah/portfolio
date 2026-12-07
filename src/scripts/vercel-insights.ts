// Vercel Web Analytics and Speed Insights. They follow the same rules as the first-party tracker:
// production hosts only, never the blog admin, and never for opted-out or automated browsers, so
// agent, Lighthouse and crawler visits don't count (see AGENTS.md).

import { inject } from '@vercel/analytics';
import { injectSpeedInsights } from '@vercel/speed-insights';
import { optedOut } from './notrack';

const HOSTS = ['www.veermickey.com', 'veermickey.com', 'blog.veermickey.com'];

if (HOSTS.includes(location.hostname) && window === window.top && !location.pathname.includes('/admin') && !optedOut()) {
  inject({ mode: 'production' });
  injectSpeedInsights();
}

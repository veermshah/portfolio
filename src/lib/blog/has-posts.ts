import { supabase, supabaseConfigured } from './supabase';

// Links to the blog stay hidden until it has a published post, so nobody lands on an empty page.
// Static pages decide at build time, so the links appear with the first deploy after the first post.
// On a query error the links stay, since the blog may well have posts.
let cached: { at: number; value: Promise<boolean> } | undefined;
const TTL_MS = 10 * 60 * 1000;

export function blogHasPosts(): Promise<boolean> {
  if (!cached || Date.now() - cached.at > TTL_MS) {
    cached = {
      at: Date.now(),
      value: (async () => {
        if (!supabaseConfigured) return false;
        try {
          const { count, error } = await supabase().from('posts').select('*', { count: 'exact', head: true }).eq('status', 'published');
          if (error) return true;
          return (count ?? 0) > 0;
        } catch {
          return true;
        }
      })(),
    };
  }
  return cached.value;
}

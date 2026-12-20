// Copies finished book notes from Notion into the blog as drafts, tagged "books".
//
//   NOTION_TOKEN=... SUPABASE_SERVICE_ROLE_KEY=... npm run sync:books            # create new drafts
//   ... npm run sync:books -- --dry-run                                           # print, change nothing
//   ... npm run sync:books -- --update                                            # also refresh drafts made earlier
//
// A page is copied when its Status is "Finished" and "Published on blog" is ticked. Only the
// Summary, Takeaways and Connections sections go to the blog; rough notes and recall questions
// stay in Notion. Posts are created as drafts: review and publish them in /admin. A post that is
// already published is never overwritten.
import { createClient } from '@supabase/supabase-js';
import { pageToPost } from './lib/notion-markdown.mjs';

const NOTION_VERSION = '2025-09-03';
// The "Book Notes" data source under "Books to Read by 2035" in Notion.
const DATA_SOURCE = process.env.NOTION_BOOK_NOTES_DATA_SOURCE ?? '43cd5821-72cb-81d0-b32f-000bb79bb7b7';

const args = new Set(process.argv.slice(2));
const dryRun = args.has('--dry-run');
const update = args.has('--update');

const need = (name, ...alts) => {
  for (const n of [name, ...alts]) if (process.env[n]) return process.env[n];
  console.error(`Missing ${[name, ...alts].join(' or ')}.`);
  process.exit(1);
};
const notionToken = need('NOTION_TOKEN');

async function notion(path, init = {}) {
  const res = await fetch(`https://api.notion.com/v1/${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${notionToken}`, 'Notion-Version': NOTION_VERSION, 'Content-Type': 'application/json' },
  });
  if (!res.ok) throw new Error(`Notion ${path}: ${res.status} ${await res.text()}`);
  return res.json();
}

async function finishedPages() {
  const pages = [];
  let cursor;
  do {
    const body = {
      filter: { and: [
        { property: 'Status', status: { equals: 'Finished' } },
        { property: 'Published on blog', checkbox: { equals: true } },
      ] },
      ...(cursor ? { start_cursor: cursor } : {}),
    };
    const data = await notion(`data_sources/${DATA_SOURCE}/query`, { method: 'POST', body: JSON.stringify(body) });
    pages.push(...data.results);
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);
  return pages;
}

async function blocksOf(id) {
  const blocks = [];
  let cursor;
  do {
    const data = await notion(`blocks/${id}/children?page_size=100${cursor ? `&start_cursor=${cursor}` : ''}`);
    blocks.push(...data.results);
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);
  for (const b of blocks) if (b.has_children && b.type !== 'child_page') b.children = await blocksOf(b.id);
  return blocks;
}

const pages = await finishedPages();
console.log(`${pages.length} finished book${pages.length === 1 ? '' : 's'} marked for the blog.`);
const posts = [];
for (const page of pages) posts.push(pageToPost(page, await blocksOf(page.id)));

if (dryRun) {
  for (const p of posts) console.log(`\n=== ${p.title} (/${p.slug}) ===\n${p.content}`);
  process.exit(0);
}

const db = createClient(
  need('SUPABASE_URL', 'PUBLIC_SUPABASE_URL'),
  need('SUPABASE_SERVICE_ROLE_KEY'),
  { auth: { persistSession: false } },
);

for (const { notionPageId, ...post } of posts) {
  if (!post.slug) { console.warn(`Skipped a page with no title (${notionPageId}).`); continue; }
  const { data: existing, error } = await db.from('posts').select('id,status').eq('slug', post.slug).maybeSingle();
  if (error) throw error;
  if (!existing) {
    const { error: e } = await db.from('posts').insert(post);
    if (e) throw e;
    console.log(`Created draft: ${post.title} (/${post.slug})`);
  } else if (existing.status === 'published') {
    console.log(`Already published, left alone: ${post.title}`);
  } else if (update) {
    const { error: e } = await db.from('posts').update(post).eq('id', existing.id);
    if (e) throw e;
    console.log(`Refreshed draft: ${post.title}`);
  } else {
    console.log(`Draft exists, skipped (use --update to refresh): ${post.title}`);
  }
}

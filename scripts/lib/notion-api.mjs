// Minimal Notion REST client for the book scripts (read only).
const NOTION_VERSION = '2025-09-03';
// The "Book Notes" data source under "Books to Read by 2035" in Notion.
export const BOOK_NOTES = process.env.NOTION_BOOK_NOTES_DATA_SOURCE ?? '43cd5821-72cb-81d0-b32f-000bb79bb7b7';

export function notionClient(token) {
  async function call(path, init = {}) {
    const res = await fetch(`https://api.notion.com/v1/${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${token}`, 'Notion-Version': NOTION_VERSION, 'Content-Type': 'application/json' },
    });
    if (!res.ok) throw new Error(`Notion ${path}: ${res.status} ${await res.text()}`);
    return res.json();
  }
  async function query(filter) {
    const pages = [];
    let cursor;
    do {
      const body = { ...(filter ? { filter } : {}), ...(cursor ? { start_cursor: cursor } : {}) };
      const data = await call(`data_sources/${BOOK_NOTES}/query`, { method: 'POST', body: JSON.stringify(body) });
      pages.push(...data.results);
      cursor = data.has_more ? data.next_cursor : undefined;
    } while (cursor);
    return pages;
  }
  async function blocks(id) {
    const out = [];
    let cursor;
    do {
      const data = await call(`blocks/${id}/children?page_size=100${cursor ? `&start_cursor=${cursor}` : ''}`);
      out.push(...data.results);
      cursor = data.has_more ? data.next_cursor : undefined;
    } while (cursor);
    for (const b of out) if (b.has_children && b.type !== 'child_page') b.children = await blocks(b.id);
    return out;
  }
  return { query, blocks };
}

export function need(name, ...alts) {
  for (const n of [name, ...alts]) if (process.env[n]) return process.env[n];
  console.error(`Missing ${[name, ...alts].join(' or ')}.`);
  process.exit(1);
}

// Fills Recall with cards. Existing cards are never reset, so it is safe to rerun.
//
//   npm run recall:import -- --notion          # "Recall questions" from every Notion book page
//   npm run recall:import -- --apple-books     # highlights from Apple Books (run on the Mac that has them)
//   add --dry-run to print the cards and change nothing
//
// Needs SUPABASE_URL (or PUBLIC_SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY, plus NOTION_TOKEN for --notion.
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { pageMeta, recallQuestions } from './lib/notion-markdown.mjs';
import { need, notionClient } from './lib/notion-api.mjs';

const args = new Set(process.argv.slice(2));
const dryRun = args.has('--dry-run');
if (!args.has('--notion') && !args.has('--apple-books')) {
  console.error('Pass --notion, --apple-books, or both.');
  process.exit(1);
}

const cards = [];

if (args.has('--notion')) {
  const notion = notionClient(need('NOTION_TOKEN'));
  const pages = await notion.query();
  for (const page of pages) {
    const { title, author } = pageMeta(page);
    if (!title) continue;
    for (const q of recallQuestions(await notion.blocks(page.id))) {
      cards.push({ book: title, author, kind: 'question', front: q.front, back: q.back, source: 'notion', source_ref: q.ref });
    }
  }
  console.log(`Notion: ${cards.length} recall question${cards.length === 1 ? '' : 's'} on ${pages.length} book pages.`);
}

if (args.has('--apple-books')) {
  const root = join(homedir(), 'Library/Containers/com.apple.iBooksX/Data/Documents');
  const find = (dir, re) => {
    const name = readdirSync(join(root, dir)).find((f) => re.test(f));
    if (!name) throw new Error(`No ${re} in ${join(root, dir)}. Is this the Mac with your Apple Books library?`);
    return join(root, dir, name);
  };
  const sql = (db, query) => JSON.parse(execFileSync('sqlite3', ['-readonly', '-json', db, query], { encoding: 'utf8' }) || '[]');
  const library = sql(find('BKLibrary', /^BKLibrary.*\.sqlite$/), 'select ZASSETID as id, ZTITLE as title, ZAUTHOR as author from ZBKLIBRARYASSET');
  const books = new Map(library.map((b) => [b.id, b]));
  const highlights = sql(
    find('AEAnnotation', /^AEAnnotation.*\.sqlite$/),
    `select ZANNOTATIONUUID as id, ZANNOTATIONASSETID as asset, ZANNOTATIONSELECTEDTEXT as text, ZANNOTATIONNOTE as note
       from ZAEANNOTATION
      where ZANNOTATIONDELETED = 0 and length(trim(coalesce(ZANNOTATIONSELECTEDTEXT, ''))) > 0`,
  );
  let added = 0;
  for (const h of highlights) {
    const book = books.get(h.asset);
    if (!book?.title) continue;
    cards.push({ book: book.title, author: book.author ?? '', kind: 'highlight', front: h.text.trim(), back: (h.note ?? '').trim(), source: 'apple_books', source_ref: h.id });
    added += 1;
  }
  console.log(`Apple Books: ${added} highlight${added === 1 ? '' : 's'}.`);
}

if (dryRun) {
  for (const c of cards) console.log(`\n[${c.book}] ${c.front}${c.back ? `\n  -> ${c.back}` : ''}`);
  process.exit(0);
}

const db = createClient(need('SUPABASE_URL', 'PUBLIC_SUPABASE_URL'), need('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });
// ignoreDuplicates keeps the review schedule of cards that already exist.
for (let i = 0; i < cards.length; i += 500) {
  const { error } = await db.from('recall_cards').upsert(cards.slice(i, i + 500), { onConflict: 'source,source_ref', ignoreDuplicates: true });
  if (error) throw error;
}
console.log(`Done: ${cards.length} cards checked, new ones added.`);

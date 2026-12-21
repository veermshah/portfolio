// Turns a Notion "Book Notes" page into a blog post. Pure functions, so they can be tested without Notion.

// The parts of a book page that are written for readers. "While reading" (rough notes) and
// "Recall questions" (the quiz) stay private in Notion.
export const PUBLIC_SECTIONS = ['Summary', 'Takeaways', 'Connections'];

// Italic hint lines from the Notion template, dropped if left in place.
const HINTS = [
  'Rough notes, favorite lines',
  '2 to 3 sentences in your own words',
  'Your 3 biggest ideas or moments',
  'Other books, ideas, or parts of your life',
  '3 to 5 questions future you',
  'Goal: finish before',
];

export function slugify(input) {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

const escapeMd = (s) => s.replace(/([*_`\[\]])/g, '\\$1');

export function richText(parts = []) {
  return parts
    .map((p) => {
      const raw = p.plain_text ?? '';
      if (!raw) return '';
      const a = p.annotations ?? {};
      let t = a.code ? `\`${raw}\`` : escapeMd(raw);
      if (a.bold) t = `**${t}**`;
      if (a.italic) t = `*${t}*`;
      if (a.strikethrough) t = `~~${t}~~`;
      const href = p.href ?? p.text?.link?.url;
      if (href) t = `[${t}](${href})`;
      return t;
    })
    .join('');
}

const plain = (parts = []) => parts.map((p) => p.plain_text ?? '').join('').trim();
const isHint = (block) => {
  const parts = block.paragraph?.rich_text ?? [];
  const text = plain(parts);
  return parts.length > 0 && parts.every((p) => p.annotations?.italic) && HINTS.some((h) => text.startsWith(h));
};

/** Blocks (with `children` filled in for nested ones) to Markdown. */
export function blocksToMarkdown(blocks, depth = 0) {
  const pad = '  '.repeat(depth);
  const out = [];
  let n = 0;
  for (const b of blocks) {
    const body = b[b.type] ?? {};
    const text = richText(body.rich_text);
    if (b.type !== 'numbered_list_item') n = 0;
    let line = null;
    switch (b.type) {
      case 'heading_1': line = `## ${text}`; break; // the post title is the only h1
      case 'heading_2': line = `## ${text}`; break;
      case 'heading_3': line = `### ${text}`; break;
      case 'paragraph': line = isHint(b) || !text ? null : `${pad}${text}`; break;
      case 'bulleted_list_item': line = text ? `${pad}- ${text}` : null; break;
      case 'numbered_list_item': n += 1; line = text ? `${pad}${n}. ${text}` : null; break;
      case 'to_do': line = text ? `${pad}- ${text}` : null; break;
      case 'quote': line = text ? `> ${text}` : null; break;
      case 'callout': line = text ? `> ${text}` : null; break;
      case 'divider': line = '---'; break;
      case 'code': line = `\`\`\`${body.language ?? ''}\n${plain(body.rich_text)}\n\`\`\``; break;
      default: line = null; // images, embeds and other types are left for the editor
    }
    if (line !== null) out.push(line);
    if (b.children?.length) {
      const inner = blocksToMarkdown(b.children, depth + 1);
      if (inner) out.push(inner);
    }
  }
  // Lists stay tight; everything else gets a blank line between blocks.
  return out.reduce((acc, line, i) => {
    if (i === 0) return line;
    const prevList = /^\s*(-|\d+\.) /.test(out[i - 1]);
    const thisList = /^\s*(-|\d+\.) /.test(line);
    return acc + (prevList && thisList ? '\n' : '\n\n') + line;
  }, '');
}

/** Keeps only the top-level sections whose heading is in `keep`. */
export function pickSections(blocks, keep = PUBLIC_SECTIONS) {
  const picked = [];
  let on = false;
  for (const b of blocks) {
    if (b.type.startsWith('heading_')) on = keep.includes(plain(b[b.type].rich_text));
    if (on) picked.push(b);
  }
  return picked;
}

const prop = (page, name) => page.properties?.[name];
const propText = (page, name) => {
  const p = prop(page, name);
  if (!p) return '';
  if (p.type === 'title') return plain(p.title);
  if (p.type === 'rich_text') return plain(p.rich_text);
  if (p.type === 'select') return p.select?.name ?? '';
  if (p.type === 'status') return p.status?.name ?? '';
  return '';
};

/** A post row (draft) built from a Notion page and its blocks. */
export function pageToPost(page, blocks) {
  const title = propText(page, 'Name');
  const author = propText(page, 'Author');
  const rating = propText(page, 'Rating');
  const sections = pickSections(blocks);
  const summary = sections.length ? blocksToMarkdown(pickSections(blocks, ['Summary'])).replace(/^## Summary\s*/, '') : '';
  const byline = [author && `*by ${escapeMd(author)}*`, rating && `Rating: ${rating.replace(/^\d - /, '')}`].filter(Boolean).join(' · ');
  const content = [byline, blocksToMarkdown(sections)].filter(Boolean).join('\n\n');
  const firstSentence = summary.replace(/[*_`]/g, '').split(/(?<=[.!?])\s/)[0] ?? '';
  return {
    title,
    slug: slugify(title),
    excerpt: firstSentence.slice(0, 200),
    content,
    tags: ['books'],
    status: 'draft',
    notionPageId: page.id,
  };
}

/** Recall cards from a page's "Recall questions" section: a "Q: ..." item, its "A: ..." line nested under it or right after it. */
export function recallQuestions(blocks) {
  const cards = [];
  const items = pickSections(blocks, ['Recall questions']).filter((b) => !b.type.startsWith('heading_'));
  const text = (b) => plain(b[b.type]?.rich_text);
  for (let i = 0; i < items.length; i++) {
    const q = text(items[i]).match(/^Q:\s*(.+)/is);
    if (!q) continue;
    const nested = (items[i].children ?? []).map(text).find((t) => /^A:/i.test(t));
    const next = items[i + 1] && /^A:/i.test(text(items[i + 1])) ? text(items[i + 1]) : undefined;
    const answer = (nested ?? next ?? '').replace(/^A:\s*/i, '').trim();
    cards.push({ front: q[1].trim(), back: answer, ref: items[i].id });
  }
  return cards;
}

export const pageMeta = (page) => ({ title: propText(page, 'Name'), author: propText(page, 'Author') });

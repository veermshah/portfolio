import { Marked, type Tokens } from 'marked';
import hljs from 'highlight.js/lib/common';

export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export const tagSlug = (tag: string) => encodeURIComponent(tag);

export function readingMinutes(markdown: string): number {
  const words = markdown.replace(/```[\s\S]*?```/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}

export const formatPostDate = (iso: string) =>
  new Intl.DateTimeFormat('en', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(iso));

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const markdown = new Marked({
  gfm: true,
  renderer: {
    code({ text, lang }: Tokens.Code) {
      const language = (lang ?? '').split(/\s/)[0];
      const html = language && hljs.getLanguage(language)
        ? hljs.highlight(text, { language }).value
        : escapeHtml(text);
      const cls = language ? ` class="hljs language-${escapeHtml(language)}"` : ' class="hljs"';
      return `<pre><code${cls}>${html}</code></pre>\n`;
    },
    heading({ tokens, depth, text }: Tokens.Heading) {
      const id = slugify(text);
      return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
    },
    image({ href, title, text }: Tokens.Image) {
      const t = title ? ` title="${escapeHtml(title)}"` : '';
      return `<img src="${escapeHtml(href)}" alt="${escapeHtml(text)}"${t} loading="lazy" decoding="async">`;
    },
  },
});

// A YouTube player loads about 1 MB of script, so posts show the video's thumbnail as a link and
// swap in the player only when it is pressed (see the post page's script).
const YOUTUBE_IFRAME = /<iframe\b[^>]*\bsrc="https:\/\/www\.youtube(?:-nocookie)?\.com\/embed\/([\w-]{6,})[^"]*"[^>]*>\s*<\/iframe>/g;
const youtubeFacade = (iframe: string, id: string) => {
  const title = iframe.match(/\btitle="([^"]*)"/)?.[1] ?? 'Video';
  return `<a class="yt-facade" href="https://www.youtube.com/watch?v=${id}" data-yt="${id}" aria-label="Play: ${title}">`
    + `<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" width="480" height="360" loading="lazy" decoding="async">`
    + `<span class="yt-play" aria-hidden="true"></span></a>`;
};

/** Posts are written only by the admin, so raw HTML in Markdown is allowed through. */
export const renderMarkdown = (source: string) =>
  (markdown.parse(source, { async: false }) as string).replace(YOUTUBE_IFRAME, youtubeFacade);

# portfolio

My portfolio site: a short intro and thirty-three projects, each with its own write-up page.

Static [Astro](https://astro.build) with hand-written CSS. A small client-side script filters projects; no trackers. Deployed on Vercel.

## Run it

Requires Node 22 or newer.

```sh
npm install
npm run dev            # http://localhost:4321
npm run build          # static site in dist/
npm run preview        # serve dist/ locally
npm run check:links    # internal links in dist/ (run after build)
npm run check:external # internal links plus a request to every external link
npm run indexnow       # after a deploy: submit the live sitemap's URLs to IndexNow
```

IndexNow lets Bing and other engines recrawl right after a deploy. The key is `public/<key>.txt` (public by design); `npm run indexnow -- --dry-run` lists the URLs without sending them.

## Edit experience

Experience entries live in `src/data/experience.ts`. Project cards are described under [Edit projects](#edit-projects).

Project filters are defined in `src/data/project-categories.ts`. Projects may belong to several types. Add each new project’s slug there; a missing category fails the build. Filters support shareable `?type=ai-ml` URLs, and all projects remain visible when JavaScript is disabled.

## Edit projects

All project content is in [`src/data/projects.ts`](src/data/projects.ts). The home page lists projects in array order, so reordering is moving an entry. Each entry has:

| field | what it does |
|---|---|
| `slug` | URL of the write-up: `/projects/<slug>/` |
| `title`, `pitch` | name and one line for the home page |
| `award` | optional badge, e.g. `1st Place, HackFin` |
| `year` | optional year the project started; hackathon wins take it from `hackathons.ts` |
| `context` | optional hackathon or course name |
| `role` | `{ kind: 'Solo' }` or `{ kind: 'Team', size, mine }`, where `mine` is what I did |
| `stack` | tags |
| `live`, `code` | links. Leave `live` out if there is no hosted version |
| `codePrivate` | `true` shows "Code (soon)" with no link. Remove it once the repo is public |
| `extra` | more links on the project page (reports, videos, Devpost) |
| `problem`, `built`, `results` | the write-up. Backticks render as inline code. Results use real numbers from the repo only |
| `images` | file names in `src/assets/projects/<slug>/` with alt text and an optional caption. The first image goes above the write-up |

Images are converted to responsive WebP at build time. Drop a PNG, JPG or WebP into the project's folder and list it in `images`.

The picture on a project's card is separate from its screenshots: a 3:2 JPG at `src/assets/thumbs/<slug>.jpg`, described in [`src/data/thumbs.ts`](src/data/thumbs.ts). The home page, `/projects/` and the previous and next links use it. A project without one shows its first screenshot, and a project with neither gets a text cover.

Each project can have a film. The files go in `public/videos/` and `src/assets/films/`, and the caption and length in [`src/data/films.ts`](src/data/films.ts), which lists the exact file names. The film then leads the project page, appears in the blog post about that project (matched by the post's slug), and adds a Film link on the project lists. Only the poster loads with the page. Sound credits are in `public/videos/credits.txt`.

Profile text and the top links (GitHub, LinkedIn, email, resume) are in [`src/data/profile.ts`](src/data/profile.ts). A link without an `href` is hidden.

### TODO

- [x] **Resume.** Served at `public/resume.pdf` and linked in `src/data/profile.ts`. Replace the PDF there to update it.
- [x] Bio line in `src/data/profile.ts` updated November 2026.

## Social card and icons

`public/og.png` (1200×630) is rendered from `scripts/og.html`. `public/favicon.svg` is the icon; `favicon.ico` and `apple-touch-icon.png` are PNG renders of it. To regenerate after a change, open `scripts/og.html` in a browser at 1200×630 and screenshot it, or use any headless browser.

## Deploy

Pushing to `main` deploys to production through Vercel's Git integration. Every pull request gets a preview URL. GitHub Actions (`.github/workflows/ci.yml`) builds the site and runs `npm run check:links` on every push and PR.

Manual deploy, if ever needed:

```sh
npx vercel login       # once
npx vercel --prod
```

The Vercel project is `portfolio`. `vercel.json` sets the build, caching for hashed assets, and the redirects below.

The canonical origin (sitemap, canonical links, OG image URL) is `SITE` in `astro.config.mjs`. It can also be set with the `SITE_URL` environment variable.

## Domain

The site is served at `https://www.veermshah.com`; the apex `veermshah.com` redirects to www (308). The blog is on `blog.veermshah.com` in the same Vercel project. Three older project sites that used to live at `veermshah.com/<repo>/` on GitHub Pages are redirected by `vercel.json` to `https://veermshah.github.io/<repo>/`:

- `/dishbrain-playground/*`
- `/wetware-emulator/*`
- `/jev-calibration-lab/*`

### Profile short links

`vercel.json` also sends short paths to my profiles, with or without a trailing slash: `/github`, `/linkedin`, `/devpost`, `/unsplash`, `/huggingface`, `/npm` and `/pypi`. They are temporary redirects (307), so a profile URL can change without browsers holding on to the old one. If one changes, update it in `vercel.json` and `src/data/profile.ts`. `/blog` already goes to the blog (`integrations/blog-host.mjs`).

## Featured projects

Writing lives on the blog at blog.veermshah.com, which has its own feed at `https://blog.veermshah.com/rss.xml`. The old `/notes` pages and the old `/rss.xml` feed on the main site redirect there (see `vercel.json`). `/llms.txt`, a plain-text summary of the site for language models, is generated from `src/data` at build time.

The `featured` list in `src/pages/index.astro` selects the home-page highlights (currently five). The contact button uses the Email link in `src/data/profile.ts`.

## Home hero

The hero (`src/components/Hero.astro`) shows up to five of my most popular landscape photos from Unsplash full-bleed behind my name, crossfading every 7 seconds, with the dot field (`src/scripts/hero-field.ts`) gathering into the name on top. It uses the same build-time fetch as the photography page; without `UNSPLASH_ACCESS_KEY` it uses the landscape photos in `src/assets/photos/`. Only the first photo loads with the page; the rest load after it, and not at all with Save-Data or on 2G/3G. Dots scatter from the mouse or a finger and spring back. With reduced motion, no JavaScript or no canvas, the hero is the first photo with the plain `<h1>`. The real `<h1>` is always in the HTML.

### Portrait

Drop a square photo at `src/assets/portrait.jpg` (or `.png`, `.webp`) and a small round portrait appears beside the bio; with no file, nothing renders. Its alt text is in `src/components/HeroPortrait.astro`.

## Photography page

`/photography/` lists every photo on [Unsplash @veermickey](https://unsplash.com/@veermickey), most popular first, fetched at build time by `src/lib/unsplash.ts`. Set `UNSPLASH_ACCESS_KEY` (an Unsplash app Access Key) in Vercel (Production and Preview). Without it, or if the API fails, the page falls back to the five photos in `src/assets/photos/`. New Unsplash uploads appear on the next deploy. Unsplash's API rules apply: images load from Unsplash's CDN, and links back carry the `UTM` params.

## Blog sections: Books and Travel

`blog.veermshah.com/books` and `/travel` list published posts tagged `books` and `travel`. They are defined in `SECTIONS` in `src/lib/blog/config.ts`. A section's link (on the blog index) and its sitemap entry appear once it has a published post. Both slugs are reserved; run `supabase/migrations/20261220000000_blog_sections.sql` once so the database enforces it too.

### Book notes from Notion

Book notes are written in the Notion database "Book Notes" (under "Books to Read by 2035"). `npm run sync:books` copies each page whose Status is Finished and whose "Published on blog" box is ticked into the blog as a **draft** tagged `books`. Only the Summary, Takeaways and Connections sections are copied; "While reading" and "Recall questions" stay private. Review and publish drafts in `/admin`. Published posts are never overwritten.

```sh
NOTION_TOKEN=... SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run sync:books -- --dry-run   # preview
NOTION_TOKEN=... SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run sync:books               # create drafts
npm run sync:books -- --update   # also refresh drafts made earlier
npm test                         # converter tests
```

`NOTION_TOKEN` is an internal integration token with read access to the Book Notes database (share the database with the integration in Notion). Keep the service role key local; it never goes in Vercel or the repo.

### Recall (private spaced repetition)

`blog.veermshah.com/admin/recall` (admin only) shows up to 10 cards due today: recall questions and Apple Books highlights. Reveal the answer, then grade Again, Hard, Good or Easy; each button shows when the card will come back (`src/lib/recall/schedule.ts`, a small SM-2 variant). Cards can also be added by hand on that page. Run `supabase/migrations/20261221000000_recall.sql` once to create the tables (admin-only by RLS).

```sh
npm run recall:import -- --notion --dry-run   # "Recall questions" (Q:/A: bullets) from every Notion book page
npm run recall:import -- --notion
npm run recall:import -- --apple-books        # highlights, run on the Mac that has the Apple Books library
```

Imports never reset a card's schedule, so rerun them whenever. Same env vars as `sync:books`.

## Engagement tracking (private)

`src/scripts/track.ts` runs on every public page of veermshah.com and blog.veermshah.com. It sends page views, engaged time, max scroll depth, time each `section[id]` (or `[data-track]` element) is on screen, and clicks with their position into the Supabase table `analytics_events` (`supabase/migrations/20261124000000_analytics.sql`). It sets no tracking cookies (only a `notrack` opt-out cookie), stores no IP or user agent, and skips visitors with Do Not Track or Global Privacy Control, admin pages, iframes, and hosts other than the production ones.

Visitors can only insert. Only the blog admin can read:

- **Dashboard:** https://blog.veermshah.com/admin/analytics (sign in on `/admin` first). Tables for pages, sections, clicks, outbound links, referrers and devices, plus a click heatmap and scroll-reach bar per page and device.
- **Agents / CLI:** `SUPABASE_ACCESS_TOKEN=... npm run analytics -- 7` prints the same report for the last 7 days; `npm run analytics -- --sql "select ..."` runs any query. The views `analytics_daily`, `analytics_sections` and `analytics_clicks` hold common rollups.
- **Exclude your own visits:** open any page once with `?notrack=1` on each device (`?notrack=0` undoes it).

## Agent sessions (Entire)

[Entire](https://entire.io) records Claude Code, Codex and Cursor sessions as checkpoints linked to commits. Install the CLI (`curl -fsSL https://entire.com/install.sh | bash`) and run `entire enable` once per clone; the hooks in `.claude/`, `.codex/`, `.cursor/` and `.entire/settings.json` are committed.

Checkpoints hold full agent transcripts, so they belong only in the private repo `veermshah/portfolio-checkpoints`. Automatic upload is off in the committed settings, because Entire falls back to `origin` (this public repo) when origin's owner isn't `veermshah`. To turn it on for a clone:

1. Run `entire status` and confirm it says checkpoints sync to `veermshah/portfolio-checkpoints`. If origin is a fork or proxy, first run `git remote add checkpoints <url of portfolio-checkpoints>` and `entire enable --local --checkpoint-push-remote checkpoints`.
2. Add `"push_sessions": true` under `strategy_options` in `.entire/settings.local.json` (gitignored).

With uploads off, checkpoints stay on that machine. Read past sessions with `entire search` or `entire checkpoint explain`.

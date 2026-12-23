# Design

The site is a photographer's contact sheet: Veer's projects and photos are full-colour frames laid edge to edge, with his picks shown larger. The direction contract is in `.impeccable/direction.md`.

## Colour
A neutral black and white interface with no accent colour. Photographs and project images stay in full colour.
- Light: `--bg #ffffff`, `--ink #0a0a0a`, `--muted #525252`, `--rule #e5e5e5`, `--accent-soft #f2f2f2`
- Dark: `--bg #0a0a0a`, `--ink #f5f5f5`, `--muted #a3a3a3`, `--rule #262626`, `--accent-soft #1a1a1a`
- `--accent` is the ink colour. No image is desaturated, the home hero photos included (colour in both themes, white text on a dark wash).

## Type
One face, Bricolage Grotesque. Display 800 weight, tracking no tighter than -0.04em, at most 6rem (`--step-display`). No monospace outside code.

## Shapes and parts
- Square corners (`--radius: 2px`). Buttons are flat rectangles with a 1px ink border that invert on hover.
- Selected work is marked by size alone. Hover and focus underline a frame's title; the pager outlines the current project in ink.
- Home hero: Veer's own photos full bleed, crossfading, with the name huge at the bottom left, a one-line tagline, Email me and Resume buttons and a credit that names the place in the photo ("Photo by me, Marina Bay").
- The portrait sits in the About block under the hero: head and shoulders at 4:5, beside a big sentence and a Now / Before / Also / Based in list; stacked on phones.
- Header: the name in small tracked capitals (the short name on phones). The phone menu lists the links from the top in the hero's 800 weight, with the dark mode switch and an even grid of contact links at the bottom, and fades in and out. Clear over the home hero at the top of the page, solid as soon as you scroll. From 60rem every link sits in the bar (About, Projects, Hackathons, Experience, Photos, Blog when it has posts, Resume), the same list as the phone menu, and they draw an underline on hover and on the current page. Below 60rem every link lives in a full-screen menu (a modal dialog). The dark mode switch is in the menu and the footer.
- Frames sit edge to edge with 3px gutters on film black.
- Every project card carries a picture made for that project (`src/assets/thumbs/`), each in its own style: one bold subject that still reads at 180px, no project name, nothing important near the edges. Screenshots stay on the project page.
- A project's film leads its page as a full-width 16:9 poster with a flat "Play film" button and the length, bottom left. Pressing it swaps in the browser's own player, with sound. Nothing plays by itself. Each film has its own look; the frame around it stays neutral.

## Motion
One authored moment: the hero photos crossfading behind the name. Parallax is CSS scroll-driven animation on transform only (background photos, portrait, Selected work images), with no JavaScript. No generic scroll reveals. Reduced motion turns off the crossfade and the parallax.

## Bans kept
No eyebrow or kicker labels, no section numbers, no pills or status dots, no glass, no gradient text, no hard offset shadows, no emoji or glyph icons.

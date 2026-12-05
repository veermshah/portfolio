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
- Home hero: Veer's own photos full bleed, crossfading, with the name huge at the bottom left, a one-line tagline, an Email me button and a credit that names the place in the photo ("Photo by me, Marina Bay").
- The portrait sits in the About block under the hero: head and shoulders at 4:5, beside a big sentence and a Now / Before / Also / Based in list; stacked on phones.
- Header: the name in small tracked capitals (the short name on phones). The phone menu lists the links from the top in the hero's 800 weight, with the dark mode switch and an even grid of contact links at the bottom, and fades in and out. Clear over the home hero at the top of the page, solid as soon as you scroll. From 60rem every link sits in the bar (About, Projects, Hackathons, Experience, Photos, Blog when it has posts, Resume), the same list as the phone menu, and they draw an underline on hover and on the current page. Below 60rem every link lives in a full-screen menu (a modal dialog). The dark mode switch is in the menu and the footer.
- Frames sit edge to edge with 3px gutters on film black.

## Motion
Two authored moments. The hero photos crossfading behind the name, and the contour-line goo that rises from the bottom of the home page’s closing "Let’s talk" block: drawn in the block’s ink with no fill, low under the text and tall where the block is empty. It breathes, leans towards the pointer and darkens near it. A line drawn on the block (mouse, pen or a sideways finger) becomes goo that sags into the rest and merges away. It hints at this once, by drawing a line itself when the block first comes into view; there is no label. Parallax is CSS scroll-driven animation on transform only (background photos, portrait, Selected work images), with no JavaScript. No generic scroll reveals. Reduced motion turns off the crossfade and the parallax, and leaves the pool still.

## Bans kept
No eyebrow or kicker labels, no section numbers, no pills or status dots, no glass, no gradient text, no hard offset shadows, no emoji or glyph icons.

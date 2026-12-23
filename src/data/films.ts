/**
 * One film per project. To add or replace one:
 *   public/videos/<slug>.mp4   the film, 1920x1080
 *   public/videos/<slug>.vtt   captions, when someone speaks
 *   public/videos/<slug>.jpg   the poster at 1280x720, for the blog and structured data
 *   src/assets/films/<slug>.jpg   the poster at 1920x1080, for the project page
 * and an entry here. The film loads only when someone presses play.
 */
import { personRef } from '../lib/seo';

interface Film {
  /** What the film shows, printed under it. */
  caption: string;
  /** The film described for people who can't see it; the poster's alt text. */
  alt: string;
  seconds: number;
  /** When it went up, with a time zone, as search engines ask for in VideoObject. */
  uploaded: string;
  /** Someone speaks, so there is a captions file. */
  spoken?: true;
}

const films: Record<string, Film> = {
  riff: {
    caption: 'You play a few chords, Claude writes a band around them, and Riff puts your part back if a reply changes it.',
    alt: 'Print-style animation: a yellow finger plays chords, the notes wind onto a cassette reel, a pink and blue band prints around them, and the Riff app keeps the yellow part unchanged when the band turns darker.',
    seconds: 38,
    uploaded: '2026-12-23T17:48:19Z',
  },
  chainfund: {
    caption: 'One crowdfunding campaign ends two ways at once: the creator is paid, or every coin flies back to the backer who sent it.',
    alt: 'Split screen in cobalt and orange. Backers drop coins into two tanks. On the left the goal is met and the tank opens to the creator. On the right it is missed and each coin returns to its backer. The contract\'s code and 13 passing tests follow.',
    seconds: 45,
    uploaded: '2026-12-23T17:48:20Z',
  },
};

/** The film of a project with the paths and length the player needs, or undefined. */
export const filmFor = (slug: string) => {
  const film = films[slug];
  return film && {
    ...film,
    src: `/videos/${slug}.mp4`,
    poster: `/videos/${slug}.jpg`,
    captions: film.spoken && `/videos/${slug}.vtt`,
    length: `${Math.floor(film.seconds / 60)}:${String(film.seconds % 60).padStart(2, '0')}`,
  };
};

export type ProjectFilm = NonNullable<ReturnType<typeof filmFor>>;

/** The film as schema.org VideoObject, for a page's structured data. */
export const videoObject = (film: ProjectFilm, title: string, description: string, site: URL) => ({
  '@type': 'VideoObject',
  name: `${title}: ${film.caption}`,
  description,
  thumbnailUrl: new URL(film.poster, site).href,
  contentUrl: new URL(film.src, site).href,
  uploadDate: film.uploaded,
  duration: `PT${film.seconds}S`,
  creator: personRef(site),
});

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
  cambrian: {
    caption: 'An engraved plate of Cambrian animals comes alive. Each one is a trading agent, drawn from its genome in a simulated run.',
    alt: 'Hand-tinted engravings of Cambrian animals swim, divide and are struck out as a tide rises and falls. A family tree fills the margin, the project\'s site replays the same run, and a brass balance with eight weights settles level.',
    seconds: 45,
    uploaded: '2026-12-23T19:49:37Z',
  },
  destina: {
    caption: 'Tina, a small robot in a black hat, hosts a paper game show; then the board flips to show the parts Veer built.',
    alt: 'Paper cut-out game show. A robot in a witch hat bans phones, players scan its face, tap a star chip and earn a badge. A gloved hand tries to cheat, the board flips, and a relay, badge firmware and Solana program refuse it.',
    seconds: 45,
    uploaded: '2026-12-23T19:49:36Z',
  },
  goldennotch: {
    caption: 'A Mac\'s notch runs a whole desert: it plays the music, parks files, pastes, dims the sun and answers a coding agent at night.',
    alt: 'A Mac screen shows wide dunes under a black notch. Pointing at the notch opens panels that play music, hold files, paste clips, dim the sun and answer a coding agent. At the end the sun slides behind the notch and rims it in gold.',
    seconds: 45,
    uploaded: '2026-12-24T13:14:00Z',
  },
  'hack-stash': {
    caption: 'A getaway game you steer with your bare hands, and a real vault on the table that you have to crack.',
    alt: 'Inked comic hands grip an invisible wheel, a red car turns through a 3D San Antonio, a map shows three vaults, a box wrapped in printed hundred-dollar bills is cracked with a joystick and a word, then the police close in and the hands go up.',
    seconds: 45,
    uploaded: '2026-12-23T19:49:35Z',
    spoken: true,
  },
  chainfund: {
    caption: 'One crowdfunding campaign ends two ways at once: the creator is paid, or every coin flies back to the backer who sent it.',
    alt: 'Split screen in cobalt and orange. Backers drop coins into two tanks. On the left the goal is met and the tank opens to the creator. On the right it is missed and each coin returns to its backer. The contract\'s code and 13 passing tests follow.',
    seconds: 45,
    uploaded: '2026-12-23T17:48:20Z',
  },
  'jev-support-desk': {
    caption: 'A 1950s-style cartoon mail room sorts 36 test support tickets and hands the seven it isn\'t sure about to a person.',
    alt: 'Cartoon in teal, mustard and orange: a sorting machine with a dial for a face reads letters, sends 29 sure ones up a tube and slides 7 unsure ones to a person at a lamp-lit desk. Then a doctor machine shows a real terminal checking a bad request.',
    seconds: 45,
    uploaded: '2026-12-23T19:49:36Z',
    spoken: true,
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

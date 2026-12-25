/**
 * The picture on each project's card: the home page, /projects/ and the strip at the foot of a project page.
 * To add or replace one, put a 3:2 JPG of about 1440x960 at src/assets/thumbs/<slug>.jpg and describe it here.
 * Cards zoom in a little and are as small as 180px wide, so use one bold subject and keep it off the edges.
 * A project without a picture here shows its first screenshot instead.
 */
import type { ImageMetadata } from 'astro';
import type { Project } from './projects';

/** What each picture shows, for people who can't see it. */
const alts: Record<string, string> = {
  proofsnap: 'A pencilled proof on squared paper: step 1 is ticked, step 2 is circled hard in red with a counterexample beside it, and a red pen lies across the corner.',
  riff: 'A blue risograph-style cassette with patterned pink and yellow reels, labeled as a music studio where Claude writes the band.',
  'speed-heads': 'Flat poster of an eagle\'s head on a red sun: its neck feathers stream back as white speed lines with gold dashes, and one dash is an empty outline.',
  goldennotch: 'A Mac\'s notch playing music hides a desert sun. PDF, KEY and ZIP files stand in the sand and a photo flies up toward the notch.',
  'agent-job-tracker-mcp': 'A split-flap station board reads No, Agent A has this one. Agent A\'s ticket says acquired true, Agent B\'s says acquired false.',
  'fog-map': 'Sunlit peaks above a sea of fog; three red dashed routes leave one tent and climb to three different summits, each marked with a flag.',
  'dynaflow-orchestrator': 'Three glass jars of painted wooden marbles under toy robots: one robot\'s jar holds a small handful, two teams of three have filled theirs far higher.',
  'popup-optimizer': 'A paper pop-up book opened to a white city; five colored circles of streets each have a clinic van, and the towers inside them turn that color.',
  'statebench-harness': 'A 1930s-style cartoon magician with eight arms juggles tin cups, numbers and cards while a small dizzy robot tries to follow.',
  lumvar: 'Red ink spreads through water across printed code and stops at a glass block around the word reply, above error L0400.',
  wander: 'A building drawn in amber dots in the dark: a person walks with a white cane, and each tap lights the floor and the route ahead.',
  cambrian: 'Hand-tinted engraving of a coral-pink Cambrian sea creature, captioned Fig. 1, A trading agent.',
  'kaggle-agent': 'Pixel art of a rainy night lab: a small robot holds out a form to sign, next to a big red lever marked SUBMIT that it has not pulled.',
  'dishbrain-playground': 'Fluorescence-style picture of a dish of simulated green and magenta neurons, with a glowing Pong paddle and ball playing across them.',
  'jev-calibration-lab': 'Swiss-style poster: a black column says 76% sure and a taller red column beside it says 92% right.',
  'wetware-emulator': 'Beige 1970s oscilloscope in daylight: a green trace shows a pulse and a burst of spikes. Masking tape under the tube reads: not real neurons.',
  'organoid-reservoir': 'A glossy peach jelly sphere half sunk in shallow aqua water, with hundreds of small seeds inside, some glowing, and ripples spreading from it.',
  adaptrees: 'An oak card-catalogue drawer: the brass label reads Database_Title_ once, and colored tabs sort the cards behind it by four letters.',
  destina: 'Tina, a small wheeled robot with a witch hat and a winking screen face, in a pink game-show wheel on yellow rays.',
  quantumloans: 'Banknote-style line engraving: a coin marked with the bitcoin sign and the word collateral sits in a teal and violet rosette beside the word LOAN.',
  firelens: 'A pale model city in low evening light, crossed by a band of burned plots; some glow orange, some stay dark.',
  habla: 'A magenta papel picado banner with a cut-out telephone, its curling cord and the greeting ¿Bueno?, casting colored shadows on a plaster wall.',
  'hack-stash': 'Two inked fists hold a steering wheel drawn in dashes in front of yellow window blinds, noir comic style.',
  'hack-odds': 'Sports-broadcast picture: a laptop on the line of a night stadium, circled in yellow, with a score bug reading Submissions over 120, Yes .62, No .50.',
  chainfund: 'Split screen: on orange, coins pile up around a house and the creator gets paid; on blue, coins stack on every backer, paid back.',
  ebby: 'Watercolor on rough paper: a small black sailboat rides over one big soft blue wave with white foam, under a blush pink sky.',
  moneyplant: 'A sunny voxel greenhouse with eleven potted plants: six stand tall, five are sprouts, and one has a bright pink bloom.',
  'jev-support-desk': 'A cartoon gauge with a face and a bowler hat asks How sure? Its needle points at the 0.8 mark.',
  utdlang: 'Text-mode art: a syntax tree node marked ? : splits along a red and yellow crack, with float on one side and bool on the other.',
  midpoint: '1930s-style travel poster: four trains run in from alps, an old city, a coast and a desert, and all meet at one sunlit station.',
  whatdoesdafoxsay: 'Felt storybook picture: a small orange fox tilts its head beside the word explore, cut from cream felt in two parts, ex and plore.',
  'charity-clarity': 'One unbroken blue line draws a hand letting go of a coral dot and, further along the same line, the open hand that receives it.',
  aerovision: 'Wet runway at dusk: a silhouetted marshaller has drawn a huge orange X in the air with two light wands; a small flat black rover waits at a painted line.',
};

const pictures = import.meta.glob<{ default: ImageMetadata }>('../assets/thumbs/*.jpg', { eager: true });
const screenshots = import.meta.glob<{ default: ImageMetadata }>('../assets/projects/*/*.{png,jpg,jpeg,webp}', { eager: true });

for (const path of Object.keys(pictures)) {
  const slug = path.split('/').pop()!.replace('.jpg', '');
  if (!alts[slug]) throw new Error(`Describe ${path.slice(3)} in src/data/thumbs.ts`);
}

/** The card picture of a project and its alt text, or undefined when it has neither a picture nor a screenshot. */
export const thumbFor = (project: Project): { src: ImageMetadata; alt: string } | undefined => {
  const picture = pictures[`../assets/thumbs/${project.slug}.jpg`]?.default;
  if (picture) return { src: picture, alt: alts[project.slug] };
  const first = project.images[0];
  const screenshot = first && screenshots[`../assets/projects/${project.slug}/${first.file}`]?.default;
  return screenshot && { src: screenshot, alt: first.alt };
};

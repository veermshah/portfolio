/**
 * Short silent demo films, one per project: public/videos/<slug>.mp4 with a poster at <slug>.jpg (1600x900).
 * They load only when someone presses play, so a page view costs just the poster.
 */
interface Film {
  /** What the film shows; used as the visible caption and in VideoObject. */
  caption: string;
  seconds: number;
  /** ISO date and time with zone, as Google asks for in VideoObject. */
  uploaded: string;
}

const films: Record<string, Film> = {
  'riff': { caption: 'Describe a vibe and Riff writes a multi-track loop you can play over.', seconds: 26, uploaded: '2026-12-21T21:00:00-05:00' },
  'lumvar': { caption: 'The compiler rejects an email agent that a prompt injection could control.', seconds: 22, uploaded: '2026-12-21T21:00:00-05:00' },
  'habla': { caption: 'Spanish practice by voice, with lessons at your level.', seconds: 22, uploaded: '2026-12-21T21:00:00-05:00' },
  'dishbrain-playground': { caption: 'A simulated culture of 1,000 neurons plays Pong in the browser.', seconds: 23, uploaded: '2026-12-21T21:00:00-05:00' },
  'wetware-emulator': { caption: 'Stimulating a simulated neuron culture and watching it fire back.', seconds: 25, uploaded: '2026-12-21T21:00:00-05:00' },
  'organoid-reservoir': { caption: 'A simulated organoid tells nine speakers apart from their vowels.', seconds: 23, uploaded: '2026-12-21T21:00:00-05:00' },
  'jev-calibration-lab': { caption: 'The calibration leaderboard, with one real baseline and simulated model results.', seconds: 21, uploaded: '2026-12-21T21:00:00-05:00' },
  'statebench-harness': { caption: 'Where a small language model loses track of a chain of assignments.', seconds: 20, uploaded: '2026-12-21T21:00:00-05:00' },
  'fog-map': { caption: 'Three readings of one spec, and the decisions it leaves open.', seconds: 20, uploaded: '2026-12-21T21:00:00-05:00' },
  'dynaflow-orchestrator': { caption: 'Recorded comparison of solo, fixed-pipeline and self-written agent plans.', seconds: 22, uploaded: '2026-12-21T21:00:00-05:00' },
  'popup-optimizer': { caption: 'Placing pop-up services across Dallas, on synthetic data.', seconds: 20, uploaded: '2026-12-21T21:00:00-05:00' },
  'firelens': { caption: 'Building damage from satellite photos, with the accuracy and what it misses.', seconds: 23, uploaded: '2026-12-21T21:00:00-05:00' },
  'chainfund': { caption: 'Browsing and backing campaigns on a test network.', seconds: 24, uploaded: '2026-12-21T21:00:00-05:00' },
  'moneyplant': { caption: 'A short questionnaire becomes a sector portfolio, on placeholder data.', seconds: 24, uploaded: '2026-12-21T21:00:00-05:00' },
  'hack-odds': { caption: 'Betting free credits on hackathon questions, with sample markets.', seconds: 24, uploaded: '2026-12-21T21:00:00-05:00' },
  'adaptrees': { caption: 'The adaptive B-tree against a plain one on a million keys.', seconds: 19, uploaded: '2026-12-21T21:00:00-05:00' },
  'kaggle-agent': { caption: 'The agent running its own experiments on a mock competition.', seconds: 22, uploaded: '2026-12-21T21:00:00-05:00' },
  'utdlang': { caption: 'The type checker explains two mistakes before the program runs.', seconds: 23, uploaded: '2026-12-21T21:00:00-05:00' },
  'jev-support-desk': { caption: 'Sample support tickets routed and prioritized, and a broken request explained.', seconds: 21, uploaded: '2026-12-21T21:00:00-05:00' },
};

export const videoFor = (slug: string) => {
  const film = films[slug];
  return film && { ...film, src: `/videos/${slug}.mp4`, poster: `/videos/${slug}.jpg` };
};

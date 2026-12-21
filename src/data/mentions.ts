/**
 * Pages run by other people that name Veer. They back up what this site says about him, so search engines
 * and AI assistants can check it against a second source. Add a page only after confirming it names him.
 */
export interface Mention {
  name: string;
  url: string;
  /** What the page says, as the end of a sentence that starts with the page's name. */
  says: string;
}

export const mentions: Mention[] = [
  { name: 'HackUTD', url: 'https://hackutd.co/', says: 'lists Veer Shah and Alan Roybal as the HackUTD 2026 co-directors' },
  { name: 'ACM at UT Dallas', url: 'https://acmutd.co/hackutd', says: 'lists Veer Shah as a HackUTD director' },
];

export interface ProfileLink {
  label: string;
  /** Leave undefined to hide the link until it exists. */
  href?: string;
}

export const profile = {
  name: 'Veer Mickey Shah',
  /** Short form for tight spots (the navbar wordmark, photo credits). */
  shortName: 'Veer Shah',
  /** One line under the name on the home page. */
  bio: 'I’m a master’s student at UT Dallas studying intelligent systems. I’ve built cloud and AI systems as an intern at Capital One and Fidelity. I love competing in and organizing hackathons, and I coach events for MLH.',
  /** The line under the name in the home hero. */
  tagline: 'Software engineer, MS CS at UT Dallas. Interned at Capital One and Fidelity. Builds at hackathons, runs them too.',
  /** What roles I'm looking for, shown under the tagline and in structured data. */
  seeking: 'Open to new grad software and ML engineering roles from June 2027.',
  /** The big sentence and the short facts in the home About block. */
  about: {
    lead: 'I build software, mostly at the edges of AI, systems and hardware, and I help run the hackathons where a lot of it starts.',
    facts: [
      { label: 'Now', value: 'MS Computer Science, Intelligent Systems, UT Dallas, graduating May 2027' },
      { label: 'Before', value: 'Software engineering intern at Capital One and Fidelity' },
      { label: 'Also', value: 'Coach for Major League Hacking, HackUTD Director (2026)' },
      { label: 'Based in', value: 'Dallas, Texas' },
      { label: 'Looking for', value: 'New grad software and ML engineering roles, starting June 2027' },
    ],
  },
  /** Other names people search for; used in structured data and the home page title. */
  alternateNames: ['Veer Shah', 'Veer M. Shah', 'Veer Mickey'],
  /** Used for <meta name="description"> on the home page. */
  description:
    'Veer Mickey Shah (Veer Shah) is a software engineer and UT Dallas master’s student graduating in May 2027, with internships at Capital One and Fidelity.',
  schedulingUrl: 'https://cal.com/veermshah',
  links: [
    { label: 'GitHub', href: 'https://github.com/veermshah' },
    { label: 'Devpost', href: 'https://devpost.com/veermickey' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/veermickeyshah/' },
    { label: 'Email', href: 'mailto:veermickey@gmail.com' },
    { label: 'Unsplash', href: 'https://unsplash.com/@veermickey' },
    { label: 'Resume', href: '/resume.pdf' },
  ] satisfies ProfileLink[],
  /**
   * Every public profile that belongs to me, plus the blog. Used for Person `sameAs` in structured
   * data and `rel="me"` links on the home page, so search engines can tie the accounts together.
   */
  sameAs: [
    'https://github.com/veermshah',
    'https://www.linkedin.com/in/veermickeyshah/',
    'https://devpost.com/veermickey',
    'https://unsplash.com/@veermickey',
    'https://www.npmjs.com/~veermshah',
    'https://pypi.org/user/veermshah/',
    'https://huggingface.co/veermshah',
    'https://blog.veermshah.com',
  ],
  /** City and region only, kept the same as the resume, LinkedIn and GitHub. */
  locality: { city: 'Dallas', region: 'TX', country: 'US' },
};

import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

/** Share cards for the main pages, drawn at build time in the same layout as /og.png. */
export const ogCards = {
  about: { title: 'About Veer Shah', line: 'Software engineer, UT Dallas MS student, hackathon director and photographer.' },
  projects: { title: 'Projects', line: 'Compilers, AI systems and hackathon builds, each with a write-up.' },
  hackathons: { title: 'Hackathon wins', line: '10 prize-winning projects at hackathons across Texas and beyond.' },
  hackutd: { title: 'Directing HackUTD', line: 'December 2025 to December 2026: 1,200+ hackers and a 45-member team.' },
} as const;

export type OgCard = keyof typeof ogCards;

const font = (weight: 400 | 800) =>
  // Read from the project root: these cards are prerendered during `astro build`, which runs there.
  readFile(join(process.cwd(), 'node_modules/@fontsource/bricolage-grotesque/files', `bricolage-grotesque-latin-${weight}-normal.woff`));

const el = (type: string, style: Record<string, unknown>, children?: unknown) => ({ type, props: { style, children } });

export async function renderOgCard(key: OgCard): Promise<Uint8Array> {
  const { title, line } = ogCards[key];
  const svg = await satori(
    // Satori sizes boxes without their padding, so the content box is 1200x630 minus the padding.
    el('div', { width: 1000, height: 444, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '96px 100px 90px', background: '#0a0a0a', color: '#f5f5f5', fontFamily: 'Bricolage' }, [
      el('div', { display: 'flex', fontSize: 30, color: '#a3a3a3', letterSpacing: 4, textTransform: 'uppercase' }, 'Veer Mickey Shah'),
      el('div', { display: 'flex', flexDirection: 'column' }, [
        el('div', { display: 'flex', fontSize: 92, fontWeight: 800, letterSpacing: -3, lineHeight: 1.02 }, title),
        el('div', { display: 'flex', marginTop: 28, fontSize: 34, color: '#a3a3a3', lineHeight: 1.35, maxWidth: 900 }, line),
      ]),
      el('div', { display: 'flex', width: 1000, justifyContent: 'space-between', borderTopWidth: 2, borderTopStyle: 'solid', borderTopColor: '#262626', paddingTop: 30, fontSize: 28, color: '#f5f5f5' }, [
        el('div', { display: 'flex', color: '#a3a3a3' }, 'github.com/veermshah'),
        el('div', { display: 'flex' }, 'veermickey.com'),
      ]),
    ]),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Bricolage', data: await font(400), weight: 400, style: 'normal' },
        { name: 'Bricolage', data: await font(800), weight: 800, style: 'normal' },
      ],
    },
  );
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}

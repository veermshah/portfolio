import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import { getUnsplashPhotos, UTM } from './unsplash';
import marinaBay from '../assets/photos/marina-bay.jpg';
import bridge from '../assets/photos/bridge.jpg';
import skylineNight from '../assets/photos/skyline-night.jpg';
import netSculpture from '../assets/photos/net-sculpture.jpg';

/**
 * One photo behind the home hero, with the place named in its credit ("Photo by me, Marina Bay").
 * Wide screens get the whole landscape photo; phones get a tall crop around the photo's focal point,
 * so the landmark stays in frame and the file is sized for the phone instead of upscaled.
 */
export type HeroFrame = {
  src: string;
  srcset: string;
  mobileSrc: string;
  mobileSrcset: string;
  width: number;
  height: number;
  page?: string;
  color: string;
  place?: string;
  /** Describes the photo (Unsplash's description), so search engines can index it. */
  alt: string;
};

export const HERO_WIDTHS = [640, 960, 1280, 1920, 2560];
export const HERO_SIZES = '100vw';
/** Phones: below this the hero shows the tall crop (keep in step with the CSS in Hero.astro). */
export const HERO_MOBILE_MEDIA = '(max-width: 47.99rem)';
/** The phone crop is 5:7, the shape of the hero on a phone (100vw wide, 140vw tall). */
const MOBILE_RATIO = 1.4;
const MOBILE_WIDTHS = [480, 720, 960, 1290, 1440];
const COUNT = 6;
// The scrim darkens the photo, so a lower quality is not visible and saves bytes.
const unsplashUrl = (raw: string, width: number) => `${raw}&w=${width}&auto=format&fit=max&q=60`;
// Unsplash serves imgix crops: a fixed width and height, cut around a focal point (0 to 1 across and down).
const unsplashCrop = (raw: string, width: number, fx: number) =>
  `${raw}&w=${width}&h=${Math.round(width * MOBILE_RATIO)}&fit=crop&crop=focalpoint&fp-x=${fx}&fp-y=0.5&auto=format&q=60`;

// Hand-picked landscape shots, in the order they rotate (Unsplash photo IDs). Places are the ones
// Unsplash lists for each photo. fx is where the landmark sits across the photo, for the phone crop.
const PICKS: { id: string; place: string; fx: number }[] = [
  { id: 'JggHtWlKORU', place: 'Marina Bay', fx: 0.55 },
  { id: 'xoE0k7kg2mI', place: 'Gardens by the Bay', fx: 0.5 },
  { id: '_NuB9bPqoKM', place: 'Dallas', fx: 0.33 },
  { id: 'vEGdsT_Pca8', place: 'Budapest', fx: 0.47 },
  { id: 'lbBv6o6sfcE', place: 'Singapore', fx: 0.45 },
  { id: 'XBIoPstW5mY', place: 'Rome', fx: 0.38 },
];
// Without Unsplash (no key or the API is down), the local copies. Only the places we know are named.
const LOCAL: { src: ImageMetadata; place?: string; alt: string }[] = [
  { src: marinaBay, place: 'Marina Bay', alt: 'Marina Bay Sands and the ArtScience Museum in Singapore' },
  { src: bridge, place: 'Singapore', alt: 'A footbridge over the water in Singapore' },
  { src: skylineNight, alt: 'A city skyline at night' },
  { src: netSculpture, alt: 'A lit net sculpture over a park at night' },
];

let pending: Promise<HeroFrame[]> | undefined;

/** The hero photos, lead first. Shared by the hero and the page head (which preloads the lead). */
export function getHeroFrames() {
  return (pending ??= load());
}

async function load(): Promise<HeroFrame[]> {
  const landscape = (await getUnsplashPhotos()).filter((p) => p.width >= p.height * 1.25);
  const picked = PICKS.flatMap(({ id, place, fx }) => {
    const photo = landscape.find((p) => p.id === id);
    return photo ? [{ photo, place: place as string | undefined, fx }] : [];
  });
  // Topped up with the most popular landscape photos if fewer than three picks come back.
  const topUp = landscape.filter((p) => !picked.some((x) => x.photo === p)).map((photo) => ({ photo, place: undefined, fx: 0.5 }));
  const shots = (picked.length >= 3 ? picked : [...picked, ...topUp]).slice(0, COUNT);
  if (shots.length) {
    return shots.map(({ photo: p, place, fx }) => {
      const mobileWidths = MOBILE_WIDTHS.filter((w) => w * MOBILE_RATIO <= p.height);
      return {
        src: unsplashUrl(p.raw, 1920),
        srcset: HERO_WIDTHS.filter((w) => w <= p.width).map((w) => `${unsplashUrl(p.raw, w)} ${w}w`).join(', '),
        mobileSrc: unsplashCrop(p.raw, 960, fx),
        mobileSrcset: mobileWidths.map((w) => `${unsplashCrop(p.raw, w, fx)} ${w}w`).join(', '),
        width: p.width,
        height: p.height,
        page: `${p.page}?${UTM}`,
        color: p.color,
        place,
        alt: p.alt,
      };
    });
  }
  return Promise.all(
    LOCAL.map(async ({ src, place, alt }) => {
      const image = await getImage({ src, widths: HERO_WIDTHS.filter((w) => w <= src.width), format: 'webp', quality: 60 });
      const mobileWidths = MOBILE_WIDTHS.filter((w) => w * MOBILE_RATIO <= src.height);
      const crop = await getImage({
        src,
        width: mobileWidths.at(-1) ?? 480,
        height: Math.round((mobileWidths.at(-1) ?? 480) * MOBILE_RATIO),
        widths: mobileWidths,
        // Sharp only takes keyword positions, so the local fallback crops from the centre.
        fit: 'cover',
        format: 'webp',
        quality: 60,
      });
      return {
        src: image.src,
        srcset: image.srcSet.attribute,
        mobileSrc: crop.src,
        mobileSrcset: crop.srcSet.attribute,
        width: src.width,
        height: src.height,
        color: '#1b1d21',
        place,
        alt,
      };
    }),
  );
}

/** "Photo by me, Marina Bay", or "Photo by me" when the place isn't known. */
export const creditText = (place?: string) => (place ? `Photo by me, ${place}` : 'Photo by me');

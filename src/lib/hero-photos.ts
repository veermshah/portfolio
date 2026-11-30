import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import { getUnsplashPhotos, UTM } from './unsplash';
import marinaBay from '../assets/photos/marina-bay.jpg';
import bridge from '../assets/photos/bridge.jpg';
import skylineNight from '../assets/photos/skyline-night.jpg';
import netSculpture from '../assets/photos/net-sculpture.jpg';

/** One photo behind the home hero, with the place named in its credit ("Photo by me, Marina Bay"). */
export type HeroFrame = { src: string; srcset: string; width: number; height: number; page?: string; color: string; place?: string };

export const HERO_WIDTHS = [640, 960, 1280, 1920, 2560];
export const HERO_SIZES = '100vw';
const COUNT = 6;
// The bottom scrim darkens the photo, so a lower quality is not visible and saves bytes.
const unsplashUrl = (raw: string, width: number) => `${raw}&w=${width}&auto=format&fit=max&q=60`;

// Hand-picked landscape shots, in the order they rotate (Unsplash photo IDs). Places are the ones
// Unsplash lists for each photo. Marina Bay leads.
const PICKS: { id: string; place: string }[] = [
  { id: 'JggHtWlKORU', place: 'Marina Bay' },
  { id: 'xoE0k7kg2mI', place: 'Gardens by the Bay' },
  { id: '_NuB9bPqoKM', place: 'Dallas' },
  { id: 'vEGdsT_Pca8', place: 'Budapest' },
  { id: 'lbBv6o6sfcE', place: 'Singapore' },
  { id: 'XBIoPstW5mY', place: 'Rome' },
];
// Without Unsplash (no key or the API is down), the local copies. Only the places we know are named.
const LOCAL: { src: ImageMetadata; place?: string }[] = [
  { src: marinaBay, place: 'Marina Bay' },
  { src: bridge, place: 'Singapore' },
  { src: skylineNight },
  { src: netSculpture },
];

let pending: Promise<HeroFrame[]> | undefined;

/** The hero photos, lead first. Shared by the hero and the page head (which preloads the lead). */
export function getHeroFrames() {
  return (pending ??= load());
}

async function load(): Promise<HeroFrame[]> {
  const landscape = (await getUnsplashPhotos()).filter((p) => p.width >= p.height * 1.25);
  const picked = PICKS.flatMap(({ id, place }) => {
    const photo = landscape.find((p) => p.id === id);
    return photo ? [{ photo, place: place as string | undefined }] : [];
  });
  // Topped up with the most popular landscape photos if fewer than three picks come back.
  const shots = (picked.length >= 3 ? picked : [...picked, ...landscape.filter((p) => !picked.some((x) => x.photo === p)).map((photo) => ({ photo, place: undefined }))]).slice(0, COUNT);
  if (shots.length) {
    return shots.map(({ photo: p, place }) => ({
      src: unsplashUrl(p.raw, 1920),
      srcset: HERO_WIDTHS.filter((w) => w <= p.width).map((w) => `${unsplashUrl(p.raw, w)} ${w}w`).join(', '),
      width: p.width,
      height: p.height,
      page: `${p.page}?${UTM}`,
      color: p.color,
      place,
    }));
  }
  return Promise.all(
    LOCAL.map(async ({ src, place }) => {
      const image = await getImage({ src, widths: HERO_WIDTHS.filter((w) => w <= src.width), format: 'webp', quality: 60 });
      return { src: image.src, srcset: image.srcSet.attribute, width: src.width, height: src.height, color: '#1b1d21', place };
    }),
  );
}

/** "Photo by me, Marina Bay", or "Photo by me" when the place isn't known. */
export const creditText = (place?: string) => (place ? `Photo by me, ${place}` : 'Photo by me');

// Slow crossfade between a few of Veer's photos behind the home hero. Only the first photo is active in
// the HTML; the rest load a few seconds after the page has loaded, and only on a decent connection without
// Save-Data. No crossfade with reduced motion. Pauses off screen and in a hidden tab.

const HOLD_MS = 7000;

export function initHeroPhotos() {
  const hero = document.querySelector<HTMLElement>('.hero');
  const stage = hero?.querySelector<HTMLElement>('.hero-photos');
  if (!hero || !stage) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (connection?.saveData || /2g|3g/.test(connection?.effectiveType ?? '')) return;

  const rest = stage.querySelectorAll('template');
  if (!rest.length) return;

  const first = stage.querySelector<HTMLImageElement>('.hero-photo');
  if (!first) return;
  // The credit names the place in the photo on screen and links to it on Unsplash.
  const credit = hero.querySelector<HTMLElement>('[data-photo-link]');
  const frames: HTMLImageElement[] = [first];
  const ready = new Set([0]);
  let current = 0;
  let timer = 0;
  let visible = true;

  const show = (i: number) => {
    frames[current].classList.remove('is-active');
    frames[i].classList.add('is-active');
    current = i;
    const { page, place } = frames[i].dataset;
    if (credit) {
      credit.textContent = place ? `Photo by me, ${place}` : 'Photo by me';
      if (page && credit instanceof HTMLAnchorElement) credit.href = page;
    }
  };
  const advance = () => {
    for (let step = 1; step < frames.length; step++) {
      const next = (current + step) % frames.length;
      if (ready.has(next)) return show(next);
    }
  };
  const schedule = () => {
    clearInterval(timer);
    timer = 0;
    if (ready.size > 1 && visible && !document.hidden) timer = window.setInterval(advance, HOLD_MS);
  };

  const loadRest = () => {
    rest.forEach((template, i) => {
      const img = template.content.querySelector('img')!;
      frames.push(img);
      stage.append(template.content);
      template.remove();
      img.decode().then(() => {
        ready.add(i + 1);
        if (!timer) schedule();
      }, () => {});
    });
  };

  // The first crossfade is 7 s away, so wait a few seconds after load before fetching the rest:
  // the first screen gets the whole connection, and the extra photos don't count against it.
  const later = () => setTimeout(loadRest, 3000);
  if (document.readyState === 'complete') later();
  else addEventListener('load', later, { once: true });

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(hero);
  document.addEventListener('visibilitychange', schedule);
}

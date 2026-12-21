// Spaced repetition for Recall: a small SM-2 variant with four grades.
// Intervals are in days; a card comes back sooner when it was hard and later each time it is easy.

export type Grade = 1 | 2 | 3 | 4; // Again, Hard, Good, Easy

export interface CardState {
  interval_days: number;
  ease: number;
  reps: number;
  lapses: number;
}

export interface Scheduled extends CardState {
  due_at: string;
}

export const GRADES: { grade: Grade; label: string }[] = [
  { grade: 1, label: 'Again' },
  { grade: 2, label: 'Hard' },
  { grade: 3, label: 'Good' },
  { grade: 4, label: 'Easy' },
];

const MIN_EASE = 1.3;
const MAX_INTERVAL = 365;
const DAY_MS = 86_400_000;

const round = (n: number) => Math.round(n * 10) / 10;

export function schedule(card: CardState, grade: Grade, now = new Date()): Scheduled {
  let { interval_days: interval, ease, reps, lapses } = card;

  if (grade === 1) {
    lapses += 1;
    reps = 0;
    ease = Math.max(MIN_EASE, ease - 0.2);
    interval = 1;
  } else {
    if (grade === 2) {
      ease = Math.max(MIN_EASE, ease - 0.15);
      interval = reps === 0 ? 1 : Math.max(interval + 1, interval * 1.2);
    } else if (grade === 3) {
      interval = reps === 0 ? 1 : reps === 1 ? 6 : interval * ease;
    } else {
      ease += 0.15;
      interval = reps === 0 ? 4 : Math.max(interval + 1, interval * ease * 1.3);
    }
    reps += 1;
  }

  interval = Math.min(MAX_INTERVAL, round(interval));
  return {
    interval_days: interval,
    ease: Math.round(ease * 100) / 100,
    reps,
    lapses,
    due_at: new Date(now.getTime() + interval * DAY_MS).toISOString(),
  };
}

/** Short label for the next interval, shown on each grade button. */
export function intervalLabel(days: number): string {
  if (days < 1.5) return '1 day';
  if (days < 30) return `${Math.round(days)} days`;
  if (days < 365) return `${Math.round(days / 30)} mo`;
  return '1 yr';
}

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { schedule, intervalLabel } from '../../src/lib/recall/schedule.ts';

const fresh = { interval_days: 0, ease: 2.5, reps: 0, lapses: 0 };
const now = new Date('2026-12-21T12:00:00Z');

test('Good on a new card: 1 day, then 6, then grows by ease', () => {
  const a = schedule(fresh, 3, now);
  assert.equal(a.interval_days, 1);
  assert.equal(a.due_at, '2026-12-22T12:00:00.000Z');
  const b = schedule(a, 3, now);
  assert.equal(b.interval_days, 6);
  const c = schedule(b, 3, now);
  assert.equal(c.interval_days, 15);
  assert.equal(c.reps, 3);
});

test('Again resets reps, counts a lapse, lowers ease', () => {
  const learned = { interval_days: 15, ease: 2.5, reps: 3, lapses: 0 };
  const r = schedule(learned, 1, now);
  assert.equal(r.interval_days, 1);
  assert.equal(r.reps, 0);
  assert.equal(r.lapses, 1);
  assert.equal(r.ease, 2.3);
});

test('Easy jumps further than Good; Hard stays shorter', () => {
  const learned = { interval_days: 6, ease: 2.5, reps: 2, lapses: 0 };
  const good = schedule(learned, 3, now).interval_days;
  assert.ok(schedule(learned, 4, now).interval_days > good);
  assert.ok(schedule(learned, 2, now).interval_days < good);
});

test('ease never drops below 1.3 and intervals cap at a year', () => {
  let s = { interval_days: 1, ease: 1.35, reps: 1, lapses: 0 };
  s = schedule(s, 1, now);
  assert.equal(s.ease, 1.3);
  const big = schedule({ interval_days: 300, ease: 3, reps: 9, lapses: 0 }, 4, now);
  assert.equal(big.interval_days, 365);
});

test('interval labels', () => {
  assert.equal(intervalLabel(1), '1 day');
  assert.equal(intervalLabel(6), '6 days');
  assert.equal(intervalLabel(90), '3 mo');
});

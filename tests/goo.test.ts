import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  GOO,
  createGoo,
  gooCeiling,
  makeRings,
  makeView,
  sliceRings,
  pointGoo,
  stepGoo,
  strokeEnd,
  strokeMove,
  strokeStart,
  type Ball,
} from '../src/lib/goo.ts';

const view = makeView(24, 8, 4);
const wide = { x0: -1000, x1: 1000, y0: -1000, y1: 1000 };
const ball = (x: number, y: number, r: number): Ball => ({ x, y, z: 0, r, k: r * GOO.blend });

/** Rings of the lowest cut only (z = dz / 2), as arrays of [x, y] screen points. */
function lowestRings(balls: Ball[]) {
  const out = sliceRings(balls, view, wide, makeRings());
  const rings: number[][][] = [];
  for (let n = 0; n < out.count; n++) {
    const pts: number[][] = [];
    for (let i = 0; i < out.size[n]; i++) pts.push([out.pts[out.start[n] + i * 2], out.pts[out.start[n] + i * 2 + 1]]);
    rings.push(pts);
  }
  // cuts come lowest first; the lowest cut's rings sit lowest on screen (largest y)
  const z = view.dz / 2;
  return rings.filter((pts) => {
    const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    return Math.abs(cy + z * view.kz) < 2;
  });
}

test('one ball cuts into an ellipse of the right size', () => {
  const r = 50;
  const [ring] = lowestRings([ball(0, 0, r)]);
  assert.ok(ring, 'a ring at the lowest cut');
  const h = view.dz / 2;
  const expect = Math.sqrt(r * r - h * h);
  for (const [x, y] of ring) {
    // undo the projection: back to ground coordinates
    const gy = (y + h * view.kz) / view.ky;
    assert.ok(Math.abs(Math.hypot(x, gy) - expect) < 4, `point ${x},${gy} is ${Math.hypot(x, gy)} from the centre`);
  }
});

test('far balls stay apart, close balls fuse', () => {
  assert.equal(lowestRings([ball(-200, 0, 40), ball(200, 0, 40)]).length, 2);
  // 84 apart with radius 40: the circles do not touch, but the smooth union bridges them
  assert.equal(lowestRings([ball(-42, 0, 40), ball(42, 0, 40)]).length, 1);
});

test('rings are finite and stay closed when the clip cuts through a ball', () => {
  const out = sliceRings([ball(0, 0, 60)], view, { x0: 0, x1: 300, y0: -20, y1: 10 }, makeRings(), 3, 2);
  assert.ok(out.count > 0);
  for (let i = 0; i < out.used; i++) assert.ok(Number.isFinite(out.pts[i]));
  for (let n = 0; n < out.count; n++) assert.ok(out.size[n] >= 5);
});

test('the pool is the same for the same seed', () => {
  const a = createGoo(900, 340, 7);
  const b = createGoo(900, 340, 7);
  assert.deepEqual(
    a.pool.map((p) => [p.x0, p.r0]),
    b.pool.map((p) => [p.x0, p.r0]),
  );
  assert.ok(a.pool.length >= 4);
});

test('a drawn stroke slides down into the pool and is gone', () => {
  const g = createGoo(900, 340, 7);
  const rest = g.pool.reduce((s, p) => s + p.r0, 0);
  strokeStart(g, 300, 80);
  for (let x = 300; x <= 600; x += 10) strokeMove(g, x, 80);
  const drawn = g.paint.length;
  assert.ok(drawn > 5, `a 300px stroke leaves a trail (${drawn} balls)`);
  stepGoo(g, 0.4);
  assert.equal(g.balls.length, g.pool.length + drawn, 'grown-in paint is drawn');
  const before = g.paint.map((p) => p.y);
  strokeEnd(g);

  let swollen = 0;
  for (let i = 0; i < 60 * 3; i++) stepGoo(g, 1 / 60);
  assert.ok(g.paint.some((p, i) => p.y > before[i] + 1), 'paint has started moving towards the viewer');
  for (let i = 0; i < 60 * 12; i++) {
    stepGoo(g, 1 / 60);
    swollen = Math.max(swollen, g.pool.reduce((s, p) => s + p.swell, 0));
  }
  assert.equal(g.paint.length, 0, 'all paint taken in');
  assert.ok(swollen > 1, 'the pool grew as it took the paint in');

  for (let i = 0; i < 60 * 90; i++) stepGoo(g, 1 / 60);
  assert.ok(g.pool.every((p) => p.swell < 0.5), 'the swell settles');
  const kept = g.pool.reduce((s, p) => s + p.r0, 0) - rest;
  assert.ok(kept > 0.5, `the pool keeps a little of what it was given (${kept})`);
  assert.ok(g.pool.every((p) => p.r0 <= p.rMax), 'but no ball outgrows its limit');
});

test('the goo stays low under the text and stands tall where a wide block has room', () => {
  const g = createGoo(1440, 600, 7);
  const top = (from: number, to: number) =>
    Math.max(...g.pool.filter((p) => p.x >= from && p.x < to).map((p) => (p.z + p.r0) * g.view.kz));
  assert.ok(top(0, 600) <= gooCeiling(1440, 600, 600) + 1, 'left half under its ceiling');
  assert.ok(top(900, 1440) > top(0, 600) * 1.5, 'right half clearly taller');
  const phone = createGoo(390, 560, 7);
  for (const p of phone.pool) assert.ok((p.z + p.r0) * phone.view.kz <= gooCeiling(390, 560, 195) + 1);
  assert.ok(phone.pool.length >= 4);
});

test('goo under the pointer swells towards it', () => {
  const g = createGoo(900, 340, 7);
  const still = createGoo(900, 340, 7);
  const ball = g.pool[2];
  pointGoo(g, ball.x, ball.y * g.view.ky - ball.z * g.view.kz);
  for (let i = 0; i < 120; i++) (stepGoo(g, 1 / 60), stepGoo(still, 1 / 60));
  assert.ok(g.pool[2].r > still.pool[2].r * 1.05, 'the ball under the pointer is bigger');
});

test('paint is capped', () => {
  const g = createGoo(900, 340, 7);
  strokeStart(g, 10, 60);
  for (let i = 0; i < 400; i++) {
    strokeMove(g, 10 + ((i * 37) % 880), 40 + ((i * 53) % 120));
    stepGoo(g, 1 / 60);
  }
  const whole = g.paint.filter((p) => p.absorb < 0).length;
  assert.ok(whole <= GOO.maxPaint, `whole paint stays under the cap (${whole})`);
  for (let i = 0; i < 60; i++) stepGoo(g, 1 / 60);
  assert.ok(g.paint.length <= GOO.maxPaint, `and the overflow is gone within a second (${g.paint.length})`);
});

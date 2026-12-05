/**
 * Goo: soft blobs drawn as a stack of contour lines, and the small simulation that lets a
 * visitor draw more of it. Used by src/components/GooPad.astro. Nothing in this file touches
 * the DOM, so it runs under `npm test`.
 *
 * How the picture is made
 *   - A blob is a set of balls in 3D. Ground coordinates are x (across) and y (depth, towards
 *     the viewer); z is height above the ground.
 *   - The surface is where a "smooth union" of the balls' distance fields is zero. The smooth
 *     union is what makes two balls that come close grow a neck and fuse instead of overlapping.
 *   - The surface is cut by horizontal planes every `dz`. Each cut is traced with marching
 *     squares into closed rings, and the rings are drawn lowest first from a camera tilted
 *     `view` degrees above the ground, so higher cuts cover lower ones.
 */

export interface Ball {
  x: number;
  y: number;
  z: number;
  r: number;
  /** Blend distance: how far away this ball starts fusing with its neighbours. */
  k: number;
}

export interface View {
  /** Screen y per unit of ground depth, and per unit of height. */
  ky: number;
  kz: number;
  /** Height between cuts. */
  dz: number;
  /** Thickness drawn under each cut, so a cut reads as a plate with an edge. */
  slab: number;
  /** Marching-squares cell size, in screen pixels. */
  cell: number;
}

/** Screen-space rectangle that is worth tracing. */
export interface Clip {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/** Rings packed in one buffer: ring n is `size[n]` screen points starting at `pts[start[n]]`. */
export interface Rings {
  pts: Float32Array;
  start: number[];
  size: number[];
  count: number;
  used: number;
}

export function makeView(degrees = 24, dz = 6, cell = 6): View {
  const a = (degrees * Math.PI) / 180;
  return { ky: Math.sin(a), kz: Math.cos(a), dz, slab: dz * 0.32, cell };
}

export const makeRings = (): Rings => ({ pts: new Float32Array(8192), start: [], size: [], count: 0, used: 0 });

const BIG = 1e9;
const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const smooth = (t: number) => {
  const u = clamp(t);
  return u * u * (3 - 2 * u);
};

// Scratch buffers, reused between frames so drawing does not feed the garbage collector.
const pool = {
  vals: new Float32Array(0),
  a: new Int32Array(0),
  b: new Int32Array(0),
  seen: new Uint8Array(0),
  ring: new Float32Array(0),
  tmp: new Float32Array(0),
};
type PoolKey = keyof typeof pool;
function room<K extends PoolKey>(name: K, size: number): (typeof pool)[K] {
  if (pool[name].length < size) {
    const Type = pool[name].constructor as new (n: number) => (typeof pool)[K];
    pool[name] = new Type(Math.ceil(size * 1.5));
  }
  return pool[name];
}

/**
 * Cut `balls` into contour rings, in screen coordinates, lowest cut first.
 * `time` and `wobble` push each ring in and out a little so the lines look hand-drawn and alive.
 */
export function sliceRings(balls: Ball[], view: View, clip: Clip, out: Rings, time = 0, wobble = 0): Rings {
  const { ky, kz, dz, cell } = view;
  const cy = cell / ky; // a cell is square on screen, so it is longer in ground depth
  out.count = 0;
  out.used = 0;

  let top = 0;
  for (const b of balls) top = Math.max(top, b.z + b.r + b.k / 6);

  const near: Ball[] = [];
  const row: number[] = [];
  const reach2: number[] = [];
  const h2s: number[] = [];

  for (let n = 0; (n + 0.5) * dz < top; n++) {
    const z = (n + 0.5) * dz;

    // Balls that can change the field on this cut, and the box their surface can occupy.
    // A smooth union never bulges more than k/6 past a ball, which bounds the box.
    near.length = 0;
    let x0 = Infinity;
    let x1 = -Infinity;
    let y0 = Infinity;
    let y1 = -Infinity;
    for (const b of balls) {
      const h = Math.abs(z - b.z);
      const influence = b.r + b.k;
      if (h >= influence) continue;
      reach2[near.length] = influence * influence - h * h;
      h2s[near.length] = h * h;
      near.push(b);
      const skin = b.r + b.k / 6;
      if (h < skin) {
        const s = Math.sqrt(skin * skin - h * h);
        x0 = Math.min(x0, b.x - s - cell);
        x1 = Math.max(x1, b.x + s + cell);
        y0 = Math.min(y0, b.y - s - cy);
        y1 = Math.max(y1, b.y + s + cy);
      }
    }
    if (x1 <= x0) continue;

    x0 = Math.max(x0, clip.x0 - cell);
    x1 = Math.min(x1, clip.x1 + cell);
    y0 = Math.max(y0, (clip.y0 + z * kz) / ky - cy);
    y1 = Math.min(y1, (clip.y1 + z * kz) / ky + cy);
    if (x1 - x0 < cell || y1 - y0 < cy) continue;

    const cols = Math.ceil((x1 - x0) / cell);
    const rows = Math.ceil((y1 - y0) / cy);
    const W = cols + 1;
    const HE = W * (rows + 1);
    const vals = room('vals', HE);

    // Sample the field. Negative is inside the goo.
    for (let j = 0, q = 0; j <= rows; j++) {
      const y = y0 + j * cy;
      row.length = 0;
      for (let m = 0; m < near.length; m++) {
        const dy = y - near[m].y;
        if (dy * dy < reach2[m]) row.push(m);
      }
      const edgeRow = j === 0 || j === rows;
      for (let i = 0; i <= cols; i++, q++) {
        if (edgeRow || i === 0 || i === cols || !row.length) {
          vals[q] = 4; // outside: keeps every ring closed at the edge of the box
          continue;
        }
        const x = x0 + i * cell;
        let d = BIG;
        for (let c = 0; c < row.length; c++) {
          const m = row[c];
          const b = near[m];
          const dx = x - b.x;
          const dy = y - b.y;
          const flat2 = dx * dx + dy * dy;
          if (flat2 >= reach2[m]) continue;
          const di = Math.sqrt(flat2 + h2s[m]) - b.r;
          if (d === BIG) {
            d = di;
          } else {
            // polynomial smooth minimum: the closer the two distances, the more they pull down
            const t = b.k - Math.abs(d - di);
            d = d < di ? d : di;
            if (t > 0) d -= (t * t * t) / (6 * b.k * b.k);
          }
        }
        vals[q] = d === BIG ? 4 : d;
      }
    }

    // Marching squares. Every cell the surface crosses joins two of its edges; edges are
    // numbered (horizontal ones first, then vertical) and each remembers its two neighbours.
    const a = room('a', 2 * HE);
    const b2 = room('b', 2 * HE);
    const seen = room('seen', 2 * HE);
    a.fill(-1, 0, 2 * HE);
    b2.fill(-1, 0, 2 * HE);
    seen.fill(0, 0, 2 * HE);
    const link = (e1: number, e2: number) => {
      if (a[e1] < 0) a[e1] = e2;
      else b2[e1] = e2;
      if (a[e2] < 0) a[e2] = e1;
      else b2[e2] = e1;
    };
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const q = j * W + i;
        const kind =
          (vals[q] < 0 ? 8 : 0) | (vals[q + 1] < 0 ? 4 : 0) | (vals[q + W + 1] < 0 ? 2 : 0) | (vals[q + W] < 0 ? 1 : 0);
        if (kind === 0 || kind === 15) continue;
        const up = q;
        const down = q + W;
        const left = HE + q;
        const right = HE + q + 1;
        if (kind === 1 || kind === 14) link(left, down);
        else if (kind === 2 || kind === 13) link(down, right);
        else if (kind === 3 || kind === 12) link(left, right);
        else if (kind === 4 || kind === 11) link(up, right);
        else if (kind === 6 || kind === 9) link(up, down);
        else if (kind === 7 || kind === 8) link(left, up);
        else if (kind === 5) (link(left, up), link(down, right));
        else (link(up, right), link(left, down));
      }
    }

    // Walk each chain of edges into a ring of points.
    for (let e = 0; e < 2 * HE; e++) {
      if (a[e] < 0 || seen[e]) continue;
      let ring = room('ring', 512);
      let len = 0;
      let prev = -1;
      let cur = e;
      let closed = false;
      while (cur >= 0 && !seen[cur]) {
        seen[cur] = 1;
        if (len * 2 + 2 > ring.length) {
          const more = new Float32Array(ring.length * 2);
          more.set(ring);
          pool.ring = ring = more;
        }
        if (cur < HE) {
          const va = vals[cur];
          const vb = vals[cur + 1];
          const j = (cur / W) | 0;
          ring[len * 2] = x0 + (cur - j * W + va / (va - vb)) * cell;
          ring[len * 2 + 1] = y0 + j * cy;
        } else {
          const c = cur - HE;
          const va = vals[c];
          const vb = vals[c + W];
          const j = (c / W) | 0;
          ring[len * 2] = x0 + (c - j * W) * cell;
          ring[len * 2 + 1] = y0 + (j + va / (va - vb)) * cy;
        }
        len++;
        const next: number = a[cur] !== prev ? a[cur] : b2[cur];
        prev = cur;
        cur = next;
        if (cur === e) {
          closed = true;
          break;
        }
      }
      if (!closed || len < 5) continue;

      // Project to the screen, then smooth away the grid's corners.
      const up = z * kz;
      for (let i = 0; i < len; i++) ring[i * 2 + 1] = ring[i * 2 + 1] * ky - up;
      let tmp = room('tmp', len * 2);
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < len; i++) {
          const p = ((i + len - 1) % len) * 2;
          const c = i * 2;
          const nx = ((i + 1) % len) * 2;
          tmp[c] = (ring[p] + 2 * ring[c] + ring[nx]) / 4;
          tmp[c + 1] = (ring[p + 1] + 2 * ring[c + 1] + ring[nx + 1]) / 4;
        }
        [ring, tmp] = [tmp, ring]; // two passes, so the result ends up back in `ring`
      }

      if (out.used + len * 2 > out.pts.length) {
        const more = new Float32Array(Math.max(out.pts.length * 2, out.used + len * 2));
        more.set(out.pts.subarray(0, out.used));
        out.pts = more;
      }
      const pts = out.pts;
      const at = out.used;
      for (let i = 0; i < len; i++) {
        const p = ((i + len - 1) % len) * 2;
        const c = i * 2;
        const nx = ((i + 1) % len) * 2;
        let x = ring[c];
        let y = ring[c + 1];
        if (wobble) {
          // slide the point along the ring's normal by a slow wave
          const tx = ring[nx] - ring[p];
          const ty = ring[nx + 1] - ring[p + 1];
          const tl = Math.hypot(tx, ty) || 1;
          const w = wobble * Math.sin(x * 0.021 + z * 0.017 + time * 0.8) * Math.sin(y * 0.027 - z * 0.012 - time * 0.6);
          x += (ty / tl) * w;
          y -= (tx / tl) * w;
        }
        pts[at + c] = x;
        pts[at + c + 1] = y;
      }
      out.start[out.count] = at;
      out.size[out.count] = len;
      out.count++;
      out.used += len * 2;
    }
  }
  return out;
}

/* Simulation ------------------------------------------------------------------------------
   A landscape of goo rises from the bottom edge: lumpy bodies of several balls, low under the
   block's text and tall where there is room. Drawing drops a trail of balls. Once a stroke is
   let go it sags down the screen as one piece, runs into the goo below, and is taken in: the
   goo swells with it, lets most of that out again, and keeps a little for good. */

export interface PoolBall extends Ball {
  r0: number;
  /** r0 never grows past this, however much is drawn. */
  rMax: number;
  x0: number;
  swell: number;
  phase: number;
  rate: number;
}

export interface PaintBall extends Ball {
  r0: number;
  born: number;
  /** When it starts sliding to the pool. */
  freeAt: number;
  target: PoolBall | null;
  /** -1 until it reaches the pool, then 0 to 1 as it is taken in. */
  absorb: number;
  /** Share of r0 it still has; what it loses, the pool gains. */
  size: number;
}

export interface Goo {
  w: number;
  h: number;
  scale: number;
  view: View;
  time: number;
  pool: PoolBall[];
  paint: PaintBall[];
  /** The stroke being drawn, if any: where its last ball went, and where the stroke began. */
  stroke: { x: number; y: number; r: number; first: number } | null;
  /** Where the pointer is, and how much the goo is paying attention to it (0 to 1). */
  pointer: { x: number; y: number; on: boolean; heat: number };
  /** Everything to draw this frame. */
  balls: Ball[];
}

export const GOO = {
  blend: 0.72, // k as a share of r
  brush: 30,
  brushLeast: 17,
  spacing: 0.55, // distance between a stroke's balls, as a share of their two radii
  maxPaint: 90,
  hold: 0.9, // seconds a finished stroke stays put
  stagger: 0.012, // seconds between one ball of a stroke letting go and the next
  linger: 4, // a ball lets go by itself after this long, even mid-stroke
  slow: 14, // slide speed just after letting go, px/s
  fast: 95, // slide speed once it is moving, px/s
  absorb: 1.1, // seconds to be taken in
  give: 0.5, // share of a painted ball's radius the pool gains as swell
  keep: 0.06, // share it keeps for good
  settle: 9, // seconds for the pool's swell to fall to about a third
  reach: 230, // how far from the pointer the goo notices it, px
  lean: 0.11, // how much a ball under the pointer swells
};

/** Small seeded generator (mulberry32), so the pool looks the same on every visit. */
export function rng(seed: number): () => number {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * How tall the goo may stand at x, in screen pixels. Low everywhere, and on a wide block it
 * climbs over the right half, which the block's text leaves empty.
 */
export function gooCeiling(w: number, h: number, x: number): number {
  const scale = clamp(w / 1100, 0.55, 1);
  const low = Math.min(125 * scale + 25, h * 0.24);
  return w >= 800 ? low + h * 0.5 * smooth((x / w - 0.45) / 0.33) : low;
}

export function createGoo(w: number, h: number, seed = 7, view = makeView()): Goo {
  const r = rng(seed);
  const { ky, kz } = view;
  const scale = clamp(w / 1100, 0.55, 1);
  const poolBalls: PoolBall[] = [];
  const add = (x: number, y: number, z: number, r0: number) => {
    const ball: PoolBall = {
      x, y, z, r: r0, k: r0 * GOO.blend,
      r0, rMax: r0 * 1.3, x0: x, swell: 0,
      phase: r() * Math.PI * 2,
      rate: 0.3 + r() * 0.4,
    };
    poolBalls.push(ball);
    return ball;
  };

  // Bodies, left to right and a little past both edges so the edges cut through goo.
  for (let x = -30 * scale; x < w + 60 * scale; ) {
    const cap = gooCeiling(w, h, clamp(x, 0, w));
    const tall = cap * (0.45 + 0.55 * r());
    const root = add(x, (h - 8 - r() * 20 * scale) / ky, 0, tall / 1.75);
    root.z = root.r0 * 0.15;
    const body = [root];
    // Smaller balls budded off the body, mostly upward: this is what makes it lumpy and tall.
    const buds = 1 + Math.floor(r() * 3) + (tall > 190 ? 2 : 0);
    for (let i = 0; i < buds; i++) {
      const from = body[Math.floor(r() * body.length)];
      const rad = from.r0 * (0.5 + 0.33 * r());
      const turn = r() * Math.PI * 2;
      const lift = 0.15 + r() * 0.95;
      const reach = (from.r0 + rad) * 0.6;
      const bx = from.x + Math.cos(turn) * Math.cos(lift) * reach;
      const bz = from.z + Math.sin(lift) * reach;
      if (rad < 9 || (bz + rad) * kz > gooCeiling(w, h, clamp(bx, 0, w))) continue;
      body.push(add(bx, from.y + Math.sin(turn) * Math.cos(lift) * reach, bz, rad));
    }
    x += (root.r0 * 1.45 + 26 * scale) * (0.8 + 0.55 * r());
  }

  const goo: Goo = {
    w, h, scale, view, time: 0,
    pool: poolBalls, paint: [], stroke: null,
    pointer: { x: 0, y: 0, on: false, heat: 0 },
    balls: [],
  };
  stepGoo(goo, 0);
  return goo;
}

/** Tell the goo where the pointer is (screen coordinates), or that it has gone. */
export function pointGoo(g: Goo, x: number, y: number) {
  g.pointer.x = x;
  g.pointer.y = y;
  g.pointer.on = true;
}
export function unpointGoo(g: Goo) {
  g.pointer.on = false;
}

function addPaint(g: Goo, x: number, y: number, r0: number) {
  const { ky, kz } = g.view;
  // the ball sits on the ground under the pointer, so its dome is what the pointer touches
  g.paint.push({
    x,
    y: (y + 0.75 * r0 * kz) / ky,
    z: 0,
    r: 0,
    k: 1,
    r0,
    born: g.time,
    freeAt: g.time + GOO.linger,
    target: null,
    absorb: -1,
    size: 0,
  });
  if (g.stroke) Object.assign(g.stroke, { x, y, r: r0 });
  // too much paint: the oldest balls that are still whole start to go, where they are
  let whole = 0;
  for (const p of g.paint) if (p.absorb < 0) whole++;
  for (const p of g.paint) {
    if (whole <= GOO.maxPaint) break;
    if (p.absorb < 0) ((p.absorb = 0), whole--);
  }
}

export function strokeStart(g: Goo, x: number, y: number) {
  g.stroke = { x, y, r: GOO.brush * g.scale, first: g.paint.length };
  addPaint(g, x, y, GOO.brush * g.scale);
}

export function strokeMove(g: Goo, x: number, y: number) {
  const s = g.stroke;
  if (!s) return;
  // a fast pointer covers a lot of ground between events: fill the gap, with a thinner line
  for (let guard = 0; guard < 6; guard++) {
    const dx = x - s.x;
    const dy = y - s.y;
    const dist = Math.hypot(dx, dy);
    const r0 = clamp(GOO.brush - dist * 0.1, GOO.brushLeast, GOO.brush) * g.scale;
    const gap = (s.r + r0) * GOO.spacing;
    if (dist < gap) return;
    addPaint(g, s.x + (dx / dist) * gap, s.y + (dy / dist) * gap, r0);
  }
}

export function strokeEnd(g: Goo) {
  const s = g.stroke;
  if (!s) return;
  g.stroke = null;
  // let go almost together, first end first, so the line sags like something poured
  for (let i = s.first; i < g.paint.length; i++) {
    const p = g.paint[i];
    p.freeAt = Math.min(p.freeAt, g.time + GOO.hold + (i - s.first) * GOO.stagger);
  }
}

/** Advance by dt seconds and rebuild `g.balls`. Returns true while anything but breathing is going on. */
export function stepGoo(g: Goo, dt: number): boolean {
  const { ky, kz } = g.view;
  g.time += dt;
  const t = g.time;
  const balls = g.balls;
  balls.length = 0;

  const ptr = g.pointer;
  ptr.heat += ((ptr.on ? 1 : 0) - ptr.heat) * (1 - Math.exp(-dt / 0.3));
  if (!ptr.on && ptr.heat < 0.003) ptr.heat = 0;

  for (const p of g.pool) {
    p.swell *= Math.exp(-dt / GOO.settle);
    // goo near the pointer swells towards it
    let lean = 0;
    if (ptr.heat > 0) {
      const dx = p.x - ptr.x;
      const dy = p.y * ky - p.z * kz - ptr.y;
      lean = GOO.lean * ptr.heat * Math.exp(-(dx * dx + dy * dy) / (GOO.reach * GOO.reach));
    }
    p.r = (p.r0 + p.swell) * (1 + 0.045 * Math.sin(t * p.rate + p.phase) + lean);
    p.x = p.x0 + 7 * g.scale * Math.sin(t * p.rate * 0.6 + p.phase * 1.7);
    p.k = p.r * GOO.blend;
    balls.push(p);
  }

  for (let i = g.paint.length - 1; i >= 0; i--) {
    const p = g.paint[i];
    let size = smooth((t - p.born) / 0.3);

    if (t >= p.freeAt || p.absorb >= 0) {
      // the nearest goo, by how far its surface is along the ground
      let q: PoolBall | null = p.target;
      let gap = Infinity;
      if (!q && p.absorb < 0) {
        for (const c of g.pool) {
          const d = Math.hypot(c.x - p.x, c.y - p.y) - c.r * 0.8;
          if (d < gap) ((gap = d), (q = c));
        }
      }
      // slide down the screen, picking up speed, and drift sideways to goo that is off to one side
      const speed = (GOO.slow + (GOO.fast - GOO.slow) * smooth((t - p.freeAt) / 1.3)) * (p.absorb >= 0 ? 0.4 : 1);
      p.y += (speed * dt) / ky;
      if (q) {
        const dx = q.x - p.x;
        if (Math.abs(dx) > q.r * 0.5) p.x += Math.sign(dx) * Math.min(Math.abs(dx), speed * 0.4 * dt);
      }
      if (p.absorb < 0 && (gap < 0 || p.y * ky > g.h + p.r0)) {
        p.absorb = 0;
        p.target = q;
      }
      if (p.absorb >= 0) {
        p.absorb += dt / (q ? GOO.absorb : GOO.absorb * 0.4); // paint dropped for room goes faster
        size *= 1 - smooth(p.absorb);
        if (q) {
          const lost = Math.max(0, p.size - size) * p.r0;
          q.swell = Math.min(q.r0 * 0.5, q.swell + lost * GOO.give);
          q.r0 = Math.min(q.rMax, q.r0 + lost * GOO.keep);
        }
      }
    }

    if (p.absorb >= 1) {
      g.paint.splice(i, 1);
      if (g.stroke && i < g.stroke.first) g.stroke.first--; // keep the stroke's start index right
      continue;
    }
    p.size = size;
    p.r = p.r0 * size;
    p.z = p.r * 0.45;
    p.k = Math.max(3, p.r * GOO.blend);
    if (p.r >= 1.5) balls.push(p);
  }
  return g.paint.length > 0 || ptr.heat > 0.003;
}

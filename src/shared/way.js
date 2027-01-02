// way.js: who may stand where, and how to get there. One part for every mover: player, crowd, caravans, donkeys, flocks, riders.
// Solid are: walls (valid() and height()), things (goods, trees, boulders, people who stand: each place hands in its own), and bodies (all who move).
//   __way.things(id, list)   what stands still in a place; null takes it away. An item: { shape, x, y, z, m }, m = the model's two ground axes in the world [xU, xW, zU, zW]
//   __way.people(id, list)   people who stand still: [{ x, y, z }]
//   __way.movers(id, f)      f(add) is asked once a step for all who move: add(who, r, [places along the body, metres forward], heading)
//   __way.put(id, x, z, r, y) one body, by hand; it holds for one second
//   __way.free(x, z, y, r, self)   may a body of radius r stand here
//   __way.step(q, x, z, r)   moves q to x, z, or beside what is in the way, or not at all; gives the metres walked
//   __way.mend(points, r)    a road or a lane with every blocked stretch led round (a generator)
//   __way.ask(a, b, r, done)  the same through the streets, sought a little in every frame (__way.think): done(points or null). False: too many are asking.
//   __way.route(a, b, r)     a way round everything that stands still: [[x, z], ...] or null.   __way.aim(q, x, z, r) walks one: the next point to make for
(() => { 'use strict';
const C = 0.2, H4 = 4, key = (i, j) => i * 65536 + j, layers = new Map(), sources = new Map(), hand = new Map(); let quiet = 0, layerList = null; // the layers as a list, kept until one is added or taken away: inThings is asked for every step of every walker
const W = window.__way = { version: 0, stats: { steps: 0, routes: 0, nodes: 0 } };
const now = () => typeof time === 'number' ? time : performance.now() / 1000;

// ---------- walls: the one place that asks the land and the city. The ground part (shared/ground.js) will answer here
const RING = [0, 1, 2, 3, 4, 5, 6, 7].map(k => [Math.cos(k * Math.PI / 4), Math.sin(k * Math.PI / 4)]);
const level = (x, z, y) => height(x, z, y);
const wet = (x, z, y) => !!window.__seaAt && y < window.__seaAt(x, z) - 0.2; // nobody but the player wades deeper than the ankles; who stands in a boat stands above the water
function wall(x, z, y, r) { if (wet(x, z, y)) return true; quiet++; let hit = !valid(x, z, y, Math.min(r, 0.42)); if (!hit && r > 0.45) for (const [a, b] of RING) if (!valid(x + a * (r - 0.4), z + b * (r - 0.4), y, 0.4)) { hit = true; break; } quiet--; return hit; }
W.wall = wall;

// ---------- things: the outline of a model as a grid of small squares, each with its lowest and highest point
W.disc = (r, hi = 2, lo = 0) => ({ r, R: r, lo, hi });
W.shapeOf = (P, I, { from = 0, to = I ? I.length : P.length / 3, s = 1, keep } = {}) => { const cells = new Map(); let R = 0;
  const mark = (x, y, z) => { if (y < 0.12 || y > 2.2 || keep && !keep(x, y, z)) return; const k = key(Math.floor(x / C), Math.floor(z / C)), c = cells.get(k); if (c) { if (y < c[0]) c[0] = y; if (y > c[1]) c[1] = y; } else { cells.set(k, [y, y]); R = Math.max(R, Math.hypot(x, z) + C); } };
  for (let i = from; i + 2 < to; i += 3) { const [a, b, c] = [0, 1, 2].map(j => (I ? I[i + j] : i + j) * 3), v = o => [P[o] * s, P[o + 1] * s, P[o + 2] * s], A = v(a), B = v(b), D = v(c), L = Math.max(...[[A, B], [B, D], [D, A]].map(([p, q]) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]))), n = Math.min(60, Math.ceil(L / 0.15));
    if (Math.max(A[1], B[1], D[1]) < 0.12 || Math.min(A[1], B[1], D[1]) > 2.2) continue;
    for (let u = 0; u <= n; u++) for (let w = 0; w <= n - u; w++) { const e = u / n, f = w / n, g = 1 - e - f; mark(A[0] * g + B[0] * e + D[0] * f, A[1] * g + B[1] * e + D[1] * f, A[2] * g + B[2] * e + D[2] * f); } }
  return { cells, R }; };
W.things = (id, list, passing) => { layers.delete(id); layerList = null; nearby.clear(); if (!passing) W.version++; /* passing: things that come and go with the player, such as boulders */ if (!list || !list.length) return; const L = { bins: new Map(), x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9, n: list.length };
  for (const t of list) { if (t.shape.cells && !t.shape.cells.size) continue; const m = t.m || [1, 0, 0, 1], det = m[0] * m[3] - m[1] * m[2] || 1, k = Math.sqrt(Math.abs(det)), R = t.shape.R * Math.max(Math.hypot(m[0], m[2]), Math.hypot(m[1], m[3])), q = { s: t.shape, x: t.x, y: t.y, z: t.z, R, k, a: m[3] / det, b: -m[1] / det, c: -m[2] / det, d: m[0] / det, who: t.who };
    L.x0 = Math.min(L.x0, t.x - R); L.x1 = Math.max(L.x1, t.x + R); L.z0 = Math.min(L.z0, t.z - R); L.z1 = Math.max(L.z1, t.z + R);
    for (let i = Math.floor((t.x - R) / H4); i <= Math.floor((t.x + R) / H4); i++) for (let j = Math.floor((t.z - R) / H4); j <= Math.floor((t.z + R) / H4); j++) { const g = i * 65536 + j, b = L.bins.get(g); b ? b.push(q) : L.bins.set(g, [q]); } }
  layers.set(id, L); };
// does a tree stand there? Asked by the stones of the open land, so that no trunk grows out of a wall or a boulder
W.tree = (x, z, r) => { for (const [id, L] of layers) { if (!/^(trees|plants|orchard|city trees)/.test(id) || x + r < L.x0 || x - r > L.x1 || z + r < L.z0 || z - r > L.z1) continue; for (let i = Math.floor((x - r) / H4); i <= Math.floor((x + r) / H4); i++) for (let j = Math.floor((z - r) / H4); j <= Math.floor((z + r) / H4); j++) for (const q of L.bins.get(i * 65536 + j) || []) if (Math.hypot(x - q.x, z - q.z) < r + q.R) return true; } return false; };
W.people = (id, list) => W.things('people ' + id, list && list.map(q => ({ shape: FOLK, x: q.x, y: q.y, z: q.z, who: q }))); const FOLK = W.disc(0.2, 1.7);
// Most queries during a walk revisit the same few streets. Cache only the
// candidate layers, never collision results (a stationary person can wake up).
const nearby = new Map();
function localLayers(x, z, r) {
  const all = layerList || (layerList = [...layers.values()]);
  if (r > 2 || all.length < 12) return all;
  const i = Math.floor(x / 32), j = Math.floor(z / 32), id = key(i, j);
  let list = nearby.get(id);
  if (!list) {
    const X = i * 32, Z = j * 32;
    list = all.filter(L => L.x1 >= X - 2 && L.x0 <= X + 34 && L.z1 >= Z - 2 && L.z0 <= Z + 34);
    if (nearby.size >= 256) nearby.clear();
    nearby.set(id, list);
  }
  return list;
}
// how deep a body of radius r stands in the things here; 0 = clear of them
function inThings(x, z, y, r) { let deep = 0; const list = localLayers(x, z, r); for (let li = 0; li < list.length; li++) { const L = list[li]; if (x + r < L.x0 || x - r > L.x1 || z + r < L.z0 || z - r > L.z1) continue;
    const i0 = Math.floor((x - r) / H4), i1 = Math.floor((x + r) / H4), j0 = Math.floor((z - r) / H4), j1 = Math.floor((z + r) / H4);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const b = L.bins.get(i * 65536 + j); if (b) for (const q of b) { if (q.who && q.who.woke) continue; /* he left his place (npc.js) */ const dx = x - q.x, dz = z - q.z, far = q.R + r, d2 = dx * dx + dz * dz; if (d2 > far * far) continue; const s = q.s, up = y - q.y;
          if (!s.cells) { if (s.hi > up + 0.3 && s.lo < up + 1.7) deep = Math.max(deep, far - Math.sqrt(d2)); continue; }
          const u = q.a * dx + q.b * dz, w = q.c * dx + q.d * dz, e = r / q.k, n0 = Math.floor((u - e) / C), n1 = Math.floor((u + e) / C), m0 = Math.floor((w - e) / C), m1 = Math.floor((w + e) / C);
          for (let n = n0; n <= n1; n++) for (let m = m0; m <= m1; m++) { const c = s.cells.get(key(n, m)); if (!c || c[1] <= up + 0.3 || c[0] >= up + 1.7) continue; const h = e + 0.05 - Math.hypot(u - (n + 0.5) * C, w - (m + 0.5) * C); if (h > 0) deep = Math.max(deep, h * q.k); } } } }
  return deep; }
W.thing = (x, z, y, r) => !quiet && inThings(x, z, y, Math.min(r, 0.45)) > 0; // asked by valid()

// ---------- bodies: everyone who moves, gathered once for every step of time
// Stable registration order lets successive steps reuse contact records.
// Never mutate a record: callers may still hold a previous result.
const contacts = [], squares = [], nextContact = [];
let bins = new Map(), at = -1; const bk = (x, z) => Math.floor(x / 2) * 65536 + Math.floor(z / 2);
W.movers = (id, f) => { f ? sources.set(id, f) : sources.delete(id); };
W.put = (id, x, z, r, y) => { hand.set(id, { x, z, y: y ?? level(x, z), r, until: now() + 1 }); };
function gather() { const t = now(); if (t === at) return; at = t; bins = new Map(); let count = 0;
  const add = (o, r, along, head) => { if (!along) return one(o, r, 0, 0); const s = Math.sin(head), c = -Math.cos(head); for (const f of along) one(o, r, s * f, c * f); };
  const one = (o, r, dx, dz) => {
    squares[count] = bk(o.x + dx, o.z + dz);
    let v = contacts[count];
    if (!v || v.o !== o || v.r !== r || v.dx !== dx || v.dz !== dz)
      contacts[count] = v = { o, r, dx, dz };
    count++;
  };
  for (const f of sources.values()) f(add); for (const [id, o] of hand) o.until < t ? hand.delete(id) : one(o, o.r, 0, 0);
  contacts.length = count;
  // Link from the back so that each square visits movers in registration
  // order, without allocating an array per occupied square every tick.
  for (let i = count - 1; i >= 0; i--) {
    const k = squares[i];
    nextContact[i] = bins.get(k) ?? -1;
    bins.set(k, i);
  }
}
W.gather = gather;
// calls f(body, distance between the two edges) for the bodies whose edge is nearer than r
function near(x, z, y, r, self, f, soft) { /* soft: a call to make room, seen only by who can step aside; rope: the player may duck under it */ gather(); const i = Math.floor(x / 2), j = Math.floor(z / 2), n = r > 1.2 ? Math.ceil((r + 0.8) / 2) : 1; for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) { const first = bins.get((i + a) * 65536 + j + b);
    for (let index = first; index >= 0; index = nextContact[index]) {
      const v = contacts[index], o = v.o; if (o === self || o.soft && !soft || Math.abs((o.y ?? y) - y) > 1.6 || self && (o.pal === self || self.pal === o || o.rider === self || self.pass || o.rope && self === p)) continue; const ex = x - o.x - v.dx, ez = z - o.z - v.dz, rr = v.r + r, d2 = ex * ex + ez * ez; if (d2 < rr * rr) f(v, Math.sqrt(d2) - rr); } } } // squared first: most bodies near by do not touch, and hypot is dear
function inBodies(x, z, y, r, self) { let deep = 0; near(x, z, y, r, self, (v, d) => { if (-d > deep) deep = -d; }); return deep; }
W.near = near; W.bodies = inBodies; W.depth = (x, z, y, r, self) => Math.max(inThings(x, z, y, r), inBodies(x, z, y, r, self));
W.free = (x, z, y, r = 0.25, self = null) => !wall(x, z, y, r) && !W.depth(x, z, y, r, self);

// ---------- one step. Straight on if it is clear, else along what stands there; who already stands in something may only come out of it
const TURN = [0, 0.45, -0.45, 0.9, -0.9, 1.35, -1.35, 1.9, -1.9];
W.step = (q, x, z, r = 0.25, up = 0.51) => { const dx = x - q.x, dz = z - q.z, d = Math.sqrt(dx * dx + dz * dz); if (d < 1e-6) return 0; W.stats.steps++;
  const y = q.y, t0 = inThings(q.x, q.z, y, r), b0 = inBodies(q.x, q.z, y, r, q), tight = wall(q.x, q.z, y, Math.min(r, 0.25)), stuck = tight && wall(q.x, q.z, y, 0.1), sd = q.side || 1;
  for (const a0 of TURN) { const a = a0 * sd, k = a ? Math.max(0.35, Math.cos(a)) : 1, c = Math.cos(a) * k, s = Math.sin(a) * k, X = q.x + dx * c - dz * s, Z = q.z + dx * s + dz * c, h = level(X, Z, y); if (h == null || Math.abs(h - y) > up) continue;
    if (!stuck && wall(X, Z, h, tight ? 0.1 : r)) continue; const t = inThings(X, Z, h, r); if (t > 0 && t >= t0) continue; const b = inBodies(X, Z, h, r, q); if (b > 0 && b >= b0) continue;
    if (a0) q.side = a0 < 0 ? -sd : sd; q.x = X; q.z = Z; return d * k; }
  return 0; };
// who is pressed by a body steps aside, if there is room. Gives how deep the two still are in each other
W.aside = (q, r = 0.25, most = 0.05) => { let px = 0, pz = 0, m = 0; near(q.x, q.z, q.y, r, q, (v, d) => { const o = v.o, dx = q.x - o.x - v.dx, dz = q.z - o.z - v.dz, l = Math.sqrt(dx * dx + dz * dz) || 0.01; px -= dx / l * d; pz -= dz / l * d; m = Math.max(m, -d); }, true); const l = Math.sqrt(px * px + pz * pz), k = l > most ? most / l : 1; if (l > 1e-4) W.step(q, q.x + px * k, q.z + pz * k, r); return m; };
// the nearest place with room for a body, within so many metres; null if there is none
W.room = (x, z, y, r = 0.3, far = 8, self = null) => { for (let d = 0; d <= far; d += 0.5) for (let k = 0, n = d ? Math.ceil(d * 8) : 1; k < n; k++) { const a = k / n * 6.2832, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, h = level(X, Z, y); if (h != null && Math.abs(h - y) < 0.5 + d * 0.5 && W.free(X, Z, h, r, self)) return [X, Z, h]; } return null; };

// ---------- the way round: A* over squares of g metres; near a wall it costs more, so the way keeps to the middle of a lane
const still = (x, z, y, r) => wall(x, z, y, r) || inThings(x, z, y, r) > 0;
W.still = still; const tight = (x, z, y, r) => { for (let k = 0; k < 8; k += 2) if (still(x + RING[k][0] * (r - 0.3), z + RING[k][1] * (r - 0.3), y, 0.3)) return true; return false; };
W.line = (a, b, r = 0.25, y = level(a[0], a[1], a[2] ?? 1e4)) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / Math.max(0.25, Math.min(0.6, r))); for (let i = 1; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n, h = level(x, z, y); if (h == null || Math.abs(h - y) > 0.51 || still(x, z, h, r)) return false; y = h; } return true; };
// a generator, so that a long way can be sought a little in every frame. o: { g: square, most: squares looked at, wide: radius it would rather have, grade }
W.seek = function* (a, b, r = 0.3, o = {}) { const g = o.g || 0.5, most = o.most || 6000, wide = o.wide || r + 0.5, rise = g * (o.grade || 0.9) + 0.06, y0 = level(a[0], a[1], a[2] ?? 1e4); if (y0 == null) return null; W.stats.routes++;
  const seen = new Map(), heap = [], I = Math.round((b[0] - a[0]) / g), J = Math.round((b[1] - a[1]) / g), H = (i, j) => { const u = Math.abs(i - I), v = Math.abs(j - J); return (Math.max(u, v) + 0.414 * Math.min(u, v)) * g * (o.haste || 1.1); };
  const push = q => { const n = { f: q.f, q }; let i = heap.push(n) - 1; while (i) { const p = i - 1 >> 1; if (heap[p].f <= n.f) break; heap[i] = heap[p]; i = p; } heap[i] = n; }, pop = () => { const t = heap[0], n = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1].f < heap[c].f) c++; if (heap[c].f >= n.f) break; heap[i] = heap[c]; i = c; } heap[i] = n; } return t.q; };
  const s = { i: 0, j: 0, y: y0, c: 0, f: H(0, 0), up: null, w: 1 }; seen.set(key(0, 0), s); push(s); let left = most, end = null;
  while (heap.length && left-- > 0) { const n = pop(); if (n.shut) continue; n.shut = true; W.stats.nodes++; if (n.i === I && n.j === J) { end = n; break; } if ((left & 63) === 0) yield;
    for (let e = 0; e < 8; e++) { const i = n.i + (e < 3 ? 1 : e < 5 ? 0 : -1), j = n.j + [1, 0, -1, 1, -1, 1, 0, -1][e], k = key(i, j); let q = seen.get(k); if (q && q.shut) continue;
      if (!q) { const x = a[0] + i * g, z = a[1] + j * g, C0 = o.cells, ck = C0 && key(Math.round(x / g), Math.round(z / g)); let c0 = C0 && C0.get(ck); if (!c0) { const y = level(x, z, n.y); c0 = { y, w: y == null || still(x, z, y, r) ? 0 : tight(x, z, y, wide) ? 2.4 : 1 }; if (C0) C0.set(ck, c0); } q = { i, j, y: c0.y, c: 1e9, f: 0, up: null, w: c0.w }; if (!q.w) q.shut = true; seen.set(k, q); if (q.shut) continue; }
      const dy = Math.abs(q.y - n.y); if (dy > rise * (i !== n.i && j !== n.j ? 1.414 : 1)) continue; const c = n.c + (i !== n.i && j !== n.j ? 1.414 : 1) * g * q.w + dy * 3; if (c < q.c) { q.c = c; q.up = n; q.f = c + H(i, j); push(q); } } }
  if (!end) return null; const P = []; for (let n = end; n; n = n.up) P.push([a[0] + n.i * g, a[1] + n.j * g, n.y]); P.reverse();
  // the corners of the squares are pulled straight where the straight line is clear and does not hug a wall
  const out = [P[0]]; for (let i = 0; i < P.length - 1;) { let k = i + 1; for (let d = 2; i + d < P.length && d < (o.pull || 60); d++) if (W.line(P[i], P[i + d], r + (wide - r) * 0.5, P[i][2])) k = i + d; out.push(P[k]); i = k; yield; } out[out.length - 1] = [b[0], b[1], end.y]; return out; };
W.route = (a, b, r, o) => { const it = W.seek(a, b, r, o); let v; do v = it.next(); while (!v.done); return v.value; };
// ways through the streets, for errands: squares of 1 m, and what was once looked at is remembered for everybody until something is built or the player is elsewhere
let streets = new Map(), built = -1, home = [0, 0]; const asked = [];
const corner = (x, z, y, r) => { let m = null, d = 9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const u = Math.round(x) + i, v = Math.round(z) + j, l = Math.hypot(u - x, v - z), h = level(u, v, y); if (l < d && h != null && Math.abs(h - y) < 1 && !still(u, v, h, r) && W.line([u, v, h], [x, z], 0.2, h)) { d = l; m = [u, v, h]; } } return m; };
W.street = function* (a, b, r = 0.27) { if (built !== W.version || streets.size > 60000 || Math.hypot(a[0] - home[0], a[1] - home[1]) > 400) { streets = new Map(); built = W.version; home = a; } const A = corner(a[0], a[1], a[2], r), B = A && corner(b[0], b[1], b[2] ?? level(b[0], b[1], a[2]), r); if (!B) return null; yield; const p = yield* W.seek(A, B, r, { g: 1, cells: streets, most: 8000, wide: 0.6, pull: 14, grade: 0.45 }); if (p) p.push([b[0], b[1]]); return p; };
W.ask = (a, b, r, done, first) => { if (asked.length > 7 && !first) return false; asked[first ? 'unshift' : 'push']({ it: W.street(a, b, r), done }); return true; };
W.think = (ms) => { const end = performance.now() + ms; while (asked.length) { const q = asked[0]; let v; do v = q.it.next(); while (!v.done && performance.now() < end); if (!v.done) { asked.push(asked.shift()); return; } asked.shift(); q.done(v.value); if (performance.now() >= end) return; } };
// a line of points, freed of what stands on it: every stretch that is blocked for a body of radius r is walked round. Gives { p: points, cut: stretches with no way round }
const known = (x, z) => !(window.__regions && (x > 325 || x < -937 || z > 1550 || z < -980) && window.__regions.heightAt(x, z) == null);
W.mend = function* (P, r, o = {}) { const Q = [], cut = []; let y = 1e4; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[i + 1]; if (!b) { Q.push([a[0], a[1], i]); break; } const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 1)); for (let k = 0; k < n; k++) Q.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, k ? -1 : i]); }
  const memo = new Map(), snap = (q, e, g) => { let m = null, d = 9; for (const u of [Math.floor(q[0] / g) * g, Math.ceil(q[0] / g) * g]) for (const v of [Math.floor(q[1] / g) * g, Math.ceil(q[1] / g) * g]) { const l = Math.hypot(u - q[0], v - q[1]); if (l < d && !still(u, v, level(u, v, 1e4), e)) { d = l; m = [u, v]; } } return m; };
  function* pocket(q, e, cells, g) { // a spot closed in on all sides is found out quickly, before the long search
    const seen = new Set([key(q[0] / g, q[1] / g)]), L = [[q[0], q[1], level(q[0], q[1], 1e4)]]; for (let i = 0; i < L.length; i++) { if (L.length > 500) return false; const n = L[i]; for (const [u, v] of [[g, 0], [-g, 0], [0, g], [0, -g]]) { const x = n[0] + u, z = n[1] + v, k = key(x / g, z / g); if (seen.has(k)) continue; seen.add(k); let c = cells.get(k); if (!c) { const y = level(x, z, n[2]); cells.set(k, c = { y, w: y == null || still(x, z, y, e) ? 0 : tight(x, z, y, e * 2) ? 2.4 : 1 }); } if (c.w && Math.abs(c.y - n[2]) < 0.55 * g + 0.06) L.push([x, z, c.y]); } if (i % 64 === 63) yield; } return true; }
  let bad = 0; for (let i = 0; i < Q.length; i++) { const q = Q[i]; if (known(q[0], q[1])) { const h = level(q[0], q[1], 1e4); q.b = h == null || still(q[0], q[1], h, r); if (q.b) bad++; } if (i % 24 === 23) yield; }
  if (!bad) return { p: P, cut, same: true }; const out = [], keep = (i) => { if (Q[i][2] >= 0) { const q = [Q[i][0], Q[i][1]]; q.at = i; out.push(q); } };
  for (let i = 0; i < Q.length;) { if (!Q[i].b) { keep(i++); continue; } let j = i; while (j < Q.length) { while (j < Q.length && Q[j].b) j++; let k = j; while (k < Q.length && k < j + 12 && !Q[k].b) k++; if (k < j + 12 && k < Q.length) j = k; else break; } // clear bits shorter than 12 m belong to the same detour
    let a = i - 1, b = j; while (a > 0 && i - a < 5 && !Q[a - 1].b) a--; while (b < Q.length - 1 && b - j < 5 && !Q[b + 1].b) b++;
    if (a < 0 || b >= Q.length) { cut.push([i, j]); i = j; continue; } // the line begins or ends inside a house: that end is left off
    let w = null; const shutIn = new Set(); for (let far = 0; far < 6 && !w; far++) { // a clear spot may be a closed yard: then the detour begins earlier and ends later
      if (far) { const d = 15 * 2 ** (far - 1), a0 = a, b0 = b; a = Math.max(0, a - d); while (a > 0 && Q[a].b) a--; b = Math.min(Q.length - 1, b + d); while (b < Q.length - 1 && Q[b].b) b++; if (Q[a].b) a = a0; if (Q[b].b) b = b0; if (a === a0 && b === b0) break; }
      for (const e of o.radii || [r]) { const g = b - a > 140 && e > 0.7 ? 2 : 1, id = e + ' ' + g, cells = memo.get(id) || memo.set(id, new Map()).get(id), A = snap(Q[a], e, g), B = snap(Q[b], e, g); if (!A || !B) continue; const ka = id + ' ' + A, kb = id + ' ' + B; // a long way round is sought in squares of 2 m
        if (shutIn.has(ka) || shutIn.has(kb)) continue; if (yield* pocket(A, e, cells, g)) { shutIn.add(ka); continue; } if (yield* pocket(B, e, cells, g)) { shutIn.add(kb); continue; }
        w = yield* W.seek(A, B, e, { g, cells, most: 30000, wide: r * 2, grade: 0.55, haste: 1.35, ...o }); if (w) break; } }
    while (out.length && out[out.length - 1].at >= a) out.pop();
    if (w) for (const v of w) { const q = [v[0], v[1]]; q.round = true; q.at = a; out.push(q); } else { cut.push([i, j]); a = i - 1; b = j; while (out.length && out[out.length - 1].at >= a) out.pop(); const q = [Q[a][0], Q[a][1]], e = [Q[b][0], Q[b][1]]; q.at = a; e.at = b; e.jump = true; out.push(q, e); } i = b + 1; yield; }
  return { p: out, cut }; };
// the same for somebody who walks the line itself: one point to a metre, and the corners of the detours made round. Gives the clear pieces of the line
const even = (P) => { if (P.length < 2) return P.slice(); const o = []; let left = 0; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (; left < L; left++) { const q = [a[0] + (b[0] - a[0]) * left / L, a[1] + (b[1] - a[1]) * left / L]; q.round = a.round || b.round; o.push(q); } left -= L; } const e = P[P.length - 1], l = o[o.length - 1]; if (!l || Math.hypot(e[0] - l[0], e[1] - l[1]) > 0.5) o.push([e[0], e[1]]); return o; };
W.path = function* (P, r, o) { const m = yield* W.mend(P, r, o); if (m.same) return { pieces: [even(P)], same: true }; const pieces = [[]]; for (const q of m.p) { if (q.jump) pieces.push([]); pieces[pieces.length - 1].push(q); }
  for (let i = 0; i < pieces.length; i++) { let Q = even(pieces[i]); if (Q.length > 4) { const soft = Q.map((_, k) => k > 1 && k < Q.length - 2 && [-3, -2, -1, 0, 1, 2, 3].some(d => Q[k + d] && Q[k + d].round)); for (let n = 0; n < 24; n++) { for (let k = 2; k < Q.length - 2; k++) if (soft[k]) { const x = (Q[k - 1][0] + Q[k][0] * 2 + Q[k + 1][0]) / 4, z = (Q[k - 1][1] + Q[k][1] * 2 + Q[k + 1][1]) / 4; if (!still(x, z, level(x, z, 1e4), r)) { Q[k][0] = x; Q[k][1] = z; } } yield; } Q = even(Q); } pieces[i] = Q; }
  return { pieces: pieces.filter(q => q.length > 1) }; };
W.aim = (q, x, z, r = 0.28) => { let w = q.way; if (w && ((w.x - x) * (w.x - x) + (w.z - z) * (w.z - z) > 0.64 || !w.p.length)) w = q.way = null; if (!w) return [x, z]; while (w.p.length && (w.p[0][0] - q.x) * (w.p[0][0] - q.x) + (w.p[0][1] - q.z) * (w.p[0][1] - q.z) < 0.1225) w.p.shift(); return w.p.length ? w.p[0] : [x, z]; };
// seconds since somebody last came nearer to the point he makes for: whoever slides to and fro before a step is moving, but gets nowhere
W.vain = (q, w, l, dt) => { if (q.mx !== w[0] || q.mz !== w[1] || l < q.least - 0.08) { q.mx = w[0]; q.mz = w[1]; q.least = l; return q.lame = 0; } return q.lame = (q.lame || 0) + dt; };
W.lost = (q, x, z, r = 0.28) => { const t = now(), a = [q.x, q.z, q.y]; if (q.lostAt > t - 4 || asked.length > 7) return false; q.lostAt = t; // true: a way is being sought, first through the streets, then in small squares
  asked.push({ it: (function* () { return (r < 0.3 && (yield* W.street(a, [x, z]))) || (yield* W.seek(a, [x, z], r, { most: 1500 })); })(), done: (p) => { if (p) q.way = { x, z, p }; } }); return true; };
})();

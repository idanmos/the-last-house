// The two larger vessels of the game, each built once in code: 'ship', a merchantman 24 m long, and 'coaster', an open cargo boat 12 m long. Others of their kind are the same one, larger or smaller.
// After the wrecks of Kyrenia, La Madrague de Giens and Ma'agan Mikhael and the harbour relief of Torlonia: a round hull with wales and a painted band under the rail, a stern post like the neck of a goose,
// one broad sail on a mast before the middle, a small raked one over the bow, and a steering oar on each quarter. Colours are for Three: linear.
// __ship(kind) = { ...measures, part(THREE, name) }. Axes: x toward the bow, y up from the water line, z to the right. Parts: hull, ropes, rudder, yard, furled, sail; wood and cloth put them together for a ship that lies at the quay.
(() => { 'use strict';
const PI = Math.PI, c = (r, g, b) => [r, g, b].map((v) => Math.pow(v / 255, 2.2)), mul = (a, k) => a.map((v) => v * k), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const PITCH = c(46, 38, 34), PLANK = c(134, 96, 62), LIGHT = c(176, 146, 106), DARK = c(92, 66, 44), RED = c(150, 52, 38), OCHRE = c(196, 148, 66), WHITE = c(226, 216, 196), ROPE = c(160, 138, 100), LINEN = c(236, 224, 196), SEAM = c(198, 176, 138), CLAYS = [c(176, 116, 80), c(192, 140, 100), c(158, 104, 74)];
let low = false; // low: the same vessel for seeing from afar, with far fewer corners
let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
class Part { // corners, colours and faces, put together piece by piece
  constructor() { this.P = []; this.K = []; this.I = []; }
  sheet(rows, col, flip) { const o = this.P.length / 3, m = rows[0].length; rows.forEach((R, i) => R.forEach((q, j) => { this.P.push(...q); this.K.push(...(typeof col === 'function' ? col(i, j) : col)); })); for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j + 1 < m; j++) { const a = o + i * m + j, b = a + 1, d = a + m, e = d + 1; this.I.push(...(flip ? [a, d, b, b, d, e] : [a, b, d, b, e, d])); } }
  bend(pts, r, col, n = 7) { if (low) return this.tube(pts, r, typeof col === 'function' ? (i) => col(i) : col); const m = pts.length, at = (A, i) => A[Math.max(0, Math.min(m - 1, i))], cat = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))), P = [], R = [], K = []; for (let i = 0; i < (m - 1) * 3 + 1; i++) { const s = Math.min(m - 2, Math.floor(i / 3)), t = i / 3 - s; P.push(pts[0].map((_, k) => cat(at(pts, s - 1)[k], at(pts, s)[k], at(pts, s + 1)[k], at(pts, s + 2)[k], t))); R.push(at(r, s) + (at(r, s + 1) - at(r, s)) * t); K.push(typeof col === 'function' ? col(s + t) : col); } this.tube(P, R, (i) => K[Math.min(i, K.length - 1)], n); } // the same through a smooth curve
  tube(pts, r, col, n = 6) { // a spar, a post or a rope through these points; r = one radius or one for each point
    if (low) n = 3;
    const R = (i) => Array.isArray(r) ? r[i] : r, rows = pts.map((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = a.map((v, k) => b[k] - v), l = Math.hypot(...d) || 1, t = d.map((v) => v / l), u0 = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], v = [t[1] * u0[2] - t[2] * u0[1], t[2] * u0[0] - t[0] * u0[2], t[0] * u0[1] - t[1] * u0[0]], vl = Math.hypot(...v), V = v.map((x) => x / vl), U = [V[1] * t[2] - V[2] * t[1], V[2] * t[0] - V[0] * t[2], V[0] * t[1] - V[1] * t[0]]; return Array.from({ length: n + 1 }, (_, j) => { const a = j / n * PI * 2; return q.map((x, k) => x + R(i) * (Math.cos(a) * V[k] + Math.sin(a) * U[k])); }); });
    this.sheet(rows, col); if (n > 4) for (const [i, f] of [[0, 1], [rows.length - 1, 0]]) this.sheet([rows[i].map(() => pts[i]), rows[i]], col, !f); }
  box(x0, x1, y0, y1, z0, z1, col, top = col) { const q = (a, b, d, e, k) => this.sheet([[a, b], [d, e]], k); q([x0, y1, z0], [x0, y1, z1], [x1, y1, z0], [x1, y1, z1], top); q([x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1], col); q([x1, y0, z0], [x0, y0, z0], [x1, y1, z0], [x0, y1, z0], col); q([x1, y0, z1], [x1, y0, z0], [x1, y1, z1], [x1, y1, z0], mul(col, 0.9)); q([x0, y0, z0], [x0, y0, z1], [x0, y1, z0], [x0, y1, z1], mul(col, 0.8)); }
  jar(x, y, z, h, lean, turn, col) { if (low) return; const S = [[0.02, 0], [0.12, 0.16], [0.2, 0.42], [0.2, 0.62], [0.08, 0.78], [0.06, 0.94], [0.085, 1]], cl = Math.cos(lean), sl = Math.sin(lean); this.sheet(S.map(([r, v]) => Array.from({ length: 9 }, (_, j) => { const a = j / 8 * PI * 2, u = Math.cos(a) * r * h, w = Math.sin(a) * r * h, X = u * cl + v * h * sl; return [x + X * Math.cos(turn) - w * Math.sin(turn), y + v * h * cl - u * sl, z + X * Math.sin(turn) + w * Math.cos(turn)]; })), (i) => mul(col, 0.7 + 0.05 * i)); }
  geo(THREE) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.K, 3)); g.setAttribute('aTop', new THREE.Float32BufferAttribute(new Float32Array(this.P.length / 3), 1)); g.setIndex(this.I); g.computeVertexNormals(); if (this.soft) { const N = g.attributes.normal, by = new Map(), key = (i) => `${Math.round(this.P[i * 3] * 200)},${Math.round(this.P[i * 3 + 1] * 200)},${Math.round(this.P[i * 3 + 2] * 200)}`; for (let i = 0; i < N.count; i++) { const k = key(i), v = by.get(k) || by.set(k, [0, 0, 0]).get(k); v[0] += N.getX(i); v[1] += N.getY(i); v[2] += N.getZ(i); } for (let i = 0; i < N.count; i++) { const v = by.get(key(i)), l = Math.hypot(...v) || 1; N.setXYZ(i, v[0] / l, v[1] / l, v[2] / l); } } return g; } // soft: sheets that touch share their light
}
const KINDS = {
  // L, W: length and width; F: height of the rail in the middle; D: how deep the hull goes; rows: where the men with the long oars sit; seat: the steersman's bench
  ship: { L: 24, W: 7.2, F: 2.04, D: 3.1, lift: 0.085, mast: 1, top: 17.6, yard: 15, span: 8.4, foot: 5.2, seat: -7.4, poop: [-4.6, 3.05], rows: [6.5, -1.9], port: 0.2, inb: 1.75, band: RED },
  coaster: { L: 12, W: 3.2, F: 0.92, D: 0.85, lift: 0.075, mast: 0.7, top: 8.1, yard: 6.9, span: 3.7, foot: 2.1, seat: -4.25, poop: null, rows: [2.5, -1.5], port: 0.42, inb: 0.95, band: OCHRE }
};
function make(k) {
  const { L, W, F, D } = k, big = !!k.poop, H = L / 2, w = (t) => Math.max(0.02, Math.max(0, 1 - Math.abs(t) ** 2.6) ** 0.62) * W / 2, rail = (t) => F + L * k.lift * Math.abs(t) ** 2.4 * (t < 0 ? 1.25 : 1), keel = (t) => -D * (1 - Math.abs(t) ** 3.2) + Math.abs(t) ** 6 * F * 1.1;
  const wide = (t, q) => w(t) * Math.sin(q * PI / 2) ** 0.62 * (1 - 0.06 * Math.max(0, q - 0.9) * 10), high = (t, q) => keel(t) + (rail(t) - keel(t)) * q ** 1.5, at = (t, y) => { const q = Math.max(0, Math.min(1, (y - keel(t)) / (rail(t) - keel(t)))) ** (2 / 3); return wide(t, q); }; // half the width of the hull at this height
  const deck = (x) => big ? rail(x / H) * 0.55 + 0.15 : 0.36 + Math.max(0, Math.abs(x) / H - 0.55) * 0.9, hull = new Part(), ropes = new Part(), rudder = new Part(), yard = new Part(), furled = new Part(), sail = new Part(), T = Array.from({ length: low ? 9 : 19 }, (_, i, A, e = i / (low ? 8 : 18)) => Math.sin((e - 0.5) * PI) * 0.35 + (e * 2 - 1) * 0.65), Q = [0, 0.3, 0.45, 0.54, 0.62, 0.69, 0.75, 0.81, 0.87, 0.92, 1].filter((_, i) => !low || i % 3 === 0 || i > 8);
  // the planks, dark with pitch under water, and the painted band
  for (const s of [-1, 1]) {
    for (let j = 0; j + 1 < Q.length; j++) { const own = 0.8 + 0.2 * ((j * 7) % 5) / 4; hull.sheet(T.map((t) => [Q[j], Q[j] + (Q[j + 1] - Q[j]) * 0.12, Q[j + 1]].map((q) => [t * H, high(t, q), s * wide(t, q)])), (i, e) => mul(high(T[i], Q[j]) < 0.05 ? PITCH : j === Q.length - 2 ? k.band : PLANK, own * (e ? 1 : 0.55) * (0.94 + 0.06 * ((i * 5 + j * 3) % 4) / 3)), s > 0); } // strake by strake, with a dark seam below each
    const inner = T.slice(1, -1).map((t) => { const y0 = Math.min(deck(t * H), rail(t) - 0.05); return [0, 0.5, 1].map((e) => { const y = y0 + (rail(t) - y0) * e; return [t * H, y, s * Math.max(0.01, at(t, y) - 0.09)]; }); }); hull.sheet(inner, (i, j) => mul(DARK, [0.45, 0.75, 1][j]), s < 0);
    const line = (q, out = 0) => T.map((t) => [t * H, high(t, q), s * (wide(t, q) + out)]); hull.tube(line(1), big ? 0.1 : 0.055, DARK, 6); for (const q of big ? [0.8, 0.9] : [0.86]) hull.tube(line(q, 0.02), big ? 0.075 : 0.04, mul(DARK, 0.8), 5); // the rail and the wales
    if (big && !low) for (let i = 0; i < 15; i++) { const x = -3.8 + i * 0.95, y = deck(x); hull.box(x - 0.05, x + 0.05, y, rail(x / H), s > 0 ? at(x / H, y + 0.4) - 0.2 : -at(x / H, y + 0.4) + 0.06, s > 0 ? at(x / H, y + 0.4) - 0.06 : -at(x / H, y + 0.4) + 0.2, DARK); }
    const ex = 0.8, ey = big ? 2.7 : 1.05, r = big ? 0.3 : 0.15, eye = (R, col, out) => hull.sheet([0, 1].map((v) => Array.from({ length: 13 }, (_, j) => { const a = j / 12 * PI * 2, x = ex * H + v * R * 1.5 * Math.cos(a), y = ey + v * R * 0.8 * Math.sin(a); return [x, y, s * (at(x / H, y) + out)]; })), col, s < 0); eye(r, WHITE, 0.02); eye(r * 0.5, c(30, 34, 44), 0.035); // the eyes of the ship
  }
  // floor boards: each strip a little different
  { const X = T.map((t) => t * H).filter((x) => x > -H * 0.93 && x < H * 0.93), N = low ? 3 : big ? 22 : 11, half = (x) => Math.max(0.02, at(x / H, deck(x)) - 0.08); for (let j = 0; j < N; j++) { const a = -1 + 2 * j / N, b = -1 + 2 * (j + 1) / N, col = mul(LIGHT, 0.72 + 0.28 * rnd()); hull.sheet(X.map((x) => [[x, deck(x), a * half(x)], [x, deck(x), b * half(x)]]), (i, e) => mul(col, Math.abs(e ? b : a) > 0.95 ? 0.6 : e ? 1 : 0.8), false); } }
  // stem and stern post
  const bow = rail(1), end = rail(-1), z = L / 24; hull.bend([[H - 0.9 * z, bow - 1.7 * z, 0], [H - 0.05, bow - 0.5 * z, 0], [H + 0.5 * z, bow + 0.5 * z, 0], [H + 0.75 * z, bow + 1.15 * z, 0], [H + 0.45 * z, bow + 1.45 * z, 0], [H + 0.22 * z, bow + 1.15 * z, 0]], [0.2, 0.2, 0.17, 0.13, 0.1, 0.06].map((v) => v * z ** 0.6), DARK, 7);
  hull.bend(big ? [[-H + 0.8, end - 1.7, 0], [-H, end - 0.3, 0], [-H - 0.75, end + 0.9, 0], [-H - 0.9, end + 1.9, 0], [-H - 0.45, end + 2.75, 0], [-H + 0.2, end + 2.85, 0], [-H + 0.5, end + 2.45, 0], [-H + 0.85, end + 2.15, 0]] : [[-H + 0.4, end - 0.7, 0], [-H, end - 0.1, 0], [-H - 0.25, end + 0.45, 0], [-H - 0.1, end + 0.75, 0]], big ? [0.22, 0.22, 0.2, 0.17, 0.15, 0.15, 0.13, 0.03] : [0.12, 0.12, 0.09, 0.05], (i) => (big && i > 1.5 ? (i > 6 ? OCHRE : WHITE) : DARK), 8);
  // mast, stays and shrouds
  const M = k.mast, md = deck(M); hull.tube([[M, md, 0], [M, (md + k.top) / 2, 0], [M, k.top, 0]], [0.2, 0.17, 0.1].map((v) => v * z ** 0.55), LIGHT, 9); hull.tube([[M, md, 0], [M, md + 0.35 * z, 0]], 0.36 * z, DARK, 8);
  const rope = (a, b, r = 0.022) => ropes.tube([a, b], r * (big ? 1 : 0.7), ROPE, 3); rope([M, k.top - 0.3, 0], [H + 0.2 * z, bow + 0.2 * z, 0]); rope([M, k.top - 0.3, 0], [-H + 0.2, end + 0.3 * z, 0]);
  for (const s of [-1, 1]) { const foot = [-1.5, -0.7, 0.1, 0.9].map((d) => { const x = M + (d - 0.4) * z, y = rail(x / H); return [x, y, s * w(x / H)]; }), head = [M, k.top - 1.2 * z, 0]; for (const f of foot) rope(f, head, 0.026); if (!low) for (let i = 1; i < 13; i++) { const e = i * 0.055, u = foot.map((f) => f.map((v, j) => v + (head[j] - v) * e)); rope(u[0], u[3], 0.014); } }
  // the yard, the furled sail, and the open one, all athwart; sail.js turns them to the wind
  const Y = k.yard, S = k.span; yard.tube([-1, -0.5, 0, 0.5, 1].map((v) => [0, Y, v * S]), [0.07, 0.12, 0.15, 0.12, 0.07].map((v) => v * z ** 0.55), LIGHT, 7); for (const s of [-1, 1]) for (const v of [0.45, 0.95]) yard.tube([[0, k.top - 0.25, 0], [0, Y, s * v * S]], 0.018, ROPE, 3);
  const V = Array.from({ length: 25 }, (_, i) => i / 12 - 1); furled.sheet(V.map((v) => Array.from({ length: 9 }, (_, j) => { const a = j / 8 * PI * 2, r = (0.3 + 0.07 * Math.cos(v * 25)) * (1 - 0.45 * Math.abs(v) ** 3) * z ** 0.7; return [0.1 + r * Math.cos(a), Y - 0.34 * z ** 0.7 + r * Math.sin(a), v * S * 0.95]; })), (i, j) => mul(i % 3 ? LINEN : SEAM, 0.75 + 0.25 * Math.sin(j / 8 * PI * 2)));
  sail.soft = true;
  // eight breadths of linen sewn together, with bands across for the brailing lines: every breadth its own sheet, so that the seams stay sharp
  { const deep = 2.3 * z, half = S * 0.95, y0 = Y - 0.12, y1 = k.foot, spot = (u, v) => [0.12 + deep * (1 - u * u * 0.85) * Math.sin(PI * Math.min(1, 0.12 + v * 0.8)) ** 0.9, y0 + (y1 - y0) * (v - 0.05 * (1 - u * u) * v), u * half * (0.94 + 0.08 * v)], n = 6, B = [0, 0.02]; for (let i = 0; i < n; i++) B.push((i + 0.5) / n, (i + 1) / n - 0.02, (i + 1) / n);
    for (let a = 0; a < 8; a++) { const own = 0.9 + 0.1 * rnd(), U = [0, 0.05, 0.35, 0.65, 0.95, 1].map((e) => -1 + (a + e) / 4); for (let r = 0; r + 1 < B.length; r++) { const band = B[r + 1] - B[r] < 0.03; for (let q = 0; q < 5; q++) { const seam = q === 0 || q === 4; sail.sheet([U[q], U[q + 1]].map((u) => [spot(u, B[r]), spot(u, B[r + 1])]), mul(seam || band ? SEAM : LINEN, own * (seam && band ? 0.92 : 1))); } } } }
  for (const s of [-1, 1]) sail.tube([[0.4 * z, k.foot, s * S * 0.965], [-4.2 * z, rail(0) + 0.4, s * W * 0.47]], 0.02, ROPE, 3);
  // a steering oar on each quarter. It hangs on the hull at the origin of this part and turns there
  const rx = big ? -9 : -4.9, ry = big ? 3.2 : 1.05, rz = at(rx / H, Math.min(ry, rail(rx / H))) + 0.16 * z; rudder.tube([[0.35 * z, 0.75 * z, 0], [0, 0, 0], [-1.5 * z, -3.4 * z, 0]], 0.085 * z ** 0.5, LIGHT, 6); rudder.sheet([0, 1].map((e) => [0, 0.35, 0.75, 1].map((v) => { const x = -0.55 * z - v * 1.35 * z, y = -1.3 * z - v * 2.7 * z, b = [0.1, 0.42, 0.5, 0.42][Math.round(v * 3)] * z; return [x + (e * 2 - 1) * b * 0.9, y + (e * 2 - 1) * b * -0.4, 0]; })), mul(DARK, 0.9)); for (const s of [-1, 1]) hull.box(rx - 0.14 * z, rx + 0.14 * z, ry - 0.45 * z, ry + 0.12 * z, s * rz - 0.2 * z, s * rz + 0.2 * z, DARK);
  if (big) {
    const [px, py] = k.poop, back = -H * 0.93, X = [px, -6, -7.5, -9, -10.3, back], half = (x) => Math.max(0.25, w(x / H) - 0.05), G = c(168, 60, 44); // the raised stern, with the cabin below it
    for (let j = 0; j < 18; j++) { const a = -1 + j / 9, b = a + 1 / 9, col = mul(LIGHT, 0.74 + 0.26 * rnd()); hull.sheet(X.map((x) => [[x, py, a * half(x)], [x, py, b * half(x)]]), col, true); }
    for (const s of [-1, 1]) { hull.sheet(X.map((x) => [[x, rail(x / H) - 0.1, s * (half(x) + 0.05)], [x, Math.max(py, rail(x / H) - 0.1), s * (half(x) + 0.05)]]), (i, j) => mul(WHITE, j ? 0.95 : 0.7), s > 0); const top = X.map((x) => [x, Math.max(py, rail(x / H)) + 0.72, s * half(x)]); hull.tube(top, 0.05, G, 5); for (let i = 0; i < 8; i++) { const x = px - i * 0.82, y = Math.max(py, rail(x / H) - 0.1); hull.tube([[x, y, s * half(x)], [x, Math.max(py, rail(x / H)) + 0.7, s * half(x)]], 0.035, G, 5); } }
    const y0 = deck(px), b = half(px); hull.sheet([[[px, y0, -b], [px, y0, b]], [[px, py, -b], [px, py, b]]], (i) => mul(WHITE, i ? 0.92 : 0.66)); hull.box(px, px + 0.05, y0, y0 + 1.5, -0.45, 0.45, DARK); hull.box(px, px + 0.06, py - 0.16, py + 0.02, -b, b, G); for (const s of [-1, 1]) hull.box(px, px + 0.05, y0 + 0.75, y0 + 1.15, s * 1.25 - 0.22, s * 1.25 + 0.22, mul(DARK, 0.5));
    for (const s of [-1, 1]) { hull.tube([[px + 0.95, y0, s * 2.2 - 0.3], [px + 0.05, py + 0.1, s * 2.2 - 0.3]], 0.045, DARK, 5); hull.tube([[px + 0.95, y0, s * 2.2 + 0.3], [px + 0.05, py + 0.1, s * 2.2 + 0.3]], 0.045, DARK, 5); for (let i = 1; i < 6; i++) { const e = i / 6; hull.box(px + 0.95 - e * 0.9 - 0.13, px + 0.95 - e * 0.9 + 0.13, y0 + e * (py - y0) - 0.03, y0 + e * (py - y0) + 0.02, s * 2.2 - 0.3, s * 2.2 + 0.3, LIGHT); } } // a ladder on each side
    hull.box(k.seat - 0.24, k.seat + 0.2, py, py + 0.42, -0.5, 0.5, PLANK, LIGHT); for (const s of [-1, 1]) hull.tube([[rx + 0.35, ry + 0.72, s * rz], [k.seat - 0.2, py + 0.69, s * 0.62]], 0.035, LIGHT, 5); // the bench and the two tillers
    hull.box(2.6, 5, md - 0.05, md + 0.34, -1.35, 1.35, DARK, mul(DARK, 0.35)); for (let i = 0; i < 7; i++) hull.box(2.72 + i * 0.34, 2.82 + i * 0.34, md + 0.34, md + 0.4, -1.35, 1.35, LIGHT); // the hatch
    for (let i = 0; i < 8; i++) hull.jar(-0.6 - (i % 4) * 0.42, deck(-1), (i > 5 ? 1 : -1) * (0.35 + 0.42 * (i % 3)), 1.02, 0.12 * rnd(), rnd() * 6, CLAYS[i % 3]);
    for (const s of [-1, 1]) for (const x of k.rows) hull.box(x - 0.2, x + 0.2, deck(x), deck(x) + 0.39, s * (at(x / H, deck(x) + k.port) - k.inb) - 0.45, s * (at(x / H, deck(x) + k.port) - k.inb) + 0.45, PLANK, LIGHT); // benches at the oars
    for (const s of [-1, 1]) { const x = 9.1, y = rail(x / H); hull.tube([[x - 0.5, y - 0.9, s * (w(x / H) + 0.14)], [x + 0.6, y + 0.35, s * (w(x / H) + 0.1)]], 0.07, DARK, 5); hull.tube([[x + 0.45, y + 0.2, s * (w(x / H) + 0.1) - 0.6], [x + 0.45, y + 0.2, s * (w(x / H) + 0.1) + 0.6]], 0.08, c(120, 122, 126), 5); hull.tube([[x - 0.95, y - 0.55, s * (w(x / H) + 0.14)], [x - 0.5, y - 0.95, s * (w(x / H) + 0.14)], [x + 0.02, y - 0.95, s * (w(x / H) + 0.14)]], 0.055, DARK, 5); } // anchors with a stock of lead
    hull.tube([[8.6, deck(8.6), 0], [H + 0.9, bow + 2.6, 0]], [0.12, 0.07], LIGHT, 7); { const n = [H + 0.75, bow + 2.35]; hull.tube([-1, 0, 1].map((v) => [n[0], n[1], v * 2.4]), 0.05, LIGHT, 5); ropes.sheet(V.map((v) => Array.from({ length: 7 }, (_, j) => { const a = j / 6 * PI * 2, r = 0.13 * (1 - 0.4 * v * v) * (1 + 0.2 * Math.cos(v * 17)); return [n[0] + r * Math.cos(a), n[1] - 0.13 + r * Math.sin(a), v * 2.2]; })), LINEN); } // the small mast over the bow
  } else {
    for (const x of [...k.rows, k.seat]) { const b = at(x / H, deck(x) + 0.4) - 0.06; hull.box(x - 0.16, x + 0.16, deck(x) + 0.34, deck(x) + 0.39, -b, b, PLANK, LIGHT); }
    for (const s of [-1, 1]) hull.tube([[rx + 0.18, ry + 0.38, s * rz], [k.seat - 0.2, deck(k.seat) + 0.69, s * 0.55]], 0.025, LIGHT, 5);
    for (let i = 0; i < 9; i++) hull.jar(-0.1 - (i % 3) * 0.4, deck(0), (i < 5 ? -1 : 1) * (0.3 + 0.36 * (i % 2)), 0.9, 0.15 * rnd(), rnd() * 6, CLAYS[i % 3]);
    for (let i = 0; i < 4; i++) hull.tube([[3.6 + (i % 2) * 0.5, deck(3.6) + 0.02, -0.35 + 0.7 * (i >> 1)], [3.6 + (i % 2) * 0.5, deck(3.6) + 0.38, -0.35 + 0.7 * (i >> 1)]], [0.24, 0.17], c(170, 142, 96), 8); // sacks
  }
  return { deck, at: (x, y) => at(x / H, y), rail: (x) => rail(x / H), rx, ry, rz, parts: { hull, ropes, rudder, yard, furled, sail } };
}
const done = {};
window.__ship = (kind, far = false) => { const name = kind + (far ? ' far' : ''); if (done[name]) return done[name]; seed = 5; low = far; const k = KINDS[kind], m = make(k); low = false; const geos = {}, { parts } = m;
  const join = (list) => { const p = new Part(); for (const [q, x, z] of list) { const o = p.P.length / 3; for (let i = 0; i < q.P.length; i += 3) p.P.push(q.P[i] + x, q.P[i + 1] + (z ? m.ry : 0), q.P[i + 2] + (z || 0)); for (const v of q.K) p.K.push(v); for (const v of q.I) p.I.push(v + o); } return p; };
  return done[name] = { ...k, ...m, part: (THREE, name) => geos[name] ||= (name === 'wood' ? join([[parts.hull, 0], [parts.yard, k.mast + 0.24], [parts.rudder, m.rx, m.rz], [parts.rudder, m.rx, -m.rz]]) : name === 'cloth' ? join([[parts.ropes, 0], [parts.furled, k.mast + 0.24]]) : parts[name]).geo(THREE) }; };
})();
// Sailing: the player boards any boat or ship that floats at a quay or a beach, steers it from the stern and lands anywhere along a shore.
// It names no place. window.__sail.berths lists where a fishing boat with its men waits: [id, x, z, heading, sabbath], sabbath = 1 where the boatmen are Jews and rest on it.
// S.moor(id, x, z, heading, kind, length, sabbath, open) puts a vessel in a harbour: 'boat' (shared/boat.js), 'coaster' or 'ship' (shared/ship.js). All that lie still are drawn together, a few draws for all of them;
// the nearest one and the one that sails are real objects with men on them. A ship too deep for the shore lowers its own small boat.
// What must not be sailed through, besides ground, quays, walls and other vessels: window.__boat.placed and window.__sail.ships, both [x, z, heading, length, width], and the `boats` of a town's kit.
// Heading as everywhere in the game: 0 looks to -z, and forward is (sin h, -cos h).
(() => { 'use strict';
const S = window.__sail = { aboard: null, berths: [], ships: [], boats: new Map(), moored: new Map(), shore: null };
// half: from the middle to the bow; seat, floor: the steersman's place, along the boat and its height above the water; full: the most it can do, m/s; oars, wind: what rowing and the sail give; turn: at rest and at speed
const BOAT = { kind: 'boat', half: 4.2, wide: 2.3, seat: -2.95, floor: 0.566, sit: 0.45, draft: 0.42, full: 3.5, gain: 0.6, turn: [0.16, 0.22, 2], oars: [1.6, 2.3], wind: [0.3, 0.5], sets: 0.12, view: [13, 11], zoom: 18, tilt: null, reach: 2.45, high: 2.8, far: 900, scale: 1, beat: 1,
  row: { inb: 0.92, out: 2.26, y: 0.74, z: 1.12, up: 0.625, air: 0.1, wet: 0.39 }, men: [[1.6, 0, 0.115, 0.41], [-0.5, 0, 0.115, 0.41]] }, KIND = {}; // men: [along, side, floor, bench]; side 0 = one man with an oar in each hand
function kindOf(kind, len) { if (kind === 'boat') return BOAT; const id = kind + len; if (KIND[id]) return KIND[id]; const m = window.__ship(kind), k = len / m.L, big = kind === 'ship', deck = (x) => m.deck(x) * k, top = big ? m.poop[1] + 0.42 : m.deck(m.seat) + 0.39, pivot = m.deck(m.rows[0]) + m.port, out = big ? 5.3 : 2.75;
  return KIND[id] = { kind, model: m, scale: k, half: len / 2, wide: m.W * k, seat: m.seat * k, floor: top * k - 0.45, sit: 0.45, draft: big ? 1.1 : 0.55, full: big ? 5.2 : 4.2, gain: big ? 0.28 : 0.45, turn: big ? [0.07, 0.13, 3] : [0.12, 0.2, 2.5], oars: big ? [0.9, 1.3] : [1.4, 2], wind: big ? [0.42, 0.75] : [0.36, 0.62], sets: big ? -0.05 : 0.05, view: big ? [27, 24] : [16, 14], zoom: big ? 38 : 24, tilt: big ? -0.2 : null, reach: big ? 3.4 : 2.8, high: 3.6, far: big ? 2600 : 1600, beat: big ? 0.6 : 0.85, deck,
    row: { inb: m.inb, out, y: pivot, z: m.at(m.rows[0], pivot), up: m.port * k, air: Math.max(0.08, (pivot - 0.45) / out), wet: (pivot + 0.14) / (out * 0.95) }, men: m.rows.flatMap((x) => [-1, 1].map((e) => [x, e, m.deck(x), (big ? 0.39 : 0.39) * k])) }; }
const hullOf = (k) => k.pts ||= k === BOAT ? [[-4.2, 0], [-2, -1.1], [-2, 1.1], [0, -1.2], [0, 1.2], [2, -1.1], [2, 1.1], [4.2, 0]] : [-1, -0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8, 1].flatMap((t) => { const w = (1 - Math.abs(t) ** 2.6) ** 0.62 * k.wide * 0.46; return w < 0.1 ? [[t * k.half, 0]] : [[t * k.half, -w], [t * k.half, w]]; });
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), near = (x, z) => Math.hypot(x - p.x, z - p.z), sea = (x, z) => window.__seaAt(x, z);
const at = (b, d, s = 0) => [b.x + Math.sin(b.h) * d + Math.cos(b.h) * s, b.z - Math.cos(b.h) * d + Math.sin(b.h) * s]; // d metres toward the bow, s to the right

// ---------- where a boat can go ----------
const baked = (x, z) => { for (const c of window.__siteCols.values()) if (c.cols[0]?.t === 'g' && Math.hypot(x - c.x, z - c.z) < c.R) return true; return false; }; // there the walking grid calls all open water blocked
function dry(x, z, draft = BOAT.draft) { // ground, quay or wall that a hull would touch
  const top = sea(x, z) - draft, h = window.__regions.heightAt(x, z); if (h == null || h > top) return true; for (const o of S.moored.values()) if (o.baked && inside(x, z, o.box, 0.4)) return false; const f = window.__siteFloor(x, z); // where a ship lay, the town may still know its deck
  return (f != null && f > top) || (window.__siteHit(x, z, 0.1) && !baked(x, z));
}
const inside = (x, z, [X, Z, h, l, w], m = 0.25) => { const u = x - X, v = z - Z; return Math.abs(u * Math.sin(h) - v * Math.cos(h)) < l / 2 + m && Math.abs(u * Math.cos(h) + v * Math.sin(h)) < w / 2 + m; };
const boxOf = (o) => [o.x, o.z, o.h, 2 * o.k.half, o.k.wide];
const others = (b, more = 0) => { const L = [], add = (o) => { if (Math.hypot(o[0] - b.x, o[1] - b.z) < o[3] / 2 + b.k.half + 1 + more) L.push(o); }; S.ships.forEach(add); (window.__boat.placed || []).forEach(add); for (const k of Object.values(window.__villageKit || {})) for (const q of k.boats || []) add([q[0], q[1], Math.PI / 2 - q[2], 8.4, 2.3]); for (const o of S.boats.values()) if (o !== b.self && o !== b) add(boxOf(o)); return L; };
function touch(b, all) { // how much of the hull touches something. all: count, otherwise stop at the first
  const pts = hullOf(b.k).map(([d, s]) => at(b, d, s)); let n = 0; for (const [x, z] of pts) if (dry(x, z, b.k.draft)) { n++; if (!all) return n; }
  const me = boxOf(b); for (const o of others(b)) { for (const [x, z] of pts) if (inside(x, z, o)) { n++; if (!all) return n; }
    const q = { x: o[0], z: o[1], h: o[2] }, m = Math.max(4, Math.ceil(o[3] / 3)); for (let k = -m; k <= m; k++) if (inside(...at(q, k / m * o[3] / 2), me)) { n++; if (!all) return n; } }
  return n; }
const free = (b) => !touch(b); // a vessel that lies hard against a quay is held by it at first: it may move as long as that does not get worse
const goes = (q, b) => { if (!b.held) return free(q); const n = touch(q, true); if (n > b.held) return false; b.held = n; return true; };
// is there no room for the oars on this side (-1 left, 1 right)
const tight = (b, s) => { const R = b.k.row, near = others(b, 4), out = R.out * b.k.scale; return b.k.men.some(([seat]) => [0.27, 0.6, 0.92].some((e) => { const [x, z] = at(b, seat * b.k.scale - 0.5, s * (R.z * b.k.scale + e * out * 0.95)); return dry(x, z) || near.some((q) => inside(x, z, q)); })); };
// The nearest place beside the boat where a person can stand and walk on from. Some sites know their floors only round the player, so the player is put there for the question.
function standBy(b) {
  const { half: L, wide, seat: SEAT } = b.k, W = wide / 2 - 1.15, w = sea(b.x, b.z), me = [p.x, p.y, p.z], ok = (x, z, y0) => { p.x = x; p.z = z; p.y = y0; const y = height(x, z, y0); return y > w - 0.55 && y < w + 2.4 && valid(x, z, y) ? y : null; }, all = [], add = (d, s, q) => { const [x, z] = at(b, d, s), y = ok(x, z, w + 1.5); if (y != null) all.push([q + (y < w ? 6 : 0), x, y, z]); }; // a dry place first
  for (const off of L > 9 ? [1.8, 3, 4.4] : [1.6, 2.1, 2.7, 3.3]) for (let d = -L - 0.3; d <= L + 0.3; d += L > 9 ? 1.5 : 0.75) for (const s of [-1, 1]) add(d, s * (off + W), off * 3 + Math.abs(d - SEAT) * (L > 9 ? 0.3 : 1));
  for (const e of [1, -1]) for (const o of [0.7, 1.4, 2.1]) for (const s of [0, -0.8, 0.8]) add(e * (L + o), s, 12 + o + Math.abs(s) + (e < 0 ? 0 : 3)); // or over the bow or the stern, as on a beach
  const inland = ([, x, y, z]) => { for (let k = 0; k < 16; k++) { let h = y; for (let r = 0.4; r < 40; r += 0.4) { const n = ok(x + Math.sin(k * 0.3927) * r, z - Math.cos(k * 0.3927) * r, h); if (n == null || Math.abs(n - h) > 0.5) break; h = n; if (h > w - 0.05 && r > 5) return true; } } return false; }; // not a ledge at the foot of a quay
  const best = all.sort((a, c) => a[0] - c[0]).filter((q, i, A) => !A.slice(0, i).some((o) => Math.hypot(o[1] - q[1], o[3] - q[3]) < 0.6)).slice(0, 10).find(inland);
  [p.x, p.y, p.z] = me; return best ? best.slice(1) : null;
}

// ---------- the boat on screen ----------
let wake = null; const sets = {}, one = () => { const T = window.THREE; return sets.wood ||= { wood: new T.MeshStandardMaterial({ color: 0x8a6440, roughness: 0.85 }), none: new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide }) }; };
const shaft = (THREE, inb, out, thick) => { // one oar along +z from the hand to the blade, turning on the point where it rests
  const len = inb + out - 0.18, z0 = -inb, g = new THREE.CylinderGeometry(0.024 * thick, 0.028 * thick, len, 6), P = g.attributes.position; g.rotateX(Math.PI / 2); g.translate(0, 0, z0 + len / 2); for (let i = 0; i < P.count; i++) if (P.getZ(i) > out * 0.5) P.setX(i, P.getX(i) * 0.6);
  const b = new THREE.BoxGeometry(0.15 * thick, 0.025 * thick, 0.62 * thick), o2 = new THREE.BufferGeometry(); b.translate(0, 0, out - 0.31 * thick); const pos = [], nor = [], idx = []; for (const q of [g, b]) { const o = pos.length / 3; pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array); for (const i of q.index.array) idx.push(i + o); }
  o2.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o2.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); o2.setIndex(idx); return o2; };
// An unseen lid inside the hull, drawn after the boat and before the sea, so that no water shows in a boat that rolls
const lid = (THREE) => { const rim = [[4.05, 0], [3.6, 0.42], [3.2, 0.64], [2.8, 0.8], [2.4, 0.9], [2, 1], [1.2, 1.07], [0, 1.1]], half = [...rim, ...rim.slice(0, -1).reverse().map(([x, z]) => [-x, z])], out = new THREE.Shape(); half.forEach(([x, z], i) => (i ? out.lineTo(x, z) : out.moveTo(x, z))); [...half].reverse().forEach(([x, z]) => out.lineTo(x, -z));
  const g = new THREE.ShapeGeometry(out); g.rotateX(-Math.PI / 2); g.translate(0, 0.34, 0); return g; };
function build(b) {
  const THREE = window.THREE, k = b.k, m = k.model, g = new THREE.Group(), [wood, cloth] = window.__boat(THREE).map((q) => q.material), own = one(), add = (geo, mat, to = g) => { const q = new THREE.Mesh(geo, mat); q.castShadow = q.receiveShadow = true; to.add(q); return q; };
  if (!m) { add(window.__boat.part(THREE, 0), wood); add(window.__boat.part(THREE, 1), cloth); b.furled = add(window.__boat.part(THREE, 3), cloth); b.sail = add(window.__boat.part(THREE, 5), cloth); b.lid = new THREE.Mesh(sets.lid ||= lid(THREE), own.none); b.lid.renderOrder = 1; g.add(b.lid); (window.__noDepth ||= []).push(b.lid); }
  else { add(m.part(THREE, 'hull'), wood); add(m.part(THREE, 'ropes'), cloth); const rig = b.rig = new THREE.Group(); rig.position.x = m.mast + 0.24; g.add(rig); add(m.part(THREE, 'yard'), wood, rig); b.furled = add(m.part(THREE, 'furled'), cloth, rig); b.sail = add(m.part(THREE, 'sail'), cloth, rig); b.rudders = [-1, 1].map((e) => { const q = add(m.part(THREE, 'rudder'), wood); q.position.set(m.rx, m.ry, e * m.rz); return q; }); }
  const geo = sets['oar ' + k.kind] ||= shaft(THREE, k.row.inb, k.row.out, k.kind === 'ship' ? 2 : k.kind === 'coaster' ? 1.2 : 1); b.oars = k.men.flatMap(([x, side], i) => (side ? [side] : [-1, 1]).map((e) => { const q = add(geo, own.wood); q.userData = { x, side: e, man: i }; return q; }));
  b.root = g; g.scale.setScalar(k.scale); g.rotation.order = 'YXZ'; window.__scene.add(g);
}
function crew(b, on) { // two men at the oars; the player holds the steering oar. Josephus gives the boats of the lake crews of up to four (War 2.635)
  if (!on) { if (b.men) for (const n of b.men) { const i = crowd.indexOf(n); if (i >= 0) crowd.splice(i, 1); } b.men = null; return; }
  b.men ||= b.k.men.map(([, , , bench], i) => ({ id: 940 + (S.men = (S.men || 0) + 1), kind: 'local', home: [b.x, b.z], path: null, index: 0, phase: 0, angle: 0, look: 0, wave: 0, wait: 1e9, vx: 0, vz: 0, gait: 0, grace: 0, s: 0.98, pace: 1, cool: 1e9, stuck: 0, color: [0xa88a5c, 0x8a7a5e, 0x9c7a58, 0x7e7462][i], talk: 0, chat: 0, buddy: null, appearance: [9, 8, 9, 8][i], combat: 'boat', rider: true, house: { sit: bench, act: 'row', far: 0.42, up: 0.8, lean: 0 } }));
  for (const n of b.men) if (!crowd.includes(n)) crowd.push(n);
}
const bob = (b, t) => (0.028 * Math.sin(t * 1.3 / Math.sqrt(b.k.scale) + b.x * 0.01) + 0.014 * Math.sin(t * 2.1)) * (b.k === BOAT ? 1 : 1.3);
const lift = (b) => sea(b.x, b.z) + bob(b, time);
function show(b, dt) {
  if (!b.root) build(b); const g = b.root, turn = deltaTurn(b.seen ?? b.h, b.h); b.seen = Math.abs(turn) > 0.5 || b.seen == null ? b.h : b.seen + turn * (1 - Math.exp(-dt * 14));
  let x = b.x, z = b.z; if (S.aboard === b && !b.hop) { x = p.x - Math.sin(b.seen) * b.k.seat; z = p.z + Math.cos(b.seen) * b.k.seat; } // the player is drawn between two steps of the world, and the boat goes with the player
  g.position.set(x, lift(b), z); { const q = b.k === BOAT ? 1 : 0.7; g.rotation.set(0.012 * q * Math.sin(time * 1.7 * q + 1 + b.z) + 0.09 * b.heel * q, Math.PI / 2 - b.seen, 0.012 * q * Math.sin(time * 1.1 * q) + 0.01 * b.v * q); }
  const up = b.up, s = Math.max(0.04, up); b.sail.visible = up > 0.04; b.furled.visible = !b.sail.visible; b.sail.scale.set(0.45 + 0.55 * b.fill, s, 1); if (b.rig) { b.sail.position.y = b.k.model.yard * (1 - s); b.rig.rotation.y = b.trim; for (const q of b.rudders) q.rotation.y = b.turn * 2.2; } else b.sail.position.set(0.42 * (1 - b.sail.scale.x), 4.28 * (1 - s), 0);
  if (t0(b)) b.no = S.aboard === b && !b.hop && !b.cast ? [tight(b, -1), tight(b, 1)] : [true, true]; for (const j of [0, 1]) b.trails[j] += cl((b.no[j] ? 1 : 0) - b.trails[j], -dt * 1.2, dt * 1.6); // where there is no room the oars trail along the hull
  // the stroke: arms out toward the stern with the blade behind the rower, the pull through the water, then back above it
  const R = b.k.row, k1 = b.k.scale, q = b.stroke % 1, pull = q < 0.45, k = pull ? q / 0.45 : 1 - (q - 0.45) / 0.55, e = k * k * (3 - 2 * k), w = b.row, far = 0.42 + w * (0.2 - 0.42 * e), aft = b.trails, wet = pull ? Math.sin(Math.PI * Math.min(1, k * 1.15 + 0.05)) ** 0.4 : 0, dip = R.air + (R.wet - R.air) * wet * w, sx = (far - 0.42) / (R.inb * k1), sy = -dip; g.updateMatrixWorld();
  for (const m of b.oars) { const { x, side } = m.userData, u = ((v) => v * v * (3 - 2 * v))(aft[side < 0 ? 0 : 1]), a = Math.asin(cl(sx, -1, 1)) * (1 - u) - 1.36 * u; m.position.set(x - 0.42 / k1, R.y, side * R.z); m.quaternion.setFromUnitVectors(V.a.set(0, 0, 1), V.b.set(Math.sin(a), sy, side * Math.cos(a)).normalize()); }
  if (b.men) b.k.men.forEach(([x, side, floor], i) => { const n = b.men[i]; V.a.set(x, floor, side * (R.z - R.inb * 0.95)).applyMatrix4(g.matrixWorld); if (!side) V.a.set(x, floor, 0).applyMatrix4(g.matrixWorld); n.x = V.a.x; n.z = V.a.z; n.y = n.visualY = V.a.y; n.angle = b.seen + Math.PI; const trail = side ? aft[side < 0 ? 0 : 1] : (aft[0] + aft[1]) / 2; Object.assign(n.house, { act: trail > 0.5 ? 'rest' : 'row', far, up: R.up + R.inb * k1 * dip, lean: w * (0.34 - 0.62 * e) }); });
}
const V = {}, t0 = (b) => { const n = performance.now(); if (n - (b.asked || 0) < 250) return false; b.asked = n; return true; };
// the wake: a widening band of broken water behind the stern
function foam(b, t) {
  const THREE = window.THREE, N = 48; if (!wake) { const g = new THREE.BufferGeometry(), idx = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 9), 3)); g.setAttribute('a', new THREE.BufferAttribute(new Float32Array(N * 9), 3)); for (let i = 0; i + 1 < N; i++) for (const k of [0, 1]) { const o = i * 3 + k; idx.push(o, o + 3, o + 1, o + 1, o + 3, o + 4); } g.setIndex(idx);
    wake = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uDay: { value: 1 } }, vertexShader: 'attribute vec3 a; varying vec3 v; varying vec2 w; void main(){ v = a; w = position.xz; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uT, uDay; varying vec3 v; varying vec2 w; float h(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main(){ float e = abs(v.x + 0.12 * (n(w * 1.7) - 0.5)), q = 0.6 * n(w * 3.0 + uT * 0.2) + 0.4 * n(w * 8.0 - uT * 0.3), s = smoothstep(0.35, 0.8, q + 0.35 * smoothstep(0.45, 0.85, e) - 0.25 * v.y) * smoothstep(0.95, 0.6, e) * smoothstep(0.0, 0.03, v.y); gl_FragColor = vec4(vec3(0.9, 0.93, 0.92) * (0.12 + 0.88 * uDay), s * v.z * (1.0 - v.y) * 0.6); }` }));
    wake.frustumCulled = false; wake.renderOrder = 3; wake.matrixAutoUpdate = false; window.__scene.add(wake); (window.__noDepth ||= []).push(wake); }
  wake.visible = !!b; if (!b) return; const T = b.trail ||= [], fat = b.k.wide / 2.3, tip = at({ x: b.root.position.x, z: b.root.position.z, h: b.seen }, -b.k.half * 0.93), last = T[0];
  if (!last || Math.hypot(tip[0] - last[0], tip[1] - last[1]) > 0.7 * Math.sqrt(fat)) { T.unshift([...tip, b.seen, t, cl(b.v / 2.4, 0, 1)]); if (T.length > N - 1) T.pop(); }
  const P = wake.geometry.attributes.position, A = wake.geometry.attributes.a, y = sea(b.x, b.z) + 0.035;
  for (let i = 0; i < N; i++) { const q = i ? T[Math.min(i, T.length) - 1] : [...tip, b.seen, t, cl(b.v / 2.4, 0, 1)], age = cl((t - q[3]) / 11, 0, 1), r = (0.45 + 2.3 * age) * fat ** 0.8, c = Math.cos(q[2]), s = Math.sin(q[2]); for (const k of [-1, 0, 1]) { P.setXYZ(i * 3 + k + 1, q[0] + c * r * k, y, q[1] + s * r * k); A.setXYZ(i * 3 + k + 1, k, i > T.length ? 1 : age, Math.abs(q[4])); } }
  P.needsUpdate = A.needsUpdate = true;
}

// ---------- going aboard, sailing, landing ----------
const seat = (b) => { const [x, z] = at(b, b.k.seat); return [x, lift(b) + b.k.floor, z]; };
// the way between the shore and the seat at the stern: along the side, past the rowers and the mast, when it leads over the bow
function hop(b, spot, ashore) {
  const K = b.k, L = K.half, SEAT = K.seat, u = spot[0] - b.x, v = spot[2] - b.z, side = u * Math.cos(b.h) + v * Math.sin(b.h) < 0 ? -1 : 1, w = lift(b), on = (d, s, y) => { const [x, z] = at(b, d, s); return [x, w + y, z]; }; let d = cl(u * Math.sin(b.h) - v * Math.cos(b.h), -L + 0.9, L - 0.9), mid;
  if (!K.model) mid = Math.abs(d - SEAT) > 2.2 ? [on(d, side * 0.78, 0.45), on(SEAT + 0.8, side * 0.78, 0.45)] : [];
  else { const m = K.model, k = K.scale, top = K.kind === 'ship' ? m.poop[0] * k : SEAT, front = top + 1.6, near = cl(d, front, L * 0.62), rail = (x) => m.at(x / k, m.rail(x / k)) * k, z = (x) => side * Math.min(rail(x) - 0.55, 2.2 * k); // over the rail, along the deck, and up the ladder to the steersman's bench
    mid = [on(near, side * rail(near), m.rail(near / k) * k + 0.05), on(near, z(near), K.deck(near)), ...(near > front + 0.5 ? [on(front, z(front), K.deck(front))] : []), ...(K.kind === 'ship' ? [on(top - 0.25, z(front), m.poop[1] * k), on(SEAT + 0.6, side * 0.5, m.poop[1] * k)] : [])]; }
  const way = [spot, ...mid, seat(b)]; if (ashore) way.reverse();
  const run = [0]; for (let i = 1; i < way.length; i++) run.push(run[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][2] - way[i - 1][2])); b.hop = { way, run, ashore, t: 0, long: Math.max(1.1, run.at(-1) / (K.model ? 2.7 : 2.2)), h: p.heading };
}
function board(b, from) { // from: the vessel the player comes from, when it is not the shore
  if (b.sabbath && typeof sabbathNow === 'function' && sabbathNow()) { toast('שבת היום. בשבת הסירות נשארות קשורות.'); return; }
  if (tour) stopTour(); endChat(); clearInput(); S.aboard = b; S.wish = null; if (from) from.v = from.row = 0; else { S.shore = [p.x, p.y, p.z]; S.view = [distance, pitch]; } S.off = [p.x, p.y, p.z]; if (from) { const [x, z] = at(from, cl((b.x - from.x) * Math.sin(from.h) - (b.z - from.z) * Math.cos(from.h), -from.k.half, from.k.half)); S.off = [x, p.y, z]; } b.v = 0; b.held = touch(b, true); S.was = null; p.house = null; hop(b, [p.x, p.y, p.z], false); p.pace = p.gait = 0; p.vy = 0; distance = b.k.view[innerWidth < innerHeight ? 0 : 1]; if (b.k.tilt != null) pitch = b.k.tilt; $('ride').hidden = true; if (from) return;
  toast('הפלגה · קדימה כדי לצאת, לצדדים כדי לפנות. כשהרוח נושבת מאחור נפתח המפרש.');
}
function land(b, spot) { b.v = 0; hop(b, spot, true); p.house = null; }
function leave(b, moved) { // moved: something else took the player away (the map, a story)
  S.aboard = null; b.hop = b.cast = null; b.v = b.row = b.heel = 0; p.house = null; p.vy = 0; [distance, pitch] = S.view; if (moved) S.boats.delete(b.id), hide(b), draw.stale = true; else S.shore = null;
}
function hide(b) { crew(b, false); if (b.root) { window.__scene.remove(b.root); window.__noDepth = (window.__noDepth || []).filter((o) => o !== b.lid); b.root = b.rig = b.trail = null; } }
S.leave = () => S.aboard && leave(S.aboard, false);
S.move = (dt) => { // in place of the walk (core/motion.js), one step of the world
  const b = S.aboard; if (S.was && Math.hypot(p.x - S.was[0], p.z - S.was[1]) > 3) { S.was = null; leave(b, true); return false; }
  const turnBy = (down('KeyE') - down('KeyQ')) * 0.91 + pad.lookX * 1.32; yaw += turnBy * dt * 1.91; pitch = cl(pitch - dt * pad.lookY * 1.64, -1.12, 1.14);
  if (b.hop) {
    const h = b.hop, k = Math.min(1, h.t += dt / h.long), last = h.run.length - 1, D = k * k * (3 - 2 * k) * h.run[last]; let i = 1; while (i < last && D > h.run[i]) i++; const A = h.way[i - 1], B = h.way[i], e = (D - h.run[i - 1]) / Math.max(0.01, h.run[i] - h.run[i - 1]), step = last === 1 || i === (h.ashore ? last : 1); // the step between the boat and the shore
    p.x = A[0] + (B[0] - A[0]) * e; p.z = A[2] + (B[2] - A[2]) * e; p.y = A[1] + (B[1] - A[1]) * e + (step ? 0.35 * Math.sin(Math.PI * e) : 0); S.was = [p.x, p.z]; p.gait = k < 1 ? 0.5 : 0; p.phase += dt * 5;
    p.heading += deltaTurn(p.heading, !h.ashore && i === last ? b.h : Math.atan2(B[0] - A[0], A[2] - B[2])) * Math.min(1, dt * 7);
    if (k < 1) return true; b.hop = null; if (h.ashore) { S.was = null; p.y = height(p.x, p.z, p.y); leave(b); return true; }
    const u = S.off[0] - b.x, v = S.off[2] - b.z, along = u * Math.sin(b.h) - v * Math.cos(b.h), end = Math.abs(along) > b.k.half; b.cast = { along: end ? -Math.sign(along) : 0, side: end ? 0 : u * Math.cos(b.h) + v * Math.sin(b.h) > 0 ? -1 : 1, left: 3.4 };
  }
  if (b.cast) { // the men push her off from the quay before anyone rows, for boats lie bow to stern there
    const c = b.cast, step = Math.min(c.left, dt * (0.25 + 0.75 * Math.min(1, (3.6 - c.left) * 1.2, c.left * 1.5))), [x, z] = at(b, c.along * step, c.side * step), q = { self: b, k: b.k, x, z, h: b.h }; c.left -= step;
    if (c.left < 0.01 || !goes(q, b)) b.cast = null; else { b.x = x; b.z = z; } }
  const a = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') + dx + pad.x, f = down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown') + dz + pad.y, k = Math.min(1, Math.hypot(a, f)), go = k > 0.12 && !b.cast, hard = running || down('ShiftLeft', 'ShiftRight') || pad.dash;
  const ahead = go && f > 0 && Math.abs(Math.atan2(a, f)) < 0.125; b.course = !ahead ? null : b.course == null || drag || turnBy || !autoLook ? yaw : b.course; // straight on: the way the player looked, for the camera itself goes back behind the boat
  const want = go ? deltaTurn(b.h, ahead ? b.course : yaw + Math.atan2(a, f)) : 0, astern = go && f < 0 && Math.abs(want) > 2.5 && b.v < 0.6;
  const wind = window.__wind || { x: 0, z: 1, speed: 2 }, tail = Math.sin(b.h) * wind.x - Math.cos(b.h) * wind.z, side = Math.cos(b.h) * wind.x + Math.sin(b.h) * wind.z; // how much of the wind comes from behind, and from the left
  const set = go && !astern && wind.speed > 1.5 && tail > b.k.sets - (b.set ? 0.17 : 0) && b.v > (b.set ? 0 : 0.5 * b.k.oars[0]); b.trim += (cl(-0.5 * Math.atan2(side, Math.max(0.15, tail)), -0.6, 0.6) * b.up - b.trim) * Math.min(1, dt * 0.8); b.set = set; b.up += cl((set ? 1 : 0) - b.up, -dt * 0.7, dt * 0.45); b.fill += ((set ? cl(0.35 + 0.65 * tail, 0, 1) : 0) - b.fill) * Math.min(1, dt * 1.5);
  const oars = b.k.oars[hard ? 1 : 0], blown = b.up * wind.speed * (b.k.wind[0] + b.k.wind[1] * Math.max(0, tail)), rowing = go && (b.up < 0.6 || hard || blown < 2), to = !go ? 0 : astern ? -0.5 * b.k.oars[0] : Math.min(b.k.full, rowing ? Math.max(oars, blown + oars * 0.45) : blown) * k * (0.45 + 0.55 * Math.max(0, Math.cos(want)));
  b.v += (to - b.v) * (1 - Math.exp(-dt * (go ? b.k.gain : b.k.gain / 2))); if (!go && Math.abs(b.v) < 0.03) b.v = 0;
  b.row += ((rowing ? 1 : 0) - b.row) * Math.min(1, dt * 3); const s0 = b.stroke; b.stroke += (astern ? -1 : 1) * dt * b.row * (hard ? 0.62 : 0.45) * b.k.beat; if (rowing && Math.floor(s0 + 0.95) !== Math.floor(b.stroke + 0.95)) splash(b);
  const rate = go && !astern ? cl(want * 1.2, -1, 1) * (b.k.turn[0] + b.k.turn[1] * cl(b.v / b.k.turn[2], 0, 1)) : 0; b.turn += (rate - b.turn) * (1 - Math.exp(-dt * (b.k.model ? 1.2 : 2))); b.heel += (cl(side * b.up * wind.speed * 0.2, -1, 1) - b.heel) * Math.min(1, dt);
  const next = { self: b, x: b.x + Math.sin(b.h) * b.v * dt, z: b.z - Math.cos(b.h) * b.v * dt, h: b.h + b.turn * dt }; const ok = goes(Object.assign(next, { k: b.k }), b);
  if (!ok) { // it touches: turn without going, go without turning, or be pushed gently off what it touches
    const x = b.x, z = b.z, tries = [{ self: b, k: b.k, x: next.x, z: next.z, h: b.h }, { self: b, k: b.k, x, z, h: next.h }]; for (const r of [0.02, 0.08, 0.25, 0.6]) for (let i = 0; i < 12; i++) tries.push({ self: b, k: b.k, x: x + Math.sin(i * 0.5236) * r, z: z + Math.cos(i * 0.5236) * r, h: go ? next.h : b.h });
    const q = tries.find((o) => goes(o, b)); b.v *= Math.exp(-dt * 6); if (q) { b.x += cl(q.x - x, -dt * 0.6, dt * 0.6); b.z += cl(q.z - z, -dt * 0.6, dt * 0.6); b.h = q.h; } }
  else { b.x = next.x; b.z = next.z; b.h = next.h; }
  [p.x, p.y, p.z] = seat(b); p.heading = b.h; p.house = { sit: b.k.sit, act: 'helm' }; p.vy = p.pace = p.gait = p.grade = p.bank = 0; S.was = [p.x, p.z];
  followMovement(dt, go && !astern, drag || turnBy || pad.lookY); integrateEffects(dt); updatePlace(); return true;
};
function splash(b) { const K = b.k, out = (K.row.z + K.row.out * 0.86) * K.scale; for (const [x0] of K.men.filter((q) => q[1] <= 0)) for (const s of [-1, 1]) { const [x, z] = at(b, x0 * K.scale - 0.9, s * out), y = sea(x, z); for (let i = 0; i < 4; i++) particles.push({ x: x + Math.random() * 0.3, y: y + 0.03, z: z + Math.random() * 0.3, vx: Math.random() * 0.8 - 0.4, vy: 0.5 + Math.random() * 1.1, vz: Math.random() * 0.8 - 0.4, r: 0.008 + Math.random() * 0.012, water: true, life: 0.35 }); } if (typeof hoofSound === 'function') { hoofSound(-1, 'water', 0, false, { pace: 0.4 }); hoofSound(1, 'water', 0.05, false, { pace: 0.4 }); } }
// for the camera: is this point in the open (over water the ground rule of a walker does not hold)
S.open = (x, z, y) => { if (S.aboard) for (const q of S.moored.values()) if (q.baked && inside(x, z, q.box, 0.6)) return y > sea(x, z) + (near(q.x, q.z) < S.aboard.k.half ? 0.3 : 4.5); // the town still knows the hull and the mast of a ship that lies where it was built
  const h = window.__regions.heightAt(x, z), f = window.__siteFloor(x, z), top = Math.max(h ?? -1e9, f ?? -1e9), w = sea(x, z); if (top < w - 0.4) return y > w + 0.3; const clear = (u, v) => !!S.aboard && y > top + 6 || valid(u, v, y - 0.37, 0.14) && y >= height(u, v, p.y) + 0.16; // the camera of a ship hangs over the roofs of the quay
  return clear(x, z) || !!S.aboard && (clear(x - 0.7, z) && clear(x + 0.7, z) || clear(x, z - 0.7) && clear(x, z + 0.7)); }; // from a deck the camera looks past a post or a crane on the quay

// ---------- the button, and the boats that wait ----------
let spot = null, spotAt = 0; const room = window.__room, extra0 = room.extra;
const edge = (o, x = p.x, z = p.z) => { const c = Math.cos(o.h), s = Math.sin(o.h), u = x - o.x, v = z - o.z, L = o.k.half * 0.85, d = cl(u * s - v * c, -L, L); return Math.hypot(u - s * d, v + c * d) - o.k.wide / 2; }; // how far this point is from its side
const NAME = { boat: 'הפלגה בסירה', coaster: 'הפלגה בסירת משא', ship: 'הפלגה באונייה' }, floats = (o) => (o.ok ??= free({ ...o, self: o }) || touch({ ...o, self: o }, true) < hullOf(o.k).length * 0.5);
function tender(b) { // the ship's own small boat, let down beside it
  const id = 'tender ' + b.id, old = S.boats.get(id); for (const d of [0, -0.4, 0.4, -0.75, 0.75]) for (const s of [1, -1]) { const [x, z] = at(b, d * b.k.half, s * (b.k.wide / 2 + 1.6)), o = fresh(id, x, z, b.h, 'boat'); if (!free({ ...o, self: old || o })) continue; if (old) hide(old); S.boats.set(id, o); o.real = true; return o; } return null; }
const beside = (b) => { let best = null, m = 3; for (const o of S.boats.values()) if (o !== b && o.k.model) { const e = Math.min(...[-1, 0, 1].map((d) => edge(o, ...at(b, d * b.k.half * 0.8)))) - b.k.wide / 2; if (e < m) { m = e; best = o; } } return best; };
room.extra = () => { const b = S.aboard, now = performance.now();
  if (b) { if (b.hop || Math.abs(b.v) > 1.3) return null; if (now - spotAt > (b.k.model ? 600 : 300)) { spotAt = now; const s = standBy(b); spot = s ? { label: 'ירידה לחוף', run: () => land(b, s) } : null; if (!spot) { const o = beside(b); if (o && !b.k.model) spot = { label: o.k.kind === 'ship' ? 'עלייה לאונייה' : 'מעבר לסירת המשא', run: () => board(o, b) }; else if (b.k.kind === 'ship' && Math.abs(b.v) < 0.5) spot = { label: 'ירידה לסירה', run: () => { const o = tender(b); if (o) { build(o); board(o, b); } else toast('אין כאן מקום להוריד סירה.'); } }; } } return spot; }
  const e = extra0 && extra0(); if (e) return e; let best = null, m = 9; for (const o of S.boats.values()) { const d = edge(o); if (d < o.k.reach && d < m && Math.abs(p.y - sea(o.x, o.z)) < o.k.high && floats(o)) { m = d; best = o; } }
  return best && { label: NAME[best.k.kind], run: () => { best.real = true; if (!best.root) build(best); board(best); } }; };
const ride0 = toggleRide; toggleRide = function () { if (S.aboard) { toast('קודם יורדים לחוף.'); return; } return ride0(); }; $('ride').onclick = () => toggleRide();
let last = 0, look = 0, wished = 0, shut = false;
(window.__frameFX ||= []).push((t, camera, player, dayness) => {
  if (!window.__regions || !window.__boat || !window.__siteCols) return; V.a ||= new window.THREE.Vector3(); V.b ||= new window.THREE.Vector3(); const dt = cl(t - last, 0, 0.1); last = t;
  if (S.wish && (!window.__arriving && shut || performance.now() - wished > 700)) { wished = performance.now(); if ((S.beside(S.wish) || S.tries++ > 20) && !window.__arriving) S.wish = null; shut = window.__arriving; } // behind the curtain, as soon as the floors are known
  const b = S.aboard; if (b && S.was && near(...S.was) > 60) { S.was = null; leave(b, true); }
  if (t - look > 0.5 || t < look) { look = t; harbours(b); }
  for (const o of S.boats.values()) { const d = near(o.x, o.z); if (d > o.k.far) { if (o.root) hide(o); continue; } if (!o.real) continue; crew(o, d < 70 && !(window.__room && window.__room.on)); show(o, dt); } // the men first: show() gives them their place
  draw(t);
  if (b || wake) foam(S.aboard, t); if (wake && wake.visible) { wake.material.uniforms.uT.value = t % 3600; wake.material.uniforms.uDay.value = dayness; }
});
// ---------- the vessels that lie in the harbours ----------
const fresh = (id, x, z, h, kind, len = 8.4, sabbath = 0, open = 0) => ({ id, x, z, h, k: kindOf(kind, len), sabbath, open, v: 0, turn: 0, up: 0, fill: 0, heel: 0, row: 0, stroke: 0, trim: 0, trails: [1, 1], no: [true, true] });
S.moor = (id, x, z, h, kind = 'boat', len = 8.4, sabbath = 0, open = 0, baked = false) => { if (!S.moored.has(id)) S.moored.set(id, { x, z, h, kind, len, sabbath, open, baked, box: [x, z, h, len, kindOf(kind, len).wide] }); };
function harbours(b) { // who is there: a vessel that was left far away is back in its place when the player comes to the harbour again
  for (const [id, x, z, h, sabbath] of S.berths) { const o = S.boats.get(id), d = near(x, z); if (d < 700 && (!o || o !== b && near(o.x, o.z) > 700)) { if (o) hide(o); const q = fresh(id, x, z, h, 'boat', 8.4, sabbath); q.real = q.ok = true; S.boats.set(id, q); } }
  let best = null, m = 45; for (const [id, q] of S.moored) { const R = kindOf(q.kind, q.len).far; let o = S.boats.get(id); const d = near(q.x, q.z); if (d < R && (!o || o !== b && d < 700 && near(o.x, o.z) > R)) { if (o) hide(o); o = fresh(id, q.x, q.z, q.h, q.kind, q.len, q.sabbath, q.open); S.boats.set(id, o); draw.stale = true; } else if (o && d > R + 200 && !o.moved && o !== b) { hide(o); S.boats.delete(id); draw.stale = true; continue; }
    if (!o) continue; if (o === b) o.moved = true; if (o.k.model && !o.dim !== d < (o.dim ? 150 : 190)) { o.dim = !o.dim; draw.stale = true; } const e = edge(o); if (!o.open && e < m) { m = e; best = o; } if (o.real && !o.moved && e > 60) { o.real = false; hide(o); draw.stale = true; } }
  if (best && !best.real) { best.real = true; draw.stale = true; } }
const heaps = {}; function draw(t) { // those that lie still, all of one kind in one go
  if (S.boats.size === 0 && !draw.stale) return; const T = window.THREE, by = {}; if (draw.stale || !draw.by) { for (const o of S.boats.values()) if (!o.real) (by[o.k.kind + (o.open ? ' open' : '') + (o.dim ? ' far' : '')] ||= []).push(o); draw.by = by; draw.stale = false; for (const k in heaps) if (!by[k]) heaps[k].forEach((q) => { q.visible = false; }); draw.new = true; }
  for (const key in draw.by) { const L = draw.by[key], kind = L[0].k.kind; let H = heaps[key]; if (!H || H.cap < L.length) { if (H) H.forEach((q) => { window.__scene.remove(q); q.dispose(); }); const [wood, cloth] = window.__boat(T, key === 'boat open'), geo = kind === 'boat' ? [wood.geometry, cloth.geometry] : ['wood', 'cloth'].map((n) => window.__ship(kind, / far$/.test(key)).part(T, n)); H = heaps[key] = geo.map((g, i) => { const q = new T.InstancedMesh(g, [wood, cloth][i].material, L.length + 4); q.castShadow = q.receiveShadow = true; q.name = 'moored ' + key; window.__scene.add(q); return q; }); H.cap = L.length + 4; }
    if (!draw.new && Math.min(...L.map((o) => near(o.x, o.z))) > 250) continue; // far away nobody sees them rock
    L.forEach((o, i) => { const q = o.k === BOAT ? 1 : 0.7; V.e ||= new T.Euler(0, 0, 0, 'YXZ'); V.q ||= new T.Quaternion(); V.m ||= new T.Matrix4(); V.m.compose(V.a.set(o.x, lift(o), o.z), V.q.setFromEuler(V.e.set(0.012 * q * Math.sin(time * 1.7 * q + 1 + o.z), Math.PI / 2 - o.h, 0.012 * q * Math.sin(time * 1.1 * q))), V.b.setScalar(o.k.scale)); for (const h of H) h.setMatrixAt(i, V.m); });
    for (const h of H) { h.count = L.length; h.visible = true; h.instanceMatrix.needsUpdate = true; if (draw.new) h.computeBoundingSphere(); } }
  draw.new = false; }
// where a ship has sailed away from a quay whose stones still know its deck, there is only water now
{ let set = false, M = []; (window.__frameFX ||= []).push(() => { if (set || !window.__siteHit || !window.__siteFloor) return; set = true; const h0 = window.__siteHit, f0 = window.__siteFloor, gone = (x, z) => { if (M.n !== S.moored.size) { M = [...S.moored].filter(([, q]) => q.baked); M.n = S.moored.size; } for (let i = 0; i < M.length; i++) { const q = M[i][1]; if (Math.abs(x - q.box[0]) > 60 || Math.abs(z - q.box[1]) > 60 || !inside(x, z, q.box, 0)) continue; const o = S.boats.get(M[i][0]); if (o && Math.hypot(o.x - q.x, o.z - q.z) > 2) return true; } return false; }; window.__siteHit = (x, z, m) => gone(x, z) || h0(x, z, m); window.__siteFloor = (x, z) => gone(x, z) ? null : f0(x, z); }); }
// direct links: #sail-<id> opens the game beside the boat that waits there
const home = (id) => { const m = S.moored.get(id); return m ? [id, m.x, m.z, m.h, m.kind, m.len] : S.berths.find((b) => b[0] === id); };
S.go = (id) => { const q = home(id); if (!q) return; let n = 0; window.__linkWait = true;
  const go = () => { const sites = window.__landSites || []; if (!sites.length || !window.travelLand) { if (n++ < 240) setTimeout(go, 250); else window.__linkWait = false; return; }
    const lat = 31.7781 + (q[1] - 6) / 111000, lon = 35.2354 + (q[2] - 25) / 94370, s = sites.reduce((a, c) => (Math.hypot(c.lat - lat, c.lon - lon) < Math.hypot(a.lat - lat, a.lon - lon) ? c : a)); chooseTime(600); travelLand(s.he, lat, lon); window.__linkWait = false; S.wish = id; S.tries = 0; }; go(); };
S.beside = (id) => { const q = home(id), b = q && near(q[1], q[2]) < 90 && fresh(id, q[1], q[2], q[3], q[5] ? q[4] : 'boat', q[5]), s = b && standBy(b); if (!s) return false; [p.x, p.y, p.z] = s; yaw = p.heading = Math.atan2(b.x - p.x, p.z - b.z); return true; };
Object.assign(S, { free, touch, standBy, board, land, dry, edge, tender, fresh });
})();
// Where a boat waits for the player: [name, x, z, heading, 1 = its men are Jews and do not sail on the Sabbath]. Found on the built game: water deep enough under the whole hull,
// no other boat in the way, and a place to stand beside it. Quays and moles where the game has them, otherwise the beach, where one wades to the boat.
// Harbours are known at Caesarea, Dora, Ptolemais, Magdala, Capernaum, Tiberias, Gergesa and below Hippos, and Josephus speaks of boats on the Dead Sea (War 4.439, 4.481).
// The exact spots, and boats at Sycaminum, En Gedi, Ein Feshkha and the shore below Bethsaida, are guesses.
__sail.berths = [
  ['caesarea', 80350.6, -32455.6, 2.112, 0],
  ['ptolemais', 126664.5, -14782.5, 1.823, 0],
  ['dora', 92951.1, -30084.8, 1.9, 0],
  ['sycaminum', 116084.5, -26513.5, 1.309, 1],
  ['magdala', 116236.2, 26550.4, 1.571, 1],
  ['tiberias', 111900.5, 29118, 1.309, 1],
  ['capernaum', 122372.5, 32198, 2.356, 1],
  ['bethsaida', 124000, 37033.5, 0, 1],
  ['gergesa', 116034.4, 38706.3, 1.309, 0],
  ['hippos', 110544.6, 38172.1, 1.047, 0],
  ['feshkha', -7045.2, 20705.5, 1.309, 1],
  ['engedi', -35259.9, 15180.5, 2.356, 1]
];
// What stands in the water and is only drawn, so that nothing else knows of it: [x, z, heading, length, width]
__sail.ships = [
  ...[[80784.0,-32809.0,0,6.4,6.4],[80797.0,-32819.0,0,6.4,6.4],[80808.0,-32831.0,0,6.4,6.4],[80757.0,-32758.0,0,6.4,6.4],[80769.0,-32747.0,0,6.4,6.4],[80778.0,-32734.0,0,6.4,6.4]], // the six pillars with statues in the harbour of Caesarea (caesarea/build/gen.py)
  ...[[116309.7,26554.4,-2.479,10.8,3.4],[116303.4,26562.3,-2.459,10.6,3.4],[116297.2,26569.8,-2.446,10.1,3.4],[116291.4,26576.8,-2.438,9.2,3.4],[116286.2,26582.9,-2.432,8.1,3.4],[116281.7,26588.0,-2.422,6.7,3.4],[116278.1,26592.0,-2.391,5.2,3.4],[116275.4,26594.7,-2.294,3.7,3.4],[116273.4,26596.1,-1.956,2.4,3.4],[116272.0,26596.4,-1.571,1.8,3.4],[116270.9,26596.4,-1.571,1.6,3.4],[116269.8,26596.4,-1.571,1.7,3.4]], // the breakwater of Magdala (north/towns/magdala.py)
];
// The ships in the harbour of Caesarea, where caesarea/build/gen.py put them: [x, z, heading, length], ships from 19 m, open cargo boats below. The town's own stones leave them out (cut in baked/caesarea.js).
__sail.fleet = [[80333.4,-32469.5,2.112,24],[80370.9,-32446.5,5.254,21],[80395.8,-32429.6,2.112,11],[80407.8,-32422.4,2.112,10],[80422.4,-32415.7,2.112,19],[80365.8,-32546.6,5.254,22],[80392.5,-32532.9,2.112,10],[80320.1,-32539.8,3.683,20],[80404.7,-32699.2,0.14,26],[80413.6,-32746.2,3.466,22],[80434.7,-32785.4,0.601,30],[80457.4,-32818.2,0.73,12],[80498.3,-32857.7,0.828,25],[80544.6,-32888.6,1.192,20],[80569.7,-32897.8,1.354,11],[80633.0,-32897.8,1.737,24],[80676.4,-32881.7,2.134,28],[80522.0,-32665.0,2.771,12],[80612.0,-32615.0,3.971,11],[80647.0,-32730.0,0.571,13],[80552.0,-32755.0,2.071,27],[80832.0,-32787.0,4.271,24]];
__sail.fleet.forEach(([x, z, h, len], i) => __sail.moor(i ? 'caesarea-' + i : 'caesarea-ship', x, z, h, len < 16 ? 'coaster' : 'ship', len, 0, 0, true));

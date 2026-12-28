// The theatre of Caesarea, whole: seats, stairs, gallery, roof, outer wall with two rows of arches, and the side courts with their gates.
// node theatre.mjs < ground.json > theatre.json: the same shape three times, for near, middle and far, each closed in itself. The simplifier of
// pack.mjs never touches them (far = 7, 5, 6): it moved the edges of thin curved walls apart, and one saw the sky between the rows.
// Guesses: two rows of arches outside (after theatres of the time), height and gates of the side courts (Vitruvius 5.6: both parts were joined).
// a = back to the east from the middle of the half circle, b = north, h = over the painted floor. Mesh: x = east, y = up, z = -north.
import fs from 'fs';
const G = JSON.parse(fs.readFileSync(0)), GX = 0, GZ = 0; let Q = 0; // Q: 0 near, 1 middle, 2 far
const ground = (X, Z) => { const u = Z - G.e0, v = X - G.n0, i = Math.min(G.w - 2, Math.max(0, Math.floor(u))), j = Math.min(G.h - 2, Math.max(0, Math.floor(v))), a = u - i, b = v - j, k = j * G.w + i; return (G.y[k] * (1 - a) + G.y[k + 1] * a) * (1 - b) + (G.y[k + G.w] * (1 - a) + G.y[k + G.w + 1] * a) * b; }; // the town's floor, a height every metre
const rnd = (n) => { const q = Math.sin(n * 91.7 + 3.1) * 43758.5453; return q - Math.floor(q); };
  const TH = { e: -134, n: -489, y: 5.6, c: Math.cos(21.5 * Math.PI / 180), s: Math.sin(21.5 * Math.PI / 180), stairs: [1, 2, 3, 4, 5, 6].map((j) => -Math.PI / 2 + Math.PI * j / 7) };
  const inTheatre = (r, t) => { const a = r * Math.cos(t), b = r * Math.sin(t); return [GX + TH.n - a * TH.s + b * TH.c, GZ + TH.e + a * TH.c + b * TH.s]; }; // t: 0 = the middle, back to the east; + = north
  const GATE = -9, HIGH = 10.45;
  function* sides() {
    const V = [], N = [], L = [], UV = [], C = [], I = [], SC = { 0: 1.6, 1: 1.8, 3: 2.2, 4: 1, 7: 0.8 }, LIME = [238, 228, 206], STONE = [224, 210, 178], OCHRE = [206, 168, 104], WOOD = [120, 86, 56], y0 = TH.y;
    const put = (a, b, h) => [TH.e + a * TH.c + b * TH.s, y0 + h, -(TH.n - a * TH.s + b * TH.c)];
    const worn = (a, b, h) => 0.96 + 0.06 * Math.sin(a * 1.3 + b * 0.9 + h * 0.4) * Math.sin(h * 0.8 + b * 0.37) + 0.03 * Math.sin((a + b) * 3.1 + h * 0.3); // plaster that has seen some winters
    function quad(P, n, layer, tint, sky = 0.6) { // P: four corners [a, b, height] in order, n: the way it faces [a, b, up]
      const step = [1.6, 3.2, 9][Q], cuts = (p, q) => { // where a long side is divided: at whole steps from the axes, so that walls that meet have their points in common
        const k = [0, 1, 2].filter((i) => Math.abs(q[i] - p[i]) > 1e-6), l = Math.hypot(...p.map((v, i) => v - q[i])); if (layer !== 3) return [0, 1]; if (k.length !== 1) { const n = Math.ceil(l / step); return Array.from({ length: n + 1 }, (_, i) => i / n); }
        const x = p[k[0]], d = q[k[0]] - x, o = [0, 1]; for (let v = Math.ceil(Math.min(x, x + d) / step) * step; v < Math.max(x, x + d); v += step) { const c = (v - x) / d; if (c * l > 0.02 && (1 - c) * l > 0.02) o.push(c); } return o.sort((a, b) => a - b); };
      const U = cuts(P[0], P[1]), W = cuts(P[0], P[3]), at = (u, v) => P[0].map((q, k) => (q * (1 - u) + P[1][k] * u) * (1 - v) + (P[3][k] * (1 - u) + P[2][k] * u) * v);
      if (U.length + W.length < 5) return tile(P, n, layer, tint, sky); for (let i = 1; i < U.length; i++) for (let j = 1; j < W.length; j++) tile([at(U[i - 1], W[j - 1]), at(U[i], W[j - 1]), at(U[i], W[j]), at(U[i - 1], W[j])], n, layer, tint, sky); }
    const turn = (n) => [n[0] * TH.c + n[1] * TH.s, n[2], n[0] * TH.s - n[1] * TH.c];
    function tile(P, n, layer, tint, sky, uv) { // n and sky: one for the whole face, or one for each corner
      const each = Array.isArray(n[0]), o = V.length / 3, q = P.map((v) => put(...v)), m = turn(each ? [0, 1, 2].map((k) => n[0][k] + n[1][k] + n[2][k]) : n), u = q[2].map((v, i) => v - q[0][i]), w = q[3].map((v, i) => v - q[1][i]); // the two diagonals: two corners may fall together
      const x = (u[1] * w[2] - u[2] * w[1]) * m[0] + (u[2] * w[0] - u[0] * w[2]) * m[1] + (u[0] * w[1] - u[1] * w[0]) * m[2];
      P.forEach(([a, b, h], i) => { V.push(...q[i]); N.push(...(each ? turn(n[i]) : m)); L.push(layer); const light = Array.isArray(sky) ? sky[i] : sky, along = uv ? uv[i] : Math.abs(n[2]) > 0.7 ? [a, b] : [Math.abs(n[0]) > Math.abs(n[1]) ? b : a, h]; UV.push(along[0] / SC[layer] * 1500, along[1] / SC[layer] * 1500); const dust = layer === 3 ? worn(a, b, h) * (h < 0.9 ? 0.84 + 0.18 * Math.max(0, h) : 1) : 1; C.push(...tint.map((v) => Math.min(1, v / 255 * dust)), h < 0.5 ? light * 0.85 : light); });
      I.push(...(x > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map((k) => o + k)); }
    function box(a0, a1, b0, b1, h0, h1, layer, tint, skip = '') { [a0, a1] = a0 < a1 ? [a0, a1] : [a1, a0]; [b0, b1] = b0 < b1 ? [b0, b1] : [b1, b0]; const R = h0 < 0.9 && h1 > 2 ? [[h0, 0.9], [0.9, h1]] : [[h0, h1]];
      for (const [p, q] of R) { quad([[a0, b0, p], [a0, b1, p], [a0, b1, q], [a0, b0, q]], [-1, 0, 0], layer, tint); quad([[a1, b0, p], [a1, b1, p], [a1, b1, q], [a1, b0, q]], [1, 0, 0], layer, tint); quad([[a0, b0, p], [a1, b0, p], [a1, b0, q], [a0, b0, q]], [0, -1, 0], layer, tint); quad([[a0, b1, p], [a1, b1, p], [a1, b1, q], [a0, b1, q]], [0, 1, 0], layer, tint); }
      quad([[a0, b0, h1], [a1, b0, h1], [a1, b1, h1], [a0, b1, h1]], [0, 0, 1], layer, tint, 0.74); if (h0 > 0.5) quad([[a0, b0, h0], [a1, b0, h0], [a1, b1, h0], [a0, b1, h0]], [0, 0, -1], layer, tint, 0.4); }
    for (const s of [-1, 1]) {
      const D = -1.6, S = (v) => s * v; // the footing goes into the ground
      box(-18, -17, S(20), S(40.5), D, HIGH, 3, LIME); // along the back, in line with the stage building
      box(-17, GATE - 1.8, S(39.5), S(40.5), D, HIGH, 3, LIME); box(GATE + 1.8, 0.1, S(39.5), S(40.5), D, HIGH, 3, LIME); // the side, left and right of the gate
      const K = [14, 8, 5][Q], at = (i) => { const t = Math.PI * i / K; return [GATE - 1.8 * Math.cos(t), 3 + 1.8 * Math.sin(t)]; };
      for (let i = 0; i < K; i++) { const [a, h] = at(i), [a2, h2] = at(i + 1), t = Math.PI * (i + 0.5) / K;
        for (const [b, n] of [[39.5, -1], [40.5, 1]]) { quad([[a, S(b), h], [a2, S(b), h2], [a2, S(b), HIGH], [a, S(b), HIGH]], [0, S(n), 0], 3, LIME);
          const o = (q) => [GATE + (q[0] - GATE) * 1.26, 3 + (q[1] - 3) * 1.26], f = b + n * 0.07, tone = STONE.map((v) => v * (0.94 + 0.1 * rnd(i * 7 + b + s))); // the ring of cut stones
          quad([[a, S(f), h], [a2, S(f), h2], [o([a2])[0], S(f), o([a2, h2])[1]], [o([a])[0], S(f), o([a, h])[1]]], [0, S(n), 0], 1, tone); quad([[o([a])[0], S(f), o([a, h])[1]], [o([a2])[0], S(f), o([a2, h2])[1]], [o([a2])[0], S(b), o([a2, h2])[1]], [o([a])[0], S(b), o([a, h])[1]]], [-Math.cos(t), 0, Math.sin(t)], 1, tone); }
        quad([[a, S(39.43), h], [a2, S(39.43), h2], [a2, S(40.57), h2], [a, S(40.57), h]], [Math.cos(t), 0, -Math.sin(t)], 1, STONE, 0.5); }
      quad([[GATE - 1.8, S(39.5), HIGH], [GATE + 1.8, S(39.5), HIGH], [GATE + 1.8, S(40.5), HIGH], [GATE - 1.8, S(40.5), HIGH]], [0, 0, 1], 3, LIME, 0.74);
      for (const j of [-1, 1]) { const e = GATE + j * 1.8; box(e, e + j * 0.47, S(39.43), S(40.57), D, 3, 1, STONE); box(e - j * 0.04, e + j * 0.55, S(39.36), S(40.64), 2.82, 3.04, 1, STONE); // the posts and their caps
        box(e - j * 0.1, e - j * 0.02, S(37.75), S(39.45), 0.06, 2.95, 4, WOOD); for (const h of [0.5, 1.5, 2.5]) box(e - j * 0.13, e - j * 0.1, S(37.8), S(39.4), h, h + 0.14, 4, WOOD.map((v) => v * 0.8)); } // the leaves stand open
      box(GATE - 1.8, GATE + 1.8, S(39.4), S(40.7), D, 0.05, 1, STONE); // the sill
      for (let i = 0; i <= 4; i++) box(-18.22, -18, S(20 + i * 5.03) - 0.4, S(20 + i * 5.03) + 0.4, D, HIGH - 0.5, 3, LIME); // flat pillars, like those on the back of the stage building
      for (const a of [-17.6, -13.4, -4.6, -0.4]) box(a - 0.4, a + 0.4, S(40.5), S(40.72), D, HIGH - 0.5, 3, LIME);
      for (const [h, k, d] of [[HIGH - 0.5, 0.16, 0.18], [HIGH - 0.32, 0.26, 0.16], [HIGH - 0.16, 0.36, 0.2]]) { box(-18 - k, -17 + k, S(20), S(40.5 + k), h, h + d, 1, STONE); box(-17 + k, 0.1, S(39.5 - k), S(40.5 + k), h, h + d, 1, STONE); } // the cornice
      box(-17, -16.97, S(20.1), S(39.5), 0.02, 1.35, 3, OCHRE); for (const [p, q] of [[-16.97, GATE - 2.3], [GATE + 2.3, 0]]) box(p, q, S(39.47), S(39.5), 0.02, 1.35, 3, OCHRE); // the painted foot of the walls inside, as in the rest of the town
    }
    yield* bowl(tile, box);
    for (const t of TH.stairs) for (const [r, d, h] of [[9.275, 1.45, 0.29], [9.625, 0.75, 0.54]]) { // the two low steps at the foot of each inner stair
      const c = Math.cos(t), s = Math.sin(t), P = (a, b, z) => [(r + a * d / 2) * c - b * 0.7 * s, (r + a * d / 2) * s + b * 0.7 * c, z], F = (q, n) => tile(q, n, 0, [205, 189, 156], 0.6);
      F([P(-1, -1, h), P(-1, 1, h), P(1, 1, h), P(1, -1, h)], [0, 0, 1]); F([P(-1, -1, -0.05), P(-1, 1, -0.05), P(-1, 1, h), P(-1, -1, h)], [-c, -s, 0]);
      for (const b of [-1, 1]) F([P(-1, b, -0.05), P(1, b, -0.05), P(1, b, h), P(-1, b, h)], [-s * b, c * b, 0]); }
    return { V, N, L, UV, C, I };
  }
  function* bowl(tile, box) { // it stops now and then, so that whoever walks or flies towards the town meanwhile feels nothing
    const UP = [0.408, 0.415, 0.46][Q], PI = Math.PI, WHITE = [230, 220, 197], TREAD = [222, 209, 181], STEP = [200, 185, 153], LIME = [229, 217, 192], STONE = [216, 201, 168], OCHRE = [208, 176, 122], RED = [148, 68, 48], ROOF = [170, 100, 72], WOOD = [120, 86, 56], shade = (c, k) => c.map((v) => v * k);
    const at = (r, t, h) => [r * Math.cos(t), r * Math.sin(t), h], row = (i) => 10 + 0.74 * i + (i > 14 ? 2.2 : 0), TOP = 12.4, OUT = 40, ROW = 30;
    function ring(p, q, way, layer, tint, sky, n = 64, t0 = -PI / 2, t1 = PI / 2) { // a band round the half circle from p to q, each [radius, height]; way: how it faces [outwards, up]
      if (Q === 2 && n > 60) n = 32; const s = Array.isArray(sky) ? sky : [sky, sky], steep = Math.abs(q[1] - p[1]) > Math.abs(q[0] - p[0]), l = Math.hypot(...way), v = (k) => (steep ? k[1] : k[0]), R = (p[0] + q[0]) / 2;
      for (let i = 0; i < n; i++) { const a = t0 + (t1 - t0) * i / n, b = t0 + (t1 - t0) * (i + 1) / n, N = (t) => [way[0] / l * Math.cos(t), way[0] / l * Math.sin(t), way[1] / l];
        tile([at(p[0], a, p[1]), at(p[0], b, p[1]), at(q[0], b, q[1]), at(q[0], a, q[1])], [N(a), N(b), N(b), N(a)], layer, tint, [s[0], s[0], s[1], s[1]], [[a * R, v(p)], [b * R, v(p)], [b * R, v(q)], [a * R, v(q)]]); } }
    function turned(r, t, h, prof, layer, tint, sky, n = 10, half = 0) { // something turned on a wheel, at radius r and angle t; half: only the side that faces out
      n = [n, half ? 8 : 6, half ? 6 : 4][Q]; if (Q === 2) prof = prof.filter((_, i) => i === 0 || i === prof.length - 1 || Math.abs(prof[i][1] - prof[i - 1][1]) > 1); const [x, y] = at(r, t, 0), m = half ? n / 2 : n, g = (i) => (half ? t - PI / 2 + PI * i / m : 2 * PI * i / m);
      for (let k = 0; k + 1 < prof.length; k++) { const [r0, h0] = prof[k], [r1, h1] = prof[k + 1], l = Math.hypot(h1 - h0, r1 - r0) || 1, N = (a) => [Math.cos(a) * (h1 - h0) / l, Math.sin(a) * (h1 - h0) / l, (r0 - r1) / l];
        for (let i = 0; i < m; i++) { const a = g(i), b = g(i + 1), P = (q, w, z) => [x + Math.cos(w) * q, y + Math.sin(w) * q, h + z]; tile([P(r0, a, h0), P(r0, b, h0), P(r1, b, h1), P(r1, a, h1)], [N(a), N(b), N(b), N(a)], layer, tint, sky, [[a * r0, h0], [b * r0, h0], [b * r0, h1 + r1 - r0], [a * r0, h1 + r1 - r0]]); } } }
    function block(t, r0, r1, w, h0, h1, layer, tint, sky = 0.6) { // a block whose middle lies at angle t, w wide
      const c = Math.cos(t), s = Math.sin(t), P = (r, k, h) => [r * c - k * w / 2 * s, r * s + k * w / 2 * c, h], F = (q, n) => tile(q, n, layer, tint, sky, q.map((_, i) => [[0, 0], [1, 0], [1, 1], [0, 1]][i].map((v, j) => v * (j ? Math.max(h1 - h0, n[2] ? r1 - r0 : 0) : Math.abs(n[0] * c + n[1] * s) > 0.5 || n[2] ? w : r1 - r0))));
      F([P(r0, -1, h0), P(r0, 1, h0), P(r0, 1, h1), P(r0, -1, h1)], [-c, -s, 0]); F([P(r1, -1, h0), P(r1, 1, h0), P(r1, 1, h1), P(r1, -1, h1)], [c, s, 0]); F([P(r0, -1, h1), P(r0, 1, h1), P(r1, 1, h1), P(r1, -1, h1)], [0, 0, 1]);
      for (const k of [-1, 1]) F([P(r0, k, h0), P(r1, k, h0), P(r1, k, h1), P(r0, k, h1)], [-s * k, c * k, 0]); }
    // the rows: a seat leans back under its edge
    ring([10, -0.3], [10, 0.42], [-1, 0], 1, STONE, [0.4, 0.5]);
    for (let i = 0; i < ROW; i++) { yield; const q = row(i), z = 0.4 + 0.4 * i, n = q > 22 ? 80 : 64, k = 0.97 + 0.05 * rnd(i * 3.7);
      ring([q + 0.07, z], [q, z + 0.3], [-1, -0.2], 3, shade(WHITE, 0.92 * k), [0.36, 0.52], n); ring([q, z + 0.3], [q, z + 0.4], [-1, 0.25], 3, shade(WHITE, k), 0.7, n);
      ring([q, z + 0.4], [q + 0.82, z + 0.4], [0, 1], 3, shade(TREAD, k), [0.8, 0.52], n); if (i === 14) ring([q + 0.8, z + 0.4], [q + 3.02, z + 0.4], [0, 1], 0, STEP, [0.76, 0.5], n);
      for (const t of TH.stairs) { const w = 0.5 / q, e = row(i + 1); ring([q + 0.01, z + UP], [Math.min(q + 0.8, e), z + UP], [0, 1], 0, STEP, 0.62, 2, t - w, t + w); if (Q < 2 && i < ROW - 1) block(t, e - 0.37, e + 0.06, 1, z + 0.38, z + 0.6, 0, STEP, 0.6); } }
    // the gallery over the last row
    ring([row(ROW), TOP], [39.45, TOP], [0, 1], 0, STEP, [0.6, 0.34], 64); ring([39.4, TOP], [39.4, TOP + 1.3], [-1, 0], 3, RED, [0.28, 0.36]); ring([39.4, TOP + 1.3], [39.4, 18.85], [-1, 0], 3, OCHRE, [0.36, 0.28]); ring([39.37, TOP + 1.28], [39.37, TOP + 1.38], [-1, 0], 1, STONE, 0.4);
    for (let j = 0; j < 25; j++) { yield; turned(35, -PI / 2 + 0.06 + (PI - 0.12) * j / 24, TOP, [[0.42, -0.02], [0.42, 0.12], [0.33, 0.2], [0.3, 0.3], [0.3, 1.5], [0.26, 3.8], [0.3, 3.86], [0.42, 4.03], [0.42, 4.22]], 3, WHITE, 0.55); }
    ring([34.6, 16.6], [34.6, 17.3], [-1, 0], 3, WHITE, 0.6); ring([34.6, 16.6], [35.4, 16.6], [0, -1], 3, WHITE, 0.4); ring([35.4, 16.6], [35.4, 17.7], [1, 0], 3, WHITE, 0.32);
    ring([34.5, 17.18], [34.3, 17.32], [-1, -0.6], 1, STONE, 0.5); ring([34.3, 17.32], [34.3, 17.5], [-1, 0], 7, ROOF, 0.6); ring([34.6, 17.18], [34.5, 17.18], [0, -1], 1, STONE, 0.4); ring([34.3, 17.5], [40.62, 19.13], [-0.25, 1], 7, ROOF, 0.78, 96); ring([34.3, 17.32], [40.62, 18.95], [0.25, -1], 4, WOOD, 0.3); ring([40.62, 18.95], [40.62, 19.13], [1, 0], 7, ROOF, 0.6);
    yield;
    // the two ends beside the stage: walls that follow the rows, with a stone coping
    for (const s of [-1, 1]) { for (let i = 0; i < ROW; i++) { const a = s * row(i), b = s * row(i + 1), h = 1.3 + 0.4 * i; box(0, 0.5, a, b, -1.6, h, 3, LIME); box(-0.06, 0.56, a - s * 0.06, b, h, h + 0.1, 1, STONE); } box(0, 0.5, s * row(ROW), s * 39.9, -1.6, 18.9, 3, LIME); }
    // the outer wall
    const B = 27, D = PI / B, W = 2 * OUT * Math.sin(D / 2), O = 2.6, S = (W - O) / 2, K = [10, 8, 5][Q], DOORS = [4, 9, 13, 17, 22];
    const foot = (t) => { const [X, Z] = inTheatre(41, t); return Math.min(1.5, ground(X, Z, TH.y, true) - TH.y); };
    for (let j = 0; j < B; j++) { yield; const t0 = -PI / 2 + j * D, p0 = at(OUT, t0, 0), p1 = at(OUT, t0 + D, 0), u = [(p1[0] - p0[0]) / W, (p1[1] - p0[1]) / W], n = [Math.cos(t0 + D / 2), Math.sin(t0 + D / 2), 0], P = (s, h, d = 0) => [p0[0] + u[0] * s - n[0] * d, p0[1] + u[1] * s - n[1] * d, h];
      const g = Math.min(foot(t0 + 0.01), foot(t0 + D / 2), foot(t0 + D - 0.01)), high = (19 - g) / 2, tone = 0.95 + 0.06 * rnd(j + 0.3), C = shade(LIME, tone), face = (Q, N, layer, tint, sky, flat) => tile(Q.map((q) => P(...q)), N, layer, tint, sky, Q.map((q) => (flat ? [q[0], q[2] || 0] : N === n ? [q[0], q[1]] : [q[2] || 0, q[1]])));
      for (const v of [0, 1]) { const b = g + v * high, low = v ? b : g - 1.2, e = b + high, sp = e - 3.2, Z = v ? 0.5 : 1.5, arc = (i) => [S + O / 2 - O / 2 * Math.cos(PI * i / K), sp + O / 2 * Math.sin(PI * i / K)], floor = v ? b + 0.95 : low;
        for (const [x0, x1] of [[0, S], [S + O, W]]) for (const [h0, h1] of [[low, b + 2], [b + 2, sp], [sp, e]]) face([[x0, h0], [x1, h0], [x1, h1], [x0, h1]], n, 3, C, 0.6); // the piers
        if (v) { face([[S, low], [S + O, low], [S + O, floor], [S, floor]], n, 3, C, 0.6); face([[S, floor], [S + O, floor], [S + O, floor, Z], [S, floor, Z]], [0, 0, 1], 0, STEP, [0.6, 0.6, 0.35, 0.35], 1); } // a breast wall in the upper arches
        face([[S, floor], [S, sp], [S, sp, Z], [S, floor, Z]], [u[0], u[1], 0], 3, C, [0.5, 0.5, 0.3, 0.3]); face([[S + O, floor], [S + O, sp], [S + O, sp, Z], [S + O, floor, Z]], [-u[0], -u[1], 0], 3, C, [0.5, 0.5, 0.3, 0.3]);
        face([[S, floor, Z], [S + O, floor, Z], [S + O, sp, Z], [S, sp, Z]], n, 3, shade(OCHRE, 0.95), 0.34);
        for (let i = 0; i < K; i++) { const [a, h] = arc(i), [a2, h2] = arc(i + 1), m = PI * (i + 0.5) / K, w = [u[0] * Math.cos(m), u[1] * Math.cos(m), -Math.sin(m)];
          face([[a, h], [a2, h2], [a2, e], [a, e]], n, 3, C, 0.6); tile([P(a, h), P(a2, h2), P(a2, h2, Z), P(a, h, Z)], w, 3, C, [0.45, 0.45, 0.28, 0.28], [[i * 0.4, 0], [i * 0.4 + 0.4, 0], [i * 0.4 + 0.4, Z], [i * 0.4, Z]]); face([[a, sp, Z], [a2, sp, Z], [a2, h2, Z], [a, h, Z]], n, 3, shade(OCHRE, 0.95), 0.3);
          if (Q === 2) continue; const o = (q) => [S + O / 2 + (q[0] - S - O / 2) * 1.24, sp + (q[1] - sp) * 1.24], c = shade(STONE, 0.93 + 0.1 * rnd(i * 7 + j * 3 + v)), [k, y] = o([a, h]), [k2, y2] = o([a2, h2]); // the ring of cut stones
          face([[a, h, -0.06], [a2, h2, -0.06], [k2, y2, -0.06], [k, y, -0.06]], n, 1, c, 0.64); tile([P(k, y, -0.06), P(k2, y2, -0.06), P(k2, y2, 0), P(k, y, 0)], w.map((q) => -q), 1, c, 0.6, [[0, 0], [0.4, 0], [0.4, 0.06], [0, 0.06]]); }
        if (!v && DOORS.includes(j)) { const x = (W - 1.9) / 2, L = (x0, x1, h0, h1, d, layer, tint) => { face([[x0, h0, d], [x1, h0, d], [x1, h1, d], [x0, h1, d]], n, layer, tint, 0.4); }; L(x - 0.3, x + 2.2, g - 0.4, g + 3.5, Z - 0.06, 1, STONE); for (let i = 0; i < 8; i++) L(x + i * 0.2375 + 0.01, x + i * 0.2375 + 0.2275, g - 0.4, g + 3.1, Z - 0.1, 4, shade(WOOD, 0.85 + 0.25 * rnd(i + j * 9))); for (const h of [0.5, 2.5]) L(x, x + 1.9, g + h, g + h + 0.16, Z - 0.14, 4, shade(WOOD, 0.7)); } } }
    for (let j = 0; j <= B; j++) { yield; const t = -PI / 2 + j * D, g = Math.min(foot(t - 0.02), foot(t + 0.02)), high = (19 - g) / 2; for (const v of [0, 1]) turned(39.98, t, g + v * high, [[0.55, v ? 0 : -1.2], [0.55, 0.22], [0.44, 0.34], [0.4, 0.5], [0.4, 2.4], [0.34, high - 1.7], [0.38, high - 1.62], [0.52, high - 1.42], [0.52, high - 1.2]], 3, LIME, 0.6, 12, 1); }
    for (let j = 0; j < B; j++) { const t0 = -PI / 2 + j * D, g = Math.min(foot(t0 + 0.01), foot(t0 + D / 2), foot(t0 + D - 0.01)), high = (19 - g) / 2; // the beams over both rows
      for (const v of [0, 1]) { const e = g + (v + 1) * high - (v ? 0.05 : 0), band = (p, q, way, layer, sky) => ring([p[0], e + p[1]], [q[0], e + q[1]], way, layer, STONE, sky, 1, t0, t0 + D); band([39.9, -1.2], [40.5, -1.2], [0, -1], 1, 0.4); band([40.5, -1.2], [40.5, -0.5], [1, 0], 3, 0.6); band([40.5, -0.5], [40.8, -0.24], [1, -1], 1, 0.5); band([40.8, -0.24], [40.8, 0], [1, 0], 1, 0.62); band([40.8, 0], [39.9, 0.05], [0, 1], 1, 0.7); } }
  }

const out = []; for (Q = 0; Q < 3; Q++) { const w = sides(); let r; do r = w.next(); while (!r.done); out.push(r.value); }
fs.writeFileSync(1, JSON.stringify(out));

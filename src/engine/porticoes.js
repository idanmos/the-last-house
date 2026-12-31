// The porticoes round the Temple Mount. The columns stand where city.js puts them (mount), so the player still walks round them;
// here they are drawn round, of white stone (War 5.190), and the Royal Stoa gets its high middle aisle, Corinthian capitals
// and carved cedar ceilings (Antiquities 15.411-416). The windows, tiles and the simple capitals of the other porticoes are estimates.
let porticoSet = null;
const porticoes = () => porticoSet || (porticoSet = (() => { // made on first use: eastEdge comes from city.js, which loads later
  const COLS = []; // x, z, height, lower radius, 1 = Royal Stoa
  const row = (n, f, h, r, royal = 0) => { for (let i = 0; i <= n; i++) { const [x, z] = f(i / n - 0.5); COLS.push([x, z, h, r, royal]); } };
  const ROWS = [-266, -257.75, -249.5, -241.25];
  for (const x of ROWS) row(40, (t) => [x, -15 + 268 * t], 10.8, 0.73, 1);
  for (const z of [-144, -138]) row(65, (t) => [-24 + 418 * t, z], 8, 0.54);
  for (let i = 0; i < 7; i++) { const x = -210 + 62 * i, z = eastEdge(x) - 12; row(10, (t) => [x + 62 * t, z], 8.8, 0.57); }
  row(36, (t) => [182, 27 + 236 * t], 8, 0.55);

  // ---- the older columns, and all of the stoa above them, are left out of the city meshes
  const grid = new Map(), key = (x, z) => Math.floor(x / 4) * 4096 + Math.floor(z / 4);
  for (const c of COLS) for (const dx of [-1.2, 1.2]) for (const dz of [-1.2, 1.2]) { const k = key(c[0] + dx, c[1] + dz), l = grid.get(k); if (!l) grid.set(k, [c]); else if (!l.includes(c)) l.push(c); }
  const inStoa = (x, y, z) => x > -268 && x < -239.2 && z > -152 && z < 122 && y > 10.7 && y < 17.2;
  const ofColumn = (x, y, z) => { const l = y > -0.1 && y < 15.05 && grid.get(key(x, z)); return l ? l.find((c) => Math.abs(x - c[0]) < c[3] * 1.56 && Math.abs(z - c[1]) < c[3] * 1.56 && y < (c[4] ? 15.05 : c[2] + 0.02)) : undefined; };
  function cut(buckets) {
    for (const id of [3, 4, 10]) {
      const b = buckets.get(id); if (!b) continue; const p = b.pos, keep = [];
      for (let o = 0; o < p.length; o += 9) {
        const c = id === 4 && ofColumn(p[o], p[o + 1], p[o + 2]);
        if (!(inStoa(p[o], p[o + 1], p[o + 2]) && inStoa(p[o + 3], p[o + 4], p[o + 5]) && inStoa(p[o + 6], p[o + 7], p[o + 8])
          || c && ofColumn(p[o + 3], p[o + 4], p[o + 5]) === c && ofColumn(p[o + 6], p[o + 7], p[o + 8]) === c)) keep.push(o);
      }
      if (keep.length * 9 === p.length) continue;
      for (const [k, w] of [['pos', 9], ['norm', 9], ['uv', 6], ['col', 9]]) { const a = b[k], q = []; for (const o of keep) for (let i = 0, s = o / 9 * w; i < w; i++) q.push(a[s + i]); b[k] = q; }
      if (!keep.length) buckets.delete(id);
    }
  }
  const touches = (x0, z0, x1, z1) => x1 > -270 && x0 < 216 && z1 > -153 && z0 < 146;
  // the same for the light far city of the phones: judged by the middle of each face
  const gone = (x, y, z) => inStoa(x, y, z) || !!ofColumn(x, y, z);

  // ---- shapes: position, normal, uv (metres / 2) and colour, collected by hand
  const kit = () => ({ p: [], n: [], u: [], c: [] });
  function tri(K, a, b, c, col, ua, ub, uc, na, nb, nc) {
    if (!na) { const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], m = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...m) || 1; na = nb = nc = m.map((v) => v / l); }
    K.p.push(...a, ...b, ...c); K.n.push(...na, ...nb, ...nc); K.u.push(...ua, ...ub, ...uc); const [ca, cb, cc] = Array.isArray(col[0]) ? col : [col, col, col]; K.c.push(...ca, ...cb, ...cc);
  }
  function quad(K, a, b, c, d, col, s = 0.5) { // counter-clockwise from outside; uv lies in the plane of the face
    const u = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * s, v = Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]) * s, o = (a[0] * 0.37 + a[2] * 0.61 + a[1] * 0.23) % 1;
    const [ka, kb, kc, kd] = Array.isArray(col[0]) ? col : [col, col, col, col];
    tri(K, a, b, c, [ka, kb, kc], [o, o], [o + u, o], [o + u, o + v]); tri(K, a, c, d, [ka, kc, kd], [o, o], [o + u, o + v], [o, o + v]);
  }
  function box(K, x0, y0, z0, x1, y1, z1, col, skip = '') { // skip: faces nobody sees (b = below, t = top)
    const A = [x0, y0, z0], B = [x1, y0, z0], C = [x1, y0, z1], D = [x0, y0, z1], E = [x0, y1, z0], F = [x1, y1, z0], G = [x1, y1, z1], H = [x0, y1, z1];
    quad(K, B, A, E, F, col); quad(K, D, C, G, H, col); quad(K, A, D, H, E, col); quad(K, C, B, F, G, col);
    if (!skip.includes('t')) quad(K, E, H, G, F, col); if (!skip.includes('b')) quad(K, A, B, C, D, col);
  }
  function lathe(K, pts, seg, scaleU = 1) { // pts: radius, height, shade
    const L = pts.map((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy) || 1; return [dy / l, -dr / l]; });
    for (let j = 0; j < seg; j++) { const t0 = j / seg * 6.28319, t1 = (j + 1) / seg * 6.28319, P = (q, t) => [q[0] * Math.cos(t), q[1], q[0] * Math.sin(t)], N = (n, t) => [n[0] * Math.cos(t), n[1], n[0] * Math.sin(t)];
      for (let i = 0; i + 1 < pts.length; i++) { const q = pts[i], w = pts[i + 1], a = q[2] ?? 1, b = w[2] ?? 1, u0 = j / seg * 3 * scaleU, u1 = (j + 1) / seg * 3 * scaleU, v0 = q[1] * 0.4, v1 = w[1] * 0.4, A = [a, a, a], B = [b, b, b];
        tri(K, P(q, t0), P(w, t1), P(q, t1), [A, B, A], [u0, v0], [u1, v1], [u1, v0], N(L[i], t0), N(L[i + 1], t1), N(L[i], t1)); tri(K, P(q, t0), P(w, t0), P(w, t1), [A, B, B], [u0, v0], [u0, v1], [u1, v1], N(L[i], t0), N(L[i + 1], t0), N(L[i + 1], t1)); } }
  }
  const H = 14.8, G = (v) => [v, v, v]; // a column in units of its own lower radius
  const BASE = [[1.34, 0.36, 0.6], [1.44, 0.44], [1.46, 0.53], [1.42, 0.62], [1.32, 0.68, 0.7], [1.2, 0.7, 0.5], [1.13, 0.8, 0.5], [1.16, 0.89, 0.6], [1.24, 0.92], [1.28, 0.99], [1.24, 1.07], [1.12, 1.1, 0.7], [1.1, 1.14], [1.0, 1.24]];
  const shaft = (top) => [0.05, 0.33, 0.6, 0.85, 1].map((t) => [1 - 0.15 * t * t - 0.004 * t, 1.24 + (top - 1.24) * t]);
  // the bell of a Corinthian capital, carved: two rows of eight acanthus leaves that swell outwards and fold over at their tips
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function carved(ang, v) { // how far the stone stands out from the bell, at an angle and a height 0..1
    let best = 0;
    for (const [h, turn, out] of [[0.44, 0, 0.30], [0.74, 0.5, 0.34]]) {
      const t = v / h; if (t >= 1.02) continue; let d = ang / (Math.PI / 4) - turn; d = Math.abs(d - Math.round(d)) * 2; // 0 on the rib, 1 half way to the next leaf
      const lobe = 0.86 + 0.14 * Math.abs(Math.sin(t * 9.4)), w = (0.94 - 0.55 * sm(0.72, 1, t)) * lobe, e = d / w; if (e >= 1) continue;
      const curl = out * sm(0.5, 0.93, t) * (1 - sm(0.97, 1.02, t) * 0.8) * (1 - 0.62 * e * e), veins = 0.022 * Math.cos(e * 15.7 + t * 5) * (1 - e) + 0.05 * Math.max(0, 1 - e * 6);
      best = Math.max(best, (0.10 + curl + veins) * Math.sqrt(1 - e * e * 0.8) + (turn ? 0 : 0.05));
    }
    return best;
  }
  function bell(K, y0, h, seg, rows) {
    const P = [], at = (j, i) => P[i][(j + seg) % seg];
    for (let i = 0; i <= rows; i++) { const v = i / rows, r = 0.86 + 0.05 * v + 0.32 * sm(0.62, 1, v); P.push(Array.from({ length: seg }, (_, j) => { const t = j / seg * 6.28319, d = carved(t, v), R = r + d; return { p: [R * Math.cos(t), y0 + h * v, R * Math.sin(t)], s: 0.34 + 0.66 * sm(0.0, 0.3, d) + 0.12 * v }; })); }
    const N = P.map((_, i) => P[i].map((_, j) => { const a = at(j + 1, i).p, b = at(j - 1, i).p, c = P[Math.min(rows, i + 1)][j].p, d = P[Math.max(0, i - 1)][j].p, e = a.map((q, k) => q - b[k]), f = c.map((q, k) => q - d[k]), m = [f[1] * e[2] - f[2] * e[1], f[2] * e[0] - f[0] * e[2], f[0] * e[1] - f[1] * e[0]], l = Math.hypot(...m) || 1; return m.map((q) => q / l); }));
    for (let i = 0; i < rows; i++) for (let j = 0; j < seg; j++) { const k = (j + 1) % seg, A = P[i][j], B = P[i][k], C = P[i + 1][k], D = P[i + 1][j], u = (q) => [q * 0.05, i * 0.05];
      tri(K, A.p, C.p, B.p, [G(A.s), G(C.s), G(B.s)], u(j), u(j + 1), u(j + 1), N[i][j], N[i + 1][k], N[i][k]); tri(K, A.p, D.p, C.p, [G(A.s), G(D.s), G(C.s)], u(j), u(j), u(j + 1), N[i][j], N[i + 1][j], N[i + 1][k]); }
  }
  function volute(K, ang, n) { // the scroll that carries a corner of the abacus: a solid band rolled into a spiral
    const ca = Math.cos(ang), sa = Math.sin(ang), P = [];
    for (let i = 0; i <= n; i++) { const t = i / n; let r, y; if (t < 0.35) { const q = t / 0.35; r = 0.96 + 0.52 * q * q; y = H - 1.12 + 0.82 * q; } else { const q = (t - 0.35) / 0.65, a = 1.85 - q * 9.4, R = 0.27 * (1 - 0.8 * q); r = 1.56 + R * Math.cos(a); y = H - 0.56 + R * Math.sin(a); } P.push([r, y, 0.15 - 0.03 * t, 0.045]); }
    const R = P.map(([r, y, w, e], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * e, ny = (b[0] - a[0]) / l * e; return [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([m, k]) => { const q = r + nx * m, z = w * k; return [q * ca - z * sa, y + ny * m, q * sa + z * ca]; }); });
    for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) quad(K, R[i][k], R[i][(k + 1) % 4], R[i + 1][(k + 1) % 4], R[i + 1][k], G(k & 1 ? 0.7 : 0.95));
  }
  function abacus(K, R, dip, y0, y1, n) { // four hollow sides between cut corners
    const P = []; for (let s = 0; s < 4; s++) for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1, d = R - dip * (1 - t * t), w = t * (R - 0.09), a = s * Math.PI / 2; P.push([d * Math.cos(a) - w * Math.sin(a), d * Math.sin(a) + w * Math.cos(a)]); }
    const m = P.length; for (let i = 0; i < m; i++) { const a = P[i], b = P[(i + 1) % m]; quad(K, [b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]], G(1)); tri(K, [0, y0, 0], [a[0], y0, a[1]], [b[0], y0, b[1]], G(0.6), [0, 0], [a[0], a[1]], [b[0], b[1]]); tri(K, [0, y1, 0], [b[0], y1, b[1]], [a[0], y1, a[1]], G(1), [0, 0], [b[0], b[1]], [a[0], a[1]]); }
  }
  function column(royal, lod) { // lod 0 close, 1 middle, 2 far
    const K = kit(), seg = [28, 14, 8][lod], top = H - (royal ? 2.3 : 1.0);
    box(K, -1.48, -0.1, -1.48, 1.48, 0.36, 1.48, G(1), 'b');
    lathe(K, [...(lod === 2 ? [[1.36, 0.36, 0.8], [1.1, 1.1, 0.8]] : lod ? BASE.filter((_, i) => i % 2 === 0) : BASE), ...shaft(top)], seg);
    if (royal) {
      if (lod === 2) lathe(K, [[0.86, top, 0.7], [1.0, top + 0.9, 0.75], [1.35, H - 0.25, 0.9]], seg);
      else {
        lathe(K, [[0.85, top, 0.8], [0.95, top + 0.05], [0.95, top + 0.1], [0.86, top + 0.15, 0.6]], seg); bell(K, top + 0.13, H - 0.25 - top - 0.13, lod ? 48 : 96, lod ? 12 : 34);
        for (let i = 0; i < 4; i++) { volute(K, (i + 0.5) * Math.PI / 2, lod ? 11 : 26); if (!lod) { const a = i * Math.PI / 2, c = Math.cos(a), t = Math.sin(a); for (let q = 0; q < 8; q++) { const P = (r, k, d) => { const z = r * Math.cos(k), y = r * Math.sin(k); return [(1.24 + d) * c - z * t, H - 0.16 + y, (1.24 + d) * t + z * c]; }, k = q * Math.PI / 4; tri(K, P(0, 0, 0.12), P(0.2, k + 0.39, 0.05), P(0.15, k, 0), G(0.9), [0, 0], [0, 0], [0, 0]); tri(K, P(0, 0, 0.12), P(0.15, k + 0.785, 0), P(0.2, k + 0.39, 0.05), G(0.9), [0, 0], [0, 0], [0, 0]); } } }
      }
      if (lod === 2) box(K, -1.36, H - 0.25, -1.36, 1.36, H, 1.36, G(1), 't'); else abacus(K, 1.42, 0.2, H - 0.25, H, lod ? 3 : 6);
    } else {
      lathe(K, lod === 2 ? [[0.85, top], [1.3, H - 0.36]] : [[0.85, top, 0.8], [0.93, top + 0.05], [0.93, top + 0.11], [0.86, top + 0.15, 0.8], [0.86, top + 0.3], [0.93, top + 0.33], [1.05, top + 0.42, 0.9], [1.2, top + 0.52, 0.85], [1.29, H - 0.36, 0.7]], seg);
      box(K, -1.36, H - 0.36, -1.36, 1.36, H, 1.36, G(1), 't');
    }
    return K;
  }

  // ---- the Royal Stoa above its columns: beams, a wall of windows over the middle aisle, coffered cedar, tiled roofs
  const Z0 = -153.1, Z1 = 121.6, BAY = 6.7, bays = 40, zOf = (i) => -149 + BAY * i;
  const STONE = [1, 1, 1], SHADE = [0.82, 0.82, 0.82], CEDAR = [0.62, 0.40, 0.27], DARK = [0.36, 0.22, 0.15], GILT = [1.05, 0.72, 0.26];
  function stoa() {
    const part = () => Array.from({ length: 4 }, kit), stone = part(), wood = part(), tile = part(), at = (L, z) => L[Math.max(0, Math.min(3, Math.floor((z - Z0) / (Z1 - Z0) * 4)))];
    const runs = []; for (let i = 0; i < 4; i++) runs.push([Z0 + (Z1 - Z0) * i / 4, Z0 + (Z1 - Z0) * (i + 1) / 4]);
    for (const [a, b] of runs) { const S = at(stone, a + 1);
      for (const x of ROWS) { box(S, x - 0.66, 10.8, a, x + 0.66, 11.08, b, STONE); box(S, x - 0.7, 11.08, a, x + 0.7, 11.36, b, STONE); box(S, x - 0.75, 11.36, a, x + 0.75, 11.68, b, STONE); box(S, x - 0.86, 11.68, a, x + 0.86, 11.8, b, STONE); }
      // the front: frieze, a row of dentils (below) and the cornice
      box(S, -241.95, 11.8, a, -240.55, 12.45, b, STONE); box(S, -241.9, 12.62, a, -240.15, 12.74, b, STONE); box(S, -241.9, 12.74, a, -239.95, 12.92, b, STONE); box(S, -241.9, 12.92, a, -239.8, 13.02, b, STONE);
      // the south wall, above the wall of the mount
      box(S, -269.55, 4.95, a, -268.05, 12.7, b, STONE); box(S, -269.8, 12.7, a, -267.9, 13.02, b, STONE); box(S, -269.72, 4.95, a, -269.5, 5.35, b, STONE);
      for (const s of [-1, 1]) { const x = -253.625 + s * 4.125; // sill course, crown and outer cornice of the raised aisle
        box(S, x - 0.45, 11.8, a, x + 0.45, 15, b, STONE); box(S, x - 0.45, 17.9, a, x + 0.45, 19.5, b, STONE); box(S, x - s * 0.45 - 0.14, 14.78, a, x - s * 0.45 + 0.14, 15, b, STONE); box(S, x - s * 0.55 - 0.16, 18.75, a, x - s * 0.55 + 0.16, 19.1, b, STONE);
        box(S, Math.min(x, x + s * 0.75), 19.5, a, Math.max(x, x + s * 0.75), 19.7, b, STONE); box(S, Math.min(x, x + s * 0.95), 19.7, a, Math.max(x, x + s * 0.95), 19.88, b, STONE); }
    }
    for (let z = Z0 + 0.3; z < Z1; z += 0.44) box(at(stone, z), -240.55, 12.45, z - 0.11, -240.25, 12.62, z + 0.11, STONE, 'b');
    for (let i = 0; i <= bays; i++) { const z = zOf(i), S = at(stone, z);
      box(S, -269.78, 5.35, z - 0.5, -269.5, 12.3, z + 0.5, STONE, 'b'); box(S, -269.86, 12.3, z - 0.6, -269.5, 12.7, z + 0.6, STONE); // pilasters on the outer face, as on the enclosures Herod built at Hebron
      for (const s of [-1, 1]) { const x = -253.625 + s * 4.125, i0 = z - 2.05, i1 = z + 2.05; box(S, x - 0.45, 15, Math.max(Z0, i0), x + 0.45, 17.9, Math.min(Z1, i1), STONE, 'bt');
        const w = x - s * 0.45, k = -s * 0.2; box(S, Math.min(w, w + k), 12.1, z - 0.36, Math.max(w, w + k), 18.3, z + 0.36, STONE, 't'); box(S, Math.min(w, w + k * 1.5), 18.3, z - 0.46, Math.max(w, w + k * 1.5), 18.75, z + 0.46, STONE); box(S, Math.min(w, w + k * 1.5), 11.8, z - 0.46, Math.max(w, w + k * 1.5), 12.1, z + 0.46, STONE); } }
    // coffered ceilings: boards above, beams from column to column, lighter ribs between them, a carved flower in every field
    const coffer = (x0, x1, y, n) => { for (const [a, b] of runs) quad(at(wood, a + 1), [x0, y, a], [x1, y, a], [x1, y, b], [x0, y, b], DARK);
      for (let i = -1; i <= bays; i++) { const z = i < 0 ? Z0 + 0.35 : zOf(i), W = at(wood, z), next = i < 0 ? zOf(0) : i < bays ? zOf(i + 1) : Z1; box(W, x0, y - 0.62, z - 0.24, x1, y, z + 0.24, CEDAR, 't');
        const m = Math.max(1, Math.round((next - z) / 2.2)), dz = (next - z) / m, dx = (x1 - x0) / n;
        for (let k = 1; k < m; k++) box(W, x0, y - 0.4, z + dz * k - 0.11, x1, y, z + dz * k + 0.11, CEDAR, 't');
        for (let j = 0; j <= n; j++) { const x = Math.min(x1 - 0.11, Math.max(x0 + 0.11, x0 + dx * j)); box(W, x - 0.11, y - 0.4, z, x + 0.11, y, next, CEDAR, 't'); }
        for (let k = 0; k < m; k++) for (let j = 0; j < n; j++) { const cx = x0 + dx * (j + 0.5), cz = z + dz * (k + 0.5), R = 0.52; for (let q = 0; q < 8; q++) { const t0 = q * Math.PI / 4, t1 = t0 + Math.PI / 4, tm = t0 + Math.PI / 8, P = (r, t, d) => [cx + r * Math.cos(t), y - d, cz + r * Math.sin(t)]; tri(W, P(0, 0, 0.16), P(R * 0.62, t0, 0.02), P(R, tm, 0.09), GILT, [0, 0], [0.2, 0], [0.2, 0.2]); tri(W, P(0, 0, 0.16), P(R, tm, 0.09), P(R * 0.62, t1, 0.02), GILT, [0, 0], [0.2, 0], [0.2, 0.2]); } } } };
    coffer(-249.1, -240.9, 12.3, 4); coffer(-268.05, -258.1, 12.3, 4); coffer(-257.3, -249.95, 19.5, 4);
    // roofs of pan and cover tiles: one long ridged sheet for each slope
    const slope = (xa, ya, xb, yb) => { const s = Math.sign(xa - xb), up = [[0, 0], [0.33, 0], [0.38, 0.1], [0.46, 0.15], [0.54, 0.1]]; let i = 0;
      for (let z = Z0 - 0.4; z < Z1 + 0.3; z += 0.6, i++) for (let k = 0; k < 5; k++) { const [u0, h0] = up[k], [u1, h1] = up[k + 1] || [0.6, 0], T = at(tile, z), g = 0.84 + 0.3 * ((Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1), col = [0.60 * g, 0.31 * g, 0.19 * g];
        const A = [xa, ya + h0, z + u0], B = [xa, ya + h1, z + u1], C = [xb, yb + h1, z + u1], D = [xb, yb + h0, z + u0]; s > 0 ? quad(T, B, A, D, C, col) : quad(T, A, B, C, D, col); } };
    slope(-239.7, 13.0, -249.05, 14.7); slope(-269.95, 13.0, -258.2, 14.7); slope(-248.45, 19.85, -253.625, 21.5); slope(-258.8, 19.85, -253.625, 21.5);
    for (const [a, b] of runs) box(at(tile, a + 1), -253.85, 21.42, a, -253.4, 21.72, b, [0.56, 0.29, 0.18], 'b');
    // the two ends
    const west = stone[0], east = stone[3];
    box(west, -269.55, 5, Z0 - 1.4, -267.2, 12.7, Z0, STONE); box(west, -251.8, 5, Z0 - 1.4, -240, 12.7, Z0, STONE); box(west, -267.2, 9, Z0 - 1.4, -251.8, 12.7, Z0, STONE);
    for (let i = 0; i < 7; i++) { const x = -269.55 + 4.22 * i, z = eastEdge(x + 2.1) - 0.87; box(east, x, 1.6, z - 0.6, x + 4.22, 12.7, z + 0.6, STONE); box(east, x, 12.0, Z1 - 0.2, x + 4.22, 12.7, z, STONE); }
    for (const [K, z] of [[west, Z0 - 0.7], [east, Z1 - 0.7]]) { // gables: a wall over the side roofs with three windows
      box(K, -258.2, 12.7, z, -249.05, 15.2, z + 0.9, STONE); box(K, -258.2, 18, z, -249.05, 19.7, z + 0.9, STONE); for (const [a, b] of [[-258.2, -256.9], [-255.2, -254.5], [-252.75, -252.05], [-250.35, -249.05]]) box(K, a, 15.2, z, b, 18, z + 0.9, STONE, 'bt');
      for (const q of [z, z + 0.9]) { const P = [[-258.6, 19.7, q], [-248.65, 19.7, q], [-253.625, 21.42, q]]; tri(K, ...(q === z ? [P[1], P[0], P[2]] : P), STONE, [0, 0], [5, 0], [2.5, 1]); }
      for (const [xa, xb] of [[-249.05, -239.8], [-258.2, -269.8]]) for (const q of [z, z + 0.9]) { const P = [[xa, 12.7, q], [xb, 12.7, q], [xb, 13, q], [xa, 14.7, q]]; (q === z) === (xa > -254) ? quad(K, ...P, STONE) : quad(K, P[1], P[0], P[3], P[2], STONE); } }
    return { stone, wood, tile };
  }

  // ---- drawing
  const geometry = (K) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(K.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(K.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(K.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(K.c, 3)); g.computeBoundingSphere(); return window.__weld ? window.__weld(g) : g; };
  const VEINS = `#include <color_fragment>
    { vec3 q = vOccW; float a = wN(vec2(q.x + q.z * 0.8, q.y * 0.45) * 1.3), b = wN(vec2(q.x - q.z, q.y * 0.8 + a * 2.5) * 2.7), c = wN(vec2(q.x + q.z, q.y) * 19.0), vein = smoothstep(0.86, 1.0, 1.0 - abs(b * 2.0 - 1.0));
      diffuseColor.rgb *= (0.86 + 0.2 * a) * (0.95 + 0.1 * c) * mix(vec3(1.0), vec3(0.86, 0.83, 0.80), vein); }`; // cloudy, faintly veined stone
  let sets = null, fixed = [], lastX = 1e9, lastZ = 1e9, phone = false;
  function build(scene, portable, aniso) {
    phone = portable; const L = new THREE.TextureLoader(), pic = (n, srgb) => { const t = L.load('pbr/' + n + '.webp', undefined, undefined, () => { console.warn('picture not loaded', n); window.__faults?.note('picture not loaded: pbr/' + n + '.webp'); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
    const material = (o, veins) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, ...o }); if (veins) { m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', VEINS); }; m.customProgramCacheKey = () => 'column'; } window.__weather(m, false); window.__seeThrough(m); return m; };
    const marble = material({ map: pic('marble_01/diff', true), normalMap: pic('marble_01/nor'), color: new THREE.Color(1.62, 1.78, 2.35), roughness: 0.62 }), whole = material({ color: new THREE.Color(0.74, 0.62, 0.45), roughness: 0.58 }, true), cedar = material({ map: pic('raw_plank_wall/diff', true), normalMap: pic('raw_plank_wall/nor'), roughness: 0.8 }), clay = material({ roughness: 0.9 });
    const S = stoa(); for (const [n, mat] of [['stone', marble], ['wood', cedar], ['tile', clay]]) for (const K of S[n]) { const m = new THREE.Mesh(geometry(K), mat); m.name = 'royal stoa'; m.castShadow = n !== 'wood'; m.receiveShadow = true; m.matrixAutoUpdate = false; scene.add(m); fixed.push(m); }
    const M = new THREE.Matrix4(), tint = new THREE.Color(); sets = [1, 0].map((royal) => { const list = COLS.filter((c) => c[4] === royal), lod = [0, 1, 2].map((l) => { const m = new THREE.InstancedMesh(geometry(column(royal, l)), whole, l ? list.length : Math.min(60, list.length)); m.name = 'columns'; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.count = 0; m.setColorAt(0, tint.setRGB(1, 1, 1)); scene.add(m); return m; });
      return { lod, list: list.map(([x, z, h, r]) => { M.makeScale(r, h / H, r).setPosition(x, 0, z); const s = ((Math.sin(x * 12.99 + z * 78.23) * 43758.5) % 1 + 1) % 1; return { x, z, m: M.toArray(), c: [0.93 + 0.1 * s, 0.93 + 0.09 * s, 0.92 + 0.08 * s] }; }) }; });
  }
  function tick(cam) { // which columns are drawn whole, plainer, or as a far shape
    if (!sets) return; const x = cam.position.x, z = cam.position.z, near = phone ? 13 : 26, mid = phone ? 45 : 110, see = Math.hypot(x + 30, z) < 2600;
    for (const m of fixed) m.visible = see && (m.material !== fixed[4].material || Math.hypot(Math.max(0, Math.abs(x + 254) - 14), Math.max(0, Math.abs(z + 15) - 137)) < 170);
    for (const s of sets) for (const m of s.lod) m.visible = see && m.count > 0;
    if (!see || Math.hypot(x - lastX, z - lastZ) < 1.5) return; lastX = x; lastZ = z;
    for (const s of sets) { const n = [0, 0, 0]; for (const c of s.list) { const d = Math.hypot(c.x - x, c.z - z), l = d < near && n[0] < s.lod[0].instanceMatrix.count ? 0 : d < mid ? 1 : 2, m = s.lod[l], i = n[l]++; m.instanceMatrix.array.set(c.m, i * 16); if (!m.instanceColor || m.instanceColor.count < m.instanceMatrix.count) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count * 3), 3); m.instanceColor.array.set(c.c, i * 3); }
      s.lod.forEach((m, l) => { m.count = n[l]; m.visible = n[l] > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }); }
  }
  return { cut, touches, gone, build, tick, stoa, column, COLS, H };
})());
window.__porticoes = porticoes;

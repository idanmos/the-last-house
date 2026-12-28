// Gamla in 66-67 CE. gamla.txt holds the town as short records: rectangles of masonry with openings, sheets, placed models and a small
// grid of traced light on each. The worker lays the single stones near the player from them; farther off a wall is a sheet with a pattern.
// Town metres: x east, y above the sea, z south, from 32.9019 N 35.7406 E. In the game: +X north, +Z east.
// This file is also its own worker: outside a page it only unpacks and lays stones.
(() => {
  async function inflate(t) {
    let a; if (Uint8Array.fromBase64) a = Uint8Array.fromBase64(t); else { const s = atob(t); a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); }
    return new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  }
  // ---- what the worker does
  let D = null; // the opened town
  const zag = (v) => (v >>> 1) ^ -(v & 1);
  async function open(url) {
    const L = (await (await fetch(url)).text()).split('\n'), head = JSON.parse(L[0]), T = { head };
    await Promise.all(Object.entries(head.b).map(async ([name, [line, n, k, kind]]) => {
      const z = await inflate(L[line + 1]);
      if (kind === 'raster') { const w = name === 'wide' ? head.wide[3] : head.grid[3], A = new (k === 1 && name !== 'height' ? Uint8Array : Int32Array)(n); for (let i = 0; i < n; i++) { let v = z[i]; if (k > 1) v |= z[n + i] << 8; if (k > 2) v |= z[2 * n + i] << 16; v = zag(v); A[i] = v + (i % w ? A[i - 1] : i ? A[i - w] : 0); } T[name] = A; return; }
      const C = []; let o = 0; for (const w of k) { const A = new Int32Array(n); let p = 0; for (let i = 0; i < n; i++) { let v = 0; for (let b = 0; b < w; b++) v |= z[o + b * n + i] << (8 * b); A[i] = p = (p + zag(v >>> 0)) | 0; } o += n * w; C.push(A); } T[name] = C;
    }));
    // index: each rectangle and sheet by its cell, with the place of its light and openings
    const STEP = [.8, .6, 1.0, 1.1, .8, .9, .8, 9, 9, 1.0], R = T.rects, n = R[0].length; T.R = []; T.cells = { 12: new Map(), 24: new Map(), 48: new Map() }; let op = 0, li = 0;
    const lines = (L, cuts, step) => { const a = [...new Set([0, L, ...cuts.map((k) => Math.min(Math.max(k, 0), L))])].sort((p, q) => p - q), out = []; for (let i = 0; i + 1 < a.length; i++) { const p = a[i], q = a[i + 1]; if (q - p < .01) continue; const k = Math.max(1, Math.ceil((q - p) / step - .15)); for (let j = 0; j < k; j++) out.push(p + (q - p) * j / k); } out.push(L); return out; };
    const into = (size, x, z, id) => { const k = Math.floor(x / size) + ',' + Math.floor(z / size), M = T.cells[size]; let c = M.get(k); if (!c) M.set(k, c = { R: [], Q: [], IR: [], IQ: [], lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] }); return c; };
    const grow = (c, p) => { for (let k = 0; k < 3; k++) { c.lo[k] = Math.min(c.lo[k], p[k]); c.hi[k] = Math.max(c.hi[k], p[k]); } };
    for (let i = 0; i < n; i++) {
      const g = (k) => R[k][i], yaw = g(3) / 20000, fl = g(6), flat = fl >> 4 & 1, r = { o: [g(0) / 1000, g(1) / 1000, g(2) / 1000], u: [Math.cos(yaw), 0, -Math.sin(yaw)], v: null, n: null, w: g(4) / 1000, h: g(5) / 1000, style: fl & 15, inner: fl >> 5 & 1, state: fl >> 6, q: g(7), t: [g(8) / 255, g(9) / 255, g(10) / 255], open: [], seed: g(12) };
      if (flat) { r.v = [r.u[2], 0, -r.u[0]]; r.n = [0, 1, 0]; } else { r.v = [0, 1, 0]; r.n = [-r.u[2], 0, r.u[0]]; }
      for (let k = 0; k < g(11); k++, op++) r.open.push([0, 1, 2, 3].map((q) => T.open[q][op] / 1000));
      r.xs = lines(r.w, r.open.flatMap((q) => [q[0], q[1]]), STEP[r.style]); r.ys = lines(r.h, r.open.flatMap((q) => [q[2], q[3]]), STEP[r.style]); r.l = li; li += r.xs.length * r.ys.length; T.R.push(r);
      const at = (a, b) => [r.o[0] + r.u[0] * a + r.v[0] * b, r.o[1] + r.v[1] * b, r.o[2] + r.u[2] * a + r.v[2] * b], m = at(r.w / 2, r.h / 2), P = [at(0, 0), at(r.w, 0), at(0, r.h), at(r.w, r.h)];
      if (!plaster(r)) { const c = into(12, m[0], m[2]); c.R.push(r); P.forEach((p) => grow(c, p)); } const c = into(r.inner ? 24 : 48, m[0], m[2]); (r.inner ? c.IR : c.R).push(r); P.forEach((p) => grow(c, p));
    }
    if (li !== T.rlight[0].length) throw Error('light does not fit: ' + li + ' ' + T.rlight[0].length);
    const Q = T.quads; li = 0; T.floors = [];
    for (let i = 0; i < Q[0].length; i++) { const P = [0, 1, 2, 3].map((k) => [Q[k * 3][i] / 1000, Q[k * 3 + 1][i] / 1000, Q[k * 3 + 2][i] / 1000]), fl = Q[14][i], q = { P, nu: Q[12][i], nv: Q[13][i], layer: fl & 15, inner: fl >> 4 & 1, state: fl >> 5, t: [Q[15][i] / 255, Q[16][i] / 255, Q[17][i] / 255], l: li }; li += (q.nu + 1) * (q.nv + 1);
      const m = [0, 1, 2].map((k) => (P[0][k] + P[1][k] + P[2][k] + P[3][k]) / 4), c = into(q.inner ? 24 : 48, m[0], m[2]); (q.inner ? c.IQ : c.Q).push(q); P.forEach((p) => grow(c, p));
      const a = sub(P[2], P[0]), b = sub(P[3], P[1]), N = cross(a, b), l = Math.hypot(...N) || 1; q.n = N.map((v) => v / l); if (q.n[1] > .9 && l > 2.4 && !q.inner) T.floors.push(...P.flat(), q.state); } // roofs and wall tops to stand on
    if (li !== T.qlight[0].length) throw Error('sheet light does not fit');
    for (const r of T.R) if (r.style === 7 && r.v[1] === 0) { const p = (a, b) => [r.o[0] + r.u[0] * a + r.v[0] * b, r.o[1], r.o[2] + r.u[2] * a + r.v[2] * b]; T.floors.push(...p(0, 0), ...p(r.w, 0), ...p(r.w, r.h), ...p(0, r.h), r.state); }
    D = T;
    const cells = {}; for (const s of [12, 24, 48]) cells[s] = [...T.cells[s]].map(([k, c]) => [k, c.lo, c.hi]);
    const cat = (C, Type, w) => { const A = new Type(C[0].length * w); for (let k = 0; k < w; k++) for (let i = 0; i < C[0].length; i++) A[i * w + k] = C[k][i]; return A; };
    const out = { head, cells, height: T.height, kind: T.kind, wide: T.wide, boxes: cat(T.boxes, Int32Array, T.boxes.length), inst: cat(T.inst, Int32Array, T.inst.length), mverts: cat(T.mverts, Int16Array, T.mverts.length), mfaces: Uint32Array.from(T.mfaces[0]), gverts: cat(T.gverts, Int32Array, 3), gfaces: Uint32Array.from(T.gfaces[0]), floors: new Float32Array(T.floors) };
    const W = head.grid[3] * head.grid[4], a = new Uint8Array(W * 4), b = new Uint8Array(W * 4); for (let i = 0; i < W; i++) { for (let k = 0; k < 4; k++) a[i * 4 + k] = T['g' + (k + 1)][i] * 255 / 32; b[i * 4] = T.g0[i] * 255 / 48; b[i * 4 + 1] = T.gw0[i] * 255 / 19; b[i * 4 + 2] = T.gw1[i] * 255 / 19; b[i * 4 + 3] = T.kind[i] * 40; } out.la = a; out.lb = b;
    for (const k of ['height', 'kind', 'wide', 'inst', 'mverts', 'mfaces', 'gverts', 'gfaces', 'boxes', 'g0', 'g1', 'g2', 'g3', 'g4', 'gw0', 'gw1', 'rects', 'quads', 'open']) T[k] = null; return out;
  }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], plaster = (r) => r.style === 2 || r.style === 4;
  const rng = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // growing buffers in the layout of the street: 12 bytes place and picture, 8 bytes directions, 8 bytes colour and light
  class Buf {
    constructor(org, sc) { this.org = org; this.sc = sc; this.n = 0; this.cap = 4096; this.a = new Int16Array(this.cap * 6); this.b = new Int8Array(this.cap * 8); this.c = new Uint8Array(this.cap * 8); this.I = new Uint32Array(16384); this.ni = 0; }
    v(x, y, z, L, u, w, nx, ny, nz, l, r, g, b) { if (this.n === this.cap) { this.cap *= 2; for (const k of ['a', 'b', 'c']) { const o = this[k]; this[k] = new o.constructor(o.length * 2); this[k].set(o); } }
      const i = this.n * 6, j = this.n * 8, s = this.sc, A = this.a, B = this.b, C = this.c; A[i] = (x - this.org[0]) * s; A[i + 1] = (y - this.org[1]) * s; A[i + 2] = (z - this.org[2]) * s; A[i + 3] = L; A[i + 4] = u; A[i + 5] = w;
      B[j] = nx * 127; B[j + 1] = ny * 127; B[j + 2] = nz * 127; B[j + 3] = l[8] * 3.34; B[j + 4] = l[5] * 10.5; B[j + 5] = l[6] * 10.5; B[j + 6] = l[7] * 10.5; B[j + 7] = l[9] * 3.34;
      C[j] = r < 0 ? 0 : r > 1 ? 255 : r * 255; C[j + 1] = g < 0 ? 0 : g > 1 ? 255 : g * 255; C[j + 2] = b < 0 ? 0 : b > 1 ? 255 : b * 255; C[j + 3] = l[0] * 4.04; C[j + 4] = l[1] * 4.04; C[j + 5] = l[2] * 4.04; C[j + 6] = l[3] * 4.04; C[j + 7] = l[4] * 4.04; return this.n++; }
    f(a, b, c) { if (this.ni + 3 > this.I.length) { const o = this.I; this.I = new Uint32Array(o.length * 2); this.I.set(o); } this.I[this.ni++] = a; this.I[this.ni++] = b; this.I[this.ni++] = c; }
    done() { return { a: this.a.slice(0, this.n * 6), b: this.b.slice(0, this.n * 8), c: this.c.slice(0, this.n * 8), I: this.n < 65536 ? new Uint16Array(this.I.subarray(0, this.ni)) : this.I.slice(0, this.ni), org: this.org, sc: this.sc, n: this.n }; }
  }
  const find = (A, x) => { let i = 0; while (i < A.length - 2 && A[i + 1] <= x) i++; return i; };
  function lightAt(r, x, y, out) { const X = r.xs, Y = r.ys, i = find(X, x), j = find(Y, y), fx = Math.min(1, Math.max(0, (x - X[i]) / (X[i + 1] - X[i]))), fy = Math.min(1, Math.max(0, (y - Y[j]) / (Y[j + 1] - Y[j]))), w = X.length, a = r.l + j * w + i, L = D.rlight; for (let k = 0; k < 10; k++) { const A = L[k]; out[k] = (A[a] * (1 - fx) + A[a + 1] * fx) * (1 - fy) + (A[a + w] * (1 - fx) + A[a + w + 1] * fx) * fy; } return out; }
  // how each kind of masonry is laid: course heights, lengths, joint, roundness, how far stones stand out, unevenness, layer, spread of colour
  const LAY = { 0: [.16, .32, .2, .62, .008, .045, .03, .045, 2, .4], 1: [.38, .5, .55, 1.15, .004, .012, .004, .004, 1, .13], 3: [.28, .46, .38, .85, .008, .04, .026, .035, 2, .32], 5: [.4, .75, .45, .95, .012, .02, .006, .012, 0, .2], 6: [.24, .36, .35, .8, .007, .018, .008, .008, 1, .18], 7: [9, 9, .55, 1.15, .006, .014, .003, .006, 0, .16], 8: [.16, .22, 1.6, 3.2, .006, .01, .004, .006, 4, .3], 9: [.17, .34, .2, .6, .014, .055, .035, .045, 2, .36] };
  function stones(r) { // [x0, x1, y0, y1, kind] of every stone; kind 1 = dressed, beside an opening or on a corner
    const S = LAY[r.style], R = rng(r.seed * 7919 + 13), out = [], cuts = new Set([0, r.h]); for (const q of r.open) { cuts.add(Math.max(0, q[2])); cuts.add(Math.min(r.h, q[3])); if (r.style !== 5) cuts.add(Math.min(r.h, q[3] + .24)); }
    const Y = [...cuts].sort((a, b) => a - b), rows = []; for (let i = 0; i + 1 < Y.length; i++) { const d = Y[i + 1] - Y[i]; if (d < .03) { Y[i + 1] = Y[i]; continue; } const k = Math.max(1, Math.round(d / (S[0] + S[1]) * 2)); let a = Y[i]; const hs = Array.from({ length: k }, () => S[0] + (S[1] - S[0]) * R()), sum = hs.reduce((p, q) => p + q, 0); for (const h of hs) { rows.push([a, a + h * d / sum]); a += h * d / sum; } }
    let taken = [];
    for (let j = 0; j < rows.length; j++) { const [y0, y1] = rows[j], ym = (y0 + y1) / 2, next = []; let block = taken.map((q) => [...q, 0]);
      for (const q of r.open) { if (ym > q[2] && ym < q[3]) block.push([q[0], q[1], 1]); else if (r.style !== 5 && Math.abs(y0 - Math.min(r.h, q[3])) < .02 && y1 - y0 > .08) { const a = Math.max(0, q[0] - .22), b = Math.min(r.w, q[1] + .22); if (!block.some((k) => k[0] < b && k[1] > a)) { out.push([a, b, y0, y1, 1]); block.push([a, b, 0]); } } }
      block.sort((a, b) => a[0] - b[0]); let x = 0, left = r.q & 1 ? 1 : 0; const span = (a, b, l, rt) => { if (b - a < .04) return; let p = a, first = l; const alt = j & 1;
        while (b - p > .02) { let w = first ? (alt ? .5 : .3) * (S[2] > .3 ? 1.3 : 1) : S[2] + (S[3] - S[2]) * R(), dress = first; const rest = b - p; if (rt && rest < S[3] * 1.4 && rest > .3) { const e = (alt ? .5 : .3) * (S[2] > .3 ? 1.3 : 1); if (rest - e > S[2] * .7) w = rest - e; else { w = rest; dress = 1; } } else if (rest - w < S[2] * .6) w = rest;
          let top = y1; if ((r.style === 0 || r.style === 9 || r.style === 3) && !dress && j + 1 < rows.length && Math.abs(rows[j + 1][0] - y1) < .001 && R() < .1 && w > .3 && !r.open.some((q) => q[0] < p + w && q[1] > p && q[2] < rows[j + 1][1] && q[3] + .25 > y0)) { top = rows[j + 1][1]; next.push([p, p + w]); }
          out.push([p, p + w, y0, top, dress ? 1 : 0]); p += w; first = 0; } };
      for (const [a, b, o] of block) { span(x, a, left, o); x = Math.max(x, b); left = o; } span(x, r.w, left, r.q & 2 ? 1 : 0); taken = next; }
    return out; }
  const l0 = new Float32Array(10), CL = [0, 1, 2, 3].map(() => new Float32Array(10)), lm = new Float32Array(10);
  function lay(B, r, fine) {
    const S = LAY[r.style], R = rng(r.seed * 31 + 5), { o, u, v, n } = r, gap = S[4], bev = S[5], out = S[6], jit = S[7], W = Math.max(1, r.w), put = (a, b, d, L, tu, tv, e, na, nb, l, c) => { const nd = Math.sqrt(Math.max(.05, 1 - na * na - nb * nb)); return B.v(o[0] + u[0] * a + v[0] * b + n[0] * d, o[1] + v[1] * b + n[1] * d, o[2] + u[2] * a + v[2] * b + n[2] * d, L, tu, tv, u[0] * na + v[0] * nb + n[0] * nd, v[1] * nb + n[1] * nd, u[2] * na + v[2] * nb + n[2] * nd, l, c[0], c[1], c[2]); };
    const rough = r.style === 0 || r.style === 9 || r.style === 3;
    for (const [x0, x1, y0, y1, dress] of stones(r)) {
      const k = 1 - S[9] / 2 + S[9] * R(), warm = (R() - .5) * S[9] * .3, pale = rough && R() < .13 ? 1.22 : 1, c = [r.t[0] * k * pale * (1 + warm), r.t[1] * k * pale, r.t[2] * k * pale * (1 - warm)], tu = R() * 1500 | 0, tv = R() * 1500 | 0, turn = R() < .5, d = out * (R() * 1.3 - .3) + (dress ? .004 : 0), g = gap * (dress ? .5 : .6 + .8 * R()), a0 = x0 + g, a1 = x1 - g, b0 = y0 + g, b1 = y1 - g, aw = a1 - a0, bw = b1 - b0; if (aw < .02 || bw < .015) continue; const ta = (R() - .5) * jit * 3, tb = (R() - .5) * jit * 3;
      if (!fine) { lightAt(r, (x0 + x1) / 2, (y0 + y1) / 2, l0); const e = [[a0, b0], [a1, b0], [a1, b1], [a0, b1]].map(([a, b]) => put(a, b, d - .004, S[8], (turn ? b - b0 : a - a0) * 1000 + tu, (turn ? a - a0 : b - b0) * 1000 + tv, 0, ta, tb, l0, c)); B.f(e[0], e[1], e[2]); B.f(e[0], e[2], e[3]); continue; }
      const cn = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]; cn.forEach(([a, b], i) => lightAt(r, a, b, CL[i]));
      const be = Math.min(bev * (dress ? .5 : 1), aw * .3, bw * .3), cr = rough && !dress ? be * .8 : be * .15, deep = Math.min(.05, be * 1.1 + .01), tilt = rough ? .34 : .12, base = B.n, ju = [], sx = [0, be, aw - be, aw], sy = [0, be, bw - be, bw]; const sk = rough && !dress ? jit * .7 : 0;
      const kx = [0, 1, 2, 3].map(() => (R() - .5) * sk), ky = [0, 1, 2, 3].map(() => (R() - .5) * sk);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const ei = i === 0 || i === 3, ej = j === 0 || j === 3, ring = ei || ej; let a = a0 + sx[i] + (ei ? 0 : kx[j] * .7), b = b0 + sy[j] + (ej ? 0 : ky[i] * .7); if (ei && ej) { a += (i ? -1 : 1) * cr; b += (j ? -1 : 1) * cr; }
        const fx = sx[i] / aw, fy = sy[j] / bw; for (let q = 0; q < 10; q++) lm[q] = (CL[0][q] * (1 - fx) + CL[1][q] * fx) * (1 - fy) + (CL[2][q] * (1 - fx) + CL[3][q] * fx) * fy; const sgx = i < 2 ? -1 : 1, sgy = j < 2 ? -1 : 1;
        const ua = a - a0 + (ei ? sgx * deep : 0), vb = b - b0 + (ej ? sgy * deep : 0); put(a, b, ring ? d - deep : d + (R() - .5) * jit * .5, S[8], ((turn ? vb : ua) * 1000 + tu) | 0, ((turn ? ua : vb) * 1000 + tv) | 0, 0, ring ? (ei ? sgx * .72 : sgx * tilt * .4) : sgx * tilt + ta, ring ? (ej ? sgy * .72 : sgy * tilt * .4) : sgy * tilt + tb, lm, c); }
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const a = base + j * 4 + i; if ((i + j) & 1) { B.f(a, a + 1, a + 4); B.f(a + 1, a + 5, a + 4); } else { B.f(a, a + 1, a + 5); B.f(a, a + 5, a + 4); } }
    }
  }
  const PAT = { 0: 10, 1: 11, 3: 12, 5: 0, 6: 11, 7: 0, 8: 4, 9: 10 }; // sheets with a drawn pattern of stones
  function sheet(B, r) { // the wall as one sheet, 2 cm behind the faces of its stones: the mortar near by, the whole wall farther off
    const pl = plaster(r), L = pl ? 3 : PAT[r.style], d = pl ? 0 : -.02, X = r.xs, Y = r.ys, W = X.length, id = new Int32Array(W * Y.length).fill(-1), { o, u, v, n } = r, su = (r.seed % 97) * 60, G = D.rlight;
    const vert = (i, j) => { const k = j * W + i; if (id[k] >= 0) return id[k]; for (let q = 0; q < 10; q++) lm[q] = G[q][r.l + k]; const a = X[i], b = Y[j]; return id[k] = B.v(o[0] + u[0] * a + v[0] * b + n[0] * d, o[1] + v[1] * b + n[1] * d, o[2] + u[2] * a + v[2] * b + n[2] * d, L, a * 1000 + su, b * 1000, n[0], n[1], n[2], lm, r.t[0], r.t[1], r.t[2]); };
    for (let j = 0; j + 1 < Y.length; j++) for (let i = 0; i + 1 < W; i++) { const a = (X[i] + X[i + 1]) / 2, b = (Y[j] + Y[j + 1]) / 2; if (r.open.some((q) => a > q[0] && a < q[1] && b > q[2] && b < q[3])) continue; const p = vert(i, j), q = vert(i + 1, j), s = vert(i + 1, j + 1), t = vert(i, j + 1); B.f(p, q, s); B.f(p, s, t); }
  }
  function quad(B, q, far) { const { P, nu, nv, n } = q, a = far ? 1 : nu, b = far ? 1 : nv, G = D.qlight, base = B.n, lu = Math.hypot(...sub(P[1], P[0])), lv = Math.hypot(...sub(P[3], P[0])), side = Math.abs(n[1]) < .5;
    if (far) { lm.fill(0); const N = (nu + 1) * (nv + 1); for (let i = 0; i < N; i++) for (let k = 0; k < 10; k++) lm[k] += G[k][q.l + i] / N; }
    for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const s = i / a, t = j / b, p = [0, 1, 2].map((k) => (P[0][k] * (1 - s) + P[1][k] * s) * (1 - t) + (P[3][k] * (1 - s) + P[2][k] * s) * t); if (!far) for (let k = 0; k < 10; k++) lm[k] = G[k][q.l + j * (nu + 1) + i]; const w = q.layer === 8; B.v(p[0], p[1], p[2], q.layer, w || side ? lu * s * 700 + 100 : (p[0] - B.org[0]) * 640, w ? 120 + t * 1200 : side ? lv * t * 1000 : (p[2] - B.org[2]) * 640, n[0], n[1], n[2], lm, q.t[0], q.t[1], q.t[2]); }
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const k = base + j * (a + 1) + i; B.f(k, k + 1, k + a + 2); B.f(k, k + a + 2, k + a + 1); } }
  function build({ size, key, what, state }) {
    const c = D.cells[size].get(key), on = (q) => !q.state || q.state === state, org = [0, 1, 2].map((k) => (c.lo[k] + c.hi[k]) / 2), B = new Buf(org, what === 'far' ? 400 : 800);
    if (what === 'fine' || what === 'flat') for (const r of c.R) on(r) && lay(B, r, what === 'fine');
    else if (what === 'inner') { for (const r of c.IR) on(r) && sheet(B, r); for (const q of c.IQ) on(q) && quad(B, q); }
    else if (what === 'wall') { for (const r of c.R) on(r) && sheet(B, r); for (const q of c.Q) on(q) && quad(B, q); }
    else { for (const r of c.R) { if (!on(r) || r.w * r.h < .35) continue; const { o, u, v, n } = r, N = r.xs.length * r.ys.length; lm.fill(0); for (let i = 0; i < N; i++) for (let k = 0; k < 10; k++) lm[k] += D.rlight[k][r.l + i] / N;
        const q = (x0, x1, y0, y1, d, t, L) => { const e = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([a, b]) => B.v(o[0] + u[0] * a + v[0] * b + n[0] * d, o[1] + v[1] * b + n[1] * d, o[2] + u[2] * a + v[2] * b + n[2] * d, L, a * 1000, b * 1000, n[0], n[1], n[2], lm, r.t[0] * t, r.t[1] * t, r.t[2] * t)); B.f(e[0], e[1], e[2]); B.f(e[0], e[2], e[3]); };
        q(0, r.w, 0, r.h, -.02, 1, plaster(r) ? 3 : PAT[r.style]); for (const k of r.open) if ((k[1] - k[0]) * (k[3] - k[2]) > .5) q(k[0], k[1], Math.max(0, k[2]), Math.min(r.h, k[3]), .03, .3, 3); }
      for (const q of c.Q) on(q) && Math.hypot(...cross(sub(q.P[2], q.P[0]), sub(q.P[3], q.P[1]))) > 1.2 && quad(B, q, true); }
    return B.done();
  }
  const img = (b64) => createImageBitmap(new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))]), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const jobs = {
    open: ({ url }) => open(url), build: async (a) => build(a),
    async layers({ url, from, S }) { const L = (await (await fetch(url)).text()).split('\n'), data = new Uint8Array(S * S * 40), cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(S, S) : Object.assign(document.createElement('canvas'), { width: S, height: S }), g = cv.getContext('2d', { willReadFrequently: true }); for (let i = 0; i < 10; i++) { const b = await img(L[from + i]); g.clearRect(0, 0, S, S); g.drawImage(b, 0, 0, S, S); data.set(g.getImageData(0, 0, S, S).data, i * S * S * 4); b.close(); } return { data }; },
  };
  if (typeof document === 'undefined') { self.onmessage = async (e) => { const { id, job, a } = e.data; try { const r = await jobs[job](a), t = [...new Set(Object.values(r).filter((q) => q && q.buffer).map((q) => q.buffer))]; self.postMessage({ id, r }, t); } catch (x) { self.postMessage({ id, err: String(x && x.stack || x) }); } }; return; }
  // ---- the page
  const src = document.currentScript.src, q0 = (src.split('?')[1] || ''), near = (f) => new URL(f, src).href + (q0 ? '?' + q0 : ''), phone = matchMedia('(pointer:coarse)').matches || /iPhone|iPad|Android/.test(navigator.userAgent), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let unpack; { const wait = new Map(); let W = null, dead = false, n = 0; const fail = () => { dead = true; for (const q of wait.values()) run(q.job, q.a).then(q.ok, q.no); wait.clear(); }; let opened = null;
    const run = async (job, a) => { if (job === 'build' && !D) await (opened ||= open(near('gamla.txt'))); return jobs[job](a); };
    unpack = (job, a) => { if (!W && !dead) try { W = new Worker(src); W.onerror = fail; W.onmessage = (e) => { const q = wait.get(e.data.id); if (!q) return; wait.delete(e.data.id); e.data.err ? q.no(Error(e.data.err)) : q.ok(e.data.r); }; } catch (e) { dead = true; } return dead ? run(job, a) : new Promise((ok, no) => { const id = ++n; wait.set(id, { ok, no, job, a }); W.postMessage({ id, job, a }); }); }; }
  window.__gamla?.stop?.(); // a newer copy takes over (used while testing)
  let dead = false; const G = window.__gamla = { src: document.currentScript.src, stop() { dead = true; if (root) root.removeFromParent(); G.slopes?.removeFromParent(); const L = window.__landPatches; for (let i = L.length - 1; i >= 0; i--) if (L[i].id === 'gamla') L.splice(i, 1); }, ready: false, stats: {} }, X0 = 6 + (32.9019 - 31.7781) * 111000, Z0 = 25 + (35.7406 - 35.2354) * 94370; let T = null, THREE, root = null, yOff = 0, state = 1, M = {}, res = 0;
  const eng = () => window.__threeEng, U = { uMapD: { value: null }, uMapN: { value: null }, uDayT: { value: .5 }, uLite: { value: 0 }, uGA: { value: null }, uGB: { value: null }, uGR: { value: null } };

  // ---- the ground, walls and floors one walks on
  const cell = (E, N) => { const g = T.head.grid; return [(E - g[0]) / g[2] - .5, (N - g[1]) / g[2] - .5]; };
  function groundAt(E, N) { const g = T.head.grid, [a, b] = cell(E, N), i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= g[3] - 1 || j >= g[4] - 1) return null; const H = T.height, k = j * g[3] + i, p = H[k], q = H[k + 1], r = H[k + g[3]], s = H[k + g[3] + 1], u = a - i, v = b - j; if (Math.max(p, q, r, s) - Math.min(p, q, r, s) > 20) return 60 + H[Math.round(b) * g[3] + Math.round(a)] / 50; return 60 + ((p * (1 - u) + q * u) * (1 - v) + (r * (1 - u) + s * u) * v) / 50; }
  function wideAt(E, N) { const g = T.head.wide, a = (E - g[0]) / g[2], b = (N - g[1]) / g[2], i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= g[3] - 1 || j >= g[4] - 1) return null; const H = T.wide, k = j * g[3] + i, u = a - i, v = b - j; return 60 + ((H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + g[3]] * (1 - u) + H[k + g[3] + 1] * u) * v) / 50; }
  const hash = new Map(), fl = new Map(), HC = 4;
  function index() { hash.clear(); fl.clear(); const B = T.boxes, F = T.floors, add = (m, x, y, v) => { const k = x * 4096 + y; m.has(k) ? m.get(k).push(v) : m.set(k, [v]); };
    for (let i = 0; i < B.length; i += 7) { if (B[i + 5] && B[i + 5] !== state) continue; const b = { x: B[i] / 1e3, y: B[i + 1] / 1e3, w: B[i + 2] / 1e3, d: B[i + 3] / 1e3, c: Math.cos(B[i + 4] / 1e4), s: Math.sin(B[i + 4] / 1e4), top: B[i + 6] / 1e3 }, ex = Math.abs(b.c) * b.w + Math.abs(b.s) * b.d + .5, ey = Math.abs(b.s) * b.w + Math.abs(b.c) * b.d + .5; for (let x = Math.floor((b.x - ex) / HC); x <= Math.floor((b.x + ex) / HC); x++) for (let y = Math.floor((b.y - ey) / HC); y <= Math.floor((b.y + ey) / HC); y++) add(hash, x, y, b); }
    for (let i = 0; i < F.length; i += 13) { if (F[i + 12] && F[i + 12] !== state) continue; const P = [0, 3, 6, 9].map((k) => [F[i + k], F[i + k + 1], -F[i + k + 2]]), y = Math.max(...P.map((p) => p[1])), xs = P.map((p) => p[0]), ys = P.map((p) => p[2]); for (let a = Math.floor(Math.min(...xs) / HC); a <= Math.floor(Math.max(...xs) / HC); a++) for (let b = Math.floor(Math.min(...ys) / HC); b <= Math.floor(Math.max(...ys) / HC); b++) add(fl, a, b, { P, y }); } }
  function floorAt(E, N, y) { let best = null; for (const f of fl.get(Math.floor(E / HC) * 4096 + Math.floor(N / HC)) || []) { if (f.y > y + .6 || best !== null && f.y <= best) continue; let s = 0, ok = true; for (let i = 0; i < 4 && ok; i++) { const a = f.P[i], b = f.P[(i + 1) % 4], c = (b[0] - a[0]) * (N - a[2]) - (b[2] - a[2]) * (E - a[0]); if (Math.abs(c) < 1e-6) continue; if (!s) s = Math.sign(c); else if (Math.sign(c) !== s) ok = false; } if (ok) best = f.y; } return best; }
  const player = () => (typeof p !== 'undefined' ? p : null), mine = (x, z) => !dead && T && Math.abs(x - X0) < 270 && z > Z0 - 445 && z < Z0 + 220, byMe = (x, z) => { const q = player(); return q && Math.abs(q.x - x) < 2.5 && Math.abs(q.z - z) < 2.5 ? q.y - yOff : null; };
  // the ground underfoot: in the siege also the Roman bank of earth
  function footAt(E, N) { const g = groundAt(E, N), r = T.head.ramp; if (g === null || state !== 2) return g; const e = E - r.o[0], n = N - r.o[1], s = Math.abs(e * r.s[0] + n * r.s[1]), t = e * r.n[0] + n * r.n[1], L = r.t.length; if (t < r.t[0] || t > r.t[L - 1]) return g; let i = 0; while (i < L - 2 && t > r.t[i + 1]) i++; return Math.max(g, r.y[i] + (r.y[i + 1] - r.y[i]) * (t - r.t[i]) / (r.t[i + 1] - r.t[i]) - Math.max(0, s - (t <= 0 ? 4.2 : 1.3)) * r.k); }
  function hit(x, z, m) { const E = z - Z0, N = x - X0, g = footAt(E, N); if (g === null) return false; const me = byMe(x, z), y = me ?? g; if (me !== null && g > y + .75) return true;
    for (const b of hash.get(Math.floor(E / HC) * 4096 + Math.floor(N / HC)) || []) { if (y > b.top - .45) continue; const dx = E - b.x, dy = N - b.y; if (Math.abs(dx * b.c + dy * b.s) < b.w + m && Math.abs(-dx * b.s + dy * b.c) < b.d + m) return true; } return false; }
  function hooks() { const R = window.__regions, hA = R.heightAt; R.heightAt = (x, z) => { if (mine(x, z)) { const g = footAt(z - Z0, x - X0); if (g !== null) return g + yOff; } return hA(x, z); };
    const h0 = window.__siteHit, f0 = window.__siteFloor; window.__siteHit = (x, z, m = .3) => (mine(x, z) && hit(x, z, Math.min(m, .45))) || h0(x, z, m); window.__siteFloor = (x, z) => { const a = f0(x, z); if (!mine(x, z)) return a; const y = byMe(x, z); if (y === null) return a; const b = floorAt(z - Z0, x - X0, y); return b === null ? a : Math.max(a ?? -1e9, b + yOff); }; }

  // ---- materials: the game's own standard material with the street's surfaces, traced light, and a pattern of stones for far walls
  const HEAD = `
  uniform highp sampler2DArray uMapD, uMapN; uniform float uDayT, uLite, uNear;
  varying vec3 vWp; centroid varying vec4 vTint, vSuns, vLean; varying vec2 vTx; centroid varying float vW0; flat varying float vLay;
  vec3 avN0, avMap; float avSky, avSoft, avIn; vec4 gSuns; float gW0, gW1; float gh(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
  #ifdef G_GROUND
  uniform sampler2D uGA, uGB; uniform vec4 uGR;
  #endif`;
  function material(kind) {
    const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, side: kind === 'model' ? THREE.DoubleSide : THREE.FrontSide }), C = THREE.ShaderChunk, own = { uNear: { value: kind === 'mortar' ? 1 : 0 } }; if (kind === 'ground') m.defines = { ...m.defines, G_GROUND: 1 }; if (kind === 'model') m.defines = { ...m.defines, G_MODEL: 1 };
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U, own); const rep = (k, a, b) => { if (!sh[k].includes(a)) console.warn('gamla material: no', a); sh[k] = sh[k].replace(a, () => b); };
      rep('vertexShader', '#include <common>', `#include <common>
  attribute float aL, aW0; attribute vec4 aT, aS, aG; attribute vec2 aUV;
  #ifdef G_MODEL
  attribute vec4 iS, iT; attribute vec2 iW;
  #endif
  varying vec3 vWp; centroid varying vec4 vTint, vSuns, vLean; varying vec2 vTx; centroid varying float vW0; flat varying float vLay;`);
      rep('vertexShader', '#include <begin_vertex>', `#include <begin_vertex>
  #ifdef G_GROUND
  vLay = 6.0; vTx = position.xz * 0.42; vTint = vec4(1.0); vSuns = vec4(0.0); vW0 = 0.0; vLean = vec4(0.0, 0.0, 0.0, 1.0); vWp = position;
  #elif defined(G_MODEL)
  vLay = aL; vTx = aUV; vTint = vec4(pow(aT.rgb * iT.rgb, vec3(2.2)), aT.a * iT.a * iT.a); vSuns = iS * iS * aT.a; vW0 = iW.x; vLean = vec4(0.0, 0.0, 0.0, iW.y); vWp = (instanceMatrix * vec4(position, 1.0)).xyz;
  #else
  vLay = aL; vTx = aUV / 1500.0; vTint = vec4(pow(aT.rgb, vec3(2.2)), aT.a * aT.a); vSuns = aS * aS; vW0 = aW0; vLean = vec4(normalMatrix * aG.xyz, aG.w); vLean.xyz *= length(aG.xyz) / max(length(vLean.xyz), 1e-4); vWp = (modelMatrix * vec4(position, 1.0)).xyz - vec3(${X0.toFixed(1)}, 0.0, ${Z0.toFixed(1)});
  #endif`);
      rep('fragmentShader', '#include <common>', '#include <common>' + HEAD);
      rep('fragmentShader', '#include <map_fragment>', `
  float LY = floor(vLay + 0.5), pat = 1.0; gSuns = vSuns; gW0 = vW0; gW1 = vLean.w; vec3 tint = vTint.rgb; avSky = vTint.a;
  if (LY > 9.5) { vec2 q = vTx * 1.5, s = LY < 10.5 ? vec2(0.42, 0.24) : LY < 11.5 ? vec2(0.74, 0.38) : vec2(0.6, 0.36); float ry = q.y / s.y, row = floor(ry), rx = q.x / s.x + gh(vec2(row, 3.0)) * 7.0, col = floor(rx), wob = 0.18 * (gh(vec2(col, row)) - 0.5); vec2 f = vec2(fract(rx), fract(ry)), e = min(f, 1.0 - f) * s; float fw = max(fwidth(q.x), fwidth(q.y)), j = smoothstep(0.004, LY < 11.5 && LY > 10.5 ? 0.012 : 0.03, min(e.x, e.y) + wob * 0.03), t = 0.82 + 0.36 * gh(vec2(col, row) + 0.5);
    pat = mix(mix(0.38, 1.0, j) * t, 0.88, smoothstep(0.04, 0.2, fw)); pat = mix(pat, 0.5, uNear); LY = LY > 10.5 && LY < 11.5 ? 1.0 : 2.0; }
  vec4 avD = texture(uMapD, vec3(vTx, LY)); avMap = texture(uMapN, vec3(vTx, LY)).xyz; float avBig = texture(uMapD, vec3(vWp.xz * 0.021 + vWp.y * 0.017, 3.0)).g;
  #ifdef G_GROUND
  { vec2 g = vec2((vWp.x - uGR.x) / uGR.z, (-vWp.z - uGR.y) / uGR.w); vec4 A = texture2D(uGA, g), B = texture2D(uGB, g); gSuns = A * A; avSky = B.r * B.r; gW0 = B.g; gW1 = B.b; float m1 = texture(uMapD, vec3(vWp.xz * 0.09, 2.0)).g; tint = mix(vec3(0.27, 0.20, 0.135), vec3(0.21, 0.16, 0.115), smoothstep(0.4, 0.62, m1)); }
  #endif
  diffuseColor.rgb *= min(tint * pat * pow(avD.rgb, vec3(2.2)) * 2.2 * (0.72 + 1.12 * pow(avBig, 1.5)), vec3(0.88)); avSoft = mix(0.55, 1.0, smoothstep(0.1, 0.5, avD.g));
  { float lift = clamp(pow((avSky + dot(gSuns, vec4(0.2)) + 0.003) / 0.35, -0.45), 1.0, 6.0); avIn = exp(-avSky * 10.0); avSky = avSky * lift + 0.2 * exp(-avSky * 25.0); gSuns *= lift; } // the eye gets used to a dark room
  bool avCloth = LY == 5.0;`);
      rep('fragmentShader', '#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * clamp(avMap.z, 0.3, 1.0) * (LY == 0.0 ? 0.8 : 1.0);');
      rep('fragmentShader', '#include <normal_fragment_maps>', `avN0 = normal; {
    vec3 P = -vViewPosition, d1 = dFdx(P), d2 = dFdy(P); vec2 u1 = dFdx(vTx), u2 = dFdy(vTx); vec3 q1 = cross(d2, normal), q2 = cross(normal, d1), Tg = q1 * u1.x + q2 * u2.x, Bt = q1 * u1.y + q2 * u2.y;
    float iv = inversesqrt(max(max(dot(Tg, Tg), dot(Bt, Bt)), 1e-20)); vec2 t = avMap.xy * 2.0 - 1.0; normal = normalize(Tg * iv * t.x * 1.25 + Bt * iv * t.y * 1.25 + normal); }
  float avSunIn = smoothstep(gW0 - 0.03, gW0 + 0.03, uDayT) * (1.0 - smoothstep(gW1 - 0.03, gW1 + 0.03, uDayT));`);
      let L = C.lights_fragment_begin.replace('lightFromStones(-vViewPosition, geometryNormal)', 'vec3(0.0)'); const far = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow('; if (!L.includes(far)) console.warn('gamla material: no sun shadow');
      L = L.replace(far, `{ vec3 q = vDirectionalShadowCoord[ i ].xyz / vDirectionalShadowCoord[ i ].w; q = abs(q - 0.5); directLight.color *= mix(1.0, avSunIn, uLite * smoothstep(0.46, 0.5, max(q.x, q.y))) * smoothstep(-0.75, -0.2, gW1 - gW0); }\n\t\t` + far); rep('fragmentShader', '#include <lights_fragment_begin>', L);
      let F = C.lights_fragment_maps; if (F.indexOf('irradiance = mix(irradiance, hemisphereLights[0].skyColor') < 0) console.warn('gamla material: no light volume');
      F = F.replace(/irradiance = mix\(irradiance, hemisphereLights\[0\][^\n]*\n/, `{ float on = lvU[3].x, k = clamp(1.0 + 1.25 * dot(vLean.xyz, normal - avN0), 0.35, 1.9) * avSoft;
      vec3 sky = hemisphereLights[0].skyColor; sky = mix(sky, vec3(1.08, 1.0, 0.86) * dot(sky, vec3(0.3, 0.5, 0.2)), avIn * 0.8); // indoors the light has come off walls and floor
      irradiance = (sky * mix(vec3(1.6), lvU[3].yzw, on) * avSky + lvU[2].rgb * vec3(1.0, 0.86, 0.68) * 1.15 * dot(gSuns, lvU[1]) * on) * k; }\n`)
        .replace(/iblIrradiance \+= lvOn > 0\.0 \?[^\n]*\n?/, 'iblIrradiance += getIBLIrradiance(normalize(geometryNormal + (viewMatrix * vec4(0.0, 1.2, 0.0, 0.0)).xyz)) * avSky;\n').replace('float open = mix(1.0, smoothstep(0.0, 0.75, lvSeen(reflect(-geometryViewDir, geometryNormal))), lvOn);', 'float open = smoothstep(0.0, 0.75, avSky);'); rep('fragmentShader', '#include <lights_fragment_maps>', F);
      rep('fragmentShader', '#include <opaque_fragment>', 'outgoingLight = mix(vec3(0.0), min(outgoingLight, vec3(4.0)), vec3(greaterThanEqual(outgoingLight, vec3(0.0)))); if (any(isnan(outgoingLight))) outgoingLight = vec3(0.05);\n#include <opaque_fragment>'); // a sliver of a triangle must not flash
    };
    m.customProgramCacheKey = () => G.src + (kind === 'model' || kind === 'ground' ? kind : ''); return m;
  }
  const free = (o) => { const drop = function () { this.array = new this.array.constructor(0); }; o.onUpload ? o.onUpload(drop) : (o.onUploadCallback = drop); };
  function mesh(r, mat) {
    const g = new THREE.BufferGeometry(), i16 = new THREE.InterleavedBuffer(r.a, 6), i8 = new THREE.InterleavedBuffer(r.b, 8), u8 = new THREE.InterleavedBuffer(r.c, 8), to = (n, b, k, o, nm) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(b, k, o, nm));
    to('position', i16, 3, 0, false); to('aL', i16, 1, 3, false); to('aUV', i16, 2, 4, false); to('normal', i8, 3, 0, true); to('aW0', i8, 1, 3, true); to('aG', i8, 4, 4, true); to('aT', u8, 4, 0, true); to('aS', u8, 4, 4, true); g.setIndex(new THREE.BufferAttribute(r.I, 1));
    const P = r.a; let m2 = 0; for (let i = 0; i < P.length; i += 6) m2 = Math.max(m2, P[i] ** 2 + P[i + 1] ** 2 + P[i + 2] ** 2); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Math.sqrt(m2)); [i16, i8, u8, g.index].forEach(free);
    const m = new THREE.Mesh(g, mat); m.position.fromArray(r.org); m.scale.setScalar(1 / r.sc); m.matrixAutoUpdate = false; m.updateMatrix(); m.receiveShadow = true; m.visible = false; m.userData.tri = r.I.length / 3; root.add(m); m.updateMatrixWorld(true); return m;
  }
  // ---- pieces come and go with the player
  let cells = []; const LIVE = { fine: 0, flat: 0, wall: 0, inner: 0, far: 0 };
  const away = (c, x, z) => Math.hypot(Math.max(c.lo[0] - x, 0, x - c.hi[0]), Math.max(c.lo[2] - z, 0, z - c.hi[2]));
  let queue = 0; function want(c, what) { if (c.m[what] || c.busy[what] || queue > 9) return; queue++; const s = state; c.busy[what] = unpack('build', { size: c.size, key: c.key, what, state }).then((r) => { queue--; c.busy[what] = null; if (s !== state) return; if (!r.I.length) { c.m[what] = 0; c.none[what] = true; return; } const m = c.m[what] = mesh(r, what === 'wall' || what === 'inner' || what === 'far' ? M.wall : M.stone); m.name = 'gamla ' + what; m.castShadow = what === 'wall'; LIVE[what]++; tick = 0; if (what === 'wall') eng().renderer.shadowMap.needsUpdate = true; }).catch((e) => { queue--; console.warn('gamla', e); setTimeout(() => { c.busy[what] = null; }, 4000); }); }
  function drop(c, what) { const m = c.m[what]; if (!m) return; root.remove(m); m.geometry.dispose(); c.m[what] = null; LIVE[what]--; }
  const has = (c, w) => c.m[w] || c.none[w], show = (c, w, v) => { if (c.m[w]) c.m[w].visible = v; };
  function stream(x, z) {
    const d = window.__detail ?? (phone ? .6 : 1), Rf = phone ? 3 + 6 * d : 12 + 10 * d, Rq = phone ? 14 + 20 * d : 45 + 25 * d, Rw = phone ? 25 + 35 * d : 150, Ri = phone ? 10 + 12 * d : 34;
    for (const c of cells) c.d = away(c, x, z); cells.sort((a, b) => a.d - b.d);
    for (const c of cells) { const q = c.d;
      if (c.size === 48) { const w = q < Rw + (c.on ? 8 : 0); if (w) want(c, 'wall'); else want(c, 'far'); c.on = w; const s = has(c, 'wall') && (w || !has(c, 'far')); show(c, 'wall', !!s); show(c, 'far', !s); if (q > Rw + 40) drop(c, 'wall'); if (!w && q < 700) want(c, 'far'); }
      else if (c.size === 24) { const w = q < Ri + (c.on ? 4 : 0); c.on = w; if (w) want(c, 'inner'); show(c, 'inner', w); if (q > Ri + 25) drop(c, 'inner'); }
      else { const a = q < Rf + (c.f ? 2 : 0), b = q < Rq + (c.on ? 4 : 0); c.f = a; c.on = b; if (a) want(c, 'fine'); if (b) want(c, 'flat'); const f = a && has(c, 'fine'); show(c, 'fine', !!f); show(c, 'flat', b && !f); if (q > Rf + 15) drop(c, 'fine'); if (q > Rq + 25) drop(c, 'flat'); } }
    // a wall with its stones in front of it turns into mortar
    for (const c of cells) if (c.size === 48 && c.m.wall) c.m.wall.material = c.d < Rq * .35 && c.kids.every((k) => k.d > Rq || has(k, 'flat') || has(k, 'fine')) && c.kids.every((k) => k.d < Rq + 2) ? M.mortar : M.wall;
  }

  // ---- things that stand about: one draw for each kind, refilled as the player moves
  const kinds = [];
  function things() { const V = T.mverts, F = T.mfaces; let v = 0, f = 0; T.head.models.forEach(([name, nv, nf, s, rad], k) => { const g = new THREE.BufferGeometry(), P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), UV = new Float32Array(nv * 2), L = new Uint8Array(nv * 4), C = new Uint8Array(nv * 4), I = new Uint16Array(nf);
      for (let i = 0; i < nv; i++) { const o = (v + i) * 13; for (let q = 0; q < 3; q++) { P[i * 3 + q] = V[o + q] * s; N[i * 4 + q] = V[o + 3 + q]; C[i * 4 + q] = V[o + 9 + q]; } UV[i * 2] = V[o + 6] / 1500; UV[i * 2 + 1] = V[o + 7] / 1500; L[i * 4] = V[o + 8]; C[i * 4 + 3] = V[o + 12]; } for (let i = 0; i < nf; i++) I[i] = F[f + i]; v += nv; f += nf;
      g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('aUV', new THREE.BufferAttribute(UV, 2)); g.setAttribute('aL', new THREE.BufferAttribute(L, 4)); g.setAttribute('aT', new THREE.BufferAttribute(C, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); kinds.push({ name, g, rad, list: [], m: null, cap: 0 }); });
    const A = T.inst; for (let i = 0; i < A.length; i += 17) kinds[A[i]].list.push(i); }
  function place(x, z) { const A = T.inst, d = window.__detail ?? (phone ? .6 : 1), e = root.matrixWorld;
    for (const k of kinds) { const inside = /^(beam|slabbeam|truss|corbel|mat|jar|jar2|bowl|basket|ladder|mill|stand|lampstand|lintel)$/.test(k.name), big = k.rad > 1.5 && !inside || /^col|^ram|^arch|^syn/.test(k.name), R = inside ? (phone ? 14 + 14 * d : 45) : big ? (phone ? 60 : 130) : (phone ? 25 + 25 * d : 80), hit = []; for (const i of k.list) { if (A[i + 9] && A[i + 9] !== state) continue; const dx = A[i + 1] / 1e3 - x, dz = A[i + 3] / 1e3 - z; if (dx * dx + dz * dz < R * R) hit.push(i); }
      if (hit.length > k.cap) { if (k.m) { root.remove(k.m); k.m.dispose(); } k.cap = Math.ceil(hit.length * 1.4) + 8; const m = k.m = new THREE.InstancedMesh(k.g, M.model, k.cap); for (const [n, s] of [['iS', 4], ['iT', 4], ['iW', 2]]) k.g.setAttribute(n, new THREE.InstancedBufferAttribute(new Uint8Array(k.cap * 4), 4, true)); m.frustumCulled = false; m.castShadow = !inside; m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = 'gamla ' + k.name; root.add(m); m.updateMatrixWorld(true); }
      if (!k.m) continue; k.m.count = hit.length; k.m.visible = hit.length > 0; const S = k.g.attributes.iS, Q = k.g.attributes.iT, W = k.g.attributes.iW, E = k.m.instanceMatrix.array; if (!hit.length) continue;
      hit.forEach((i, n) => { const a = A[i + 4] / 1e3, s = A[i + 5] / 1e3, c = Math.cos(a) * s, si = Math.sin(a) * s, o = n * 16; E[o] = c; E[o + 1] = 0; E[o + 2] = -si; E[o + 4] = 0; E[o + 5] = s; E[o + 6] = 0; E[o + 8] = si; E[o + 9] = 0; E[o + 10] = c; E[o + 12] = A[i + 1] / 1e3; E[o + 13] = A[i + 2] / 1e3; E[o + 14] = A[i + 3] / 1e3; E[o + 3] = E[o + 7] = E[o + 11] = 0; E[o + 15] = 1; for (let q = 0; q < 4; q++) S.array[n * 4 + q] = A[i + 11 + q] * 4.04; for (let q = 0; q < 3; q++) Q.array[n * 4 + q] = Math.min(255, A[i + 6 + q] * 1.275); Q.array[n * 4 + 3] = A[i + 10] * 4.04; W.array[n * 4] = A[i + 15] * 6.7; W.array[n * 4 + 1] = A[i + 16] * 6.7; });
      S.needsUpdate = Q.needsUpdate = W.needsUpdate = k.m.instanceMatrix.needsUpdate = true; } }

  async function textures() { const R = eng().renderer, S = !phone ? 1024 : (window.__detail ?? .6) < .45 ? 256 : 512, url = new URL(phone ? 'street/tex5.txt?v=111' : 'street/tex.txt?v=111', document.baseURI).href, arr = async (from) => { const { data } = await unpack('layers', { url, from, S }), x = new THREE.DataArrayTexture(data, S, S, 10); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.minFilter = THREE.LinearMipmapLinearFilter; x.magFilter = THREE.LinearFilter; x.generateMipmaps = true; x.anisotropy = phone ? 2 : 4; x.needsUpdate = true; R.initTexture(x); x.image.data = null; return x; }; [U.uMapD.value, U.uMapN.value] = await Promise.all([arr(0), arr(10)]); }
  // the soil of the town is ours, the open slopes wear the look of the game's own land, so that no seam shows
  function ground() { const [gx, gn, gs, ni, nj] = T.head.grid, V = T.gverts, F = T.gfaces, n = V.length / 3, P = new Float32Array(n * 3), K = T.kind, land = new Uint8Array(n); for (let i = 0; i < n; i++) { const a = V[i * 3], b = V[i * 3 + 1]; P[i * 3] = gx + (a + .5) * gs; P[i * 3 + 1] = 60 + V[i * 3 + 2] / 50; P[i * 3 + 2] = -(gn + (b + .5) * gs); land[i] = K[b * ni + a] ? 0 : 1; }
    const all = new THREE.BufferGeometry(); all.setAttribute('position', new THREE.BufferAttribute(P, 3)); all.setIndex(new THREE.BufferAttribute(F, 1)); all.computeVertexNormals(); const N = all.attributes.normal.array;
    let look = null; window.__regions.group.traverse((o) => { if (o.isMesh && o.geometry.attributes.aW && (!look || o.geometry.boundingSphere === null)) look = o; });
    for (const side of [0, 1]) { const I = [], id = new Int32Array(n).fill(-1), list = []; for (let i = 0; i < F.length; i += 3) { const a = F[i], b = F[i + 1], c = F[i + 2], l = land[a] && land[b] && land[c] ? 1 : 0; if (l !== side) continue; for (const v of [a, b, c]) { if (id[v] < 0) { id[v] = list.length; list.push(v); } I.push(id[v]); } }
      const g = new THREE.BufferGeometry(), p = new Float32Array(list.length * 3), q = new Float32Array(list.length * 3), wild = side && look; if (wild) { const C = new Uint8Array(list.length * 4), W = new Uint8Array(list.length * 4), lc = look.geometry.attributes.color.array, m = Math.sqrt(lc.length / 4) | 0, cl = look.geometry.attributes.position.array[m * 3] - look.geometry.attributes.position.array[0], hf = cl * (m - 1) / 2, ox = X0 - look.position.x, oz = Z0 - look.position.z;
        list.forEach((v, i) => { const E = P[v * 3], Nn = -P[v * 3 + 2]; p[i * 3] = Nn; p[i * 3 + 1] = P[v * 3 + 1]; p[i * 3 + 2] = E; q[i * 3] = -N[v * 3 + 2]; q[i * 3 + 1] = N[v * 3 + 1]; q[i * 3 + 2] = N[v * 3]; const a = clamp(Math.round((Nn + ox + hf) / cl), 0, m - 1), b = clamp(Math.round((E + oz + hf) / cl), 0, m - 1), k = (a * m + b) * 4; C[i * 4] = lc[k]; C[i * 4 + 1] = lc[k + 1]; C[i * 4 + 2] = lc[k + 2]; C[i * 4 + 3] = 255; const s = V[v * 3 + 1] * ni + V[v * 3]; W[i * 4] = 255; W[i * 4 + 1] = Math.min(255, T.lb[s * 4] ** 2 / 255 * 1.15); W[i * 4 + 3] = 255; });
        g.setAttribute('color', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('aW', new THREE.BufferAttribute(W, 4, true)); }
      else list.forEach((v, i) => { for (let k = 0; k < 3; k++) { p[i * 3 + k] = P[v * 3 + k]; q[i * 3 + k] = N[v * 3 + k]; } });
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); g.setIndex(I); const m = new THREE.Mesh(g, wild ? look.material : M.ground); m.receiveShadow = true; m.castShadow = !phone; m.name = wild ? 'gamla slopes' : 'gamla ground'; m.matrixAutoUpdate = false; if (wild) { m.position.set(X0, yOff, Z0); m.updateMatrix(); m.matrixWorld.copy(m.matrix); m.matrixWorldAutoUpdate = false; G.slopes = m; window.__scene.add(m); } else { root.add(m); m.updateMatrixWorld(true); } }
    all.dispose(); const tx = (a) => { const t = new THREE.DataTexture(a, ni, nj); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }; U.uGA.value = tx(T.la); U.uGB.value = tx(T.lb); U.uGR.value = new THREE.Vector4(gx, gn, ni * gs, nj * gs); }
  async function start() {
    THREE = window.THREE; yOff = window.__regions.yOff; T = await unpack('open', { url: near('gamla.txt') }); await textures();
    root = new THREE.Group(); root.name = 'gamla'; root.position.set(X0, yOff, Z0); root.rotation.y = -Math.PI / 2; root.updateMatrixWorld(true); root.matrixAutoUpdate = false; window.__scene.add(root);
    M = { stone: material('stone'), wall: material('wall'), mortar: material('mortar'), model: material('model'), ground: material('ground') }; ground(); things(); index(); hooks();
    for (const s of [12, 24, 48]) for (const [key, lo, hi] of T.cells[s]) cells.push({ size: s, key, lo, hi, m: {}, busy: {}, none: {} }); for (const c of cells) if (c.size === 48) c.kids = cells.filter((k) => k.size === 12 && k.hi[0] > c.lo[0] && k.lo[0] < c.hi[0] && k.hi[2] > c.lo[2] && k.lo[2] < c.hi[2]);
    for (const [E, N, y, w, d, a] of T.head.water.map((q) => [q[0], q[1], ...q.slice(2)])) { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); g.rotateY(a); const n = g.attributes.position.count; g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(.3), 3)); const m = new THREE.Mesh(g, window.__matLib.get(7)); m.position.set(E, y, -N); m.name = 'gamla water'; root.add(m); m.updateMatrixWorld(true); }
    const P = window.__landPatches ||= [], g = T.head.grid, w = T.head.wide, W2 = (w[3] - 1) * w[2] / 2, H2 = (w[4] - 1) * w[2] / 2, w2 = g[3] * g[2] / 2 - .5, h2 = g[4] * g[2] / 2 - .5;
    P.push({ id: 'gamla', x: X0 + w[1] + H2, z: Z0 + w[0] + W2, hw: H2, hd: W2, rot: 0, fade: 60, h: (gx, gz) => wideAt(gz - Z0, gx - X0) }, { id: 'gamla', x: X0 + g[1] + h2, z: Z0 + g[0] + w2, hw: h2, hd: w2, rot: 0, fade: 0, mesh: true, bare: (gx, gz) => { if (!mine(gx, gz)) return 99; const g = T.head.grid, [a, b] = cell(gz - Z0, gx - X0), i = Math.round(a), j = Math.round(b); if (i < 1 || j < 1 || i > g[3] - 2 || j > g[4] - 2) return 99; const K = T.kind, k = j * g[3] + i; return (K[k] || K[k + 1] || K[k - 1] || K[k + g[3]] || K[k - g[3]]) || (() => { let lo = 1e9, hi = -1e9; for (const q of [-3, 0, 3]) for (const r of [-3, 0, 3]) { const h = T.height[k + q * g[3] + r]; lo = Math.min(lo, h); hi = Math.max(hi, h); } return hi - lo > 90; })() ? -1 : 99; }, h: (gx, gz) => groundAt(gz - Z0, gx - X0) }); window.__regions.repatch && window.__regions.repatch();
    const kit = {}; for (const [k, v] of Object.entries(T.head.kit)) kit[k] = [X0 + v[1], Z0 + v[0]]; kit.folk = { x: X0 - 20, z: Z0 - 120, r: 330, n: 90 }; kit.north = [X0 + ARRIVE[1] + 6, Z0 + ARRIVE[0]]; G.kit = kit; G.folk = folk; (window.__villageKit ||= {}).gamla = kit; G.T = T; G.ready = true; G.root = root; G.toGame = (E, N) => [X0 + N, Z0 + E]; G.cells = cells; G.kinds = kinds; G.live = LIVE; G.height = groundAt; G.U = U; G.M = M; trees();
    T.gverts = T.gfaces = T.mverts = T.mfaces = null;
  }
  function trees() { const Tr = window.__trees; if (!Tr || !Tr.vegMats) return; const by = new Map(), R = rng(66); for (const [t, E, N, y, s] of T.head.plants) { const k = t * 3 + (R() * 3 | 0); by.has(k) || by.set(k, []); by.get(k).push([E, (y ?? groundAt(E, N)) - .06, -N, s, R() * 6.28]); }
    const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), m4 = new THREE.Matrix4(); for (const [k, list] of by) { const geo = (phone ? Tr.vegLow : Tr.vegGeo)[k / 3 | 0]?.[k % 3]; if (!geo) continue; const im = new THREE.InstancedMesh(geo, Tr.vegMats, list.length); list.forEach((p, i) => { q.setFromAxisAngle(up, p[4]); im.setMatrixAt(i, m4.compose(new THREE.Vector3(p[0], p[1], p[2]), q, new THREE.Vector3(p[3], p[3], p[3]))); }); im.castShadow = im.receiveShadow = true; im.name = 'gamla trees'; im.computeBoundingSphere(); root.add(im); im.updateMatrixWorld(true); } }

  // the townspeople: a few who go up and down the streets round the player; the game's own crowd (throng.js) gathers more of their kind
  const folk = []; let folkT = 0;
  function people(t, x, z) { if (t - folkT < 1.5 || typeof addWalker !== 'function' || typeof crowd === 'undefined') return; folkT = t; const gone = (n) => { const i = crowd.indexOf(n); if (i >= 0) crowd.splice(i, 1); };
    const out = state === 2 || typeof solar !== 'undefined' && solar && solar.alt < -6; for (let i = folk.length - 1; i >= 0; i--) { const n = folk[i]; if (out || Math.hypot(n.x - X0 + z, n.z - Z0 - x) > 130) { gone(n); folk.splice(i, 1); } } if (out || folk.length >= (phone ? 8 : 16)) return;
    const near = []; for (const r of T.head.roads) r.forEach((q, i) => { const d = Math.hypot(q[0] - x, -q[1] - z); if (d > 14 && d < 75 && i > 1 && i < r.length - 2) near.push([r, i]); }); if (!near.length) return;
    for (let k = 0; k < 3; k++) { const [r, i] = near[Math.random() * near.length | 0], w = (q) => [X0 + q[1], Z0 + q[0]], a = Math.max(0, i - 2 - (Math.random() * 6 | 0)), b = Math.min(r.length - 1, i + 2 + (Math.random() * 6 | 0)), P = r.slice(i, b + 1).concat(r.slice(a, b).reverse(), r.slice(a, i)).map(w), n = addWalker(...w(r[i]), Math.random() < .2 ? 'merchant' : 'local', Math.random() < .5 ? P : P.reverse()); if (n) { n.people = 'judean'; n.villager = 1; n.group = 'villager'; n.pace = .7 + .4 * Math.random(); folk.push(n); } } }

  // who comes by the map or by the link stands on the saddle east of the wall, the whole town before him
  const ARRIVE = [190, 50, 5.85], SITE = [6 + (32.9014 - 31.7781) * 111000, 25 + (35.73789 - 35.2354) * 94370]; let px = 1e9, pz = 1e9;
  function arrive(pl) { const jump = Math.hypot(pl.x - px, pl.z - pz) > 25, near = (x, z) => Math.hypot(pl.x - x, pl.z - z) < 3, x = X0 + ARRIVE[1], z = Z0 + ARRIVE[0]; if (jump && (near(...SITE) || near(x, z)) && player() === pl) { pl.x = x; pl.z = z; pl.y = window.__regions.heightAt(x, z); if (typeof yaw === 'number') yaw = pl.heading = ARRIVE[2]; } px = pl.x; pz = pl.z; }

  let tick = 0, begun = false, lx = 1e9, lz = 1e9; const AZ = [90, 95, 100, 106, 113, 121, 131, 143, 157, 173, 187, 203, 217, 229, 239, 247, 254, 260, 265, 270];
  (window.__frameFX || (window.__frameFX = [])).push((t, camera, pl, dayness, light) => { if (dead) return;
    if (!begun && window.__regions && window.__scene && eng() && Math.hypot(pl.x - X0, pl.z - Z0) < 6000) { begun = true; start().catch((e) => { console.warn('gamla', e); setTimeout(() => { begun = false; }, 5000); }); } if (!G.ready) return; arrive(player() || pl);
    const x = pl.z - Z0, z = X0 - pl.x, far = Math.hypot(x, z); root.visible = far < 6000; if (G.slopes) G.slopes.visible = root.visible; if (!root.visible) { if (LIVE.wall) for (const c of cells) for (const w in c.m) drop(c, w); return; }
    { const s = light.sun, a = (Math.atan2(s[2], s[0]) * 57.2958 + 360) % 360; let k = 0; while (k < 18 && AZ[k + 1] < a) k++; U.uDayT.value = clamp((k + (a - AZ[k]) / (AZ[k + 1] - AZ[k])) / 19, 0, 1); U.uLite.value = window.__lowFx && s[1] > .03 ? 1 : 0; }
    const st = window.__siteState && window.__siteState.gamla === 'breached' ? 2 : 1; if (st !== state) { state = st; G.kit.folk.n = st === 2 ? 0 : 90; index(); for (const c of cells) { for (const w in c.m) drop(c, w); c.none = {}; } lx = 1e9; }
    people(t, x, z); if (Math.abs(t - tick) > .1) stream(camera.position.z - Z0, X0 - camera.position.x), tick = t; if (Math.hypot(x - lx, z - lz) > 3) { lx = x; lz = z; place(x, z); }
  });
  // the game's list of sites asks for a group; the town itself hangs on the scene
  (window.__siteBuild ||= {}).gamla = ({ THREE, grp, C, cx, cz, H }) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.1, .1, .1)); m.position.set(cx, (H(cx, cz) ?? 0) - 3, cz); m.userData.c = C.earth; grp.add(m); return grp; };
})();

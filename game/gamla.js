// Gamla in 66-67 CE. gamla.txt holds the town as short records: rectangles of masonry with openings, sheets, placed models and a small
// grid of traced light on each. The town itself is laid by stone-town-*.js; here is only what is Gamla's own.
// This file is also its own worker: outside a page it only unpacks and lays stones.
(() => {
  // data: file; at: latitude, longitude of the town's zero; row: the place in sites.json; arrive: metres east, north, and the turn of the view;
  // folk: middle (east, north), radius and number of the distant crowd; states: words of window.__siteState[id] and the bit each one shows
  // (1 is the town in peace; a record with state 0 is always there, any other shows when one of its bits is on); empty: bits without townspeople;
  // soil: two colours of the trodden earth; kit: { name: (value, X0, Z0, yOff) => ... } for places that are not plain points
  const TOWN = { id: 'gamla', data: 'gamla.txt?v=2', at: [32.9019, 35.7406], row: [32.9014, 35.73789], arrive: [190, 50, 5.85], folk: [-120, -20, 330, 90], states: { breached: 2 }, empty: 2, soil: ['0.27, 0.20, 0.135', '0.21, 0.16, 0.115'] };
// Decode directly into bytes. Older phones only need a small temporary
// binary string, even for the multi-megabyte landscape pack.
function packBytes(text) {
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(text);
  const data = text.replace(/[\t\n\f\r ]+/g, '');
  const size = 65536; // whole groups of four base64 characters
  const out = new Uint8Array(Math.floor(data.replace(/=+$/, '').length * 3 / 4));
  let offset = 0;
  for (let start = 0; start < data.length; start += size) {
    const part = data.slice(start, start + size);
    if (start + size < data.length && part.includes('=')) throw Error('Invalid pack padding');
    const bytes = atob(part);
    for (let i = 0; i < bytes.length; i++) out[offset++] = bytes.charCodeAt(i);
  }
  return out;
}
  // ---- shared/unpack.js: opens the packed pictures and pieces of stone. Runs in a page and in a worker, so it must not touch window or document.
  async function inflate(t) {
    const a = packBytes(t);
    return new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  }
  const img = (b64) => createImageBitmap(new Blob([packBytes(b64)]), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  // whole numbers kept as differences, their four bytes in four rows
  function indices(z, o, n) { const I = new Uint32Array(n); let p = 0; for (let i = 0; i < n; i++) { p = (p + (z[o + i] | z[o + n + i] << 8 | z[o + 2 * n + i] << 16 | z[o + 3 * n + i] << 24)) | 0; I[i] = p; } return I; }
  const AT = [...'aaaaaaaabbbbccccaaaaccccbbbb'].map((q, k, all) => ['abc'.indexOf(q), all.slice(0, k).filter((w) => w === q).length]); // which of the three buffers each of the 28 bytes goes to
  // a piece of n corners and ni indices: a = place, layer, picture; b = directions; c = tint and sun (tracedGeometry in shared/traced-light.js)
  // Read delta-coded byte planes straight into the final geometry. Holding a
  // second expanded copy of each piece is costly when workers finish together.
  async function unpackPiece(text, n, ni) {
    const b = [new Uint8Array(n * 12), new Uint8Array(n * 8), new Uint8Array(n * 8)];
    const I = new Uint32Array(ni);
    const reader = new Blob([packBytes(text)]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
    let plane = n ? 0 : 28, row = 0, delta = 0;
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        for (let j = 0; j < value.length;) {
          const vertices = plane < 28, count = vertices ? n : ni;
          if (plane >= 32 || !count) throw Error('Oversized geometry piece');
          const end = Math.min(value.length, j + count - row);
          if (vertices) {
            const [which, channel] = AT[plane], out = b[which], stride = which ? 8 : 12;
            for (; j < end; j++, row++) {
              delta = (delta + value[j]) & 255;
              out[row * stride + channel] = delta;
            }
          } else {
            const shift = (plane - 28) * 8;
            for (; j < end; j++, row++) I[row] |= value[j] << shift;
          }
          if (row === count) { plane++; row = delta = 0; }
        }
      }
    } catch (error) {
      await reader.cancel().catch(() => {});
      throw error;
    } finally { reader.releaseLock(); }
    if (plane !== (ni ? 32 : 28)) throw Error('Incomplete geometry piece');
    for (let j = 1; j < ni; j++) I[j] += I[j - 1];
    return { a: b[0], b: b[1], c: b[2], I };
  }
  // ---- what the worker does
  let D = null; // the opened town
  const zag = (v) => (v >>> 1) ^ -(v & 1);
  let since = 0; const breath = typeof document === 'undefined' ? null : async () => { if (performance.now() - since > 8) { await new Promise((r) => setTimeout(r, 0)); since = performance.now(); } };
  async function open(url) {
    const L = (await (await fetch(url)).text()).split('\n'), head = JSON.parse(L[0]), T = { head }; head.zero ??= 60;
    await Promise.all(Object.entries(head.b).map(async ([name, [line, n, k, kind]]) => {
      const z = await inflate(L[line + 1]);
      if (kind === 'raster') { const w = name === 'wide' ? head.wide[3] : head.grid[3], A = new (k === 1 && name !== 'height' ? Uint8Array : Int32Array)(n); for (let i = 0; i < n; i++) { let v = z[i]; if (k > 1) v |= z[n + i] << 8; if (k > 2) v |= z[2 * n + i] << 16; v = zag(v); A[i] = v + (i % w ? A[i - 1] : i ? A[i - w] : 0); } T[name] = A; if (breath) await breath(); return; }
      const C = []; let o = 0; for (const w of k) { const A = new Int32Array(n); let p = 0; for (let i = 0; i < n; i++) { let v = 0; for (let b = 0; b < w; b++) v |= z[o + b * n + i] << (8 * b); A[i] = p = (p + zag(v >>> 0)) | 0; } o += n * w; C.push(A); if (breath) await breath(); } T[name] = C;
    }));
    // index: each rectangle and sheet by its cell, with the place of its light and openings
    const STEP = [.8, .6, 1.0, 1.1, .8, .9, .8, 9, 9, 1.0], R = T.rects, n = R[0].length; T.R = []; T.cells = { 12: new Map(), 24: new Map(), 48: new Map() }; let op = 0, li = 0;
    const lines = (L, cuts, step) => { const a = [...new Set([0, L, ...cuts.map((k) => Math.min(Math.max(k, 0), L))])].sort((p, q) => p - q), out = []; for (let i = 0; i + 1 < a.length; i++) { const p = a[i], q = a[i + 1]; if (q - p < .01) continue; const k = Math.max(1, Math.ceil((q - p) / step - .15)); for (let j = 0; j < k; j++) out.push(p + (q - p) * j / k); } out.push(L); return out; };
    const into = (size, x, z, id) => { const k = Math.floor(x / size) + ',' + Math.floor(z / size), M = T.cells[size]; let c = M.get(k); if (!c) M.set(k, c = { R: [], Q: [], IR: [], IQ: [], lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] }); return c; };
    const grow = (c, p) => { for (let k = 0; k < 3; k++) { c.lo[k] = Math.min(c.lo[k], p[k]); c.hi[k] = Math.max(c.hi[k], p[k]); } };
    for (let i = 0; i < n; i++) { if (breath && !(i & 255)) await breath();
      const g = (k) => R[k][i], yaw = g(3) / 20000, fl = g(6), flat = fl >> 4 & 1, r = { o: [g(0) / 1000, g(1) / 1000, g(2) / 1000], u: [Math.cos(yaw), 0, -Math.sin(yaw)], v: null, n: null, w: g(4) / 1000, h: g(5) / 1000, style: fl & 15, inner: fl >> 5 & 1, state: fl >> 6, q: g(7), t: [g(8) / 255, g(9) / 255, g(10) / 255], open: [], seed: g(12) };
      if (flat) { r.v = [r.u[2], 0, -r.u[0]]; r.n = [0, 1, 0]; } else { r.v = [0, 1, 0]; r.n = [-r.u[2], 0, r.u[0]]; }
      for (let k = 0; k < g(11); k++, op++) r.open.push([0, 1, 2, 3].map((q) => T.open[q][op] / 1000));
      r.xs = lines(r.w, r.open.flatMap((q) => [q[0], q[1]]), STEP[r.style]); r.ys = lines(r.h, r.open.flatMap((q) => [q[2], q[3]]), STEP[r.style]); r.l = li; li += r.xs.length * r.ys.length; T.R.push(r);
      const at = (a, b) => [r.o[0] + r.u[0] * a + r.v[0] * b, r.o[1] + r.v[1] * b, r.o[2] + r.u[2] * a + r.v[2] * b], m = at(r.w / 2, r.h / 2), P = [at(0, 0), at(r.w, 0), at(0, r.h), at(r.w, r.h)];
      if (!plaster(r)) { const c = into(12, m[0], m[2]); c.R.push(r); P.forEach((p) => grow(c, p)); } const c = into(r.inner ? 24 : 48, m[0], m[2]); (r.inner ? c.IR : c.R).push(r); P.forEach((p) => grow(c, p));
    }
    if (li !== T.rlight[0].length) throw Error('light does not fit: ' + li + ' ' + T.rlight[0].length);
    const Q = T.quads; li = 0; T.floors = [];
    for (let i = 0; i < Q[0].length; i++) { if (breath && !(i & 255)) await breath(); const P = [0, 1, 2, 3].map((k) => [Q[k * 3][i] / 1000, Q[k * 3 + 1][i] / 1000, Q[k * 3 + 2][i] / 1000]), fl = Q[14][i], q = { P, nu: Q[12][i], nv: Q[13][i], layer: fl & 15, inner: fl >> 4 & 1, state: fl >> 5, t: [Q[15][i] / 255, Q[16][i] / 255, Q[17][i] / 255], l: li }; li += (q.nu + 1) * (q.nv + 1);
      const m = [0, 1, 2].map((k) => (P[0][k] + P[1][k] + P[2][k] + P[3][k]) / 4), c = into(q.inner ? 24 : 48, m[0], m[2]); (q.inner ? c.IQ : c.Q).push(q); P.forEach((p) => grow(c, p));
      const a = sub(P[2], P[0]), b = sub(P[3], P[1]), N = cross(a, b), l = Math.hypot(...N) || 1; q.n = N.map((v) => v / l); if (q.n[1] > .9 && l > 2.4 && !q.inner) T.floors.push(...P.flat(), q.state); } // roofs and wall tops to stand on
    if (li !== T.qlight[0].length) throw Error('sheet light does not fit');
    for (const r of T.R) if (r.style === 7 && r.v[1] === 0) { const p = (a, b) => [r.o[0] + r.u[0] * a + r.v[0] * b, r.o[1], r.o[2] + r.u[2] * a + r.v[2] * b]; T.floors.push(...p(0, 0), ...p(r.w, 0), ...p(r.w, r.h), ...p(0, r.h), r.state); }
    T.H = Int16Array.from(T.height); T.KI = Uint8Array.from(T.kind); T.GL = ['g0', 'g1', 'g2', 'g3', 'g4', 'gw0', 'gw1'].map((k) => T[k]); D = T; soil(T, into);
    const cells = {}; for (const s of [12, 24, 48]) cells[s] = [...T.cells[s]].map(([k, c]) => [k, c.lo, c.hi]);
    const cat = (C, Type, w) => { const A = new Type(C[0].length * w); for (let k = 0; k < w; k++) for (let i = 0; i < C[0].length; i++) A[i * w + k] = C[k][i]; return A; };
    const out = { head, cells, height: T.height, kind: T.kind, wide: T.wide, boxes: cat(T.boxes, Int32Array, T.boxes.length), inst: cat(T.inst, Int32Array, T.inst.length), mverts: cat(T.mverts, Int16Array, T.mverts.length), mfaces: Uint32Array.from(T.mfaces[0]), mfar: T.mfar ? Uint32Array.from(T.mfar[0]) : null, gverts: cat(T.gverts, Int32Array, 3), gfaces: Uint32Array.from(T.gfaces[0]), floors: new Float32Array(T.floors) };
    const W = head.grid[3] * head.grid[4], a = new Uint8Array(W * 4), b = new Uint8Array(W * 4); for (let i = 0; i < W; i++) { for (let k = 0; k < 4; k++) a[i * 4 + k] = T['g' + (k + 1)][i] * 255 / 32; b[i * 4] = T.g0[i] * 255 / 48; b[i * 4 + 1] = T.gw0[i] * 255 / 19; b[i * 4 + 2] = T.gw1[i] * 255 / 19; b[i * 4 + 3] = T.kind[i] * 40; } out.la = a; out.lb = b;
    for (const k of ['height', 'kind', 'wide', 'inst', 'mverts', 'mfaces', 'mfar', 'gverts', 'gfaces', 'boxes', 'rects', 'quads', 'open']) T[k] = null; return out;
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
  // ---- the trodden earth of streets and courts: pebbles half sunk in it, broken stone and dry weeds along the foot of the walls
  function soil(T, into) { const g = T.head.grid, K = T.KI; T.soil = new Map(); // which squares have any
    for (let j = 1; j < g[4] - 1; j++) for (let i = 1; i < g[3] - 1; i++) { const k = j * g[3] + i; if (K[k] !== 1 && K[k] !== 2 && K[k] !== 5) continue; const x = g[0] + (i + .5) * g[2], z = -(g[1] + (j + .5) * g[2]), key = Math.floor(x / 12) + ',' + Math.floor(z / 12); let l = T.soil.get(key); if (!l) { T.soil.set(key, l = []); const c = into(12, x, z), y = T.head.zero + T.H[k] / 50; for (let q = 0; q < 3; q++) { const v = [x, y, z][q]; c.lo[q] = Math.min(c.lo[q], v); c.hi[q] = Math.max(c.hi[q], v); } } l.push(k); } }
  function scatter(B, key, many) {
    const L = D.soil.get(key); if (!L) return; const g = D.head.grid, W = g[3], K = D.KI, H = D.H, G = D.GL, l = new Float32Array(10), root = 63 / 48, sun = 63 / 32;
    for (const k of L) { const R = rng(k * 7 + 3), h = H[k], kind = K[k], wall = [1, -1, W, -W].filter((d) => K[k + d] === 3 || K[k + d] === 0 || Math.abs(H[k + d] - h) > 15), i = k % W, j = (k - i) / W, X = g[0] + i * g[2], N = g[1] + j * g[2];
      const gx = Math.abs(H[k + 1] - H[k - 1]) < 25 ? (H[k + 1] - H[k - 1]) / 100 / g[2] : 0, gn = Math.abs(H[k + W] - H[k - W]) < 25 ? (H[k + W] - H[k - W]) / 100 / g[2] : 0;
      l[0] = G[0][k] * root; for (let q = 1; q < 5; q++) l[q] = G[q][k] * sun; l[5] = l[6] = l[7] = 0; l[8] = G[5][k] * 2; l[9] = G[6][k] * 2;
      const at = (e, n) => D.head.zero + h / 50 + (e - .25) * gx + (n - .25) * gn, side = () => { if (!wall.length) return null; const d = wall[R() * wall.length | 0], o = .02 + .13 * R() * R(), a = R() * g[2]; return d === 1 ? [g[2] - o, a] : d === -1 ? [o, a] : d === W ? [a, g[2] - o] : [a, o]; };
      const lump = (e, n, r, deep, tone) => { const m = r > .05 ? 7 : 5, y = at(e, n), cx = X + e, cz = -(N + n), a0 = R() * 6.28, st = .7 + .5 * R(), ca = Math.cos(a0), sa = Math.sin(a0), t = tone * (.75 + .5 * R()), wm = 1 + (R() - .5) * .16, c = R() < .72 ? [.40 * t * wm, .375 * t, .345 * t / wm] : [.60 * t * wm, .52 * t, .41 * t], tu = R() * 1500 | 0, tv = R() * 1500 | 0, ring = [], up = [], hh = r * (.55 + .3 * R()) * (1 - deep);
        for (let q = 0; q < m; q++) { const a = q / m * 6.2832 + (R() - .5) * .5, rr = r * (.82 + .36 * R()), u = Math.cos(a) * rr, v = Math.sin(a) * rr * st, x = u * ca - v * sa, z = u * sa + v * ca, nl = Math.hypot(x, z) || 1; ring.push(B.v(cx + x, y - .012, cz + z, 2, x * 1000 + tu, z * 1000 + tv, x / nl * .85, .5, z / nl * .85, l, c[0] * .62, c[1] * .62, c[2] * .62)); up.push(B.v(cx + x * .72, y + hh * (.75 + .3 * R()), cz + z * .72, 2, x * 720 + tu, z * 720 + tv, x / nl * .5, .86, z / nl * .5, l, c[0], c[1], c[2])); }
        const top = B.v(cx, y + hh * 1.08, cz, 2, tu, tv, 0, 1, 0, l, c[0] * 1.05, c[1] * 1.05, c[2] * 1.05); for (let q = 0; q < m; q++) { const p = (q + 1) % m; B.f(ring[q], up[p], ring[p]); B.f(ring[q], up[q], up[p]); B.f(up[q], top, up[p]); } };
      for (let q = R() * many * 2 + .3 | 0; q > 0; q--) lump(R() * g[2], R() * g[2], .009 + .03 * R() * R() + (R() < .05 ? .03 : 0), .35 + .3 * R(), 1.1);
      if (kind === 1 && R() < .06 * many) lump(R() * g[2], R() * g[2], .07 + .08 * R(), .75, 1); // a stone worn level with the street
      if (wall.length) { for (let q = R() * many * 1.6 | 0; q > 0; q--) { const s = side(); lump(s[0], s[1], .02 + .07 * R() * R(), .2, 1); }
        if (R() < .3) { const s = side(), y = at(...s), x0 = X + s[0], z0 = -(N + s[1]), n = 5 + R() * 6 | 0, dry = R(); // weeds
          for (let q = 0; q < n; q++) { const a = R() * 6.28, hgt = .07 + .17 * R(), w = .004 + .004 * R(), lean = .3 + .7 * R(), dx = Math.cos(a), dz = Math.sin(a), bx = x0 + dx * .02, bz = z0 + dz * .02, c = [(.42 + .3 * dry) * (.8 + .4 * R()), (.46 + .12 * dry) * (.8 + .4 * R()), .2 + .1 * dry], mid = [bx + dx * hgt * lean * .3, y + hgt * .62, bz + dz * hgt * lean * .3], tip = [bx + dx * hgt * lean, y + hgt, bz + dz * hgt * lean], tu = R() * 1500 | 0;
            const V = [[bx - dz * w, y - .01, bz + dx * w], [bx + dz * w, y - .01, bz - dx * w], [mid[0] - dz * w * .8, mid[1], mid[2] + dx * w * .8], [mid[0] + dz * w * .8, mid[1], mid[2] - dx * w * .8], tip].map((v, i) => B.v(v[0], v[1], v[2], 8, tu + (i & 1) * 12, i * 60, dx * .3, .9, dz * .3, l, c[0] * (i < 2 ? .55 : 1), c[1] * (i < 2 ? .55 : 1), c[2] * (i < 2 ? .55 : 1)));
            for (const [p, r, t] of [[0, 1, 2], [1, 3, 2], [2, 3, 4]]) { B.f(V[p], V[r], V[t]); B.f(V[p], V[t], V[r]); } } } } }
  }
  function build({ size, key, what, state, many }) {
    const c = D.cells[size].get(key), on = (q) => !q.state || (q.state & state), org = [0, 1, 2].map((k) => (c.lo[k] + c.hi[k]) / 2), B = new Buf(org, what === 'far' ? 400 : 800);
    if (what === 'fine' || what === 'flat') for (const r of c.R) on(r) && lay(B, r, what === 'fine');
    else if (what === 'soil') scatter(B, key, many);
    else if (what === 'inner') { for (const r of c.IR) on(r) && sheet(B, r); for (const q of c.IQ) on(q) && quad(B, q); }
    else if (what === 'wall') { for (const r of c.R) on(r) && sheet(B, r); for (const q of c.Q) on(q) && quad(B, q); }
    else { for (const r of c.R) { if (!on(r) || r.w * r.h < .35) continue; const { o, u, v, n } = r, N = r.xs.length * r.ys.length; lm.fill(0); for (let i = 0; i < N; i++) for (let k = 0; k < 10; k++) lm[k] += D.rlight[k][r.l + i] / N;
        const q = (x0, x1, y0, y1, d, t, L) => { const e = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([a, b]) => B.v(o[0] + u[0] * a + v[0] * b + n[0] * d, o[1] + v[1] * b + n[1] * d, o[2] + u[2] * a + v[2] * b + n[2] * d, L, a * 1000, b * 1000, n[0], n[1], n[2], lm, r.t[0] * t, r.t[1] * t, r.t[2] * t)); B.f(e[0], e[1], e[2]); B.f(e[0], e[2], e[3]); };
        q(0, r.w, 0, r.h, -.02, 1, plaster(r) ? 3 : PAT[r.style]); for (const k of r.open) if ((k[1] - k[0]) * (k[3] - k[2]) > .5) q(k[0], k[1], Math.max(0, k[2]), Math.min(r.h, k[3]), .03, .3, 3); }
      for (const q of c.Q) on(q) && Math.hypot(...cross(sub(q.P[2], q.P[0]), sub(q.P[3], q.P[1]))) > 1.2 && quad(B, q, true); }
    return B.done();
  }
  const jobs = {
    open: ({ url }) => open(url), build: async (a) => build(a),
  };
  if (typeof document === 'undefined') { self.onmessage = async (e) => { const { id, job, a } = e.data; try { const r = await jobs[job](a), t = [...new Set(Object.values(r).filter((q) => q && q.buffer).map((q) => q.buffer))]; self.postMessage({ id, r }, t); } catch (x) { self.postMessage({ id, err: String(x && x.stack || x) }); } }; return; }
  // ---- the page
  const src = document.currentScript.src, q0 = (src.split('?')[1] || ''), near = (f) => new URL(f, src).href + (q0 ? '?' + q0 : ''), dataAt = () => { const id = (window.__store || {})[TOWN.data.split('?')[0]]; return id ? new URL('/_blob/' + id, src).href : near(TOWN.data); }, // big data lives in the asset store (build.mjs)
    phone = matchMedia('(pointer:coarse)').matches || /iPhone|iPad|Android/.test(navigator.userAgent), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  // ---- shared/traced-light.js: stones whose light was traced beforehand, drawn with the game's own standard material. Page only.
  // workers (many of them) that run the file's own jobs; pick(a, id) says which one, so that one packed file is always read by the same worker. Without workers the page does it.
  function workerPool(src, jobs, pick, many = 2) {
    const W = [], wait = new Map(); let n = 0, dead = false;
    const fail = () => { if (dead) return; dead = true; for (const q of wait.values()) jobs[q.job](q.a).then(q.ok, q.no); wait.clear(); };
    const start = () => { try { for (let i = 0; i < many; i++) { const w = new Worker(src); w.onerror = fail; w.onmessage = (e) => { const q = wait.get(e.data.id); if (!q) return; wait.delete(e.data.id); e.data.err ? jobs[q.job](q.a).then(q.ok, q.no) : q.ok(e.data.r); }; W.push(w); } } catch (e) { dead = true; } }; // apart from the jobs, or it would hold on to the text of the first one
    return (job, a) => {
      if (!W.length && !dead) start();
      return dead ? jobs[job](a) : new Promise((ok, no) => { const id = ++n; wait.set(id, { ok, no, job, a }); W[pick(a, id) % W.length].postMessage({ id, job, a }); });
    };
  }
  // the hours the light was traced for, by the sun's bearing -> uDayT, 0 to 1
  const AZ = [90, 95, 100, 106, 113, 121, 131, 143, 157, 173, 187, 203, 217, 229, 239, 247, 254, 260, 265, 270];
  function tracedHour(sun) { const z = (Math.atan2(sun[2], sun[0]) * 57.2958 + 360) % 360; let k = 0; while (k < 18 && AZ[k + 1] < z) k++; return Math.min(1, Math.max(0, (k + (z - AZ[k]) / (AZ[k + 1] - AZ[k])) / 19)); }
  // the copy in script is dropped once the graphics chip has it
  const freeOnUpload = (o) => { const drop = function () { this.array = new this.array.constructor(0); }; o.onUpload ? o.onUpload(drop) : (o.onUploadCallback = drop); };
  function tracedGeometry(THREE, a, b, c, index) { // a: Int16, b: Int8, c: Uint8, in the layout of unpackPiece
    const g = new THREE.BufferGeometry(), i16 = new THREE.InterleavedBuffer(a, 6), i8 = new THREE.InterleavedBuffer(b, 8), u8 = new THREE.InterleavedBuffer(c, 8), to = (n, buf, k, off, nm) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(buf, k, off, nm));
    to('position', i16, 3, 0, false); to('aL', i16, 1, 3, false); to('aUV', i16, 2, 4, false); to('normal', i8, 3, 0, true); to('aW0', i8, 1, 3, true); to('aG', i8, 4, 4, true); to('aT', u8, 4, 0, true); to('aS', u8, 4, 4, true);
    g.setIndex(new THREE.BufferAttribute(index, 1)); [i16, i8, u8, g.index].forEach(freeOnUpload); return g;
  }
  // replaces one line of a shader and says so when a new Three.js no longer has it
  const replacer = (sh, name) => (k, a, b) => { if (!sh[k].includes(a)) console.warn(name + ': no', a); sh[k] = sh[k].replace(a, () => b); };
  // puts the traced light into the standard material. irradiance: the shader line for sky and bounced sun; shade: an extra factor on the sun
  function tracedLight(C, rep, name, irradiance, shade = '') {
    let L = C.lights_fragment_begin.replace('lightFromStones(-vViewPosition, geometryNormal)', 'vec3(0.0)'); const far = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow('; if (!L.includes(far)) console.warn(name + ': no sun shadow');
    L = L.replace(far, `{ vec3 q = vDirectionalShadowCoord[ i ].xyz / vDirectionalShadowCoord[ i ].w; q = abs(q - 0.5); directLight.color *= mix(1.0, avSunIn, uLite * smoothstep(0.46, 0.5, max(q.x, q.y)))${shade}; }\n\t\t` + far); // past the shadow map the traced hours of sun take over
    rep('fragmentShader', '#include <lights_fragment_begin>', L);
    let M = C.lights_fragment_maps; if (!M.includes('irradiance = mix(irradiance, hemisphereLights[0].skyColor')) console.warn(name + ': no light volume');
    M = M.replace(/irradiance = mix\(irradiance, hemisphereLights\[0\][^\n]*\n/, `{ float on = lvU[3].x, k = clamp(1.0 + 1.25 * dot(vLean.xyz, normal - avN0), 0.35, 1.9) * avSoft;\n      ${irradiance} }\n`)
      .replace(/iblIrradiance \+= lvOn > 0\.0 \?[^\n]*\n?/, 'iblIrradiance += getIBLIrradiance(normalize(geometryNormal + (viewMatrix * vec4(0.0, 1.2, 0.0, 0.0)).xyz)) * avSky;\n')
      .replace('float open = mix(1.0, smoothstep(0.0, 0.75, lvSeen(reflect(-geometryViewDir, geometryNormal))), lvOn);', 'float open = smoothstep(0.0, 0.75, avSky);');
    rep('fragmentShader', '#include <lights_fragment_maps>', M);
  }
  // the sun shines through cloth from behind
  const sunThroughCloth = (rep) => rep('fragmentShader', '#include <lights_fragment_end>', `#include <lights_fragment_end>
  #if NUM_DIR_LIGHTS > 0
  if (avCloth) reflectedLight.directDiffuse += diffuseColor.rgb * directionalLights[0].color * max(-dot(avN0, directionalLights[0].direction), 0.0) * avSunIn * 0.13 * (0.7 + 0.6 * avD.g);
  #endif`);
  let unpack; { const wait = new Map(); let W = null, dead = false, n = 0; const fail = () => { dead = true; if (G) G.noWorker = true; for (const q of wait.values()) run(q.job, q.a).then(q.ok, q.no); wait.clear(); }; let opened = null;
    const run = async (job, a) => { if (job === 'open') return opened ||= open(a.url); if (job === 'build' && !D) await (opened ||= open(dataAt())); return turn = turn.catch(() => 0).then(() => new Promise((k) => setTimeout(k, 0))).then(() => jobs[job](a)); }; let turn = Promise.resolve();
    unpack = (job, a) => { if (!W && !dead) try { W = new Worker(src); W.onerror = fail; W.onmessage = (e) => { const q = wait.get(e.data.id); if (!q) return; wait.delete(e.data.id); e.data.err ? q.no(Error(e.data.err)) : q.ok(e.data.r); }; } catch (e) { dead = true; G.noWorker = true; } return dead ? run(job, a) : new Promise((ok, no) => { const id = ++n; wait.set(id, { ok, no, job, a }); W.postMessage({ id, job, a }); }); }; }
  window['__' + TOWN.id]?.stop?.(); // a newer copy takes over (used while testing)
  let dead = false; const G = window['__' + TOWN.id] = { src: document.currentScript.src, stop() { dead = true; window.__way && __way.things('goods ' + TOWN.id); if (root) root.removeFromParent(); G.slopes?.removeFromParent(); const L = window.__landPatches; for (let i = L.length - 1; i >= 0; i--) if (L[i].id === TOWN.id) L.splice(i, 1); }, ready: false, stats: {} }, X0 = 6 + (TOWN.at[0] - 31.7781) * 111000, Z0 = 25 + (TOWN.at[1] - 35.2354) * 94370; let T = null, THREE, root = null, yOff = 0, state = 1, M = {}, res = 0;
  const eng = () => window.__threeEng, U = { uMapD: { value: null }, uMapN: { value: null }, uFade: { value: 10 }, uDayT: { value: .5 }, uLite: { value: 0 }, uGA: { value: null }, uGB: { value: null }, uGR: { value: null } };

  // ---- the ground, walls and floors one walks on
  const cell = (E, N) => { const g = T.head.grid; return [(E - g[0]) / g[2] - .5, (N - g[1]) / g[2] - .5]; };
  function groundAt(E, N) { const g = T.head.grid, [a, b] = cell(E, N), i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= g[3] - 1 || j >= g[4] - 1) return null; const H = T.height, k = j * g[3] + i, p = H[k], q = H[k + 1], r = H[k + g[3]], s = H[k + g[3] + 1], u = a - i, v = b - j; if (Math.max(p, q, r, s) - Math.min(p, q, r, s) > 20) return T.head.zero + H[Math.round(b) * g[3] + Math.round(a)] / 50; return T.head.zero + ((p * (1 - u) + q * u) * (1 - v) + (r * (1 - u) + s * u) * v) / 50; }
  function wideAt(E, N) { const g = T.head.wide, a = (E - g[0]) / g[2], b = (N - g[1]) / g[2], i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= g[3] - 1 || j >= g[4] - 1) return null; const H = T.wide, k = j * g[3] + i, u = a - i, v = b - j; return T.head.zero + ((H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + g[3]] * (1 - u) + H[k + g[3] + 1] * u) * v) / 50; }
  const hash = new Map(), fl = new Map(), HC = 4;
  function index() { hash.clear(); fl.clear(); const B = T.boxes, F = T.floors, add = (m, x, y, v) => { const k = x * 4096 + y; m.has(k) ? m.get(k).push(v) : m.set(k, [v]); };
    for (let i = 0; i < B.length; i += 7) { if (B[i + 5] && !(B[i + 5] & state)) continue; const b = { x: B[i] / 1e3, y: B[i + 1] / 1e3, w: B[i + 2] / 1e3, d: B[i + 3] / 1e3, c: Math.cos(B[i + 4] / 1e4), s: Math.sin(B[i + 4] / 1e4), top: B[i + 6] / 1e3 }, ex = Math.abs(b.c) * b.w + Math.abs(b.s) * b.d + .5, ey = Math.abs(b.s) * b.w + Math.abs(b.c) * b.d + .5; for (let x = Math.floor((b.x - ex) / HC); x <= Math.floor((b.x + ex) / HC); x++) for (let y = Math.floor((b.y - ey) / HC); y <= Math.floor((b.y + ey) / HC); y++) add(hash, x, y, b); }
    for (let i = 0; i < F.length; i += 13) { if (F[i + 12] && !(F[i + 12] & state)) continue; const P = [0, 3, 6, 9].map((k) => [F[i + k], F[i + k + 1], -F[i + k + 2]]), y = Math.max(...P.map((p) => p[1])), at = plane(P), xs = P.map((p) => p[0]), ys = P.map((p) => p[2]); for (let a = Math.floor(Math.min(...xs) / HC); a <= Math.floor(Math.max(...xs) / HC); a++) for (let b = Math.floor(Math.min(...ys) / HC); b <= Math.floor(Math.max(...ys) / HC); b++) add(fl, a, b, { P, y, at }); } }
  const plane = (P) => { const [a, b, , d] = P, ux = b[0] - a[0], un = b[2] - a[2], vx = d[0] - a[0], vn = d[2] - a[2], q = ux * vn - un * vx, uy = b[1] - a[1], vy = d[1] - a[1], hi = Math.max(...P.map((p) => p[1])), lo = Math.min(...P.map((p) => p[1])); return Math.abs(q) < 1e-6 || hi - lo < .01 ? () => hi : (E, N) => { const e = E - a[0], n = N - a[2]; return Math.max(lo, Math.min(hi, a[1] + ((e * vn - n * vx) * uy + (n * ux - e * un) * vy) / q)); }; };
  function floorAt(E, N, y) { let best = null; for (const f of fl.get(Math.floor(E / HC) * 4096 + Math.floor(N / HC)) || []) { if (best !== null && f.y <= best) continue; const h = f.at(E, N); if (h > y + .6 || best !== null && h <= best) continue; let s = 0, ok = true; for (let i = 0; i < 4 && ok; i++) { const a = f.P[i], b = f.P[(i + 1) % 4], c = (b[0] - a[0]) * (N - a[2]) - (b[2] - a[2]) * (E - a[0]); if (Math.abs(c) < 1e-6) continue; if (!s) s = Math.sign(c); else if (Math.sign(c) !== s) ok = false; } if (ok) best = h; } return best; }
  const player = () => (typeof p !== 'undefined' ? p : null), mine = (x, z) => { if (dead || !T) return false; const g = T.head.grid, e = z - Z0, n = x - X0; return e > g[0] - 5 && e < g[0] + g[3] * g[2] + 5 && n > g[1] - 5 && n < g[1] + g[4] * g[2] + 5; }, byMe = (x, z) => { const q = player(); return q && Math.abs(q.x - x) < 2.5 && Math.abs(q.z - z) < 2.5 ? q.y - yOff : null; };
  // the ground underfoot: in the siege also the Roman bank of earth
  function footAt(E, N) { const g = groundAt(E, N), r = T.head.ramp; if (g === null || !r || !((r.state || 2) & state)) return g; const e = E - r.o[0], n = N - r.o[1], s = Math.abs(e * r.s[0] + n * r.s[1]), t = e * r.n[0] + n * r.n[1], L = r.t.length; if (t < r.t[0] || t > r.t[L - 1]) return g; let i = 0; while (i < L - 2 && t > r.t[i + 1]) i++; return Math.max(g, r.y[i] + (r.y[i + 1] - r.y[i]) * (t - r.t[i]) / (r.t[i + 1] - r.t[i]) - Math.max(0, s - (r.w || [4.2, 1.3])[t <= 0 ? 0 : 1]) * r.k); }
  function hit(x, z, m) { const E = z - Z0, N = x - X0, g = footAt(E, N); if (g === null) return false; const me = byMe(x, z), y = me ?? g; if (me !== null && g > y + .75) return true;
    for (const b of hash.get(Math.floor(E / HC) * 4096 + Math.floor(N / HC)) || []) { if (y > b.top - .45) continue; const dx = E - b.x, dy = N - b.y; if (Math.abs(dx * b.c + dy * b.s) < b.w + m && Math.abs(-dx * b.s + dy * b.c) < b.d + m) return true; } return false; }
  // underfoot: the slopes and lanes as they are drawn, the floors of the houses, and what stands about and is low enough to step on
  function underfoot(P, F) { const G0 = window.__ground; if (!G0) return; const Q = new Float32Array(P.length); for (let i = 0; i < P.length; i += 3) { Q[i] = -P[i + 2]; Q[i + 1] = P[i + 1] + yOff; Q[i + 2] = P[i]; } G0.skin(TOWN.id + ' land', { x: X0, z: Z0, own: true }).add(Q, F); // game axes: north, up, east
    G0.add({ id: TOWN.id + ' floors', covers: mine, at: (x, z, top) => { const E = z - Z0, N = x - X0, lim = top - yOff; let y = floorAt(E, N, lim - .6); for (const b of hash.get(Math.floor(E / HC) * 4096 + Math.floor(N / HC)) || []) { if (b.top > lim || y !== null && b.top <= y) continue; const dx = E - b.x, dy = N - b.y; if (Math.abs(dx * b.c + dy * b.s) < b.w && Math.abs(-dx * b.s + dy * b.c) < b.d) y = b.top; } return y === null ? null : y + yOff; } }); // also the top of a wall no higher than a step
    const S = G0.skin(TOWN.id + ' things', { x: X0, z: Z0 }), A = T.inst, by = T.head.models.map(([name]) => { if (/^(boat|sailboat|awning|laundry|beam|slabbeam|truss|corbel|lintel|ladder|arch|loom)/.test(name)) return null; const g = kinds.find((k) => k.name === name).g; return { P: G0.up(g.attributes.position.array, g.index.array) }; });
    for (let i = 0; i < A.length; i += 17) { const s = by[A[i]]; if (!s || A[i + 9] && !(A[i + 9] & state)) continue; const a = A[i + 4] / 1e3, q = A[i + 5] / 1e3, c = Math.cos(a) * q, d = Math.sin(a) * q; S.put(s, [d, 0, c, 0, 0, q, 0, 0, -c, 0, d, 0, -A[i + 3] / 1e3, A[i + 2] / 1e3 + yOff, A[i + 1] / 1e3, 1]); } }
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
    const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, side: kind === 'model' ? THREE.DoubleSide : THREE.FrontSide }), C = THREE.ShaderChunk, own = { uNear: { value: kind === 'mortar' ? 1 : 0 } }; if (kind === 'ground') m.defines = { ...m.defines, G_GROUND: 1 }; if (kind === 'model') m.defines = { ...m.defines, G_MODEL: 1 }; if (kind === 'soil') m.defines = { ...m.defines, G_SOIL: 1 };
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U, own); const rep = replacer(sh, TOWN.id + ' material');
      rep('vertexShader', '#include <common>', `#include <common>
  attribute float aL, aW0; attribute vec4 aT, aS, aG; attribute vec2 aUV;
  uniform float uFade;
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
  #endif
  #ifdef G_SOIL
  transformed.y -= 0.16 * smoothstep(0.65, 1.0, length((modelViewMatrix * vec4(position, 1.0)).xyz) / uFade) / length(modelMatrix[1].xyz);
  #endif`);
      rep('fragmentShader', '#include <common>', '#include <common>' + HEAD);
      rep('fragmentShader', '#include <map_fragment>', `
  float LY = floor(vLay + 0.5), pat = 1.0; gSuns = vSuns; gW0 = vW0; gW1 = vLean.w; vec3 tint = vTint.rgb; avSky = vTint.a;
  if (LY > 9.5) { vec2 q = vTx * 1.5, s = LY < 10.5 ? vec2(0.42, 0.24) : LY < 11.5 ? vec2(0.74, 0.38) : vec2(0.6, 0.36); float ry = q.y / s.y, row = floor(ry), rx = q.x / s.x + gh(vec2(row, 3.0)) * 7.0, col = floor(rx), wob = 0.18 * (gh(vec2(col, row)) - 0.5); vec2 f = vec2(fract(rx), fract(ry)), e = min(f, 1.0 - f) * s; float fw = max(fwidth(q.x), fwidth(q.y)), j = smoothstep(0.004, LY < 11.5 && LY > 10.5 ? 0.012 : 0.03, min(e.x, e.y) + wob * 0.03), t = 0.82 + 0.36 * gh(vec2(col, row) + 0.5);
    pat = mix(mix(0.38, 1.0, j) * t, 0.88, smoothstep(0.04, 0.2, fw)); pat = mix(pat, 0.5, uNear); LY = LY > 10.5 && LY < 11.5 ? 1.0 : 2.0; }
  vec4 avD = texture(uMapD, vec3(vTx, LY)); avMap = texture(uMapN, vec3(vTx, LY)).xyz; float avBig = texture(uMapD, vec3(vWp.xz * 0.021 + vWp.y * 0.017, 3.0)).g;
  #ifdef G_GROUND
  { vec2 g = vec2((vWp.x - uGR.x) / uGR.z, (-vWp.z - uGR.y) / uGR.w); vec4 A = texture2D(uGA, g), B = texture2D(uGB, g); gSuns = A * A; avSky = B.r * B.r; gW0 = B.g; gW1 = B.b; float m1 = texture(uMapD, vec3(vWp.xz * 0.09, 2.0)).g; tint = mix(vec3(${TOWN.soil[0]}), vec3(${TOWN.soil[1]}), smoothstep(0.4, 0.62, m1)); }
  #endif
  diffuseColor.rgb *= min(tint * pat * pow(avD.rgb, vec3(2.2)) * 2.2 * (0.72 + 1.12 * pow(avBig, 1.5)), vec3(0.88)); avSoft = mix(0.55, 1.0, smoothstep(0.1, 0.5, avD.g));
  { float lift = clamp(pow((avSky + dot(gSuns, vec4(0.2)) + 0.003) / 0.35, -0.45), 1.0, 6.0); avIn = exp(-avSky * 10.0); avSky = avSky * lift + 0.2 * exp(-avSky * 25.0); gSuns *= lift; } // the eye gets used to a dark room
  bool avCloth = LY == 5.0;`);
      rep('fragmentShader', '#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * clamp(avMap.z, 0.3, 1.0) * (LY == 0.0 ? 0.8 : 1.0);');
      rep('fragmentShader', '#include <normal_fragment_maps>', `avN0 = normal; {
    vec3 P = -vViewPosition, d1 = dFdx(P), d2 = dFdy(P); vec2 u1 = dFdx(vTx), u2 = dFdy(vTx); vec3 q1 = cross(d2, normal), q2 = cross(normal, d1), Tg = q1 * u1.x + q2 * u2.x, Bt = q1 * u1.y + q2 * u2.y;
    float iv = inversesqrt(max(max(dot(Tg, Tg), dot(Bt, Bt)), 1e-20)); vec2 t = avMap.xy * 2.0 - 1.0; normal = normalize(Tg * iv * t.x * 1.25 + Bt * iv * t.y * 1.25 + normal); }
  float avSunIn = smoothstep(gW0 - 0.03, gW0 + 0.03, uDayT) * (1.0 - smoothstep(gW1 - 0.03, gW1 + 0.03, uDayT));`);
      tracedLight(C, rep, TOWN.id + ' material', `vec3 sky = hemisphereLights[0].skyColor; sky = mix(sky, vec3(1.08, 1.0, 0.86) * dot(sky, vec3(0.3, 0.5, 0.2)), avIn * 0.8); // indoors the light has come off walls and floor
      irradiance = (sky * mix(vec3(1.6), lvU[3].yzw, on) * avSky + lvU[2].rgb * vec3(1.0, 0.86, 0.68) * 1.15 * dot(gSuns, lvU[1]) * on) * k;`, ' * smoothstep(-0.75, -0.2, gW1 - gW0)');
      rep('fragmentShader', '#include <opaque_fragment>', 'outgoingLight = mix(vec3(0.0), min(outgoingLight, vec3(4.0)), vec3(greaterThanEqual(outgoingLight, vec3(0.0)))); if (any(isnan(outgoingLight))) outgoingLight = vec3(0.05);\n#include <opaque_fragment>'); // a sliver of a triangle must not flash
    };
    m.customProgramCacheKey = () => G.src + (kind === 'model' || kind === 'ground' || kind === 'soil' ? kind : ''); return m;
  }
  function mesh(r, mat) {
    const g = tracedGeometry(THREE, r.a, r.b, r.c, r.I);
    const P = r.a; let m2 = 0; for (let i = 0; i < P.length; i += 6) m2 = Math.max(m2, P[i] ** 2 + P[i + 1] ** 2 + P[i + 2] ** 2); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Math.sqrt(m2));
    const m = new THREE.Mesh(g, mat); m.position.fromArray(r.org); m.scale.setScalar(1 / r.sc); m.matrixAutoUpdate = false; m.updateMatrix(); m.receiveShadow = true; m.visible = false; m.userData.tri = r.I.length / 3; root.add(m); m.updateMatrixWorld(true); return m;
  }
  // ---- pieces come and go with the player
  let cells = []; const LIVE = { soil: 0, fine: 0, flat: 0, wall: 0, inner: 0, far: 0 };
  const away = (c, x, z) => Math.hypot(Math.max(c.lo[0] - x, 0, x - c.hi[0]), Math.max(c.lo[2] - z, 0, z - c.hi[2]));
  let queue = 0; function want(c, what) { if (c.m[what] || c.busy[what] || queue > 11) return; queue++; const s = state; c.busy[what] = unpack('build', { size: c.size, key: c.key, what, state, many: phone ? 1.1 : 2 }).then((r) => { queue--; c.busy[what] = null; if (s !== state) return; if (!r.I.length) { c.m[what] = 0; c.none[what] = true; return; } const m = c.m[what] = mesh(r, what === 'wall' || what === 'inner' || what === 'far' ? M.wall : what === 'soil' ? M.soil : M.stone); m.name = TOWN.id + ' ' + what; m.castShadow = what === 'wall'; LIVE[what]++; tick = 0; if (what === 'wall') eng().renderer.shadowMap.needsUpdate = true; }).catch((e) => { queue--; console.warn(TOWN.id, e); setTimeout(() => { c.busy[what] = null; }, 4000); }); }
  function drop(c, what) { const m = c.m[what]; if (!m) return; root.remove(m); m.geometry.dispose(); c.m[what] = null; LIVE[what]--; }
  const has = (c, w) => c.m[w] || c.none[w], show = (c, w, v) => { if (c.m[w]) c.m[w].visible = v; };
  function stream(x, z) {
    const d = window.__detail ?? (phone ? .6 : 1), Rf = phone ? 3 + 9 * d : 12 + 10 * d, Rq = phone ? 14 + 30 * d : 45 + 25 * d, Rw = phone ? 30 + 60 * d : 60 + 50 * d, Ri = phone ? 12 + 16 * d : 34, Rs = phone ? 5 + 9 * d : 26, A = phone ? 8 : 14; U.uFade.value = Rs; let miss = 0; const need = (c, w, now) => { if (has(c, w)) return; if (now) miss++; want(c, w); }; // A = made ready so many metres before it is shown
    for (const c of cells) c.d = away(c, x, z); cells.sort((a, b) => a.d - b.d);
    for (const c of cells) { const q = c.d;
      if (c.size === 48) { const w = q < Rw + (c.on ? 8 : 0); if (q < Rw + A) need(c, 'wall', w); if (!w && q < 700) need(c, 'far', 1); c.on = w; const s = has(c, 'wall') && (w || !has(c, 'far')); show(c, 'wall', !!s); show(c, 'far', !s); if (q > Rw + 45) drop(c, 'wall'); }
      else if (c.size === 24) { const w = q < Ri + (c.on ? 4 : 0); c.on = w; if (q < Ri + A) need(c, 'inner', w); show(c, 'inner', w); if (q > Ri + 28) drop(c, 'inner'); }
      else { const a = q < Rf + (c.f ? 2 : 0), b = q < Rq + (c.on ? 4 : 0); c.f = a; c.on = b; if (q < Rf + A) need(c, 'fine', a); if (q < Rq + A) need(c, 'flat', b); if (q < Rs + A) need(c, 'soil', q < Rs); show(c, 'soil', q < Rs); if (q > Rs + 20) drop(c, 'soil'); const f = a && has(c, 'fine'); show(c, 'fine', !!f); show(c, 'flat', b && !f); if (q > Rf + 20) drop(c, 'fine'); if (q > Rq + 25) drop(c, 'flat'); } }
    G.missing = miss;
    // a wall with its stones in front of it turns into mortar
    for (const c of cells) if (c.size === 48 && c.m.wall) c.m.wall.material = c.d < Rq * .35 && c.kids.every((k) => k.d > Rq || has(k, 'flat') || has(k, 'fine')) && c.kids.every((k) => k.d < Rq + 2) ? M.mortar : M.wall;
  }

  // ---- things that stand about: one draw for each kind, refilled as the player moves
  const kinds = [];
  function things() { const V = T.mverts, F = T.mfaces; let v = 0, f = 0, w = 0; T.head.models.forEach(([name, nv, nf, s, rad, nl], k) => { const g = new THREE.BufferGeometry(), P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), UV = new Float32Array(nv * 2), L = new Uint8Array(nv * 4), C = new Uint8Array(nv * 4), I = new Uint16Array(nf);
      for (let i = 0; i < nv; i++) { const o = (v + i) * 13; for (let q = 0; q < 3; q++) { P[i * 3 + q] = V[o + q] * s; N[i * 4 + q] = V[o + 3 + q]; C[i * 4 + q] = V[o + 9 + q]; } UV[i * 2] = V[o + 6] / 1500; UV[i * 2 + 1] = V[o + 7] / 1500; L[i * 4] = V[o + 8]; C[i * 4 + 3] = V[o + 12]; } for (let i = 0; i < nf; i++) I[i] = F[f + i]; const J = nl && T.mfar ? new Uint16Array(T.mfar.subarray(w, w + nl)) : null; v += nv; f += nf; w += nl || 0;
      g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('aUV', new THREE.BufferAttribute(UV, 2)); g.setAttribute('aL', new THREE.BufferAttribute(L, 4)); g.setAttribute('aT', new THREE.BufferAttribute(C, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); const list = []; if (J) { const h = new THREE.BufferGeometry(); for (const a in g.attributes) h.setAttribute(a, g.attributes[a]); h.setIndex(new THREE.BufferAttribute(J, 1)); kinds.push({ name, g, rad, list, m: null, cap: 0, far: 0 }, { name, g: h, rad, list, m: null, cap: 0, far: 1 }); } else kinds.push({ name, g, rad, list, m: null, cap: 0 }); }); const by = T.head.models.map((q) => kinds.find((k) => k.name === q[0]).list);
    const A = T.inst; for (let i = 0; i < A.length; i += 17) by[A[i]].push(i); }
  // the boats that float are given to the game's sailing (shared/sail.js), which draws them from then on; those on dry land stay as they are
  function moor(list) { const A = T.inst, kind = T.head.models.map((q) => q[0]); return list.filter(([x, z, turn], n) => { let best = -1, m = 2; for (let i = 0; i < A.length; i += 17) if (/boat$/.test(kind[A[i]])) { const d = Math.hypot(X0 - A[i + 3] / 1e3 - x, Z0 + A[i + 1] / 1e3 - z); if (d < m) { m = d; best = i; } }
    if (best < 0 || !window.__boat.afloat(x, z, turn)) return true; window.__sail.moor(`${TOWN.id}-${n + 1}`, x, z, Math.PI / 2 - turn, 'boat', 8.4, 1, kind[A[best]] === 'sailboat' ? 1 : 0); A[best + 9] = 1 << 20; return false; }); } // a state that never comes: the town leaves it out
  const PASS = /^(door|doorshut|gateleaf|beam|slabbeam|beamend|truss|corbel|lintel|arch|synDoor|awning|awning2|laundry|mat|rug|fruit|ballista|arrow|arrowflat|bolt|boltflat|hearth|tilerow)$/; let shapes = null; // what hangs overhead, lies flat or opens
  function solids() { const W = window.__way; if (!W) return; const A = T.inst, L = []; shapes ||= T.head.models.map(([name]) => { if (PASS.test(name)) return null; const k = kinds.find((q) => q.name === name), P = k.g.attributes.position.array; return W.shapeOf(P, k.g.index.array); });
    for (let i = 0; i < A.length; i += 17) { const s = shapes[A[i]]; if (!s || A[i + 9] && !(A[i + 9] & state)) continue; const a = A[i + 4] / 1e3, q = A[i + 5] / 1e3, c = Math.cos(a) * q, n = Math.sin(a) * q; L.push({ shape: s, x: X0 - A[i + 3] / 1e3, y: A[i + 2] / 1e3 + yOff, z: Z0 + A[i + 1] / 1e3, m: [n, -c, c, n] }); }
    for (const [t, E, N, y, s] of T.head.plants) if ((window.__trunk || [])[t] && s > 0.3) L.push({ shape: W.disc(__trunk[t]), x: X0 + N, y: (y ?? groundAt(E, N)) + yOff, z: Z0 + E, m: [s, 0, 0, s] }); W.things('goods ' + TOWN.id, L); }
  function place(x, z) { const A = T.inst, d = window.__detail ?? (phone ? .6 : 1), RN = phone ? 7 + 7 * d : 12 + 14 * d;
    for (const k of kinds) { const small = /^(beamend|sack|qalal|bench|tools|fruit|rug|arrow|arrowflat|bolt|boltflat|hearth)$/.test(k.name), inside = /^(beam|slabbeam|truss|corbel|mat|jar|jar2|bowl|basket|ladder|mill|stand|lampstand|lintel|fruit|loom)$/.test(k.name), big = k.rad > 1.5 && !inside || /^col|^ram|^arch|^syn|^awning|^laundry|^beamend/.test(k.name), R = small ? (phone ? 14 + 26 * d : 70) : inside ? (phone ? 14 + 14 * d : 34) : big ? (phone ? 60 : 130) : (phone ? 25 + 25 * d : 80), hit = []; for (const i of k.list) { if (A[i + 9] && !(A[i + 9] & state)) continue; const dx = A[i + 1] / 1e3 - x, dz = A[i + 3] / 1e3 - z, q = dx * dx + dz * dz; if (q < R * R && (k.far === undefined || q >= RN * RN === !!k.far)) hit.push(i); }
      if (hit.length > k.cap) { if (k.m) { root.remove(k.m); k.m.dispose(); } k.cap = Math.ceil(hit.length * 1.4) + 8; const m = k.m = new THREE.InstancedMesh(k.g, M.model, k.cap); for (const [n, s] of [['iS', 4], ['iT', 4], ['iW', 2]]) k.g.setAttribute(n, new THREE.InstancedBufferAttribute(new Uint8Array(k.cap * 4), 4, true)); m.frustumCulled = false; m.castShadow = !inside && k.name !== 'fruit'; m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = TOWN.id + ' ' + k.name; root.add(m); m.updateMatrixWorld(true); }
      if (!k.m) continue; k.m.count = hit.length; k.m.visible = hit.length > 0; const S = k.g.attributes.iS, Q = k.g.attributes.iT, W = k.g.attributes.iW, E = k.m.instanceMatrix.array; if (!hit.length) continue;
      hit.forEach((i, n) => { const a = A[i + 4] / 1e3, s = A[i + 5] / 1e3, c = Math.cos(a) * s, si = Math.sin(a) * s, o = n * 16; E[o] = c; E[o + 1] = 0; E[o + 2] = -si; E[o + 4] = 0; E[o + 5] = s; E[o + 6] = 0; E[o + 8] = si; E[o + 9] = 0; E[o + 10] = c; E[o + 12] = A[i + 1] / 1e3; E[o + 13] = A[i + 2] / 1e3; E[o + 14] = A[i + 3] / 1e3; E[o + 3] = E[o + 7] = E[o + 11] = 0; E[o + 15] = 1; for (let q = 0; q < 4; q++) S.array[n * 4 + q] = A[i + 11 + q] * 4.04; for (let q = 0; q < 3; q++) Q.array[n * 4 + q] = Math.min(255, A[i + 6 + q] * 1.275); Q.array[n * 4 + 3] = A[i + 10] * 4.04; W.array[n * 4] = A[i + 15] * 6.7; W.array[n * 4 + 1] = A[i + 16] * 6.7; });
      S.needsUpdate = Q.needsUpdate = W.needsUpdate = k.m.instanceMatrix.needsUpdate = true; } }

  async function textures() { const Q = await window.__avenue.surfaces(); U.uMapD.value = Q.uMapD.value; U.uMapN.value = Q.uMapN.value; } // the pictures of the stepped street, shared
  // the soil of the town is ours, the open slopes wear the look of the game's own land, so that no seam shows
  function ground() { const [gx, gn, gs, ni, nj] = T.head.grid, V = T.gverts, F = T.gfaces, n = V.length / 3, P = new Float32Array(n * 3), K = T.kind, land = new Uint8Array(n); for (let i = 0; i < n; i++) { const a = V[i * 3], b = V[i * 3 + 1]; P[i * 3] = gx + (a + .5) * gs; P[i * 3 + 1] = T.head.zero + V[i * 3 + 2] / 50; P[i * 3 + 2] = -(gn + (b + .5) * gs); land[i] = K[b * ni + a] ? 0 : 1; } const H = T.height, laid = (v) => H[V[v * 3 + 1] * ni + V[v * 3]] - V[v * 3 + 2] > 1, open = F.filter((_, i) => { const t = i - i % 3; return !(laid(F[t]) && laid(F[t + 1]) && laid(F[t + 2])); }); T.under = () => underfoot(P, open); /* under a pavement the earth is sunk: there the walking grid, which is the pavement, answers alone */
    const all = new THREE.BufferGeometry(); all.setAttribute('position', new THREE.BufferAttribute(P, 3)); all.setIndex(new THREE.BufferAttribute(F, 1)); all.computeVertexNormals(); const N = all.attributes.normal.array;
    let look = null; window.__regions.group.traverse((o) => { if (!o.isMesh || !o.geometry.attributes.aW || o.geometry.attributes.color.array.constructor !== Float32Array) return; o.geometry.boundingBox || o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (!look || X0 >= b.min.x && X0 <= b.max.x && Z0 >= b.min.z && Z0 <= b.max.z) look = o; });
    for (const side of [0, 1]) { const I = [], id = new Int32Array(n).fill(-1), list = []; for (let i = 0; i < F.length; i += 3) { const a = F[i], b = F[i + 1], c = F[i + 2], l = land[a] && land[b] && land[c] ? 1 : 0; if (l !== side) continue; for (const v of [a, b, c]) { if (id[v] < 0) { id[v] = list.length; list.push(v); } I.push(id[v]); } }
      const g = new THREE.BufferGeometry(), p = new Float32Array(list.length * 3), q = new Float32Array(list.length * 3), wild = side && look; if (wild) { const C = new Uint8Array(list.length * 4), W = new Uint8Array(list.length * 4), lc = look.geometry.attributes.color, avg = [0, 1, 2].map((k) => { let t = 0; for (let i = 0; i < lc.count; i++) t += lc.array[i * lc.itemSize + k]; return t / lc.count * 255; });
        list.forEach((v, i) => { const E = P[v * 3], Nn = -P[v * 3 + 2]; p[i * 3] = Nn; p[i * 3 + 1] = P[v * 3 + 1]; p[i * 3 + 2] = E; { const a = V[v * 3], b = V[v * 3 + 1], at = (u, w) => T.height[clamp(w, 0, nj - 1) * ni + clamp(u, 0, ni - 1)] / 50, sx = (at(a + 4, b) - at(a - 4, b)) / (8 * gs), sn = (at(a, b + 4) - at(a, b - 4)) / (8 * gs), L = Math.hypot(sx, 1, sn); q[i * 3] = -sn / L; q[i * 3 + 1] = 1 / L; q[i * 3 + 2] = -sx / L; } C[i * 4] = avg[0]; C[i * 4 + 1] = avg[1]; C[i * 4 + 2] = avg[2]; C[i * 4 + 3] = 255; const s = V[v * 3 + 1] * ni + V[v * 3]; W[i * 4] = 255; W[i * 4 + 1] = Math.min(255, T.lb[s * 4] ** 2 / 255 * 1.15); W[i * 4 + 3] = 255; });
        g.setAttribute('color', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('aW', new THREE.BufferAttribute(W, 4, true)); }
      else list.forEach((v, i) => { for (let k = 0; k < 3; k++) { p[i * 3 + k] = P[v * 3 + k]; q[i * 3 + k] = N[v * 3 + k]; } });
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); g.setIndex(I); const m = new THREE.Mesh(g, wild ? look.material : M.ground); m.receiveShadow = true; m.castShadow = !phone; m.name = wild ? TOWN.id + ' slopes' : TOWN.id + ' ground'; m.matrixAutoUpdate = false; if (wild) { m.position.set(X0, yOff, Z0); m.updateMatrix(); m.matrixWorld.copy(m.matrix); m.matrixWorldAutoUpdate = false; G.slopes = m; window.__scene.add(m); } else { root.add(m); m.updateMatrixWorld(true); } }
    all.dispose(); const tx = (a) => { const t = new THREE.DataTexture(a, ni, nj); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }; U.uGA.value = tx(T.la); U.uGB.value = tx(T.lb); U.uGR.value = new THREE.Vector4(gx, gn, ni * gs, nj * gs); }
  let clock = 0; const rest = () => new Promise((r) => setTimeout(() => { clock = performance.now(); r(); }, 0));
  function shape() { const L = window.__landPatches ||= []; for (let i = L.length - 1; i >= 0; i--) if (L[i].id === TOWN.id) L.splice(i, 1);
    const P = window.__landPatches ||= [], g = T.head.grid, w = T.head.wide, W2 = (w[3] - 1) * w[2] / 2, H2 = (w[4] - 1) * w[2] / 2, w2 = g[3] * g[2] / 2 - .5, h2 = g[4] * g[2] / 2 - .5;
    P.push({ id: TOWN.id, x: X0 + w[1] + H2, z: Z0 + w[0] + W2, hw: H2, hd: W2, rot: 0, fade: 60, h: (gx, gz) => wideAt(gz - Z0, gx - X0) }, { id: TOWN.id, x: X0 + g[1] + h2, z: Z0 + g[0] + w2, hw: h2, hd: w2, rot: 0, fade: 0, mesh: true, bare: (gx, gz) => { if (!mine(gx, gz)) return 99; if (footAt(gz - Z0, gx - X0) > groundAt(gz - Z0, gx - X0) + .2) return -1; const g = T.head.grid, [a, b] = cell(gz - Z0, gx - X0), i = Math.round(a), j = Math.round(b); if (i < 1 || j < 1 || i > g[3] - 2 || j > g[4] - 2) return 99; const K = T.kind, k = j * g[3] + i; return (K[k] || K[k + 1] || K[k - 1] || K[k + g[3]] || K[k - g[3]]) || (() => { let lo = 1e9, hi = -1e9; for (const q of [-3, 0, 3]) for (const r of [-3, 0, 3]) { const h = T.height[k + q * g[3] + r]; lo = Math.min(lo, h); hi = Math.max(hi, h); } return hi - lo > 90; })() ? -1 : 99; }, h: (gx, gz) => groundAt(gz - Z0, gx - X0) }); window.__regions.repatch && window.__regions.repatch(); }
  let data = null; const early = () => data ||= unpack('open', { url: dataAt() }).catch((e) => { data = null; throw e; });
  async function start() { const tm = G.stats.start = {}; clock = performance.now(); const mark = (k) => { const n = performance.now(); tm[k] = Math.round(n - clock); clock = n; };
    THREE = window.THREE; yOff = window.__regions.yOff; let pictures = false; const tex = textures(); tex.catch(() => 0).then(() => { pictures = true; }); T = await early(); mark('data');
    const under = () => { let ok = false; window.__regions.group.traverse((o) => { if (ok || !o.isMesh || !o.geometry.attributes.aW || o.geometry.attributes.color.array.constructor !== Float32Array) return; o.geometry.boundingBox || o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; ok = X0 >= b.min.x && X0 <= b.max.x && Z0 >= b.min.z && Z0 <= b.max.z; }); return ok; };
    for (let i = 0; i < 200 && !under(); i++) await new Promise((q) => setTimeout(q, 50)); mark('land there'); // the slopes take their colour from the land's own tile
    root = new THREE.Group(); root.name = TOWN.id; root.position.set(X0, yOff, Z0); root.rotation.y = -Math.PI / 2; root.updateMatrixWorld(true); root.matrixAutoUpdate = false; window.__scene.add(root);
    M = { stone: material('stone'), wall: material('wall'), mortar: material('mortar'), model: material('model'), ground: material('ground'), soil: material('soil') }; mark('materials'); root.visible = false; ground(); mark('ground'); shape(); mark('land'); await rest(); things(); mark('things'); await rest(); index(); mark('index'); hooks(); T.under(); await rest();
    for (const s of [12, 24, 48]) for (const [key, lo, hi] of T.cells[s]) cells.push({ size: s, key, lo, hi, m: {}, busy: {}, none: {} }); for (const c of cells) if (c.size === 48) c.kids = cells.filter((k) => k.size === 12 && k.hi[0] > c.lo[0] && k.lo[0] < c.hi[0] && k.hi[2] > c.lo[2] && k.lo[2] < c.hi[2]);
    for (const [E, N, y, w, d, a] of T.head.water.map((q) => [q[0], q[1], ...q.slice(2)])) { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); g.rotateY(a); const n = g.attributes.position.count; g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(.3), 3)); const m = new THREE.Mesh(g, window.__matLib.get(7)); m.position.set(E, y, -N); m.name = TOWN.id + ' water'; root.add(m); m.updateMatrixWorld(true); }
    mark('cells'); { const pl = player(), at = pl && Math.hypot(pl.x - SITE[0], pl.z - SITE[1]) < 3 ? [ARRIVE[0], -ARRIVE[1]] : pl ? [pl.z - Z0, X0 - pl.x] : null; do { if (at && Math.hypot(...at) < 900) stream(...at); await new Promise((q) => setTimeout(q, 60)); } while (!pictures); await tex; } mark('textures'); const seeds = [['stone'], ['soil'], ['model', 1]].map(([k, many]) => { const g = new THREE.BufferGeometry(), m = many ? new THREE.InstancedMesh(g, M[k], 1) : new THREE.Mesh(g, M[k]); m.receiveShadow = true; m.visible = false; root.add(m); return m; });
    if (!window.__arriving && eng().warm) await Promise.race([eng().warm(() => {}), new Promise((r) => setTimeout(r, 15000))]); { const off = () => window.__arriving ? setTimeout(off, 500) : seeds.forEach((m) => root.remove(m)); off(); } clock = performance.now(); // the shaders are made while the town is still out of sight; on an arrival the curtain does it
    const kit = { comps: [], doors: [], wells: [] }, spot = (v) => Array.isArray(v[0]) ? v.map(spot) : v.length > 2 ? [X0 + v[1], Z0 + v[0], v[2] + yOff] : [X0 + v[1], Z0 + v[0]]; for (const [k, v] of Object.entries(T.head.kit)) kit[k] = TOWN.kit && TOWN.kit[k] ? TOWN.kit[k](v, X0, Z0, yOff) : spot(v); kit.folk = { x: X0 + TOWN.folk[1], z: Z0 + TOWN.folk[0], r: TOWN.folk[2], n: TOWN.folk[3] }; kit.arrive = [X0 + ARRIVE[1], Z0 + ARRIVE[0]]; kit.north ||= [X0 + ARRIVE[1] + 6, Z0 + ARRIVE[0]]; if (kit.boats && window.__sail) kit.boats = moor(kit.boats); G.kit = kit; G.folk = folk; (window.__villageKit ||= {})[TOWN.id] = kit; G.T = T; G.ready = true; G.root = root; G.toGame = (E, N) => [X0 + N, Z0 + E]; G.cells = cells; G.kinds = kinds; G.live = LIVE; G.height = groundAt; G.U = U; G.M = M; trees(); solids();
    T.gverts = T.gfaces = T.mverts = T.mfaces = T.mfar = null; mark('rest'); G.stats.worker = !G.noWorker;
  }
  function trees() { const Tr = window.__trees; if (!Tr || !Tr.vegMats) return; const by = new Map(), R = rng(66); woods.length = 0; for (const [t, E, N, y, s] of T.head.plants) { const k = t * 3 + (R() * 3 | 0); const g = y ?? (r => r === null ? null : r - yOff)(window.__root(X0 + N, Z0 + E)); if (g === null) continue; by.has(k) || by.set(k, []); by.get(k).push([E, g - .06, -N, s, R() * 6.28]); } // a pot or a bed on a floor names its height; a tree on the land asks for the ground
    const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0); for (const [k, list] of by) { const ms = list.map((p) => ({ x: p[0], z: p[2], m: new THREE.Matrix4().compose(new THREE.Vector3(p[0], p[1], p[2]), q.setFromAxisAngle(up, p[4]), new THREE.Vector3(p[3], p[3], p[3])) }));
      [phone ? Tr.vegLow : Tr.vegGeo, Tr.vegLow, Tr.vegFar].forEach((S, lod) => { const geo = S[k / 3 | 0]?.[k % 3]; if (!geo || phone && !lod) return; const im = Tr.white(new THREE.InstancedMesh(geo, Tr.vegMats, list.length)); im.castShadow = lod < 2; im.receiveShadow = true; im.frustumCulled = false; im.count = 0; im.name = TOWN.id + ' trees'; root.add(im); im.updateMatrixWorld(true); woods.push({ im, ms, lod }); }); } }
  const woods = []; function wood(x, z) { const d = window.__detail ?? (phone ? .6 : 1), near = phone ? 0 : 30 + 40 * d, mid = phone ? 30 + 60 * d : 220, band = [[0, near], [near, mid], [mid, 1e9]]; for (const w of woods) { let n = 0; for (const t of w.ms) { const q = Math.hypot(t.x - x, t.z - z); if (q >= band[w.lod][0] && q < band[w.lod][1]) w.im.setMatrixAt(n++, t.m); } w.im.count = n; w.im.visible = n > 0; w.im.instanceMatrix.needsUpdate = true; } }

  // the townspeople: a few who go up and down the streets round the player; the game's own crowd (throng.js) gathers more of their kind
  const folk = []; let folkT = 0, seen = null, stood = null;
  function people(x, z) { const now = performance.now(); if (now - folkT < 700 || typeof addWalker !== 'function' || typeof crowd === 'undefined') return; folkT = now; const gone = (n) => { const i = crowd.indexOf(n); if (i >= 0) crowd.splice(i, 1); };
    const siege = TOWN.empty & state, night = typeof solar !== 'undefined' && solar && solar.alt < -6, out = siege || night, A = window.__avenue, near = Math.hypot(x, z) < 900, st = !!(near && !siege); // the ones who stand: drawn by avenue.js
    if (A && A.guests && st !== stood) { stood = st; A.guests(TOWN.id, st ? T.head.people.map(([E, N, y, a, k, job]) => ({ x: X0 + N, y: y + yOff, z: Z0 + E, yaw: a, a: k, job: job || undefined })) : null); }
    for (let i = folk.length - 1; i >= 0; i--) { const n = folk[i]; if (out || Math.hypot(n.x - X0 + z, n.z - Z0 - x) > 130) { gone(n); folk.splice(i, 1); } } const jump = !seen || Math.hypot(x - seen[0], z - seen[1]) > 40, full = phone ? 12 : 22; seen = [x, z]; if (out || folk.length >= full) return;
    const spots = []; for (const r of [...T.head.roads, T.head.out || []]) r.forEach((q, i) => { const d = Math.hypot(q[0] - x, -q[1] - z); if (d > (jump ? 6 : 30) && d < 85 && i > 1 && i < r.length - 2) spots.push([r, i]); }); if (!spots.length) return;
    for (let k = jump ? full : 2; k > 0; k--) { const [r, i] = spots[Math.random() * spots.length | 0], w = (q) => [X0 + q[1], Z0 + q[0]], a = Math.max(0, i - 2 - (Math.random() * 6 | 0)), b = Math.min(r.length - 1, i + 2 + (Math.random() * 6 | 0)), P = r.slice(i, b + 1).concat(r.slice(a, b).reverse(), r.slice(a, i)).map(w), n = addWalker(...w(r[i]), Math.random() < .2 ? 'merchant' : 'local', Math.random() < .5 ? P : P.reverse()); if (n) { n.people = 'judean'; n.villager = 1; n.pace = .7 + .4 * Math.random(); folk.push(n); } } }

  // who comes by the map or by the link stands where the town is seen best
  const ARRIVE = TOWN.arrive, SITE = [6 + (TOWN.row[0] - 31.7781) * 111000, 25 + (TOWN.row[1] - 35.2354) * 94370]; let px = 1e9, pz = 1e9;
  function arrive(pl) { const jump = Math.hypot(pl.x - px, pl.z - pz) > 25, near = (x, z) => Math.hypot(pl.x - x, pl.z - z) < 3, x = X0 + ARRIVE[1], z = Z0 + ARRIVE[0]; if (jump && (near(...SITE) || near(x, z)) && player() === pl) { pl.x = x; pl.z = z; pl.y = window.__regions.heightAt(x, z); if (typeof yaw === 'number') yaw = pl.heading = ARRIVE[2]; } px = pl.x; pz = pl.z; }

  (window.__areaBusy ||= []).push((x, z) => { const r = Math.hypot(x - X0, z - Z0); if (dead || G.failed || r > 900) return; if (!G.ready) return TOWN.id; if (r > 700) return; return (G.missing === undefined || G.missing > 0) && TOWN.id + ' stones'; });
  let tick = 0, fails = 0, begun = false, lx = 1e9, lz = 1e9;
  (window.__frameFX || (window.__frameFX = [])).push((t, camera, pl, dayness, light) => { if (dead) return; if (!data && !begun && Math.hypot(pl.x - X0, pl.z - Z0) < 6000) early().catch(() => 0);
    if (!begun && window.__regions && window.__scene && eng() && Math.hypot(pl.x - X0, pl.z - Z0) < 6000) { begun = true; start().catch((e) => { if (++fails > 3) G.failed = true; console.warn(TOWN.id, e); setTimeout(() => { begun = false; }, 5000); }); } if (!G.ready) return; arrive(player() || pl);
    const x = pl.z - Z0, z = X0 - pl.x, far = Math.hypot(x, z); root.visible = far < 6000; if (far > 1000 && stood) { stood = false; window.__avenue.guests(TOWN.id, null); } if (G.slopes) G.slopes.visible = root.visible; if (!root.visible) { if (LIVE.wall) for (const c of cells) for (const w in c.m) drop(c, w); return; }
    { const s = light.sun; U.uDayT.value = tracedHour(s); U.uLite.value = window.__lowFx && s[1] > .03 ? 1 : 0; }
    const st = TOWN.states[(window.__siteState || {})[TOWN.id]] || 1; if (st !== state) { state = st; solids(); G.kit.folk.n = TOWN.empty & st ? 0 : TOWN.folk[3]; index(); for (const c of cells) { for (const w in c.m) drop(c, w); c.none = {}; } lx = 1e9; }
    people(x, z); { const now = performance.now(); if (now - tick > 100) { { const q = window.__lodAt || camera.position; stream(q.z - Z0, X0 - q.x); } tick = now; } } if (Math.hypot(x - lx, z - lz) > 3) { lx = x; lz = z; place(x, z); wood(x, z); }
  });
  // the game's list of sites asks for a group; the town itself hangs on the scene
  (window.__siteBuild ||= {})[TOWN.id] = ({ THREE, grp, C, cx, cz, H }) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.1, .1, .1)); m.position.set(cx, (H(cx, cz) ?? 0) - 3, cz); m.userData.c = C.earth; grp.add(m); return grp; };
})();

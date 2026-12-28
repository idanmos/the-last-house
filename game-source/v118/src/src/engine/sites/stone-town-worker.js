  async function inflate(t) {
    let a; if (Uint8Array.fromBase64) a = Uint8Array.fromBase64(t); else { const s = atob(t); a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); }
    return new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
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

// Places outside the city whose every wall is real geometry with light traced beforehand (Masada, Gamla, Caesarea).
// One script for all of them: it streams the pieces round the player, holds the walking grid and draws the material.
// Made by the scripts in game-source/baked-sites (kit.py -> bake.py -> walk.py -> pack.mjs -> join.py).
// Mesh axes: x east, y metres above the sea, z south. Game: X = gx - z, Y = y + regions.yOff, Z = gz + x.
// This file is also its own worker: outside a page it only unpacks.
(() => {
  // the triangles of a mesh that face up, lie below low and are larger than area: what a foot can stand on. st: numbers from one vertex to the next. both: a sheet that is drawn from both sides. Included where it is needed, also in workers
  const flat = (P, a, b, c, area = 0) => { const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], ny = uz * vx - ux * vz, nx = uy * vz - uz * vy, nz = ux * vy - uy * vx; return ny > 2 * area && ny * ny > 0.12 * (nx * nx + ny * ny + nz * nz); };
  const upward = (P, I, st = 3, low = 1e9, area = 0, both = false) => { const n = I ? I.length : P.length / st, L = []; for (let i = 0; i < n; i += 3) { const a = (I ? I[i] : i) * st, b = (I ? I[i + 1] : i + 1) * st, c = (I ? I[i + 2] : i + 2) * st; if (Math.min(P[a + 1], P[b + 1], P[c + 1]) >= low) continue; if (flat(P, a, b, c, area)) L.push(a, b, c); else if (both && flat(P, a, c, b, area)) L.push(a, c, b); }
    const out = new Float32Array(L.length * 3); for (let i = 0, o = 0; i < L.length; i++) for (let k = 0; k < 3; k++) out[o++] = P[L[i] + k]; return out; };
  // the same for one baked piece ({ a: its Int16 buffer, six to a vertex, I, sc, org, y }), in the axes of the game (north, up, east) from the middle of its place. Leaves out what is smaller than a coin
  const under = ({ a, I, sc, org, y }) => { const P = upward(new Int16Array(a.buffer), I, 6, 1e9, 4e-4 / sc / sc); for (let i = 0; i < P.length; i += 3) { const x = P[i] * sc + org[0]; P[i] = -P[i + 2] * sc - org[2]; P[i + 1] = P[i + 1] * sc + org[1] + y; P[i + 2] = x; } return { P }; };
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
  // ---- shared/astc.js: packs a picture for the graphics chip of a phone, at a quarter of its size (ASTC, blocks of 4 x 4 pixels, 16 bytes each).
  // Runs in a worker. Every block: one line through its colours, two ends of 8 bits a channel, eight steps between them. Opaque pictures only.
  function astcLevel(px, w, h, out, o) {
    const W = new DataView(out.buffer, out.byteOffset), P = new Float32Array(48), T = new Uint8Array(16), E = new Uint8Array(6);
    for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4, o += 16) {
      let r = 0, g = 0, b = 0; for (let j = 0, k = 0; j < 4; j++) { const Y = Math.min(y + j, h - 1) * w; for (let i = 0; i < 4; i++, k += 3) { const q = (Y + Math.min(x + i, w - 1)) * 4; r += P[k] = px[q]; g += P[k + 1] = px[q + 1]; b += P[k + 2] = px[q + 2]; } }
      r /= 16; g /= 16; b /= 16; let rr = 0, rg = 0, rb = 0, gg = 0, gb = 0, bb = 0;
      for (let k = 0; k < 48; k += 3) { const R = P[k] - r, G = P[k + 1] - g, B = P[k + 2] - b; rr += R * R; rg += R * G; rb += R * B; gg += G * G; gb += G * B; bb += B * B; }
      // the direction in which the colours differ most
      let u = rr >= gg && rr >= bb ? rr : gg >= bb ? rg : rb, v = rr >= gg && rr >= bb ? rg : gg >= bb ? gg : gb, z = rr >= gg && rr >= bb ? rb : gg >= bb ? gb : bb;
      for (let i = 0; i < 4; i++) { const a = rr * u + rg * v + rb * z, c = rg * u + gg * v + gb * z, d = rb * u + gb * v + bb * z, m = Math.max(Math.abs(a), Math.abs(c), Math.abs(d)); if (m < 1e-6) break; u = a / m; v = c / m; z = d / m; }
      const L = Math.hypot(u, v, z); if (L > 1e-6) { u /= L; v /= L; z /= L; } if (u + v + z < 0) { u = -u; v = -v; z = -z; }
      let lo = 1e9, hi = -1e9; for (let k = 0; k < 48; k += 3) { const t = (P[k] - r) * u + (P[k + 1] - g) * v + (P[k + 2] - b) * z; if (t < lo) lo = t; if (t > hi) hi = t; }
      let r0 = r + u * lo, g0 = g + v * lo, b0 = b + z * lo, r1 = r + u * hi, g1 = g + v * hi, b1 = b + z * hi;
      for (let pass = 0; ; pass++) {
        const du = r1 - r0, dv = g1 - g0, dz = b1 - b0, d = du * du + dv * dv + dz * dz, s = d > 1e-6 ? 7 / d : 0; for (let i = 0, k = 0; i < 16; i++, k += 3) { const t = ((P[k] - r0) * du + (P[k + 1] - g0) * dv + (P[k + 2] - b0) * dz) * s + 0.5; T[i] = t < 0 ? 0 : t > 7 ? 7 : t; }
        if (pass || !s) break; // the ends that suit these steps best
        let aa = 0, ab = 0, cc = 0, ar = 0, ag = 0, az = 0, cr = 0, cg = 0, cz = 0; for (let i = 0, k = 0; i < 16; i++, k += 3) { const t = T[i] / 7, q = 1 - t; aa += q * q; ab += q * t; cc += t * t; ar += q * P[k]; ag += q * P[k + 1]; az += q * P[k + 2]; cr += t * P[k]; cg += t * P[k + 1]; cz += t * P[k + 2]; }
        const D = aa * cc - ab * ab; if (D < 1e-4) break; r0 = (ar * cc - cr * ab) / D; g0 = (ag * cc - cg * ab) / D; b0 = (az * cc - cz * ab) / D; r1 = (cr * aa - ar * ab) / D; g1 = (cg * aa - ag * ab) / D; b1 = (cz * aa - az * ab) / D;
      }
      const c8 = (q) => q < 0 ? 0 : q > 255 ? 255 : q + 0.5 | 0; E[0] = c8(r0); E[1] = c8(r1); E[2] = c8(g0); E[3] = c8(g1); E[4] = c8(b0); E[5] = c8(b1);
      if (E[1] + E[3] + E[5] < E[0] + E[2] + E[4]) { for (let i = 0; i < 6; i += 2) { const q = E[i]; E[i] = E[i + 1]; E[i + 1] = q; } for (let i = 0; i < 16; i++) T[i] = 7 - T[i]; }
      // bits 0 to 16: a grid of 4 x 4 steps of 3 bits, one part, two colours; then the colours; the steps come from the far end, backwards
      W.setUint32(o, (0x53 | 8 << 13 | E[0] << 17 | E[1] << 25) >>> 0, true); W.setUint32(o + 4, (E[1] >> 7 | E[2] << 1 | E[3] << 9 | E[4] << 17 | E[5] << 25) >>> 0, true);
      let a = 0, c = 0; for (let i = 0; i < 16; i++) { const t = T[i], q = (t & 1) << 2 | t & 2 | t >> 2, at = 45 - 3 * i; if (at >= 16) { const e = at - 16; a |= q << e; } else if (at > 13) { c |= (q << at) & 65535; a |= q >> 16 - at; } else c |= q << at; }
      W.setUint32(o + 8, (c << 16 | E[5] >> 7) >>> 0, true); W.setUint32(o + 12, a >>> 0, true);
    }
    return o;
  }
  const astcSize = (w, h) => Math.ceil(w / 4) * Math.ceil(h / 4) * 16;
  // px: n pictures of w x h under each other; returns the levels from the full size down to 1 x 1, one after another
  function astc(px, w, h, n, srgb) {
    const lv = []; let all = 0; for (let a = w, b = h; ; a = Math.max(1, a >> 1), b = Math.max(1, b >> 1)) { lv.push([a, b, all]); all += astcSize(a, b) * n; if (a === 1 && b === 1) break; } const out = new Uint8Array(all);
    for (let i = 0; i < n; i++) { let q = px.subarray(i * w * h * 4, (i + 1) * w * h * 4), qw = w, qh = h;
      lv.forEach(([a, b, at], l) => { if (l) { const d = new Uint8Array(a * b * 4); for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) { const x1 = Math.min(qw - 1, 2 * x + 1), y0 = 2 * y * qw, y1 = Math.min(qh - 1, 2 * y + 1) * qw, o = (y * a + x) * 4; for (let c = 0; c < 3; c++) { const A = q[(y0 + 2 * x) * 4 + c], B = q[(y0 + x1) * 4 + c], C = q[(y1 + 2 * x) * 4 + c], D = q[(y1 + x1) * 4 + c]; d[o + c] = srgb ? Math.sqrt((A * A + B * B + C * C + D * D) / 4) + 0.5 : (A + B + C + D + 2) >> 2; } } q = d; qw = a; qh = b; }
        astcLevel(q, a, b, out, at + astcSize(a, b) * i); }); }
    return { out, lv };
  }
  const files = new Map(), lines = (url) => { let p = files.get(url); if (!p) { const ctl = new AbortController(), timer = setTimeout(() => { console.warn('file given up after 180 s', url); ctl.abort(); }, 180000); p = fetch(url, { signal: ctl.signal }).then((r) => { if (!r.ok) throw Error(url + ' ' + r.status); return r.text(); }).then((t) => t.split('\n')).finally(() => clearTimeout(timer)); files.set(url, p); p.catch(() => 0).then(() => setTimeout(() => files.delete(url), 30000)); } return p; }; // no limit before: a hung file held its pieces 'loading' for ever
  // ---- stones laid near the player. A wall that carries a pattern layer (13 field stones, 14 stucco blocks) is a flat sheet with the picture of
  // the stones; here the very same stones are laid on it as geometry, in its light. Bare ground gets loose stones. Nothing of this is in the files.
  // They are kept in squares of 8 m, so that only the squares close to the player are drawn (stream).
  const TILE = 8;
  function lay(o, sc, P) {
    const A = new Int16Array(o.a.buffer), nr = new Int8Array(o.b.buffer), T = o.c, I = o.I, n = A.length / 6, out = [], par = new Int32Array(n).map((_, i) => i), root = (i) => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
    const wall = (i) => A[i * 6 + 3] === 13 || A[i * 6 + 3] === 14, soil = (i) => nr[i * 8 + 1] > 112 && (A[i * 6 + 3] === 11 || A[i * 6 + 3] === 6 || A[i * 6 + 3] === 3 && T[i * 8 + 3] > 175);
    let seed = 7; const rnd = () => ((seed = Math.imul(seed ^ seed >>> 15, 0x2c1b3c6d) + 0x3c6ef372 | 0) >>> 8) / 16777216;
    // one stone: four corners on the wall [x, y, z], the way out N, how far it stands out, its colour, and who lends the light at each corner: three vertices and their shares
    const put = (q, N, d, bev, tint, lay, tex, from) => { const m = [0, 1, 2].map((k) => (q[0][k] + q[1][k] + q[2][k] + q[3][k]) / 4), e = [], mix = (B, S, c, i) => { const [v, w] = from[i] || from[0]; return B[v[0] * S + c] * w[0] + B[v[1] * S + c] * w[1] + B[v[2] * S + c] * w[2]; };
      const at4 = (B, o, k) => [0, 1, 2, 3].map((i) => Array.from({ length: k }, (_, c) => mix(B, 8, o + c, i))), lit = at4(nr, 3, 5), sun = at4(T, 3, 5), col = [0, 1, 2].map((c) => mix(T, 8, c, 0)), ou = rnd() * 4, ov = rnd() * 4;
      for (let t = 0; t < 2; t++) for (let i = 0; i < 4; i++) { const s = [0, 1, 2].map((k) => m[k] - q[i][k]), l = Math.hypot(...s) || 1, k = t ? Math.min(bev * 1.5 / l, 0.4) : 0, h = t ? d * (0.8 + 0.4 * rnd()) : 0.004, a = t ? 0.24 : 1.3, u = i === 1 || i === 2 ? tex[0] : 0, y = i > 1 ? tex[1] : 0;
        const D = [0, 1, 2].map((j) => N[j] - s[j] / l * a), L = Math.hypot(...D); e.push({ p: [0, 1, 2].map((j) => q[i][j] + s[j] * k + N[j] * h), n: D.map((x) => x / L), t: col.map((x, j) => x * tint[j] * (t ? 1 : 0.5)), uv: [ou + (u ? u * (1 - k / 2) : tex[0] * k / 2), ov + (y ? y * (1 - k / 2) : tex[1] * k / 2)] }); }
      out.push({ e, lay, lit, sun, k: Math.floor(m[0] / TILE) * 64 + Math.floor(m[2] / TILE) }); };
    const groups = new Map();
    for (let i = 0; i < I.length; i += 3) if (wall(I[i])) { const r = root(I[i]); par[root(I[i + 1])] = r; par[root(I[i + 2])] = r; }
    for (let i = 0; i < I.length; i += 3) if (wall(I[i])) { const r = root(I[i]); let g = groups.get(r); if (!g) groups.set(r, g = []); g.push(I[i], I[i + 1], I[i + 2]); }
    const at = (i, k) => A[i * 6 + k] * sc;
    for (const [r, g] of groups) {
      const kind = A[r * 6 + 3], S = P.p[kind - 13], V = [...new Set(g)], U = (i) => A[i * 6 + 4] / 1500 * P.w, W = (i) => A[i * 6 + 5] / 1500 * P.h, c = [0, 0, 0, 0, 0]; if (V.length < 3) continue;
      for (const i of V) { c[0] += U(i); c[1] += W(i); for (let k = 0; k < 3; k++) c[2 + k] += at(i, k); } for (let k = 0; k < 5; k++) c[k] /= V.length;
      let uu = 0, vv = 0, uv = 0; const a = [0, 0, 0], b = [0, 0, 0]; for (const i of V) { const u = U(i) - c[0], v = W(i) - c[1]; uu += u * u; vv += v * v; uv += u * v; for (let k = 0; k < 3; k++) { a[k] += u * (at(i, k) - c[2 + k]); b[k] += v * (at(i, k) - c[2 + k]); } }
      const det = uu * vv - uv * uv; if (det < 1e-4) continue; const X = a.map((x, k) => (x * vv - b[k] * uv) / det), Y = b.map((x, k) => (x * uu - a[k] * uv) / det), N = [0, 1, 2].map((k) => nr[r * 8 + k] / 127), pos = (u, v) => [0, 1, 2].map((k) => c[2 + k] + X[k] * (u - c[0]) + Y[k] * (v - c[1]));
      const flip = (X[1] * Y[2] - X[2] * Y[1]) * N[0] + (X[2] * Y[0] - X[0] * Y[2]) * N[1] + (X[0] * Y[1] - X[1] * Y[0]) * N[2] < 0, cell = new Map(); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
      for (let i = 0; i < g.length; i += 3) { const q = [g[i], g[i + 1], g[i + 2]], us = q.map(U), vs = q.map(W), a0 = Math.min(...us), a1 = Math.max(...us), b0 = Math.min(...vs), b1 = Math.max(...vs); u0 = Math.min(u0, a0); u1 = Math.max(u1, a1); v0 = Math.min(v0, b0); v1 = Math.max(v1, b1);
        const D = (us[1] - us[0]) * (vs[2] - vs[0]) - (us[2] - us[0]) * (vs[1] - vs[0]); if (Math.abs(D) < 1e-6) continue; const t = { q, us, vs, D }; for (let x = Math.floor(a0); x <= a1; x++) for (let y = Math.floor(b0); y <= b1; y++) { const k = x * 512 + y; cell.has(k) ? cell.get(k).push(t) : cell.set(k, [t]); } }
      const find = (u, v) => { for (const t of cell.get(Math.floor(u) * 512 + Math.floor(v)) || []) { const { us, vs, D } = t, k = ((u - us[0]) * (vs[2] - vs[0]) - (us[2] - us[0]) * (v - vs[0])) / D, l = ((us[1] - us[0]) * (v - vs[0]) - (u - us[0]) * (vs[1] - vs[0])) / D; if (k > -0.004 && l > -0.004 && k + l < 1.004) return [t.q, [1 - k - l, k, l]]; } return null; };
      const gap = kind === 13 ? 0.006 : 0.018, bev = kind === 13 ? 0.02 : 0.012;
      for (let I0 = Math.floor(u0 / P.w); I0 * P.w < u1; I0++) for (let J0 = Math.floor(v0 / P.h); J0 * P.h < v1; J0++) for (const s of S) {
        let q = [0, 1, 2, 3].map((i) => [s[i * 2] + I0 * P.w, s[i * 2 + 1] + J0 * P.h]); const mu = (q[0][0] + q[2][0]) / 2, mv = (q[0][1] + q[2][1]) / 2; if (mu < u0 || mu > u1 || mv < v0 || mv > v1) continue; const f = find(mu, mv); if (!f) continue;
        const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], bad = (a) => !find(a[0], a[1]); // a stone at an opening or a corner is cut to fit
        for (const [i, j] of [[0, 1], [3, 2], [0, 3], [1, 2]]) { const a = q[i], b = q[j]; for (let k = 0; k < 0.49; k += 0.12) { q[i] = lerp(a, b, k); if (!bad(q[i])) break; } for (let k = 0; k < 0.49; k += 0.12) { q[j] = lerp(b, a, k); if (!bad(q[j])) break; } }
        const wd = q[1][0] - q[0][0], ht = q[3][1] - q[0][1]; if (wd < 0.05 || ht < 0.04) continue; q = q.map(([u, v]) => [u + Math.sign(mu - u) * gap, v + Math.sign(mv - v) * gap]);
        const C = q.map(([u, v]) => pos(u, v)), F = q.map(([u, v]) => find(u, v) || f); if (flip) for (const X of [C, F]) { [X[0], X[1]] = [X[1], X[0]]; [X[2], X[3]] = [X[3], X[2]]; } put(C, N, s[8], Math.min(bev, wd * 0.2, ht * 0.2), s.slice(9), kind === 13 ? 2 : 3, kind === 13 ? [wd / 1.5, ht / 1.5] : [wd / 2.2, ht / 2.2], F); } }
    // loose stones on open ground, in drifts
    for (let i = 0; i < I.length; i += 3) { const v = [I[i], I[i + 1], I[i + 2]]; if (!soil(v[0]) || !soil(v[1]) || !soil(v[2])) continue; const p = v.map((k) => [at(k, 0), at(k, 1), at(k, 2)]), a = [0, 1, 2].map((k) => p[1][k] - p[0][k]), b = [0, 1, 2].map((k) => p[2][k] - p[0][k]), area = Math.abs(a[0] * b[2] - a[2] * b[0]) / 2;
      seed = Math.imul(A[v[0] * 6] + A[v[1] * 6 + 2] * 31 + A[v[2] * 6] * 17, 0x9e3779b1) | 0; const drift = 0.5 + 0.5 * Math.sin(p[0][0] * 0.41 + 2 * Math.sin(p[0][2] * 0.23)) * Math.sin(p[0][2] * 0.37 + 1.3), many = area * ({ 11: 1 + 7 * drift * drift, 6: 0.7, 3: 0.15 })[A[v[0] * 6 + 3]];
      for (let k = Math.floor(many + rnd()); k > 0; k--) { let s = rnd(), t = rnd(); if (s + t > 1) { s = 1 - s; t = 1 - t; } const r = 0.012 + 0.075 * rnd() ** 4, h = rnd() * 6.28, m = [0, 1, 2].map((j) => p[0][j] + a[j] * s + b[j] * t), f = 0.75 + 0.45 * rnd();
        put([0, 1, 2, 3].map((j) => { const g = h - j * 1.571 + rnd() * 0.5, l = r * (0.75 + 0.6 * rnd()); return [m[0] + Math.cos(g) * l, m[1] - 0.004, m[2] + Math.sin(g) * l]; }), [0, 1, 0], r * (0.5 + 0.5 * rnd()), r * 0.3, [f, f, f * 1.03], 2, [r, r], [[v, [1 - s - t, s, t]]]); } }
    out.sort((a, b) => a.k - b.k); const tiles = [];
    const m = out.length, a = new Uint8Array((n + m * 8) * 12), b = new Uint8Array((n + m * 8) * 8), c = new Uint8Array((n + m * 8) * 8), J = new Uint32Array(I.length + m * 30); a.set(o.a); b.set(o.b); c.set(o.c); J.set(I); const A2 = new Int16Array(a.buffer), N2 = new Int8Array(b.buffer), u8 = (x) => Math.max(0, Math.min(255, x)), s8 = (x) => Math.max(-127, Math.min(127, x)); let i = n, j = I.length;
    for (const { e, lay, lit, sun, k } of out) { if (!tiles.length || tiles[tiles.length - 5] !== k) tiles.push(k, j, 0, 1e9, -1e9); { const t = tiles.length - 5; tiles[t + 2] += 30; tiles[t + 3] = Math.min(tiles[t + 3], e[0].p[1]); tiles[t + 4] = Math.max(tiles[t + 4], e[0].p[1]); } e.forEach((v, k) => { const x = (i + k) * 6, y = (i + k) * 8; for (let q = 0; q < 3; q++) { A2[x + q] = Math.max(-32767, Math.min(32767, v.p[q] / sc)); N2[y + q] = s8(v.n[q] * 127); c[y + q] = u8(v.t[q]); } A2[x + 3] = lay; A2[x + 4] = v.uv[0] * 1500; A2[x + 5] = v.uv[1] * 1500; for (let q = 0; q < 5; q++) { N2[y + 3 + q] = s8(lit[k & 3][q]); c[y + 3 + q] = u8(sun[k & 3][q]); } if (k < 4) c[y + 3] *= 0.8; });
      for (const k of [4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7]) J[j++] = i + k; i += 8; }
    return { a, b, c, I: J, tiles: new Float64Array(tiles) };
  }
  const jobs = {
    async piece({ url, line, text, n, ni, cut }) {
      const o = await unpackPiece(text || (await lines(url))[line], n, ni); if (!cut) return o;
      // ships that the game sails itself (shared/sail.js): of wood, cloth and clay, inside the hull or high up round the mast
      const A = new Int16Array(o.a.buffer), { sc, org } = cut; o.I = o.I.filter((_, i, I) => { const t = i - i % 3, w = A[I[t] * 6 + 3]; if (w !== 4 && w !== 5 && w !== 7) return true; const m = [0, 1, 2].map((k) => (A[I[t] * 6 + k] + A[I[t + 1] * 6 + k] + A[I[t + 2] * 6 + k]) / 3 * sc + org[k]);
        return !cut.hulls.some(([x, z, dx, dz, len, wide]) => { const u = m[0] - x, v = m[2] - z, a = Math.abs(u * dx + v * dz), b = Math.abs(u * dz - v * dx); return a < len / 2 + 1.6 && b < wide / 2 + 0.6 || m[1] > cut.sea + len * 0.28 && Math.hypot(u, v) < len * 0.42; }); }); return o;
    },
    async stones({ o, sc, pat }) { return lay(o, sc, pat); },
    async under(o) { return under(o); }, // what a foot stands on
    async line({ url, line }) { return { t: (await lines(url))[line] || '' }; },
    async part({ text, n, ni }) { // a house of the town kit: 46 rows of bytes -> place and picture, directions, tint, light for four turns
      const z = await inflate(text), out = { a: new Uint8Array(n * 12), b: new Uint8Array(n * 8), c: new Uint8Array(n * 4) }, I = new Uint32Array(ni), row = (k, B, S, c) => { for (let i = 0, p = 0, o = k * n; i < n; i++) { p = (p + z[o + i]) & 255; B[i * S + c] = p; } };
      for (let k = 0; k < 12; k++) row(k, out.a, 12, k); for (let k = 0; k < 6; k++) row(12 + k, out.b, 8, k + (k > 2 ? 1 : 0)); for (let k = 0; k < 4; k++) row(18 + k, out.c, 4, k);
      for (let t = 0; t < 4; t++) { const L = out['l' + t] = new Uint8Array(n * 8); for (let k = 0; k < 6; k++) row(22 + t * 6 + k, L, 8, k); }
      for (let i = 0, p = 0, o = n * 46; i < ni; i++) { p = (p + (z[o + i] | z[o + ni + i] << 8 | z[o + 2 * ni + i] << 16 | z[o + 3 * ni + i] << 24)) | 0; I[i] = p; } out.I = I; return out;
    },
    async raw({ text }) { return { a: await inflate(text) }; },
    async ground({ text, n }) { const z = await inflate(text), N = n * n, a = new Int16Array(N); for (let r = 0; r < n; r++) for (let c = 0, p = 0; c < n; c++) { const i = r * n + c; p = (p + (z[i] | z[N + i] << 8)) << 16 >> 16; a[i] = p; } return { a }; },
    async squeeze({ src, w, h, n, flip, srgb }) { // one picture for the graphics chip; nothing comes back for a picture with holes
      let px = src; if (!(px instanceof Uint8Array)) { const g = new OffscreenCanvas(w, h).getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0); src.close(); px = g.getImageData(0, 0, w, h).data; }
      for (let i = 3; i < px.length; i += 4) if (px[i] < 255) return {}; if (flip) { const a = new Uint8Array(px.length); for (let y = 0; y < h; y++) a.set(px.subarray(y * w * 4, (y + 1) * w * 4), (h - 1 - y) * w * 4); px = a; } return astc(px, w, h, n, srgb); },
    async layers({ from, S, pack }) { // pictures under each other as one block of pixels; from = [url, first line, count]...
      const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(S, S) : Object.assign(document.createElement('canvas'), { width: S, height: S }), g = cv.getContext('2d', { willReadFrequently: true }), data = new Uint8Array(S * S * 4 * from.reduce((s, f) => s + f[2], 0)); let k = 0;
      for (const [url, a, n] of from) { const L = await lines(url); for (let i = 0; i < n; i++) { if (!L[a + i]) { k++; continue; } const b = await img(L[a + i]); g.clearRect(0, 0, S, S); g.drawImage(b, 0, 0, S, S); data.set(g.getImageData(0, 0, S, S).data, k++ * S * S * 4); b.close(); } } return pack ? astc(data, S, S, k) : { data };
    },
  };
  if (typeof document === 'undefined') { self.onmessage = async (e) => { const { id, job, a } = e.data; try { const r = await jobs[job](a); self.postMessage({ id, r }, Object.values(r).map((v) => v.buffer).filter(Boolean)); } catch (x) { self.postMessage({ id, err: String(x) }); } }; return; }

  const me = document.currentScript.src, V = '?v=2', phone = matchMedia('(pointer:coarse)').matches || /iPhone|iPad|Android/.test(navigator.userAgent), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), abs = (u) => { const id = (window.__store || {})[u.split('?')[0]]; return new URL(id ? '/_blob/' + id : u, document.baseURI).href; }; // __store: files kept in the artifact's asset store (build.mjs)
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
  const unpack = workerPool(me, jobs, (a, id) => a.url ? a.url.length + a.url.charCodeAt(a.url.length - 9) : id, !phone && navigator.hardwareConcurrency > 5 ? 4 : 2);

  let THREE = null, tri = 0, tick = 0; const eng = () => window.__threeEng;
  const U = { uMapD: { value: null }, uMapN: { value: null }, uDayT: { value: 0.5 }, uLite: { value: 0 } };
  const B = window.__baked = { sites: new Map(), stats: {}, off: /[?&]baked=0/.test(location.search),
    // hulls: [x, z, dx, dz, length, width] in mesh axes = ships in the stones that the game sails itself: left out too. sea0 = the height of the water there
    // laid: true = stones are laid on the pattern walls and on open ground near the player (lay)
    // ahead: how many metres round the player the middle level is kept (left out: the whole site)
    // add('masada', { gx, gz, reach, laid, ready(site), gone(site) }): called by the site's own file; the data is loaded when the player comes within reach metres
    add(id, o) { B.sites.set(id, { id, reach: 3500, on: false, ...o }); }, has: (id) => !B.off && B.sites.has(id) && !B.sites.get(id).failed };

  // ---- material: the game's own standard material with texture layers and traced light
  // A change of detail never jumps: for half a second both versions are drawn, each on its share of the pixels (fadeIn, fadeOut). Everything that
  // changes at one moment changes together; what comes meanwhile waits for the next turn. Only pieces in change use these materials, so the rest stays fast.
  const fade = { t: 0, last: 0, list: [], in: { value: 0 }, out: { value: 0 } };
  function material(art, many, part) { // many: parts drawn many times, each with its own place and one of four lights
    const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, side: THREE.FrontSide }), C = THREE.ShaderChunk, uArt = { value: art };
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U, { uArt }, part && { uPart: part }); const rep = replacer(sh, 'baked material');
      const VARY = 'varying vec3 vWp; centroid varying vec4 vTint, vSuns, vLean; centroid varying vec2 vTx; centroid varying float vW0; flat varying float vLay;';
      rep('vertexShader', '#include <common>', `#include <common>\n attribute float aL; attribute vec4 aT, aS; attribute vec2 aUV; ${many ? 'attribute vec3 aG; attribute vec2 aW;' : 'attribute float aW0; attribute vec4 aG;'} ${VARY}`);
      rep('vertexShader', '#include <begin_vertex>', `#include <begin_vertex>
  vLay = aL; vTx = aUV / (abs(aL - 12.0) < 0.5 ? 16000.0 : 1500.0); vTint = vec4(pow(aT.rgb, vec3(2.2)), aT.a * aT.a); vSuns = aS * aS; ${many ? 'vW0 = aW.x; vLean = vec4(normalMatrix * (mat3(instanceMatrix) * aG), aW.y);' : 'vW0 = aW0; vLean = vec4(normalMatrix * aG.xyz, aG.w);'} vLean.xyz *= length(aG.xyz) / max(length(vLean.xyz), 1e-4); vWp = (modelMatrix * ${many ? 'instanceMatrix * ' : ''}vec4(position, 1.0)).xyz;`);
      rep('fragmentShader', '#include <common>', `#include <common>\n uniform highp sampler2DArray uMapD, uMapN; uniform sampler2D uArt; uniform float uDayT, uLite; ${VARY} vec3 avN0, avMap; float avSky, avSoft; ${part ? 'uniform float uPart;' : ''}`);
      if (part) rep('fragmentShader', '#include <clipping_planes_fragment>', '{ float h = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); if (uPart > 0.0 ? h > uPart : h < -uPart) discard; }');
      rep('fragmentShader', '#include <map_fragment>', `
  float LY = floor(vLay + 0.5); bool avArt = LY == 12.0, avCloth = LY == 5.0 || LY == 9.0, avRock = LY == 10.0 || LY == 11.0; float LT = avArt ? 3.0 : LY > 12.5 ? LY - 1.0 : LY; vec2 tx = avArt ? vWp.xz * 0.45 + vWp.y * 0.45 : vTx;
  vec4 avD = texture(uMapD, vec3(tx, LT)); avMap = texture(uMapN, vec3(tx, LT)).xyz; float avBig = texture(uMapD, vec3(vWp.xz * 0.021 + vWp.y * 0.017, 3.0)).g;
  if (avRock) { vec4 e = texture(uMapD, vec3(tx * 0.25, LT)); avD.rgb = mix(avD.rgb, e.rgb, 0.45); } // a second, larger scale hides the repeat
  diffuseColor.rgb *= min(vTint.rgb * (avArt ? pow(texture2D(uArt, vTx).rgb, vec3(2.2)) * (0.8 + 0.4 * avD.g) : pow(avD.rgb, vec3(2.2)) * 2.2) * (0.72 + 1.12 * pow(avBig, 1.5)), vec3(0.88));
#ifdef USE_COLOR
  if (vColor.r < 0.25 && (LY < 3.5 || LY == 6.0 || LY == 10.0)) diffuseColor.rgb = vec3(dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1))); // limestone parts tinted dark stand for basalt: no yellow stones among them
#endif
  avSky = vTint.a + 0.022 * (1.0 - smoothstep(0.0, 0.1, vTint.a)); avSoft = mix(0.55, 1.0, smoothstep(0.1, 0.5, avD.g));`);
      rep('fragmentShader', '#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * clamp(avMap.z, 0.3, 1.0) * (LY == 0.0 || avArt ? 0.72 : 1.0);');
      rep('fragmentShader', '#include <normal_fragment_maps>', `avN0 = normal; {
    vec3 P = -vViewPosition, d1 = dFdx(P), d2 = dFdy(P); vec2 u1 = dFdx(tx), u2 = dFdy(tx); vec3 q1 = cross(d2, normal), q2 = cross(normal, d1), Tg = q1 * u1.x + q2 * u2.x, Bt = q1 * u1.y + q2 * u2.y;
    float iv = inversesqrt(max(max(dot(Tg, Tg), dot(Bt, Bt)), 1e-20)); vec2 t = avMap.xy * 2.0 - 1.0; normal = normalize((Tg * iv * t.x + Bt * iv * t.y) * (avArt ? 0.5 : 1.25) + normal); }
  float avSunIn = smoothstep(vW0 - 0.03, vW0 + 0.03, uDayT) * (1.0 - smoothstep(vLean.w - 0.03, vLean.w + 0.03, uDayT));`);
      tracedLight(C, rep, 'baked material', `vec3 sk = hemisphereLights[0].skyColor * mix(vec3(1.6), lvU[3].yzw, on); sk = mix(dot(sk, vec3(0.3, 0.6, 0.1)) * vec3(1.08, 0.98, 0.82), sk, smoothstep(0.03, 0.5, vTint.a)); // deep in a room the light comes off the walls, not blue from the sky
      irradiance = (sk * avSky + lvU[2].rgb * vec3(1.0, 0.86, 0.68) * 1.15 * dot(vSuns, lvU[1]) * on) * k;`);
      sunThroughCloth(rep);
    };
    m.customProgramCacheKey = () => (many ? 'baked parts' : 'baked site') + (part ? ' fade' : ''); return m;
  }
  let tex = null;
  const textures = () => tex || (tex = (async () => { // ten kinds of surface from the stepped street, and two of rock
    const R = eng().renderer, S = !phone ? 1024 : (window.__detail ?? 0.6) < 0.45 ? 256 : 512, st = abs((phone ? 'street/tex5.txt' : 'street/tex.txt') + '?v=111'), rk = abs('baked/rock.txt' + V);
    const arr = async (a, b) => { const pack = !!window.__squeeze?.on, r = await unpack('layers', { url: st, S, pack, from: [[st, a, 10], [rk, b, 2], [rk, b + 4, 2]] }), x = pack ? new THREE.CompressedArrayTexture([], S, S, 14, THREE.RGBA_ASTC_4x4_Format) : new THREE.DataArrayTexture(r.data, S, S, 14); if (pack) __squeeze.fill(x, r); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.minFilter = THREE.LinearMipmapLinearFilter; x.magFilter = THREE.LinearFilter; x.generateMipmaps = !pack; x.anisotropy = phone ? 2 : 8; x.needsUpdate = true; R.initTexture(x); if (pack) x.mipmaps = []; else x.image.data = null; return x; };
    [U.uMapD.value, U.uMapN.value] = await Promise.all([arr(0, 0), arr(10, 2)]);
  })().catch((e) => { tex = null; throw e; }));

  B.kit = { unpack, textures: () => { THREE = window.THREE; return textures(); }, material, U, abs, phone }; // for the towns (town-kit.js)

  // ---- pieces, streamed by distance. The middle one also stands in for the finest in every shadow
  let pat = null; const pattern = () => pat || (pat = unpack('line', { url: abs('baked/rock.txt' + V), line: 8 }).then((r) => r.t ? JSON.parse(r.t) : null, (e) => { pat = null; throw e; })); // how the stones lie: read once, handed to every worker
  const meets = (c, x, z, r) => c.box[0][0] < x + r && c.box[1][0] > x - r && c.box[0][2] < z + r && c.box[1][2] > z - r;
  const cutOf = (s, c) => { const hulls = (s.hulls || []).filter((q) => meets(c, q[0], q[1], q[4] / 2 + 2)); return hulls.length ? { hulls, sea: s.sea0, sc: c.sc, org: c.org } : null; };
  async function piece(s, c, l, text) {
    const q = c.l[l], { sc, org, r } = { ...c, ...q }; let o = await unpack('piece', { ...(text ? { text } : { url: abs(`baked/${q.f}.txt?v=${s.v || 1}`), line: q.line }), n: q.n, ni: q.i, cut: cutOf(s, { box: c.box, sc, org }) }); if (l === 0 && s.laid) { const pat = await pattern(); if (pat) o = await unpack('stones', { o, sc, pat }); } const { a, b, c: tints, I, tiles: near } = o;
    if (l === 0) unpack('under', { a, I, sc, org, y: s.yOff }).then((r) => { if (s.root && c.m[0]) window.__ground.skin(`baked ${s.id} ${s.list.indexOf(c)}`, { x: s.gx, z: s.gz, own: true }).add(r.P); }).catch((e) => console.warn('baked ground', s.id, e));
    const g = tracedGeometry(THREE, new Int16Array(a.buffer), new Int8Array(b.buffer), tints, a.length < 65536 * 12 ? new Uint16Array(I) : I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), r / sc);
    const m = new THREE.Mesh(g, near ? [s.mat] : s.mat); let I3 = I.length / 3;
    if (near) m.userData.reach = (x, y, z, R) => { // the body of the piece, and the laid stones within R metres
      g.groups.length = 0; g.addGroup(0, q.i, 0); I3 = q.i / 3; let end = null; for (let t = 0; t < near.length; t += 5) { const i = Math.floor(near[t] / 64 + 0.5), k = near[t] - i * 64, u = c.org[0] + (i + 0.5) * 8, w = c.org[2] + (k + 0.5) * 8;
        if (Math.hypot(Math.max(Math.abs(x - u) - 4, 0), Math.max(Math.abs(z - w) - 4, 0), Math.max(c.org[1] + near[t + 3] - y, 0, y - near[t + 4] - c.org[1])) > R) continue; I3 += near[t + 2] / 3; if (end && end.start + end.count === near[t + 1]) end.count += near[t + 2]; else { g.addGroup(near[t + 1], near[t + 2], 0); end = g.groups[g.groups.length - 1]; } } }; m.position.fromArray(org); m.scale.setScalar(sc); m.matrixAutoUpdate = false; m.updateMatrix(); m.visible = false; m.receiveShadow = true; m.castShadow = l === 1;
    m.onBeforeRender = (R, S, cam) => { const main = cam === eng().camera, show = l === 0 ? main : l === c.show || l === c.old || l === 1 && c.show === 0 && !main; g.drawRange.count = show ? Infinity : 0; if (show && main) tri += I3; }; m.onBeforeShadow = () => { g.drawRange.count = Infinity; };
    s.root.add(m); m.updateMatrixWorld(true); return m;
  }
  const want = (s, c, l, text) => c.m[l] || !c.l[l].i ? null : c.busy[l] || (c.busy[l] = piece(s, c, l, text).then((m) => { c.busy[l] = null; if (!s.root) return m.geometry.dispose(); c.m[l] = m; eng().renderer.shadowMap.needsUpdate = true; }).catch((e) => { console.warn('baked', s.id, e); setTimeout(() => { c.busy[l] = null; }, 4000); if (text) throw e; }));
  const drop = (s, c, l) => { const m = c.m[l]; if (!m) return; s.root.remove(m); m.geometry.dispose(); c.m[l] = null; if (l === 0) window.__ground.remove(`baked ${s.id} ${s.list.indexOf(c)}`); };
  const dress = (s, c, l, mat) => { const m = c.m[l]; if (m) m.material = Array.isArray(m.material) ? [mat] : mat; };
  function fading(t) { // every frame
    const dt = clamp(t - fade.last, 0, 0.1); fade.last = t; if (!fade.list.length) return; fade.t += dt / 0.5; fade.in.value = clamp(fade.t, 0.001, 1); fade.out.value = -fade.in.value;
    if (fade.t < 1) return; for (const [s, c] of fade.list) if (s.on) { for (const l of [c.show, c.old]) dress(s, c, l, s.mat); const m = c.m[c.old]; if (m && !(c.old === 1 && c.show === 0)) m.visible = false; c.old = undefined; } fade.list.length = 0; fade.t = 0; }
  const landing = () => { const k = window.__arriving && window.__arriveAt && (window.__villageKit || {})[window.__arriveAt]; return k && (k.arrive || k.north || k.court); }; // where arrival.js is about to put the player: what is near that spot is loaded, not what is near the camera now
  function stream(s, cam) { // cam = the camera's place in the game
    const d = window.__detail ?? (phone ? 0.6 : 1), R0 = phone ? 4 + 10 * d : 14 + 22 * d, R1 = phone ? 26 + 40 * d : 75 + 75 * d, to = landing(), x = (to ? to[1] : cam.z) - s.gz, z = s.gx - (to ? to[0] : cam.x), v = to && cell(s, to[0], to[1]), y = !to ? cam.y - s.yOff : v == null || v === 32767 ? NaN : v / 50 + s.walk.base + 1.6; let ok = true; const air = window.__flight?.on; // the finest level has no roofs that only a bird sees: from the eagle's back the middle one is shown
    for (const c of s.list) { const [a, b] = c.box; c.d = Math.hypot(Math.max(a[0] - x, 0, x - b[0]), Math.max(a[1] - y, 0, y - b[1]) || 0, Math.max(a[2] - z, 0, z - b[2])); } s.order.sort((a, b) => a.d - b.d); let asks = window.__arriving ? -30 : 0; s.wait = false; // the middle level of the whole site stays in memory, the finest is there well before it is shown
    for (const c of s.order) { const q = c.d, w = c.w = !air && q < R0 + (c.w === 0 ? 3 : 0) ? 0 : q < R1 + (c.w <= 1 ? 6 : 0) ? 1 : 2;
      if (asks < 6 && q < (s.ahead || 1e9) && !c.m[1] && !c.busy[1] && c.l[1].i) { asks++; want(s, c, 1); } if (asks < 6 && q < R0 + 40 && !c.m[0] && !c.busy[0] && c.l[0].i) { asks++; want(s, c, 0); } if (q < (s.ahead || 400) && !c.m[1] && c.l[1].i || q < R0 + 40 && !c.m[0] && c.l[0].i) s.wait = true;
      let k = 2; for (const l of [w, 1, 2]) if (c.m[l]) { k = l; break; } if (w === 0 && !c.m[0]) ok = false; if (k !== c.show && c.m[c.show] && s.on && !window.__arriving) { if (fade.t > 0 && fade.list.length) k = c.show; else { c.old = c.show; fade.list.push([s, c]); dress(s, c, k, s.fadeIn); dress(s, c, c.old, s.fadeOut); } } c.show = k;
      c.m.forEach((m, i) => { if (m) { m.visible = i === k || i === c.old || i === 1 && k === 0; m.castShadow = i === 1; } });
      if (k === 0 && c.m[0].userData.reach) c.m[0].userData.reach(x, y, z, R0 + (phone ? 6 : 4));
      if (q > R0 + 60) drop(s, c, 0); if (q > (s.ahead || 1e9) + 50) drop(s, c, 1); }
    return ok;
  }

  // ---- the walking grid: tiles of heights, unpacked near the player
  function cell(s, X, Z) { // undefined = not ours, null = not unpacked yet, 32767 = blocked
    const w = s.walk, i = Math.floor((Z - s.gz - w.x0) / w.z), j = Math.floor((s.gx - X - w.z0) / w.z), a = Math.floor(i / w.n), b = Math.floor(j / w.n), row = w.tiles[b]; if (!row || a < 0 || a >= row.length) return; const o = s.over && s.over(X, Z); if (o != null) return o === 32767 ? o : (o - w.base) * 50; // floors that the site's own file knows better than the grid
    const t = s.tiles.get(b * 4096 + a); if (t === undefined) return row[a] > 0 ? null : row[a] ? undefined : 32767; const v = t[(j - b * w.n) * w.n + i - a * w.n]; return v === -32768 ? undefined : v;
  }
  function tiles(s, X, Z) { const w = s.walk, T = w.n * w.z, a = (Z - s.gz - w.x0) / T, b = (s.gx - X - w.z0) / T, R = 90 / T, jobs = [];
    for (let j = Math.floor(b - R); j <= b + R; j++) for (let i = Math.floor(a - R); i <= a + R; i++) { const line = w.tiles[j] && w.tiles[j][i], k = j * 4096 + i; if (!(line > 0) || i < 0 || s.tiles.has(k) || s.asked.has(k)) continue; s.asked.add(k); jobs.push(unpack('ground', { text: s.lines[line], n: w.n }).then((r) => { s.tiles.set(k, r.a); })); }
    for (const k of s.tiles.keys()) if (Math.abs((k >> 12) + 0.5 - b) > 2 * R + 2 || Math.abs((k & 4095) + 0.5 - a) > 2 * R + 2) { s.tiles.delete(k); s.asked.delete(k); }
    return Promise.all(jobs); }
  B.openAt = (X, Z) => { // how much sky the floor under the player sees, 0..1, for the eye that adapts in dark halls; -1 = not here
    for (const s of B.sites.values()) if (s.on && s.sky) { const w = s.walk, i = Math.floor((Z - s.gz - w.x0) / 3), j = Math.floor((s.gx - X - w.z0) / 3); if (i < 0 || j < 0 || i >= w.sw) continue; const v = s.sky[j * w.sw + i]; if (v) return ((v - 1) / 254) ** 2; } return -1; };
  const D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [0.7, -0.7], [-0.7, 0.7], [-0.7, -0.7]];
  const col = (s) => ({ t: 'g', x: s.gx, z: s.gz, // for __siteHit and __siteFloor
    floor(X, Z) { const v = cell(s, X, Z); if (v == null) return null; if (v !== 32767) return v / 50 + s.walk.base + s.yOff; for (const [a, b] of D8) { const q = cell(s, X + a * s.walk.z * 1.5, Z + b * s.walk.z * 1.5); if (q != null && q !== 32767) return q / 50 + s.walk.base + s.yOff; } return null; },
    hit(X, Z, m) { const v = cell(s, X, Z); if (v === undefined) { const w = window.__seaAt; return !!w && Math.hypot(X - s.gx, Z - s.gz) < (s.sea || 0) && window.__regions.heightAt(X, Z) < w(X, Z) - 0.5; } // nobody walks into the sea
      if (v === null || v === 32767) return true; m = Math.min(m, 0.12); /* the grid itself keeps the shoulders off the walls */ for (const [a, b] of D8) { const q = cell(s, X + a * m, Z + b * m); if (q === 32767) return true; } return false; } });

  // ---- coming and going
  async function start(s) {
    s.busy = true; THREE = window.THREE; const pictures = textures(); pictures.catch(() => 0); const url = abs(`baked/${s.id}.txt?v=${s.v || 1}`), L = await fetch(url).then((r) => { if (!r.ok) throw Error(r.status); return r.text(); }).then((t) => t.split('\n')), G = JSON.parse(L[0]);
    Object.assign(s, { gx: G.gx, gz: G.gz, yOff: window.__regions.yOff, walk: G.walk, extra: G.extra, lines: L, tiles: new Map(), asked: new Set(), list: G.pieces }); if (G.walk.sky) unpack('raw', { text: L[G.walk.sky] }).then((r) => { s.sky = r.a; }); s.order = s.list.slice(); s.list.forEach((c) => { c.m = []; c.busy = []; c.w = 2; c.show = 2; }); if (s.early && window.__arriving) s.early(s); // behind the curtain the people and the land do not wait for the stones
    const art = L[phone && G.art5 || G.art]; if (art) { const b = await img(art), x = s.art = new THREE.Texture(b); x.flipY = false; x.anisotropy = 8; x.needsUpdate = true; eng().renderer.initTexture(x); }
    s.mat = material(s.art || null); s.fadeIn = material(s.art || null, false, fade.in); s.fadeOut = material(s.art || null, false, fade.out); s.root = new THREE.Group(); s.root.rotation.y = -Math.PI / 2; s.root.position.set(s.gx, s.yOff, s.gz); s.root.matrixAutoUpdate = false; s.root.updateMatrix(); s.root.updateMatrixWorld(true); s.root.visible = false; s.root.name = 'site ' + s.id; window.__scene.add(s.root);
    const far = s.list.map((c) => want(s, c, 2, L[c.l[2].line])), to = landing() || [p.x, p.z]; await tiles(s, to[0], to[1]); if (window.__arriving) stream(s, eng().camera.position); await Promise.all([pictures, ...far]); for (const c of s.list) if (c.l[2].i) L[c.l[2].line] = '';
    { const q = new THREE.Mesh(s.list.find((c) => c.m[2]).m[2].geometry, s.fadeIn); q.visible = false; q.receiveShadow = true; s.root.add(q); } // never drawn: it lets the loading screen build the shader of the change of detail
    const t0 = performance.now(); while (!window.__arriving && Math.hypot(p.x - s.gx, p.z - s.gz) < 1200 && !stream(s, window.__lodAt || eng().camera.position) && performance.now() - t0 < 9000) await new Promise((r) => setTimeout(r, 40));
    const k = col(s), w = s.walk, R = Math.hypot(w.tiles.length, w.tiles[0].length) * w.n * w.z; window.__siteCols.set('baked ' + s.id, { x: s.gx, z: s.gz, R, cols: [k], floors: [k] });
    { const guard = (s.extra.people || []).filter((q) => q[5] === 3); if (guard.length) { (window.__posts ||= {})[s.id] = guard.map(([x, y, z, yaw]) => [s.gx - z, s.gz + x, y + s.yOff, -yaw - Math.PI / 2]); s.extra.people = s.extra.people.filter((q) => q[5] !== 3); } } // soldiers in arms are of the crowd (districts.js)
    s.on = true; s.busy = false; s.root.visible = true; if (s.extra.people && window.__avenue && __avenue.guests) __avenue.guests(s.id, s.extra.people.map(([x, y, z, yaw, a, job]) => ({ x: s.gx - z, y: y + s.yOff, z: s.gz + x, yaw: yaw + Math.PI / 2, a: a ? 'talk' : 'idle', job: ['', 'seller', 'sailor', 'soldier'][job], group: s.group && s.group(x, z, job) }))); if (s.ready) s.ready(s);
    if (cell(s, p.x, p.z) !== undefined) { p.y = height(p.x, p.z, p.y); if (!valid(p.x, p.z, p.y) && typeof freeSpot === 'function') freeSpot(); }
  }
  function stop(s) { s.on = false; if (window.__posts) delete window.__posts[s.id]; if (s.gone) s.gone(s); if (window.__avenue && __avenue.guests) __avenue.guests(s.id, null); window.__siteCols.delete('baked ' + s.id); for (const c of s.list) for (const l of [0, 1, 2]) drop(s, c, l); window.__scene.remove(s.root); for (const k of ['mat', 'fadeIn', 'fadeOut']) s[k].dispose(); if (s.art) s.art.dispose(); s.sky = s.root = s.art = s.lines = s.list = s.order = null; s.tiles.clear();
    if (![...B.sites.values()].some((q) => q.on || q.busy) && !B.kit.used && tex) { U.uMapD.value.dispose(); U.uMapN.value.dispose(); tex = null; } }
  (window.__areaBusy ||= []).push((X, Z, peek) => { if (B.off || !window.__siteCols) return; for (const s of B.sites.values()) { const d = Math.hypot(X - s.gx, Z - s.gz); if (s.failed || d > s.reach) continue; if (!s.on) return 'site ' + s.id; if (!peek) stream(s, eng().camera.position); if (s.wait) return 'stones of ' + s.id; } });
  (window.__frameFX || (window.__frameFX = [])).push((t, camera, player, dayness, light) => {
    fading(t); if (B.off || !window.__regions || !window.__siteCols || (tick++ & 7)) return;
    B.stats.tri = Math.round(tri / 8); tri = 0; const q = light.sun; U.uDayT.value = tracedHour(q); U.uLite.value = q[1] > 0.03 ? 1 : 0;
    if (window.__lv) { const u = window.__lv.U, o = B.openAt(player.x, player.z), k = o < 0 ? 1 : Math.min(1, o + 0.022); u[16] = player.x; u[17] = player.y + 1; u[18] = player.z; u[19] += (k - u[19]) * 0.4; }
    for (const s of B.sites.values()) { const d = Math.hypot(player.x - s.gx, player.z - s.gz);
      if (!s.on) { if (d < s.reach && !s.busy && !s.failed) start(s).catch((e) => { console.warn('baked site', s.id, e); s.busy = false; s.failed = true; if (window.__avenue && __avenue.guests) __avenue.guests(s.id, null); if (window.__builtSites) window.__builtSites.delete('x' + s.id); }); continue; }
      if (d > s.reach + 1500) stop(s); else { stream(s, window.__lodAt || camera.position); tiles(s, player.x, player.z); } }
  });
})();

// the parts kit of the towns and villages uses the same drawing
// The houses of the towns: parts made stone by stone with their light traced beforehand (tools in game-source/town-kit), drawn many times.
// A place hands over a list of { k: 'lime_f0', x, y, z, r, a, b, tilt, c }: middle of the front on the ground, turn, stretch along the street and back, rise along the street, tint.
// Four steps of detail by distance: every stone, the same made simpler, a plain shape, a box (or, where a part has a fourth list, that thin shape: walls and tombs seen across a valley). The arrays on the graphics chip are shared by all places.
(() => {
  if (typeof document === 'undefined') return; // baked.js, which holds this file, is also its own worker
  if (window.__townKit) return; const B = window.__baked && window.__baked.kit; if (!B) return;
  const sets = new Map(), geos = new Map(), places = new Map(); let mat = null, THREE, boxGeo = null;
  const load = (set) => { let s = sets.get(set); if (!s) { s = { users: 0 }; sets.set(set, s); const ctl = new AbortController(), timer = setTimeout(() => { console.warn('town file given up after 180 s', set); window.__faults?.note('town file timed out: ' + set); ctl.abort(); }, 180000); s.wait = fetch(B.abs(`town/${set}.txt?v=${VERSION}`), { signal: ctl.signal }).then((r) => { if (!r.ok) throw Error('town/' + set + ' ' + r.status); return r.blob(); }).finally(() => clearTimeout(timer)).then(async (b) => { const t = new Uint8Array(await b.arrayBuffer()), at = [0]; for (let i = t.indexOf(10); i >= 0; i = t.indexOf(10, i + 1)) at.push(i + 1); at.push(t.length + 1); s.line = (i) => b.slice(at[i], at[i + 1] - 1).text(); s.parts = JSON.parse(await s.line(0)); /* the packed lines stay with the browser, not in the page's memory */ }).catch((e) => { sets.delete(set); throw e; }); } return s.wait; };
  const VERSION = 2, PARTS = // doors and stalls of the parts with a front, known before anything is loaded
{"bas_f0":{"door":null,"stalls":[-3.55,1.3],"top":3.05},"bas_f1":{"door":2.4,"stalls":[-3.4],"top":3.05},"bas_f2":{"door":null,"stalls":[1,4],"top":3.05},"bas_f3":{"door":-2,"stalls":[1.3],"top":5.8},"bas_f4":{"door":-1.9,"stalls":[],"top":3.15},"bas_f5":{"door":1.6,"stalls":[],"top":5.8},"bas_f6":{"door":0,"stalls":[],"top":2.9},"bas_f7":{"door":2.9,"stalls":[],"top":3.3},"bas_b0":{"door":-1,"stalls":[],"top":2.8},"bas_b1":{"door":1.8,"stalls":[],"top":2.95},"bas_b2":{"door":-2.2,"stalls":[],"top":5.55},"bas_w0":{"door":-0.1,"stalls":[],"top":2.65},"bas_w1":{"door":-1.2,"stalls":[],"top":2.8},"bas_u0":{"door":-1,"stalls":[],"top":2.3},"city_f0":{"door":null,"stalls":[-1.65,1.3],"top":5.8},"city_f1":{"door":2.4,"stalls":[-1.4],"top":null},"city_f2":{"door":null,"stalls":[1,4],"top":3.05},"city_f3":{"door":-2,"stalls":[3.1],"top":null},"city_f4":{"door":-1.9,"stalls":[],"top":3.15},"city_f5":{"door":1.6,"stalls":[],"top":null},"city_f6":{"door":0,"stalls":[],"top":2.9},"city_f7":{"door":2.9,"stalls":[],"top":null},"city_b0":{"door":-1,"stalls":[],"top":2.8},"city_b1":{"door":1.8,"stalls":[],"top":2.95},"city_b2":{"door":-2.2,"stalls":[],"top":5.55},"city_w0":{"door":-0.1,"stalls":[],"top":2.65},"city_w1":{"door":-1.2,"stalls":[],"top":2.8},"city_u0":{"door":-1,"stalls":[],"top":2.3},"lime_f0":{"door":null,"stalls":[-1.65,3.3],"top":5.8},"lime_f1":{"door":2.4,"stalls":[-1.4],"top":3.05},"lime_f2":{"door":null,"stalls":[1,4],"top":3.05},"lime_f3":{"door":-2,"stalls":[3.1],"top":5.8},"lime_f4":{"door":-1.9,"stalls":[],"top":3.15},"lime_f5":{"door":1.6,"stalls":[],"top":5.8},"lime_f6":{"door":0,"stalls":[],"top":2.9},"lime_f7":{"door":2.9,"stalls":[],"top":3.3},"lime_b0":{"door":-1,"stalls":[],"top":2.8},"lime_b1":{"door":1.8,"stalls":[],"top":2.95},"lime_b2":{"door":-2.2,"stalls":[],"top":5.55},"lime_w0":{"door":-0.1,"stalls":[],"top":2.65},"lime_w1":{"door":-1.2,"stalls":[],"top":2.8},"lime_u0":{"door":-1,"stalls":[],"top":2.3},"m_m0":{"door":0,"stalls":[],"top":2.6},"mud_f0":{"door":null,"stalls":[-3.55,3.3],"top":3.05},"mud_f1":{"door":2.4,"stalls":[-1.4],"top":3.05},"mud_f2":{"door":null,"stalls":[1,4],"top":3.05},"mud_f3":{"door":-2,"stalls":[1.3],"top":5.8},"mud_f4":{"door":-1.9,"stalls":[],"top":3.15},"mud_f5":{"door":1.6,"stalls":[],"top":5.8},"mud_f6":{"door":0,"stalls":[],"top":2.9},"mud_f7":{"door":2.9,"stalls":[],"top":3.3},"mud_b0":{"door":-1,"stalls":[],"top":2.8},"mud_b1":{"door":1.8,"stalls":[],"top":2.95},"mud_b2":{"door":-2.2,"stalls":[],"top":5.55},"mud_w0":{"door":-0.1,"stalls":[],"top":2.65},"mud_w1":{"door":-1.2,"stalls":[],"top":2.8},"mud_u0":{"door":-1,"stalls":[],"top":2.3}}
  ;
  // ---- one part at one level: shared buffers, and a geometry for each of the four lights
  function geometry(k, l) {
    const id = k + l, g = geos.get(id); if (g) return g; const [set, nm] = k.split('_'), S = sets.get(set), q = S.parts[nm], [n, i, line] = q.l[l], G = { set, n: 0, turns: [] }; geos.set(id, G);
    G.wait = i ? S.line(line).then((text) => B.unpack('part', { text, n, ni: i })).then((o) => { if (l === 2 && window.__way && (set === 'p' || k === 'm_s0')) { const a = new Int16Array(o.a.buffer), P = new Float32Array(n * 3); for (let v = 0; v < n; v++) for (let j = 0; j < 3; j++) P[v * 3 + j] = a[v * 6 + j] * q.sc + q.org[j]; G.shape = __way.shapeOf(P, o.I); }
      const drop = (a) => { const f = function () { this.array = new this.array.constructor(0); }; a.onUpload ? a.onUpload(f) : (a.onUploadCallback = f); return a; };
      const a = drop(new THREE.InterleavedBuffer(new Int16Array(o.a.buffer), 6)), b = drop(new THREE.InterleavedBuffer(new Int8Array(o.b.buffer), 8)), t = drop(new THREE.BufferAttribute(o.c, 4, true)), ix = drop(new THREE.BufferAttribute(n < 65536 ? new Uint16Array(o.I) : o.I, 1));
      for (let k = 0; k < 4; k++) { const g = new THREE.BufferGeometry(), li = drop(new THREE.InterleavedBuffer(o['l' + k], 8)), at = (nm, buf, c, off, norm) => g.setAttribute(nm, new THREE.InterleavedBufferAttribute(buf, c, off, norm)); at('position', a, 3, 0, false); at('aL', a, 1, 3, false); at('aUV', a, 2, 4, false); at('normal', b, 3, 0, true); at('aG', b, 3, 4, true); g.setAttribute('aT', t); at('aS', li, 4, 0, true); at('aW', li, 2, 4, true); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9); G.turns.push(g); }
      G.n = i; if (l === 1) G.under = { P: window.__ground.up(new Int16Array(o.a.buffer), o.I, 6, (1.2 - S.parts[nm].org[1]) / S.parts[nm].sc) }; }) /* doorsteps, benches, goods: what one can step on */.catch((e) => { geos.delete(id); console.warn('town part', id, e); }) : Promise.resolve(); return G; }
  function box() { // a plain block, 1 x 1 x 1, for houses far away
    if (boxGeo) return boxGeo; const P = [], N = [], I = [], F = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]]; F.forEach((n, f) => { const u = n[1] ? [1, 0, 0] : [-n[2], 0, n[0]], v = n[1] ? [0, 0, 1] : [0, 1, 0], o = P.length / 3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(...n.map((c, i) => (c + a * u[i] + b * v[i]) / 2)); N.push(...n); } const c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], s = c[0] * n[0] + c[1] * n[1] + c[2] * n[2] > 0; I.push(...(s ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]).map((i) => i + o)); });
    const g = boxGeo = new THREE.BufferGeometry(), n = P.length / 3, fill = (v) => { const a = []; for (let i = 0; i < n; i++) a.push(...v); return a; }, at = (k, a, c) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, c)); at('position', P, 3); at('normal', N, 3); at('aL', fill([3]), 1); at('aUV', P.flatMap((v, i) => i % 3 ? [] : [v * 3000, P[i + 1] * 3000]), 2); at('aG', fill([0, 0, 0]), 3); at('aT', fill([1, 1, 1, 0.8]), 4); at('aS', fill([0.24, 0.3, 0.3, 0.24]), 4); at('aW', fill([0, 1]), 2); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9); return g; }

  // A mezuzah on the right post as one enters, at the start of the upper third of the doorway (Menachot 33a), in Jewish places only
  const jewish = (id) => /^jerusalem/.test(id) || ['judean', 'idumean', 'herodian'].includes([...(window.__landSites || []), ...(window.__hamlets || [])].find((s) => s.id === id)?.people);

  // ---- a place
  const K = window.__townKit = { places, stats: {}, info: (k) => PARTS[k], async place(id, list, stand) { // stand: people who stand about, drawn by avenue.js. Resolves when the houses can be drawn
      if (!list.length) return;
      THREE = window.THREE; K.drop(id); const P = { list, meshes: new Map(), root: new THREE.Group(), on: false, tick: 0 }; places.set(id, P); P.root.name = 'town ' + id; P.root.matrixAutoUpdate = false; B.used = true;
      P.sets = [...new Set(list.map((q) => q.k.split('_')[0]))]; await Promise.all([B.textures(), ...P.sets.map(load)]); if (places.get(id) !== P) return; mat ||= B.material(null, true); for (const s of P.sets) sets.get(s).users++;
      const M = new THREE.Matrix4(), ox = Math.round(list[0].x), oz = Math.round(list[0].z); P.x = P.z = 0; const mezuzot = jewish(id); P.root.position.set(ox, 0, oz); P.skin = window.__ground.skin('town ' + id, { x: ox, z: oz }); P.root.updateMatrix(); P.root.updateMatrixWorld(true); // measured from a point in the place: far from the city the chip rounds, and walls would tremble
      for (const q of list) { const [set, nm] = q.k.split('_'), d = sets.get(set).parts[nm]; if (!d) { console.warn('no part', q.k); continue; } const a = q.a || 1, b = q.b || 1, h = q.h || 1, c = Math.cos(q.r), s = Math.sin(q.r), sc = d.sc, o = d.org, t = q.tilt || 0; // mesh axes: x goes back from the street, z against its run
        M.set(b * s, 0, -a * c, q.x - ox, 0, h, -t * a, q.y, b * c, 0, a * s, q.z - oz, 0, 0, 0, 1); q.box = new Float32Array(16); const w = d.box[1].map((v, i) => v - d.box[0][i]), y0 = -0.5, m = d.box[1].map((v, i) => (v + d.box[0][i]) / 2), top = d.h || d.box[1][1]; M.clone().multiply(new THREE.Matrix4().makeTranslation(d.deep / 2, (top + y0) / 2, m[2])).scale(new THREE.Vector3(d.deep || w[0], top - y0, Math.min(w[2], 10))).toArray(q.box);
        const door = PARTS[q.k]?.door; if (mezuzot && door != null) M.clone().multiply(new THREE.Matrix4().makeTranslation(-0.04, 1.44, 0.57 - door)).scale(new THREE.Vector3(0.03, 0.1, 0.02)).toArray(q.mezuzah = new Float32Array(16));
        q.m = new Float32Array(16); M.multiply(new THREE.Matrix4().makeTranslation(o[0], o[1], o[2])).scale(new THREE.Vector3(sc, sc, sc)).toArray(q.m); q.turn = ((Math.round(q.r / (Math.PI / 2)) % 4) + 4) % 4; q.R = Math.hypot(w[0], w[2]) / 2; q.X = q.x + (d.box[0][0] + w[0] / 2) * s * b; q.Z = q.z + (d.box[0][0] + w[0] / 2) * c * b; q.back = 'bwy'.includes(nm[0]) || nm[0] === 'u'; q.big = set === 'mtj' || /^m(t|$)/.test(set) && 'tkq'.includes(nm[0]); q.far = d.c; q.thin = !!d.l[3]; q.lod = 3; q.plain = d.deep > 0; P.x += q.X; P.z += q.Z; }
      P.list = list.filter((q) => q.m); P.most = new Map([['box', P.list.length], ['mezuzah', P.list.length]]); for (const q of P.list) for (let l = 0; l < (q.thin ? 4 : 3); l++) { const k = q.k + l + q.turn; P.most.set(k, (P.most.get(k) || 0) + 1); } // room for all of a kind from the start: a list that outgrew its mesh was made anew in mid-turn
      P.x /= P.list.length; P.z /= P.list.length; P.R = Math.max(...P.list.map((q) => Math.hypot(q.X - P.x, q.Z - P.z) + q.R));
      await Promise.all([...new Set(P.list.flatMap((q) => q.thin ? [q.k + 2, q.k + 3] : [q.k + 2]))].map((k) => geometry(k.slice(0, -1), +k.slice(-1)).wait)); if (places.get(id) !== P) return; solids(id, P); window.__scene.add(P.root); P.on = true; if (stand && stand.length && window.__avenue && __avenue.guests) __avenue.guests('town ' + id, stand); step(P, window.__threeEng.camera, true); },
    drop(id) { const P = places.get(id); if (!P) return; places.delete(id); if (P.skin) window.__ground.remove(P.skin.id); if (window.__way) __way.things('goods ' + id); if (window.__avenue && __avenue.guests) __avenue.guests('town ' + id, null); window.__scene && window.__scene.remove(P.root); for (const m of P.meshes.values()) m.dispose(); if (P.on) for (const s of P.sets) sets.get(s).users--; for (const [k, G] of geos) if (!sets.get(G.set)?.users) { for (const g of G.turns) g.dispose(); geos.delete(k); } for (const [k, s] of sets) if (s.parts && !s.users && ![...places.values()].some((Q) => Q.sets && Q.sets.includes(k))) sets.delete(k); } };
  const shapes = new Map(); // what stands about in the streets is solid (shared/way.js); the houses have their own walls
  function solids(id, P) { if (!window.__way) return; const L = []; for (const q of P.list) { const s = geos.get(q.k + 2)?.shape || shapes.get(q.k); if (!s) continue; shapes.set(q.k, s); const a = q.a || 1, b = q.b || 1, c = Math.cos(q.r), n = Math.sin(q.r); L.push({ shape: s, x: q.x, y: q.y, z: q.z, m: [b * n, -a * c, b * c, a * n] }); } __way.things('goods ' + id, L); }
  function mesh(P, key, geo, n) { let m = P.meshes.get(key); if (m && m.instanceMatrix.count >= n) return m; if (m) { P.root.remove(m); m.dispose(); }
    m = new THREE.InstancedMesh(geo, mat, Math.max(4, n)); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count * 3).fill(1), 3); m.frustumCulled = false; m.matrixAutoUpdate = false; m.matrixWorld.copy(P.root.matrixWorld); m.receiveShadow = true; m.count = 0; const u = m.userData; u.main = u.all = 0; m.onBeforeRender = (R, S, cam) => { m.count = cam === window.__threeEng.camera ? u.main : u.all; }; m.onBeforeShadow = () => { m.count = u.all; }; P.root.add(m); P.meshes.set(key, m); return m; }
  function step(P, cam, whole) { // who is drawn how: near to far, and nothing for what lies behind the camera
    const d = window.__detail ?? (B.phone ? 0.6 : 1), R0 = B.phone ? 3 + 9 * d : 8 + 12 * d, R1 = B.phone ? 20 + 34 * d : 50 + 55 * d, R2 = B.phone ? 170 + 130 * d : 420, e = cam.matrixWorld.elements, cx = e[12], cz = e[14], me = window.__lodAt || cam.position, fx = -e[8], fz = -e[10], fl = Math.hypot(fx, fz) || 1, half = Math.atan(Math.tan(cam.fov * Math.PI / 360) * Math.max(cam.aspect, 1)) + 0.42, cut = Math.cos(Math.min(half, 3)), flat = fl > 0.75, heap = new Map(); P.wait = false; let near = 0;
    for (const q of P.list) { const dx = q.X - cx, dz = q.Z - cz, D = Math.hypot(dx, dz), r0 = Math.max(0, Math.hypot(Math.max(0, Math.hypot(q.X - me.x, q.Z - me.z) - q.R), Math.max(0, Math.abs(me.y - q.y - 2) - 4))), r = q.back ? r0 * 1.7 + 3 : r0; // rooms round a court stand behind those of the street
      if (!q.under && D < q.R + 60) { const g = geos.get(q.k + 1); if (g && g.under) { q.under = true; P.skin.put(g.under, q.m); } }
      let w = r < R0 + (q.lod === 0 ? 2.5 : 0) ? 0 : r < R1 + (q.lod <= 1 ? 5 : 0) ? 1 : r < R2 + (q.lod <= 2 ? 12 : 0) ? 2 : 3; if (w === 3 && q.big && !q.thin) w = 2; q.lod = w; if (w === 3 && !q.plain && !q.thin) continue;
      if (r < 420 && !geometry(q.k, 1).turns.length) P.wait = true; if (r < R0 + 45 && !geometry(q.k, 0).turns.length) P.wait = true; let l = w; if (l < 3) { while (l < 2 && !geos.get(q.k + l)?.turns.length) l++; }
      const seen = D < q.R + 6 || !flat || (dx * fx + dz * fz) / (D * fl) > cut - (q.R + 2) / D, put = (key, geo, main) => { let h = heap.get(key); if (!h) heap.set(key, h = { geo, a: [], b: [] }); h[main ? 'a' : 'b'].push(q); };
      if (q.mezuzah && seen && r < 25) put('mezuzah', box(), true);
      if (l === 3 && q.thin) { const g = geos.get(q.k + 3); if (seen && g?.turns.length) put(q.k + 3 + q.turn, g.turns[q.turn], true); continue; }
      if (l === 3) { if (seen) put('box', box(), true); continue; } if (l === 0) { if (seen) put(q.k + 0 + q.turn, geos.get(q.k + 0).turns[q.turn], true); near++; const g = geos.get(q.k + 1); if (g?.turns.length) put(q.k + 1 + q.turn, g.turns[q.turn], false); continue; }
      const g = geos.get(q.k + l); if (g?.turns.length && (seen || r < 60)) put(q.k + l + q.turn, g.turns[q.turn], seen); }
    let tri = 0; for (const [key, m] of P.meshes) if (!heap.has(key)) { m.visible = false; m.userData.main = m.userData.all = 0; }
    for (const [key, h] of heap) { const L = h.a.concat(h.b), m = mesh(P, key, h.geo, P.most.get(key) || L.length), bx = key === 'box', mz = key === 'mezuzah', u = m.userData; m.visible = true; u.main = h.a.length; u.all = L.length; m.castShadow = !bx && !mz && !'03'.includes(key[key.length - 2]); tri += h.a.length * h.geo.index.count / 3; let same = u.was && u.was.length === L.length && L.every((q, i) => u.was[i] === q); if (same) continue; u.was = L; const A = m.instanceMatrix.array, C = m.instanceColor.array; L.forEach((q, i) => { A.set(mz ? q.mezuzah : bx ? q.box : q.m, i * 16); const c = mz ? [0.3, 0.19, 0.11] : q.c || [1, 1, 1], f = bx && q.far ? q.far : [1, 1, 1]; for (let j = 0; j < 3; j++) C[i * 3 + j] = c[j] * f[j]; }); m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }
    if (near !== P.near) { P.near = near; window.__threeEng.renderer.shadowMap.needsUpdate = true; } K.stats = { tri: Math.round(tri), near, meshes: heap.size }; }
  // Who is drawn how is asked anew after a step of 0.6 m or a turn of 5 degrees (the view is taken 24 degrees wider than it is), and every twelfth picture
  function still(P, cam) { const e = cam.matrixWorld.elements, me = window.__lodAt || cam.position, v = P.v ||= { n: 99 }, d = window.__detail;
    if (!P.wait && v.n++ < 11 && v.d === d && v.fov === cam.fov && (v.x - e[12]) ** 2 + (v.y - e[13]) ** 2 + (v.z - e[14]) ** 2 < 0.36 && (v.X - me.x) ** 2 + (v.Y - me.y) ** 2 + (v.Z - me.z) ** 2 < 0.36 && v.fx * e[8] + v.fy * e[9] + v.fz * e[10] > 0.9962) return true;
    v.n = 0; v.d = d; v.fov = cam.fov; v.x = e[12]; v.y = e[13]; v.z = e[14]; v.X = me.x; v.Y = me.y; v.Z = me.z; v.fx = e[8]; v.fy = e[9]; v.fz = e[10]; return false; }
  (window.__areaBusy ||= []).push((X, Z, peek) => { for (const [id, P] of places) if (!P.on) { if (Math.hypot(X - P.list[0].x, Z - P.list[0].z) < 1500) return 'houses of ' + id; } else if (Math.hypot(X - P.x, Z - P.z) < P.R + 400) { if (!peek) step(P, window.__threeEng.camera); if (P.wait) return 'stones of ' + id; } });
  (window.__frameFX || (window.__frameFX = [])).push((t, camera) => { for (const [id, P] of places) if (P.on) { if (window.__builtSites && __builtSites.has(id)) P.built = true; else if (P.built) { K.drop(id); continue; } const far = Math.hypot(camera.position.x - P.x, camera.position.z - P.z) - P.R; if (far > 500 && (P.tick++ & 15)) continue; if (still(P, camera)) continue; step(P, camera); } });
})();
// A household's lot, built of town kit parts: rooms on the street, a court with a wing on one side and a wall on the other, rooms at the back.
// lot(at, r, w, dp, ground, rnd, { fam, shop, tint, front }): at(a, b) gives game x and z, a along the street and b back from it; r is the turn, w the width, dp the depth.
// Where the lot is too shallow for back rooms the court stays open, and is shared with the lot behind it. Returns { parts, door }.
(() => {
  if (typeof document === 'undefined' || !window.__townKit || window.__townKit.lot) return;
  window.__townKit.lot = (at, r, w, dp, ground, rnd, { fam, shop = 0, high = 0.4, tint = null, front = '' }) => {
    const parts = [], W = w / 2, F = 5.6, B = 4.4, back = dp >= F + B + 1.6, cl = dp - F - (back ? B : 0), side = rnd(1) < 0.5 ? -1 : 1, v = 0.93 + 0.13 * rnd(2), c = tint || [v, v * (0.985 + 0.02 * rnd(3)), v * (0.95 + 0.05 * rnd(4))];
    const y = (a, b) => ground(...at(a, b)), put = (nm, a, b, q, h, ka = 1, rise = 0, f = fam, col = c) => { const [x, z] = at(a, b); parts.push({ k: f + '_' + nm, x, y: h, z, r: r + q * Math.PI / 2, a: ka, b: 1, tilt: rise, c: col }); };
    const yc = y(0, -0.9), rise = Math.max(-0.07, Math.min(0.07, (y(W, -0.9) - y(-W, -0.9)) / w)), two = rnd(5) < high;
    const nm = front || (rnd(6) < shop ? (two ? ['f0', 'f3'] : ['f1', 'f2'])[rnd(7) < 0.5 ? 0 : 1] : two ? 'f5' : ['f4', 'f6', 'f7'][Math.floor(rnd(7) * 3)]), info = window.__townKit.info(fam + '_' + nm);
    put(nm, 0, 0, 0, yc + 0.02, w / 10, rise);
    if (info.top && rnd(8) < 0.36) { const a = (rnd(9) < 0.5 ? -1 : 1) * (W - 2.7); put('u0', a, 1.9, 0, yc + 0.02 + info.top + rise * a, 1, rise); }
    if (cl > 1.5) { const m = F + cl / 2, yw = (yc + y(0, F + cl)) / 2; put('w' + (rnd(10) < 0.5 ? 0 : 1), side * (W - 3.4), m, side > 0 ? 1 : 3, yw, cl / 5.4); put('y0', -side * (W - 0.45), m, side > 0 ? 3 : 1, yw, cl / 5.4);
      const q = rnd(11), a = -side * W * 0.38; if (q < 0.6) put(q < 0.3 ? 'oven' : q < 0.45 ? (fam === 'city' && shop && /f[0-3]/.test(nm) ? 'donkey' : 'mill') : 'trough', a, m, Math.floor(rnd(12) * 4), y(a, m), 1, 0, 'p', null); }
    if (back) put('b' + (rnd(13) < 0.3 ? 2 : rnd(14) < 0.5 ? 0 : 1), 0, dp - B, 0, y(0, dp - B), w / 10);
    let door = null; if (info.door != null) { const [x, z] = at(info.door * w / 10, -0.05); door = { x, y: yc + rise * info.door * w / 10, z, nx: -Math.sin(r), nz: -Math.cos(r) }; }
    return { parts, door };
  };
})();

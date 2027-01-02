// The wild land near the player: ledged hills, layered ground, scanned rocks, terrace walls stone by stone, shrubs and grass.
// Light is traced beforehand (bake/kit.py, nplants.py, horizon.py): into every point of the stones and leaves, and the shadow of the hills over the whole land.
// terrain_regions.js calls createWild() and keeps the 30 m land; this file adds what the eye sees closer than that.
// Axes: 1 unit = 1 m, +X north, +Z east. Scans: Poly Haven (CC0), packed in wild.pack.txt.
(function () {
'use strict';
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
// LOD pools rewrite a contiguous prefix each time. Never transfer the unused
// capacity, and replace pending ranges if a mesh was culled before upload.
function publishInstances(mesh, count, extra) {
  mesh.count = count;
  mesh.visible = count > 0;
  if (!count) return;
  const update = attribute => {
    attribute.clearUpdateRanges();
    attribute.addUpdateRange(0, count * attribute.itemSize);
    attribute.needsUpdate = true;
  };
  update(mesh.instanceMatrix);
  if (mesh.instanceColor) update(mesh.instanceColor);
  if (extra) update(extra);
}
const PH = matchMedia('(pointer: coarse)').matches;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (a, b) => { let h = Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663); h = Math.imul(h ^ (h >>> 15), 2654435761); h ^= h >>> 13; h = Math.imul(h, 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function noise(x, z) { const i = Math.floor(x), k = Math.floor(z); let u = x - i, v = z - k; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); return lerp(lerp(hash(i, k), hash(i + 1, k), u), lerp(hash(i, k + 1), hash(i + 1, k + 1), u), v); }

// the stones, plants and ground pictures (8 MB) come after the city is on screen, so they never hold up the start
const shown = new Promise((ok) => { const el = document.getElementById('load'), t = setInterval(() => { if (!el || el.hidden || window.__arriving) { clearInterval(t); ok(); } }, 400); });
// The software renderer never creates terrain. It needs no landscape pack.
const loadPack = () => shown.then(() => { const ctl = new AbortController(), timer = setTimeout(() => { console.warn('wild pack given up after 180 s'); window.__faults?.note('wild pack timed out'); ctl.abort(); }, 180000); return fetch('wild.pack.txt?v=110', { signal: ctl.signal }).then((r) => { if (!r.ok) throw Error('wild.pack ' + r.status); return r.text(); }).finally(() => clearTimeout(timer)); }).then((t) => {
  const n = t.indexOf('\n'), head = JSON.parse(t.slice(0, n)), u = packBytes(t.slice(n + 1));
  const img = (k) => createImageBitmap(new Blob([u.subarray(head[k][0], head[k][0] + head[k][1])], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  return { head, u, img }; });


// ---------- shared by the land and the sky ----------
window.__noiseTex = () => { if (window.__nz) return window.__nz; const T = window.THREE, d = new Uint8Array(256 * 256 * 4); for (let i = 0; i < d.length; i++) d[i] = hash(i, 77) * 256;
  const t = window.__nz = new T.DataTexture(d, 256, 256); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; };
const NOISE = (f) => `float ${f}(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return textureLod(uNz, (i + f + 0.5) / 256.0, 0.0).r; }`; // one read in place of four hashes
const LAYERS = window.__wildLayers = { uNz: { value: null }, uGD: { value: null }, uGN: { value: null }, uOn: { value: 0 }, uCT: { value: null }, uCo: { value: [1e9, 1e9, 1] } }; // the scanned ground and stone

const stair = (y, p, a, b) => { const q = y / p, f = q - Math.floor(q); return p * ((f < a ? f * b / a : b + (1 - b) * (f - a) / (1 - a)) - f); };
function ledges(x, z, h, s, ax) {
  const n1 = noise(x / 85, z / 85), n2 = noise(x / 21 + 9, z / 21), n3 = noise(x / 5.3, z / 5.3 + 4), arid = ss(3500, 9000, ax); let d = (n3 - 0.5) * 0.35 + (n2 - 0.5) * 0.8 * ss(0.03, 0.2, s);
  if (arid > 0) { const y = h + (n1 - 0.5) * 9 + (n2 - 0.5) * 3.5, k = ss(0.12, 0.42, s), gul = 1 - Math.abs(2 * noise(x / 62 + 31, z / 62 + 7) - 1); // chalk and flint beds, cut by gullies
    d += arid * (k * (0.95 * stair(y, 15, 0.84, 0.26) + 0.8 * stair(y + n3 * 1.2, 3.4, 0.76, 0.22)) - 5 * gul * gul * gul * ss(0.08, 0.5, s)); }
  if (arid < 1) { const y = h + (n1 - 0.5) * 3 + (n2 - 0.5) * 0.9, k = ss(0.07, 0.22, s) * (0.35 + 0.65 * ss(0.35, 0.6, noise(x / 140 + 5, z / 140))); d += (1 - arid) * k * stair(y, 2.6, 0.84, 0.2); } // the farmers' terraces and the limestone's own steps
  return d; }
window.__wildLedges = ledges; // the open land inside the city's square has the same steps (land/outskirts.js)

window.createWild = function createWild(THREE, grp, api) {
  const { T, S, ST, tiles, blend, outside, toData, toGame, tint, sites, vegCircles, seaAt } = api, EA = (x, z) => api.east(z - api.anchor.z, api.anchor.x - x); // EA: how far into the dry east

  // ---------- height: the measured land, rounded between its 30 m points, with the ledges the satellite cannot see ----------
  const at = { b: 0, c: 0, s: 0 };                    // straight and rounded height (m), slope
  function slopes(h) {                                // on a tile's edge only along the edge, so neighbours agree
    const o = new Float32Array(S * S), g = (i, j, d) => (h[i] - h[j]) / (10 * d * ST);
    for (let r = 0; r < S; r++) for (let q = 0; q < S; q++) { const i = r * S + q, ex = q === 0 || q === S - 1, ez = r === 0 || r === S - 1;
      o[i] = Math.hypot(ex ? 0 : g(i + 1, i - 1, 2), ez ? 0 : g(i + S, i - S, 2)); }
    return o; }
  const cr = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  function sample(gx, gz) {
    const x = gz - api.anchor.z, z = api.anchor.x - gx, ix = Math.floor(x / T), iz = Math.floor(z / T), t = tiles.get(ix + '_' + iz); if (!t || !t.h) return false;
    const c = (x - ix * T) / ST, r = (z - iz * T) / ST, c0 = Math.min(S - 2, c | 0), r0 = Math.min(S - 2, r | 0), u = c - c0, v = r - r0, h = t.raw, i = r0 * S + c0, s = t.sl;
    at.b = ((h[i] * (1 - u) + h[i + 1] * u) * (1 - v) + (h[i + S] * (1 - u) + h[i + S + 1] * u) * v) / 10;
    at.s = (s[i] * (1 - u) + s[i + 1] * u) * (1 - v) + (s[i + S] * (1 - u) + s[i + S + 1] * u) * v;
    const row = (k) => { const b = h[k], d = h[k + 1]; return cr(c0 ? h[k - 1] : 2 * b - d, b, d, c0 < S - 2 ? h[k + 2] : 2 * d - b, u); };
    const p1 = row(i), p2 = row(i + S); at.c = cr(r0 ? row(i - S) : 2 * p1 - p2, p1, p2, r0 < S - 2 ? row(i + 2 * S) : 2 * p2 - p1, v) / 10;
    return true; }
  // roads by squares of 64 m; distance up to 40 m
  const ROADS = [...sites.roads]; if (typeof roadEast === 'function') { const g = []; for (let z = 132; z <= 1572; z += 6) g.push([roadEast(z), 0, z]); ROADS.push({ id: 'r_kidron', game: g }); const b = []; for (let x = -925; x <= 320; x += 15) b.push([x, 0, 333 + 1.1 * Math.sin(x * 0.05) + 0.6 * Math.sin(x * 0.17)]); ROADS.push({ id: 'r_brook', game: b }); } // the way from the eastern gate over the Kidron to the Mount of Olives
  const RD = 40, roads = new Map(), HALF = { r_brook: 1.7, r_scopus: 1.5, r_bethphage: 1.4, r_engedi: 1.5, r_gophna: 1.7, r_herodium: 2 };
  for (const r of ROADS) for (let i = 0; i + 1 < r.game.length; i++) { const a = r.game[i], b = r.game[i + 1], q = (v) => Math.floor(v / 64), e = [a[0], a[2], b[0], b[2], HALF[r.id] || 2.5];
    for (let u = q(Math.min(a[0], b[0]) - RD); u <= q(Math.max(a[0], b[0]) + RD); u++) for (let w = q(Math.min(a[2], b[2]) - RD); w <= q(Math.max(a[2], b[2]) + RD); w++) { const k = u * 8192 + w; let L = roads.get(k); if (!L) roads.set(k, L = []); L.push(e); } }
  function roadDist(x, z) { const L = roads.get(Math.floor(x / 64) * 8192 + Math.floor(z / 64)); let m = RD; if (L) for (const e of L) { const ux = e[2] - e[0], uz = e[3] - e[1], t = clamp(((x - e[0]) * ux + (z - e[1]) * uz) / (ux * ux + uz * uz || 1)), d = Math.hypot(x - e[0] - t * ux, z - e[1] - t * uz) - e[4]; if (d < m) m = d; } for (const p of window.__landPatches || []) if (p.bare && Math.abs(x - p.x) < p.hw && Math.abs(z - p.z) < p.hd) m = Math.min(m, p.bare(x, z)); return m; } // from the road's edge, or from the trodden lanes of a site (bare: metres to the nearest one)
  // built places keep the plain land they were measured on
  const built = new Map(); for (const [x, z, r] of vegCircles()) { const R = r + 70, q = (v) => Math.floor(v / 256); for (let u = q(x - R); u <= q(x + R); u++) for (let w = q(z - R); w <= q(z + R); w++) { const k = u * 8192 + w; if (!built.has(k)) built.set(k, []); built.get(k).push([x, z, r]); } }
  function wildness(x, z) { const L = built.get(Math.floor(x / 256) * 8192 + Math.floor(z / 256)); let m = 1; if (L) for (const [a, b, r] of L) m = Math.min(m, ss(r + 5, r + 65, Math.hypot(x - a, z - b))); return m; }
  const inPlace = (x, z) => { const L = built.get(Math.floor(x / 256) * 8192 + Math.floor(z / 256)); if (L) for (const [a, b, r] of L) if ((x - a) ** 2 + (z - b) ** 2 < r * r) return true; return false; };
  let road = RD;                                       // distance found by the last height()
  const OL = () => window.__outskirts, inOpen = (x, z) => !!OL() && OL().open(x, z); window.__landZero = api.yOff;
  function height(gx, gz) {
    if (outside(gx, gz) === 0 && OL()) { road = roadDist(gx, gz); return OL().edge(gx, gz) > -9 ? OL().land(gx, gz) : window.cityHeight(gx, gz) - 4; } // inside the city's square: its open land, and under the streets out of sight
    const h = natural(gx, gz); return h == null || !OL() ? h : OL().shape(gx, gz, h, natural); }
  function natural(gx, gz) {
    if (!sample(gx, gz)) return null; let h = at.b; road = roadDist(gx, gz);
    const lv = h + api.yOff - seaAt(gx, gz), w = wildness(gx, gz) * ss(1, 9, lv);
    if (w > 0) { h += (at.c - at.b) * w; const m = w * ss(1.5, 16, road); if (m > 0) h += m * ledges(gx, gz, at.c, at.s, EA(gx, gz)); }
    h = api.patched(gx, gz, h);
    return blend(gx, gz, h); }

  // ---------- the shadow of the hills and the sky they leave open, traced beforehand for every 90 m of the land in 8 directions ----------
  const HN = 128, HD = new Uint8Array(HN * HN * 4), sunU = { uHT: { value: new THREE.DataTexture(HD, HN, HN) }, uHo: { value: new THREE.Vector3(0, 0, 1) }, uSun: { value: new THREE.Vector2(1, 1) } };
  { const t = sunU.uHT.value; t.minFilter = t.magFilter = THREE.LinearFilter; for (let i = 0; i < HD.length; i += 4) HD[i + 1] = 255; t.needsUpdate = true; }
  let hor = null, horAt = null; // horizon as sqrt(angle / 60 deg)
  function hills(az, px, pz) { // the part round the player, for the sun's present direction
    const { w, h, A, x0, z0, st } = hor, a = clamp((az * 57.2958 - 60) / 240 * 7, 0, 6.999), j = a | 0, f = a - j, [dx, dz] = toData(px, pz), cx = Math.round((dx - x0) / st) - HN / 2, cz = Math.round((dz - z0) / st) - HN / 2;
    for (let r = 0; r < HN; r++) for (let q = 0; q < HN; q++) { const X = clamp(cx + q, 0, w - 1), Z = clamp(cz + r, 0, h - 1), i = (Z * w + X) * 9, o = (r * HN + q) * 4, [gx, gz] = toGame(x0 + (cx + q) * st, z0 + (cz + r) * st), out = ss(0, 300, outside(gx, gz)) * ss(-20, 0, Math.min(cx + q, cz + r, w - 1 - cx - q, h - 1 - cz - r));
      HD[o] = (A[i + j] * (1 - f) + A[i + j + 1] * f) * out; HD[o + 1] = 255 - (255 - A[i + 8]) * out; }
    sunU.uHT.value.needsUpdate = true; const [ox, oz] = toGame(x0 + (cx - 0.5) * st, z0 + (cz - 0.5) * st); sunU.uHo.value.set(ox, oz, 1 / (HN * st)); horAt = [az, px, pz]; }
  const PASS = (v) => ss(-0.022, 0.022, v);
  function sunAt(sun, px, pz) { // how much of the sun reaches the player over the hills; the engine dims its lamp by this
    if (!hor || sun[1] <= 0) { sunU.uSun.value.set(1, -1); return 1; } let az = Math.atan2(sun[2], sun[0]); if (az < 0) az += 6.2832; const el = Math.asin(Math.min(1, sun[1]));
    if (!horAt || Math.abs(az - horAt[0]) > 0.012 || Math.hypot(px - horAt[1], pz - horAt[2]) > 1500) hills(az, px, pz);
    const o = sunU.uHo.value, u = (pz - o.y) * o.z * HN - 0.5, v = (o.x - px) * o.z * HN - 0.5, i = clamp(u | 0, 0, HN - 2), k = clamp(v | 0, 0, HN - 2), a = u - i, b = v - k, g = (q, r) => HD[(r * HN + q) * 4] / 255, m = (g(i, k) * (1 - a) + g(i + 1, k) * a) * (1 - b) + (g(i, k + 1) * (1 - a) + g(i + 1, k + 1) * a) * b;
    const S = Math.max(0.04, PASS(el - m * m * 1.0472)); sunU.uSun.value.set(S, el); return S; }
  const HILL = `uniform sampler2D uHT; uniform vec3 uHo; uniform vec2 uSun; vec2 hillLight(vec2 p){ vec2 h = textureLod(uHT, vec2(p.y - uHo.y, uHo.x - p.x) * uHo.z, 0.0).rg; return vec2(uSun.y < 0.0 ? 1.0 : smoothstep(-0.022, 0.022, uSun.y - h.r * h.r * 1.0472) / uSun.x, 0.3 + 0.7 * h.g); }\n`; // x: sun, against the lamp already dimmed at the player; y: sky

  // ---------- two rings of finer ground round the player, cut out of the coarser land under them ----------
  const U = window.__wildU = { uBounce: { value: new THREE.Color() }, uVeg: window.__veg || (window.__veg = { value: 0.5 }), ...LAYERS, ...sunU };
  U.uRing = { value: new THREE.Vector4(1e9, 1e9, 1e9, 1e9) }; const groundMat = groundMaterial(), farMat = groundMaterial(true); // farMat: the coarse open land of the city's square, wherever the rings do not reach
  class Ring {
    constructor(cell, n, snap, band) { Object.assign(this, { cell, n, snap, band, m: n + 1, on: false, job: null, half: cell * n / 2 }); const c = this.m * this.m;
      this.F = new Float32Array(c).fill(NaN); this.D = new Float32Array(c); this.F2 = new Float32Array(c); this.D2 = new Float32Array(c); this.cx = this.cz = 1e9;
      const g = this.g = new THREE.BufferGeometry(), at2 = (n2, A, nz) => new THREE.BufferAttribute(new A(c * n2), n2, nz).setUsage(THREE.DynamicDrawUsage);
      g.setAttribute('position', at2(3, Float32Array)); g.setAttribute('normal', at2(4, Int8Array, true)); g.setAttribute('color', at2(4, Uint8Array, true)); g.setAttribute('aW', at2(4, Uint8Array, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(n * n * 6), 1));
      this.B = { p: new Float32Array(c * 3), n: new Int8Array(c * 4), c: new Uint8Array(c * 4), w: new Uint8Array(c * 4) };
      const o = this.mesh = new THREE.Mesh(g, groundMat); o.frustumCulled = false; o.receiveShadow = true; o.castShadow = !PH && cell < 3; o.visible = false; o.matrixAutoUpdate = false; o.renderOrder = 0.5; grp.add(o); } // drawn after what stands on it, so ground under paving and houses costs nothing
    has(x, z, m = 0) { return this.on && Math.abs(x - this.cx) <= this.half - m && Math.abs(z - this.cz) <= this.half - m; }
    y(x, z) { const u = (x - this.cx + this.half) / this.cell, v = (z - this.cz + this.half) / this.cell, i = Math.min(this.n - 1, u | 0), k = Math.min(this.n - 1, v | 0), P = this.g.attributes.position.array, q = (i * this.m + k) * 3 + 1, d = this.m * 3; return api.tri(P[q], P[q + 3], P[q + d], P[q + d + 3], v - k, u - i); }
    want(px, pz) { if (this.job) return; const s = this.snap, cx = Math.round((px - api.anchor.x) / s) * s + api.anchor.x, cz = Math.round((pz - api.anchor.z) / s) * s + api.anchor.z;
      if (this.on && Math.max(Math.abs(px - this.cx), Math.abs(pz - this.cz)) < Math.max(s, this.half * 0.12)) return; this.job = { cx, cz, i: 0, ph: 0 }; }
    drop() { this.on = this.mesh.visible = false; this.job = null; this.cx = 1e9; }
    step(until) { const J = this.job, { m, n, cell, half } = this; if (!J) return false;
      if (J.ph === 0) { const di = Math.round((J.cx - this.cx) / cell), dk = Math.round((J.cz - this.cz) / cell);  // 1: heights, taking over those already known
        for (; J.i < m; J.i++) { if (performance.now() > until) return false;
          for (let k = 0; k < m; k++) { const q = J.i * m + k, i2 = J.i + di, k2 = k + dk; if (this.on && i2 >= 0 && i2 < m && k2 >= 0 && k2 < m) { this.F2[q] = this.F[i2 * m + k2]; this.D2[q] = this.D[i2 * m + k2]; continue; }
            const y = height(J.cx - half + J.i * cell, J.cz - half + k * cell); if (y == null) { this.job = null; return false; } this.F2[q] = y; this.D2[q] = road; } }
        J.ph = 1; J.i = 0; }
      const F = this.F2, B = this.B, col = this.col ||= new THREE.Color(), DIR = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]], FAR = [2, 5, 11, 22];
      for (; J.i < m; J.i++) { if (performance.now() > until) return false; const i = J.i;                          // 2: shape, colour, how much sky it sees
        for (let k = 0; k < m; k++) { const q = i * m + k, x = J.cx - half + i * cell, z = J.cz - half + k * cell; let y = F[q];
          const e = Math.min(i, k, n - i, n - k); if (e < this.band) { const c = this.coarse(x, z); if (c == null) { this.job = null; return false; } y = lerp(c, y, ss(0, this.band, e)); }
          const i0 = Math.max(0, i - 1), i1 = Math.min(n, i + 1), k0 = Math.max(0, k - 1), k1 = Math.min(n, k + 1), dx = (F[i1 * m + k] - F[i0 * m + k]) / ((i1 - i0) * cell), dz = (F[i * m + k1] - F[i * m + k0]) / ((k1 - k0) * cell), L = Math.hypot(dx, 1, dz);
          let open = 0; for (const [a, b] of DIR) { let t = 0; for (const f of FAR) { const i2 = i + a * f, k2 = k + b * f; if (i2 < 0 || k2 < 0 || i2 > n || k2 > n) break; t = Math.max(t, (F[i2 * m + k2] - y) / (f * cell * (a && b ? 1.414 : 1))); } open += 1 - t / Math.hypot(1, t); } open /= 8;
          B.p[q * 3] = i * cell - half; B.p[q * 3 + 1] = y; B.p[q * 3 + 2] = k * cell - half; B.n[q * 4] = -dx / L * 127; B.n[q * 4 + 1] = 127 / L; B.n[q * 4 + 2] = -dz / L * 127;
          const ax = z - api.anchor.z; tint(ax, Math.min(0.3, 1 - 1 / L), col, api.anchor.x - x); B.c[q * 4] = col.r * 255; B.c[q * 4 + 1] = col.g * 255; B.c[q * 4 + 2] = col.b * 255; B.c[q * 4 + 3] = 255;
          B.w[q * 4] = clamp((this.D2[q] + 3) / 23) * 255; B.w[q * 4 + 1] = open * 255; B.w[q * 4 + 2] = ss(3500, 11000, EA(x, z)) * 255; B.w[q * 4 + 3] = clamp((y - seaAt(x, z)) / 12) * 255; } }
      [this.F, this.F2] = [this.F2, this.F]; [this.D, this.D2] = [this.D2, this.D]; this.cx = J.cx; this.cz = J.cz; this.job = null; this.on = this.mesh.visible = true; this.mesh.position.set(this.cx, 0, this.cz); this.mesh.updateMatrix(); this.mesh.matrixWorldNeedsUpdate = true; // points measured from the middle: exact far from the city too
      for (const [a, b] of [['position', B.p], ['normal', B.n], ['color', B.c], ['aW', B.w]]) { this.g.attributes[a].array.set(b); this.g.attributes[a].needsUpdate = true; } this.g.boundingSphere = null;
      return true; }
    cut(r) { const { n, m, cell, half } = this, I = this.g.index.array, own = (window.__landPatches || []).some((p) => p.mesh); let j = 0, a = n, b = n, c = -1, d = -1;          // leave out the square the finer ring covers
      if (r && r.on) { a = Math.round((r.cx - r.half - this.cx + half) / cell); c = Math.round((r.cx + r.half - this.cx + half) / cell) - 1; b = Math.round((r.cz - r.half - this.cz + half) / cell); d = Math.round((r.cz + r.half - this.cz + half) / cell) - 1; }
      for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { if (i >= a && i <= c && k >= b && k <= d) continue; if (own && api.covered(this.cx - half + i * cell, this.cz - half + k * cell, this.cx - half + (i + 1) * cell, this.cz - half + (k + 1) * cell)) continue; const q = i * m + k; I[j++] = q; I[j++] = q + 1; I[j++] = q + m; I[j++] = q + 1; I[j++] = q + m + 1; I[j++] = q + m; }
      this.g.setDrawRange(0, j); this.g.index.needsUpdate = true; }
  }
  const wide = PH ? new Ring(10, 96, 30, 8) : new Ring(7.5, 160, 30, 10), fine = PH ? new Ring(2, 100, 10, 10) : new Ring(1.5, 160, 7.5, 12);
  wide.coarse = (x, z) => outside(x, z) === 0 && OL() ? OL().edge(x, z) > -9 ? OL().base(x, z) : window.cityHeight(x, z) - 4 : api.tileY(x, z); fine.coarse = (x, z) => wide.has(x, z) ? wide.y(x, z) : null;
  fine.cut(null); const holes = () => { if ((window.__landPatches || []).some((q) => q.mesh)) fine.cut(null); /* ground that a site draws itself */ api.cutTiles(wide.on ? [wide.cx - wide.half, wide.cx + wide.half, wide.cz - wide.half, wide.cz + wide.half] : null); if (wide.on) wide.cut(fine); };
  const me = [1e9, 1e9], heightAt = (x, z) => fine.has(x, z) ? fine.y(x, z) : Math.hypot(x - me[0], z - me[1]) < 40 ? (wide.has(x, z) ? wide.y(x, z) : api.tileY(x, z)) ?? height(x, z) : height(x, z); // under the player always what is drawn; far off the true height, for what is built there

  // ---------- the ground's own look: rock faces, gravel, sand and soil laid by slope, place and noise ----------
  function groundMaterial(coarse) {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: 0.5 });
    m.onBeforeCompile = (sh) => { LAYERS.uNz.value = window.__noiseTex(); Object.assign(sh.uniforms, U);
      sh.vertexShader = 'attribute vec4 aW; varying vec4 vA; varying vec3 vGW, vGN; varying vec2 vGL; flat varying vec2 vGO;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vA = aW; vGW = (modelMatrix * vec4(position, 1.0)).xyz; vGL = position.xz; vGO = modelMatrix[3].xz; vGN = normal;');
      sh.fragmentShader = `varying vec4 vA; varying vec3 vGW, vGN; varying vec2 vGL; flat varying vec2 vGO; uniform highp sampler2DArray uGD, uGN; uniform float uVeg, uOn; uniform vec3 uBounce; vec3 gNrm; float gRough, gD, gC; uniform sampler2D uCT; uniform vec3 uCo; ${HILL} ${OL() ? OL().GLSL : ''}
        uniform sampler2D uNz; ${NOISE('gNo')}
        void gAdd(inout vec4 col, inout vec3 nr, float w, float l, vec2 uv, vec2 dx, vec2 dy, vec3 a, vec3 b, float k){ // one layer: colour about 1, normal in the world
          if (w < ${PH ? '0.1' : '0.06'}) return; ${PH ? `float lod = 0.5 * log2(max(dot(dx, dx), dot(dy, dy))) + 8.6; vec3 c = textureLod(uGD, vec3(uv, l), lod).rgb;` : `float lod = 0.5 * log2(max(dot(dx, dx), dot(dy, dy))) + 9.6; bool nr1 = gD < 45.0; vec3 c = nr1 ? textureGrad(uGD, vec3(uv, l), dx, dy).rgb : textureLod(uGD, vec3(uv, l), lod - 0.6).rgb;`}
          vec3 n = vec3(0.0); if (gD < ${PH ? '40.0' : '70.0'}) n = ${PH ? 'textureLod(uGN, vec3(uv, l), lod)' : '(nr1 ? textureGrad(uGN, vec3(uv, l), dx, dy) : textureLod(uGN, vec3(uv, l), lod - 0.6))'}.xyz * 2.0 - 1.0; // relief matters only near
          w *= 0.35 + dot(c, vec3(0.8)); col += vec4(c * c * 4.0, 1.0) * w; nr += (a * n.x - b * n.y) * k * w * (1.0 - smoothstep(${PH ? '25.0, 40.0' : '45.0, 70.0'}, gD)); }
        ` + sh.fragmentShader.replace('#include <color_fragment>', `
        ${OL() ? coarse ? 'if (openLand(vGW.xz) && vGW.x > uRing.x && vGW.z > uRing.y && vGW.x < uRing.z && vGW.z < uRing.w) discard;' : 'if (inBox(vGW.xz) && !openLand(vGW.xz)) discard;' : ''}
        { vec3 N = normalize(vGN), P = vGW; float dist = length(P - cameraPosition), sl = 1.0 - N.y, big = gNo(P.xz * 0.021), mid = gNo(P.xz * 0.16 + 7.0), sm = gNo(P.xz * 0.9 + 3.0), arid = vA.z; gD = dist;
          float road = vA.x * 23.0 - 3.0, wRoad = 1.0 - smoothstep(-0.5, 0.9, road + (sm - 0.5) * 1.3 + (mid - 0.5) * 0.8);
          float rock = smoothstep(0.17, 0.30, sl + (mid - 0.5) * 0.09 + (sm - 0.5) * 0.07) * (1.0 - wRoad), scree = smoothstep(0.05, 0.16, sl + (big - 0.5) * 0.16) * (1.0 - rock);
          float sand = max(smoothstep(0.45, 0.7, big * 0.6 + mid * 0.4) * (0.35 + 0.65 * arid), 1.0 - smoothstep(0.05, 0.4, vA.w)) * (1.0 - rock) * (1.0 - 0.7 * scree);
          vec2 g = P.xz, gx = dFdx(vGL), gy = dFdy(vGL); vec3 X = vec3(1.0, 0.0, 0.0), Y = vec3(0.0, 1.0, 0.0), Z = vec3(0.0, 0.0, 1.0); vec4 c = vec4(0.0); vec3 nr = vec3(0.0);
          float flatW = (1.0 - rock);
          gAdd(c, nr, flatW * (1.0 - wRoad) * (1.0 - sand) * (1.0 - 0.75 * scree), 3.0, vGL / 3.1 + fract(vGO / 3.1), gx / 3.1, gy / 3.1, X, Z, 0.9);
          gAdd(c, nr, flatW * (1.0 - wRoad) * sand, 2.0, vGL / 4.3 + fract(vGO / 4.3), gx / 4.3, gy / 4.3, X, Z, 0.8);
          gAdd(c, nr, flatW * max(wRoad, 0.75 * scree), 1.0, vGL.yx / 2.6 + fract(vGO.yx / 2.6), gx.yx / 2.6, gy.yx / 2.6, Z, X, 1.0);
          if (rock > 0.02) { vec3 ab = pow(abs(N), vec3(7.0)); ab /= ab.x + ab.y + ab.z; vec2 u1 = vec2(vGL.y, -P.y * 1.5) / 5.2 + vec2(fract(vGO.y / 5.2), 0.0), u2 = vec2(vGL.x, -P.y * 1.5) / 5.2 + vec2(fract(vGO.x / 5.2), 0.0); vec2 a1 = dFdx(u1), b1 = dFdy(u1), a2 = dFdx(u2), b2 = dFdy(u2);
            gAdd(c, nr, rock * ab.x, 0.0, u1, a1, b1, Z, Y, 1.3); gAdd(c, nr, rock * ab.z, 0.0, u2, a2, b2, X, Y, 1.3); gAdd(c, nr, rock * ab.y, 4.0, vGL / 4.0 + fract(vGO / 4.0), gx / 4.0, gy / 4.0, X, Z, 1.1); }
          vec3 tex = c.rgb / max(c.a, 1e-3); tex = mix(vec3(1.0), tex, uOn); nr = nr / max(c.a, 1e-3) * uOn;
          float far = smoothstep(60.0, 400.0, dist); vec3 M = ${PH ? 'textureLod(uGD, vec3(g / 37.0, 4.0), 0.5 * log2(max(dot(gx, gx), dot(gy, gy))) + 3.4)' : 'textureGrad(uGD, vec3(g / 37.0, 4.0), gx / 37.0, gy / 37.0)'}.rgb; tex *= mix(vec3(1.0), M * 2.0, 0.55 * uOn); // the same stone seen wide, so far slopes are not flat colour
          vec3 base = vColor.rgb * 0.60;
          float bedY = P.y + (big - 0.5) * 9.0 + (mid - 0.5) * 2.0, bed = gNo(vec2(bedY * 0.33, 4.0)), bed2 = gNo(vec2(bedY * 1.7, 9.0));                   // beds of chalk, marl and dark flint
          vec3 stone = mix(mix(vec3(0.46, 0.40, 0.30), vec3(0.38, 0.27, 0.165), bed), vec3(0.23, 0.18, 0.13), smoothstep(0.72, 0.85, bed2) * 0.7); stone = mix(vec3(0.42, 0.39, 0.32), stone, 0.25 + 0.75 * arid); stone = mix(stone, mix(vec3(0.135, 0.122, 0.108), vec3(0.20, 0.175, 0.145), mid), smoothstep(36000.0, 38500.0, P.z) * smoothstep(101500.0, 103500.0, P.x)); /* the Golan is basalt */
          float beds = arid * smoothstep(0.02, 0.10, sl) * (0.35 + 0.9 * gNo(P.xz * 0.009 + 17.0)) * (1.0 - wRoad); base *= 1.0 - beds * (0.30 * smoothstep(0.55, 0.8, bed) + 0.20 * smoothstep(0.6, 0.85, bed2) * (1.0 - 0.75 * far)); base = mix(base, base * vec3(0.80, 0.74, 0.70), arid * smoothstep(0.5, 0.75, gNo(P.xz * 0.055 + 40.0)) * (1.0 - rock) * 0.8); /* desert pavement: dark flint */ base = mix(base, stone, max(rock * 0.9, scree * 0.35 * arid)); { float tr = smoothstep(0.55, 0.0, abs(abs(road + 1.55) - 0.75)); vec3 rc = mix(vec3(0.42, 0.33, 0.21), vec3(0.62, 0.52, 0.37), arid * 0.85) * (0.88 + 0.2 * tr + 0.12 * sm); base = mix(base, rc, wRoad * 0.88); } // trodden pale, with two worn lines
          base *= 0.86 + 0.28 * big; base = mix(base, vec3(0.62, 0.58, 0.50), (1.0 - smoothstep(0.02, 0.22, vA.w + (mid - 0.5) * 0.1)) * 0.8 * step(0.001, vA.w));
          float land = 1.0 - max(rock, wRoad), cov = land * smoothstep(0.34, 0.72, big * 0.45 + mid * 0.35 + sm * 0.2) * (1.0 - 0.9 * arid) * (1.0 - 0.6 * scree);
          vec3 veg = mix(vec3(0.115, 0.155, 0.04), vec3(0.33, 0.25, 0.115), clamp(uVeg + (mid - 0.5) * 0.7, 0.0, 1.0)); base = mix(base, veg * (0.8 + 0.4 * sm), cov * 0.72);
          float hol = smoothstep(0.25, 0.8, vA.y); base *= mix(0.80, 1.0, hol);
          gC = 1.0; { vec2 u = (P.xz - uCo.xy) * uCo.z + 0.5, e = abs(u - 0.5); if (max(e.x, e.y) < 0.5) { vec3 k = textureLod(uCT, u, 0.0).rgb; float f = 1.0 - smoothstep(0.42, 0.5, max(e.x, e.y)); gC = 1.0 - k.r * f; // the shade of stones and bushes on the soil, and the dry leaves under them
            base = mix(base, vec3(0.17, 0.12, 0.065) * (0.7 + 0.7 * sm), k.g * f * 0.75 * (0.55 + 0.45 * smoothstep(0.3, 0.6, gNo(P.xz * 6.0)))); } }
          { float gol = smoothstep(36000.0, 38500.0, P.z) * smoothstep(101500.0, 103500.0, P.x), yy = (P.y + ${(-(api.yOff)).toFixed(2)} + (big - 0.5) * 3.0 + (mid - 0.5) * 0.9) / 2.6, f = fract(yy), w = fwidth(yy); // farther off the terraces are only lines along the hill
            float k = smoothstep(${PH ? '45.0, 80.0' : '100.0, 170.0'}, dist) * (1.0 - smoothstep(0.16, 0.45, w)) * (1.0 - arid) * smoothstep(0.015, 0.05, sl) * (1.0 - smoothstep(0.16, 0.24, sl)) * (1.0 - wRoad) * smoothstep(0.35, 0.6, gNo(P.xz * 0.0071 + 5.0));
            base = mix(base, mix(vec3(0.40, 0.355, 0.27), vec3(0.15, 0.135, 0.118), gol) * (0.75 + 0.5 * sm), k * mix(0.75, 0.55, gol) * smoothstep(0.78, 0.86, f) * (1.0 - smoothstep(0.95, 1.0, f))); base *= 1.0 - 0.35 * k * smoothstep(0.62, 0.79, f) * (1.0 - smoothstep(0.79, 0.86, f)); }
          diffuseColor.rgb = base * tex; gNrm = normalize(N + nr * mix(1.0, 0.45, far)); gRough = 0.97 - 0.08 * wRoad; }`)
        .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(gNrm, 0.0)).xyz);').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;')
        .replace('#include <aomap_fragment>', `{ vec2 hl = hillLight(vGW.xz); float o = clamp(vA.y * 1.08, 0.0, 1.0) * hl.y * gC; reflectedLight.directDiffuse *= hl.x * (0.45 + 0.55 * gC); reflectedLight.indirectDiffuse *= 0.25 + 0.75 * o; reflectedLight.indirectSpecular *= o; // light from the slopes across the way, where the sky is hidden
          reflectedLight.indirectDiffuse += diffuseColor.rgb * uBounce * (1.0 - o * o); }`); };
    m.customProgramCacheKey = () => 'wildGround' + (coarse ? 2 : 1); return m; }

  // ---------- scanned rocks and plants, laid out by a fixed throw of dice for each square of land ----------
  let kit = null, WH, NEARR = [0, 0], NH; const EYE = { value: new THREE.Vector2() }, Qd = (a, b) => (PH ? a : b) * (0.55 + 0.45 * (window.__detail ?? 1)); // the game may ask for less while it runs
  // the shade that stones, walls and bushes leave on the soil round the player: r dark, g fallen leaves
  const CN = PH ? 224 : 384, CS = PH ? 56 : 96, CD = new Uint8Array(CN * CN * 4), CT = new THREE.DataTexture(CD, CN, CN), spots = {}; CT.minFilter = CT.magFilter = THREE.LinearFilter; CT.needsUpdate = true; LAYERS.uCT.value = CT; LAYERS.uCo.value = new THREE.Vector3(1e9, 1e9, 1 / CS); let soil = null, soilAt = [1e9, 1e9];
  function shade(px, pz) { const c = CS / CN, x0 = Math.round(px / c) * c, z0 = Math.round(pz / c) * c; CD.fill(0); soil = null; soilAt = [px, pz]; LAYERS.uCo.value.set(x0, z0, 1 / CS);
    for (const k in spots) for (const [x, z, r, a, b, ux, uz, len, half] of spots[k]) { const e = r + (len || 0) + (half || 0), i0 = Math.max(0, Math.floor((x - e - x0) / c + CN / 2)), i1 = Math.min(CN - 1, Math.ceil((x + e - x0) / c + CN / 2)), k0 = Math.max(0, Math.floor((z - e - z0) / c + CN / 2)), k1 = Math.min(CN - 1, Math.ceil((z + e - z0) / c + CN / 2));
      for (let q = k0; q <= k1; q++) for (let i = i0; i <= i1; i++) { let dx = (i + 0.5 - CN / 2) * c + x0 - x, dz = (q + 0.5 - CN / 2) * c + z0 - z; if (len) { const t = clamp(dx * ux + dz * uz, -len, len); dx -= t * ux; dz -= t * uz; } const d = Math.max(0, Math.hypot(dx, dz) - (half || 0)) / r; if (d >= 1) continue; const f = (1 - d * d) * (1 - d * d), o = (q * CN + i) * 4; CD[o] = 255 - (255 - CD[o]) * (1 - a * f); if (b) CD[o + 1] = 255 - (255 - CD[o + 1]) * (1 - b * f); } }
    CT.needsUpdate = true; }
  const spot = (k, px, pz, d, ...s) => { if (d < CS * 0.62) (spots[k] ||= []).push(s); };
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), W = new THREE.Vector3(), CO = new THREE.Color();
  class Pool { constructor(geo, mat, cap, shadow) { if (!geo.attributes.aCell) { const g = geo; geo = new THREE.BufferGeometry(); for (const k in g.attributes) geo.setAttribute(k, g.attributes[k]); geo.setIndex(g.index); geo.setAttribute('aFar', new THREE.InstancedBufferAttribute(new Float32Array(cap), 1)); } this.im = new THREE.InstancedMesh(geo, mat, cap); this.cap = cap; this.k = 0; const i = this.im; i.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); i.count = 0; i.frustumCulled = false; i.castShadow = shadow; i.receiveShadow = true; grp.add(i); }
    put(c, far = 0) { const k = this.k, G = this.im.geometry.attributes; if (!k) { this.ox = Math.round(EYE.value.x); this.oz = Math.round(EYE.value.y); } M4.elements[12] -= this.ox; M4.elements[14] -= this.oz; this.im.setMatrixAt(k, M4); this.im.instanceColor.setXYZ(k, c.r, c.g, c.b); if (G.aFar) G.aFar.setX(k, far); this.k++; }
    add(x, y, z, rx, ry, rz, sx, sy, sz, c, cell, far) { if (this.k >= this.cap) return; M4.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), W.set(sx, sy, sz)); if (cell) this.im.geometry.attributes.aCell.setXYZW(this.k, ...cell); this.put(c, far); }
    ground(G) { const g = this.im.geometry, A = this.im.instanceMatrix.array, s = this.shape ||= { P: window.__ground.up(g.attributes.position.array, g.index && g.index.array) }; for (let k = 0; k < this.k; k++) { const m = A.slice(k * 16, k * 16 + 16); m[12] += this.ox - G.x; m[14] += this.oz - G.z; if (Math.hypot(m[12], m[14]) < 80) G.put(s, m); } } // stones one steps on
    done() { const i = this.im; i.count = this.k; i.visible = this.k > 0; if (under && this.k) this.ground(under); const A = i.geometry.attributes; publishInstances(i, this.k, A.aCell || A.aFar); if (this.k) i.position.set(this.ox, 0, this.oz); this.k = 0; } }
  async function build() {
    let p = await loadPack();
    const names = ['rock_d', 'rock_n', PH ? 'plant_ds' : 'plant_d', 'plant_n', 'nplant'], im = {};
    const GS = PH ? 512 : 1024, cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true }), aniso = PH ? 2 : 4;
    const layers = (b) => { cv.width = GS; cv.height = GS * 5; g.drawImage(b, 0, 0, GS, GS * 5); const t = new THREE.DataArrayTexture(new Uint8Array(g.getImageData(0, 0, GS, GS * 5).data.buffer), GS, GS, 5); b.close();
      t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; t.needsUpdate = true;
      // The GPU owns the layers after upload. As for the light volume,
      // renderer recovery uses the separate software terrain.
      t.onUpdate = () => { t.image.data = null; t.onUpdate = null; };
      return t; };
    // Close each full-resolution bitmap before opening the next one.
    const diffuse = layers(await p.img('ground_d'));
    const normal = layers(await p.img('ground_n'));
    cv.width = 1;
    U.uGD.value = diffuse; U.uGN.value = normal; U.uOn.value = 1;
    await Promise.all(names.map(async (n) => { im[n === 'plant_ds' ? 'plant_d' : n] = await p.img(n); }));
    const tex = (b, srgb, half = PH) => { let s = b; if (half) { s = document.createElement('canvas'); s.width = b.width / 2; s.height = b.height / 2; s.getContext('2d').drawImage(b, 0, 0, s.width, s.height); b.close(); } const t = new THREE.Texture(s); t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = aniso; t.needsUpdate = true; return t; };
    const rockMat = new THREE.MeshStandardMaterial({ map: tex(im.rock_d, true), normalMap: tex(im.rock_n, false), roughness: 0.95, metalness: 0, envMapIntensity: 0.6 });
    rockMat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { uBounce: U.uBounce, uEye: EYE }, sunU);
      sh.vertexShader = 'attribute vec4 aL; attribute float aFar; uniform vec2 uEye; varying vec4 vL; varying float vUp; varying vec2 vHl;\n' + HILL + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
 if (aFar > 0.0) transformed *= 1.0 - smoothstep(aFar * 0.8, aFar, distance(instanceMatrix[3].xz + modelMatrix[3].xz, uEye)); // grows out of the ground, never pops up
#endif
`).replace('#include <project_vertex>', `#include <project_vertex>
        { mat4 im = mat4(1.0);
        #ifdef USE_INSTANCING
          im = instanceMatrix;
        #endif
        vUp = normalize(mat3(im) * normal).y; vL = aL; vHl = hillLight(im[3].xz + modelMatrix[3].xz); }`);
      sh.fragmentShader = 'varying vec4 vL; varying float vUp; varying vec2 vHl; uniform vec3 uBounce;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= (1.0 + 0.18 * smoothstep(0.3, 0.9, vUp)) * (vL.z * 2.0); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.33))) * vec3(1.14, 1.0, 0.80), 0.8); diffuseColor.rgb *= max(1.0, 0.15 / max(0.02, diffuseColor.g));') // each stone its own shade; dust settles on top
        .replace('#include <aomap_fragment>', `{ float o = clamp(vL.x / (0.56 + 0.5 * vUp), 0.0, 1.05) * vHl.y; reflectedLight.indirectDiffuse *= 0.10 + 0.90 * o; reflectedLight.indirectSpecular *= o; reflectedLight.directDiffuse *= vHl.x * mix(0.35, 1.0, smoothstep(0.01, 0.16, vL.x)); reflectedLight.directSpecular *= 0.3 * vHl.x * smoothstep(0.02, 0.2, vL.x);
          reflectedLight.indirectDiffuse += diffuseColor.rgb * uBounce * vL.y * 2.0; }`); };
    rockMat.customProgramCacheKey = () => 'wildRock';
    const off = p.head.rocks[0], light = (o, n) => { const s = new Uint8Array(p.u.buffer, p.head.kit[0] + o, n * 2), d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { d[i * 4] = s[i * 2]; d[i * 4 + 1] = s[i * 2 + 1]; d[i * 4 + 2] = 128; } return new THREE.BufferAttribute(d, 4, true); },
      geos = p.head.meta.map((r, ri) => ({ s: r.s, h: r.size[1] / Math.max(...r.size), lod: r.lod.filter((l) => l[1]).map(([nv, ni, a, b, c, d], l) => { const G = new THREE.BufferGeometry(), A = (C, o, n) => new C(p.u.buffer, off + o, n).slice();
      G.setAttribute('aL', light(p.head.kitm.rocks[ri][l], nv)); const pp = new Float32Array(nv * 3), q = A(Int16Array, a, nv * 4); for (let i = 0; i < nv; i++) for (let j = 0; j < 3; j++) pp[i * 3 + j] = q[i * 4 + j] / 32700;
      G.setAttribute('position', new THREE.BufferAttribute(pp, 3)); G.setAttribute('normal', new THREE.BufferAttribute(A(Int8Array, b, nv * 4), 4, true)); G.setAttribute('uv', new THREE.BufferAttribute(A(Uint16Array, c, nv * 2), 2, true)); G.setIndex(new THREE.BufferAttribute(A(Uint16Array, d, ni), 1)); return G; }) }));
    const pool = (list, l, cap, sh) => list.map((i) => new Pool(geos[i].lod[Math.min(l, geos[i].lod.length - 1)], rockMat, cap, sh)), by = (s) => geos.map((g2, i) => s.includes(g2.s) ? i : -1).filter((i) => i >= 0);
    const big = by([0, 1, 2, 3]), mid = by([3, 5]), face = by([4, 6]);
    // terrace walls, verges and pebbles: laid stone by stone beforehand, each with its own shade and the traced light
    const made = (bin) => ([nv, ni, a, b, c, d, e, k]) => { const G = new THREE.BufferGeometry(), o = p.head[bin][0], A = (C, q, n) => new C(p.u.buffer, o + q, n).slice(), q = A(Int16Array, a, nv * 4), P = new Float32Array(nv * 3); for (let i = 0; i < nv; i++) for (let j = 0; j < 3; j++) P[i * 3 + j] = q[i * 4 + j] / 32700 * k;
      G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(A(Int8Array, b, nv * 4), 4, true)); G.setAttribute('uv', new THREE.BufferAttribute(A(Uint16Array, c, nv * 2), 2, true)); G.setAttribute('aL', new THREE.BufferAttribute(A(Uint8Array, e, nv * 4), 4, true)); G.setIndex(new THREE.BufferAttribute(A(Uint16Array, d, ni), 1)); return G; };
    // earth and rubble packed behind the stones, so that no sky or grass shows between them, and the inside of a stone is drawn too
    const wallMat = rockMat.clone(); wallMat.side = THREE.DoubleSide; wallMat.onBeforeCompile = rockMat.onBeforeCompile; wallMat.customProgramCacheKey = () => 'wildWall';
    const packed = (G, h) => { const b = new THREE.BoxGeometry(2.36, h + 0.3, 0.2), n = G.attributes.position.count, add = (k, from, size) => { const A = G.attributes[k], a = new Float32Array((n + 24) * size); for (let i = 0; i < n; i++) for (let j = 0; j < size; j++) a[i * size + j] = A.getComponent(i, j); for (let i = 0; i < 24; i++) for (let j = 0; j < size; j++) a[(n + i) * size + j] = from(i, j); G.setAttribute(k, new THREE.BufferAttribute(a, size)); };
      const q = b.attributes, u0 = [G.attributes.uv.getX(0), G.attributes.uv.getY(0)]; q.position.array.forEach((v, i, a) => { if (i % 3 === 1) a[i] = v + (h + 0.3) / 2 - 0.5; if (i % 3 === 2) a[i] = v - 0.32 - 0.1 * Math.max(0, a[i - 1]); });
      add('position', (i, j) => q.position.getComponent(i, j), 3); add('normal', (i, j) => q.normal.getComponent(i, j), 3); add('uv', (i, j) => u0[j] + (q.uv.getComponent(i, j) - 0.5) * 0.02, 2); add('aL', (i, j) => [0.16, 0.12, 0.26, 0][j], 4); G.setIndex([...G.index.array, ...Array.from(b.index.array, (v) => v + n)]); return G; };
    // the scans are open underneath: close every stone with a face from its torn rim to the middle of the hole
    const capped = (G) => {
      const P = G.attributes.position, I = G.index.array, n = P.count, ids = new Map(), w = new Int32Array(n), up = [], root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
      for (let i = 0; i < n; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map((v) => Math.round(v * 500)).join(); if (!ids.has(k)) { ids.set(k, i); up[i] = i; } w[i] = ids.get(k); }
      const E = new Map(), key = (a, b) => a < b ? a * n + b : b * n + a;
      for (let i = 0; i < I.length; i += 3) for (let j = 0; j < 3; j++) { const a = I[i + j], b = I[i + (j + 1) % 3]; if (w[a] === w[b]) continue; const k = key(w[a], w[b]); E.set(k, E.has(k) ? null : [a, b]); }
      const rim = [...E.values()].filter(Boolean); for (const [a, b] of rim) up[root(w[a])] = root(w[b]);
      const loops = new Map(); for (const e of rim) { const r = root(w[e[0]]); if (!loops.has(r)) loops.set(r, []); loops.get(r).push(e); }
      const at = (A, i) => Array.from({ length: A.itemSize }, (_, j) => A.getComponent(i, j)), out = { position: [], normal: [], uv: [], aL: [] }, idx = [];
      for (const L of loops.values()) { if (L.length < 3) continue; const c = [0, 0, 0]; for (const [a] of L) at(P, a).forEach((v, j) => { c[j] += v / L.length; });
        const u = at(G.attributes.uv, L[0][0]);
        for (const [a, b] of L) { const A = at(P, a), B = at(P, b), x = B.map((v, j) => v - A[j]), y = c.map((v, j) => v - A[j]), m = [y[1] * x[2] - y[2] * x[1], y[2] * x[0] - y[0] * x[2], y[0] * x[1] - y[1] * x[0]], d = Math.hypot(...m) || 1; // its winding continues that of the stone
          for (const [q, e] of [[B, b], [A, a], [c, a]]) { idx.push(n + out.position.length / 3); out.position.push(...q); out.normal.push(...m.map((v) => v / d), 0); out.uv.push(u[0] + (q[0] + q[2]) * 0.03, u[1] + (q[1] - q[2]) * 0.03); out.aL.push(...at(G.attributes.aL, e)); } } }
      for (const k in out) { const A = G.attributes[k], z = A.itemSize, v = new Float32Array(n * z + out[k].length); for (let i = 0; i < n; i++) for (let j = 0; j < z; j++) v[i * z + j] = A.getComponent(i, j); v.set(out[k], n * z); G.setAttribute(k, new THREE.BufferAttribute(v, z)); }
      G.setIndex([...I, ...idx]); return G; };
    const km = p.head.kitm, walls = [0, 1, 2].map((l) => km.wall.map((w) => new Pool(packed(l < 2 ? capped(made('kit')(w.lod[l])) : made('kit')(w.lod[l]), w.h), wallMat, PH ? [1, 24, 110][l] : [14, 90, 560][l], l < 2)));
    WH = km.wall.map((w) => w.h);
    // plants: three crossed cards a plant; the sprite's own normals, bent up toward the light
    const card = (n, cap) => { const pos = [], nor = [], uv = [], ax = [], idx = []; for (let k = 0; k < n; k++) { const a = k / n * Math.PI + 0.3, c = Math.cos(a), s = Math.sin(a), b = pos.length / 3; for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { pos.push((u - 0.5) * c, v, (u - 0.5) * s); nor.push(-s, 0, c); ax.push(c, s); uv.push(u, 1 - v); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G.setAttribute('aAx', new THREE.Float32BufferAttribute(ax, 2)); G.setIndex(idx); G.setAttribute('aCell', new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4)); return G; };
    const plantMat = new THREE.MeshStandardMaterial({ map: tex(im.plant_d, true, false), roughness: 0.9, metalness: 0, side: THREE.DoubleSide, alphaTest: 0.5, envMapIntensity: 0.5 }), pn = tex(im.plant_n, false, false);
    plantMat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { uPN: { value: pn }, uBounce: U.uBounce, uWT: api.time, uEye: EYE }, sunU);
      sh.vertexShader = 'attribute vec4 aCell; attribute vec2 aAx; varying vec3 vCell; varying vec3 vAxW; varying float vH; varying vec2 vHl; uniform float uWT; uniform vec2 uEye;\n' + HILL + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv = (vec2(mod(aCell.x, 4.0), floor(aCell.x / 4.0)) + mix(vec2(0.006), vec2(0.994), uv)) / 4.0; vCell = aCell.xyz; vH = position.y; vAxW = normalize(mat3(instanceMatrix) * vec3(aAx.x, 0.0, aAx.y));')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n { vec3 o = instanceMatrix[3].xyz + modelMatrix[3].xyz; float s = sin(uWT * 1.7 + o.x * 0.35 + o.z * 0.27) + 0.5 * sin(uWT * 3.9 + o.x * 1.3); transformed.xz += s * 0.018 * position.y * position.y; float ed = distance(o.xz, uEye); transformed *= (aCell.z > 0.0 ? smoothstep(aCell.z - 2.5, aCell.z - 0.5, ed) : 1.0) * (1.0 - smoothstep(aCell.w * 0.75, aCell.w, ed)); vHl = hillLight(o.xz); }');
      sh.fragmentShader = 'uniform sampler2D uPN; uniform vec3 uBounce; varying vec3 vCell; varying vec3 vAxW; varying float vH; varying vec2 vHl;\n' + sh.fragmentShader
        .replace('#include <map_fragment>', `vec4 tx = texture2D(map, vMapUv); vec2 tz = fwidth(vMapUv) * vec2(textureSize(map, 0)); tx.a *= 1.0 + max(0.0, log2(max(tz.x, tz.y))) * 0.35; diffuseColor.a = tx.a;
          tx.rgb = mix(tx.rgb, vec3(dot(tx.rgb, vec3(0.35, 0.5, 0.15))) * 3.2, vCell.y); diffuseColor.rgb *= tx.rgb;`)
        .replace('#include <normal_fragment_maps>', 'vec3 pq = texture2D(uPN, vMapUv).xyz * 2.0 - 1.0, wn = vAxW * pq.x + vec3(0.0, 1.0, 0.0) * pq.y + cross(vAxW, vec3(0.0, 1.0, 0.0)) * pq.z * (gl_FrontFacing ? 1.0 : -1.0); normal = normalize((viewMatrix * vec4(normalize(wn + vec3(0.0, 0.75, 0.0)), 0.0)).xyz);')
        .replace('#include <aomap_fragment>', 'float pa = mix(vCell.y > 0.7 ? 0.75 : 0.45, 1.0, smoothstep(0.0, 0.55, vH)); reflectedLight.indirectDiffuse *= pa * vHl.y; reflectedLight.directDiffuse *= (0.55 + 0.45 * pa) * vHl.x; reflectedLight.indirectDiffuse += diffuseColor.rgb * uBounce * 0.5;'); };
    plantMat.customProgramCacheKey = () => 'wildPlant';
    const SC = PH ? 900 : 4200, GC = PH ? 1600 : 9000;
    // the nearest plants have real leaves; a card and its twin trade places at one distance, in the shader
    const nearN = PH ? [8, 5.5] : [20, 11], nMat = new THREE.MeshStandardMaterial({ map: tex(im.nplant, true, false), roughness: 0.85, metalness: 0, side: THREE.DoubleSide, alphaTest: 0.45, envMapIntensity: 0.5 });
    nMat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { uBounce: U.uBounce, uWT: api.time, uEye: EYE }, sunU);
      sh.vertexShader = 'attribute vec4 aL; attribute vec4 aCell; varying vec4 vL; varying vec3 vCell; varying vec2 vHl; uniform float uWT; uniform vec2 uEye;\n' + HILL + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec3 o = instanceMatrix[3].xyz + modelMatrix[3].xyz; float s = sin(uWT * 1.7 + o.x * 0.35 + o.z * 0.27) + 0.5 * sin(uWT * 3.9 + o.x * 1.3 + position.x * 9.0); transformed.xz += s * 0.02 * position.y * position.y; transformed *= 1.0 - smoothstep(aCell.x - 2.0, aCell.x, distance(o.xz, uEye)); vL = aL; vCell = aCell.xyz; vHl = hillLight(o.xz); }`);
      sh.fragmentShader = 'varying vec4 vL; varying vec3 vCell; varying vec2 vHl; uniform vec3 uBounce;\n' + sh.fragmentShader
        .replace('#include <map_fragment>', 'vec4 tx = texture2D(map, vMapUv); diffuseColor.a = tx.a; tx.rgb = mix(tx.rgb, vec3(dot(tx.rgb, vec3(0.35, 0.5, 0.15))) * 3.2, vCell.y); diffuseColor.rgb *= tx.rgb;')
        .replace('#include <aomap_fragment>', '{ float o = clamp(vL.x * 1.9, 0.0, 1.05); reflectedLight.indirectDiffuse *= (0.15 + 0.85 * o) * vHl.y; reflectedLight.directDiffuse *= vHl.x * (0.35 + 0.65 * smoothstep(0.05, 0.4, vL.x)); reflectedLight.indirectDiffuse += diffuseColor.rgb * uBounce * (0.25 + 1.6 * vL.y); }'); };
    nMat.customProgramCacheKey = () => 'wildLeaf'; const NC = PH ? [14, 90] : [60, 330];
    const twin = p.head.np.map((n, i) => { const G = made('nplants')(n.lod[0]), cap = NC[i < 2 ? 0 : 1]; G.setAttribute('aCell', new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4)); return new Pool(G, nMat, cap, false); }); NEARR = nearN; NH = p.head.np.map((n) => n.size[1]);
    // On a phone the horizon is kept at half size (180 m a point instead of 90): 2.4 MB instead of
    // 9.4, and the hill-shadow picture it feeds is 90 m a point either way, so the shade only
    // smooths a little. The centre of each kept point moves half a step, hence x0 and z0.
    if (p.head.hor) { const ims = await Promise.all([0, 1, 2].map((i) => p.img('hor' + i))), { w, h, x0, z0, st } = p.head.hor, s = PH ? 2 : 1, W = Math.ceil(w / s), H = Math.ceil(h / s), A = new Uint8Array(W * H * 9); cv.width = W; cv.height = H; ims.forEach((b, i) => { g.drawImage(b, 0, 0, W, H); const D = g.getImageData(0, 0, W, H).data; for (let k = 0; k < W * H; k++) for (let c = 0; c < 3; c++) A[k * 9 + i * 3 + c] = D[k * 4 + c]; b.close(); }); hor = { w: W, h: H, x0: x0 + st * (s - 1) / 2, z0: z0 + st * (s - 1) / 2, st: st * s, A }; cv.width = 1; }
    kit = { walls, verge: [0, 1].map((l) => km.verge.map((w) => new Pool(made('kit')(w.lod[l]), rockMat, PH ? [1, 40][l] : [18, 90][l], !l))), litter: km.litter.map((w) => new Pool(made('kit')(w.lod[1]), rockMat, PH ? 26 : 90, false)), twin,
      big: [0, 1, 2].map((l) => pool(big, l, PH ? [30, 90, 260][l] : [90, 320, 900][l], l < 2)), mid: [0, 1].map((l) => pool(mid, l + (PH ? 1 : 0), PH ? 160 : [260, 900][l], l < 1 && !PH)), face: [0, 1].map((l) => pool(face, l, [40, PH ? 60 : 300][l], true)),
      shrub: new Pool(card(3, SC), plantMat, SC, true), grass: new Pool(card(2, GC), plantMat, GC, false), kerb: { geometry: geos[by([1])[0]].lod[1], material: rockMat } }; W0.kerb = kit.kerb;
    window.__noDepth = (window.__noDepth || []).concat([kit.grass, kit.shrub, ...kit.litter, ...kit.twin, ...kit.mid.flat()].map((q) => q.im)); // they shrink in their own shader, which the depth pass does not know
    window.__noProbe = Object.values(kit).flat(3).filter((q) => q.im && !kit.big.flat().includes(q)).map((q) => q.im); // too small to see in the water's mirror
    p = null; // retained shader callbacks share this scope, all geometry now owns its bytes
    return kit; }

  const stoneTint = (x, z, k, out) => { const a = ss(3500, 9000, EA(x, z)), b = window.__basalt(x, z); out.setRGB(lerp(1.42, 2.5, a) * k, lerp(1.35, 2.08, a) * k, lerp(1.17, 1.48, a) * k); return b > 0 ? out.lerp(BLACK.setRGB(0.62 * k, 0.58 * k, 0.55 * k), b) : out; }, BLACK = new THREE.Color(); // field stones are of the rock they lie on: limestone, desert chalk or basalt
  // the slopes of the Kidron and the fields south of the walls belong to the city's own mesh, but wild things grow there too
  const onCityRoad = (x, z, m) => typeof roadEast === 'function' && z < 880 && Math.abs(x - roadEast(z)) < roadWidth(z) + m;
  const inCity = (x, z) => outside(x, z) === 0, landY = (x, z) => inCity(x, z) ? window.height(x, z) : heightAt(x, z);
  const bare = (x, z) => (window.__landPatches || []).some((q) => Math.abs(x - q.x) < q.hw && Math.abs(z - q.z) < q.hd && (q.mesh && q.bare && q.bare(x, z) < 0 || q.under && q.under(x, z))); // floors, streets and roofs of a site that draws its own ground: nothing grows there
  const open = (x, z) => !bare(x, z) && (inCity(x, z) ? (x > 228 && z < 172 && z > 165 || inOpen(x, z)) && !onCityRoad(x, z, 0.5) && !OL().tombNear(x, z, 1) && !window.__way.wall(x, z, window.height(x, z), 0.42) : (outside(x, z) > 25 || x > (z < 172 ? 337 : 325) || z > 1550) && !inPlace(x, z) && !(OL() && (OL().tombNear(x, z, 1) || OL().hit(x, z, heightAt(x, z) ?? 0, 0.8))));
  const openV = (x, z) => open(x, z) || (!bare(x, z) && !(OL() && OL().tombNear(x, z, 1)) && inPlace(x, z) && outside(x, z) > 25 && roadDist(x, z) > 0 && !(window.__siteHit && window.__siteHit(x, z, 0.35))); // small things lie about in the villages too
  const free = (x, z, m) => roadDist(x, z) > m && open(x, z);
  const slopeAt = (x, z, y, d) => { const a = landY(x + d, z), b = landY(x, z + d); return a == null || b == null ? null : [(a - y) / d, (b - y) / d]; };
  const ground = (y) => y != null && y > seaNow + 0.7; let seaNow = -1e9;
  const grid = (px, pz, R, st, f) => { const x0 = Math.floor((px - R) / st), x1 = Math.ceil((px + R) / st), z0 = Math.floor((pz - R) / st), z1 = Math.ceil((pz + R) / st); for (let i = x0; i <= x1; i++) for (let k = z0; k <= z1; k++) f(i, k); };
  const TW = {}, UP = new THREE.Vector3(0, 1, 0), SN = new THREE.Vector3(), Q2 = new THREE.Quaternion();
  const lay = (pool, x, y, z, s, yaw, sx, sy, sz, c, far) => { if (pool.k >= pool.cap) return; Q.setFromUnitVectors(UP, SN.set(-s[0], 1, -s[1]).normalize()).multiply(Q2.setFromAxisAngle(UP, yaw)); M4.compose(V.set(x, y, z), Q, W.set(sx, sy, sz)); pool.put(c, far); }; // set down along the slope
  // ---------- the farmers' terraces: a dry-stone wall along every step of the hill, built again each time from the same dice ----------
  const WC = 2.4, HARD = new Set(['walls', 'big', 'mid', 'litter', 'verge']); let wallJob = null, under = null;
  const level = (x, z) => { let h; if (inCity(x, z)) { h = inOpen(x, z) ? OL().base(x, z) : window.height(x, z); if (h == null) return NaN; h -= api.yOff; } else { if (!sample(x, z)) return NaN; h = at.c; } return (h + (noise(x / 85, z / 85) - 0.5) * 3 + (noise(x / 21 + 9, z / 21) - 0.5) * 0.9) / 2.6 - 0.9; }; // the steps of the hill, counted
  const walled = (x, z) => noise(x / 150 + 40, z / 150) >= 0.40 && noise(x / 8 + 3, z / 8) <= 0.62 && ss(3500, 9000, EA(x, z)) <= 0.3; // not every hill, and with openings to pass through
  function* wallLines(px, pz) { const R = Qd(84, 165), i0 = Math.floor((px - R) / WC), k0 = Math.floor((pz - R) / WC), n = Math.ceil(2 * R / WC) + 1, G = new Float32Array(n * n), out = [], KH = (i, k) => i * 1e6 + k;
    for (let i = 0; i < n; i++) { for (let k = 0; k < n; k++) G[i * n + k] = level((i0 + i) * WC, (k0 + k) * WC); if (i % 4 === 3) yield; }
    for (let i = 0; i + 1 < n; i++) { for (let k = 0; k + 1 < n; k++) { const a = G[i * n + k], b = G[(i + 1) * n + k], c = G[(i + 1) * n + k + 1], d = G[i * n + k + 1], lo = Math.min(a, b, c, d), hi = Math.max(a, b, c, d); if (!(Math.floor(hi) > Math.floor(lo)) || hi - lo > 0.95) continue; const L = Math.floor(hi), E = [];
        const e = (p, q, x0, z0, x1, z1) => { if ((p < L) !== (q < L)) { const t = (L - p) / (q - p); E.push([x0 + (x1 - x0) * t, z0 + (z1 - z0) * t]); } }; e(a, b, 0, 0, 1, 0); e(b, c, 1, 0, 1, 1); e(c, d, 1, 1, 0, 1); e(d, a, 0, 1, 0, 0); if (E.length !== 2) continue;
        const ux = E[1][0] - E[0][0], uz = E[1][1] - E[0][1], len = Math.hypot(ux, uz) * WC; if (len < 0.85) continue; const x = (i0 + i + (E[0][0] + E[1][0]) / 2) * WC, z = (k0 + k + (E[0][1] + E[1][1]) / 2) * WC, r = Math.hypot(x - px, z - pz); if (r > R) continue;
        if (!walled(x, z) || __way.tree(x, z, 1.3) || !free(x, z, 3.5) || (inCity(x, z) && ((x > 130 && z < 130) /* houses and pools inside the north wall */ || onCityRoad(x, z, 4) || Math.hypot(x + 22, z - 379) < 24 || (window.__siteHit && window.__siteHit(x, z, 2))))) continue; // not every hill, and with openings to pass through
        let gx = (b + c - a - d), gz = (c + d - a - b), gl = Math.hypot(gx, gz) || 1; gx /= -gl; gz /= -gl; let wx = -uz * WC / len, wz = ux * WC / len; if (wx * gx + wz * gz < 0) { wx = -wx; wz = -wz; } // w points down the hill
        const F = 1.1, y0 = landY(x + wx * F, z + wz * F), city = inCity(x, z) && !inOpen(x, z), y1 = landY(x + wx * (city ? 0.2 : -0.9), z + wz * (city ? 0.2 : -0.9)), tx = wz, tz = -wx, ya = landY(x + wx * F + tx, z + wz * F + tz), yb = landY(x + wx * F - tx, z + wz * F - tz); if (y0 == null || y1 == null || ya == null || yb == null || !ground(y0)) continue; const dr = y1 - y0, H = clamp(dr + 0.2, 0.6, 1.6); if (dr < (city ? 0.13 : 0.28)) continue;
        const yb2 = landY(x + wx * 0.25, z + wz * 0.25) ?? y1; /* the ground right behind it: from above only the tops show */ out.push([x + wx * 0.75, z + wz * 0.75, Math.min(y0, Math.min(y1, yb2) + 0.07 - H) - (PH && city ? 0.15 : 0), H, wx, wz, clamp((ya - yb) / 2, -0.4, 0.4), hash(i0 + i, k0 + k), Math.max(1, len / 2.35)]); } if (i % 6 === 5) yield; }
    return out; }
  let wallList = [], wallFar = 0;
  function setWalls(px, pz) { spots.walls = []; for (const [x, z, y, H, wx, wz, tilt, u, ex] of wallList) { const d = Math.hypot(x - px, z - pz); let n = 0, b = 9; for (let j = 0; j < 5; j++) { const q = Math.abs(H / WH[j] - 1) + 0.25 * hash(j * 7 + 1, (u * 1e6) | 0); if (q < b) { b = q; n = j; } }
      const l = d < (PH ? 0 : 13) ? 0 : d < (PH ? 17 : 42) ? 1 : 2, tx = wz, tz = -wx; M4.set(tx * ex, 0, wx, x, tilt * ex, 1, 0, y, tz * ex, 0, wz, z, 0, 0, 0, 1); const p = kit.walls[l][n]; if (p.k < p.cap) { const sy = clamp(H / WH[n], 0.7, 1.35); M4.elements[4] *= sy; M4.elements[5] *= sy; M4.elements[6] *= sy; stoneTint(x, z, 0.82 + 0.26 * u, CO); p.put(CO, wallFar); }
      spot('walls', px, pz, d, x + wx * 0.12, z + wz * 0.12, 0.85, 0.72, 0.3, tx, tz, 1.1); }
    kit.walls.flat().forEach((p) => p.done()); }
  // ---------- nothing grows out of stone ----------
  // One throw of dice for a boulder, asked by the layer that draws it and by the plants round it, so both agree at any distance
  const BS = 6, dice = new Map();
  function boulder(i, k) { const u = hash(i, k + 911); if (u > 0.32) return null; const q = i * 1e6 + k; let b = dice.get(q); if (b !== undefined) return b;
    const x = (i + hash(i + 7, k)) * BS, z = (k + hash(k, i + 3)) * BS, y = landY(x, z), s = y == null ? null : slopeAt(x, z, y, 3); if (!s) return null; // the land is not here yet: ask again
    const g = Math.hypot(...s), a = ss(3500, 9000, EA(x, z)), crop = (1 - a) * ss(0.48, 0.66, noise(x / 48 + 9, z / 48)) * ss(0.25, 0.6, noise(x / 11, z / 11 + 30)), up = ss(0.5, 1.2, Math.max(0, ...[[7, 0], [-7, 0], [0, 7], [0, -7]].map(([p, q]) => ((landY(x + p, z + q) ?? y) - y) / 7))), cl = noise(x / 27, z / 27), v = hash(i * 3 + 1, k * 7);
    b = u > 0.32 * ((0.05 + 0.16 * a + 0.4 * up + 0.35 * ss(0.15, 0.7, g)) * (0.3 + 1.4 * cl) + 0.95 * crop) ? null : [x, z, (0.22 + 0.5 * v * v + 0.35 * crop + (v > 0.9 ? 1.3 * hash(i, k * 3) * (0.4 + up) : 0)) * (0.8 + 0.5 * a)];
    if (dice.size > 60000) dice.clear(); dice.set(q, b); return b; }
  const onBoulder = (x, z, m) => { const i0 = Math.floor(x / BS), k0 = Math.floor(z / BS); for (let i = i0 - 1; i <= i0 + 1; i++) for (let k = k0 - 1; k <= k0 + 1; k++) { const b = boulder(i, k); if (b && Math.hypot(x - b[0], z - b[1]) < b[2] * 0.95 + m && free(b[0], b[1], 1.5)) return true; } return false; };
  // the strip along a step of the hill where a terrace wall stands (wallLines puts it 0.75 m below the line)
  const onWall = (x, z, d0, d1) => { if (!walled(x, z)) return false; const a = level(x, z), g = Math.hypot(level(x + 0.5, z) - a, level(x, z + 0.5) - a) * 2, d = (Math.ceil(a) - a) / g; return d > d0 && d < d1; };
  // near the player: whatever is drawn there and can be stood on, a floor, a paved court, a step, a stone
  const onStone = (x, z, y) => window.__ground.at(x, z, y + 0.5, y) > y + 0.05; // up to a metre: as high as the grass is
  const LAY = {
    walls(px, pz) { setWalls(px, pz); },
    houses(px, pz) { spots.houses = []; for (const s of (window.__siteCols || new Map()).values()) if (Math.hypot(px - s.x, pz - s.z) < s.R + CS) for (const k of s.cols) { const d = Math.hypot(k.x - px, k.z - pz); if (k.t === 'c') spot('houses', px, pz, d, k.x, k.z, 1, 0.5, 0.2, 0, 0, 0, k.r); // the foot of every house in the villages
        else if (k.t === 'b') { const w = k.hw > k.hd; spot('houses', px, pz, d - Math.max(k.hw, k.hd), k.x, k.z, 1.3, 0.55, 0.25, w ? k.c : k.s, w ? -k.s : k.c, Math.abs(k.hw - k.hd), Math.min(k.hw, k.hd)); } } },
    big(px, pz) { spots.big = []; const R = Qd(150, 300); // boulders: fallen under the ledges and strewn down the slopes
      grid(px, pz, R, BS, (i, k) => { const b = boulder(i, k); if (!b) return; const [x, z, r] = b, d = Math.hypot(x - px, z - pz); if (d > R) return; const y = landY(x, z); if (!ground(y)) return; const s = slopeAt(x, z, y, 3); if (!s || !free(x, z, 1.5) || __way.tree(x, z, r)) return;
        const n = (hash(i * 5, k) * big4()) | 0, l = r / Math.max(d, 1) > 0.05 ? 0 : r / d > 0.012 ? 1 : 2; if (l === 2 && r / d < 0.0016) return;
        kit.big[l][n].add(x, y + r * 0.12, z, s[1] * 0.5 + (hash(k, i) - 0.5) * 0.5, hash(i, k * 9) * 6.283, -s[0] * 0.5 + (hash(i, k * 11) - 0.5) * 0.5, r, r * (0.85 + 0.4 * hash(k * 3, i)), r, stoneTint(x, z, 0.8 + 0.4 * hash(k * 13, i), CO), null, Math.min(R, r / 0.0016) - MOVE.big); spot('big', px, pz, d, x, z, r * 1.75, 0.62, 0); });
      kit.big.flat().forEach((p) => p.done()); },
    face(px, pz) { const R = Qd(130, 260), st = 6.5; // scanned cliff set into the steps of the hillsides
      grid(px, pz, R, st, (i, k) => { const u = hash(i + 77, k); if (u > 0.75) return; const x = (i + hash(k, i + 13)) * st, z = (k + hash(i + 17, k)) * st, d = Math.hypot(x - px, z - pz); if (d > R) return; const y = landY(x, z); if (!ground(y)) return; const s = slopeAt(x, z, y, 2); if (!s) return; const g = Math.hypot(...s); if (g < 0.95 || !free(x, z, 3)) return; { const b = landY(x + s[0] / g * 2.2, z + s[1] / g * 2.2); if (b == null || b < y + 1.5) return; } // only where the hill goes on rising behind it
        const n = hash(i * 9, k) < 0.6 ? 0 : 1, r = (n ? 1.7 : 2.9) * (0.75 + 0.6 * hash(i, k * 21)), yaw = Math.atan2(-s[0], -s[1]); kit.face[d < 60 ? 0 : 1][n].add(x + s[0] / g * r * 0.32, y + r * 0.05, z + s[1] / g * r * 0.32, -0.12, yaw + (hash(k, i * 5) - 0.5) * 0.5, 0, r, r * (0.8 + 0.3 * u), r * 0.9, stoneTint(x, z, 0.82 + 0.25 * hash(k * 5, i), CO)); });
      kit.face.flat().forEach((p) => p.done()); },
    mid(px, pz) { spots.mid = []; const R = Qd(26, 58), st = 1.25; // field stones, cleared to the sides of the road
      grid(px, pz, R, st, (i, k) => { const u = hash(i, k + 4001); if (u > 0.5) return; const x = (i + hash(i + 71, k)) * st, z = (k + hash(k, i + 33)) * st, d = Math.hypot(x - px, z - pz); if (d > R || !openV(x, z)) return; const rd = roadDist(x, z); if (rd < 0.05) return;
        const verge = rd < 1.6 ? 1 : 0, a = ss(3500, 9000, EA(x, z)), cl = noise(x / 9 + 50, z / 9); if (u > 0.5 * ((0.06 + 0.2 * a) * (0.2 + 1.8 * cl) + 0.55 * verge) ) return; const y = landY(x, z); if (!ground(y)) return;
        const v = hash(i * 3, k * 5), r = 0.06 + 0.17 * v * v + 0.06 * verge, n = (hash(i * 5 + 2, k) * kit.mid[0].length) | 0; kit.mid[d < R * 0.4 ? 0 : 1][n].add(x, y + r * 0.1, z, (v - 0.5) * 0.5, u * 31, 0.2 * v, r, r, r, stoneTint(x, z, 0.75 + 0.5 * hash(k * 7, i), CO), null, R - MOVE.mid); spot('mid', px, pz, d, x, z, r * 1.8, 0.5, 0); });
      kit.mid.flat().forEach((p) => p.done()); },
    litter(px, pz) { const R = Qd(10, 22), st = 1.55; // pebbles and grit, by patches
      grid(px, pz, R, st, (i, k) => { const u = hash(i + 9, k + 17), x = (i + hash(i, k + 5)) * st, z = (k + hash(k + 5, i)) * st; if (Math.hypot(x - px, z - pz) > R || !openV(x, z)) return; const rd = roadDist(x, z), a = ss(3500, 9000, EA(x, z)); if (u > (rd < 0 ? 0.12 : 0.18 + 0.75 * noise(x / 5.3, z / 5.3 + 80) * (0.6 + 0.5 * a))) return; const y = landY(x, z); if (!ground(y)) return; const s = slopeAt(x, z, y, 0.8); if (!s || Math.hypot(...s) > 0.8) return;
        const r = 0.8 + 0.6 * hash(k, i * 3); lay(kit.litter[(hash(i * 3 + 8, k) * 3) | 0], x, y - 0.004, z, s, u * 40, r, r, r, stoneTint(x, z, 0.72 + 0.4 * hash(i, k * 5), CO), R - MOVE.litter); });
      kit.litter.forEach((p) => p.done()); },
    verge(px, pz) { spots.verge = []; const R = Qd(46, 100); // stones cleared to both edges of the road, as they still lie along the old tracks
      for (const r of ROADS) for (let i = 0; i + 1 < r.game.length; i++) { const a = r.game[i], b = r.game[i + 1], L = Math.hypot(b[0] - a[0], b[2] - a[2]); if (Math.hypot((a[0] + b[0]) / 2 - px, (a[2] + b[2]) / 2 - pz) > R + L / 2) continue; const ux = (b[0] - a[0]) / L, uz = (b[2] - a[2]) / L, w = (HALF[r.id] || 2.5) + 0.35;
        for (let j = 0, t = 0.95; t < L; t += 1.9, j++) for (const sd of [-1, 1]) { const x = a[0] + ux * t - uz * w * sd, z = a[2] + uz * t + ux * w * sd, d = Math.hypot(x - px, z - pz); if (d > R || !open(x, z) || (inCity(x, z) && !inOpen(x, z) && onCityRoad(x, z, 18)) || roadDist(x, z) < 0.1 || noise(x / 6 + 60, z / 6) + 0.3 * hash(i * 97 + j, sd) < 0.5) continue; const y = landY(x, z), s = y == null ? null : slopeAt(x, z, y, 1); if (!s || !ground(y)) continue;
          const h = hash(i * 31 + j, sd + 5); lay(kit.verge[!PH && d < 16 ? 0 : 1][(h * 3) | 0], x, y - 0.02, z, s, Math.atan2(-uz, ux) + (hash(j, i) > 0.5 ? 3.1416 : 0), 1, 0.8 + 0.5 * h, 1, stoneTint(x, z, 0.85 + 0.3 * h, CO), R - MOVE.verge); spot('verge', px, pz, d, x, z, 0.42, 0.5, 0.15, ux, uz, 0.85); } }
      kit.verge.flat().forEach((p) => p.done()); },
    twin(px, pz) { for (const [k, R] of [['shrub', NEARR[0] + 5], ['grass', NEARR[1] + 3]]) for (const [x, y, z, a, h, n, r, g, b, q] of TW[k] || []) if ((x - px) ** 2 + (z - pz) ** 2 < R * R) { const s = h / NH[n]; CO.setRGB(r, g, b); kit.twin[n].add(x, y - 0.03, z, 0, a, 0, s, s, s, CO, [k === 'shrub' ? NEARR[0] : NEARR[1], q, 0, 0]); }
      kit.twin.forEach((p) => p.done()); },
    shrub(px, pz) { spots.shrub = []; TW.shrub = []; const R = Qd(130, 330), st = PH ? 4.6 : 3.6; // lentisk and brush in the hills; grey desert bushes, thicker down in the gullies
      grid(px, pz, R, st, (i, k) => { const u = hash(i + 41, k + 2003); if (u > 0.6) return; const x = (i + hash(i + 3, k)) * st, z = (k + hash(k + 3, i)) * st, d = Math.hypot(x - px, z - pz); if (d > R) return; const ax = EA(x, z), a = ss(3500, 9000, ax), cl = noise(x / 33 + 12, z / 33), c2 = noise(x / 8, z / 8 + 66), oasis = api.oasis(x, z);
        const want = lerp(0.55 * ss(0.35, 0.75, cl * 0.6 + c2 * 0.4), 0.05 + 0.16 * ss(0.5, 0.8, c2), a) + 0.7 * oasis; if (u > 0.6 * want || !free(x, z, 1.2) || onBoulder(x, z, 0.35) || onWall(x, z, 0.1, 1.35)) return; const y = landY(x, z); if (!ground(y)) return; const s = slopeAt(x, z, y, 2); if (!s || Math.hypot(...s) > 0.95) return;
        const gx = landY(x + 14, z), gz = landY(x, z + 14), hx = landY(x - 14, z), hz = landY(x, z - 14), dip = gx == null || hz == null || gz == null || hx == null ? 0 : (gx + gz + hx + hz) / 4 - y; if (a > 0.5 && !oasis && hash(k, i + 6) > 0.45 + ss(0, 2.5, dip)) return;
        const v = hash(i * 7, k * 3), green = a < 0.5 || oasis > hash(i, k), L = green ? [0, 1, 2, 12, 14, 0] : [3, 15, 15, 4, 5, 6], j = (hash(i * 11, k * 3) * 6) | 0, cell = L[j], h = green ? 0.6 + 1.7 * v * v : cell > 3 && cell < 7 ? 0.45 + 0.5 * v : 0.5 + 0.9 * v, w = h * (0.95 + 0.45 * hash(k * 5, i));
        if (green) { const q = hash(i * 13, k * 17); CO.setRGB(0.66 + 0.4 * q, 0.70 + 0.2 * v, 0.50 + 0.25 * q); } else CO.setRGB(1.5 + 0.5 * v, 1.42 + 0.4 * v, 1.15); { const tw = h < 1.25 && (green || cell === 3 || cell === 15 || cell < 7) ? NEARR[0] : 0; kit.shrub.add(x, y - 0.05, z, 0, v * 40, 0, w, h, w, CO, [cell, green ? 0.22 : 0.45, tw, R - MOVE.shrub]); if (tw) TW.shrub.push([x, y, z, v * 40, h, green ? 0 : 1, CO.r, CO.g, CO.b, green ? 0.22 : 0.45]); } spot('shrub', px, pz, d, x, z, w * 0.62, 0.55, 0.7); });
      kit.shrub.done(); },
    grass(px, pz) { TW.grass = []; const R = Qd(24, 62), st = PH ? 0.85 : 0.72, dry = U.uVeg.value, field = window.__life && window.__life.inField;
      grid(px, pz, R, st, (i, k) => { const u = hash(i + 19, k + 7001); if (u > 0.8) return; const x = (i + hash(i + 23, k)) * st, z = (k + hash(k + 23, i)) * st, d = Math.hypot(x - px, z - pz); if (d > R) return; const oasis = api.oasis(x, z), a = ss(3500, 9500, EA(x, z)) * (1 - 0.75 * oasis), cl = noise(x / 14 + 3, z / 14), c2 = noise(x / 3.1, z / 3.1 + 21);
        const A = 0.8 * lerp(1.25 * ss(0.38, 0.72, cl * 0.5 + c2 * 0.5), 0.09 * ss(0.4, 0.8, c2), a); if (u > A) return; const far = Math.min(R - MOVE.grass, R / 0.6 * (1 - u / A)); if (d > far + MOVE.grass || roadDist(x, z) < 0.25 || (field && field(x, z) >= 0) || !openV(x, z)) return; const y = landY(x, z); if (!ground(y) || onBoulder(x, z, 0.06) || onWall(x, z, 0.45, 1.05) || onStone(x, z, y)) return;
        const v = hash(i * 5, k * 7), t = clamp(dry + (v - 0.5) * 0.5 + a * 0.3 - oasis * 0.6), cell = v < 0.14 ? 9 : v < 0.55 ? 8 : v < 0.8 ? 11 : 10, h = (cell === 9 ? 0.55 : 0.42) * (0.55 + 0.9 * hash(k * 3, i * 7)); { const b = cell === 9 ? 0.85 : 0.95; const q = b * (0.85 + 0.4 * hash(k, i * 3)); CO.setRGB(lerp(0.72, 1.15, t) * q, lerp(0.78, 0.97, t) * q, lerp(0.34, 0.54, t) * q); } const w = h * 1.25; kit.grass.add(x, y - 0.03, z, 0, v * 50, 0, w, cell === 9 ? h : h * 1.6, w, CO, [cell, 0.8, NEARR[1], far]); if (d < NEARR[1] + (PH ? 9 : 15)) TW.grass.push([x, y, z, v * 50, cell === 9 ? h : h * 0.72, cell === 9 ? 3 : 2, CO.r, CO.g, CO.b, 0.8]); });
      kit.grass.done(); } };
  const big4 = () => kit.big[0].length;
  const MOVE = { big: PH ? 25 : 35, face: 35, mid: 9, houses: PH ? 9 : 14, litter: 3, verge: PH ? 12 : 20, walls: PH ? 5 : 8, twin: PH ? 2 : 2.5, shrub: PH ? 20 : 35, grass: PH ? 6 : 11 }, was = {};

  let building = null, active = false; const start = () => { const b = building = build().catch((e) => { console.warn('wild', e); b.failed = true; }); };
  let wallsAt = null;
  let floors = 0; const grow = (px, pz) => { EYE.value.set(px, pz); if (floors !== __ground.built && !__ground.busy) { floors = __ground.built; was.grass = null; } // a place was built since: grass off its floors
    if (!wallJob && (!wallsAt || Math.hypot(px - wallsAt[0], pz - wallsAt[1]) > 26)) { wallJob = wallLines(px, pz); wallsAt = [px, pz]; }
    if (wallJob) { const t = performance.now() + (window.__arriving ? 100 : 2); do { const r = wallJob.next(); if (r.done) { wallList = r.value; const [x, z] = wallsAt, D = (w) => Math.hypot(w[0] - x, w[1] - z), most = PH ? 110 : 560; wallList.sort((a, b) => D(a) - D(b)); wallFar = (wallList.length > most ? D(wallList[most]) : Qd(84, 165)) - 26 - MOVE.walls; wallList.length = Math.min(wallList.length, most); /* nearest first, so what is left out is always at the rim, where they have faded */ wallJob = null; was.walls = null; break; } } while (performance.now() < t); }
    for (const k in LAY) { const w = was[k]; if (!w || Math.hypot(px - w[0], pz - w[1]) > MOVE[k]) { if (HARD.has(k)) under = window.__ground.skin('wild ' + k, { x: Math.round(px), z: Math.round(pz) }); LAY[k](px, pz); under = null; was[k] = [px, pz]; if (k === 'big' && window.__way) __way.things('boulders', spots.big.filter((q) => q[2] > 0.6).map(([x, z, r]) => ({ shape: __way.disc(r / 1.75 * 0.9, r / 1.75 * 0.8), x, z, y: height(x, z) ?? landY(x, z) })), true); if (k === 'shrub' || k === 'grass') was.twin = null; if (spots[k]) soil = 1; if (!window.__arriving) return; } } if (soil || Math.hypot(px - soilAt[0], pz - soilAt[1]) > CS * 0.09) shade(px, pz); }; // one layer a frame in play, all of them behind the curtain
  function update(px, pz) { me[0] = px; me[1] = pz; seaNow = seaAt(px, pz);
    if (!building) start();
    const inside = inCity(px, pz), away = inside && OL() ? Math.max(0, -OL().edge(px, pz), 0) : 0, reach = outside(px, pz) === 0 ? Math.min(away, px - api.box.x0, api.box.x1 - px, pz - api.box.z0, api.box.z1 - pz) : 0; // metres to the open land
    rings(px, pz, inside && !OL() ? 1e9 : Math.max(0, reach));
    if (inside) {
      const near = px > 130 || pz > 60 || inOpen(px, pz) || reach < 60; if (active && !near && kit) for (const k in LAY) { if (kit[k]) [kit[k]].flat(2).forEach((p) => { p.k = 0; p.done(); }); was[k] = null; } if (active && !near) { wallsAt = wallJob = null; wallList = []; }
      active = near; if (near && kit) grow(px, pz); return; }
    active = true; if (kit && fine.on) grow(px, pz); }
  function rings(px, pz, reach) {
    if (reach > 420) { if (fine.on || wide.on) { fine.drop(); wide.drop(); holes(); } return; } if (reach > 130 && fine.on) { fine.drop(); holes(); }
    for (const r of [fine, wide]) if (r.on && Math.max(Math.abs(px - r.cx), Math.abs(pz - r.cz)) > r.half * 0.9) r.drop(), r === wide && fine.drop(), holes();
    const until = performance.now() + (window.__arriving ? 150 : fine.on ? 2.5 : 14); wide.want(px, pz); let ch = wide.step(until); if (wide.on && reach < 110) { fine.want(px, pz); ch = fine.step(until) || ch; } if (ch) holes(); if (wide.on) U.uRing.value.set(wide.cx - wide.half, wide.cz - wide.half, wide.cx + wide.half, wide.cz + wide.half); else U.uRing.value.set(1e9, 1e9, 1e9, 1e9); }
  (window.__areaBusy ||= []).push((px, pz) => { if (!building) return 'plants'; if (!kit) return building.failed ? '' : 'plants'; if (!active) return; if ((!inCity(px, pz) || inOpen(px, pz)) && !fine.on) return 'fine ground';
    if (wallJob || soil || floors !== __ground.built) return 'plants'; for (const k in LAY) { const w = was[k]; if (!w || Math.hypot(px - w[0], pz - w[1]) > MOVE[k]) return 'plants'; } });
  const W0 = window.__wild = { height, heightAt, slopes, update, groundMat, farMat, holes, fine, wide, uniforms: U, get kit() { return kit; }, sunAt, get stats() { return { walls: wallList.length, spots: Object.fromEntries(Object.entries(spots).map(([k, v]) => [k, v.length])) }; }, redo() { dice.clear(); for (const k in was) was[k] = null; } };
  return W0;
};
})();

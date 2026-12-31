// People: MakeHuman bodies and heads (CC0) with simulated clothes, 23 bones, faces that blink, talk and smile.
// Data comes from three_humans_data.js, textures from people/*.webp. three_engine.js builds its rigs from ThreeHuman.
(function () {
'use strict';
//@include people/bouts.js
const THREE = window.THREE, H = window.__THREE_HUMANS__;
const buf = (() => { const s = atob(H.b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); H.b64 = ''; return a.buffer; })();
const phone = matchMedia('(pointer: coarse)').matches;
const f32 = (n, a) => new THREE.BufferAttribute(a, n);

// ---- geometry. Three levels of detail: 0 the player, 1 people near the camera, 2 the rest
const geoCache = new Map();
function geo(name, lod = 0) {
  const L = H.mesh[name], l = lod ? Math.max(0, L.length - 3 + lod) : 0, key = name + l; if (geoCache.has(key)) return geoCache.get(key);
  const e = L[l], n = e.nv, g = new THREE.BufferGeometry(), p = new Int16Array(buf, e.p, n * 3), uv = new Int16Array(buf, e.uv, n * 2);
  g.setAttribute('position', f32(3, Float32Array.from(p, v => v / 12000)));
  g.setAttribute('uv', f32(2, Float32Array.from(uv, v => v / 32767 * e.us)));
  g.setAttribute('normal', pad(new Int8Array(buf, e.n, n * 3)));
  if (e.j != null) { g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(buf, e.j, n * 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(buf, e.w, n * 4), 4, true)); }
  if (e.c != null) g.setAttribute('color', f32(3, Float32Array.from(new Uint8Array(buf, e.c, n * 3), v => Math.pow(v / 255 * 1.1, 2.2))));
  if (name.startsWith('tunic')) { const C = g.attributes.color.array; for (let i = 0; i < n; i++) if (p[i * 3 + 1] < 11500) for (let k = 0; k < 3; k++) C[i * 3 + k] = Math.max(C[i * 3 + k], 0.8); } // the baked shade drew a dark stripe down the side seams
  if (e.m) { const mask = new Uint8Array(buf, e.mask, n); ['aBlink', 'aOpen', 'aSmile', 'aBrow'].forEach((k, i) => g.setAttribute(k, pad(new Int8Array(buf, e.m[i], n * 3), i ? null : mask))); }
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, e.i, e.ni), 1)); g.computeBoundingSphere();
  geoCache.set(key, g); return g;
}
function pad(a, w) { const n = a.length / 3, o = new Int8Array(n * 4); for (let i = 0; i < n; i++) { o[i * 4] = a[i * 3]; o[i * 4 + 1] = a[i * 3 + 1]; o[i * 4 + 2] = a[i * 3 + 2]; if (w) o[i * 4 + 3] = w[i] >> 1; } return new THREE.BufferAttribute(o, 4, true); }
const cached = (key, make) => { if (!geoCache.has(key)) geoCache.set(key, make()); return geoCache.get(key); };
// keep only the triangles whose three corners pass the test
function cut(g, ok) {
  const P = g.attributes.position, I = g.index.array, out = []; for (let i = 0; i < I.length; i += 3) if (ok(P, I[i]) && ok(P, I[i + 1]) && ok(P, I[i + 2])) out.push(I[i], I[i + 1], I[i + 2]);
  const r = new THREE.BufferGeometry(); for (const k in g.attributes) r.setAttribute(k, g.attributes[k]); r.setIndex(out); return r;
}
// a small mesh builder for belts, straps and tassels
class Build {
  constructor() { this.p = []; this.c = []; this.u = []; this.j = []; this.w = []; this.i = []; }
  v(x, y, z, bone, col = [1, 1, 1], b2 = 0, w2 = 0) { this.p.push(x, y, z); this.u.push(x * 4, y * 4); this.c.push(...col); this.j.push(bone, b2, 0, 0); this.w.push(1 - w2, w2, 0, 0); return this.p.length / 3 - 1; }
  add(g, m, bone, col) { const P = g.attributes.position, v = new THREE.Vector3(), o = this.p.length / 3; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); this.v(v.x, v.y, v.z, bone, col); } for (const i of g.index.array) this.i.push(o + i); }
  done() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.j, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.w, 4)); g.setIndex(this.i); g.computeVertexNormals(); return g; }
}
// girdle that follows the tunic at the waist, and sandals with straps; skinned, one draw call
const leatherGeo = (tunic, sex, shoes, far) => cached('leather' + tunic + shoes + far, () => {
  const b = new Build(), P = geo(tunic).attributes.position, N = far ? 20 : 40, y0 = sex === 'male' ? 1.0 : 1.03, R = new Float32Array(N);
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); if (Math.abs(P.getY(i) - y0) > 0.013 || Math.abs(x) > 0.24) continue; const a = Math.round((Math.atan2(x, -z) / 6.2832 + 1) * N) % N, r = Math.hypot(x, z); for (const k of [a, (a + 1) % N, (a + N - 1) % N]) R[k] = Math.max(R[k], r); }
  for (let i = 0; i < N; i++) if (!R[i]) R[i] = R[(i + N - 1) % N] || 0.16;
  const S = R.map((r, i) => (R[(i + N - 1) % N] + 2 * r + R[(i + 1) % N]) / 4 + 0.004), rows = [[-0.024, 0], [-0.018, 0.006], [0.018, 0.006], [0.024, 0]], o = 0;
  for (const [dy, dr] of rows) for (let i = 0; i <= N; i++) { const a = i / N * 6.2832, r = S[i % N] + dr; b.v(Math.sin(a) * r, y0 + dy, -Math.cos(a) * r, 1, [1, 1, 1], 0, 0.35); }
  for (let r = 0; r < 3; r++) for (let i = 0; i < N; i++) { const a = o + r * (N + 1) + i, c = a + N + 1; b.i.push(a, c, a + 1, a + 1, c, c + 1); }
  // the loose end of the girdle hangs in front
  const kx = 0.045, kr = -S[2] - 0.012; b.add(new THREE.SphereGeometry(0.016, 8, 6), new THREE.Matrix4().makeScale(1, 0.9, 0.7).setPosition(kx, y0, kr), 1);
  for (const dx of [-0.012, 0.014]) b.add(new THREE.BoxGeometry(0.014, dx < 0 ? 0.2 : 0.26, 0.004, 1, 4), new THREE.Matrix4().makeRotationZ(dx * 5).setPosition(kx + dx * 1.6, y0 - (dx < 0 ? 0.1 : 0.13), kr - 0.004), 0);
  if (shoes) for (const s of [1, -1]) sandal(b, sex, s, far);
  return b.done();
});
const sandalGeo = (sex, shoes, far) => cached('sandals' + sex + shoes + far, () => { const b = new Build(); if (shoes) for (const s of [1, -1]) sandal(b, sex, s, far); return b.done(); });
// the priest's turban: a band of linen wound round a low cap
const turbanGeo = () => cached('turban', () => { const b = new Build(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), at = (y, rx, rz, sx, sy, sz) => M.compose(new THREE.Vector3(0, y, 0.012), q.setFromEuler(new THREE.Euler(rx, 0, rz)), new THREE.Vector3(sx, sy, sz));
  b.add(new THREE.SphereGeometry(0.1, 20, 8, 0, 6.2832, 0, 1.6), at(0.135, -0.12, 0, 1, 0.8, 1.2), 4);
  for (const [y, rx, rz, r] of [[0.122, -0.2, 0.1, 0.1], [0.137, -0.1, -0.13, 0.102], [0.152, -0.22, 0.06, 0.099], [0.168, -0.12, -0.05, 0.088]]) b.add(new THREE.TorusGeometry(r, 0.0155, 7, 26).rotateX(Math.PI / 2), at(y, rx, rz, 0.98, 1, 1.2), 4);
  return b.done(); });
// a priest's sash (avnet): linen woven with scarlet, purple and blue, four fingers wide, the ends hanging in front. Josephus, Antiquities 3.154
const SASH = [0xd9c8a4, 0x7e3a34, 0x7e3a34, 0x4a3448, 0xd9c8a4, 0x36486a].map(h => new THREE.Color(h)), sashGeo = (tunic, far) => cached('sash' + tunic + far, () => {
  const b = new Build(), belt = leatherGeo(tunic, 'male', false, far).attributes.position, N = far ? 20 : 40, H0 = 0.04, rows = far ? 6 : 12, strip = (n, m, at) => {
    for (let r = 0; r < n; r++) for (const e of [0, 1]) for (let i = 0; i <= m; i++) b.v(...at(i, (r + e) / n), SASH[(r + (i >> 2)) % 6].toArray());
    const o = b.p.length / 3 - n * 2 * (m + 1); for (let r = 0; r < n; r++) for (let i = 0; i < m; i++) { const a = o + r * 2 * (m + 1) + i, c = a + m + 1; b.i.push(a, c, a + 1, a + 1, c, c + 1); } };
  strip(rows, N, (i, k) => { const x = belt.getX(N + 1 + i), z = belt.getZ(N + 1 + i), r = 1 + 0.004 / Math.hypot(x, z); return [x * r, 1.0 + (k - 0.5) * 2 * H0, z * r, 1]; });
  const front = belt.getZ(N + 1); for (const [x0, len] of [[0.02, 0.4], [0.062, 0.34]]) strip(far ? 8 : 26, 3, (i, k) => [x0 + (i / 3 - 0.5) * 0.034 + k * 0.008, 0.99 - k * len, front - 0.014 - k * 0.02, 0]);
  return b.done(); });
function sandal(b, sex, s, far) { // the sole follows the outline of the foot; one strap over the toes, one round the ankle
  const P = geo('body_' + sex).attributes.position, bone = s > 0 ? 13 : 16, N = 14, lo = Array(N).fill(9), hi = Array(N).fill(-9); let z0 = 9, z1 = -9;
  const foot = []; for (let i = 0; i < P.count; i++) if (P.getX(i) * s > 0 && P.getY(i) < 0.11) { foot.push(i); z0 = Math.min(z0, P.getZ(i)); z1 = Math.max(z1, P.getZ(i)); }
  z0 -= 0.006; z1 += 0.006; for (const i of foot) if (P.getY(i) < 0.05) { const f = (P.getZ(i) - z0) / (z1 - z0) * (N - 1); for (const k of [Math.floor(f), Math.ceil(f)]) { lo[k] = Math.min(lo[k], P.getX(i)); hi[k] = Math.max(hi[k], P.getX(i)); } }
  const o = b.p.length / 3; for (let k = 0; k < N; k++) { if (lo[k] > hi[k]) { lo[k] = lo[k - 1] ?? 0; hi[k] = hi[k - 1] ?? 0; } const z = z0 + (z1 - z0) * k / (N - 1); for (const [x, y] of [[lo[k] - 0.004, 0.006], [hi[k] + 0.004, 0.006], [hi[k] + 0.004, -0.014], [lo[k] - 0.004, -0.014]]) b.v(x, y, z, bone, [0.8, 0.8, 0.8]); }
  for (let k = 0; k < N - 1; k++) for (let q = 0; q < 4; q++) { const a = o + k * 4 + q, c = o + k * 4 + (q + 1) % 4; b.i.push(a, c, a + 4, c, c + 4, a + 4); }
  for (const [zf, yb, ya] of [[0.26, 0, 0], [0.42, 0, 0], [0.78, 0.085, 0.085]].slice(far ? 2 : 0)) { // straps hug the skin: widest skin radius in each direction
    const zc = z0 + (z1 - z0) * zf, near = foot.filter(i => yb ? Math.abs(P.getY(i) - yb) < 0.02 : Math.abs(P.getZ(i) - zc) < 0.016); if (!near.length) continue;
    let cx = 0, c2 = 0; for (const i of near) { cx += P.getX(i); c2 += yb ? P.getZ(i) : P.getY(i); } cx /= near.length; c2 = yb ? c2 / near.length : 0.012;
    const M = 18, r = new Float32Array(M); for (const i of near) { const a = Math.atan2((yb ? P.getZ(i) : P.getY(i)) - c2, P.getX(i) - cx), k = Math.round((a / 6.2832 + 1) * M) % M, d = Math.hypot(P.getX(i) - cx, (yb ? P.getZ(i) : P.getY(i)) - c2); for (const q of [k, (k + 1) % M, (k + M - 1) % M]) r[q] = Math.max(r[q], d); }
    const o2 = b.p.length / 3; for (let k = 0; k <= M; k++) { const a = k / M * 6.2832, d = (r[k % M] || 0.03) + 0.003; for (const e of [-0.006, 0.006]) yb ? b.v(cx + Math.cos(a) * d, yb + e, c2 + Math.sin(a) * d, bone, [1, 1, 1]) : b.v(cx + Math.cos(a) * d, Math.max(-0.01, c2 + Math.sin(a) * d), zc + e, bone, [1, 1, 1]); }
    for (let k = 0; k < M; k++) { const a = o2 + k * 2; b.i.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
}
// the tallit: one simulated side and its mirror, with tzitzit on the four corners (Num 15:38)
const MIRROR = [0, 1, 2, 3, 4, 8, 9, 10, 5, 6, 7, 14, 15, 16, 11, 12, 13, 20, 21, 22, 17, 18, 19];
const mantleGeo = lod => cached('mantle' + lod, () => {
  const g = geo('tallit', lod), A = g.attributes, n = A.position.count, I = g.index.array, b = new Build(), N = [];
  for (const s of [1, -1]) for (let i = 0; i < n; i++) {
    b.p.push(A.position.getX(i) * s, A.position.getY(i), A.position.getZ(i)); b.u.push(A.uv.getX(i), A.uv.getY(i)); { const q = A.color.getX(i), w = A.color.getZ(i), k = q < w * 0.95 ? 0.8 : q; b.c.push(k, k, k); } N.push(A.normal.getX(i) * s, A.normal.getY(i), A.normal.getZ(i));
    for (let k = 0; k < 4; k++) { const j = A.skinIndex.getComponent(i, k); b.j.push(s > 0 ? j : MIRROR[j]); b.w.push(A.skinWeight.getComponent(i, k)); }
  }
  for (let i = 0; i < I.length; i += 3) b.i.push(I[i], I[i + 1], I[i + 2]); for (let i = 0; i < I.length; i += 3) b.i.push(n + I[i], n + I[i + 2], n + I[i + 1]);
  let u1 = 0, v1 = 0; for (let i = 0; i < n; i++) { u1 = Math.max(u1, A.uv.getX(i)); v1 = Math.max(v1, A.uv.getY(i)); }
  for (const s of [1, -1]) for (const [cu, cv] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    let k = 0, best = 9; for (let i = 0; i < n; i++) { const d = Math.abs(A.uv.getX(i) / u1 - cu) + Math.abs(A.uv.getY(i) / v1 - cv); if (d < best) { best = d; k = i; } }
    const ref = (s > 0 ? 0 : n) + k, x = b.p[ref * 3], y = b.p[ref * 3 + 1], z = b.p[ref * 3 + 2];
    for (let q = 0; q < 4; q++) { const o = b.p.length / 3, a = q * 1.57, col = q === 1 ? [0.03, 0.07, 0.3] : [0.85, 0.83, 0.76]; // one strand of blue
      for (let r = 0; r <= 4; r++) for (const w of [-1, 1]) { const f = r / 4; b.p.push(x + Math.cos(a) * (0.002 + f * 0.008) + w * 0.0018, y + 0.01 - f * 0.17, z + Math.sin(a) * (0.002 + f * 0.008)); b.u.push(0, 0); b.c.push(...col); N.push(0, 0, z < 0 ? -1 : 1); for (let c = 0; c < 4; c++) { b.j.push(b.j[ref * 4 + c]); b.w.push(b.w[ref * 4 + c]); } }
      for (let r = 0; r < 4; r++) { const e = o + r * 2; b.i.push(e, e + 1, e + 2, e + 1, e + 3, e + 2); } }
  }
  const r = b.done(); r.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return r;
});
// beard: thin shells over the bearded part of the face, drawn in one call
const beardGeo = (head, lod, layers) => cached('beard' + head + lod + layers, () => {
  const g = geo(head, lod), A = g.attributes, I = g.index.array, map = new Map(), src = [], tri = [];
  for (let i = 0; i < I.length; i += 3) { const t = [I[i], I[i + 1], I[i + 2]]; if (Math.max(...t.map(k => A.aBlink.getW(k))) < 0.06) continue; for (const k of t) { if (!map.has(k)) { map.set(k, src.length); src.push(k); } tri.push(map.get(k)); } }
  const r = new THREE.BufferGeometry(), n = src.length, layer = new Float32Array(n * layers), idx = new Uint16Array(tri.length * layers);
  for (const k in A) { const a = A[k], T = a.array.constructor, o = new T(n * layers * a.itemSize); for (let l = 0; l < layers; l++) for (let i = 0; i < n; i++) for (let c = 0; c < a.itemSize; c++) o[(l * n + i) * a.itemSize + c] = a.array[src[i] * a.itemSize + c]; r.setAttribute(k, new THREE.BufferAttribute(o, a.itemSize, a.normalized)); }
  for (let l = 0; l < layers; l++) { layer.fill((l + 0.5) / layers, l * n, l * n + n); for (let i = 0; i < tri.length; i++) idx[l * tri.length + i] = l * n + tri[i]; }
  r.setAttribute('aLayer', new THREE.BufferAttribute(layer, 1)); r.setIndex(new THREE.BufferAttribute(idx, 1)); return r;
});
// loose curls over the hair mesh, so its outline is hair and not a cap
const fuzzGeo = (name, layers) => cached('fuzz' + name + layers, () => {
  const g = geo(name, layers > 6 ? 1 : 2), P = g.attributes.position, N = g.attributes.normal, n = P.count, I = g.index.array, r = new THREE.BufferGeometry(), p = new Float32Array(n * layers * 3), m = new Float32Array(n * layers * 3), a = new Float32Array(n * layers), idx = new Uint16Array(I.length * layers);
  let cx = 0, cy = 0, cz = 0; for (let i = 0; i < n; i++) { cx += P.getX(i) / n; cy += P.getY(i) / n; cz += P.getZ(i) / n; }
  for (let l = 0; l < layers; l++) { for (let i = 0; i < n; i++) { const o = l * n + i; let nx = N.getX(i), ny = N.getY(i), nz = N.getZ(i); if (nx * (P.getX(i) - cx) + ny * (P.getY(i) - cy) + nz * (P.getZ(i) - cz) < 0) { nx = -nx; ny = -ny; nz = -nz; } p.set([P.getX(i), P.getY(i), P.getZ(i)], o * 3); m.set([nx, ny, nz], o * 3); a[o] = (l + 0.5) / layers; } for (let i = 0; i < I.length; i++) idx[l * I.length + i] = l * n + I[i]; }
  r.setAttribute('position', f32(3, p)); r.setAttribute('normal', f32(3, m)); const U = g.attributes.uv, uv = new Float32Array(n * layers * 2); for (let l = 0; l < layers; l++) uv.set(U.array, l * n * 2);
  r.setAttribute('uv', f32(2, uv)); r.setAttribute('aLayer', f32(1, a)); r.setIndex(new THREE.BufferAttribute(idx, 1)); return r;
});
const NOISE = `float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
`;
function fuzzShader(mat) {
  mat.onBeforeCompile = s => {
    s.vertexShader = 'attribute float aLayer; varying vec3 vB; varying float vL;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vB = position; vL = aLayer; transformed += normal * (0.001 + aLayer * 0.011);');
    s.fragmentShader = 'varying vec3 vB; varying float vL;\n' + NOISE + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { if (diffuseColor.a < 0.45) discard; vec3 q = vB + vL * 0.006 * vec3(sin(vB.y * 260.0), cos(vB.x * 240.0), sin(vB.x * 220.0 + 1.0)); float c = n3(q * 130.0), k = n3(q * 620.0); if (c * 0.6 + k * 0.5 < 0.3 + vL * 0.5) discard; diffuseColor.rgb *= 0.35 + 0.8 * vL + 0.5 * (k - 0.4); }`);
  };
  mat.customProgramCacheKey = () => 'fuzz'; return mat;
}
// both eyeballs in one mesh, the iris painted by position
const eyesGeo = head => cached('eyes' + head, () => {
  const R = 0.0124, b = new Build(), uv = [], s = new THREE.SphereGeometry(R, 14, 8), J = H[head[0] === 'f' ? 'female' : 'male'].bones[4];
  for (const e of H.mesh[head][0].eyes) { b.add(s, new THREE.Matrix4().makeTranslation(e[0] - J[0], e[1] - J[1], e[2] - J[2]), 4); const P = s.attributes.position; for (let i = 0; i < P.count; i++) P.getZ(i) < 0 ? uv.push(0.707 + P.getX(i) / R * 0.255, 0.707 + P.getY(i) / R * 0.255) : uv.push(0.5, 0.94); }
  const g = b.done(); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g;
});

// ---- textures and shaders
const loader = new THREE.TextureLoader(), texCache = {};
function tex(name) { if (!texCache[name]) { const t = texCache[name] = loader.load('people/' + name + '.webp?v=90', undefined, undefined, () => { console.warn('picture not loaded', name); window.__faults?.note('picture not loaded: people/' + name + '.webp'); }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = phone ? 2 : 4; setTimeout(() => { if (t.image && !t.image.complete) { console.warn('picture still coming after 60 s', name); window.__faults?.note('picture slow: people/' + name + '.webp over 60 s'); } }, 60000); } return texCache[name]; }
const EYE_Y = { value: H.mesh.m0[0].eyes[0][1] };
const FACE_PARS = 'attribute vec4 aBlink, aOpen, aSmile, aBrow; uniform vec4 uFace;\n', FACE = 'transformed += 0.03 * (aBlink.xyz * uFace.x + aOpen.xyz * uFace.y + aSmile.xyz * uFace.z + aBrow.xyz * uFace.w);\n';
// skin: the edge of the shadow turns warm, as light passes through the skin
const SKIN = `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
  { float nl = dot(normal, directionalLights[0].direction); reflectedLight.directDiffuse *= mix(vec3(1.2, 0.9, 0.82), vec3(1.0), smoothstep(0.0, 0.45, nl)); }
#endif`;
// robe = { on, hem, dye }: a seated person's robe lies tight over the legs, so the legs themselves are drawn as robe down to the hem
const HERE = { value: 0 }, melt = (mat, s) => { s.uniforms.uGone = mat.userData.gone || HERE; s.fragmentShader = 'uniform float uGone;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n { vec2 q = mod(floor(gl_FragCoord.xy), 4.0); if (uGone > mod(q.x * 2.0 + q.y * 3.0 + floor(q.x * 0.5) * 7.0 + floor(q.y * 0.5) * 5.0, 16.0) / 16.0 + 0.03) discard; }'); }; // uGone: 1 nothing to be seen, 0 all of it, in a fine dither
const melting = (m) => { const c = m.clone(); c.onBeforeCompile = (s) => melt(c, s); c.customProgramCacheKey = () => 'melting'; return c; }; // a copy of a material that many share, for the one who can melt away
function skinShader(mat, face, robe) {
  mat.onBeforeCompile = s => {
    if (face) { s.uniforms.uFace = face; s.vertexShader = FACE_PARS + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + FACE); }
    if (robe) {
      s.uniforms.uSeat = robe.on; s.uniforms.uHem = robe.hem; s.uniforms.uDye = robe.dye;
      s.vertexShader = 'uniform float uSeat, uHem; varying float vRobe;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        { float ax = abs(position.x); transformed -= normal * 0.018 * smoothstep(1.15, 1.19, position.y) * smoothstep(0.31, 0.28, ax) * smoothstep(0.0, 0.03, mix(1.33, 1.5, smoothstep(0.09, 0.14, ax)) - position.y); } // the skin well under the tunic keeps back from it, so that a raised arm does not break through the cloth
        vRobe = uSeat * step(abs(position.x), 0.32) * step(position.y, 1.0) * (position.y - uHem); if (vRobe > 0.0) transformed += normal * (0.012 + 0.016 * smoothstep(0.0, 0.05, vRobe) + 0.005 * sin(position.y * 46.0 + position.x * 30.0));`);
      s.fragmentShader = 'uniform vec3 uDye; varying float vRobe;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n if (vRobe > 0.0) diffuseColor.rgb = uDye * (0.82 + 0.18 * smoothstep(0.0, 0.02, vRobe));');
    }
    s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', SKIN); melt(mat, s);
  };
  mat.customProgramCacheKey = () => 'skin' + !!face + !!robe; return mat;
}
function beardShader(mat, face, uLen) {
  mat.onBeforeCompile = s => {
    s.uniforms.uFace = face; s.uniforms.uLen = uLen; s.uniforms.uEyeY = EYE_Y;
    s.vertexShader = FACE_PARS + 'attribute float aLayer; uniform float uLen, uEyeY; varying vec3 vB; varying float vL;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${FACE} vB = position; vL = aLayer; { float m = smoothstep(0.12, 0.95, aBlink.w), chin = 0.22 + 0.78 * smoothstep(uEyeY - 0.075, uEyeY - 0.105, position.y); transformed += (normalize(objectNormal) + vec3(0.0, -0.9 * chin, -0.15) * aLayer) * aLayer * uLen * m * chin; vL = aLayer + (1.0 - m) * 0.95; }`);
    s.fragmentShader = 'varying vec3 vB; varying float vL;\n' + NOISE + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { float c = n3(vB * vec3(110.0, 60.0, 110.0)), k = n3(vB * vec3(900.0, 260.0, 900.0) + c * 4.0); if (k * 0.75 + c * 0.35 < vL * 0.8 + 0.08) discard; diffuseColor.rgb *= 0.3 + 0.9 * vL + 0.5 * (k - 0.4); }`);
  };
  mat.customProgramCacheKey = () => 'beard'; return mat;
}
// clothes below the girdle trail behind the walker, stir in the wind, and are held out by the thighs, shins and calves
const CLOTH_PARS = 'uniform vec4 uSway; uniform vec3 uLeg[6];\n', SWAY = `#include <begin_vertex>
  { float k = clamp((1.0 - position.y) / 0.7, 0.0, 1.0); k *= k; float a = uSway.w * 3.1 + position.x * 9.0 + position.z * 7.0; transformed.xz += k * (uSway.xy + (0.3 + abs(uSway.xy) * 4.0) * uSway.z * vec2(sin(a), cos(a * 0.8 + 1.0))); }`;
const LEGS = `#include <skinning_vertex>
  if (HOLD > 0.01) transformed += normal * 0.008; // worn over the tunic
  if (position.y < 0.95) {
    vec2 n = normalize(normal.xz * 0.6 + normalize(vec2(position.x, position.z) + 1e-4)); float keep = smoothstep(0.95, 0.68, position.y);
    for (int i = 0; i < 6; i++) { if (i == 2 || i == 5) continue;
      vec3 a = uLeg[i], b = uLeg[i + 1]; float t = clamp((a.y - transformed.y) / max(a.y - b.y, 0.02), 0.0, 1.0); vec2 d = mix(a, b, t).xz - transformed.xz; float r = (i == 0 || i == 3 ? mix(0.085, 0.062, t) : mix(0.084, 0.056, t)) + HOLD;
      float out_ = dot(d, n) + r, side = abs(dot(d, vec2(-n.y, n.x))); float most = HOLD > 0.01 ? 0.17 : 0.4; if (i == 1 || i == 4) most = min(most, mix(0.07, 0.4, smoothstep(0.1, 0.3, a.y - b.y))); // a shin lifted level in a run slips out under the hem
      transformed.xz += n * clamp(out_, 0.0, most) * keep * (1.0 - smoothstep(r * 0.7, r * 2.0, side));
      if ((i == 0 || i == 3) && a.y - b.y < 0.28) { // seated: the cloth lies over the level thigh and the knee
        vec3 ax = b - a; float k = clamp(dot(transformed - a, ax) / dot(ax, ax), 0.0, 1.0), lv = 1.0 - smoothstep(0.16, 0.28, a.y - b.y), need = mix(0.095, 0.082, k) + HOLD; vec3 o = transformed - (a + ax * k); float l = length(o);
        if (l < need) transformed += (normalize(o + vec3(0.0, 0.03, 0.0)) * need - o) * lv; } } }`;
function clothShader(mat, U, hold, bands) {
  mat.onBeforeCompile = s => {
    s.uniforms.uSway = U.sway; s.uniforms.uLeg = U.legs;
    if (bands && bands.value) { s.uniforms.uClavi = bands; s.vertexShader = 'varying vec3 vCl;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vCl = position;'); s.fragmentShader = 'uniform vec4 uClavi; varying vec3 vCl;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n { float e = abs(abs(vCl.x) - 0.098); diffuseColor.rgb = mix(diffuseColor.rgb, uClavi.rgb * 1.6 * diffuseColor.g / max(diffuse.g, 0.05), uClavi.a * (1.0 - smoothstep(0.013, 0.015, e))); }'); }
    else if (bands) { s.vertexShader = 'varying float vBand;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vBand = uv.y;'); s.fragmentShader = 'varying float vBand;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n { float e = min(vBand, 2.06 - vBand); if (vBand > 0.01 && e > 0.1 && e < 0.135) diffuseColor.rgb = vec3(0.035, 0.055, 0.115); }'); }
    const v = s.vertexShader.replace('#include <begin_vertex>', SWAY).replace('#include <skinning_vertex>', LEGS.replaceAll('HOLD', hold.toFixed(3)));
    s.vertexShader = CLOTH_PARS + v; melt(mat, s);
  };
  mat.customProgramCacheKey = () => 'cloth' + hold + (bands && bands.value ? 'clavi' : !!bands); return mat;
}

const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3(), _v5 = new THREE.Vector3(), _v6 = new THREE.Vector3(), _v7 = new THREE.Vector3(), _v8 = new THREE.Vector3(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _x = new THREE.Vector3(1, 0, 0);
const _fr = new THREE.Frustum(), _s = new THREE.Sphere(new THREE.Vector3(), 2.2), _m = new THREE.Matrix4();
const RIG = {}; // materials every person shares
function rigMats(sh) {
  if (RIG.leather) return RIG; const std = o => new THREE.MeshStandardMaterial(o);
  RIG.leather = std({ color: 0x5a3622, roughness: 0.62, metalness: 0.05, vertexColors: true, side: THREE.DoubleSide });
  RIG.eye = new THREE.MeshPhysicalMaterial({ map: sh.eyeTex, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 });
  RIG.lash = {}; for (const k of ['lash_m', 'lash_f']) RIG.lash[k] = std({ map: tex(k), color: 0x1a1210, roughness: 0.9, transparent: true, alphaTest: 0.2, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true });
  RIG.tefillin = std({ color: 0x141210, roughness: 0.5 }); RIG.cord = std({ color: 0x1c1712, roughness: 0.7 });
  RIG.yarn = std({ color: 0x1d5f9e, roughness: 0.95, bumpMap: sh.linenBump, bumpScale: 0.01 });
  return RIG;
}
// the skins below were painted for one light tone; a person's own tone is a tint over it
const TONE = new THREE.Color(0xd8a278), _c1 = new THREE.Color();

  // Motion capture tables made by motion.py from the CMU library (mocap.cs.cmu.edu, free for any use): 43 bytes a frame.
  const MOTION = {w0:{o:0,n:32,d:1.85},w1:{o:1376,n:32,d:1.67},w2:{o:2752,n:32,d:1.54},w3:{o:4128,n:32,d:2.0},r0:{o:5504,n:32,d:3.11},t0:{o:6880,n:100,s:10},t1:{o:11180,n:100,s:10},i0:{o:15480,n:140,s:14},i1:{o:21500,n:140,s:14}};
  const MO = Int8Array.from(atob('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'), (c) => c.charCodeAt(0));
  // Recorded clips softened: standing people rest their arms, talkers gesture in front of the chest, and the hand follows the forearm.
  const calm = (C, MO) =>{ const U=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)}, REST=[[.12,-.98,.05],[.06,-.95,-.3],[.0,-.95,-.32]], TALK=[[.16,-.96,-.12],[-.08,-.62,-.78],[-.12,-.55,-.83]], side=(v,s)=>[v[0]*s,v[1],v[2]];
  const get=k=>Array.from({length:C[k].n},(_,f)=>Array.from(MO.subarray(C[k].o+f*43,C[k].o+f*43+43))), set=(k,R)=>R.forEach((r,f)=>r.forEach((v,j)=>MO[C[k].o+f*43+j]=Math.max(-127,Math.min(127,Math.round(v)))));
  const mean=R=>R[0].map((_,j)=>R.reduce((a,r)=>a+r[j],0)/R.length), soft=(R,h)=>R.map((_,f)=>R[0].map((_,j)=>{let a=0,w=0;for(let d=-h;d<=h;d++){const g=1+Math.cos(Math.PI*d/(h+1));a+=g*R[(f+d+R.length)%R.length][j];w+=g}return a/w}));
  const dir=(r,j)=>U(r.slice(j*3,j*3+3)), put3=(r,j,v)=>{v=U(v);for(let a=0;a<3;a++)r[j*3+a]=v[a]*127}, straight=(R,k)=>{for(const r of R)for(const j of [2,5]){const a=dir(r,j-1),h=dir(r,j);put3(r,j,a.map((x,i)=>x*(1-k)+h[i]*k))}};
  const LEGS=mean(get('t0')).slice(18,30);
  const still=(R,arms,legs,trunk)=>{const m=mean(R),rest=[0,1,2,3,4,5].map(j=>side(arms.R[j%3],j<3?1:-1));for(const r of R){for(let j=0;j<6;j++){const d=dir(r,j),a=dir(m,j),q=rest[j].map((x,i)=>x+arms.k*(d[i]-a[i]));put3(r,j,q)}for(let j=6;j<10;j++){const d=dir(r,j),a=dir(m,j);put3(r,j,LEGS.slice((j-6)*3,(j-5)*3).map((x,i)=>x/127+legs*(d[i]-a[i])))}for(let j=30;j<39;j++)r[j]=m[j]*.5+trunk*(r[j]-m[j]);r[39]=r[40]=0;r[41]=legs*(r[41]-m[41]);r[42]=m[42]+legs*(r[42]-m[42])}};
  for(const k of ['i0','i1']){const R=soft(get(k),6);still(R,{R:REST,k:.16},.1,.5);straight(R,.1);set(k,R)}
  // both speakers come from the quieter recording; the second starts half way through, with left and right exchanged
  const T=soft(get('t0'),2);still(T,{R:TALK,k:.5},.1,.7);for(const r of T){for(const j of [0,3]){const d=dir(r,j);d[1]=Math.min(d[1],-.8);put3(r,j,d)}for(const j of [1,4]){const d=dir(r,j);d[1]=Math.min(d[1],.05);d[2]=Math.min(d[2],-.35);put3(r,j,d)}}straight(T,.25);
  const flip=r=>{const o=r.slice();for(const [a,b] of [[0,3],[1,4],[2,5],[6,8],[7,9]])for(const [p,q] of [[a,b],[b,a]])for(let i=0;i<3;i++)o[p*3+i]=r[q*3+i]*(i?1:-1);for(let j=30;j<39;j+=3){o[j+1]=-r[j+1];o[j+2]=-r[j+2]}o[41]=-r[41];return o};
  set('t0',T);set('t1',T.map((_,f)=>flip(T[(f+50)%100])));
  for(const k of ['w0','w1','w2','w3','r0']){const R=get(k);straight(R,.2);set(k,R)} };
  calm(MOTION, MO); const SHIELD = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 0.12), MS = [...Array(30).fill(1 / 127), ...Array(9).fill(0.01), 1 / 80, 1 / 80, 1 / 400, 1 / 400], MB = new Float32Array(43), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _qc = new THREE.Quaternion(), _qi = new THREE.Quaternion();
  let KIT = null; const _qS = new THREE.Vector3(), _qU = new THREE.Vector3(), _mS = new THREE.Matrix4(), TURNX = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
  const mocap = (k, u, w) => { // add w parts of clip k at u (0..1 of its loop) to the blend MB
    if (w < 0.004) return; const C = MOTION[k], x = (u - Math.floor(u)) * C.n, i = Math.floor(x) % C.n, f = x - Math.floor(x), a = C.o + i * 43, b = C.o + ((i + 1) % C.n) * 43;
    for (let j = 0; j < 43; j++) MB[j] += w * MS[j] * (MO[a + j] * (1 - f) + MO[b + j] * f);
  };
  const turn = (q, j, k) => { const x = MB[j] * k, y = MB[j + 1] * k, z = MB[j + 2] * k, l = Math.hypot(x, y, z); return l > 1e-5 ? q.setFromAxisAngle(_v1.set(x / l, y / l, z / l), l) : q.identity(); };
  const LEG = 0.82, runs = (pace) => { const k = Math.max(0, Math.min(1, ((pace || 0) - 2.3) / 1.5)); return k * k * (3 - 2 * k); }, gaitOf = (id) => 'w' + (Math.abs(Math.floor(id || 0)) % 4);
  window.__stride = (id, pace) => { const r = runs(pace); return LEG * (MOTION[gaitOf(id)].d * (1 - r) + MOTION.r0.d * r); }; // metres in one whole stride, so the feet do not slide
// The hair net of a woman who wears no veil: a sprang net of dyed wool that gathers all the hair behind, with a band round its edge.
// Such nets were found at Masada and in the caves of Murabba'at, and the Mishnah lists their parts (sevakha: Shabbat 6:1, Kelim 28:9-10). One opaque skin: the hair in its meshes is painted, not cut.
const NET_DYES = [0xb0563c, 0xc79a4a, 0x56657f, 0xd9c49a, 0x8e4a4e];
const netDye = (id) => NET_DYES[Math.floor(id / 5) % NET_DYES.length];
const netGeo = (l) => cached('net' + l, () => { const n = l === 2 ? 18 : 32, m = l === 2 ? 7 : 14, p = [], u = [], x = [], a = Math.atan2(0.35, 0.94);
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const f = i / n * Math.PI * 2, c = Math.cos(f), q = j / m * (1.64 + 0.22 * c), X = Math.sin(q) * Math.sin(f), Y0 = Math.sin(q) * c, Z0 = Math.cos(q), Y = Y0 * Math.cos(a) + Z0 * Math.sin(a), Z = Z0 * Math.cos(a) - Y0 * Math.sin(a);
    const bag = Math.max(0, Z) * Math.max(0, 0.35 - Y), tie = j === m ? 0.985 : 1; p.push(X * (0.093 + 0.012 * bag) * tie, 1.64 + Y * (0.127 + 0.03 * bag) * tie, -0.006 + Z * (0.137 + 0.075 * bag) * tie); u.push(i / n * 20, j / m); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i; x.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(x); g.computeVertexNormals(); return g; });
const netMap = () => { const w = 32, h = 512, d = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = y / h, r = v * 18 % 1, s = Math.abs(x / w - 0.5) * 2, t = Math.abs(r - 0.5) * 2, e = Math.abs(s + t - 1), row = Math.floor(v * 18), band = v > 0.9;
    const k = band ? (v > 0.925 && v < 0.975 ? 0.62 : 0.95) - 0.12 * (y >> 1 & 1) : e < 0.36 ? (row % 6 === 4 ? 0.6 : 1) * (1 - e * 0.9) : 0.1, o = (y * w + x) * 4; d[o] = d[o + 1] = d[o + 2] = 255 * k; d[o + 3] = 255; }
  const t = new THREE.DataTexture(d, w, h); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
class ThreeHuman {
  constructor(shared, isFemale, isHero, longSleeves, hasTallit, soldier = false) {
    const M = rigMats(shared); this.shared = shared;
    this.isFemale = isFemale; this.isHero = isHero; this.sex = isFemale ? 'female' : 'male';
    this.spec = { bones: H[this.sex].bones, parents: H.parents };
    this.root = new THREE.Group(); this.bones = []; this.restLocal = [];
    this.spec.bones.forEach((p, i) => {
      const b = new THREE.Bone(), a = H.parents[i], q = a < 0 ? [0, 0, 0] : this.spec.bones[a];
      b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (a >= 0) this.bones[a].add(b);
      this.restLocal.push(b.position.clone()); this.bones.push(b);
    });
    this.root.add(this.bones[0]); this.root.updateMatrixWorld(true); this.skeleton = new THREE.Skeleton(this.bones);
    this.face = { value: new THREE.Vector4() }; this.sway = { value: new THREE.Vector4() }; this.beardLen = { value: 0.03 }; this.lod = -1; this.parts = [];

    const skin = (face, robe) => skinShader(new THREE.MeshStandardMaterial({ roughness: 0.6, bumpMap: shared.skinBump, bumpScale: isHero ? 0.25 : 0.15 }), face, robe);
    this.robe = { on: { value: 0 }, hem: { value: isFemale ? 0.2 : 0.44 }, dye: { value: new THREE.Color() } }; this.skinMat = skin(null, this.robe); this.skinMat.map = tex('body_' + this.sex); this.headMat = skin(this.face);
    const U = this.cloth = { sway: this.sway, legs: { value: Array.from({ length: 6 }, () => new THREE.Vector3(0, -9, 0)) } };
    const cloth = (c, hold, bands) => clothShader(new THREE.MeshStandardMaterial({ color: c, vertexColors: true, roughness: 0.92, map: shared.clothMap, bumpMap: shared.linenBump, bumpScale: 0.4, side: THREE.DoubleSide }), U, hold, bands);
    const drape = (make, mat, hold) => { const m = this.skinned(make, mat, true); m.customDepthMaterial = clothShader(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), U, hold); return m; };
    this.tunic = isFemale ? 'tunic_f' : longSleeves ? 'tunic_ml' : 'tunic_m';
    this.bodyMesh = this.skinned(l => geo('body_' + this.sex, l), this.skinMat, true);
    this.headMesh = this.skinned(l => geo(this.head, l), this.headMat, true);
    this.clavi = soldier ? null : { value: new THREE.Vector4() }; this.tunicMat = cloth(0xd8c29d, 0.008, this.clavi); this.tunicMesh = drape(l => geo(this.tunic, l), this.tunicMat, 0.008);
    this.beltMat = M.leather; const priest = longSleeves && !isFemale && !isHero; this.beltMesh = this.skinned(l => priest ? sandalGeo(this.sex, !this.barefoot, l === 2) : leatherGeo(this.tunic, this.sex, !this.barefoot, l === 2), M.leather);
    if (priest) { shared.linen ||= new THREE.MeshStandardMaterial({ color: 0xf6efe0, map: shared.clothMap, bumpMap: shared.linenBump, bumpScale: 0.4, roughness: 0.92, side: THREE.DoubleSide }); const m = new THREE.Mesh(turbanGeo(), shared.linen); m.castShadow = true; this.bones[4].add(m); }
    if (priest) this.skinned(l => sashGeo(this.tunic, l === 2), shared.sashMat ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, bumpMap: shared.linenBump, bumpScale: 0.4, side: THREE.DoubleSide }));
    if (hasTallit) { this.mantleMat = cloth(0xf4ead0, 0.03, true); this.mantleMesh = drape(mantleGeo, this.mantleMat, 0.03); }
    if (isFemale || !isHero) { this.veilMat = cloth(0xe6d6b8, 0.03); }
    if (isFemale) this.veilMesh = drape(l => geo('veil_f', l), this.veilMat, 0.03);

    // hair, lashes and eyes sit on the head bone
    const hp = this.spec.bones[4], onHead = (g, m, off = true) => { const x = new THREE.Mesh(g, m); if (off) x.position.set(-hp[0], -hp[1], -hp[2]); this.bones[4].add(x); return x; };
    this.hairName = isFemale ? 'hair_f' : 'hair_m';
    this.hairMat = new THREE.MeshStandardMaterial({ map: tex(this.hairName), color: 0x2b1c15, roughness: 0.62, alphaTest: 0.42, side: THREE.DoubleSide });
    this.hairMesh = onHead(geo(this.hairName, 2), this.hairMat); this.hairMesh.castShadow = true;
    this.fuzzMat = fuzzShader(new THREE.MeshStandardMaterial({ map: tex(this.hairName), roughness: 0.8, side: THREE.DoubleSide })); this.fuzz = new THREE.Mesh(fuzzGeo(this.hairName, isHero ? (phone ? 7 : 9) : 5), this.fuzzMat); this.hairMesh.add(this.fuzz);
    if (isFemale && !isHero) { shared.netMap ||= netMap(); this.netMat = new THREE.MeshStandardMaterial({ map: shared.netMap, bumpMap: shared.netMap, bumpScale: 0.8, roughness: 0.92, side: THREE.DoubleSide }); this.net = onHead(netGeo(2), this.netMat); this.net.castShadow = true; this.net.visible = false; }
    this.lash = onHead(cached('lash' + isFemale, () => cut(geo(isFemale ? 'lash_f' : 'lash_m'), (P, i) => P.getY(i) > H.mesh[isFemale ? 'f0' : 'm0'][0].eyes[0][1] - 0.001)), M.lash[isFemale ? 'lash_f' : 'lash_m']);
    this.head = isFemale ? 'f0' : isHero ? 'm0' : 'm1'; this.headMat.map = tex(this.head); // from the start: a shader made without a picture keeps the face white
    this.eyes = onHead(eyesGeo(this.head), M.eye, false);
    if (!isFemale) { this.beardMat = beardShader(new THREE.MeshStandardMaterial({ color: 0x2b1c15, roughness: 0.75, side: THREE.DoubleSide }), this.face, this.beardLen); this.beardMesh = this.skinned(l => beardGeo(this.head, l, isHero ? 14 : l === 2 ? 3 : 7), this.beardMat); }
    if (!isFemale && !isHero) { // group marks: phylactery box on the brow, head cloth with a cord
      this.tefillin = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.03, 0.032), M.tefillin); this.tefillin.position.set(0, 0.112, -0.098); this.tefillin.rotation.x = 0.45; this.bones[4].add(this.tefillin);
      this.headCloth = this.skinned(l => cached('headcloth' + l, () => cut(geo('veil_f', l), (P, i) => P.getY(i) > 1.41)), this.veilMat, true);
      this.cord = new THREE.Mesh(new THREE.TorusGeometry(0.094, 0.008, 6, 24), M.cord); this.cord.rotation.x = Math.PI / 2 - 0.2; this.cord.scale.set(0.98, 1.2, 1); this.cord.position.set(0, 0.122, 0.012); this.bones[4].add(this.cord);
      // the courier's ball of blue-dyed wool (the thread the player follows)
      this.yarn = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), M.yarn); this.yarn.position.set(0, -0.09, 0.02); this.yarn.visible = false; this.bones[7].add(this.yarn);
    }
    if (soldier) this.addSoldierKit(shared);
    // fingers curl round the axis that runs across the palm
    this.curlAxis = [17, 20].map((f, k) => {
      const s = k ? -1 : 1, d = this.restLocal[f + 1].clone().normalize(), a = this.restLocal[f + 2].clone(); a.addScaledVector(d, -a.dot(d)).normalize();
      const t = d.clone().applyAxisAngle(a, 0.3).sub(d); if (t.x * -s * 0.5 - t.y < 0) a.negate(); return a;
    });
    this.setLod(isHero ? (phone ? 1 : 0) : 2); this.root.visible = false; this.px = null;
  }
  skinned(make, mat, shadow) { const m = new THREE.SkinnedMesh(new THREE.BufferGeometry(), mat); m.castShadow = !!shadow; m.receiveShadow = true; m.frustumCulled = false; m.bind(this.skeleton); this.root.add(m); this.parts.push([m, make]); return m; }
  setLod(l) {
    if (l === this.lod) return; this.lod = l; for (const [m, make] of this.parts) m.geometry = make(l);
    if (this.net) this.net.geometry = netGeo(l); this.hairMesh.geometry = this.veilOn || this.net ? cached('fringe' + l, () => cut(geo('hair_f', l), (P, i) => P.getZ(i) < -0.03 && P.getY(i) > 1.58)) : geo(this.hairName, l); this.lash.visible = this.fuzz.visible = l < 2; if (this.isFemale || this.noFuzz) this.fuzz.visible = false;
  }
  refresh() { const l = this.lod; this.lod = -1; this.setLod(l); }

  // Auxiliary infantryman of the Judaea garrison (cohorts raised at Caesarea and Sebaste):
  // mail shirt over the tunic, iron helmet with neck and cheek guards, flat oval shield,
  // spear and a short sword on the right hip.
  addSoldierKit(shared) {
    if (!shared.soldierKit) {
      const mail = cut(geo('tunic_m', 1), (P, i) => P.getY(i) > 0.5), p = mail.attributes.position.clone(), n = mail.attributes.normal; mail.setAttribute('position', p);
      for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * 0.012, Math.max(0.76, p.getY(i) + n.getY(i) * 0.012), p.getZ(i) + n.getZ(i) * 0.012); // stands off the cloth
      const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
      g.fillStyle = '#777'; g.fillRect(0, 0, 64, 64);
      for (let y = 0; y < 64; y += 4) for (let x = (y / 4) % 2 * 2; x < 64; x += 4) { g.fillStyle = '#d0d0d0'; g.beginPath(); g.arc(x, y, 1.6, 0, 6.3); g.fill(); g.fillStyle = '#333'; g.beginPath(); g.arc(x, y, 0.7, 0, 6.3); g.fill(); }
      const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(14, 14);
      const iron = new THREE.MeshStandardMaterial({ color: 0x8b8a86, metalness: 0.8, roughness: 0.42 });
      const helm = new THREE.Group();
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.118, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), iron); dome.scale.set(1, 1.05, 1.1); helm.add(dome);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.15, 0.05, 20, 1, true, -Math.PI * 0.45, Math.PI * 0.9), iron); neck.position.set(0, -0.02, 0.025); neck.rotation.x = 0.35; helm.add(neck);
      const brow = new THREE.Mesh(new THREE.TorusGeometry(0.119, 0.008, 6, 28), shared.brassMat); brow.rotation.x = Math.PI / 2; brow.scale.set(1, 1.1, 1); brow.position.y = 0.006; helm.add(brow);
      for (const sx of [-1, 1]) { const ch = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.085, 0.06), iron); ch.position.set(sx * 0.112, -0.05, -0.035); ch.rotation.z = sx * 0.12; helm.add(ch); }
      const shield = new THREE.Group();
      const board = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.03, 32), new THREE.MeshStandardMaterial({ color: 0x8a4a2c, roughness: 0.7 }));
      board.rotation.z = Math.PI / 2; board.scale.set(1, 1, 1); shield.add(board); shield.scale.set(1, 1.08, 0.58);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.012, 6, 40), shared.brassMat); rim.rotation.y = Math.PI / 2; shield.add(rim);
      const boss = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), iron); boss.rotation.z = -Math.PI / 2; boss.position.x = 0.015; boss.scale.set(1, 1, 1.6); shield.add(boss);
      const spear = new THREE.Group();
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.015, 2.1, 8), new THREE.MeshStandardMaterial({ color: 0x7a5a3a, roughness: 0.8 })); spear.add(shaft);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.24, 8), iron); tip.position.y = 1.17; spear.add(tip);
      const sword = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.5, 0.07), new THREE.MeshStandardMaterial({ color: 0x4a3324, roughness: 0.6 }));
      const blade = new THREE.Group(), bit = (g, m, y) => { const q = new THREE.Mesh(g, m); q.position.y = y; blade.add(q); return q; }, edge = new THREE.CylinderGeometry(0.0335, 0.0335, 0.44, 4); // the short sword in the hand: grip, guard, blade and point
      bit(edge, iron, 0.31).scale.set(1, 1, 0.17); bit(new THREE.ConeGeometry(0.0335, 0.11, 4), iron, 0.585).scale.set(1, 1, 0.17); bit(new THREE.BoxGeometry(0.085, 0.02, 0.035), sword.material, 0.08); bit(new THREE.CylinderGeometry(0.014, 0.014, 0.1, 8), sword.material, 0.02); bit(new THREE.SphereGeometry(0.024, 10, 8), sword.material, -0.045);
      shared.soldierKit = { mail, mailMat: { tex, iron }, helm, shield, spear, sword, blade };
    }
    const K = KIT = shared.soldierKit;
    if (!shared.mailShirt) shared.mailShirt = new THREE.MeshStandardMaterial({ color: 0x9a9a96, metalness: 0.7, roughness: 0.5, map: K.mailMat.tex, bumpMap: K.mailMat.tex, bumpScale: 0.6 });
    this.mailMesh = new THREE.SkinnedMesh(K.mail, shared.mailShirt);
    this.mailMesh.castShadow = true; this.mailMesh.frustumCulled = false; this.mailMesh.bind(this.skeleton); this.root.add(this.mailMesh);
    const helm = K.helm.clone(); helm.position.set(0, 0.075, 0.005); this.bones[4].add(helm);
    const shield = this.shield = K.shield.clone(); shield.position.set(0.09, -0.12, -0.08); shield.rotation.z = 0.12; this.bones[6].add(shield);
    const spear = this.spear = new THREE.Group(), pole = K.spear.clone(); pole.position.y = 0.12; spear.add(pole); spear.position.copy(this.restLocal[20]); this.bones[10].add(spear);
    this.pole = pole; this.held = shield.position; this.arm(K);
    const sword = K.sword.clone(); sword.position.set(-0.2, -0.08, 0.02); sword.rotation.z = -0.25; this.bones[0].add(sword);
    this.hairMesh.visible = false;
    this.soldier = true;
  }

  configure(skinHex, clothHex, hairHex, mantleHex, covered, barefoot, look = null, id = 0) {
    let head = this.head, stale = false;
    if (!this.isHero) { const old = id % 7 === 5, young = this.soldier; head = this.isFemale ? (old ? 'f2' : id % 2 ? 'f1' : 'f0') : old && !young ? 'm3' : id % 2 ? 'm2' : 'm1'; if (old && !young) hairHex = 0x9a938a; } else if (look && look.head) head = look.head;
    if (head !== this.head || !this.fitted) { this.fitted = true; this.head = head; this.headMat.map = tex(head); this.eyes.geometry = eyesGeo(head); stale = true; { const k = head === 'm0' || head === 'f0' ? 1 : 1.035, h = this.spec.bones[4]; this.hairMesh.scale.setScalar(k); this.hairMesh.position.set(-h[0], 1.63 * (1 - k) - h[1], -0.03 * (1 - k) - h[2]); } }
    if (!!barefoot !== !!this.barefoot) { this.barefoot = !!barefoot; stale = true; }
    if (stale) this.refresh();
    _c1.setHex(skinHex); this.skinMat.color.setRGB(Math.min(1.1, _c1.r / TONE.r * 1.12), Math.min(1.1, _c1.g / TONE.g * 1.12), Math.min(1.1, _c1.b / TONE.b * 1.12), THREE.LinearSRGBColorSpace); this.headMat.color.copy(this.skinMat.color);
    this.tunicMat.color.setHex(clothHex); this.robe.dye.value.copy(this.tunicMat.color); const dark = _c1.setHex(hairHex).g < 0.12 ? 1 : 0.25; this.hairMat.color.setHex(hairHex).multiplyScalar(1 + 3 * dark); this.fuzzMat.color.setHex(hairHex).multiplyScalar(1 + 4 * dark); if (this.beardMat) this.beardMat.color.setHex(hairHex).multiplyScalar(1 + 1.6 * dark);
    if (this.mantleMat && mantleHex) this.mantleMat.color.setHex(mantleHex);
    if (this.beardMesh) this.beardMesh.visible = !!covered;
    this.beardLen.value = this.isHero ? (look && look.beard) || 0.02 : 0.014 + (id % 5) * 0.005;
    if (this.veilMesh) { this.veilMesh.visible = !!covered; if (this.veilOn !== !!covered) { this.veilOn = !!covered; this.refresh(); } if (mantleHex) this.veilMat.color.setHex(mantleHex); }
    if (this.net) { this.net.visible = !covered; this.netMat.color.setHex(netDye(id)); }
    if (this.headCloth) { const on = !!(look && look.headCloth); this.headCloth.visible = this.cord.visible = on; this.noFuzz = on; if (on) this.fuzz.visible = false; if (on) this.veilMat.color.setHex(look.headCloth); this.tefillin.visible = !!(look && look.tefillin); }
  }

  // The player's pose. Between the ground and the saddle lies one movement (from: the pose it starts at), and down is the same one backwards. There were no stirrups:
  // the hands take hold of the saddle, the knees bend, a spring lifts the hips above it, the far leg goes over the rump, and the body turns forward and sits down.
  animate(x, y, z, heading, stridePhase, gait, scale, t, id, pose) {
    if (!this.isHero) return this.stand(x, y, z, heading, stridePhase, gait, scale, t, id, pose);
    const up = !!pose?.rider, now = performance.now(), R = this.root.position; if (this.up !== undefined && up !== this.up && Math.hypot(R.x - x, R.z - z) < 4) this.from = { t: now, p: R.clone(), h: this.root.rotation.y, y: this.bones[0].position.clone(), q: this.bones.map(b => b.quaternion.clone()) }; this.up = up;
    this.stand(x, y, z, heading, stridePhase, gait, scale, t, id, pose); const f = this.from; if (!f) return; const k = (now - f.t) / (up ? 1600 : 1400); if (k >= 1) { this.from = null; return; }
    this.vault(f, k, up); }
  vault(f, k, up) {
    const b = this.bones, R = this.root, q = up ? k : 1 - k, S = (a, c) => { const v = Math.max(0, Math.min(1, (q - a) / (c - a))); return v * v * (3 - 2 * v); }, hump = (a, m, c) => S(a, m) * (1 - S(m, c)), turnTo = (a, c, w) => a + Math.atan2(Math.sin(c - a), Math.cos(c - a)) * w;
    const G = (up ? f.p : R.position).clone(), D = (up ? R.position : f.p).clone(), hG = -(up ? f.h : R.rotation.y), hD = -(up ? R.rotation.y : f.h), fx = Math.sin(hD), fz = -Math.cos(hD), side = (G.x - D.x) * -fz + (G.z - D.z) * fx > 0 ? 1 : -1, face = hD - side * Math.PI / 2; // side: 1 = the animal's right
    // where the body is: up beside the saddle first, then in over it
    const over = 0.42 * S(0.2, 0.5) + 0.58 * S(0.5, 0.82); R.position.set(G.x + (D.x - G.x) * over, G.y + (D.y - G.y) * S(0.2, 0.56) + 0.15 * hump(0.32, 0.6, 0.94), G.z + (D.z - G.z) * over); const h = q < 0.4 ? turnTo(hG, face, S(0, 0.16)) : turnTo(face, hD, S(0.48, 0.86)); R.rotation.y = -h;
    const w = S(0.44, 0.84), v = up ? w : 1 - w; b.forEach((e, i) => { _qa.copy(e.quaternion); e.quaternion.slerpQuaternions(f.q[i], _qa, v); }); _v1.copy(b[0].position); b[0].position.lerpVectors(f.y, _v1, v);
    const bend = 0.17 * hump(0, 0.16, 0.3), lean = 0.5 * hump(0.04, 0.45, 0.9); b[0].position.y -= bend; b[0].rotation.x -= lean * 0.7; b[1].rotation.x -= lean * 0.5; b[2].rotation.x -= lean * 0.3; b[3].rotation.x += lean * 0.6; b[4].rotation.x += lean * 0.4;
    const tip = 0.42 * side * hump(0.26, 0.58, 0.82); b[0].rotation.z += tip; b[1].rotation.z -= tip * 0.5; b[2].rotation.z -= tip * 0.3; /* the hips tip and lift the far leg, and the clothes with it */ this.updateBodyQuats(); R.updateMatrixWorld(true);
    const lay = (i, m, g) => { if (m <= 0) return; _qi.copy(b[i].quaternion); g(); _qa.copy(b[i].quaternion); b[i].quaternion.slerpQuaternions(_qi, _qa, m); this.updateBodyQuats(); }, dir = (x, y, z) => new THREE.Vector3(x, y, z).normalize();
    // the legs. The body's left is +x here; the leg that goes over is the one nearer the rump
    const far = side < 0 ? 14 : 11, near = side < 0 ? 11 : 14, o = side < 0 ? -1 : 1, crouch = Math.acos(Math.max(0.5, 1 - bend / 0.86)), c1 = Math.sin(crouch), c0 = Math.cos(crouch), fly = hump(0.24, 0.58, 0.82), hang = S(0.22, 0.34) * (1 - S(0.5, 0.78)), held = hump(-0.01, 0.12, 0.34);
    for (const g of [far, near]) { lay(g, held, () => this.aim(g, dir(0, -c0, -c1))); lay(g + 1, held, () => this.aim(g + 1, dir(0, -c0, c1))); lay(g + 2, held, () => this.footFlat(g + 2, 0)); }
    lay(near, hang, () => this.aim(near, dir(-o * 0.08, -1, -0.12))); lay(near + 1, hang, () => this.aim(near + 1, dir(-o * 0.04, -1, 0.3))); lay(near + 2, hang, () => this.footFlat(near + 2, -0.5));
    lay(far, fly, () => this.aim(far, dir(o * 0.85, -0.12, 0.5))); lay(far + 1, fly, () => this.aim(far + 1, dir(o * 0.7, -0.08, 0.75))); lay(far + 2, fly, () => this.aim(far + 2, dir(o * 0.6, -0.5, 0.3)));
    // the hands hold the front and the back of the saddle, whichever is on their side
    const grip = S(0.02, 0.15) * (1 - S(0.72, 0.94)); if (grip > 0) for (const l of [1, -1]) { const e = l === -side ? 0.27 : -0.1, i = l > 0 ? 5 : 8, was = [0, 1, 2].map((n) => b[i + n].quaternion.clone()), P = _v3.set(D.x + fx * e, D.y + 0.93, D.z + fz * e); R.worldToLocal(P); this.reach(i, i + 1, i + 2, P.clone(), l); for (let n = 0; n < 3; n++) { _qa.copy(b[i + n].quaternion); b[i + n].quaternion.slerpQuaternions(was[n], _qa, grip); } this.updateBodyQuats(); this.curl(l > 0 ? 0 : 1, 0.5 + 0.6 * grip); }
    this.updateLegs(); }
  stand(x, y, z, heading, stridePhase, gait, scale, t, id, pose) {
    const E = window.__threeEng, cam = E && E.camera, sc = (scale || 1) * (this.isFemale ? 0.95 : 1), dc = cam ? Math.hypot(cam.position.x - x, cam.position.z - z) : 9;
    // a passer-by who walks right into the camera would fill the screen with a head: hide people that close to the lens
    this.root.visible = this.isHero || !cam || dc > 0.9 || cam.position.y > y + 2.4 || cam.position.y < y - 0.3;
    if (this.root.visible && !this.isHero && cam && dc > 6) { _s.center.set(x, y + 1, z); if (!_fr.intersectsSphere(_s)) { this.root.visible = false; return; } } // out of sight: no pose, no draw
    if (!this.isHero) this.setLod(dc < (phone || window.__lowFx ? 2.6 + 4 * (window.__detail ?? 0.6) : 9) * (this.lod === 2 ? 1 : 1.15) ? 1 : 2);
    this.root.position.set(x, y, z); this.root.rotation.set(0, -heading, 0, 'YXZ');
    this.root.scale.set(-sc, sc, sc); // the bones on +x are posed as the left side, and a person who faces -z has the left on -x
    if (this.yarn) this.yarn.visible = !!(pose && pose.courier);

    const b = this.bones, pwr = Math.max(0, Math.min(1.4, gait || 0)), g1 = Math.min(1, pwr), sp = stridePhase || 0, idle = 1 - g1, L = 1, R = -1;
    const dt = this.dt = Math.min(0.1, Math.max(0, t - (this.lt || t))); this.lt = t;
    this.liveFace(t, id, pose, dt); this.swayCloth(x, z, heading, t, dt, id);
    const breath = Math.sin(t * 1.5 + id) * 0.014, shift = Math.sin(t * 0.31 + id * 1.7) * idle; // the weight moves slowly from leg to leg
    const s = Math.sin(sp), c = Math.cos(sp);

    // turn the head to the player when they stand close, else look about
    let yawTo = Math.sin(t * 0.37 + id * 2.3) * 0.3 * idle; const hero = E && E.heroRig;
    if (!this.isHero && hero && hero.root.visible && !(pose && pose.fall)) { const dx = hero.root.position.x - x, dz = hero.root.position.z - z, d = Math.hypot(dx, dz); if (d < 3.2 && d > 0.3) { let a = Math.atan2(dx, -dz) - heading; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) < 1.5) yawTo = Math.max(-0.95, Math.min(0.95, a)) * (pwr > 0.2 ? 0.5 : 1); } }
    this.look = (this.look || 0) + (yawTo - (this.look || 0)) * Math.min(1, dt * 4);
    const nod = (pose?.nod || 0) * 0.5 + (pose?.talk ? Math.sin(t * 5 + id) * 0.05 + Math.sin(t * 2.5) * 0.04 : 0);

    // recorded movement: walking (four people), running, standing about, and talking with the hands
    const who = pose && pose.id != null ? pose.id : id, run = pose && !pose.rider ? runs(this.isHero ? pose.pace : pose.run ? pose.speed : 0) : 0, talks = pose?.talk && !pose.strike && !pose.combat && !this.soldier ? idle : 0; this.tk = (this.tk || 0) + (talks - (this.tk || 0)) * Math.min(1, dt * 3);
    const u = (sp - Math.PI / 2) / 6.2832 + 100, tk = Math.min(idle, this.tk), M = MB; M.fill(0);
    mocap(gaitOf(who), u, g1 * (1 - run)); mocap('r0', u, g1 * run); mocap('i' + (who & 1), t / 14 + who * 0.137, idle - tk); mocap('t' + (who & 1), t / 10 + who * 0.171, tk);
    const F = this.bout(pose, t, dt, g1), tall = this.restLocal[0].y;
    b[0].position.set(this.restLocal[0].x + M[41] * LEG * (1 - F.w) + (F.w ? F.now[41] / 100 * tall * F.legs : 0), tall, this.restLocal[0].z + (F.w ? F.now[43] / 100 * tall * F.legs : 0));
    turn(_qa, 30, 1); turn(_qb, 33, 1); turn(_qc, 36, 0.8); b[0].quaternion.copy(_qa); _qi.copy(_qa).invert().multiply(_qb); _q1.identity().slerp(_qi, 0.5); b[1].quaternion.copy(_q1); b[2].quaternion.copy(_q1);
    b[1].rotation.x += breath - 0.05 * run; b[2].rotation.x += breath - 0.05 * run; _qi.copy(_qb).invert().multiply(_qc); _q1.identity().slerp(_qi, 0.5); b[3].quaternion.copy(_q1); b[4].quaternion.copy(_q1);
    b[3].rotation.x += nod * 0.4; b[3].rotation.y += this.look * 0.4; b[4].rotation.x += nod * 0.6 + 0.06 * run; b[4].rotation.y += this.look * 0.6;

    const wave = pose?.wave || 0, aimDir = (x, y, z) => _v2.set(x, y, z).normalize();
    const down = (side, swing, out) => aimDir(side * out, -Math.cos(swing), -Math.sin(swing)); // swing: forward from straight down
    if (pose?.rider) {
      const bank = -(pose.bank || 0), cyc = pose.cycle || 0, rPwr = pose.power || 0;
      b[0].position.y = this.restLocal[0].y + 0.02 + Math.sin(cyc * 2) * 0.012 * rPwr;
      b[0].rotation.set(-0.04 - rPwr * 0.05 + (pose.tip || 0), 0, -bank * 0.30);
      b[1].rotation.set(0.04 + rPwr * 0.10 + Math.sin(cyc) * 0.03 * rPwr, 0, -bank * 0.18); b[2].rotation.set(0.03 + breath, 0, 0);
      this.updateBodyQuats();
      const reinY = (pose.idle ? 0.84 : 1.15 - 0.025 * rPwr * Math.cos(cyc)), reinZ = -0.415 + (pose.lean || 0) * 0.38; // the hands close on the reins
      this.reach(5, 6, 7, _v3.set(0.11, reinY, reinZ), 1); this.reach(8, 9, 10, _v3.set(-0.11, reinY, reinZ), -1); this.curl(0, 1.1); this.curl(1, 1.1);
      this.aim(11, aimDir(0.5, -0.45, -0.75)); this.aim(12, aimDir(0.25, -0.95, 0.12)); this.footFlat(13, 0.15);
      this.aim(14, aimDir(-0.5, -0.45, -0.75)); this.aim(15, aimDir(-0.25, -0.95, 0.12)); this.footFlat(16, 0.15); this.updateLegs(); return;
    }
    this.updateBodyQuats();
    const toe = [M[39] * Math.max(g1, F.legs || 0), M[40] * Math.max(g1, F.legs || 0)], D = (k) => aimDir(M[k * 3], M[k * 3 + 1], M[k * 3 + 2]);
    this.aim(11, D(6)); this.aim(12, D(7)); this.footFlat(13, toe[0]); this.aim(14, D(8)); this.aim(15, D(9)); this.footFlat(16, toe[1]);
    // the lower foot stands on the ground, whatever the pose
    let low = 9; for (let k = 0; k < 2; k++) low = Math.min(low, this.jointPos(k ? 16 : 13, _v3).y - this.spec.bones[13][1] - Math.max(0, toe[k]) * 0.13);
    b[0].position.y -= Math.max(-0.2, Math.min(0.2, low)) - M[42] * LEG * run; // in a run both feet leave the ground
    F.flat = 0; if (F.down) { b[0].position.y += (Math.max(0.12, F.now[42] / 100) * tall - b[0].position.y) * F.down; const flat = F.flat = F.down * Math.max(0, Math.min(1, (80 - F.now[42]) / 40)); // near the ground the feet follow the shins
      for (const i of [13, 16]) { b[i].quaternion.slerp(_q1.identity(), flat); this.bodyQ[i].multiplyQuaternions(this.bodyQ[this.spec.parents[i]], b[i].quaternion); } if (pose && pose.fall) this.lie(x, y, z, heading, flat, pose); }
    const above = (i, j) => { if (!F.flat) return; const S = this.jointPos(i, _v6), l = this.restLocal[j].length(), d = _v7.copy(this.restDir[i]).applyQuaternion(this.bodyQ[i]), y = Math.max(-0.95, Math.min(0.95, (0.055 - S.y) / l)); if (d.y < y) { d.y = 0; d.setLength(Math.sqrt(1 - y * y)).y = y; this.aim(i, _v8.copy(d)); } }; // no arm or leg goes into the ground
    above(11, 12); above(12, 13); above(14, 15); above(15, 16);
    if (wave > 0) { this.aim(5, aimDir(0.55, 0.35 * wave - 0.6 * (1 - wave), -0.35)); this.aim(6, aimDir(0.25, 0.9 * wave - 0.5 * (1 - wave), -0.3)); this.aim(7, aimDir(0.2 + Math.sin(t * 9) * 0.25, 1, -0.2)); this.curl(0, 0.1); }
    else { this.aim(5, D(0)); this.aim(6, D(1)); this.aim(7, D(2)); this.curl(0, 0.46 + (id % 4) * 0.05 + 0.4 * run - 0.3 * tk); }
    if (this.soldier) { const a = s * 0.4 * g1, e = a + 1.1 + 0.12 * pwr; const q = F.w ? F.arms : 0, to = (i, d, k) => this.aim(i, q ? _v3.copy(d).lerp(D(k), q).normalize() : d); to(8, down(R, a, 0.13), 3); to(9, down(R, e + Math.max(0, a) * 0.6, 0.02), 4); to(10, down(R, e + 0.1, 0), 5); this.curl(1, 1.25); } // the spear hand
    else { this.aim(8, D(3)); this.aim(9, D(4)); this.aim(10, D(5)); this.curl(1, 0.5 + (id % 3) * 0.05 + 0.4 * run - 0.3 * tk); }
    if (pose && (pose.strike || pose.guard || pose.hurt || pose.fall || pose.combat)) { this.fight(pose, aimDir); if (!pose.fall) this.curl(1, 1.3); }
    above(5, 6); above(6, 7); above(8, 9); above(9, 10);
    // sitting down, rising and taking up a task last a second: the pose is laid over the standing one by degrees. pose.hk = how far, pose.ho = which
    const hs = pose && this.settle(pose, t), low1 = hs && (hs.sit != null || hs.kneel); this.robe.on.value = low1 && pose.hk > 0.6 ? 1 : 0;
    if (hs) { const k = pose.hk * pose.hk * (3 - 2 * pose.hk), S = this.was ||= Array.from({ length: 17 }, () => new THREE.Quaternion()), y0 = b[0].position.y; if (k < 1) for (let i = 0; i < 17; i++) S[i].copy(b[i].quaternion);
      this.homely(hs, t, id, aimDir); if (k < 1) { for (let i = 0; i < 17; i++) b[i].quaternion.copy(S[i].slerp(b[i].quaternion, k)); b[0].position.y = y0 + (b[0].position.y - y0) * k; this.updateBodyQuats(); } }
    if (!(pose && (pose.fall || pose.studio || pose.house && pose.house.sit != null))) this.plantFeet(x, y, z, heading, sc);
    this.updateLegs();
    if (this.spear) { const f = pose && pose.fall ? 0 : pose && (pose.strike || pose.combat) ? 1 : 0; this.lean = (this.lean || 0) + (f - (this.lean || 0)) * Math.min(1, dt * 6); this.spear.quaternion.copy(this.bodyQ[10]).invert().multiply(_q1.setFromUnitVectors(_v1.set(0, 1, 0), _v2.set(-0.5 * F.flat, (1.15 - this.lean) * (1 - F.flat) + 0.02, -this.lean * 1.2 - 0.9 * F.flat).normalize())); }
    if (!this.isHero && KIT && (this.soldier || this.blade || pose && pose.combat === 'foe')) this.arms(pose, dt, F.flat);
  }
  arm(K) { if (!this.shield) { this.shield = K.shield.clone(); this.shield.scale.set(1, 0.74, 0.74); this.shield.children[2].scale.z = 1; this.bones[6].add(this.shield); } this.held = (this.held || new THREE.Vector3(0.09, -0.12, -0.08)).clone(); this.blade = K.blade.clone(); this.blade.position.copy(this.restLocal[20]).multiplyScalar(0.9); this.blade.visible = false; this.bones[10].add(this.blade); }
  // what a soldier has in his hands: the spear, or after it is thrown (n.blade) the short sword; and how far the shield has come up from the forearm (at)
  arms(n, dt, flat) { if (!this.blade) this.arm(KIT); const on = n && n.combat === 'foe' && n.state !== 'flee' && !n.fall, st = on && n.strike; this.at = on && this.sh ? Math.min(1, (this.at || 0) + dt * 5) : Math.max(0, (this.at || 0) - dt * 4); const sw = !!(n && n.blade); this.blade.visible = sw; if (this.pole) this.pole.visible = !sw; else this.shield.visible = sw;
    // a fallen man's shield lies flat; a standing one's hangs from the forearm, or in a fight stands where shieldArm put it
    if (flat) this.shield.quaternion.copy(this.bodyQ[6]).invert().multiply(_q1.setFromUnitVectors(_v1.set(1, 0, 0), _v2.set(0.12, 1, 0.1).normalize())).slerp(SHIELD, 1 - flat), this.jointPos(6, _v1), _v2.copy(this.held).applyQuaternion(this.bodyQ[6]).add(_v1), _v2.y += (Math.max(_v2.y, 0.05) - _v2.y) * flat, this.shield.position.copy(_v2.sub(_v1).applyQuaternion(_q1.copy(this.bodyQ[6]).invert())); else if (this.at) { const k = this.at; this.jointPos(6, _v1); _v2.copy(this.sh.at).sub(_v1).applyQuaternion(_q1.copy(this.bodyQ[6]).invert()); this.shield.position.copy(this.held).lerp(_v2, k); this.shield.quaternion.copy(SHIELD).slerp(_q1.multiply(this.sh.q).multiply(TURNX), k); } else { this.shield.position.copy(this.held); this.shield.quaternion.copy(SHIELD); }
    if (!sw) return;
    const f = _v1.copy(this.restDir[10]).applyQuaternion(this.bodyQ[10]), c = st ? st.k > 0.3 && st.k < 0.85 ? 1 : 0.55 : 0; _v2.copy(f).multiplyScalar(0.55 + 0.4 * c); _v2.y += 0.75 * (1 - c); _v2.z -= 0.45; if (flat) { _v2.copy(f); _v2.y = 0.02; } _v2.normalize(); // the point leads; a fallen man's lies on the ground
    this.tipD = (this.tipD || new THREE.Vector3(0, 1, 0)).lerp(_v2, Math.min(1, dt * 16)).normalize(); this.blade.quaternion.copy(this.bodyQ[10]).invert().multiply(_q1.setFromUnitVectors(_v2.set(0, 1, 0), this.tipD)); }
  settle(n, t) { const dt = Math.min(0.1, Math.max(0, t - (n.ht ?? -9))), on = n.house; if (n.ht === undefined || t - n.ht > 1) { n.hk = on ? 1 : 0; n.ho = on; } n.ht = t;
    if (on && n.ho !== on && n.hk <= 0) n.ho = on; const up = on && n.ho && on.sit === n.ho.sit && on.kneel === n.ho.kneel; if (up) n.ho = on; n.hk = Math.max(0, Math.min(1, n.hk + (up ? dt : -dt) * 1.1)); return n.hk > 0 ? n.ho : null; }
  // At home (rooms.js): home.sit = height of the seat in metres (0 = on the ground), home.kneel, home.act = what the hands do
  homely(h, t, id, aimDir) {
    const b = this.bones, w = t * 1.0 + id, V = (x, y, z) => _v3.set(x, y, z); let base = 0;
    const lean = { grind: 0.42, knead: 0.36, study: 0.24, spin: 0.08, weave: 0.02, write: 0.3, turn: 0.26, carve: 0.3, blow: 0.06, stoke: 0.34, eat: 0.12, rest: 0.05, reap: 0.78, sow: 0.12, draw: 0.3, winnow: 0.15, give: 0.14 }[h.act] || h.lean || 0, sway = h.act === 'grind' ? Math.sin(w * 2.6) * 0.09 : h.act === 'study' ? Math.sin(w * 1.5) * 0.07 : 0;
    if (h.sit != null || h.kneel) { base = (h.kneel ? 0.42 : h.sit + 0.13); b[0].position.y = base; b[0].rotation.set(0, 0, 0); }
    b[1].rotation.x -= (lean + sway) * 0.6; b[2].rotation.x -= (lean + sway) * 0.4; b[4].rotation.x -= lean * 0.45; this.updateBodyQuats();
    if (h.kneel) { this.aim(11, aimDir(0.16, -0.62, -0.78)); this.aim(12, aimDir(0.02, -0.16, 1)); this.aim(13, aimDir(0, -0.9, 0.5)); this.aim(14, aimDir(-0.16, -0.62, -0.78)); this.aim(15, aimDir(-0.02, -0.16, 1)); this.aim(16, aimDir(0, -0.9, 0.5)); }
    else if (h.sit > 0.2) { this.aim(11, aimDir(0.2, -0.14, -1)); this.aim(12, aimDir(0.03, -1, 0.06)); this.footFlat(13, 0); this.aim(14, aimDir(-0.2, -0.14, -1)); this.aim(15, aimDir(-0.03, -1, 0.06)); this.footFlat(16, 0); }
    else if (h.sit != null) { this.aim(11, aimDir(0.72, 0.1, -0.68)); this.aim(12, aimDir(-0.9, -0.24, -0.1)); this.aim(14, aimDir(-0.72, 0.1, -0.68)); this.aim(15, aimDir(0.9, -0.24, -0.16)); }
    const s = Math.sin, y = base || this.restLocal[0].y, hands = (ax, ay, az, bx, by, bz, c = 0.7) => { this.reach(5, 6, 7, V(ax, y + ay, az), 1); this.reach(8, 9, 10, V(bx, y + by, bz), -1); this.curl(0, c); this.curl(1, c); };
    if (h.act === 'grind') { const z = -0.46 + s(w * 2.6) * 0.14; hands(0.12, 0.02, z, -0.12, 0.02, z, 1); }
    else if (h.act === 'knead') { const q = s(w * 3) * 0.06; hands(0.1, 0.12 + q, -0.44, -0.1, 0.12 - q, -0.44, 0.9); }
    else if (h.act === 'spin') hands(0.24, 0.62 + s(w * 0.8) * 0.05, -0.3, -0.2, 0.26 - (w * 0.4 % 1) * 0.22, -0.34, 0.9); // the distaff hand stays up and the spindle drops
    else if (h.act === 'weave') { const q = s(w * 1.1); hands(0.26 + 0.1 * q, 0.5 + 0.08 * s(w * 0.5), -0.44, -0.26 + 0.1 * q, 0.42 + 0.12 * s(w * 0.5 + 1), -0.44, 0.5); }
    else if (h.act === 'write') hands(0.18, 0.16, -0.36, -0.1 + 0.07 * s(w * 0.7), 0.18 + 0.01 * s(w * 7), -0.4, 0.9);
    else if (h.act === 'study') hands(0.2, 0.18, -0.38, -0.2, 0.18, -0.38, 0.8);
    else if (h.act === 'turn') hands(0.1, 0.2 + 0.05 * s(w * 0.9), -0.42, -0.1, 0.2 + 0.05 * s(w * 0.9), -0.42, 0.6);
    else if (h.act === 'carve') hands(0.14, 0.16, -0.4, -0.12, 0.24 + 0.08 * Math.max(0, s(w * 5)), -0.38, 1);
    else if (h.act === 'blow') hands(0.03, 0.51, -0.28, -0.03, 0.44, -0.45, 1.2); // both hands on the pipe, one near the mouth
    else if (h.act === 'stoke') { const q = Math.max(0, s(w * 1.1)) * 0.14; hands(0.12, 0.12, -0.32 - q, -0.1, 0.1, -0.38 - q, 1); }
    else if (h.act === 'eat') { const q = Math.max(0, s(w * 0.7)); hands(0.2, 0.08, -0.34, -0.1, 0.1 + 0.4 * q, -0.4 + 0.18 * q, 0.6); }
    else if (h.act === 'row') hands(0.2, h.up - y, -h.far, -0.2, h.up - y, -h.far, 1.1); // sail.js moves the oars and says where the handles are
    else if (h.act === 'helm') hands(0.17, 0.1, -0.32, -0.62, 0.24, 0.24, 0.9); // one hand on the knee, one on the steering oar
    else if (h.act === 'rest') hands(0.19, 0.08, -0.36, -0.19, 0.08, -0.36, 0.4);
    // in the street and the field (mind-people.js)
    else if (h.act === 'draw') { const q = s(w * 1.7) * 0.17; hands(0.07, 0.34 + q, -0.36, -0.07, 0.34 - q, -0.36, 1.1); } // hand over hand on the rope of the well
    else if (h.act === 'pray') hands(0.33, 0.5 + 0.02 * s(w * 0.8), -0.3, -0.33, 0.5 + 0.02 * s(w * 0.8), -0.3, 0.05); // the hands spread out
    else if (h.act === 'beg') hands(0.2, 0.08, -0.34, -0.06, 0.3 + 0.03 * s(w * 1.3), -0.5, 0.15);
    else if (h.act === 'push') hands(0.2, -0.05, -0.12, -0.14, 0.36, -0.56, 0.15); // the flat of the hand on a door
    else if (h.act === 'give') hands(0.2, -0.05, -0.12, -0.1, 0.22, -0.5, 0.5);
    else if (h.act === 'reap') { const q = s(w * 2.2); hands(0.16, -0.12, -0.52, -0.14 + 0.2 * q, -0.2, -0.5 - 0.06 * q, 1.1); }
    else if (h.act === 'winnow') { const q = Math.max(0, s(w * 1.6)); hands(0.16, 0.05 + 0.45 * q, -0.44, -0.16, 0.0 + 0.4 * q, -0.46, 1.1); }
    else if (h.act === 'sow') { const q = Math.max(0, s(w * 2)); hands(0.16, 0.12, -0.2, -0.12 - 0.34 * q, 0.2 + 0.1 * q, -0.24 - 0.2 * q, 0.4); }
    else if (h.act === 'pick') hands(0.14, 0.62 + 0.05 * s(w * 0.9), -0.34, -0.12, 0.58 + 0.08 * s(w * 1.4 + 1), -0.36 + 0.06 * s(w * 1.4), 0.6);
    if (h.hands) hands(...h.hands); if (h.tilt) b[2].rotation.z += h.tilt; if (h.chin) b[4].rotation.x += h.chin; // a gesture that someone else leads (audience.js, pantomime.js)
    if (h.sit === 0 && !h.act && !h.hands) hands(0.24, 0.1, -0.3, -0.24, 0.1, -0.3, 0.4);
  }
  updateLegs() { const V = this.cloth.legs.value; [11, 12, 13, 14, 15, 16].forEach((b, i) => this.jointPos(b, V[i])); }
  curl(k, a) { const f = k ? 20 : 17, x = this.curlAxis[k]; this.bones[f].quaternion.setFromAxisAngle(x, a); this.bones[f + 1].quaternion.setFromAxisAngle(x, a * 1.15); this.bones[f + 2].quaternion.setFromAxisAngle(x, a * 0.35); for (let i = f; i < f + 3; i++) this.bones[i].rotation.setFromQuaternion(this.bones[i].quaternion); }

  // blinks come every few seconds, the mouth moves in speech, a greeting smiles, a blow frowns
  liveFace(t, id, pose, dt) {
    const f = this.face.value, e = (a, v, r) => a + (v - a) * Math.min(1, dt * r); this.nextBlink ??= t + 1 + (id * 0.37) % 3;
    if (t > this.nextBlink + 0.16) this.nextBlink = t + 2 + ((id * 7.3 + t * 3.1) % 4);
    const q = (t - this.nextBlink) / 0.16, dead = pose && pose.fall > 0.6; f.x = dead ? 1 : q > 0 && q < 1 ? Math.sin(q * Math.PI) : 0.04;
    const hush = window.__voice && window.__voice.vol > 0 && typeof speaking !== 'undefined' && pose && speaking === pose && !window.__voice.busy; // the mouth rests when the voice has finished
    const say = pose?.talk && !hush ? Math.max(0, 0.42 + 0.4 * Math.sin(t * 11 + id) * Math.sin(t * 3.1) + 0.25 * Math.sin(t * 17.3)) * (Math.sin(t * 1.3 + id) > -0.75 ? 0.75 : 0) : pose?.strike ? 0.45 : 0;
    f.y = e(f.y, say, 18); f.z = e(f.z, pose?.wave || pose?.nod ? 0.8 : pose?.talk ? 0.2 : 0.05, 4); f.w = e(f.w, pose?.combat || pose?.strike ? -0.8 : pose?.talk ? 0.4 * Math.sin(t * 1.7 + id) : 0, 5);
  }
  swayCloth(x, z, heading, t, dt, id) {
    const S = this.sway.value, w = window.__wind; if (this.px === null || !(Math.hypot(x - this.px, z - this.pz) <= 2)) { this.px = x; this.pz = z; this.vx = this.vz = 0; }
    if (dt > 0) { const k = Math.min(1, dt * 5); this.vx += ((x - this.px) / dt - this.vx) * k; this.vz += ((z - this.pz) / dt - this.vz) * k; } this.px = x; this.pz = z;
    const wx = -this.vx * 0.03 + (w ? w.x * 0.012 : 0), wz = -this.vz * 0.03 + (w ? w.z * 0.012 : 0), l = Math.min(1, 0.09 / (Math.hypot(wx, wz) + 1e-6)), ch = Math.cos(heading), sh = Math.sin(heading);
    S.x = -(wx * ch + wz * sh) * l; S.y = (-wx * sh + wz * ch) * l; S.z = 0.012; S.w = t + id; // into the mirrored body frame
  }

  // Fighting (combat.js), by recorded movement (people/bouts.js). pose.strike = { k: 0..1 through the blow, kind: 'sword' | 'spear' | 'sling' | 'pilum',
  // n: which cut of three, hit: the k at which it lands }, pose.combat: on guard, pose.fall and pose.rise = 0..1, pose.fallDir: -1 on the back, 1 on the face.
  // Lays the movement over the walking and standing in MB, by degrees; a movement starts from wherever the one before has come to.
  bout(pose, t, dt, g1) {
    const st = pose && pose.strike, K = window.__bouts, guard = pose && (pose.combat === 1 || pose.combat === 'foe' && pose.state !== 'flee');
    const k = !pose || pose.rider ? null : pose.fall ? pose.rise ? 'rise' : pose.fallDir < 0 ? 'fall' : 'sink' : st ? st.kind === 'spear' || st.kind === 'stab' ? 'thrust' : st.kind === 'sling' || st.kind === 'pilum' ? 'throw' : ['cut', 'back', 'great'][st.n || 0] : guard ? 'ready' : null;
    const F = this.bo ||= { k: null, w: 0, x: 1, down: 0, now: new Float32Array(44), was: new Float32Array(44) }; if (!this.isHero && F.of !== pose) { F.of = pose; F.w = k ? 1 : 0; F.x = 1; F.down = pose && pose.fall ? 1 : 0; F.k = k; } /* the figure has been given to someone else: he is where he is */ if (!k && F.w < 0.01) { F.w = F.down = 0; F.k = null; return F; }
    if (k && (k !== F.k || st && F.u > st.k + 0.3)) { F.was.set(F.now); F.x = F.k ? 0 : 1; F.k = k; } if (st) F.u = st.k;
    F.w = Math.max(0, Math.min(1, F.w + (k ? dt * 9 : -dt * 4))); F.x = Math.min(1, F.x + dt * (k === 'ready' ? 4 : 6));
    const C = K[F.k], h = C.h / (C.n - 1), hit = st && st.hit || 0.42, u = F.k === 'ready' ? 0.5 - 0.5 * Math.cos(t * 3 + (pose && pose.id || 0)) : k === 'rise' ? pose.rise : k && pose.fall ? pose.fall : st ? st.k < hit ? st.k / hit * h : h + (st.k - hit) / (1 - hit) * (1 - h) : 1;
    const x = Math.max(0, Math.min(1, u)) * (C.n - 1), i = Math.min(C.n - 2, Math.floor(x)), f = x - i, a = C.o + i * 44, e = F.x * F.x * (3 - 2 * F.x), O = F.now;
    for (let j = 0; j < 44; j++) O[j] = F.was[j] * (1 - e) + (K.data[a + j] * (1 - f) + K.data[a + 44 + j] * f) * e;
    if (e < 1) for (let j = 0; j < 30; j += 3) { // between two opposite directions an arm goes round by the side, a leg by straight down, not through itself
      let d = 0; for (let q = 0; q < 3; q++) d += F.was[j + q] * (K.data[a + j + q] * (1 - f) + K.data[a + 44 + j + q] * f); d = Math.max(0, 0.3 - d / 16129) * 4 * e * (1 - e) * 110; if (d) { O[j] += j < 9 ? d : j < 18 ? -d : 0; O[j + 1] -= j < 18 ? d * 0.3 : d; } }
    const low = k === 'fall' || k === 'sink' || k === 'rise', w = F.w * F.w * (3 - 2 * F.w), legs = low ? w : w * (1 - g1), arms = F.k === 'ready' ? w * (1 - 0.5 * g1) : w; F.legs = legs; F.arms = arms;
    F.down = low ? w : Math.max(0, F.down - dt * 5);
    for (let j = 0; j < 30; j++) { const q = j < 18 ? arms : legs; MB[j] += (O[j] / 127 - MB[j]) * q; }
    for (let j = 30; j < 39; j++) { const q = j < 33 ? legs : arms; MB[j] += (O[j] / 40 * (j > 35 && !low ? 0.5 : 1) - MB[j]) * q; } // the eyes stay on the other man
    if (F.k === 'fall' && u > 0.6) { const r = (u - 0.6) * 2.2 * arms; for (let j = 0; j < 18; j += 3) { MB[j] += ((j < 9 ? 0.75 : -0.75) - MB[j]) * r; MB[j + 1] += (-0.35 - MB[j + 1]) * r; MB[j + 2] += (0.3 - MB[j + 2]) * r; } } // the arms drop beside him
    for (let j = 39; j < 41; j++) MB[j] += ((O[j] - 22) / 80 - MB[j]) * legs;
    return F;
  }
  // what is not recorded: the arm that whirls the sling, the shield before the chest, and the jolt of a blow. pose.guard = 0..1, pose.hurt = { a: amount decaying at rate 13, side: -1 left .. 1 right }
  fight(pose, aimDir) {
    const b = this.bones, st = pose.strike;
    if (st && st.kind === 'sling' && !pose.fall) { // whirl overhead, release forward
      const k = st.k, hit = Math.max(0, Math.min(1, (k - 0.42) / 0.25)), a = k * 14;
      this.aim(8, aimDir(-0.3 + 0.2 * Math.cos(a) * (1 - hit), 0.9 * (1 - hit) + 0.1, -0.3 * Math.sin(a) * (1 - hit) - 0.9 * hit));
      this.aim(9, aimDir(-0.2, 0.7 * (1 - hit), -0.6 - 0.4 * hit)); this.aim(10, aimDir(0, 0.4 * (1 - hit), -1));
    }
    if (this.shield && pose.combat === 'foe' && !pose.fall && pose.state !== 'flee') this.shieldArm(pose);
    else if (pose.guard && !pose.fall) { // shield arm across the chest, a little forward
      const g = pose.guard; this.aim(5, aimDir(0.35 - 0.25 * g, -0.6 + 0.6 * g, -0.4 - 0.4 * g)); this.aim(6, aimDir(-0.5 * g + 0.2 * (1 - g), 0.1 * g - 0.6 * (1 - g), -0.6)); this.aim(7, aimDir(-0.6 * g, 0.4 * g, -0.6));
    }
    if (pose.hurt && pose.hurt.a > 0.01) { const h = pose.hurt.a, sd = -(pose.hurt.side || 0); b[1].rotation.x -= 0.25 * h; b[1].rotation.z += 0.2 * h * sd; b[3].rotation.x -= 0.3 * h; b[4].rotation.z += 0.25 * h * sd; }
    this.updateBodyQuats && this.updateBodyQuats();
  }
  // a body on the ground lies along the slope: the ground is felt 0.7 m before and behind it, and 0.4 m to its sides
  // The shield is carried by the arm and not by the recording: its middle, where it faces and how it leans are set here, and the arm
  // reaches for the grip behind the boss. It covers him from the chin down (guard), swings open when his own blow goes past it (o),
  // gives way under a blow (pose.block: { a: 1 fading, side }), is thrust out at the other man (pose.push) and flung wide when his guard is broken (stagger).
  shieldArm(pose) {
    const S = this.sh ||= { g: 0, o: 0, s: 0, at: new THREE.Vector3(), f: new THREE.Vector3(), q: new THREE.Quaternion() }, dt = this.dt || 0.03, to = (k, v, r) => { S[k] += (v - S[k]) * Math.min(1, dt * r); }, st = pose.strike && pose.strike.kind !== 'sling' ? pose.strike : null;
    to('g', Math.min(1, pose.guard || 0), 14); to('s', pose.stagger > 0.25 ? 1 : 0, pose.stagger > 0.25 ? 16 : 5); { const h = st && st.hit || 0.42, cut = st && st.kind !== 'spear'; to('o', !st ? 0 : st.k < h * 0.5 ? 0.3 : st.k < h + (cut ? 0.42 : 0.2) ? cut ? 1.55 : 1.15 : 0.4, 14); }
    const { g, o, s } = S, B = pose.block, a = B ? B.a : 0, sd = B ? B.side || 0 : 0, b = pose.push || 0, m = (x, y, k) => x + (y - x) * k;
    S.at.set(m(m(m(0.13, 0.05, g), 0.25, o * 0.8), 0.5, s) - 0.05 * sd * a, m(m(m(1.1, 1.25, g), 1.14, o * 0.6), 1.02, s) - 0.05 * a + 0.03 * b, m(m(m(-0.35, -0.42, g), -0.27, o * 0.8), -0.1, s) + 0.13 * a - 0.14 * b);
    this.jointPos(3, _v1); const R = this.chest ||= [0, 1, 2, 3].reduce((q, i) => q.add(this.restLocal[i]), new THREE.Vector3()); S.at.x += (_v1.x - R.x) * 0.9; S.at.y += (_v1.y - R.y) * 0.8; S.at.z += Math.min(0.05, _v1.z - R.z) - 0.05; // it goes where his chest goes
    S.f.set(m(m(m(0.28, 0.06, g), 0.62, o), 1.3, s) - 0.35 * sd * a, m(0.02, 0.08, g) + 0.16 * a, -1).normalize();
    _v1.copy(S.at).addScaledVector(S.f, -0.06); this.reach(5, 6, 7, _qS.copy(_v1), 1); this.aim(7, _qS.set(-0.75, 0.05, -0.55).normalize()); this.curl(0, 1.35);
    const y = _qU.set(-S.f.y * S.f.x, 1 - S.f.y * S.f.y, -S.f.y * S.f.z).normalize(), z = _qS.copy(S.f).negate(), x = _v1.copy(y).cross(z); S.q.setFromRotationMatrix(_mS.makeBasis(x, y, z)); // its own axes: up, and -z where it faces
    return S; }
  lie(x, y, z, heading, k, pose) {
    const H = typeof height === 'function' ? height : null; if (!H || !k) return; const s = Math.sin(heading), c = Math.cos(heading), at = (f, r) => { const g = H(x + s * f + c * r, z - c * f + s * r, y + 0.6); return Number.isFinite(g) ? Math.max(-0.6, Math.min(0.6, g - y)) : 0; };
    const S = pose.fall >= 1 && !pose.rise && pose.slope || [Math.atan2(at(0.7, 0) - at(-0.7, 0), 1.4), Math.atan2(at(0, 0.4) - at(0, -0.4), 0.8)]; pose.slope = S; this.root.rotation.x = S[0] * k; this.root.rotation.z = S[1] * k;
  }

  // Feet on steps and slopes (after Sandline and Vesper): each foot is put on the ground under it with a two-bone leg IK,
  // and the pelvis drops up to 22 cm so the lower foot still reaches. Only for the hero and people near the camera.
  plantFeet(x, y, z, heading, sc) {
    const H = typeof height === 'function' ? height : null, cam = window.__threeEng && window.__threeEng.camera;
    if (!H || (!this.isHero && (!cam || Math.hypot(cam.position.x - x, cam.position.z - z) > 18))) return;
    const ch = Math.cos(heading), sh = Math.sin(heading), d = [0, 0], F = [new THREE.Vector3(), new THREE.Vector3()];
    for (let k = 0; k < 2; k++) {
      const f = this.jointPos(k ? 16 : 13, F[k]), wx = x + (-f.x * ch - f.z * sh) * sc, wz = z + (-f.x * sh + f.z * ch) * sc;
      const g = H(wx, wz, y + 0.6);
      d[k] = Number.isFinite(g) ? Math.max(-0.35, Math.min(0.45, (g - y) / sc)) : 0;
    }
    if (Math.abs(d[0]) < 0.02 && Math.abs(d[1]) < 0.02) return;
    const drop = Math.max(-0.22, Math.min(0, d[0], d[1]));
    this.bones[0].position.y += drop;
    for (let k = 0; k < 2; k++) this.legReach(k ? 14 : 11, k ? 15 : 12, k ? 16 : 13, F[k].setY(F[k].y + d[k]));
  }
  legReach(s, e, f, target) {
    const S = this.jointPos(s, new THREE.Vector3());
    const a = this.restLocal[e].length(), b = this.restLocal[f].length();
    const dv = _v5.copy(target).sub(S), dist = Math.min(dv.length(), (a + b) * 0.999);
    dv.normalize();
    const pole = _v6.set(0, 0, -1); // knees bend forward
    pole.sub(_v7.copy(dv).multiplyScalar(pole.dot(dv))).normalize();
    const xx = (a * a - b * b + dist * dist) / (2 * dist), hgt = Math.sqrt(Math.max(0, a * a - xx * xx));
    const E = _v7.copy(S).addScaledVector(dv, xx).addScaledVector(pole, hgt), T = _v6.copy(S).addScaledVector(dv, dist);
    this.aim(s, _v8.copy(E).sub(S).normalize());
    this.aim(e, _v8.copy(T).sub(E).normalize());
    this.footFlat(f, 0);
  }

  // Body-space rotation of each bone, worked out from its parent down.
  updateBodyQuats() {
    const b = this.bones, par = this.spec.parents;
    if (!this.bodyQ) { this.bodyQ = b.map(() => new THREE.Quaternion()); this.restDir = b.map(() => null); 
      for (let i = 0; i < b.length; i++) { const kid = par.indexOf(i); this.restDir[i] = (kid > 0 ? this.restLocal[kid] : this.restLocal[i]).clone().normalize(); } }
    for (let i = 0; i < b.length; i++) {
      b[i].quaternion.setFromEuler(b[i].rotation);
      if (par[i] < 0) this.bodyQ[i].copy(b[i].quaternion);
      else this.bodyQ[i].multiplyQuaternions(this.bodyQ[par[i]], b[i].quaternion);
    }
  }
  // Point bone i (from its joint to its child joint) along body-space direction dir.
  aim(i, dir) {
    const p = this.spec.parents[i];
    _q1.copy(this.bodyQ[p]).invert();
    _v1.copy(dir).applyQuaternion(_q1);
    const q = this.bones[i].quaternion.setFromUnitVectors(this.restDir[i], _v1);
    this.bones[i].rotation.setFromQuaternion(q);
    this.bodyQ[i].multiplyQuaternions(this.bodyQ[p], q);
    this.fixChildren(i);
  }
  // Body-space position of joint i.
  jointPos(i, out) {
    const par = this.spec.parents;
    if (par[i] < 0) return out.copy(this.bones[i].position);
    this.jointPos(par[i], out);
    return out.add(_v4.copy(this.bones[i].position).applyQuaternion(this.bodyQ[par[i]]));
  }
  // Two-bone arm reach: shoulder bone s, elbow bone e, hand bone h, target in body space.
  reach(s, e, h, target, side) {
    const S = this.jointPos(s, new THREE.Vector3());
    const a = this.restLocal[e].length(), b = this.restLocal[h].length();
    const d = _v5.copy(target).sub(S);
    const dist = Math.min(d.length(), (a + b) * 0.999);
    d.normalize();
    // Elbow bends outward and down, like a rider holding reins.
    const pole = _v6.set(side * 0.8, -0.6, 0.25);
    pole.sub(_v7.copy(d).multiplyScalar(pole.dot(d))).normalize();
    const x = (a * a - b * b + dist * dist) / (2 * dist);
    const hgt = Math.sqrt(Math.max(0, a * a - x * x));
    const E = _v7.copy(S).addScaledVector(d, x).addScaledVector(pole, hgt);
    const T = _v6.copy(S).addScaledVector(d, dist);
    this.aim(s, _v8.copy(E).sub(S).normalize());
    this.aim(e, _v8.copy(T).sub(E).normalize());
    this.aim(h, _v8.set(-side * 0.25, -0.35, -1).normalize());
  }
  // Keep the foot level with the ground, toes lifted by pitch.
  footFlat(i, pitch) {
    const p = this.spec.parents[i];
    _q1.copy(this.bodyQ[p]).invert();
    _q2.setFromAxisAngle(_x, -pitch);
    const q = this.bones[i].quaternion.multiplyQuaternions(_q1, _q2);
    this.bones[i].rotation.setFromQuaternion(q);
    this.bodyQ[i].multiplyQuaternions(this.bodyQ[p], q);
  }
  fixChildren(i) {
    const par = this.spec.parents;
    for (let k = i + 1; k < this.bones.length; k++) if (par[k] >= 0 && par[k] >= i && this.isBelow(k, i)) this.bodyQ[k].multiplyQuaternions(this.bodyQ[par[k]], this.bones[k].quaternion);
  }
  isBelow(k, i) { const par = this.spec.parents; while (k >= 0) { if (k === i) return true; k = par[k]; } return false; }
}

window.__people = { ThreeHuman, netGeo, netDye, melting, geo, tex, cut, cached, frustum(cam) { cam.updateMatrixWorld(); _fr.setFromProjectionMatrix(_m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); } };
})();

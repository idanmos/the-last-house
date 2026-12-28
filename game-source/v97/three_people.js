// People: MakeHuman bodies and heads (CC0) with simulated clothes, 23 bones, faces that blink, talk and smile.
// Data comes from three_humans_data.js, textures from people/*.webp. three_engine.js builds its rigs from ThreeHuman.
(function () {
'use strict';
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
function tex(name) { if (!texCache[name]) { const t = texCache[name] = loader.load('people/' + name + '.webp?v=90'); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = phone ? 2 : 4; } return texCache[name]; }
const EYE_Y = { value: H.mesh.m0[0].eyes[0][1] };
const FACE_PARS = 'attribute vec4 aBlink, aOpen, aSmile, aBrow; uniform vec4 uFace;\n', FACE = 'transformed += 0.03 * (aBlink.xyz * uFace.x + aOpen.xyz * uFace.y + aSmile.xyz * uFace.z + aBrow.xyz * uFace.w);\n';
// skin: the edge of the shadow turns warm, as light passes through the skin
const SKIN = `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
  { float nl = dot(normal, directionalLights[0].direction); reflectedLight.directDiffuse *= mix(vec3(1.2, 0.9, 0.82), vec3(1.0), smoothstep(0.0, 0.45, nl)); }
#endif`;
function skinShader(mat, face) {
  mat.onBeforeCompile = s => { if (face) { s.uniforms.uFace = face; s.vertexShader = FACE_PARS + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + FACE); } s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', SKIN); };
  mat.customProgramCacheKey = () => 'skin' + !!face; return mat;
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
      float out_ = dot(d, n) + r, side = abs(dot(d, vec2(-n.y, n.x))); transformed.xz += n * clamp(out_, 0.0, HOLD > 0.01 ? 0.17 : 0.4) * keep * (1.0 - smoothstep(r * 0.7, r * 2.0, side)); } }`;
function clothShader(mat, U, hold, bands) {
  mat.onBeforeCompile = s => {
    s.uniforms.uSway = U.sway; s.uniforms.uLeg = U.legs;
    if (bands) { s.vertexShader = 'varying float vBand;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vBand = uv.y;'); s.fragmentShader = 'varying float vBand;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n { float e = min(vBand, 2.06 - vBand); if (vBand > 0.01 && e > 0.1 && e < 0.135) diffuseColor.rgb = vec3(0.02, 0.05, 0.2); }'); }
    const v = s.vertexShader.replace('#include <begin_vertex>', SWAY).replace('#include <skinning_vertex>', LEGS.replaceAll('HOLD', hold.toFixed(3)));
    s.vertexShader = CLOTH_PARS + v;
  };
  mat.customProgramCacheKey = () => 'cloth' + hold + !!bands; return mat;
}

const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3(), _v5 = new THREE.Vector3(), _v6 = new THREE.Vector3(), _v7 = new THREE.Vector3(), _v8 = new THREE.Vector3(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _x = new THREE.Vector3(1, 0, 0);
const _fr = new THREE.Frustum(), _s = new THREE.Sphere(new THREE.Vector3(), 2.2), _m = new THREE.Matrix4();
const RIG = {}; // materials every person shares
function rigMats(sh) {
  if (RIG.leather) return RIG; const std = o => new THREE.MeshStandardMaterial(o);
  RIG.leather = std({ color: 0x5a3622, roughness: 0.62, metalness: 0.05, vertexColors: true, side: THREE.DoubleSide });
  RIG.eye = new THREE.MeshPhysicalMaterial({ map: sh.eyeTex, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 });
  RIG.lash = {}; for (const k of ['lash_m', 'lash_f']) RIG.lash[k] = std({ map: tex(k), color: 0x1a1210, roughness: 0.9, transparent: true, alphaTest: 0.2, depthWrite: false, side: THREE.DoubleSide });
  RIG.tefillin = std({ color: 0x141210, roughness: 0.5 }); RIG.cord = std({ color: 0x1c1712, roughness: 0.7 });
  RIG.yarn = std({ color: 0x1d5f9e, roughness: 0.95, bumpMap: sh.linenBump, bumpScale: 0.01 });
  return RIG;
}
// the skins below were painted for one light tone; a person's own tone is a tint over it
const TONE = new THREE.Color(0xd8a278), _c1 = new THREE.Color();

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

    const skin = face => skinShader(new THREE.MeshStandardMaterial({ roughness: 0.6, bumpMap: shared.skinBump, bumpScale: isHero ? 0.25 : 0.15 }), face);
    this.skinMat = skin(null); this.skinMat.map = tex('body_' + this.sex); this.headMat = skin(this.face);
    const U = this.cloth = { sway: this.sway, legs: { value: Array.from({ length: 6 }, () => new THREE.Vector3(0, -9, 0)) } };
    const cloth = (c, hold, bands) => clothShader(new THREE.MeshStandardMaterial({ color: c, vertexColors: true, roughness: 0.92, map: shared.clothMap, bumpMap: shared.linenBump, bumpScale: 0.4, side: THREE.DoubleSide }), U, hold, bands);
    const drape = (make, mat, hold) => { const m = this.skinned(make, mat, true); m.customDepthMaterial = clothShader(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), U, hold); return m; };
    this.tunic = isFemale ? 'tunic_f' : longSleeves ? 'tunic_ml' : 'tunic_m';
    this.bodyMesh = this.skinned(l => geo('body_' + this.sex, l), this.skinMat, true);
    this.headMesh = this.skinned(l => geo(this.head, l), this.headMat, true);
    this.tunicMat = cloth(0xd8c29d, 0.008); this.tunicMesh = drape(l => geo(this.tunic, l), this.tunicMat, 0.008);
    this.beltMat = M.leather; this.beltMesh = this.skinned(l => leatherGeo(this.tunic, this.sex, !this.barefoot, l === 2), M.leather);
    if (hasTallit) { this.mantleMat = cloth(0xf4ead0, 0.03, true); this.mantleMesh = drape(mantleGeo, this.mantleMat, 0.03); }
    if (isFemale || !isHero) { this.veilMat = cloth(0xe6d6b8, 0.03); }
    if (isFemale) this.veilMesh = drape(l => geo('veil_f', l), this.veilMat, 0.03);

    // hair, lashes and eyes sit on the head bone
    const hp = this.spec.bones[4], onHead = (g, m, off = true) => { const x = new THREE.Mesh(g, m); if (off) x.position.set(-hp[0], -hp[1], -hp[2]); this.bones[4].add(x); return x; };
    this.hairName = isFemale ? 'hair_f' : 'hair_m';
    this.hairMat = new THREE.MeshStandardMaterial({ map: tex(this.hairName), color: 0x2b1c15, roughness: 0.62, alphaTest: 0.42, side: THREE.DoubleSide });
    this.hairMesh = onHead(geo(this.hairName, 2), this.hairMat); this.hairMesh.castShadow = true;
    this.fuzzMat = fuzzShader(new THREE.MeshStandardMaterial({ map: tex(this.hairName), roughness: 0.8, side: THREE.DoubleSide })); this.fuzz = new THREE.Mesh(fuzzGeo(this.hairName, isHero ? (phone ? 7 : 9) : 5), this.fuzzMat); this.hairMesh.add(this.fuzz);
    this.lash = onHead(cached('lash' + isFemale, () => cut(geo(isFemale ? 'lash_f' : 'lash_m'), (P, i) => P.getY(i) > H.mesh[isFemale ? 'f0' : 'm0'][0].eyes[0][1] - 0.001)), M.lash[isFemale ? 'lash_f' : 'lash_m']);
    this.head = isFemale ? 'f0' : isHero ? 'm0' : 'm1';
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
    this.hairMesh.geometry = this.veilOn ? cached('fringe' + l, () => cut(geo('hair_f', l), (P, i) => P.getZ(i) < -0.03 && P.getY(i) > 1.58)) : geo(this.hairName, l); this.lash.visible = this.fuzz.visible = l < 2; if (this.isFemale || this.noFuzz) this.fuzz.visible = false;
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
      shared.soldierKit = { mail, mailMat: { tex, iron }, helm, shield, spear, sword };
    }
    const K = shared.soldierKit;
    if (!shared.mailShirt) shared.mailShirt = new THREE.MeshStandardMaterial({ color: 0x9a9a96, metalness: 0.7, roughness: 0.5, map: K.mailMat.tex, bumpMap: K.mailMat.tex, bumpScale: 0.6 });
    this.mailMesh = new THREE.SkinnedMesh(K.mail, shared.mailShirt);
    this.mailMesh.castShadow = true; this.mailMesh.frustumCulled = false; this.mailMesh.bind(this.skeleton); this.root.add(this.mailMesh);
    const helm = K.helm.clone(); helm.position.set(0, 0.075, 0.005); this.bones[4].add(helm);
    const shield = K.shield.clone(); shield.position.set(0.09, -0.12, -0.08); shield.rotation.z = 0.12; this.bones[6].add(shield);
    const spear = this.spear = new THREE.Group(), pole = K.spear.clone(); pole.position.y = 0.12; spear.add(pole); spear.position.copy(this.restLocal[20]); this.bones[10].add(spear);
    const sword = K.sword.clone(); sword.position.set(-0.2, -0.08, 0.02); sword.rotation.z = -0.25; this.bones[0].add(sword);
    this.hairMesh.visible = false;
    this.soldier = true;
  }

  configure(skinHex, clothHex, hairHex, mantleHex, covered, barefoot, look = null, id = 0) {
    let head = this.head, stale = false;
    if (!this.isHero) { const old = id % 7 === 5, young = this.soldier; head = this.isFemale ? (old ? 'f2' : id % 2 ? 'f1' : 'f0') : old && !young ? 'm3' : id % 2 ? 'm2' : 'm1'; if (old && !young) hairHex = 0x9a938a; }
    if (head !== this.head || !this.headMat.map) { this.head = head; this.headMat.map = tex(head); this.eyes.geometry = eyesGeo(head); stale = true; { const k = head === 'm0' || head === 'f0' ? 1 : 1.035, h = this.spec.bones[4]; this.hairMesh.scale.setScalar(k); this.hairMesh.position.set(-h[0], 1.63 * (1 - k) - h[1], -0.03 * (1 - k) - h[2]); } }
    if (!!barefoot !== !!this.barefoot) { this.barefoot = !!barefoot; stale = true; }
    if (stale) this.refresh();
    _c1.setHex(skinHex); this.skinMat.color.setRGB(Math.min(1.1, _c1.r / TONE.r * 1.12), Math.min(1.1, _c1.g / TONE.g * 1.12), Math.min(1.1, _c1.b / TONE.b * 1.12), THREE.LinearSRGBColorSpace); this.headMat.color.copy(this.skinMat.color);
    this.tunicMat.color.setHex(clothHex); const dark = _c1.setHex(hairHex).g < 0.12 ? 1 : 0.25; this.hairMat.color.setHex(hairHex).multiplyScalar(1 + 3 * dark); this.fuzzMat.color.setHex(hairHex).multiplyScalar(1 + 4 * dark); if (this.beardMat) this.beardMat.color.setHex(hairHex).multiplyScalar(1 + 1.6 * dark);
    if (this.mantleMat && mantleHex) this.mantleMat.color.setHex(mantleHex);
    if (this.beardMesh) this.beardMesh.visible = !!covered;
    this.beardLen.value = this.isHero ? 0.02 : 0.014 + (id % 5) * 0.005;
    if (this.veilMesh) { this.veilMesh.visible = !!covered; if (this.veilOn !== !!covered) { this.veilOn = !!covered; this.refresh(); } if (mantleHex) this.veilMat.color.setHex(mantleHex); }
    if (this.headCloth) { const on = !!(look && look.headCloth); this.headCloth.visible = this.cord.visible = on; this.noFuzz = on; if (on) this.fuzz.visible = false; if (on) this.veilMat.color.setHex(look.headCloth); this.tefillin.visible = !!(look && look.tefillin); }
  }

  animate(x, y, z, heading, stridePhase, gait, scale, t, id, pose) {
    const E = window.__threeEng, cam = E && E.camera, sc = (scale || 1) * (this.isFemale ? 0.95 : 1), dc = cam ? Math.hypot(cam.position.x - x, cam.position.z - z) : 9;
    // a passer-by who walks right into the camera would fill the screen with a head: hide people that close to the lens
    this.root.visible = this.isHero || !cam || dc > 0.9 || cam.position.y > y + 2.4 || cam.position.y < y - 0.3;
    if (this.root.visible && !this.isHero && cam && dc > 6) { _s.center.set(x, y + 1, z); if (!_fr.intersectsSphere(_s)) { this.root.visible = false; return; } } // out of sight: no pose, no draw
    if (!this.isHero) this.setLod(dc < (phone || window.__lowFx ? 5 : 9) * (this.lod === 2 ? 1 : 1.15) ? 1 : 2);
    this.root.position.set(x, y, z); this.root.rotation.set(0, -heading, 0, 'YXZ');
    this.root.scale.set(-sc, sc, sc); // the bones on +x are posed as the left side, and a person who faces -z has the left on -x
    if (this.yarn) this.yarn.visible = !!(pose && pose.courier);

    const b = this.bones, pwr = Math.max(0, Math.min(1.4, gait || 0)), g1 = Math.min(1, pwr), sp = stridePhase || 0, idle = 1 - g1, L = 1, R = -1;
    const dt = Math.min(0.1, Math.max(0, t - (this.lt || t))); this.lt = t;
    this.liveFace(t, id, pose, dt); this.swayCloth(x, z, heading, t, dt, id);
    const breath = Math.sin(t * 1.5 + id) * 0.014, shift = Math.sin(t * 0.31 + id * 1.7) * idle; // the weight moves slowly from leg to leg
    const s = Math.sin(sp), c = Math.cos(sp);

    // turn the head to the player when they stand close, else look about
    let yawTo = Math.sin(t * 0.37 + id * 2.3) * 0.3 * idle, pitchTo = 0; const hero = E && E.heroRig;
    if (!this.isHero && hero && hero.root.visible && !(pose && pose.fall)) { const dx = hero.root.position.x - x, dz = hero.root.position.z - z, d = Math.hypot(dx, dz); if (d < 3.2 && d > 0.3) { let a = Math.atan2(dx, -dz) - heading; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) < 1.5) yawTo = Math.max(-0.95, Math.min(0.95, a)) * (pwr > 0.2 ? 0.5 : 1); } }
    this.look = (this.look || 0) + (yawTo - (this.look || 0)) * Math.min(1, dt * 4);
    const nod = (pose?.nod || 0) * 0.5 + (pose?.talk ? Math.sin(t * 5 + id) * 0.05 + Math.sin(t * 2.3) * 0.04 : 0);

    b[0].position.set(this.restLocal[0].x + shift * 0.03 - c * 0.0, this.restLocal[0].y, this.restLocal[0].z);
    b[0].rotation.set(0.03 * pwr, s * 0.1 * g1, c * 0.04 * g1 - shift * 0.045);
    b[1].rotation.set(0.03 * pwr + breath, -s * 0.09 * g1, -c * 0.03 * g1 + shift * 0.04);
    b[2].rotation.set(0.02 * pwr + breath, -s * 0.08 * g1, shift * 0.015);
    b[3].rotation.set(nod * 0.4 - 0.03 * pwr, this.look * 0.4, 0); b[4].rotation.set(nod * 0.6 + pitchTo - 0.03 * pwr, this.look * 0.6, Math.sin(t * 0.6 + id) * 0.025);

    const wave = pose?.wave || 0, aimDir = (x, y, z) => _v2.set(x, y, z).normalize();
    const down = (side, swing, out) => aimDir(side * out, -Math.cos(swing), -Math.sin(swing)); // swing: forward from straight down
    if (pose?.rider) {
      const bank = -(pose.bank || 0), cyc = pose.cycle || 0, rPwr = pose.power || 0;
      b[0].position.y = this.restLocal[0].y + 0.02 + Math.sin(cyc * 2) * 0.012 * rPwr;
      b[0].rotation.set(-0.04 - rPwr * 0.05, 0, -bank * 0.30);
      b[1].rotation.set(0.04 + rPwr * 0.10 + Math.sin(cyc) * 0.03 * rPwr, 0, -bank * 0.18); b[2].rotation.set(0.03 + breath, 0, 0);
      this.updateBodyQuats();
      const reinY = (pose.idle ? 0.84 : 1.15 - 0.025 * rPwr * Math.cos(cyc)), reinZ = -0.415 + (pose.lean || 0) * 0.38; // the hands close on the reins
      this.reach(5, 6, 7, _v3.set(0.11, reinY, reinZ), 1); this.reach(8, 9, 10, _v3.set(-0.11, reinY, reinZ), -1); this.curl(0, 1.1); this.curl(1, 1.1);
      this.aim(11, aimDir(0.5, -0.45, -0.75)); this.aim(12, aimDir(0.25, -0.95, 0.12)); this.footFlat(13, 0.15);
      this.aim(14, aimDir(-0.5, -0.45, -0.75)); this.aim(15, aimDir(-0.25, -0.95, 0.12)); this.footFlat(16, 0.15); this.updateLegs(); return;
    }
    this.updateBodyQuats();
    // legs over one stride, u = 0 when the heel lands: the knee gives a little under the weight, then folds in the swing
    const amp = 0.42 * g1 + 0.12 * Math.max(0, pwr - 1), toe = [0, 0];
    for (let k = 0; k < 2; k++) {
      const u = ((sp - Math.PI / 2) / 6.2832 + k * 0.5 + 100) % 1, sd = k ? R : L, bump = (at, w) => { let d = Math.abs(u - at); d = Math.min(d, 1 - d) / w; return Math.exp(-d * d); };
      const hip = Math.cos(u * 6.2832) * amp + 0.06 * g1 + Math.max(0, shift * sd) * 0.1, knee = 0.05 + g1 * (0.24 * bump(0.14, 0.09) + (0.95 + 0.4 * Math.max(0, pwr - 1)) * bump(0.72, 0.12)) + Math.max(0, shift * sd) * 0.24;
      toe[k] = g1 * (-0.22 * bump(0, 0.07) + 0.55 * bump(0.6, 0.09) + 0.15 * bump(0.75, 0.1));
      const o = 0.05 + 0.03 * idle; this.aim(k ? 14 : 11, down(sd, hip, o)); this.aim(k ? 15 : 12, down(sd, hip - knee, o * 0.6)); this.footFlat(k ? 16 : 13, toe[k]);
    }
    // the lower foot stands on the ground, whatever the pose
    let low = 9; for (let k = 0; k < 2; k++) low = Math.min(low, this.jointPos(k ? 16 : 13, _v3).y - this.spec.bones[13][1] - Math.max(0, toe[k]) * 0.13);
    if (!(pose && pose.fall)) b[0].position.y -= Math.max(-0.15, Math.min(0.15, low));
    const armSw = s * amp * 0.95, bend = 0.2 + 0.12 * pwr, hang = 0.13 + Math.sin(id) * 0.02;
    if (wave > 0) { this.aim(5, aimDir(0.55, 0.35 * wave - 0.6 * (1 - wave), -0.35)); this.aim(6, aimDir(0.25, 0.9 * wave - 0.5 * (1 - wave), -0.3)); this.aim(7, aimDir(0.2 + Math.sin(t * 9) * 0.25, 1, -0.2)); this.curl(0, 0.1); }
    else { const a = -armSw; this.aim(5, down(L, a, hang)); this.aim(6, down(L, a + bend + Math.max(0, a) * 0.6, 0.02)); this.aim(7, down(L, a + bend + 0.1, 0.0)); this.curl(0, 0.38); }
    if (pose?.talk && !pose.strike && !this.soldier && pwr < 0.1) { // the free hand speaks too
      const q = 0.5 + 0.5 * Math.sin(t * 1.9 + id), r = Math.sin(t * 3.7 + id * 2); this.aim(8, aimDir(-0.28, -0.9, -0.3 - 0.15 * q)); this.aim(9, aimDir(0.1 + 0.2 * r, 0.1 + 0.4 * q, -0.9)); this.aim(10, aimDir(-0.1 + 0.3 * r, 0.3 * q, -1)); this.curl(1, 0.3 - 0.25 * q);
    } else { const a = armSw; this.aim(8, down(R, a, hang)); this.aim(9, down(R, a + bend + Math.max(0, a) * 0.6 + (this.soldier ? 0.9 : 0), 0.02)); this.aim(10, down(R, a + bend + 0.1 + (this.soldier ? 0.9 : 0), 0.0)); this.curl(1, this.soldier ? 1.25 : 0.38); }
    if (pose && (pose.strike || pose.guard || pose.hurt || pose.fall || pose.combat)) { this.fight(pose, aimDir); if (!pose.fall) this.curl(1, 1.3); }
    if (pose && pose.house) this.homely(pose.house, t, id, aimDir);
    if (!(pose && (pose.fall || pose.house && pose.house.sit != null))) this.plantFeet(x, y, z, heading, sc);
    this.updateLegs();
    if (this.spear) { const f = pose && pose.fall ? 0 : pose && (pose.strike || pose.combat) ? 1 : 0; this.lean = (this.lean || 0) + (f - (this.lean || 0)) * Math.min(1, dt * 6); this.spear.quaternion.copy(this.bodyQ[10]).invert().multiply(_q1.setFromUnitVectors(_v1.set(0, 1, 0), _v2.set(0, 1.15 - this.lean, -this.lean * 1.2).normalize())); }
  }
  // At home (rooms.js): home.sit = height of the seat in metres (0 = on the ground), home.kneel, home.act = what the hands do
  homely(h, t, id, aimDir) {
    const b = this.bones, w = t * 1.0 + id, V = (x, y, z) => _v3.set(x, y, z); let base = 0;
    const lean = { grind: 0.42, knead: 0.36, study: 0.24, spin: 0.08, weave: 0.02, write: 0.3, turn: 0.26, carve: 0.3, eat: 0.12, rest: 0.05 }[h.act] || 0, sway = h.act === 'grind' ? Math.sin(w * 2.6) * 0.09 : h.act === 'study' ? Math.sin(w * 1.5) * 0.07 : 0;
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
    else if (h.act === 'eat') { const q = Math.max(0, s(w * 0.7)); hands(0.2, 0.08, -0.34, -0.1, 0.1 + 0.4 * q, -0.4 + 0.18 * q, 0.6); }
    else if (h.act === 'rest') hands(0.19, 0.08, -0.36, -0.19, 0.08, -0.36, 0.4);
    if (h.sit === 0 && !h.act) hands(0.24, 0.1, -0.3, -0.24, 0.1, -0.3, 0.4);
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
    const S = this.sway.value, w = window.__wind; if (this.px === null || Math.hypot(x - this.px, z - this.pz) > 2) { this.px = x; this.pz = z; this.vx = this.vz = 0; }
    if (dt > 0) { const k = Math.min(1, dt * 5); this.vx += ((x - this.px) / dt - this.vx) * k; this.vz += ((z - this.pz) / dt - this.vz) * k; } this.px = x; this.pz = z;
    const wx = -this.vx * 0.03 + (w ? w.x * 0.012 : 0), wz = -this.vz * 0.03 + (w ? w.z * 0.012 : 0), l = Math.min(1, 0.09 / (Math.hypot(wx, wz) + 1e-6)), ch = Math.cos(heading), sh = Math.sin(heading);
    S.x = -(wx * ch + wz * sh) * l; S.y = (-wx * sh + wz * ch) * l; S.z = 0.012; S.w = t + id; // into the mirrored body frame
  }

  // Fighting (combat.js): pose.strike = { k: 0..1 through the swing, kind: 'sword' | 'spear' | 'sling' }, pose.guard = 0..1
  // (shield or arm raised), pose.hurt = { a: amount decaying at rate 13, side: -1 left .. 1 right }, pose.fall = 0..1 (after Sandline:
  // the fall starts from the last pose, the knees fold and the body lies down round the pelvis). No motion capture.
  fight(pose, aimDir) {
    const b = this.bones, st = pose.strike, L = 1, R = -1;
    if (st) {
      const k = st.k, up = Math.min(1, k / 0.42), hit = Math.max(0, Math.min(1, (k - 0.42) / 0.25)), back = Math.max(0, (k - 0.67) / 0.33);
      if (st.kind === 'spear') { // draw back, then thrust straight out at shoulder height
        const ext = hit * (1 - back);
        this.aim(8, aimDir(-0.25 - 0.1 * up, 0.1 * up - 0.2 * ext, 0.6 * up * (1 - ext) - 0.9 * ext));
        this.aim(9, aimDir(-0.1, 0.05, 0.4 * (1 - ext) - 1.0 * ext)); this.aim(10, aimDir(0, 0, -1));
        b[1].rotation.y += -0.35 * up * (1 - ext) + 0.25 * ext;
      } else if (st.kind === 'sling') { // whirl overhead, release forward
        const a = k * 14;
        this.aim(8, aimDir(-0.3 + 0.2 * Math.cos(a) * (1 - hit), 0.9 * (1 - hit) + 0.1, -0.3 * Math.sin(a) * (1 - hit) - 0.9 * hit));
        this.aim(9, aimDir(-0.2, 0.7 * (1 - hit), -0.6 - 0.4 * hit)); this.aim(10, aimDir(0, 0.4 * (1 - hit), -1));
      } else { // sword: raised high and back, then cut down and across
        const sw = hit * (1 - back * 0.6);
        this.aim(8, aimDir(-0.45 + 0.6 * sw, 0.85 * up * (1 - sw) - 0.35 * sw, 0.25 * up * (1 - sw) - 0.85 * sw));
        this.aim(9, aimDir(-0.2 + 0.5 * sw, 0.9 * up * (1 - sw) - 0.3 * sw, -0.3 - 0.6 * sw)); this.aim(10, aimDir(0.2 * sw, 0.5 * (1 - sw), -1));
        b[1].rotation.y += -0.3 * up * (1 - sw) + 0.35 * sw; b[2].rotation.x += 0.12 * sw;
      }
    }
    if (pose.guard) { // shield arm across the chest, a little forward
      const g = pose.guard; this.aim(5, aimDir(0.35 - 0.25 * g, -0.6 + 0.6 * g, -0.4 - 0.4 * g)); this.aim(6, aimDir(-0.5 * g + 0.2 * (1 - g), 0.1 * g - 0.6 * (1 - g), -0.6)); this.aim(7, aimDir(-0.6 * g, 0.4 * g, -0.6));
    }
    if (pose.hurt && pose.hurt.a > 0.01) { const h = pose.hurt.a, sd = -(pose.hurt.side || 0); b[1].rotation.x -= 0.25 * h; b[1].rotation.z += 0.2 * h * sd; b[3].rotation.x -= 0.3 * h; b[4].rotation.z += 0.25 * h * sd; }
    if (pose.fall) {
      const f = Math.min(1, pose.fall), kf = Math.min(1, f * 2), lay = Math.max(0, (f - 0.3) / 0.7), e = lay * lay * (3 - 2 * lay);
      b[0].position.y = this.restLocal[0].y * (1 - 0.35 * kf * (1 - e)); // the knees fold first, then the body goes down
      this.root.rotation.order = 'YXZ'; this.root.rotation.x = -e * 1.45 * (pose.fallDir || 1); this.root.position.y += 0.12 * e;
      this.aim(11, aimDir(0.08, -0.6, -0.8 * kf)); this.aim(12, aimDir(0.05, -0.95, 0.3 * kf)); this.aim(14, aimDir(-0.08, -0.6 + 0.3 * e, -0.7 * kf)); this.aim(15, aimDir(-0.05, -0.9, 0.35 * kf));
      this.aim(5, aimDir(0.6 + 0.3 * e, -0.5, -0.3)); this.aim(8, aimDir(-0.6 - 0.3 * e, -0.5, -0.4));
    }
    this.updateBodyQuats && this.updateBodyQuats();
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

window.__people = { ThreeHuman, geo, tex, frustum(cam) { cam.updateMatrixWorld(); _fr.setFromProjectionMatrix(_m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); } };
})();

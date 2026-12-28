// The wild land near the player: ledged hills, layered ground, scanned rocks, shrubs and grass.
// terrain_regions.js calls createWild() and keeps the 30 m land; this file adds what the eye sees closer than that.
// Axes: 1 unit = 1 m, +X north, +Z east. Scans: Poly Haven (CC0), packed in wild.pack.txt.
(function () {
'use strict';
const PH = matchMedia('(pointer: coarse)').matches;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (a, b) => { let h = Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663); h = Math.imul(h ^ (h >>> 15), 2654435761); h ^= h >>> 13; h = Math.imul(h, 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function noise(x, z) { const i = Math.floor(x), k = Math.floor(z); let u = x - i, v = z - k; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); return lerp(lerp(hash(i, k), hash(i + 1, k), u), lerp(hash(i, k + 1), hash(i + 1, k + 1), u), v); }

const pack = fetch('wild.pack.txt').then((r) => { if (!r.ok) throw Error('wild.pack ' + r.status); return r.text(); }).then((t) => {
  const n = t.indexOf('\n'), head = JSON.parse(t.slice(0, n)), s = atob(t.slice(n + 1)), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  const img = (k) => createImageBitmap(new Blob([u.subarray(head[k][0], head[k][0] + head[k][1])], { type: 'image/webp' }), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  return { head, u, img }; });
pack.catch((e) => console.warn('wild', e));

// ---------- the stepped street from Siloam to the Temple Mount: light traced beforehand over the real houses ----------
// gi.bin holds, for points 2 m apart at three heights, how much sky is seen and how much sunlight comes back from floor and walls
// at 7, 9, 12, 15 and 17 o'clock. Every city material reads it through __gi.patch; stone near the eye also gets depth from its scan.
const LAYERS = { uGD: { value: null }, uGN: { value: null }, uOn: { value: 0 } }; // the scanned ground and stone, shared by land and city
const GB = [-960, -235, 800, 138]; // x, z, length and width of the traced box, metres
const GU = { uGiA: { value: null }, uGiB: { value: null }, uGiOn: { value: 0 }, uGiW: { value: [0, 0, 1, 0, 0] }, uGiSun: { value: null }, uPomH: { value: null } };
window.__gi = { uniforms: GU, patch(mat, stone = -1, worn = false) {
  const T = window.THREE, prev = mat.onBeforeCompile, key = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : () => ''; if (!GU.uGiSun.value) GU.uGiSun.value = new T.Color(); if (PH) stone = -1;
  mat.onBeforeCompile = (sh, r) => { if (prev) prev(sh, r); Object.assign(sh.uniforms, GU);
    sh.vertexShader = 'varying vec3 vGiW, vGiN;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 gw = vec4(transformed, 1.0); vec3 gn = normal;
      #ifdef USE_INSTANCING
        gw = instanceMatrix * gw; gn = mat3(instanceMatrix) * gn;
      #endif
      vGiW = (modelMatrix * gw).xyz; vGiN = mat3(modelMatrix) * gn; }`);
    let f = sh.fragmentShader.replace('#include <aomap_fragment>', `#include <aomap_fragment>
      if (uGiOn > 0.0) { vec3 n = normalize(vGiN) * (dot(vGiN, vGiW - cameraPosition) > 0.0 ? -1.0 : 1.0), P = vGiW + n * 1.2; vec2 q = (P.xz - vec2(${GB[0]}.0, ${GB[1]}.0)) / vec2(${GB[2]}.0, ${GB[3]}.0), e = min(q, 1.0 - q) * vec2(${GB[2]}.0, ${GB[3]}.0); float k = clamp(min(e.x, e.y) / 14.0, 0.0, 1.0) * uGiOn;
        if (k > 0.0) { float g = P.y - (textureLod(uGiB, vec3(q, 0.17), 0.0).b * 125.0 - 110.0), l = (clamp(g < 3.0 ? (g - 0.6) / 2.4 : 1.0 + (g - 3.0) / 3.5, 0.0, 2.0) + 0.5) / 3.0; k *= smoothstep(-2.5, -0.5, g) * (1.0 - smoothstep(9.0, 14.0, g));
          vec4 a = textureLod(uGiA, vec3(q, l), 0.0), b = textureLod(uGiB, vec3(q, l), 0.0); float s = a.g * uGiW[0] + a.b * uGiW[1] + a.a * uGiW[2] + b.r * uGiW[3] + b.g * uGiW[4];
          reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, reflectedLight.indirectDiffuse * (0.42 + 0.68 * a.r), k) + BRDF_Lambert(diffuseColor.rgb) * uGiSun * s * s * k; reflectedLight.indirectSpecular *= mix(1.0, 0.3 + 0.7 * a.r, k); } }`);
    f = 'uniform highp sampler3D uGiA, uGiB; uniform float uGiOn, uGiW[5]; uniform vec3 uGiSun; varying vec3 vGiW, vGiN;\n' + f;
    // wear: the grain of real stone over every block, dust drifting into the corners of the paving, and splashed dirt at the foot of the walls
    if (worn) { sh.uniforms.uGD = LAYERS.uGD; sh.uniforms.uGN = LAYERS.uGN; sh.uniforms.uWOn = LAYERS.uOn;
      f = `uniform highp sampler2DArray uGD, uGN; uniform float uWOn; vec3 gWear = vec3(0.0);
        float gwH(vec2 p){ vec3 q = fract(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
        float gwN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(gwH(i), gwH(i + vec2(1.0, 0.0)), f.x), mix(gwH(i + vec2(0.0, 1.0)), gwH(i + 1.0), f.x), f.y); }\n` + f.replace('#include <alphamap_fragment>', `#include <alphamap_fragment>
        if (uWOn > 0.5) { vec3 P = vGiW, dX = dFdx(P), dY = dFdy(P), gn = normalize(vGiN), an = abs(gn); bool flr = an.y > 0.6; vec2 u, ux, uy; vec3 A, B;
          if (flr) { u = P.xz; ux = dX.xz; uy = dY.xz; A = vec3(1.0, 0.0, 0.0); B = vec3(0.0, 0.0, 1.0); } else if (an.x > an.z) { u = P.zy; ux = dX.zy; uy = dY.zy; A = vec3(0.0, 0.0, 1.0); B = vec3(0.0, 1.0, 0.0); } else { u = P.xy; ux = dX.xy; uy = dY.xy; A = vec3(1.0, 0.0, 0.0); B = vec3(0.0, 1.0, 0.0); }
          vec3 t = textureGrad(uGD, vec3(u / 1.45, 4.0), ux / 1.45, uy / 1.45).rgb; diffuseColor.rgb *= mix(vec3(1.0), t * t * 4.0, flr ? 0.5 : 0.6);
          vec2 tn = textureGrad(uGN, vec3(u / 1.45, 4.0), ux / 1.45, uy / 1.45).xy * 2.0 - 1.0; gWear = (A * tn.x + B * tn.y) * (flr ? 0.45 : 0.6);
          float nb = gwN(u * 0.55 + 3.0), nm = gwN(u * 2.3), nf = gwN(u * 7.0), sky = 0.8, g = 9.0; vec2 q = (P.xz + gn.xz * 1.2 - vec2(${GB[0]}.0, ${GB[1]}.0)) / vec2(${GB[2]}.0, ${GB[3]}.0);
          if (uGiOn > 0.0 && min(min(q.x, q.y), min(1.0 - q.x, 1.0 - q.y)) > 0.0) { sky = textureLod(uGiA, vec3(q, 0.17), 0.0).r; g = P.y - (textureLod(uGiB, vec3(q, 0.17), 0.0).b * 125.0 - 110.0); }
          vec3 dust = vec3(0.40, 0.305, 0.185);
          if (flr) { float d = smoothstep(0.50, 0.80, nb * 0.55 + nm * 0.25 + nf * 0.1 + (1.0 - sky) * 0.38); if (d > 0.01 && g < 2.0) { vec3 s = textureGrad(uGD, vec3(u / 2.2, 3.0), ux / 2.2, uy / 2.2).rgb; diffuseColor.rgb = mix(diffuseColor.rgb, dust * s * s * 4.0, d * 0.8); }
            diffuseColor.rgb *= 0.88 + 0.2 * nb; }
          else { float foot = 1.0 - smoothstep(0.05, 0.75, g + (nm - 0.5) * 0.5 + (nb - 0.5) * 0.4); diffuseColor.rgb = mix(diffuseColor.rgb, dust * (0.55 + 0.4 * nf), foot * step(-1.2, g) * 0.55); diffuseColor.rgb *= 0.86 + 0.26 * gwN(u * vec2(0.8, 0.35) + 11.0); } }`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n if (uWOn > 0.5) normal = normalize(normal + (viewMatrix * vec4(gWear, 0.0)).xyz);'); }
    if (stone >= 0) { const C = T.ShaderChunk, put = (n) => { f = f.replace('#include <' + n + '>', C[n].replace(/v(Map|NormalMap|RoughnessMap|AoMap|BumpMap)Uv/g, 'pUv')); }; // depth in the joints: the sight line is walked into the scan's own height map
      f = f.replace('#include <map_fragment>', `vec2 pUv = vMapUv; float pDeep = 0.0; { float dist = length(vViewPosition), near = 1.0 - smoothstep(9.0, 16.0, dist);
          if (near > 0.0) { vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 s0 = dFdx(vMapUv), s1 = dFdy(vMapUv); vec3 N = normalize(cross(q0, q1)), a1 = cross(q1, N), a0 = cross(N, q0), Tn = a1 * s0.x + a0 * s1.x, Bn = a1 * s0.y + a0 * s1.y; float det = dot(q0, a1);
            vec3 V = normalize(vViewPosition); float vn = max(abs(dot(V, N)), 0.22); vec2 dir = -vec2(dot(V, Tn), dot(V, Bn)) / (det * vn) * POM_D * near; // how far the texture slides while sinking the full depth
            const float NS = 14.0; float h = 1.0, lay = 1.0, ph = 1.0; vec2 dx = s0 / vec2(3.0, 1.0), dy = s1 / vec2(3.0, 1.0);
            for (float i = 0.0; i < NS; i++) { vec2 fr = fract(pUv); h = textureGrad(uPomH, vec2((POM_I + clamp(fr.x, 0.004, 0.996)) / 3.0, 1.0 - fr.y), dx, dy).r; if (h >= lay) break; ph = h; lay -= 1.0 / NS; pUv += dir / NS; }
            float a2 = h - lay, b2 = ph - lay - 1.0 / NS; pUv -= dir / NS * clamp(a2 / max(a2 - b2, 1e-3), 0.0, 1.0); pDeep = (1.0 - h) * near; } }
        #include <map_fragment>`);
      for (const n of ['map_fragment', 'normal_fragment_maps', 'roughnessmap_fragment', 'metalnessmap_fragment']) put(n); f = f.replace('#include <aomap_fragment>', '__AO__'); f = f.replace('__AO__', C.aomap_fragment.replace(/vAoMapUv/g, 'pUv') + '\n reflectedLight.indirectDiffuse *= 1.0 - 0.55 * pDeep; reflectedLight.directDiffuse *= 1.0 - 0.4 * smoothstep(0.35, 0.9, pDeep);');
      f = `uniform sampler2D uPomH;\n#define POM_I ${stone}.0\n#define POM_D ${['0.055', '0.05', '0.075'][stone]} // metres\n` + f; }
    sh.fragmentShader = f; };
  mat.customProgramCacheKey = () => key() + '|gi' + stone + worn; return mat; },
  hour(h, on) { const H = [7, 9, 12, 15, 17], w = [0, 0, 0, 0, 0]; let i = 0; while (i < 3 && h > H[i + 1]) i++; const t = clamp((h - H[i]) / (H[i + 1] - H[i])); w[i] = 1 - t; w[i + 1] = t; GU.uGiW.value = w; GU.uGiOn.value = GU.uGiA.value ? on : 0; } };

window.createWild = function createWild(THREE, grp, api) {
  const { T, S, ST, tiles, blend, outside, toData, toGame, tint, sites, vegCircles, SEA } = api;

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
    const c = (x - ix * T) / ST, r = (z - iz * T) / ST, c0 = Math.min(S - 2, c | 0), r0 = Math.min(S - 2, r | 0), u = c - c0, v = r - r0, h = t.h, i = r0 * S + c0, s = t.sl;
    at.b = ((h[i] * (1 - u) + h[i + 1] * u) * (1 - v) + (h[i + S] * (1 - u) + h[i + S + 1] * u) * v) / 10;
    at.s = (s[i] * (1 - u) + s[i + 1] * u) * (1 - v) + (s[i + S] * (1 - u) + s[i + S + 1] * u) * v;
    const row = (k) => { const b = h[k], d = h[k + 1]; return cr(c0 ? h[k - 1] : 2 * b - d, b, d, c0 < S - 2 ? h[k + 2] : 2 * d - b, u); };
    const p1 = row(i), p2 = row(i + S); at.c = cr(r0 ? row(i - S) : 2 * p1 - p2, p1, p2, r0 < S - 2 ? row(i + 2 * S) : 2 * p2 - p1, v) / 10;
    return true; }
  // roads by squares of 64 m; distance up to 40 m
  const RD = 40, roads = new Map(), HALF = { r_scopus: 1.5, r_bethphage: 1.4, r_engedi: 1.5, r_gophna: 1.7, r_herodium: 2 };
  for (const r of sites.roads) for (let i = 0; i + 1 < r.game.length; i++) { const a = r.game[i], b = r.game[i + 1], q = (v) => Math.floor(v / 64), e = [a[0], a[2], b[0], b[2], HALF[r.id] || 2.5];
    for (let u = q(Math.min(a[0], b[0]) - RD); u <= q(Math.max(a[0], b[0]) + RD); u++) for (let w = q(Math.min(a[2], b[2]) - RD); w <= q(Math.max(a[2], b[2]) + RD); w++) { const k = u * 8192 + w; let L = roads.get(k); if (!L) roads.set(k, L = []); L.push(e); } }
  function roadDist(x, z) { const L = roads.get(Math.floor(x / 64) * 8192 + Math.floor(z / 64)); let m = RD; if (L) for (const e of L) { const ux = e[2] - e[0], uz = e[3] - e[1], t = clamp(((x - e[0]) * ux + (z - e[1]) * uz) / (ux * ux + uz * uz || 1)), d = Math.hypot(x - e[0] - t * ux, z - e[1] - t * uz) - e[4]; if (d < m) m = d; } return m; } // from the road's edge
  // built places keep the plain land they were measured on
  const built = new Map(); for (const [x, z, r] of vegCircles()) { const R = r + 70, q = (v) => Math.floor(v / 256); for (let u = q(x - R); u <= q(x + R); u++) for (let w = q(z - R); w <= q(z + R); w++) { const k = u * 8192 + w; if (!built.has(k)) built.set(k, []); built.get(k).push([x, z, r]); } }
  function wildness(x, z) { const L = built.get(Math.floor(x / 256) * 8192 + Math.floor(z / 256)); let m = 1; if (L) for (const [a, b, r] of L) m = Math.min(m, ss(r + 5, r + 65, Math.hypot(x - a, z - b))); return m; }
  const inPlace = (x, z) => { const L = built.get(Math.floor(x / 256) * 8192 + Math.floor(z / 256)); if (L) for (const [a, b, r] of L) if ((x - a) ** 2 + (z - b) ** 2 < r * r) return true; return false; };
  const stair = (y, p, a, b) => { const q = y / p, f = q - Math.floor(q); return p * ((f < a ? f * b / a : b + (1 - b) * (f - a) / (1 - a)) - f); };
  function ledges(x, z, h, s, ax) {
    const n1 = noise(x / 85, z / 85), n2 = noise(x / 21 + 9, z / 21), n3 = noise(x / 5.3, z / 5.3 + 4), arid = ss(3500, 9000, ax); let d = (n3 - 0.5) * 0.35 + (n2 - 0.5) * 0.8 * ss(0.03, 0.2, s);
    if (arid > 0) { const y = h + (n1 - 0.5) * 9 + (n2 - 0.5) * 3.5, k = ss(0.12, 0.42, s), gul = 1 - Math.abs(2 * noise(x / 62 + 31, z / 62 + 7) - 1); // chalk and flint beds, cut by gullies
      d += arid * (k * (0.95 * stair(y, 15, 0.84, 0.26) + 0.8 * stair(y + n3 * 1.2, 3.4, 0.76, 0.22)) - 5 * gul * gul * gul * ss(0.08, 0.5, s)); }
    if (arid < 1) { const y = h + (n1 - 0.5) * 3 + (n2 - 0.5) * 0.9, k = ss(0.07, 0.22, s) * (0.35 + 0.65 * ss(0.35, 0.6, noise(x / 140 + 5, z / 140))); d += (1 - arid) * k * stair(y, 2.6, 0.84, 0.2); } // the farmers' terraces and the limestone's own steps
    return d; }
  let road = RD;                                       // distance found by the last height()
  function height(gx, gz) {
    if (!sample(gx, gz)) return null; let h = at.b; road = roadDist(gx, gz);
    const lv = h + api.yOff - SEA, w = wildness(gx, gz) * ss(1, 9, lv);
    if (w > 0) { h += (at.c - at.b) * w; const m = w * ss(1.5, 16, road); if (m > 0) h += m * ledges(gx, gz, at.c, at.s, gz - api.anchor.z); }
    return blend(gx, gz, h); }

  // ---------- two rings of finer ground round the player, cut out of the coarser land under them ----------
  const U = window.__wildU = { uBounce: { value: new THREE.Color() }, uVeg: window.__veg || (window.__veg = { value: 0.5 }), ...LAYERS };
  const groundMat = groundMaterial();
  class Ring {
    constructor(cell, n, snap, band) { Object.assign(this, { cell, n, snap, band, m: n + 1, on: false, job: null, half: cell * n / 2 }); const c = this.m * this.m;
      this.F = new Float32Array(c).fill(NaN); this.D = new Float32Array(c); this.F2 = new Float32Array(c); this.D2 = new Float32Array(c); this.cx = this.cz = 1e9;
      const g = this.g = new THREE.BufferGeometry(), at2 = (n2, A, nz) => new THREE.BufferAttribute(new A(c * n2), n2, nz).setUsage(THREE.DynamicDrawUsage);
      g.setAttribute('position', at2(3, Float32Array)); g.setAttribute('normal', at2(4, Int8Array, true)); g.setAttribute('color', at2(4, Uint8Array, true)); g.setAttribute('aW', at2(4, Uint8Array, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(n * n * 6), 1));
      this.B = { p: new Float32Array(c * 3), n: new Int8Array(c * 4), c: new Uint8Array(c * 4), w: new Uint8Array(c * 4) };
      const o = this.mesh = new THREE.Mesh(g, groundMat); o.frustumCulled = false; o.receiveShadow = true; o.castShadow = !PH && cell < 3; o.visible = false; o.matrixAutoUpdate = false; grp.add(o); }
    has(x, z, m = 0) { return this.on && Math.abs(x - this.cx) <= this.half - m && Math.abs(z - this.cz) <= this.half - m; }
    y(x, z) { const u = (x - this.cx + this.half) / this.cell, v = (z - this.cz + this.half) / this.cell, i = Math.min(this.n - 1, u | 0), k = Math.min(this.n - 1, v | 0), a = u - i, b = v - k, q = i * this.m + k, F = this.F, m = this.m; return (F[q] * (1 - b) + F[q + 1] * b) * (1 - a) + (F[q + m] * (1 - b) + F[q + m + 1] * b) * a; }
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
          B.p[q * 3] = x; B.p[q * 3 + 1] = y; B.p[q * 3 + 2] = z; B.n[q * 4] = -dx / L * 127; B.n[q * 4 + 1] = 127 / L; B.n[q * 4 + 2] = -dz / L * 127;
          const ax = z - api.anchor.z; tint(ax, Math.min(0.3, 1 - 1 / L), col, api.anchor.x - x); B.c[q * 4] = col.r * 255; B.c[q * 4 + 1] = col.g * 255; B.c[q * 4 + 2] = col.b * 255; B.c[q * 4 + 3] = 255;
          B.w[q * 4] = clamp((this.D2[q] + 3) / 23) * 255; B.w[q * 4 + 1] = open * 255; B.w[q * 4 + 2] = ss(3500, 11000, ax) * 255; B.w[q * 4 + 3] = clamp((y - SEA) / 12) * 255; } }
      [this.F, this.F2] = [this.F2, this.F]; [this.D, this.D2] = [this.D2, this.D]; this.cx = J.cx; this.cz = J.cz; this.job = null; this.on = this.mesh.visible = true;
      for (const [a, b] of [['position', B.p], ['normal', B.n], ['color', B.c], ['aW', B.w]]) { this.g.attributes[a].array.set(b); this.g.attributes[a].needsUpdate = true; }
      return true; }
    cut(r) { const { n, m, cell, half } = this, I = this.g.index.array; let j = 0, a = n, b = n, c = -1, d = -1;          // leave out the square the finer ring covers
      if (r && r.on) { a = Math.round((r.cx - r.half - this.cx + half) / cell); c = Math.round((r.cx + r.half - this.cx + half) / cell) - 1; b = Math.round((r.cz - r.half - this.cz + half) / cell); d = Math.round((r.cz + r.half - this.cz + half) / cell) - 1; }
      for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { if (i >= a && i <= c && k >= b && k <= d) continue; const q = i * m + k; I[j++] = q; I[j++] = q + 1; I[j++] = q + m; I[j++] = q + 1; I[j++] = q + m + 1; I[j++] = q + m; }
      this.g.setDrawRange(0, j); this.g.index.needsUpdate = true; }
  }
  const wide = PH ? new Ring(10, 96, 30, 8) : new Ring(7.5, 160, 30, 10), fine = PH ? new Ring(2, 100, 10, 10) : new Ring(1.5, 160, 7.5, 12);
  wide.coarse = (x, z) => api.tileY(x, z); fine.coarse = (x, z) => wide.has(x, z) ? wide.y(x, z) : null;
  fine.cut(null); const holes = () => { api.cutTiles(wide.on ? [wide.cx - wide.half, wide.cx + wide.half, wide.cz - wide.half, wide.cz + wide.half] : null); if (wide.on) wide.cut(fine); };
  const heightAt = (x, z) => fine.has(x, z, fine.band * fine.cell) ? fine.y(x, z) : height(x, z);

  // ---------- the ground's own look: rock faces, gravel, sand and soil laid by slope, place and noise ----------
  function groundMaterial() {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: 0.5 });
    m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
      sh.vertexShader = 'attribute vec4 aW; varying vec4 vA; varying vec3 vGW, vGN;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vA = aW; vGW = position; vGN = normal;');
      sh.fragmentShader = `varying vec4 vA; varying vec3 vGW, vGN; uniform highp sampler2DArray uGD, uGN; uniform float uVeg, uOn; uniform vec3 uBounce; vec3 gNrm; float gRough;
        float gH(vec2 p){ vec3 q = fract(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
        float gNo(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(gH(i), gH(i + vec2(1.0, 0.0)), f.x), mix(gH(i + vec2(0.0, 1.0)), gH(i + 1.0), f.x), f.y); }
        void gAdd(inout vec4 col, inout vec3 nr, float w, float l, vec2 uv, vec2 dx, vec2 dy, vec3 a, vec3 b, float k){ // one layer: colour about 1, normal in the world
          if (w < 0.02) return; vec3 c = textureGrad(uGD, vec3(uv, l), dx, dy).rgb, n = textureGrad(uGN, vec3(uv, l), dx, dy).xyz * 2.0 - 1.0; w *= 0.35 + dot(c, vec3(0.8)); col += vec4(c * c * 4.0, 1.0) * w; nr += (a * n.x - b * n.y) * k * w; }
        ` + sh.fragmentShader.replace('#include <color_fragment>', `
        { vec3 N = normalize(vGN), P = vGW; float dist = length(P - cameraPosition), sl = 1.0 - N.y, big = gNo(P.xz * 0.021), mid = gNo(P.xz * 0.16 + 7.0), sm = gNo(P.xz * 0.9 + 3.0), arid = vA.z;
          float road = vA.x * 23.0 - 3.0, wRoad = 1.0 - smoothstep(-0.5, 0.9, road + (sm - 0.5) * 1.3 + (mid - 0.5) * 0.8);
          float rock = smoothstep(0.17, 0.30, sl + (mid - 0.5) * 0.09 + (sm - 0.5) * 0.07) * (1.0 - wRoad), scree = smoothstep(0.05, 0.16, sl + (big - 0.5) * 0.16) * (1.0 - rock);
          float sand = max(smoothstep(0.45, 0.7, big * 0.6 + mid * 0.4) * (0.35 + 0.65 * arid), 1.0 - smoothstep(0.05, 0.4, vA.w)) * (1.0 - rock) * (1.0 - 0.7 * scree);
          vec2 g = P.xz, gx = dFdx(g), gy = dFdy(g); vec3 X = vec3(1.0, 0.0, 0.0), Y = vec3(0.0, 1.0, 0.0), Z = vec3(0.0, 0.0, 1.0); vec4 c = vec4(0.0); vec3 nr = vec3(0.0);
          float flatW = (1.0 - rock);
          gAdd(c, nr, flatW * (1.0 - wRoad) * (1.0 - sand) * (1.0 - 0.75 * scree), 3.0, g / 3.1, gx / 3.1, gy / 3.1, X, Z, 0.9);
          gAdd(c, nr, flatW * (1.0 - wRoad) * sand, 2.0, g / 4.3, gx / 4.3, gy / 4.3, X, Z, 0.8);
          gAdd(c, nr, flatW * max(wRoad, 0.75 * scree), 1.0, g.yx / 2.6, gx.yx / 2.6, gy.yx / 2.6, Z, X, 1.0);
          if (rock > 0.02) { vec3 ab = pow(abs(N), vec3(7.0)); ab /= ab.x + ab.y + ab.z; vec2 u1 = vec2(P.z, -P.y * 1.5) / 5.2, u2 = vec2(P.x, -P.y * 1.5) / 5.2; vec2 a1 = dFdx(u1), b1 = dFdy(u1), a2 = dFdx(u2), b2 = dFdy(u2);
            gAdd(c, nr, rock * ab.x, 0.0, u1, a1, b1, Z, Y, 1.3); gAdd(c, nr, rock * ab.z, 0.0, u2, a2, b2, X, Y, 1.3); gAdd(c, nr, rock * ab.y, 4.0, g / 4.0, gx / 4.0, gy / 4.0, X, Z, 1.1); }
          vec3 tex = c.rgb / max(c.a, 1e-3); tex = mix(vec3(1.0), tex, uOn); nr = nr / max(c.a, 1e-3) * uOn;
          float far = smoothstep(60.0, 400.0, dist); vec3 M = textureGrad(uGD, vec3(g / 37.0, 4.0), gx / 37.0, gy / 37.0).rgb; tex *= mix(vec3(1.0), M * 2.0, 0.55 * uOn); // the same stone seen wide, so far slopes are not flat colour
          vec3 base = vColor.rgb * 0.60;
          float bedY = P.y + (big - 0.5) * 9.0 + (mid - 0.5) * 2.0, bed = gNo(vec2(bedY * 0.33, 4.0)), bed2 = gNo(vec2(bedY * 1.7, 9.0));                   // beds of chalk, marl and dark flint
          vec3 stone = mix(mix(vec3(0.46, 0.40, 0.30), vec3(0.38, 0.27, 0.165), bed), vec3(0.23, 0.18, 0.13), smoothstep(0.72, 0.85, bed2) * 0.7); stone = mix(vec3(0.42, 0.39, 0.32), stone, 0.25 + 0.75 * arid);
          float beds = arid * smoothstep(0.02, 0.10, sl) * (1.0 - wRoad); base *= 1.0 - beds * (0.30 * smoothstep(0.55, 0.8, bed) + 0.22 * smoothstep(0.6, 0.85, bed2)); base = mix(base, base * vec3(0.80, 0.74, 0.70), arid * smoothstep(0.5, 0.75, gNo(P.xz * 0.055 + 40.0)) * (1.0 - rock) * 0.8); /* desert pavement: dark flint */ base = mix(base, stone, max(rock * 0.9, scree * 0.35 * arid)); { float tr = smoothstep(0.55, 0.0, abs(abs(road + 1.55) - 0.75)); vec3 rc = mix(vec3(0.42, 0.33, 0.21), vec3(0.62, 0.52, 0.37), arid * 0.85) * (0.88 + 0.2 * tr + 0.12 * sm); base = mix(base, rc, wRoad * 0.88); } // trodden pale, with two worn lines
          base *= 0.86 + 0.28 * big; base = mix(base, vec3(0.62, 0.58, 0.50), (1.0 - smoothstep(0.02, 0.22, vA.w + (mid - 0.5) * 0.1)) * 0.8 * step(0.001, vA.w));
          float land = 1.0 - max(rock, wRoad), cov = land * smoothstep(0.34, 0.72, big * 0.45 + mid * 0.35 + sm * 0.2) * (1.0 - 0.9 * arid) * (1.0 - 0.6 * scree);
          vec3 veg = mix(vec3(0.115, 0.155, 0.04), vec3(0.33, 0.25, 0.115), clamp(uVeg + (mid - 0.5) * 0.7, 0.0, 1.0)); base = mix(base, veg * (0.8 + 0.4 * sm), cov * 0.72);
          float hol = smoothstep(0.25, 0.8, vA.y); base *= mix(0.80, 1.0, hol);
          diffuseColor.rgb = base * tex; gNrm = normalize(N + nr * mix(1.0, 0.45, far)); gRough = 0.97 - 0.08 * wRoad; }`)
        .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(gNrm, 0.0)).xyz);').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;')
        .replace('#include <aomap_fragment>', `{ float o = clamp(vA.y * 1.08, 0.0, 1.0); reflectedLight.indirectDiffuse *= 0.25 + 0.75 * o; reflectedLight.indirectSpecular *= o; // light from the slopes across the way, where the sky is hidden
          reflectedLight.indirectDiffuse += diffuseColor.rgb * uBounce * (1.0 - o * o); }`); };
    m.customProgramCacheKey = () => 'wildGround'; return m; }

  // ---------- scanned rocks and plants, laid out by a fixed throw of dice for each square of land ----------
  let kit = null;
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), W = new THREE.Vector3(), CO = new THREE.Color();
  class Pool { constructor(geo, mat, cap, shadow) { this.im = new THREE.InstancedMesh(geo, mat, cap); this.cap = cap; this.k = 0; const i = this.im; i.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); i.count = 0; i.frustumCulled = false; i.castShadow = shadow; i.receiveShadow = true; grp.add(i); }
    add(x, y, z, rx, ry, rz, sx, sy, sz, c, cell) { if (this.k >= this.cap) return; M4.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), W.set(sx, sy, sz)); this.im.setMatrixAt(this.k, M4); this.im.instanceColor.setXYZ(this.k, c.r, c.g, c.b); if (cell) this.im.geometry.attributes.aCell.setXYZ(this.k, ...cell); this.k++; }
    done() { const i = this.im; i.count = this.k; i.visible = this.k > 0; i.instanceMatrix.needsUpdate = i.instanceColor.needsUpdate = true; if (i.geometry.attributes.aCell) i.geometry.attributes.aCell.needsUpdate = true; this.k = 0; } }
  async function build() {
    const p = await pack, names = ['ground_d', 'ground_n', 'rock_d', 'rock_n', 'plant_d', 'plant_n'], im = {}; await Promise.all(names.map(async (n) => { im[n] = await p.img(n); }));
    const GS = PH ? 512 : 1024, cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true }), aniso = PH ? 2 : 8;
    const layers = (b) => { cv.width = GS; cv.height = GS * 5; g.drawImage(b, 0, 0, GS, GS * 5); const t = new THREE.DataArrayTexture(new Uint8Array(g.getImageData(0, 0, GS, GS * 5).data.buffer), GS, GS, 5); b.close();
      t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; t.needsUpdate = true; return t; };
    U.uGD.value = layers(im.ground_d); U.uGN.value = layers(im.ground_n); U.uOn.value = 1;
    const tex = (b, srgb, k = 1) => { let s = b; if (PH) { s = document.createElement('canvas'); s.width = b.width / 2 * k; s.height = b.height / 2 * k; s.getContext('2d').drawImage(b, 0, 0, s.width, s.height); } const t = new THREE.Texture(s); t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = aniso; t.needsUpdate = true; return t; };
    { const N = 400 * 69 * 3 * 4, vol = (o) => { const t = new THREE.Data3DTexture(p.u.slice(p.head.gi[0] + o, p.head.gi[0] + o + N), 400, 69, 3); t.format = THREE.RGBAFormat; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }; GU.uGiA.value = vol(0); GU.uGiB.value = vol(N); }
    if (!PH) { const t = new THREE.Texture(await p.img('height')); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; GU.uPomH.value = t; }
    const rockMat = new THREE.MeshStandardMaterial({ map: tex(im.rock_d, true), normalMap: tex(im.rock_n, false), roughness: 0.95, metalness: 0, envMapIntensity: 0.6 });
    rockMat.onBeforeCompile = (sh) => { sh.uniforms.uBounce = U.uBounce; sh.vertexShader = 'varying float vUp; varying float vLow;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        { mat4 im = mat4(1.0);
        #ifdef USE_INSTANCING
          im = instanceMatrix;
        #endif
        vUp = normalize(mat3(im) * normal).y; vLow = (mat3(im) * position).y / length(im[1].xyz); }`);
      sh.fragmentShader = 'varying float vUp; varying float vLow; uniform vec3 uBounce;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= 1.0 + 0.18 * smoothstep(0.3, 0.9, vUp); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.33))) * vec3(1.14, 1.0, 0.80), 0.8);') // dust settles on top
        .replace('#include <aomap_fragment>', '{ float o = clamp(0.55 + 0.45 * vUp, 0.0, 1.0) * mix(0.45, 1.0, smoothstep(-0.35, 0.25, vLow)); reflectedLight.indirectDiffuse *= 0.3 + 0.7 * o; reflectedLight.indirectDiffuse += diffuseColor.rgb * uBounce * (1.0 - o) * 1.3; }'); };
    rockMat.customProgramCacheKey = () => 'wildRock'; window.__gi.patch(rockMat);
    const off = p.head.rocks[0], geos = p.head.meta.map((r) => ({ s: r.s, h: r.size[1] / Math.max(...r.size), lod: r.lod.filter((l) => l[1]).map(([nv, ni, a, b, c, d]) => { const G = new THREE.BufferGeometry(), A = (C, o, n) => new C(p.u.buffer, off + o, n);
      const pp = new Float32Array(nv * 3), q = A(Int16Array, a, nv * 4); for (let i = 0; i < nv; i++) for (let j = 0; j < 3; j++) pp[i * 3 + j] = q[i * 4 + j] / 32700;
      G.setAttribute('position', new THREE.BufferAttribute(pp, 3)); G.setAttribute('normal', new THREE.BufferAttribute(A(Int8Array, b, nv * 4), 4, true)); G.setAttribute('uv', new THREE.BufferAttribute(A(Uint16Array, c, nv * 2), 2, true)); G.setIndex(new THREE.BufferAttribute(A(Uint16Array, d, ni), 1)); return G; }) }));
    const pool = (list, l, cap, sh) => list.map((i) => new Pool(geos[i].lod[Math.min(l, geos[i].lod.length - 1)], rockMat, cap, sh)), by = (s) => geos.map((g2, i) => s.includes(g2.s) ? i : -1).filter((i) => i >= 0);
    const big = by([0, 1, 2, 3]), mid = by([3, 5]), peb = by([7]), face = by([4, 6]);
    // plants: three crossed cards a plant; the sprite's own normals, bent up toward the light
    const card = (n, cap) => { const pos = [], nor = [], uv = [], ax = [], idx = []; for (let k = 0; k < n; k++) { const a = k / n * Math.PI + 0.3, c = Math.cos(a), s = Math.sin(a), b = pos.length / 3; for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { pos.push((u - 0.5) * c, v, (u - 0.5) * s); nor.push(-s, 0, c); ax.push(c, s); uv.push(u, 1 - v); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G.setAttribute('aAx', new THREE.Float32BufferAttribute(ax, 2)); G.setIndex(idx); G.setAttribute('aCell', new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3)); return G; };
    const plantMat = new THREE.MeshStandardMaterial({ map: tex(im.plant_d, true), roughness: 0.9, metalness: 0, side: THREE.DoubleSide, alphaTest: 0.5, envMapIntensity: 0.5 }), pn = tex(im.plant_n, false);
    plantMat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { uPN: { value: pn }, uBounce: U.uBounce, uWT: api.time });
      sh.vertexShader = 'attribute vec3 aCell; attribute vec2 aAx; varying vec3 vCell; varying vec3 vAxW; varying float vH; uniform float uWT;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv = (vec2(mod(aCell.x, 4.0), floor(aCell.x / 4.0)) + mix(vec2(0.006), vec2(0.994), uv)) / 4.0; vCell = aCell; vH = position.y; vAxW = normalize(mat3(instanceMatrix) * vec3(aAx.x, 0.0, aAx.y));')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n { vec3 o = instanceMatrix[3].xyz; float s = sin(uWT * 1.7 + o.x * 0.35 + o.z * 0.27) + 0.5 * sin(uWT * 3.9 + o.x * 1.3); transformed.xz += s * 0.018 * position.y * position.y; }');
      sh.fragmentShader = 'uniform sampler2D uPN; uniform vec3 uBounce; varying vec3 vCell; varying vec3 vAxW; varying float vH;\n' + sh.fragmentShader
        .replace('#include <map_fragment>', `vec4 tx = texture2D(map, vMapUv); vec2 tz = fwidth(vMapUv) * vec2(textureSize(map, 0)); tx.a *= 1.0 + max(0.0, log2(max(tz.x, tz.y))) * 0.35; diffuseColor.a = tx.a;
          tx.rgb = mix(tx.rgb, vec3(dot(tx.rgb, vec3(0.35, 0.5, 0.15))) * 3.2, vCell.y); diffuseColor.rgb *= tx.rgb;`)
        .replace('#include <normal_fragment_maps>', 'vec3 pq = texture2D(uPN, vMapUv).xyz * 2.0 - 1.0, wn = vAxW * pq.x + vec3(0.0, 1.0, 0.0) * pq.y + cross(vAxW, vec3(0.0, 1.0, 0.0)) * pq.z * (gl_FrontFacing ? 1.0 : -1.0); normal = normalize((viewMatrix * vec4(normalize(wn + vec3(0.0, 0.75, 0.0)), 0.0)).xyz);')
        .replace('#include <aomap_fragment>', 'float pa = mix(0.45, 1.0, smoothstep(0.0, 0.55, vH)); reflectedLight.indirectDiffuse *= pa; reflectedLight.directDiffuse *= 0.55 + 0.45 * pa; reflectedLight.indirectDiffuse += diffuseColor.rgb * uBounce * 0.5;'); };
    plantMat.customProgramCacheKey = () => 'wildPlant';
    const SC = PH ? 900 : 4200, GC = PH ? 1600 : 9000;
    kit = { big: [0, 1, 2].map((l) => pool(big, l, PH ? [30, 90, 260][l] : [90, 320, 900][l], l < 2)), mid: [0, 1].map((l) => pool(mid, l + (PH ? 1 : 0), PH ? 160 : [260, 900][l], l < 1 && !PH)), peb: [pool(peb, 1, PH ? 160 : 700, false)], face: [0, 1].map((l) => pool(face, l, [40, PH ? 60 : 300][l], true)),
      shrub: new Pool(card(3, SC), plantMat, SC, true), grass: new Pool(card(2, GC), plantMat, GC, false), kerb: { geometry: geos[by([1])[0]].lod[1], material: rockMat } }; W0.kerb = kit.kerb;
    window.__noDepth = (window.__noDepth || []).concat([kit.grass.im, kit.shrub.im]);
    return kit; }

  const stoneTint = (ax, k, out) => { const a = ss(3500, 9000, ax); return out.setRGB(lerp(1.62, 1.72, a) * k, lerp(1.52, 1.45, a) * k, lerp(1.30, 1.05, a) * k); };
  const free = (x, z, m) => outside(x, z) > 25 && !inPlace(x, z) && roadDist(x, z) > m;
  const slopeAt = (x, z, y, d) => { const a = heightAt(x + d, z), b = heightAt(x, z + d); return a == null || b == null ? null : [(a - y) / d, (b - y) / d]; };
  const ground = (y) => y != null && y > SEA + 0.7;
  const grid = (px, pz, R, st, f) => { const x0 = Math.floor((px - R) / st), x1 = Math.ceil((px + R) / st), z0 = Math.floor((pz - R) / st), z1 = Math.ceil((pz + R) / st); for (let i = x0; i <= x1; i++) for (let k = z0; k <= z1; k++) f(i, k); };
  const LAY = {
    big(px, pz) { const R = PH ? 150 : 300, st = 6; // boulders: fallen under the ledges and strewn down the slopes
      grid(px, pz, R, st, (i, k) => { const u = hash(i, k + 911); if (u > 0.32) return; const x = (i + hash(i + 7, k)) * st, z = (k + hash(k, i + 3)) * st, d = Math.hypot(x - px, z - pz); if (d > R) return; const y = heightAt(x, z); if (!ground(y)) return; const s = slopeAt(x, z, y, 3); if (!s) return;
        const g = Math.hypot(...s), a = ss(3500, 9000, z - api.anchor.z), up = ss(0.5, 1.2, Math.max(0, ...[[7, 0], [-7, 0], [0, 7], [0, -7]].map(([p, q]) => ((heightAt(x + p, z + q) ?? y) - y) / 7))), cl = noise(x / 27, z / 27);
        if (u > 0.32 * (0.05 + 0.16 * a + 0.4 * up + 0.35 * ss(0.15, 0.7, g)) * (0.3 + 1.4 * cl) || !free(x, z, 1.5)) return;
        const v = hash(i * 3 + 1, k * 7), r = (0.22 + 0.5 * v * v + (v > 0.9 ? 1.3 * hash(i, k * 3) * (0.4 + up) : 0)) * (0.8 + 0.5 * a), n = (hash(i * 5, k) * big4()) | 0, l = r / Math.max(d, 1) > 0.05 ? 0 : r / d > 0.012 ? 1 : 2; if (l === 2 && r / d < 0.0016) return;
        kit.big[l][n].add(x, y + r * 0.12, z, s[1] * 0.5 + (hash(k, i) - 0.5) * 0.5, hash(i, k * 9) * 6.283, -s[0] * 0.5 + (hash(i, k * 11) - 0.5) * 0.5, r, r * (0.85 + 0.4 * hash(k * 3, i)), r, stoneTint(z - api.anchor.z, 0.8 + 0.4 * hash(k * 13, i), CO)); });
      kit.big.flat().forEach((p) => p.done()); },
    face(px, pz) { const R = PH ? 130 : 260, st = 6.5; // scanned cliff set into the steps of the hillsides
      grid(px, pz, R, st, (i, k) => { const u = hash(i + 77, k); if (u > 0.75) return; const x = (i + hash(k, i + 13)) * st, z = (k + hash(i + 17, k)) * st, d = Math.hypot(x - px, z - pz); if (d > R) return; const y = heightAt(x, z); if (!ground(y)) return; const s = slopeAt(x, z, y, 2); if (!s) return; const g = Math.hypot(...s); if (g < 0.95 || !free(x, z, 3)) return;
        const n = hash(i * 9, k) < 0.6 ? 0 : 1, r = (n ? 1.7 : 2.9) * (0.75 + 0.6 * hash(i, k * 21)), yaw = Math.atan2(-s[0], -s[1]); kit.face[d < 60 ? 0 : 1][n].add(x + s[0] / g * r * 0.32, y + r * 0.05, z + s[1] / g * r * 0.32, -0.12, yaw + (hash(k, i * 5) - 0.5) * 0.5, 0, r, r * (0.8 + 0.3 * u), r * 0.9, stoneTint(z - api.anchor.z, 0.82 + 0.25 * hash(k * 5, i), CO)); });
      kit.face.flat().forEach((p) => p.done()); },
    mid(px, pz) { const R = PH ? 26 : 58, st = 1.25; // field stones, cleared to the sides of the road
      grid(px, pz, R, st, (i, k) => { const u = hash(i, k + 4001); if (u > 0.5) return; const x = (i + hash(i + 71, k)) * st, z = (k + hash(k, i + 33)) * st, d = Math.hypot(x - px, z - pz); if (d > R || outside(x, z) < 25) return; const rd = roadDist(x, z); if (rd < 0.05) return;
        const verge = rd < 1.6 ? 1 : 0, a = ss(3500, 9000, z - api.anchor.z), cl = noise(x / 9 + 50, z / 9); if (u > 0.5 * ((0.06 + 0.2 * a) * (0.2 + 1.8 * cl) + 0.55 * verge) || inPlace(x, z)) return; const y = heightAt(x, z); if (!ground(y)) return;
        const v = hash(i * 3, k * 5), r = 0.06 + 0.17 * v * v + 0.06 * verge, n = (hash(i * 5 + 2, k) * kit.mid[0].length) | 0; kit.mid[d < R * 0.4 ? 0 : 1][n].add(x, y + r * 0.1, z, (v - 0.5) * 0.5, u * 31, 0.2 * v, r, r, r, stoneTint(z - api.anchor.z, 0.75 + 0.5 * hash(k * 7, i), CO)); });
      kit.mid.flat().forEach((p) => p.done()); },
    peb(px, pz) { const R = PH ? 9 : 17, st = 0.42;
      grid(px, pz, R, st, (i, k) => { const u = hash(i + 9, k + 17); if (u > 0.5) return; const x = (i + hash(i, k + 5)) * st, z = (k + hash(k + 5, i)) * st; if (Math.hypot(x - px, z - pz) > R || outside(x, z) < 25) return; const rd = roadDist(x, z), cl = noise(x / 2.3, z / 2.3 + 80); if (u > 0.5 * (rd < 0 ? 0.12 : 0.1 + 0.5 * cl * cl) || inPlace(x, z)) return; const y = heightAt(x, z); if (!ground(y)) return;
        const v = hash(i * 3 + 8, k), r = 0.018 + 0.045 * v * v, n = (hash(k, i * 3) * kit.peb[0].length) | 0; kit.peb[0][n].add(x, y + r * 0.2, z, v, u * 40, 0, r, r, r, stoneTint(z - api.anchor.z, 0.7 + 0.5 * v, CO)); });
      kit.peb[0].forEach((p) => p.done()); },
    shrub(px, pz) { const R = PH ? 130 : 330, st = PH ? 4.6 : 3.6; // lentisk and brush in the hills; grey desert bushes, thicker down in the gullies
      grid(px, pz, R, st, (i, k) => { const u = hash(i + 41, k + 2003); if (u > 0.6) return; const x = (i + hash(i + 3, k)) * st, z = (k + hash(k + 3, i)) * st, d = Math.hypot(x - px, z - pz); if (d > R) return; const ax = z - api.anchor.z, a = ss(3500, 9000, ax), cl = noise(x / 33 + 12, z / 33), c2 = noise(x / 8, z / 8 + 66), oasis = api.oasis(x, z);
        const want = lerp(0.55 * ss(0.35, 0.75, cl * 0.6 + c2 * 0.4), 0.05 + 0.16 * ss(0.5, 0.8, c2), a) + 0.7 * oasis; if (u > 0.6 * want || !free(x, z, 1.2)) return; const y = heightAt(x, z); if (!ground(y)) return; const s = slopeAt(x, z, y, 2); if (!s || Math.hypot(...s) > 0.95) return;
        const gx = heightAt(x + 14, z), gz = heightAt(x, z + 14), hx = heightAt(x - 14, z), hz = heightAt(x, z - 14), dip = gx == null || hz == null || gz == null || hx == null ? 0 : (gx + gz + hx + hz) / 4 - y; if (a > 0.5 && !oasis && hash(k, i + 6) > 0.45 + ss(0, 2.5, dip)) return;
        const v = hash(i * 7, k * 3), green = a < 0.5 || oasis > hash(i, k), L = green ? [0, 1, 2, 12, 14, 0] : [3, 15, 15, 4, 5, 6], j = (hash(i * 11, k * 3) * 6) | 0, cell = L[j], h = green ? 0.6 + 1.7 * v * v : cell > 3 && cell < 7 ? 0.45 + 0.5 * v : 0.5 + 0.9 * v, w = h * (0.95 + 0.45 * hash(k * 5, i));
        if (green) CO.setRGB(0.62 + 0.25 * v, 0.74 + 0.2 * v, 0.55); else CO.setRGB(1.5 + 0.5 * v, 1.42 + 0.4 * v, 1.15); kit.shrub.add(x, y - 0.05, z, 0, v * 40, 0, w, h, w, CO, [cell, green ? 0.1 : 0.45, 0]); });
      kit.shrub.done(); },
    grass(px, pz) { const R = PH ? 24 : 62, st = PH ? 0.85 : 0.72, dry = U.uVeg.value, field = window.__life && window.__life.inField;
      grid(px, pz, R, st, (i, k) => { const u = hash(i + 19, k + 7001); if (u > 0.8) return; const x = (i + hash(i + 23, k)) * st, z = (k + hash(k + 23, i)) * st, d = Math.hypot(x - px, z - pz); if (d > R || outside(x, z) < 25) return; const a = ss(3500, 9500, z - api.anchor.z), cl = noise(x / 14 + 3, z / 14), c2 = noise(x / 3.1, z / 3.1 + 21);
        if (u > 0.8 * lerp(1.15 * ss(0.3, 0.75, cl * 0.55 + c2 * 0.45), 0.09 * ss(0.4, 0.8, c2), a) * (1 - 0.6 * d / R) || roadDist(x, z) < 0.25 || inPlace(x, z) || (field && field(x, z) >= 0)) return; const y = heightAt(x, z); if (!ground(y)) return;
        const v = hash(i * 5, k * 7), t = clamp(dry + (v - 0.5) * 0.5 + a * 0.3), cell = v < 0.14 ? 9 : v < 0.55 ? 8 : v < 0.8 ? 11 : 10, h = (cell === 9 ? 0.55 : 0.42) * (0.75 + 0.6 * hash(k * 3, i * 7)); { const b = cell === 9 ? 0.85 : 0.95; CO.setRGB(lerp(0.30, 0.95, t) * b, lerp(0.42, 0.74, t) * b, lerp(0.10, 0.38, t) * b); } const w = h * 1.25; kit.grass.add(x, y - 0.03, z, 0, v * 50, 0, w, cell === 9 ? h : h * 1.6, w, CO, [cell, 0.8, 0]); });
      kit.grass.done(); } };
  // in the city: what gathers at the foot of a wall. Fallen chips, sherds of broken jars, and weeds in the cracks
  const nooks = new Map(), CELL = 4; let cityAt = null, fresh = false;
  function nook(a, b) { const L = [], N = 7, w = CELL / N; for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) { const g = a * N + i, m = b * N + k, u = hash(g + 5, m + 60001); if (u > 0.75) continue; const x = (g + hash(g, m)) * w, z = (m + hash(m, g + 7)) * w, y = window.height(x, z); if (y == null || !window.valid(x, z, y, 0.03, 0.5)) continue;
      const foot = !window.valid(x + 0.32, z, y, 0.03, 0.5) || !window.valid(x - 0.32, z, y, 0.03, 0.5) || !window.valid(x, z + 0.32, y, 0.03, 0.5) || !window.valid(x, z - 0.32, y, 0.03, 0.5); if (!foot && u > 0.035) continue; if (Math.abs(window.height(x + 0.12, z) - y) > 0.06 || Math.abs(window.height(x, z + 0.12) - y) > 0.06) continue;
      L.push([x, y, z, hash(g * 3, m), hash(m * 5, g), foot]); } return L; }
  function city(px, pz) { if (!window.valid || !window.height) return; const R = PH ? 15 : 30, a0 = Math.floor((px - R) / CELL), a1 = Math.floor((px + R) / CELL), b0 = Math.floor((pz - R) / CELL), b1 = Math.floor((pz + R) / CELL); let n = 0;
    for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const k = a + '_' + b; if (!nooks.has(k)) { if (n++ > 3) break; nooks.set(k, nook(a, b)); fresh = true; } }
    if (n || !(fresh || !cityAt || Math.hypot(px - cityAt[0], pz - cityAt[1]) > 5)) return; fresh = false; cityAt = [px, pz]; if (nooks.size > 900) { nooks.clear(); return; }
    const dry = U.uVeg.value, open = !(window.__mountBox && window.__mountBox(px, pz));
    for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) for (const [x, y, z, u, v, foot] of nooks.get(a + '_' + b) || []) { if (x > -290 && x < 176 && z > -185 && z < 121) continue; // the Temple Mount is swept clean
      if (foot && u < 0.24) { const h = 0.16 + 0.3 * v * v, t = clamp(dry + (v - 0.5) * 0.6); CO.setRGB(lerp(0.32, 0.8, t), lerp(0.48, 0.64, t), lerp(0.12, 0.34, t)); kit.grass.add(x, y - 0.02, z, 0, v * 40, 0, h * 1.3, h * (v > 0.6 ? 1 : 1.5), h * 1.3, CO, [v > 0.6 ? 9 : v > 0.3 ? 10 : 11, 0.8, 0]); }
      else if (u < 0.36) { const r = 0.03 + 0.035 * v; kit.peb[0][(v * 5) | 0]?.add(x, y + 0.006, z, 0.2, u * 90, 0.1, r, r * 0.32, r * 0.8, CO.setRGB(2.1, 1.05, 0.62)); } // potsherds
      else { const r = 0.02 + 0.07 * v * v * v + (u > 0.95 ? 0.05 : 0); (r > 0.06 ? kit.mid[0] : kit.peb[0])[(v * 97 | 0) % 5]?.add(x, y + r * 0.25, z, v, u * 60, 0, r, r * 0.8, r, CO.setRGB(1.55, 1.38, 1.08).multiplyScalar(0.8 + 0.4 * u)); } }
    kit.grass.done(); kit.peb[0].forEach((p) => p.done()); kit.mid[0].forEach((p) => p.done()); }
  const big4 = () => kit.big[0].length;
  const MOVE = { big: PH ? 25 : 35, face: 35, mid: 9, peb: 3, shrub: PH ? 20 : 35, grass: PH ? 6 : 11 }, was = {};

  let building = null, active = false; const start = () => { building = build().catch((e) => { console.warn('wild', e); }); };
  function update(px, pz) {
    const out = outside(px, pz) > 0; if (!out) { if (active) { active = false; fine.drop(); wide.drop(); holes(); if (kit) for (const k in LAY) [kit[k]].flat(2).forEach((p) => { p.k = 0; p.done(); was[k] = null; }); cityAt = null; } if (!building) start(); if (kit) city(px, pz); return; }
    active = true; if (!building) start();
    for (const r of [fine, wide]) if (r.on && Math.max(Math.abs(px - r.cx), Math.abs(pz - r.cz)) > r.half * 0.9) r.drop(), r === wide && fine.drop(), holes();
    const until = performance.now() + (fine.on ? 2.5 : 14); wide.want(px, pz); let ch = wide.step(until); if (wide.on) { fine.want(px, pz); ch = fine.step(until) || ch; } if (ch) holes();
    if (kit && fine.on) for (const k in LAY) { const w = was[k]; if (!w || Math.hypot(px - w[0], pz - w[1]) > MOVE[k]) { LAY[k](px, pz); was[k] = [px, pz]; break; } } } // one layer a frame
  const W0 = window.__wild = { height, heightAt, slopes, update, groundMat, holes, fine, wide, uniforms: U, get kit() { return kit; }, redo() { for (const k in was) was[k] = null; } };
  return W0;
};
})();

/**
 * The Last House — Full Three.js r170.0 PBR Engine
 * Replaces the legacy custom WebGL 2 renderer with:
 *  - Full Three.js WebGLRenderer (ACES Filmic, sRGB, PCFSoftShadowMap)
 *  - PBR Materials + Normal/Bump Maps for all 39 Jerusalem city/Temple materials (compatible with all 614 .bin chunks)
 *  - Atmospheric Rayleigh/Mie Sky Dome + Dynamic Sun/Moon/Hemisphere Lighting + FogExp2
 *  - 23-bone Full-Body MakeHuman (CC0) Male & Female THREE.SkinnedMesh Characters
 *    with photographic 3D eyeballs, sculpted hair/beards, rigged Judean tunics & tallit, and full skeletal animation
 */
(function(){
'use strict';
const THREE = window.THREE;

// Light traced beforehand through the whole city (regions/light.txt): how much sky each place sees, and the sun thrown back
// by the stones for four places of the sun. Every standard material takes its soft light from here, people and animals too.
const lightVolume = (() => {
  const tex = (T, w, h, d, type) => { const t = d ? new THREE.Data3DTexture(new Uint8Array([128, 128, 128, 255]), 1, 1, 1) : new THREE.DataTexture(new Uint16Array(1), 1, 1, THREE.RedFormat, THREE.HalfFloatType);
    t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; if (d) t.wrapR = THREE.ClampToEdgeWrapping; t.unpackAlignment = 1; t.needsUpdate = true; t.clone = () => t; return t; }; // one texture for all materials
  const A = tex(0, 1, 1, 1), B = tex(0, 1, 1, 1), H = tex(), U = new Float32Array(20); U[19] = 1; // U: box (x0, z0, width, depth), sun weights, sun colour + layers, on, the player and how much sky is seen there (baked.js)
  const shared = { lvA: { value: A }, lvB: { value: B }, lvH: { value: H }, lvU: { value: U } };
  Object.assign(THREE.ShaderLib.physical.uniforms, shared);
  const C = THREE.ShaderChunk;
  C.lights_pars_begin += `
#ifdef STANDARD
  uniform highp sampler3D lvA, lvB; uniform highp sampler2D lvH; uniform vec4 lvU[5];
  vec4 lvSky = vec4(0.0, 0.0, 0.0, 1.0); vec3 lvUp = vec3(0.0, 1.0, 0.0); float lvOn = 0.0, lvRoom = 1.0;
  vec3 lightFromStones(vec3 viewPos, vec3 n) {
    vec3 w = cameraPosition + (vec4(viewPos, 0.0) * viewMatrix).xyz; lvRoom = mix(lvU[4].w, 1.0, smoothstep(8.0, 14.0, distance(w, lvU[4].xyz))); if (lvU[3].x <= 0.0) return vec3(0.0); // people in a dark hall outside Jerusalem are dark too
    vec3 wn = (vec4(n, 0.0) * viewMatrix).xyz; w += wn * vec3(1.3, 0.35, 1.3); // step off the wall, so the far side does not shine through
    vec2 uv = (w.xz - lvU[0].xy) / lvU[0].zw, e = min(uv, 1.0 - uv) * lvU[0].zw; float h = w.y - texture2D(lvH, uv).r;
    lvOn = smoothstep(0.0, 40.0, min(e.x, e.y)) * smoothstep(-6.0, -3.0, h) * lvU[3].x; if (lvOn <= 0.0) return vec3(0.0);
    vec3 p = vec3(uv, ((sqrt(1.0 + 1.52 * max(h - 0.4, 0.0)) - 1.0) / 0.76 + 0.5) / lvU[2].w);
    lvSky = texture(lvA, p); lvSky.xyz = lvSky.xyz * vec3(0.6, 0.55, 0.6) - vec3(0.3, 0.0, 0.3); lvUp = mat3(viewMatrix) * vec3(0.0, 1.0, 0.0);
    vec4 b = texture(lvB, p) * 0.8; float k = lvOn; lvSky.xyz = mat3(viewMatrix) * lvSky.xyz;
    return lvU[2].rgb * dot(b * b, lvU[1]) * k;
  }
  float lvSeen(vec3 n) { return clamp(lvSky.w + dot(lvSky.xyz, n), 0.02, 1.0); }
#endif
`;
  const swap = (k, a, b) => { if (!C[k].includes(a)) console.warn('light volume: no', a); C[k] = C[k].replace(a, b); };
  swap('lights_fragment_begin', 'vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );', `#ifdef STANDARD
    vec3 stones = lightFromStones(-vViewPosition, geometryNormal);
  #endif
  vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );`);
  swap('lights_fragment_maps', '#if defined( RE_IndirectDiffuse )', `#if defined( RE_IndirectDiffuse )
  #if defined( STANDARD ) && NUM_HEMI_LIGHTS > 0
    irradiance = mix(irradiance, hemisphereLights[0].skyColor * lvU[3].yzw * lvSeen(geometryNormal), lvOn) * lvRoom + stones;
  #endif`);
  swap('lights_fragment_maps', 'iblIrradiance += getIBLIrradiance( geometryNormal );', `
    iblIrradiance += lvOn > 0.0 ? getIBLIrradiance(normalize(geometryNormal + lvUp * 1.2 * lvOn)) * mix(1.0, lvSeen(geometryNormal), lvOn) : getIBLIrradiance(geometryNormal) * lvRoom;`);
  C.lights_fragment_maps += `
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular ) && defined( STANDARD )
  { float open = mix(1.0, smoothstep(0.0, 0.75, lvSeen(reflect(-geometryViewDir, geometryNormal))), lvOn); radiance *= open;
  #ifdef USE_CLEARCOAT
    clearcoatRadiance *= open;
  #endif
  }
#endif`;
  let ready = false, far = null, eyes = null; // eyes: how much sky is seen at head height, kept for the exposure
  async function load() {
    const r = await fetch('regions/light.bin?v=113'), d = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), [nx, nz, K] = new Int32Array(d.buffer, 0, 3), n = nx * nz, N = n * K;
    const pause = () => new Promise((f) => setTimeout(f, 0)), g = new Int16Array(d.buffer, 16, n), hh = new Uint16Array(n);
    for (let j = 0; j < nz; j++) for (let i = 0, s = 0; i < nx; i++) { s += g[j * nx + i]; hh[j * nx + i] = THREE.DataUtils.toHalfFloat(s / 20); }
    await pause(); const a = new Uint8Array(N * 4), b = new Uint8Array(N * 4), full = [42, 42, 42, 85, 51, 51, 51, 51]; let o = 16 + n * 2;
    for (let c = 0; c < 8; c++) { const out = c < 4 ? a : b, q = c & 3, m = 255 / full[c], row = new Uint8Array(nx);
      for (let k = 0; k < K; k++) { row.fill(0); for (let j = 0; j < nz; j++) { let left = 0, corner = 0; const at = (k * nz + j) * nx;
        for (let i = 0; i < nx; i++) { const up = j ? row[i] : 0, v = (d[o++] + (i ? left : 0) + (i && j ? up - corner : 0)) & 255; corner = up; left = row[i] = v; out[(at + i) * 4 + q] = v * m; } } }
      await pause(); }
    if (o < d.length) { // the far city: large faces only, one colour each, in the order of the packs
      const m = new DataView(d.buffer).getUint32(o, true), meta = JSON.parse(new TextDecoder().decode(d.subarray(o + 4, o + 4 + m))), T = meta.n.reduce((x, y) => x + y, 0), V = T * 3, q = o + 4 + m, pos = new Int16Array(V * 4), col = new Uint8Array(V * 4);
      for (let c = 0; c < 3; c++) for (let i = 0, s = 0; i < V; i++) { s = (s + d[q + c * V + i] + (d[q + (c + 3) * V + i] << 8)) & 65535; pos[i * 4 + c] = s; }
      for (let c = 0; c < 3; c++) for (let i = 0, s = 0; i < T; i++) { s = (s + d[q + 6 * V + c * T + i]) & 255; for (let k = 0; k < 3; k++) col[(i * 3 + k) * 4 + c] = s; }
      far = { ids: meta.ids, n: meta.n, pos, col, V }; await pause(); }
    const sky = new Uint8Array(n); for (let i = 0; i < n; i++) sky[i] = a[(n + i) * 4 + 3]; eyes = { sky, g: hh, nx, nz };
    const put = (t, data, w, h, dd) => { t.dispose(); t.image = dd ? { data, width: w, height: h, depth: dd } : { data, width: w, height: h }; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; };
    put(A, a, nx, nz, K); put(B, b, nx, nz, K); put(H, hh, nx, nz);
    U.set([-938 - 1.5, -980 - 1.5, nx * 3, nz * 3]); U[11] = K; ready = true;
  }
  const sm = THREE.MathUtils.smoothstep;
  // the share of the sky seen from a place, -1 where the volume does not reach
  const openAt = (x, y, z) => { const i = Math.round((x + 938) / 3), j = Math.round((z + 980) / 3); if (!eyes || i < 0 || j < 0 || i >= eyes.nx || j >= eyes.nz) return -1; const o = j * eyes.nx + i; return Math.abs(y - THREE.DataUtils.fromHalfFloat(eyes.g[o])) > 3 ? -1 : eyes.sky[o] / 255; };
  return { U, openAt, get far() { return far; }, load: () => load().catch((e) => console.warn('light volume', e)),
    // dir = towards the sun or the moon, x north, y up, z east
    sun(dir, color, power, day) { const hi = sm(Math.asin(Math.min(1, Math.max(0, dir[1]))) * 57.3, 18, 50), l = Math.hypot(dir[0], dir[2]) || 1, east = 0.5 + 0.5 * Math.max(-1, Math.min(1, dir[2] / l * 1.4));
      if (ready && U[12] < 1) U[12] = Math.min(1, U[12] + 0.04); U[4] = east * (1 - hi); U[5] = east * hi; U[6] = (1 - east) * hi; U[7] = (1 - east) * (1 - hi); const p = power * 1.4; U[8] = color.r * p * 1.06; U[9] = color.g * p * 0.98; U[10] = color.b * p * 0.85;
      const g = 1 - 0.7 * (window.__twi || 0); U[13] = g * (1.5 + 0.9 * day); U[14] = g * (1.65 + 0.6 * day); U[15] = g * (1.85 + 0.35 * day); // open sky: blue at night, evened out by haze and pale stone by day
    } };
})();
window.__lv = lightVolume;


// Generate a seamless 128x128 micro-pore skin bump texture + woven linen fabric normal/bump texture
function makeProceduralBump(kind) {
  const S = 128, data = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      let v = 128;
      if (kind === 'skin') {
        const h1 = Math.sin(x * 1.7 + Math.cos(y * 1.3) * 2.1) * Math.cos(y * 1.9 - Math.sin(x * 1.1) * 1.7);
        const h2 = Math.sin(x * 3.9 + y * 2.7) * Math.cos(x * 2.3 - y * 4.1);
        v = Math.max(0, Math.min(255, Math.round(128 + h1 * 22 + h2 * 14)));
      } else if (kind === 'linen') {
        const warp = Math.sin(x * Math.PI * 0.5) * 0.5 + 0.5;
        const weft = Math.sin(y * Math.PI * 0.5) * 0.5 + 0.5;
        const checker = ((x >> 1) + (y >> 1)) & 1 ? warp : weft;
        const slub = Math.sin(x * 0.25 + y * 0.11) * 0.18;
        v = Math.max(0, Math.min(255, Math.round(96 + (checker + slub) * 64)));
      } else if (kind === 'hair') {
        const strand = Math.sin(x * 1.85 + Math.sin(y * 0.15) * 2.5) * 0.6 + Math.cos(x * 3.7 - y * 0.08) * 0.4;
        v = Math.max(0, Math.min(255, Math.round(128 + strand * 52)));
      }
      const k = (y * S + x) * 4;
      data[k] = data[k + 1] = data[k + 2] = v;
      data[k + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, S, S, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(kind === 'linen' ? 10 : 6, kind === 'linen' ? 10 : 6);
  tex.needsUpdate = true;
  return tex;
}

// Hand-woven wool/linen: irregular threads, slubs and a little soiling, as a neutral map the tunic colour multiplies.
let clothMapCache = null;
function makeClothMap() {
  if (clothMapCache) return clothMapCache;
  const S = 256, data = new Uint8Array(S * S * 4); let seed = 3; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rowJ = Array.from({ length: S }, () => r()), colJ = Array.from({ length: S }, () => r());
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const over = ((x >> 1) + (y >> 1)) & 1, thread = over ? 0.5 + 0.5 * Math.sin(x * Math.PI) : 0.5 + 0.5 * Math.sin(y * Math.PI);
    let v = 0.86 + 0.08 * thread + (rowJ[y] - 0.5) * 0.08 + (colJ[x] - 0.5) * 0.06;
    v -= 0.06 * Math.max(0, Math.sin(x * 0.05 + Math.sin(y * 0.03) * 3) * Math.sin(y * 0.04 + 1.3)); // faint wear and soiling
    const k = (y * S + x) * 4, c = Math.max(0, Math.min(255, v * 255)); data[k] = c; data[k + 1] = c * 0.985; data[k + 2] = c * 0.96; data[k + 3] = 255;
  }
  const t = new THREE.DataTexture(data, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3);
  t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return clothMapCache = t;
}

const ThreeHuman = window.__people.ThreeHuman; // three_people.js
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
  const geometry = (K) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(K.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(K.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(K.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(K.c, 3)); g.computeBoundingSphere(); return g; };
  const VEINS = `#include <color_fragment>
    { vec3 q = vOccW; float a = wN(vec2(q.x + q.z * 0.8, q.y * 0.45) * 1.3), b = wN(vec2(q.x - q.z, q.y * 0.8 + a * 2.5) * 2.7), c = wN(vec2(q.x + q.z, q.y) * 19.0), vein = smoothstep(0.86, 1.0, 1.0 - abs(b * 2.0 - 1.0));
      diffuseColor.rgb *= (0.86 + 0.2 * a) * (0.95 + 0.1 * c) * mix(vec3(1.0), vec3(0.86, 0.83, 0.80), vein); }`; // cloudy, faintly veined stone
  let sets = null, fixed = [], lastX = 1e9, lastZ = 1e9, phone = false;
  function build(scene, portable, aniso) {
    phone = portable; const L = new THREE.TextureLoader(), pic = (n, srgb) => { const t = L.load('pbr/' + n + '.webp'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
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

function dropArray() { this.array = null; }

// Level slabs more than two metres above the street are roofs: marked in the spare normal byte, and their outlines kept for roofs.js
function markRoofs(p, norm, out) {
  for (let i = 0; i < p.length; i += 9) {
    if (norm[i / 3 * 4 + 1] < 124) continue;
    const x0 = Math.min(p[i], p[i + 3], p[i + 6]), x1 = Math.max(p[i], p[i + 3], p[i + 6]), z0 = Math.min(p[i + 2], p[i + 5], p[i + 8]), z1 = Math.max(p[i + 2], p[i + 5], p[i + 8]), y = p[i + 1], w = x1 - x0, d = z1 - z0;
    if (w < 1.5 || d < 1.5 || w * d > 700 || (Math.abs(x0 + x1 + 114) < 480 && Math.abs(z0 + z1 + 64) < 320) || y < height((x0 + x1) / 2, (z0 + z1) / 2) + 2.2) continue;
    for (let k = 0; k < 3; k++) norm[(i / 3 + k) * 4 + 3] = 127;
    if (Math.min(w, d) > 3) out.set([x0, z0, w, d, y].map((q) => q.toFixed(1)).join(), [x0, z0, x1, z1, y]);
  }
}

// The olives and broad shade trees in and round the city: x, z and height in decimetres (a minus marks a shade tree).
// Their old faceted crowns are left out of the city cells; facades.js plants the same modelled trees as the open land.
const CITY_TREES = window.__cityTrees = [-1987,1919,55,-1763,4434,48,3019,8760,54,-7630,4708,50,2175,2638,49,827,7517,37,1549,7011,56,1463,5348,53,-7983,5656,46,-3795,1930,37,-4419,5887,52,-2910,5556,48,-5288,3822,57,1246,2281,52,-1434,6287,61,-5456,6271,40,-5871,6996,62,1727,8784,41,-3691,4097,48,-8606,7068,36,-9012,6862,47,-5473,7851,35,-8914,6016,41,-7375,7925,36,-2964,8636,56,-787,6791,44,-686,5186,45,-6630,7426,38,-1200,2335,46,646,2633,35,-4529,7783,41,2694,6767,37,1999,3180,44,-3131,3513,45,1120,6319,55,2277,3092,57,-3414,5815,51,-4809,4588,49,1283,6526,34,1740,8211,64,-7073,5956,45,-4130,6730,42,588,3946,62,-7579,8084,51,-3894,4355,36,-6685,6138,39,2199,6853,37,-4934,8468,45,-2556,2572,40,1086,6328,60,-1747,1869,37,-2025,4203,40,-2302,8631,56,607,7241,46,2856,6373,39,2131,6795,57,940,6555,60,979,6333,37,-8997,2323,40,-4481,3022,42,-719,7371,60,-3325,4150,46,2829,4527,50,1953,8042,55,-1041,4304,58,3015,5889,39,805,4040,47,-4590,6608,42,-2267,8225,43,-3741,8149,59,-2532,4566,39,-8031,4301,36,3172,8680,55,-8569,5193,48,1915,3028,34,2824,4734,46,-5391,5764,50,-1746,7449,63,-1505,6204,57,1780,5878,39,-5650,4714,36,-6088,2658,34,489,5622,62,1295,3070,35,2324,6795,37,-5952,5876,62,1984,2439,56,-2603,9007,64,-5304,6768,53,-6851,7203,56,-2647,4894,35,-8854,2479,42,-2457,6645,57,482,6580,37,-6860,5117,60,374,5753,59,-1294,6172,40,-4340,4324,40,-5457,5598,59,-4182,6146,51,-5298,4296,53,-2984,6954,49,-1861,9112,45,-1006,6216,37,1910,3638,55,-1986,7246,56,-987,6051,42,-4263,3972,48,3011,4900,40,-2144,6679,57,1853,1951,45,2107,5392,44,-3576,7569,51,-1344,7823,63,-5061,2867,36,-2370,5032,50,603,5103,63,-8185,4502,58,-4708,4297,59,-483,8392,55,-1357,7474,50,-6634,2733,52,-8344,8374,47,2540,5031,34,2922,2826,47,-5862,5436,43,-339,6106,53,1642,1840,41,1439,8936,51,-7278,4810,49,2418,4870,51,-7792,5556,58,-3290,6853,38,700,4287,42,-3408,2461,46,994,5226,50,-5171,5397,60,-307,6195,35,-658,5389,63,-5760,6600,48,-6154,7095,61,-1929,4246,38,-8098,4454,35,-1583,4634,49,565,4765,59,2821,7989,53,-2801,5274,45,-2257,3486,41,-2856,5064,52,2452,8328,43,249,4453,53,-2923,6490,45,2695,6407,50,426,7893,62,-4821,8952,40,-1051,5825,60,-6818,5570,35,-3165,5697,38,-6856,7378,62,-3785,6092,56,-2840,7760,35,327,7850,47,453,8636,41,-6852,4849,44,1149,7509,54,-4441,8557,46,-1979,2751,37,964,6822,35,-3408,5247,43,-8598,5654,47,535,3051,55,1165,5047,39,-8537,4900,60,-7700,3640,51,1488,6959,52,-4732,2446,51,2734,5219,49,-7757,2856,48,-148,3977,63,-3995,7229,44,-3115,4497,56,-3257,6890,55,-7544,7447,54,-8962,7900,54,-2079,4884,35,-6333,8394,51,-106,4206,49,-1800,1923,38,592,5254,41,-3118,8891,53,-8852,6213,54,-6248,4892,43,-716,5482,55,-4880,4421,40,1313,5050,48,-3146,4362,57,-7695,6486,47,-5219,6636,49,-1893,7585,52,-4103,4252,40,-4019,5986,37,1365,5081,59,-8994,8710,47,-6047,1823,60,1046,5384,39,-5874,8588,54,-6065,6099,62,841,7697,40,-2897,8867,34,-4063,3063,48,-5286,9076,62,-8878,8813,38,-2655,4240,41,-4200,2562,50,-2686,5780,51,-2833,7702,61,-4689,5801,51,397,7102,55,1872,6699,44,-2182,5835,56,2049,5482,37,-1947,5173,59,-4785,4479,54,-675,7191,44,-4642,6921,60,367,7578,44,-5092,8344,35,-1661,4506,53,-8276,5701,60,2574,5128,45,-5608,2449,36,-4784,2071,61,-1019,2231,64,973,4360,60,-2518,5891,42,-8875,5569,50,2351,7200,34,982,2047,57,3130,4825,39,-847,2264,62,-267,4843,57,-361,8551,62,1311,6986,49,1262,4956,55,2851,7487,58,-5241,4256,48,2055,6160,37,-8873,6782,53,-1172,6784,60,-8993,8492,51,-4109,4803,44,960,7100,54,2382,7632,46,-2435,4154,55,-8050,5250,35,-5583,6828,38,-1680,6995,59,-7139,6824,57,890,5200,43,1010,5200,43,1130,5200,43,1250,5200,43,1370,5200,43,1490,5200,43,1610,5200,43,890,5420,43,1010,5420,43,1130,5420,43,1250,5420,43,1370,5420,43,1490,5420,43,1610,5420,43,890,5640,43,1010,5640,43,1130,5640,43,1250,5640,43,1370,5640,43,1490,5640,43,1610,5640,43,1660,4638,40,1720,4643,40,1780,4656,40,1840,4635,40,1900,4653,40,1960,4657,40,2020,4638,40,-3170,5213,40,-3110,5239,40,-3050,5240,40,-2990,5215,40,-2930,5223,40,-2870,5228,40,-2810,5236,40,-5340,6708,40,-5280,6699,40,-5220,6684,40,-5160,6683,40,-5100,6684,40,-5040,6709,40,-4980,6690,40,1010,8421,40,1070,8440,40,1130,8439,40,1190,8439,40,1250,8442,40,1310,8435,40,1370,8426,40,-2470,7847,40,-2410,7840,40,-2350,7862,40,-2290,7840,40,-2230,7854,40,-2170,7863,40,-2110,7846,40,-8870,-80,-90,-5670,-2640,-90,-5030,650,-90,-4710,10,-90,-4390,-9270,-90,-4070,-2550,-90,-3110,-4150,-90,-1510,-7670,-90,-870,-7350,-90,-870,-6070,-90,90,-7670,-90,-3090,-8610,-80,-2310,-8610,-80,-3090,-8410,-80,-2310,-8410,-80,-1370,-8610,-80,-590,-8610,-80,-1370,-8410,-80,-590,-8410,-80,-949,3095,48,504,5955,47,-141,7380,38,-551,5075,44,-342,5301,59,-1013,3066,40,-780,4917,46,-991,3080,38,-490,3965,41,-199,6835,48,117,7350,39,-1782,2625,52,-1939,2539,56,-536,3181,39,184,6531,43,407,5863,42,-1401,4567,46,-1203,4561,37,-1259,4783,58,-1055,4329,58,-1394,4444,49,16,6997,50,56,6621,54,-1242,2718,57,323,6125,57,-1187,4491,59,-685,3896,43,-344,5316,44,-2643,2070,55,-1223,2713,54,-544,5494,51,32,7015,58,284,6001,43,-1960,2279,37,-1224,4253,37,-2127,2159,51,-1049,3019,41,485,6498,46,-1948,2518,56,-553,3997,47,-608,3634,55,-341,5496,45,-1154,4869,38,272,6659,41,-1195,4231,51,-1063,2783,42,-1,6674,56,67,6848,59,-2768,1961,50,-436,3556,38,-1732,2630,44,-1876,2328,57,252,5947,40,-694,4126,58,-550,5389,48,-1115,4362,52,245,5996,40,-298,5526,58,187,6532,47,-2567,1934,49,-621,3790,48,-1087,4709,60,-868,2861,39,-219,6947,48,-706,4108,38,-1146,4204,58,2310,290,-80,2870,240,-90,2710,1100,-70,3110,1120,-100,-4,8300,39,-204,8540,50,-576,8930,50,-343,9170,50,-841,9350,38,-497,9610,44,-385,10840,46,135,11050,41,-79,11230,48,-158,11380,44,-385,11930,53,-578,12080,55,-675,12250,51,-809,12400,47,-518,13240,39,-549,13420,48,-442,13580,38,-225,13820,51,-127,13960,49,408,14530,51,-914,12627,47,-932,12706,47,-952,12866,47,-953,12946,47,-1042,12627,47,-1060,12706,47,-1072,12786,47,-1081,12946,47,-566,12627,47,-584,12706,47,-604,12866,47,-605,12946,47,-438,12627,47,-456,12706,47,-468,12786,47,-477,12946,47];
const treeGrid = (() => { const G = new Map(); for (let i = 0; i < CITY_TREES.length; i += 3) { const x = CITY_TREES[i] / 10, z = CITY_TREES[i + 1] / 10, h = Math.abs(CITY_TREES[i + 2]) / 10, R = h * 0.75;
  for (let a = Math.floor((x - R) / 8); a <= (x + R) / 8; a++) for (let b = Math.floor((z - R) / 8); b <= (z + R) / 8; b++) { const k = a * 4096 + b; if (!G.has(k)) G.set(k, []); G.get(k).push([x, z, h, R * R, null]); } } return G; })();
function ofOldTree(id, x, y, z) { // the middle of a triangle of bark, crown or leaf
  const L = treeGrid.get(Math.floor(x / 8) * 4096 + Math.floor(z / 8)); if (!L) return false;
  for (const t of L) { const d = (t[0] - x) ** 2 + (t[1] - z) ** 2; if (d > t[3]) continue; t[4] ??= height(t[0], t[1]); const up = y - t[4]; if (up < t[2] * 1.5 && up > (id === 28 && d < 4 ? -1 : 0.9)) return true; }
  return false; }
// Parse a street.js static city cell ONCE into compact per-material Float32Array buckets
function parseCellBuckets(cell, packedWorld) {
  const buckets = new Map(), roofs = new Map();
  const v = cell.v;
  const bytes = cell.bytes;
  const step = packedWorld ? 7 : 10;
  const count = cell.count != null ? cell.count : (cell.used ? Math.floor(cell.used / step) : Math.floor((cell.v ? cell.v.length : 0) / step));

  for (let vi = 0; vi + 2 < count; vi += 3) {
    const texId = packedWorld ? bytes[(vi * 7 + 6) * 4] : Math.round(v[vi * 10 + 8]);
    if (texId === 12) continue; // skip old planar shadow decals — Three.js uses real PCFSoftShadowMap!
    if (texId === 8 || texId === 18 || texId === 24 || texId === 28) { const a = vi * step, b = a + step, c = b + step; if (ofOldTree(texId, (v[a] + v[b] + v[c]) / 3, (v[a + 1] + v[b + 1] + v[c + 1]) / 3, (v[a + 2] + v[b + 2] + v[c + 2]) / 3)) continue; }
    if ((texId === 18 || texId === 24 || texId === 25) && (v[vi * step + 2] > 165 || v[vi * step] > 330) && Math.abs(v[vi * step + 2] - 333) > 7) { // the old broad blades on the open slopes: wild.js grows finer grass there (reeds by the stream and coloured flowers stay)
      const o = vi * step, g = texId === 25 || (packedWorld ? bytes[o * 4 + 21] * 1.05 >= bytes[o * 4 + 20] : v[o + 6] * 1.05 >= v[o + 5]); if (g && v[o + 1] - height(v[o], v[o + 2]) < 2.2) continue; }
    if (texId === 8) { // the old painted horizon rings baked into the city packs: real terrain replaces them outside the city
      let out = false; for (let k = 0; k < 3; k++) { const o = (vi + k) * step, x = v[o], z = v[o + 2]; if (x < -937 || x > 325 || z < -980 || z > 1550) { out = true; break; } }
      if (out) continue; }
    let b = buckets.get(texId);
    if (!b) { b = { pos: [], norm: [], uv: [], col: [] }; buckets.set(texId, b); }

    for (let k = 0; k < 3; k++) {
      const idx = vi + k;
      if (packedWorld) {
        const o = idx * 7, bo = o * 4;
        b.pos.push(v[o], v[o + 1], v[o + 2]);
        b.uv.push(v[o + 3], v[o + 4]);
        const r = Math.min(1, (bytes[bo + 20] * 1.3125) / 255);
        const g = Math.min(1, (bytes[bo + 21] * 1.3125) / 255);
        const bl = Math.min(1, (bytes[bo + 22] * 1.3125) / 255);
        b.col.push(r * r, g * g, bl * bl);
        b.norm.push((bytes[bo + 25] - 127) / 126, (bytes[bo + 26] - 127) / 126, (bytes[bo + 27] - 127) / 126);
      } else {
        const o = idx * 10;
        b.pos.push(v[o], v[o + 1], v[o + 2]);
        b.uv.push(v[o + 3], v[o + 4]);
        const r = Math.min(1, v[o + 5] / 255);
        const g = Math.min(1, v[o + 6] / 255);
        const bl = Math.min(1, v[o + 7] / 255);
        b.col.push(r * r, g * g, bl * bl);
        const n = v[o + 9] | 0;
        b.norm.push(((n >> 16) - 127) / 126, (((n >> 8) & 255) - 127) / 126, ((n & 255) - 127) / 126);
      }
    }
  }

  if (window.__avenue && (cell.x == null || window.__avenue.touches(cell.x, cell.z, cell.X, cell.Z))) window.__avenue.cut(buckets); // the stepped street replaces this part (avenue.js)
  if (cell.x == null || porticoes().touches(cell.x, cell.z, cell.X, cell.Z)) porticoes().cut(buckets); // and porticoes.js the columns of the Temple Mount
  const typed = new Map();
  for (const [texId, b] of buckets.entries()) {
    const verts = b.pos.length / 3, norm = new Int8Array(verts * 4), col = new Uint8Array(verts * 4); // 4 bytes each instead of 12
    for (let i = 0; i < verts; i++) for (let k = 0; k < 3; k++) { norm[i * 4 + k] = Math.round(b.norm[i * 3 + k] * 127); col[i * 4 + k] = Math.round(b.col[i * 3 + k] * 255); }
    if (texId === 2 || texId === 4 || texId === 10) markRoofs(b.pos, norm, roofs);
    typed.set(texId, { pos: new Float32Array(b.pos), norm, uv: new Float32Array(b.uv), col, verts });
  }
  typed.roofs = [...roofs.values()];
  return typed;
}

// Create PBR Material Library for all 39 Jerusalem world textures
function createWorldMaterialLibrary(textures, waresRGB, portable) {
  const cache = new Map();
  const maxAniso = portable ? 2 : 4;

  function makeTex(id) {
    const layer = textures?.[id]?.[0];
    const rgb = typeof waresRGB !== 'undefined' ? waresRGB?.[id]?.[0] : null;
    if (!layer && !rgb) return null;
    const cutout = id === 24 ? 73 : id === 25 ? 44 : 0;
    const data = new Uint8Array(256 * 256 * 4);
    for (let j = 0; j < 65536; j++) {
      if (rgb) {
        data[4 * j] = rgb[3 * j];
        data[4 * j + 1] = rgb[3 * j + 1];
        data[4 * j + 2] = rgb[3 * j + 2];
      } else if (cutout) {
        // Grass and leaf cards: dark texels are holes (same cut-off as the original shader)
        const val = layer[j];
        data[4 * j] = data[4 * j + 1] = data[4 * j + 2] = Math.min(255, 146 + val * 0.445);
        data[4 * j + 3] = val < cutout ? 0 : 255;
        continue;
      } else {
        const val = layer[j];
        data[4 * j] = data[4 * j + 1] = data[4 * j + 2] = val;
      }
      data[4 * j + 3] = 255;
    }
    const tex = new THREE.DataTexture(data, 256, 256, THREE.RGBAFormat);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = maxAniso;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  // A cypress spray: upright feathered twigs, tip at v = 0, with open air between them
  function sprayTex() {
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.lineCap = 'round';
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 46; k++) {
      const x0 = S * (0.5 + (rnd() - 0.5) * 0.62), x1 = S * (0.5 + (x0 / S - 0.5) * 1.35 + (rnd() - 0.5) * 0.1), y0 = S * (0.72 + 0.28 * rnd()), top = S * (0.02 + 1.1 * (x1 / S - 0.5) ** 2 + 0.3 * rnd());
      const tone = 120 + k * 2.4 + rnd() * 20;
      for (let i = 0; i < 26; i++) {
        const t = i / 26, x = x0 + (x1 - x0) * t * t, y = y0 + (top - y0) * t, l = (1 - t * 0.75) * S * 0.062, v = Math.min(255, tone + 50 * t);
        g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 3.4 - 1.6 * t;
        for (const q of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + q * l * (0.55 + 0.4 * rnd()), y - l * (1 + 0.4 * rnd())); g.stroke(); }
      }
    }
    // the clear parts keep the leaf grey, so distant mip levels do not darken into outlines
    const im = g.getImageData(0, 0, S, S), d = im.data; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 110) d[i] = d[i + 1] = d[i + 2] = 165; }
    const tex = new THREE.DataTexture(new Uint8Array(d.buffer.slice(0)), S, S, THREE.RGBAFormat); tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.anisotropy = maxAniso; tex.colorSpace = THREE.SRGBColorSpace; tex.needsUpdate = true; return tex;
  }

  function get(id) {
    if (cache.has(id)) return cache.get(id);
    const map = id >= 100 ? null : id === 24 ? sprayTex() : makeTex(id);
    let mat;
    if (id >= 100) {
      mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, side: THREE.DoubleSide });
    } else if (id === 9) {
      // Temple Gold
      mat = new THREE.MeshStandardMaterial({ map, vertexColors: true, metalness: 0.90, roughness: 0.24, bumpMap: map, bumpScale: 0.015, side: THREE.DoubleSide });
    } else if (id === 29) {
      // Bronze / Brass
      mat = new THREE.MeshStandardMaterial({ map, vertexColors: true, metalness: 0.80, roughness: 0.34, bumpMap: map, bumpScale: 0.018, side: THREE.DoubleSide });
    } else if (id === 7) {
      // Reflective Animated Water
      // Still pool water: no colour texture, a deep green-blue body you see into near the edges,
      // the sky reflected by Fresnel, and fine wind ripples from a tileable normal map.
      mat = new THREE.MeshPhysicalMaterial({ color: 0x24474a, vertexColors: false, roughness: 0.1, metalness: 0, ior: 1.33, specularIntensity: 0.4,
        normalMap: rippleNormals(), normalScale: new THREE.Vector2(0.35, 0.35), transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 0.5 });
      mat.normalMap.repeat.set(0.6, 0.6);
      waterLook(mat);
    } else if (id === 16 || id === 14) {
      // Warm Glowing Fire / Lanterns
      mat = new THREE.MeshStandardMaterial({ map, vertexColors: true, emissive: new THREE.Color(0xff8a24), emissiveIntensity: 0.9, roughness: 0.5, side: THREE.DoubleSide });
    } else if (id === 18 || id === 24 || id === 25) {
      // Foliage (Olive / Cypress / Grass)
      mat = new THREE.MeshStandardMaterial({ map, color: id === 24 ? 0xdccbb4 : 0xffffff, vertexColors: true, roughness: 0.78, metalness: 0.0, side: THREE.DoubleSide, alphaTest: id === 18 ? 0 : id === 24 ? 0.32 : 0.5, alphaToCoverage: id !== 18 });
    } else if (id === 21 || id === 22 || id === 26 || id === 27 || id === 28 || id === 31) {
      // Woven Fabric / Banners / Stalls
      mat = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.88, metalness: 0.0, bumpMap: map, bumpScale: 0.02, side: THREE.DoubleSide });
    } else {
      // Jerusalem Limestone, Ashlar, Marble, Cobbles, Wood, Terracotta
      const isPolished = id === 4;
      mat = new THREE.MeshStandardMaterial({
        map,
        vertexColors: true,
        roughness: isPolished ? 0.52 : 0.84,
        metalness: 0.0,
        bumpMap: map,
        bumpScale: id === 3 || id === 1 ? 0.045 : 0.028,
        side: THREE.DoubleSide,
      });
    }
    if (id === 8) antiTile(mat);
    if (id === 16) lattice(mat);
    if (id === 19) dirtRoad(mat);
    if (id === 1 || id === 2 || id === 3 || id === 4 || id === 100 || id === 10) weather(mat, id === 2 || id === 100);
    if (id !== 7 && id !== 8) seeThrough(mat);
    cache.set(id, mat);
    loadPBR(mat, id);
    return mat;
  }
  // Hides the repeat grid on wide ground: blends the soil texture with a rotated, larger copy of itself,
  // switched by a soft world-scale noise, and darkens/lightens large patches.
  // The earth road to the Mount of Olives: trodden soil and grit in metres, worn pale along the middle, its edges lost in the grass
  function dirtRoad(mat) {
    const L = new THREE.TextureLoader(), T = 2.6, img = (n, srgb) => { const t = L.load('pbr/dirt_floor/' + n + '.webp'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = maxAniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
    mat.map = img('diff', true); mat.normalMap = img('nor'); mat.bumpMap = null; mat.normalScale = new THREE.Vector2(1.3, 1.3); mat.roughness = 0.96; mat.transparent = true; mat.depthWrite = false; mat.polygonOffset = true; mat.polygonOffsetFactor = -2; mat.polygonOffsetUnits = -2;
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = 'varying float vSide;\n' + sh.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n vSide = uv.x; vMapUv = position.xz / ${T.toFixed(1)}; vNormalMapUv = vMapUv;`);
      sh.fragmentShader = 'varying float vSide;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
        vec4 dA = texture2D(map, vMapUv), dB = texture2D(map, mat2(0.8, -0.6, 0.6, 0.8) * vMapUv * 0.31 + 0.3); float lum = dot(dA.rgb, vec3(0.33)), wide = dot(dB.rgb, vec3(0.33)), off = abs(vSide - 0.5) * 2.0;
        diffuseColor.rgb = mix(vec3(0.33, 0.285, 0.23), vec3(0.47, 0.43, 0.365), smoothstep(0.75, 0.2, off)) * (0.55 + 0.45 * lum / 0.18) * (0.75 + 0.25 * wide / 0.18);
        diffuseColor.a *= smoothstep(1.0, 0.72, off + (lum + wide - 0.36) * 1.1);`);
    };
    mat.customProgramCacheKey = () => 'road';
  }
  function antiTile(mat) {
    mat.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `
#ifdef USE_MAP
  vec2 uvA = vMapUv;
  vec2 uvB = mat2(0.8, -0.6, 0.6, 0.8) * vMapUv * 0.43 + vec2(0.37, 0.11);
  float nz = sin(vMapUv.x * 0.21 + sin(vMapUv.y * 0.17) * 2.0) * sin(vMapUv.y * 0.19 + sin(vMapUv.x * 0.13) * 2.0);
  float w = smoothstep(-0.35, 0.35, nz);
  vec4 tA = texture2D(map, uvA), tB = texture2D(map, uvB);
  vec4 sampledDiffuseColor = mix(tA, tB, w);
  sampledDiffuseColor.rgb *= 0.9 + 0.2 * (0.5 + 0.5 * sin(vMapUv.x * 0.071 + vMapUv.y * 0.053));
  diffuseColor *= sampledDiffuseColor;
#endif
  { // wild grass on the hills: green after the rains, straw in summer, thin on steep rock and toward the desert
    vec2 b0 = max(max(vec2(-945.0, -985.0) - vVegW.xz, vVegW.xz - vec2(335.0, 1555.0)), 0.0); float land = smoothstep(4.0, 60.0, length(b0));
    if (land > 0.0) { vec2 q = vVegW.xz; float a = vgN(q * 0.011), b = vgN(q * 0.06 + 9.0), c = vgN(q * 0.9), d = vgN(q * 6.0), arid = smoothstep(0.3, 0.52, vColor.g);
      float cover = land * smoothstep(0.32, 0.72, a * 0.45 + b * 0.35 + c * 0.2) * (1.0 - 0.85 * arid) * smoothstep(0.62, 0.9, vVegN), lum = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15)) * 2.1;
      vec3 veg = mix(vec3(0.30, 0.42, 0.10), vec3(0.62, 0.48, 0.23), clamp(uVeg + (b - 0.5) * 0.7, 0.0, 1.0)); diffuseColor.rgb = mix(diffuseColor.rgb, veg * lum * (0.72 + 0.56 * d), cover * 0.8); diffuseColor.rgb *= 0.86 + 0.28 * vgN(q * 0.024 + 3.0); } }`);
      if (window.__wildLayers) { window.__wildLayers.uNz.value = window.__noiseTex(); Object.assign(sh.uniforms, window.__wildLayers); // Kidron slopes and the fields south of the walls: the same earth and grass as the hills beyond
        sh.fragmentShader = 'uniform highp sampler2DArray uGD; uniform sampler2D uNz, uCT; uniform vec3 uCo; uniform float uOn;\nfloat wn1(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return textureLod(uNz, (i + f + 0.5) / 256.0, 0.0).r; }\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 q = vVegW.xz; float o = max(smoothstep(216.0, 232.0, q.x), smoothstep(163.0, 185.0, q.y)) * smoothstep(0.5, 0.75, vVegN) * uOn; vec2 dx = dFdx(q), dy = dFdy(q);
          if (o > 0.0) { float big = wn1(q * 0.021), mid = wn1(q * 0.16 + 7.0), sm = wn1(q * 0.9 + 3.0); vec3 t = mix(textureGrad(uGD, vec3(q / 3.1, 3.0), dx / 3.1, dy / 3.1).rgb, textureGrad(uGD, vec3(q.yx / 2.6, 1.0), dx.yx / 2.6, dy.yx / 2.6).rgb, smoothstep(0.35, 0.7, mid)), c = vec3(0.164, 0.134, 0.062) * (0.86 + 0.28 * big);
            vec3 g = mix(vec3(0.115, 0.155, 0.04), vec3(0.33, 0.25, 0.115), clamp(uVeg + (mid - 0.5) * 0.7, 0.0, 1.0)); c = mix(c, g * (0.8 + 0.4 * sm), smoothstep(0.34, 0.72, big * 0.45 + mid * 0.35 + sm * 0.2) * 0.72);
            { vec2 u = (q - uCo.xy) * uCo.z + 0.5, e = abs(u - 0.5); if (max(e.x, e.y) < 0.5) { vec2 k = textureLod(uCT, u, 0.0).rg * (1.0 - smoothstep(0.42, 0.5, max(e.x, e.y))); c = mix(c, vec3(0.17, 0.12, 0.065), k.g * 0.6) * (1.0 - 0.7 * k.r); } } // shade under stones and bushes
            diffuseColor.rgb = mix(diffuseColor.rgb, c * t * t * 4.0, o); } }`); }
      sh.uniforms.uVeg = window.__veg || (window.__veg = { value: 0.5 });
      sh.vertexShader = 'varying vec3 vVegW; varying float vVegN;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vVegW = (modelMatrix * vec4(transformed, 1.0)).xyz; vVegN = normal.y;');
      sh.fragmentShader = `varying vec3 vVegW; varying float vVegN; uniform float uVeg;
        float vgH(vec2 p){ vec3 q = fract(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
        float vgN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(vgH(i), vgH(i + vec2(1.0, 0.0)), f.x), mix(vgH(i + vec2(0.0, 1.0)), vgH(i + 1.0), f.x), f.y); }
        ` + sh.fragmentShader;
    };
  }
  // Photo-scanned PBR sets (Poly Haven, CC0) replace the 256 px procedural layers once they arrive:
  // colour (kept mostly neutral so the game's vertex tints still decide the hue), normal, AO/roughness.
  // [set, metres per texture tile of the set, metres per UV unit on this material]; Herodian courses run a little over a metre high
  const TSIZE = [1, 4.5, 5, 8, 3.4, 1.7, 2.8, 5, 4];
  const PBR = { 1: ['paving', 4.5], 2: ['sandstone_blocks_05', 3], 3: ['sandstone_blocks_08', 5.4], 4: ['paving', 3.4], 5: ['raw_plank_wall', 1.87], 8: ['dry_ground_rocks', 4], 100: ['old_stone_wall', 2] };
  const pbrDone = new Set();
  function loadPBR(mat, id) {
    const e = PBR[id]; if (!e) return;
    const [set, real] = e, rep = (id >= 100 ? 8 : TSIZE[id]) / real, L = new THREE.TextureLoader(), base = 'pbr/' + set + '/', street = id === 1 || id === 4, size = street ? (portable ? (id === 1 ? 1024 : 768) : 1536) : portable ? 512 : 1024;
    const prep = (t, srgb) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = maxAniso; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.needsUpdate = true; return t; };
    // street stone (made offline, pave/bake.py) is one picture: colour, normal, light and roughness side by side; slabs above, plain blocks below
    const load = (n, f) => { const k = ['diff', 'nor', 'arm'].indexOf(n); if (!street) return L.load(base + n + '.webp', f); (loadPBR.pic || (loadPBR.pic = new Promise((ok) => L.load('pbr/paving.webp', ok)))).then((t) => { const w = t.image.height / 2, c = document.createElement('canvas'); c.width = c.height = w; c.getContext('2d').drawImage(t.image, -k * w, id === 1 ? 0 : -w); f({ image: c, dispose() {} }); }); };
    const shrink = (img, f) => { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.drawImage(img, 0, 0, size, size); if (f) { const d = g.getImageData(0, 0, size, size); f(d.data); g.putImageData(d, 0, 0); } return c; };
    load('diff', (t) => {
      // ground: take out the photo's own large light and dark patches, which would repeat as bands across a hillside
      let low = null; if (id === 8) { const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d'); g.drawImage(t.image, 0, 0, 8, 8);
        const u = document.createElement('canvas'); u.width = u.height = size; const h = u.getContext('2d'); h.imageSmoothingEnabled = true; h.drawImage(c, 0, 0, size, size); low = h.getImageData(0, 0, size, size).data; }
      const cv = shrink(t.image, (d) => {
        if (low) { let lm = 0; for (let i = 0; i < low.length; i += 4) lm += low[i] + low[i + 1] + low[i + 2]; lm /= low.length / 4;
          for (let i = 0; i < d.length; i += 4) { const f = lm / Math.max(30, low[i] + low[i + 1] + low[i + 2]); for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, d[i + j] * f); } } let m = 0; for (let i = 0; i < d.length; i += 4) m += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; m /= d.length / 4;
        const k = (id === 1 || id === 4 ? 180 : id === 100 ? 178 : 205) / m; for (let i = 0; i < d.length; i += 4) { const y = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11); for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, (y * 0.75 + d[i + j] * 0.25) * k); } });
      t.dispose(); mat.map = prep(new THREE.CanvasTexture(cv), true); mat.bumpMap = null; mat.needsUpdate = true; pbrDone.add(id); });
    load('nor', (t) => { const c = shrink(t.image); t.dispose(); mat.normalMap = prep(new THREE.CanvasTexture(c), false); mat.normalScale = new THREE.Vector2(1, 1).multiplyScalar(id === 8 ? 0.6 : id === 3 ? 1.8 : 1); mat.needsUpdate = true; });
    load('arm', (t) => { const c = shrink(t.image); t.dispose(); const tx = prep(new THREE.CanvasTexture(c), false); mat.roughnessMap = tx; mat.aoMap = tx; mat.aoMapIntensity = id === 8 ? 0.25 : 0.7; mat.roughness = 1; mat.needsUpdate = true; });
  }

  // Age on the stone, by place and not by texture, so no two walls match: broad changes of tone, rain streaks and dust
  window.__weather = weather;
  // A window by night: lamplight behind a wooden lattice, brighter low in the room, a little different in every house
  function lattice(mat) {
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 gn = inverseTransformDirection(normalize(vNormal), viewMatrix); vec2 wp = vec2(dot(vOccW, vec3(gn.z, 0.0, -gn.x)), vOccW.y) / 0.15, fw = fwidth(wp);
          vec2 b = smoothstep(vec2(0.30), vec2(0.30) + fw + 0.02, 0.5 - abs(fract(wp) - 0.5) + 0.14); float open = mix(b.x * b.y, 0.62, clamp(max(fw.x, fw.y) * 1.4 - 0.3, 0.0, 1.0));
          float hs = fract(sin(dot(floor(vOccW.xz / 4.0), vec2(12.99, 78.23))) * 437.58);
          totalEmissiveRadiance *= open * (0.45 + 0.5 * hs); diffuseColor.rgb *= mix(0.35, 1.0, open);
          if (uDayW > 0.0) { // by day: sunlit cedar bars, and behind them a dim plastered room that shifts as you walk past
            vec3 v = normalize(vOccW - cameraPosition); float into = max(0.18, abs(dot(v, gn))); vec2 side = vec2(dot(v, vec3(gn.z, 0.0, -gn.x)), v.y) / into, room = vec2(dot(vOccW, vec3(gn.z, 0.0, -gn.x)), vOccW.y) + side * 1.6;
            float grain = 0.82 + 0.3 * fract(sin(dot(floor(wp), vec2(41.3, 289.1))) * 437.58), glow = smoothstep(0.9, 0.0, length(fract(room / vec2(2.6, 2.2)) - 0.5)) * (0.5 + 0.5 * hs);
            vec3 inside = mix(vec3(0.012, 0.010, 0.008), vec3(0.085, 0.064, 0.042), glow), wood = mix(vec3(0.20, 0.12, 0.065), vec3(0.30, 0.215, 0.135), hs) * grain;
            diffuseColor.rgb = mix(diffuseColor.rgb, mix(wood, inside, open), uDayW); } }`);
      sh.uniforms.uDayW = window.__dayW || (window.__dayW = { value: 1 }); sh.fragmentShader = 'uniform float uDayW;\n' + sh.fragmentShader;
    };
    mat.customProgramCacheKey = () => 'lattice';
  }
  // Flat roofs are rolled clay (aRoof), and with plaster = true many houses wear lime or mud plaster that has come off in places.
  function weather(mat, plaster) {
    const prev = mat.onBeforeCompile, key = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : () => '';
    mat.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      sh.vertexShader = 'attribute float aRoof; varying float vRoof;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vRoof = aRoof;');
      sh.fragmentShader = `varying float vRoof; float ageFlat = 0.0;
        float wH(vec2 p){ vec3 q = fract(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
        float wN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(wH(i), wH(i + vec2(1.0, 0.0)), f.x), mix(wH(i + vec2(0.0, 1.0)), wH(i + 1.0), f.x), f.y); }
        ` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 q = vOccW; float s = q.x + q.z, up = abs(inverseTransformDirection(normalize(vNormal), viewMatrix).y), wall = 1.0 - smoothstep(0.3, 0.6, up);
          vec2 e = mix(q.xz, vec2(s, q.y), wall); // along the wall and up it, or flat on the floor
          float big = wN(e * vec2(0.16, 0.21) + 5.0), mid = wN(e * 0.85 + 7.0);
          vec2 tb = max(abs(q.xz - vec2(-57.0, -32.0)) - vec2(233.0, 153.0), 0.0); float fresh = (1.0 - smoothstep(0.0, 14.0, length(tb))) * step(-4.0, q.y); // Herod's Temple Mount is new work: clean stone
          diffuseColor.rgb *= mix(0.80 + 0.26 * big + 0.12 * mid, 0.94 + 0.12 * big, fresh);
          diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(1.2, 1.25, 1.34), vec3(1.36, 1.31, 1.2), wN(q.xz * 0.45)), fresh * smoothstep(0.8, 0.95, up)); // the open court, paved with stones of every colour (War 5.192)
          diffuseColor.rgb *= min(1.0, 0.52 / max(0.01, max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)))); // sunlit limestone gives back about half the light, never more
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.06, 0.97, 0.84), smoothstep(0.45, 0.8, mid) * 0.7 * (1.0 - fresh));
          if (vRoof > 0.5) { // clay and straw, pressed smooth with a stone roller after the rains
            float fine = wN(q.xz * 9.0), track = wN(vec2(q.x * 0.5, q.z * 4.5)), crack = 1.0 - smoothstep(0.0, 0.035, abs(wN(q.xz * 1.7) - 0.5) + 0.03 * fine);
            vec3 clay = mix(vec3(0.42, 0.305, 0.17), vec3(0.53, 0.41, 0.25), wN(q.xz * 0.09 + 3.0));
            diffuseColor.rgb = clay * (0.72 + 0.2 * mid + 0.14 * track + 0.14 * fine) * (1.0 - 0.3 * crack); ageFlat = 1.0;
          }${plaster ? ` else if (wall > 0.5 && vRoof > -0.5) { // aRoof below nought: bare stone or wood, never plastered
            float lot = wN(q.xz * 0.05 + 21.0), wear = wN(e * 0.55 + 2.0) * 0.6 + wN(e * 2.3) * 0.28 + wN(e * 9.0) * 0.12;
            float k = smoothstep(0.0, 0.035, lot * 1.25 - 0.3 - wear * 0.85) * (1.0 - fresh) * step(1.0, max(abs(q.x + 115.0) / 60.0, abs(q.z + 320.0) / 85.0)); // public stone at the Xystus stays bare; whole on some houses, in patches on others, none on the rest
            if (k > 0.0) { float edge = 1.0 - smoothstep(0.0, 0.16, lot * 1.25 - 0.3 - wear * 0.85); vec3 lime = mix(vec3(0.46, 0.31, 0.16), vec3(0.63, 0.50, 0.305), smoothstep(0.35, 0.6, wN(q.xz * 0.035 + 40.0)));
              diffuseColor.rgb = mix(diffuseColor.rgb, lime * (0.80 + 0.16 * mid + 0.12 * wN(e * 6.0)) * (1.0 - 0.22 * edge), k); ageFlat = k; } }` : ''}
          float run = wN(vec2(s * 2.6, q.y * 0.16 + 3.0)) * wN(vec2(s * 0.5 + 11.0, q.y * 0.1)); diffuseColor.rgb *= 1.0 - 0.24 * wall * (1.0 - 0.85 * fresh) * smoothstep(0.34, 0.75, run); // streaks where the rain runs down
        }`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if (ageFlat > 0.0) { vec3 q = vOccW * 2.6; vec3 hand = vec3(wN(q.xy + q.z), wN(q.yz + q.x + 9.0), wN(q.zx + q.y + 17.0)) - 0.5; normal = normalize(mix(normal, nonPerturbedNormal + (viewMatrix * vec4(hand, 0.0)).xyz * 0.2, ageFlat)); } // laid on by hand`);
    };
    mat.customProgramCacheKey = () => key() + '|age' + !!plaster;
  }
  // Walls, arches and awnings between the camera and the player dissolve in a fine dither, so the player
  // stays in view in the narrow alleys. Only above the player's feet, and only inside a cone round the line of sight.
  const occU = { uOccCam: { value: new THREE.Vector3(0, -1e4, 0) }, uOccHead: { value: new THREE.Vector3() } }; window.__occU = occU; window.__seeThrough = (m) => seeThrough(m);
  function seeThrough(mat) {
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      Object.assign(sh.uniforms, occU);
      sh.vertexShader = 'varying vec3 vOccW;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 ow = vec4( transformed, 1.0 );
          #ifdef USE_INSTANCING
            ow = instanceMatrix * ow;
          #endif
          vOccW = ( modelMatrix * ow ).xyz; }`);
      sh.fragmentShader = 'uniform vec3 uOccCam, uOccHead;\nvarying vec3 vOccW;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        {
          vec3 d = uOccHead - uOccCam; float L2 = dot( d, d );
          if ( L2 > 1.0 && vOccW.y > uOccHead.y - 1.3 ) {
            float t = dot( vOccW - uOccCam, d ) / L2;
            if ( t > 0.0 && t < 0.9 ) {
              float r = length( vOccW - uOccCam - d * t ), R = 0.55 + 0.9 * t;
              float fade = smoothstep( R, R * 0.55, r ) * smoothstep( 0.0, 0.08, t );
              vec2 q = mod( floor( gl_FragCoord.xy ), 4.0 );
              float bayer = mod( q.x * 2.0 + q.y * 3.0 + floor( q.x * 0.5 ) * 7.0 + floor( q.y * 0.5 ) * 5.0, 16.0 ) / 16.0;
              if ( fade * 0.9 > bayer ) discard;
            }
          }
        }`);
    };
    const key = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : () => '';
    mat.customProgramCacheKey = () => key() + '|occ';
  }
  // Pool water: two ripple layers drifting apart, see-through when looking down and a mirror at a grazing angle
  // (Fresnel decides opacity), deeper blue-green where the view runs long through the water, and a sharp sun glint.
  const waterK = { value: 1 }; window.__waterK = waterK; // dark water under the night sky
  const waterT = { value: 0 }; window.__waterT = waterT;
  function waterLook(mat) {
    mat.roughness = 0.06; mat.envMapIntensity = 0.55; mat.opacity = 1;
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uWaterT = waterT; sh.uniforms.uWaterK = waterK; const sky = window.__sky ? window.__sky.material.uniforms : { uZenith: { value: new THREE.Color(0x2d66a8) }, uHorizon: { value: new THREE.Color(0xd6c4a8) } }; sh.uniforms.uZen = sky.uZenith; sh.uniforms.uHor = sky.uHorizon;
      sh.fragmentShader = 'uniform float uWaterT, uWaterK; uniform vec3 uZen, uHor;\n' + sh.fragmentShader
        .replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;',
          `vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
           vec3 mapN2 = texture2D( normalMap, vNormalMapUv * 2.37 + vec2( -0.021, 0.013 ) * uWaterT ).xyz * 2.0 - 1.0;
           mapN = normalize( vec3( mapN.xy + mapN2.xy * 0.6, mapN.z ) );`)
        .replace('#include <opaque_fragment>', `#include <opaque_fragment>
          {
            float nv = clamp( dot( normal, geometryViewDir ), 0.0, 1.0 );
            float fres = 0.03 + 0.97 * pow( 1.0 - nv, 5.0 );
            gl_FragColor.rgb *= mix( vec3( 0.95, 0.96, 0.86 ), vec3( 0.60, 0.70, 0.56 ), 1.0 - nv );   // a longer path through the water absorbs more red
            vec3 wr = inverseTransformDirection( reflect( -geometryViewDir, normal ), viewMatrix ); // the open sky in the water, over whatever the probe gives
            gl_FragColor.rgb += mix( uHor, uZen, pow( clamp( abs( wr.y ), 0.0, 1.0 ), 0.52 ) ) * min( fres, 0.6 ) * 0.75;
            gl_FragColor.rgb *= uWaterK;
            gl_FragColor.a = clamp( 0.34 + 0.6 * fres + 0.22 * ( 1.0 - nv ), 0.0, 0.97 );
            if ( any( isnan( gl_FragColor.rgb ) ) || any( isinf( gl_FragColor.rgb ) ) ) gl_FragColor.rgb = vec3( 0.07, 0.13, 0.12 );
          }`);
    };
    mat.customProgramCacheKey = () => 'poolWater';
  }
  function rippleNormals() { // tileable: a sum of sines with whole-number frequencies over the tile
    const N = 256, d = new Uint8Array(N * N * 4), W = [];
    let seed = 11; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 14; i++) { const kx = Math.round((r() - 0.5) * 2 * (3 + i)), ky = Math.round((r() - 0.5) * 2 * (3 + i)); if (kx || ky) W.push([kx, ky, 1 / (2 + i), r() * 6.283]); }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let gx = 0, gy = 0;
      for (const [kx, ky, a, ph] of W) { const c = Math.cos(6.283 * (kx * x + ky * y) / N + ph) * a; gx += c * kx; gy += c * ky; }
      const nx = -gx * 0.06, ny = -gy * 0.06, l = Math.hypot(nx, ny, 1), o = (y * N + x) * 4;
      d[o] = (nx / l * 0.5 + 0.5) * 255; d[o + 1] = (ny / l * 0.5 + 0.5) * 255; d[o + 2] = (1 / l * 0.5 + 0.5) * 255; d[o + 3] = 255; }
    const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
  }
  return { get, refresh(ids) { for (const id of ids) { const m = cache.get(id); if (m && id !== 7 && !pbrDone.has(id)) { const nt = makeTex(id); if (nt) { m.map?.dispose(); m.map = nt; m.bumpMap = nt; m.needsUpdate = true; } } } } };
}

// Procedural Three.js Atmospheric Mediterranean Sky Dome
function createSkyDome() {
  const geo = new THREE.SphereGeometry(1400, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uSunDir: { value: new THREE.Vector3(0.5, 0.5, -0.5) },
      uZenith: { value: new THREE.Color(0x2d66a8) },
      uHorizon: { value: new THREE.Color(0xd6c4a8) },
      uSunCol: { value: new THREE.Color(0xfff1d0) },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec3 vDir;
      void main(){
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uSunDir, uZenith, uHorizon, uSunCol;
      uniform float uTime;
      varying vec3 vDir;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i+vec2(1.,0.)), f.x), mix(hash(i+vec2(0.,1.)), hash(i+vec2(1.,1.)), f.x), f.y);
      }
      void main(){
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 col = mix(uHorizon, uZenith, pow(h, 0.52));
        float sd = max(0.0, dot(d, normalize(uSunDir)));
        col += uSunCol * (pow(sd, 10.0) * 0.16 + pow(sd, 90.0) * 0.28 + pow(sd, 900.0) * 0.6 + smoothstep(0.99986, 0.99994, sd) * 3.5);
        if (d.y > 0.04) {
          vec2 cuv = d.xz / (d.y + 0.22) * 1.35 + vec2(uTime * 0.008, -uTime * 0.005);
          float cl = noise(cuv) * 0.6 + noise(cuv * 2.3 + 4.1) * 0.4;
          float cm = smoothstep(0.54, 0.82, cl) * smoothstep(0.04, 0.25, d.y);
          col = mix(col, mix(uHorizon * 1.08, vec3(1.0, 0.97, 0.92), 0.65), cm * 0.55);
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

// Main Factory exposed globally as window.createThreeRenderer
window.createThreeRenderer = function createThreeRenderer(canvas, hooks) {
  const { portable, packedWorld, textures, waresRGB } = hooks;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !portable && /[?&]fx=0/.test(location.search), // the post chain does its own MSAA
    powerPreference: portable ? 'default' : 'high-performance',
    alpha: false,
    stencil: false,
  });
  renderer.setPixelRatio(1); // street.js picks the canvas resolution
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.debug.checkShaderErrors = /[?&]debug/.test(location.search); // asking after every new shader made the game wait for it
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene(); window.__scene = scene;
  const fog = new THREE.FogExp2(0xd8ccb8, 0.0011);
  scene.fog = fog;

  // Bake Procedural Mediterranean Environment Map via PMREMGenerator so Gold, Bronze, Water, Eyes & Horse Coat gleam!
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    const envSky = createSkyDome();
    envSky.scale.setScalar(0.05);
    envScene.add(envSky);
    const envGround = new THREE.Mesh(
      new THREE.SphereGeometry(60, 16, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
      new THREE.MeshBasicMaterial({ color: 0xcab08c, side: THREE.BackSide })
    );
    envScene.add(envGround);
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.85;
    pmrem.dispose();
  } catch (e) {}

  // Real sky light: Poly Haven's Qwantani clear-sky HDRIs (CC0), one per part of the day, prefiltered for reflections.
  // Stored as 512x256 RGBE in base64 text; only the current one is in memory.
  let skyEnvName = '', skyEnvRT = null, skyEnvBusy = false;
  function loadSkyEnv(name) {
    if (skyEnvBusy || name === skyEnvName) return; skyEnvBusy = true;
    fetch('hdri/' + name + '.txt').then((r) => r.text()).then((b64) => {
      const bin = atob(b64), W = 512, H = 256, n = W * H, f = new Float32Array(n * 3); let sum = 0;
      for (let i = 0; i < n; i++) { const e = bin.charCodeAt(i * 4 + 3); if (!e) continue; const k = Math.pow(2, e - 136);
        for (let c = 0; c < 3; c++) { const v = Math.min(40, bin.charCodeAt(i * 4 + c) * k); f[i * 3 + c] = v; sum += v; } }
      const norm = name === 'night' ? 1 : 1.1 / (sum / n), d = new Uint16Array(n * 4);
      for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) d[i * 4 + c] = THREE.DataUtils.toHalfFloat(f[i * 3 + c] * norm); d[i * 4 + 3] = 15360; }
      const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
      t.mapping = THREE.EquirectangularReflectionMapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
      const pm = new THREE.PMREMGenerator(renderer), rt = pm.fromEquirectangular(t); pm.dispose(); t.dispose();
      if (skyEnvRT) skyEnvRT.dispose(); skyEnvRT = rt; scene.environment = rt.texture; skyEnvName = name;
    }).catch(() => {}).finally(() => { skyEnvBusy = false; });
  }

  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  let lastShadowX = 1e9, lastShadowZ = 1e9, shadowFrame = 0;

  const camera = new THREE.PerspectiveCamera(58, 16 / 9, 0.12, 9000);

  // Sky Dome
  const skyDome = createSkyDome();
  skyDome.renderOrder = -1000; // drawn first, so far real terrain beyond its radius still shows
  scene.add(skyDome); window.__sky = skyDome;


  // Lighting: Sun DirectionalLight + HemisphereLight + Soft Mediterranean Warm Fill
  const sunLight = new THREE.DirectionalLight(0xfff0d6, 2.5);
  sunLight.castShadow = true;
  const shSize = portable ? 1024 : 2048;
  sunLight.shadow.mapSize.set(shSize, shSize);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 220;
  const shSpan = portable ? 28 : 44;
  sunLight.shadow.camera.left = -shSpan;
  sunLight.shadow.camera.right = shSpan;
  sunLight.shadow.camera.top = shSpan;
  sunLight.shadow.camera.bottom = -shSpan;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.035;
  scene.add(sunLight);
  scene.add(sunLight.target);
  window.__light = { sun: sunLight }; // rooms.js lights its rooms with the same lamps
  // Post chain (three_post.js): HDR + MSAA, AO, far sun shadow, haze, bloom, neutral tone map
  const post = window.createPostFX ? window.createPostFX(THREE, renderer, scene, camera, { portable }) : null;
  if (post) scene.fog = null; // haze is drawn in the post pass from the same fog values
  const _sunDir = new THREE.Vector3(), _mistCol = new THREE.Color(), _warm = new THREE.Color(1, 0.8, 0.56);
  // Oil lamps, torches and braziers light their surroundings after dusk: a fixed pool of point lights
  // (fixed so shaders never recompile) moves to the lamps nearest the player and flickers with the flame.
  const lampPool = [], LAMPS = portable ? 3 : 6; let lampFrame = 0, lampPick = [];
  for (let i = 0; i < LAMPS; i++) { const l = new THREE.PointLight(0xff9844, 0, 11, 2); l.castShadow = false; scene.add(l); lampPool.push(l); }

  // Open doorways: a room seen in depth through the door (interior mapping). One quad per door that street.js marks
  // open; the fragment shader casts the view ray into a box room 3.6 x 2.7 x 4 m behind it and shades the plastered
  // walls, the beaten-earth floor and the beamed ceiling it meets, dim with depth, lit at night by the room's lamp.
  let doorMesh = null; const doorU = { uDay: { value: 1 }, uFlame: { value: 0 }, uLit: { value: 1 } }; window.__doorU = doorU; // uLit: share of homes with a lamp burning (life.js)
  function buildDoorways(list) {
    const n = list.length, geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, 0.5, 0);
    const mat = new THREE.ShaderMaterial({ uniforms: doorU, side: THREE.DoubleSide, vertexShader: `
      attribute float seed; varying vec2 vUv; varying vec3 vDir; varying float vSeed; varying float vDist;
      void main(){ mat4 m = modelMatrix * instanceMatrix; vec4 wp = m * vec4(position, 1.0);
        vec3 R = normalize(m[0].xyz), U = normalize(m[1].xyz), N = normalize(m[2].xyz), v = wp.xyz - cameraPosition;
        vDir = vec3(dot(v, R), dot(v, U), -dot(v, N)); vUv = uv; vSeed = seed; vDist = length(v);
        gl_Position = projectionMatrix * viewMatrix * wp; }`,
      fragmentShader: `
      uniform float uDay, uFlame, uLit; varying vec2 vUv; varying vec3 vDir; varying float vSeed; varying float vDist;
      float h1(float x){ return fract(sin(x * 91.3) * 43758.5); }
      void main(){
        vec3 room = vec3(3.6, 2.7, 3.4 + 1.4 * h1(vSeed));
        vec3 p = vec3((vUv.x - 0.5) * 1.46, vUv.y * 2.41, 0.0), d = normalize(vDir);
        vec3 t3 = vec3(d.x > 0.0 ? (room.x * 0.5 - p.x) / d.x : (-room.x * 0.5 - p.x) / d.x,
                       d.y > 0.0 ? (room.y - p.y) / d.y : -p.y / min(d.y, -1e-4), (room.z - p.z) / max(d.z, 1e-4));
        float t = min(min(t3.x, t3.y), t3.z); vec3 q = p + d * t;
        vec3 plaster = mix(vec3(0.62, 0.55, 0.44), vec3(0.7, 0.64, 0.52), h1(vSeed + 3.0));
        vec3 c; float k = 1.0;
        if (t == t3.y && d.y < 0.0) { c = vec3(0.36, 0.29, 0.21) * (0.85 + 0.15 * h1(floor(q.x * 3.0) + floor(q.z * 3.0) * 7.0)); }
        else if (t == t3.y) { c = mix(vec3(0.3, 0.22, 0.15), vec3(0.16, 0.11, 0.07), step(0.62, fract(q.z * 1.6 + h1(vSeed)))); }
        else { c = plaster * (0.92 + 0.08 * sin(q.y * 23.0 + q.x * 5.0)); if (t == t3.x) c *= 0.8; // side walls take less of the door's light
          if (q.y < 0.42) c *= 0.72; // a low bench of mud brick along the walls
          if (t == t3.z) { float jar = 1.0 - smoothstep(0.38, 0.42, length(vec2((q.x - (h1(vSeed + 5.0) - 0.5) * 2.0) * 1.6, (q.y - 0.75) * 1.1))); c = mix(c, vec3(0.5, 0.3, 0.18), jar); } }
        float depth = max(q.z, 0.0); vec3 lamp = vec3(1.0, 0.62, 0.3) * uFlame * step(fract(vSeed * 0.731), uLit) * 1.6 * exp(-0.35 * length(q - vec3(0.0, 1.9, room.z * 0.6)));
        vec3 day = vec3(0.5, 0.47, 0.42) * uDay * (0.07 + 0.55 * exp(-0.7 * depth)) * (0.75 + 0.25 * smoothstep(0.0, 1.5, q.y));
        vec3 col = c * (day + lamp + 0.015);
        col *= smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.95, vUv.x) * 0.25 + 0.75; // jamb shadow
        gl_FragColor = vec4(col, 1.0); }` });
    const mesh = new THREE.InstancedMesh(geo, mat, n), seeds = new Float32Array(n), M = new THREE.Matrix4();
    const R = new THREE.Vector3(), U = new THREE.Vector3(0, 1, 0), N = new THREE.Vector3(), P = new THREE.Vector3();
    list.forEach((d, i) => { R.set(d[3], 0, d[4]).normalize(); N.set(d[5], 0, d[6]).normalize(); P.set(d[0], d[1], d[2]);
      M.makeBasis(R.clone().multiplyScalar(d[7]), U.clone().multiplyScalar(d[8]), N); M.setPosition(P); mesh.setMatrixAt(i, M); seeds[i] = (i * 0.618) % 1 * 50; });
    geo.setAttribute('seed', new THREE.InstancedBufferAttribute(seeds, 1));
    mesh.frustumCulled = false; mesh.receiveShadow = false; mesh.castShadow = false; scene.add(mesh); return mesh;
  }
  function updateLamps(player, flame, t) {
    const list = typeof lamps !== 'undefined' ? lamps : null; // street.js keeps every lamp, torch and brazier here
    if (!list || flame <= 0.03) { for (const l of lampPool) l.intensity = 0; lampPick = []; return; }
    if (lampFrame++ % 20 === 0) {
      const near = [];
      for (const a of list) { const d = (a.x - player.x) ** 2 + (a.z - player.z) ** 2; if (d < 70 * 70) near.push([d, a]); }
      near.sort((p, q) => p[0] - q[0]); lampPick = near.slice(0, LAMPS).map((e) => e[1]);
    }
    for (let i = 0; i < LAMPS; i++) {
      const l = lampPool[i], a = lampPick[i];
      if (!a) { l.intensity = 0; continue; }
      const fl = 1 + 0.12 * Math.sin(t * 11 + a.phase * 7) + 0.07 * Math.sin(t * 23.7 + a.phase * 3);
      const big = Math.min(2.5, a.size || 1);
      l.position.set(a.x, a.y + 0.35 * big, a.z); l.distance = 7 + 5 * big; l.intensity = 9 * big * flame * fl;
    }
  }
  // Local reflection probe for pool water: a small cube map captured around the player now and then, so the
  // pools mirror the colonnades, walls and people round them instead of only the sky. Desktop only.
  let probe = null, probeFrame = 0;
  if (!portable && !/[?&](fx|probe)=0/.test(location.search)) {
    // two cube targets taken in turn, so the water never samples the map that is being drawn (that feedback left NaNs)
    const mk = () => new THREE.WebGLCubeRenderTarget(192, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    const rts = [mk(), mk()];
    probe = { rts, k: 0, rt: rts[0], cam: new THREE.CubeCamera(0.5, 1500, rts[0]) }; // far enough to take in the sky dome (radius 1400), or its faces keep stale pixels
  }

  const hemiLight = new THREE.HemisphereLight(0xa4c8f0, 0xd8b58a, 0.95);
  scene.add(hemiLight);
  lightVolume.load();

  // Soft warm sandstone bounce fill so faces in shadow keep crisp 3D relief
  const fillLight = new THREE.DirectionalLight(0xf6dfbe, 0.55);
  fillLight.position.set(-30, 18, 40);
  scene.add(fillLight);

  // World Materials & Cached Static/Streaming City Cells
  Object.assign(window.__light, { hemi: hemiLight, fill: fillLight, lamps: lampPool, renderer, fog });
  const matLib = createWorldMaterialLibrary(textures, waresRGB, packedWorld);
  // Real terrain of Judea around the city (Copernicus DEM), streamed in tiles.
  let regions = null;
  if (window.createRegions && typeof height === 'function') {
    window.createRegions(THREE, scene, {
      base: 'land/',
      cityHeight: (x, z) => height(x, z),
      cityBox: { x0: -937, x1: 325, z0: -980, z1: 1550 },
      material: matLib.get(8), // the game's own hillside soil texture, tinted per slope
    }).then((r) => { regions = r; window.__regions = r; }).catch((e) => console.warn('regions', e));
  }

  // Villages and fortresses of 66 CE on the real terrain: flat-roofed fieldstone
  // courtyard houses, and Herod's round fortress on the Herodium mound.
  // Settlements of 66 CE from land/sites.json (regions thread). Each people builds in its own way.
  let landSites = [];
  Promise.all(['sites', 'hamlets'].map((f) => fetch(`land/${f}.json?v=114`).then((r) => r.json()))).then(([j, small]) => {
    landSites = j.sites.filter((s) => !s.outside_terrain && s.id !== 'temple');
    // the small villages and farmsteads between them: 42 known names, the rest placed so that their number and size match the surveys (tools: hamlets.py)
    window.__hamlets = small.map(([id, lat, lon, houses, people, he]) => ({ id, lat, lon, houses, he: he || (houses < 5 ? 'חווה' : 'כפר קטן'), people: ['judean', 'idumean', 'samaritan'][people], type: 'village', hamlet: true, named: !!he, people_he: j.people && { 0: 'יהודים', 1: 'אדומים', 2: 'שומרונים' }[people], note66: 'כפר מן התקופה. המקום לפי המקורות והסקרים, והבתים שוחזרו לפי כפרים שנחפרו.' }));
    landSites.push(...window.__hamlets);
    // The lower aqueduct from Solomon's Pools to the city (Pontius Pilate repaired it): a covered channel that winds
    // along the slopes past Bethlehem and Ramat Rachel. Built in short pieces so only the near ones exist.
    // Places inside the city walls (game coordinates on open ground found in the baked city); built like land sites.
    for (const [id, x, z] of [['xystus', -140, -315], ['archive', -106, -288], ['hasmonean', -81, -476], ['theodotos', -693, -76], ['upmarket', -407, -482], ['woodmarket', 200, -190], ['woolmarket', 255, -296], ['gatshemanim', -15, 445], ['enrogel', -924, 162]])
      landSites.unshift({ id, type: 'cityplace', city: true, people: 'judean', houses: 0, lat: 31.7781 + (x - 6) / 111000, lon: 35.2354 + (z - 25) / 94370 });
    // Route traced on the DEM so the channel keeps a gentle fall along the slopes; flag 1 = that 50 m runs in a tunnel.
    const AQ = [[31.6898,35.1715,0],[31.689683,35.172009,0],[31.689561,35.172518,0],[31.689403,35.173014,0],[31.689225,35.173501,0],[31.689065,35.173994,0],[31.689051,35.174523,0],[31.689134,35.175043,0],[31.689256,35.175553,0],[31.689365,35.176066,0],[31.689436,35.176588,0],[31.689362,35.17711,0],[31.689266,35.177627,0],[31.689165,35.178143,0],[31.689096,35.178666,0],[31.689053,35.179192,0],[31.689036,35.179721,0],[31.68899,35.180248,0],[31.689008,35.180776,0],[31.689099,35.181294,0],[31.68937,35.181705,0],[31.689794,35.181868,0],[31.690243,35.181907,0],[31.690668,35.182064,0],[31.690984,35.182428,0],[31.69109,35.182937,0],[31.691122,35.183465,0],[31.691187,35.183989,0],[31.691307,35.184499,0],[31.691481,35.184987,0],[31.691725,35.185431,0],[31.691971,35.185875,0],[31.692155,35.186356,0],[31.692205,35.186879,0],[31.692164,35.187406,0],[31.692156,35.187935,0],[31.692252,35.188449,0],[31.692431,35.188934,0],[31.692681,35.189373,0],[31.693082,35.189615,0],[31.693486,35.189849,0],[31.693891,35.190082,0],[31.694304,35.19029,0],[31.694714,35.190507,0],[31.695118,35.190741,0],[31.695523,35.190974,0],[31.695927,35.191208,0],[31.696331,35.191442,0],[31.696735,35.191676,0],[31.697157,35.191849,0],[31.697561,35.192083,0],[31.697965,35.192317,0],[31.698369,35.192551,0],[31.698773,35.192785,0],[31.699177,35.193019,0],[31.699582,35.193254,0],[31.699986,35.193488,0],[31.70039,35.193722,0],[31.700794,35.193956,0],[31.701198,35.19419,0],[31.701602,35.194424,0],[31.702006,35.194658,0],[31.70241,35.194893,0],[31.702814,35.195127,0],[31.703218,35.195361,0],[31.703622,35.195595,0],[31.704026,35.195829,0],[31.704431,35.196063,0],[31.704835,35.196297,0],[31.705239,35.196531,0],[31.705643,35.196766,0],[31.706047,35.197,0],[31.706451,35.197234,0],[31.706855,35.197468,0],[31.707259,35.197702,0],[31.707663,35.197936,0],[31.708067,35.19817,0],[31.708471,35.198405,0],[31.708875,35.198639,0],[31.70928,35.198873,0],[31.709684,35.199107,0],[31.710088,35.199341,0],[31.710492,35.199575,0],[31.710896,35.199809,0],[31.7113,35.200044,0],[31.711704,35.200278,0],[31.712108,35.200512,0],[31.712512,35.200746,0],[31.712916,35.20098,0],[31.71332,35.201214,0],[31.713724,35.201448,0],[31.714128,35.201682,0],[31.714533,35.201917,0],[31.714937,35.202151,0],[31.715341,35.202385,0],[31.715745,35.202619,0],[31.716149,35.202853,0],[31.716553,35.203087,0],[31.716957,35.203321,0],[31.717361,35.203556,0],[31.717765,35.20379,0],[31.718169,35.204024,0],[31.718573,35.204258,0],[31.718985,35.204466,0],[31.719428,35.204561,0],[31.719869,35.204619,0],[31.720272,35.204856,0],[31.720674,35.205093,0],[31.721077,35.20533,0],[31.72148,35.205567,0],[31.721883,35.205804,0],[31.722286,35.206041,0],[31.722689,35.206278,0],[31.723092,35.206515,0],[31.723494,35.206752,0],[31.723897,35.20699,0],[31.7243,35.207227,0],[31.724703,35.207464,0],[31.725106,35.207701,0],[31.725457,35.207584,0],[31.725729,35.207161,0],[31.726039,35.206792,0],[31.726456,35.206793,0],[31.726906,35.206788,0],[31.727345,35.20684,0],[31.727739,35.207096,0],[31.728133,35.207352,0],[31.728528,35.207608,0],[31.728922,35.207864,0],[31.729316,35.20812,0],[31.729711,35.208377,0],[31.730105,35.208633,0],[31.730499,35.208889,0],[31.730894,35.209145,0],[31.731288,35.209401,0],[31.731682,35.209657,0],[31.732088,35.209869,0],[31.732533,35.209935,0],[31.732926,35.210193,0],[31.733131,35.210595,0],[31.733017,35.211107,0],[31.732917,35.211623,0],[31.732799,35.212134,0],[31.732695,35.212649,0],[31.732596,35.213166,0],[31.732503,35.213684,0],[31.732424,35.214204,0],[31.732593,35.214661,0],[31.733029,35.214708,0],[31.733476,35.21464,0],[31.733922,35.214575,0],[31.734362,35.21447,0],[31.734776,35.214263,0],[31.735152,35.213972,0],[31.735488,35.213621,0],[31.735828,35.213275,0],[31.736182,35.212949,0],[31.736585,35.213087,0],[31.736981,35.21334,0],[31.737258,35.213721,0],[31.737335,35.214236,0],[31.737232,35.214749,0],[31.737106,35.215257,1],[31.736985,35.215768,1],[31.736872,35.216281,1],[31.736765,35.216795,1],[31.736665,35.217312,1],[31.736572,35.21783,1],[31.736486,35.218351,1],[31.736407,35.218872,1],[31.736402,35.219376,1],[31.736828,35.219546,1],[31.737255,35.219717,1],[31.737681,35.219887,1],[31.738108,35.220057,1],[31.738535,35.220228,1],[31.738961,35.220398,1],[31.739388,35.220569,1],[31.739814,35.220739,1],[31.740225,35.220952,1],[31.740613,35.221221,1],[31.740989,35.221512,1],[31.741348,35.22183,0],[31.741738,35.22207,0],[31.742167,35.22223,0],[31.742599,35.222382,0],[31.743048,35.222416,0],[31.74344,35.222622,0],[31.743744,35.223012,0],[31.743955,35.223476,0],[31.744103,35.223976,0],[31.744411,35.22435,0],[31.744835,35.224515,0],[31.745281,35.224584,0],[31.745683,35.2248,0],[31.746036,35.225126,0],[31.746303,35.225534,0],[31.746293,35.226064,0],[31.746496,35.226508,0],[31.74694,35.226492,0],[31.747372,35.226344,0],[31.747814,35.226248,0],[31.748249,35.226365,0],[31.74864,35.226627,0],[31.748921,35.227034,0],[31.749122,35.227508,0],[31.749214,35.228021,1],[31.749244,35.228549,1],[31.749288,35.229077,1],[31.749541,35.229071,1],[31.749651,35.228557,1],[31.749775,35.228048,1],[31.749913,35.227544,1],[31.75017,35.227434,1],[31.750179,35.227964,1],[31.750203,35.228493,1],[31.750243,35.229021,1],[31.750298,35.229547,1],[31.750385,35.230066,1],[31.750471,35.230586,1],[31.750573,35.231102,1],[31.750691,35.231613,0],[31.751048,35.231906,0],[31.75146,35.23212,0],[31.751829,35.232418,0],[31.752106,35.232832,0],[31.752306,35.233306,0],[31.752501,35.233784,1],[31.752712,35.234252,1],[31.752939,35.234709,1],[31.753143,35.234557,1],[31.753061,35.234036,1],[31.752998,35.233512,1],[31.752954,35.232985,1],[31.752929,35.232456,1],[31.752923,35.231926,1],[31.752999,35.231431,1],[31.753237,35.231793,1],[31.753391,35.232291,1],[31.753716,35.232482,1],[31.754156,35.232364,1],[31.754601,35.232301,1],[31.755046,35.232379,1],[31.755472,35.232454,0],[31.75572,35.232014,0],[31.755941,35.231558,0],[31.755978,35.23103,0],[31.756012,35.230502,0],[31.756075,35.229977,0],[31.756165,35.229459,0],[31.756449,35.229065,0],[31.756702,35.228629,0],[31.757096,35.22839,0],[31.757516,35.228209,0],[31.757855,35.227862,0],[31.758275,35.22769,0],[31.758725,35.227676,0],[31.759156,35.227541,0],[31.759518,35.227228,0],[31.759941,35.227069,0],[31.76038,35.227175,0],[31.760806,35.227345,0],[31.761246,35.227452,0],[31.76169,35.227398,0],[31.762123,35.227255,0],[31.762552,35.227311,0],[31.762785,35.227742,0],[31.762884,35.228259,0],[31.762995,35.228771,0],[31.763229,35.229214,0],[31.763198,35.229419,0]];
    for (let i = 0; i + 1 < AQ.length; i += 20) { const path = AQ.slice(i, i + 21), m = path[path.length >> 1];
      landSites.push({ id: 'aq' + i, type: 'aqueduct', he: 'אמת המים התחתונה', people: 'judean', houses: 0, lat: m[0], lon: m[1], path }); }
    window.__landSites = j.sites;
  }).catch(() => {});
  const toGameLL = (la, lo) => [6 + (la - 31.7781) * 111000, 25 + (lo - 35.2354) * 94370];
  const rnd = (a, b) => { let h = Math.imul(a * 2654435761 ^ b * 40503, 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
  function stoneBox(w, h, d) { // box with UVs in metres so the stone texture keeps its scale
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, nrm = g.attributes.normal;
    for (let i = 0; i < uv.count; i++) {
      const nx = Math.abs(nrm.getX(i)), ny = Math.abs(nrm.getY(i));
      const su = nx > 0.5 ? d : w, sv = ny > 0.5 ? d : h;
      uv.setXY(i, uv.getX(i) * su / 8, uv.getY(i) * sv / 8);
    }
    g.userData.box = [w, h, d];
    return g;
  }
  // Colours: field stone, Herodian ashlar, Greek-city limestone, beaten earth, roof tile, goat-hair tents.
  const C = { field: [0.8, 0.68, 0.49], idum: [0.76, 0.63, 0.46], ashlar: [0.8, 0.75, 0.64], lime: [0.84, 0.8, 0.72],
    earth: [0.42, 0.34, 0.25], tile: [0.6, 0.3, 0.2], tent: [0.3, 0.25, 0.2], rampart: [0.55, 0.47, 0.36], water: [0.22, 0.34, 0.36] };
  // Site colliders and walkable floors, read by street.js valid() and height().
  // Shapes: b = rotated box, c = circle, a = ring arc; floors: d = disc, r = ramp.
  const siteCols = window.__siteCols = new Map(); let curCols = null, curFloors = null;
  window.__siteHit = (x, z, m = 0.3) => {
    for (const s of siteCols.values()) {
      if (Math.hypot(x - s.x, z - s.z) > s.R) continue;
      for (const k of s.cols) {
        if (k.t === 'g') { if (k.hit(x, z, m)) return true; continue; } // a walking grid (baked.js)
        const dx = x - k.x, dz = z - k.z;
        if (k.t === 'b') { const u = dx * k.c - dz * k.s, v = dx * k.s + dz * k.c; if (Math.abs(u) < k.hw + m && Math.abs(v) < k.hd + m) return true; }
        else if (k.t === 'c') { if (dx * dx + dz * dz < (k.r + m) ** 2) return true; }
        else { const d = Math.hypot(dx, dz); if (d > k.r0 - m && d < k.r1 + m) { let a = Math.atan2(dz, dx) - k.a0; a = ((a % 6.2832) + 6.2832) % 6.2832; if (a < k.a1 - k.a0) return true; } }
      }
    }
    return false;
  };
  window.__siteFloor = (x, z) => {
    let best = null;
    for (const s of siteCols.values()) {
      if (Math.hypot(x - s.x, z - s.z) > s.R) continue;
      for (const f of s.floors) {
        let y = null;
        if (f.t === 'g') y = f.floor(x, z);
        else if (f.t === 'd') { if (Math.hypot(x - f.x, z - f.z) < f.r) y = f.y; }
        else if (f.t === 'k') { const d = Math.hypot(x - f.x, z - f.z); if (d >= f.r0 && d < f.r1) y = f.y0 - f.k * (d - f.r0); }
        else if (f.t === 'p') { if (Math.hypot(x - f.x, z - f.z) < f.r) { let inside = false; const P = f.pts;
          for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside; }
          if (inside) y = f.y; } }
        else if (f.t === 'q') { const dx = x - f.x, dz = z - f.z, u = dx * f.c - dz * f.s, v = dx * f.s + dz * f.c; if (Math.abs(u) < f.hw && Math.abs(v) < f.hd) y = f.y; }
        else { const ex = f.x1 - f.x0, ez = f.z1 - f.z0, L = Math.hypot(ex, ez), t = ((x - f.x0) * ex + (z - f.z0) * ez) / (L * L), side = Math.abs((x - f.x0) * ez - (z - f.z0) * ex) / L;
          if (t >= 0 && t <= 1 && side < f.w / 2) y = f.y0 + (f.y1 - f.y0) * t; }
        if (y != null && (best == null || y > best)) best = y;
      }
    }
    return best;
  };
  // Herodium after Ehud Netzer's excavations (1972-2010), as it stood in 66 CE.
  // Upper Herodium: a round fortress-palace, two concentric walls (outer diameter ~63 m) with a 3.5 m
  // corridor between them, the great round east tower (18 m across) and three semicircular towers.
  // The whole was set in an artificial cone of fill reaching the court level, climbed by a straight
  // stair on the north-east. Inside: the east half a peristyle garden with an exedra at each end; the
  // west half a cross-shaped court with the triclinium to the south and the bathhouse to the north
  // (domed round apodyterium, caldarium, frigidarium), rooms to the west, cistern mouths in the court.
  // On the north-east slope Herod's tomb (found 2007): a square podium, a round tholos and a conical roof.
  // At the foot to the north, Lower Herodium: the great pool (70 x 46 m) with a round pavilion on its
  // island, porticoes round it, and the Large Palace on its terrace.
  function buildHerodium(grp, add, _r, _t, H) {
    const [cx, cz] = toGameLL(31.66583, 35.24139); // summit of the mound
    let top = -1e9;
    for (let i = 0; i < 36; i++) { const a = i * 0.524, rr = 4 + (i % 3) * 5; const y = H(cx + Math.cos(a) * rr, cz + Math.sin(a) * rr); if (y != null && y > top) top = y; }
    if (top < -1e8) return null;
    const lowR = (x, z, r) => { let lo = 1e9; for (let a = 0; a < 12; a++) { const y = H(x + Math.cos(a * 0.524) * r, z + Math.sin(a * 0.524) * r); if (y != null) lo = Math.min(lo, y); } return lo < 1e8 ? lo : null; };
    const hiR = (x, z, r) => { let hi = -1e9; for (let a = 0; a < 12; a++) for (const f of [0.5, 1]) { const y = H(x + Math.cos(a * 0.524) * r * f, z + Math.sin(a * 0.524) * r * f); if (y != null) hi = Math.max(hi, y); } return hi > -1e8 ? hi : null; };
    const fl = top + 0.6, lo = (lowR(cx, cz, 40) ?? top - 12) - 4, K = 0.58; // court floor; foundations; slope of the fill
    const PAVE = [0.95, 0.86, 0.7], PLASTER = [0.86, 0.79, 0.66], FILL = [0.7, 0.63, 0.5];
    const box = (w, h, d, x, y, z, c, rot = 0, roof = null, solid = true) => { const g = stoneBox(w, h, d); if (!solid) g.userData.box = null; return add(g, x, y, z, c, rot, roof); };
    const ringAt = (x0, z0, r0, r1, a0, a1, y0, h, c, solid = true) => {
      const sh = new THREE.Shape(), n = Math.max(6, Math.ceil((a1 - a0) * r1 / 2.2));
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; const px = Math.cos(a) * r1, pz = Math.sin(a) * r1; i ? sh.lineTo(px, -pz) : sh.moveTo(px, -pz); }
      for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; sh.lineTo(Math.cos(a) * r0, -Math.sin(a) * r0); }
      const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 1 }); g.rotateX(-Math.PI / 2);
      add(g, x0, y0, z0, c); if (solid) curCols.push({ t: 'a', x: x0, z: z0, r0, r1, a0, a1 });
    };
    const towerAt = (x, z, r, y0, h, c) => { add(new THREE.CylinderGeometry(r, r * 1.03, h, Math.max(18, Math.round(r * 5))), x, y0 + h / 2, z, c); curCols.push({ t: 'c', x, z, r }); };
    const column = (x, z, y, h, r = 0.38) => {
      add(new THREE.CylinderGeometry(r * 0.9, r, h - 0.7, 12), x, y + 0.3 + (h - 0.7) / 2, z, PLASTER);
      box(r * 2.6, 0.3, r * 2.6, x, y + 0.15, z, PAVE, 0, null, false); box(r * 2.8, 0.4, r * 2.8, x, y + h - 0.2, z, PAVE, 0, null, false);
      curCols.push({ t: 'c', x, z, r });
    };
    // A room with walls 0.7 m thick, doorways (side n/s/e/w, offset along the wall) and a flat roof.
    const room = (u, v, w, d, h, roofC, doors = []) => {
      const x = cx + u, z = cz + v, T = 0.7, DW = 1.7, DH = 2.7;
      const sides = { n: [x + w / 2, z, d, true], s: [x - w / 2, z, d, true], e: [x, z + d / 2, w, false], w: [x, z - d / 2, w, false] };
      for (const [k, [sx, sz, len, alongZ]] of Object.entries(sides)) {
        const ds = doors.filter((q) => q[0] === k).map((q) => q[1]).sort((a, b) => a - b); let at = -len / 2;
        const seg = (a, b, y0, hh, solid) => { if (b - a < 0.05) return; const m = (a + b) / 2, L = b - a;
          if (alongZ) box(T, hh, L, sx, y0 + hh / 2, sz + m, PLASTER, 0, null, solid); else box(L, hh, T, sx + m, y0 + hh / 2, sz, PLASTER, 0, null, solid); };
        for (const o of ds) { seg(at, o - DW / 2, fl, h, true); seg(o - DW / 2, o + DW / 2, fl + DH, h - DH, false); at = o + DW / 2; }
        seg(at, len / 2, fl, h, true);
      }
      box(w + 0.6, 0.45, d + 0.6, x, fl + h + 0.22, z, PLASTER, 0, roofC, false);
      box(w - 0.2, 0.12, d - 0.2, x, fl + 0.06, z, PAVE, 0, null, false);
    };

    // ---- the fill cone, hugging the real ground where it dips below ----
    const coneY = (d) => fl - K * (d - 33);
    let r1 = 33; while (r1 < 180 && coneY(r1) > (lowR(cx, cz, r1) ?? -1e9) - 2) r1 += 4;
    { const NA = 72, radii = []; for (let r = 33; r <= r1 + 0.1; r += 3) radii.push(r);
      const P = [], I = [];
      for (const r of radii) for (let a = 0; a < NA; a++) { const an = a / NA * 6.2832, x = cx + Math.cos(an) * r, z = cz + Math.sin(an) * r, g = H(x, z);
        P.push(x - cx, Math.max(coneY(r), g != null ? g - 0.6 : coneY(r)) - fl, z - cz); }
      for (let i = 0; i < radii.length - 1; i++) for (let a = 0; a < NA; a++) { const A = i * NA + a, B = i * NA + (a + 1) % NA, Cc = A + NA, D = B + NA; I.push(A, Cc, B, B, Cc, D); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
      g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(P.length / 3 * 2).fill(0), 2));
      add(g, cx, fl, cz, FILL); }
    curFloors.push({ t: 'd', x: cx, z: cz, r: 33, y: fl }, { t: 'k', x: cx, z: cz, r0: 33, r1, y0: fl, k: K });

    // ---- walls, gate, towers ----
    const ga = Math.PI / 4; // the gate faces the stair on the north-east
    for (const [r0, rr1, h] of [[29.2, 31.5, 15], [23.4, 25.7, 17]]) {
      const gap = 1.6 / rr1;
      ringAt(cx, cz, r0, rr1, ga + gap, ga - gap + Math.PI * 2, lo, fl - lo + h, PLASTER);
      ringAt(cx, cz, r0, rr1, ga - gap, ga + gap, lo, fl - lo, PLASTER, false); // threshold under the gate
      ringAt(cx, cz, r0 - 0.15, rr1 + 0.2, ga - gap - 0.01, ga + gap + 0.01, fl + 3.6, h - 3.6, PLASTER, false); // lintel and wall above it
      ringAt(cx, cz, rr1, rr1 + 0.18, ga + gap, ga - gap + Math.PI * 2, fl + h - 1.6, 0.35, PAVE, false); // cornice
    }
    for (let a = 0; a < Math.PI * 2; a += 0.085) { if (Math.abs(((a - ga + 9.4248) % 6.2832) - 3.1416) < 0.08) continue; // merlons
      box(1.0, 1.1, 0.7, cx + Math.cos(a) * 31.1, fl + 15.55, cz + Math.sin(a) * 31.1, PLASTER, -a, null, false); }
    towerAt(cx, cz + 31.5, 9, lo, fl - lo + 31, PLASTER);                     // great east tower, solid to 16 m, rooms above
    for (const y of [fl + 16, fl + 24]) add(new THREE.CylinderGeometry(9.25, 9.25, 0.5, 40), cx, y, cz + 31.5, PAVE);
    for (let a = 0; a < 6.28; a += 0.4) box(1, 1.1, 0.7, cx + Math.cos(a) * 8.6, fl + 31.5, cz + 31.5 + Math.sin(a) * 8.6, PLASTER, -a, null, false);
    for (const a of [0, -Math.PI / 2, Math.PI]) { const x = cx + Math.cos(a) * 31.5, z = cz + Math.sin(a) * 31.5; towerAt(x, z, 8, lo, fl - lo + 20, PLASTER);
      add(new THREE.CylinderGeometry(8.2, 8.2, 0.45, 32), x, fl + 15, z, PAVE);
      for (let b = 0; b < 6.28; b += 0.45) box(1, 1.1, 0.7, x + Math.cos(b) * 7.6, fl + 20.5, z + Math.sin(b) * 7.6, PLASTER, -b, null, false); }

    // ---- the court floor ----
    add(new THREE.CylinderGeometry(31.4, 31.4, 0.8, 72), cx, fl - 0.4, cz, PAVE);

    // ---- east half: peristyle garden with exedrae ----
    box(29, 0.3, 12, cx, fl + 0.15, cz + 8.6, C.earth, 0, null, false);
    for (let i = -6; i <= 6; i++) column(cx + i * 2.5, cz + 2, fl, 5.2);
    for (let j = 1; j <= 5; j++) for (const u of [-15, 15]) column(cx + u, cz + 2 + j * 2.6, fl, 5.2);
    box(32, 0.4, 3.2, cx, fl + 5.4, cz + 1.6, PLASTER, 0, C.tile, false);
    for (const u of [-15.9, 15.9]) box(3.2, 0.4, 13, cx + u, fl + 5.4, cz + 8.6, PLASTER, 0, C.tile, false);
    ringAt(cx + 18.6, cz + 8.6, 3.4, 4.1, -Math.PI / 2, Math.PI / 2, fl, 6, PLASTER);          // north exedra
    ringAt(cx - 18.6, cz + 8.6, 3.4, 4.1, Math.PI / 2, Math.PI * 1.5, fl, 6, PLASTER);         // south exedra
    for (const [u, v] of [[-9, 6], [-3, 12], [3, 6], [9, 12], [0, 9]]) add(new THREE.CylinderGeometry(0.5, 0.42, 0.7, 12), cx + u, fl + 0.6, cz + v, C.tile); // planting pots

    // ---- west half: cross-shaped court, triclinium, bathhouse, rooms ----
    room(-9, -10, 10, 14, 7.5, C.tile, [['n', -1.5], ['n', 2.5]]);      // triclinium, south of the court
    for (const v of [-13, -7]) column(cx - 4.9, cz + v, fl, 6.5, 0.45); // its porch columns
    room(9, -14, 10, 7, 6.5, C.earth, [['s', 0], ['e', 0]]);              // caldarium and tepidarium
    ringAt(cx + 8.5, cz - 5, 3, 3.7, Math.PI + 0.32, Math.PI * 3 - 0.32, fl, 5.5, PLASTER); // round apodyterium, door to the court
    add(new THREE.SphereGeometry(3.7, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), cx + 8.5, fl + 5.5, cz - 5, PLASTER);
    box(5, 1.4, 4, cx + 13, fl + 0.3, cz - 4.5, PAVE, 0, null, true);                       // frigidarium basin
    room(0, -19, 8, 4, 6, C.earth, [['e', 0]]);                                              // rooms by the west wall
    for (const v of [-9, -14]) { add(new THREE.CylinderGeometry(0.75, 0.8, 0.8, 16), cx, fl + 0.4, cz + v, PAVE); curCols.push({ t: 'c', x: cx, z: cz + v, r: 0.8 }); } // cistern mouths

    // ---- the stair up the cone ----
    const ux = Math.cos(ga), uz = Math.sin(ga), rise = 0.3, run = rise / K;
    box(4.8, 1.2, 3, cx + ux * 32.2, fl - 0.6, cz + uz * 32.2, PAVE, ga, null, false); // landing at the gate
    // The stair runs straight down the slope to the foot of the hill: over the fill where it stands
    // proud, then on the hillside, each tread a 30 cm rise; flat stretches become landings.
    const pathY = (r) => { const x = cx + ux * r, z = cz + uz * r, g = H(x, z); return g == null ? null : Math.max(r < r1 ? coneY(r) : -1e9, g + 0.05); };
    let yPrev = fl, r = 33, rEnd = 33, seg0 = 33, segTop = fl;
    const parapet = (ra, rb, ya, yb) => { if (rb - ra < 0.5) return; const m = (ra + rb) / 2, L = rb - ra, hy = Math.abs(ya - yb);
      for (const sd of [-2.6, 2.6]) box(0.5, hy + 1.2, L + 0.05, cx + ux * m - uz * sd, (ya + yb) / 2 + 0.25, cz + uz * m + ux * sd, PLASTER, ga); };
    for (let k = 0; k < 900 && r < 330; k++) {
      const y = pathY(r); if (y == null) break;
      const t = Math.min(yPrev, Math.ceil(y / rise) * rise), x = cx + ux * r, z = cz + uz * r, g = H(x, z);
      const hh = Math.max(0.5, t - g + 0.4); box(4.6, hh, 0.62, x + ux * 0.3, t - hh / 2, z + uz * 0.3, PAVE, ga, null, false);
      if (r - seg0 > 2.9) { parapet(seg0, r, segTop, t); seg0 = r; segTop = t; }
      yPrev = t; rEnd = r; r += 0.6;
      if (r > 60 && H(cx + ux * (r + 8), cz + uz * (r + 8)) > g - 0.3) break; // the foot of the hill
    }
    parapet(seg0, rEnd, segTop, yPrev);
    // ---- Herod's tomb on the north-east slope ----
    { const ta = ga + 0.34, tr = 95, tx = cx + Math.cos(ta) * tr, tz = cz + Math.sin(ta) * tr, gy = H(tx, tz) ?? coneY(tr), yb = Math.max(coneY(tr), gy) - 1;
      box(10, 7.5, 10, tx, yb + 3.75, tz, C.lime, -ta);
      box(10.6, 0.5, 10.6, tx, yb + 7.5, tz, PAVE, -ta, null, false);
      for (let i = 0; i < 18; i++) { const a = i / 18 * 6.2832; add(new THREE.CylinderGeometry(0.28, 0.32, 4.6, 10), tx + Math.cos(a) * 3.7, yb + 10.05, tz + Math.sin(a) * 3.7, C.lime); }
      add(new THREE.CylinderGeometry(2.7, 2.7, 4.6, 24), tx, yb + 10.05, tz, C.lime);
      add(new THREE.CylinderGeometry(4.15, 4.15, 0.9, 32), tx, yb + 12.8, tz, PAVE);
      add(new THREE.CylinderGeometry(0.25, 4.1, 5.5, 32), tx, yb + 16, tz, C.lime);
      add(new THREE.SphereGeometry(0.6, 12, 8), tx, yb + 19, tz, C.lime); }

    // ---- Lower Herodium at the foot, to the north ----
    { const px = cx + 420, pz = cz + 30, yP = hiR(px, pz, 40), yp0 = lowR(px, pz, 40); if (yP != null && yp0 != null) {
      box(76, yP - yp0 + 1.5, 52, px, (yP + 0.45 + yp0 - 1.05) / 2, pz, PAVE, 0, null, false);                                // pool deck
      curFloors.push({ t: 'q', x: px, z: pz, hw: 38, hd: 26, c: 1, s: 0, y: yP + 0.45 });
      for (const [u, v, w, d] of [[0, -24, 72, 2], [0, 24, 72, 2], [-36, 0, 2, 50], [36, 0, 2, 50]]) box(w, 4.2, d, px + u, yP - 1.6, pz + v, PLASTER); // pool walls
      box(70, 0.5, 46, px, yP - 3.4, pz, PLASTER, 0, null, false);
      box(69, 0.3, 45, px, yP - 0.85, pz, C.water, 0, null, false);
      towerAt(px, pz, 6.2, yP - 3.5, 4.2, PLASTER);                                            // the island
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; add(new THREE.CylinderGeometry(0.3, 0.34, 4, 10), px + Math.cos(a) * 5.2, yP + 2.7, pz + Math.sin(a) * 5.2, C.lime); }
      add(new THREE.CylinderGeometry(0.3, 6, 3, 28), px, yP + 6.2, pz, C.tile);               // the round pavilion's roof
      for (let k = -9; k <= 9; k++) for (const v of [-31, 31]) column(px + k * 4, pz + v, yP + 0.45, 4.6);
      for (let k = -6; k <= 6; k++) for (const u of [-43, 43]) column(px + u, pz + k * 4, yP + 0.45, 4.6);
      for (const v of [-32.6, 32.6]) box(80, 0.4, 3.6, px, yP + 5.2, pz + v, PLASTER, 0, C.tile, false);
      for (const u of [-44.6, 44.6]) box(3.6, 0.4, 56, px + u, yP + 5.2, pz, PLASTER, 0, C.tile, false);
      // the Large Palace on its terrace, south of the pool
      const qx = px - 120, qz = pz + 10, yQ = hiR(qx, qz, 50), yq0 = lowR(qx, qz, 50); if (yQ != null && yq0 != null) {
        box(60, yQ - yq0 + 2, 134, qx, (yQ + 0.5 + yq0 - 1.5) / 2, qz, PAVE, 0, null, false); curFloors.push({ t: 'q', x: qx, z: qz, hw: 30, hd: 67, c: 1, s: 0, y: yQ + 0.5 });
        for (const [u, v, w, d] of [[0, -64, 55, 1.4], [0, 64, 55, 1.4], [-27, 0, 1.4, 128]]) box(w, 9, d, qx + u, yQ + 5, qz + v, PLASTER, 0, null, true);
        for (let k = -5; k <= 5; k++) { if (k === 0) continue; box(14, 8, 10, qx - 19, yQ + 4.5, qz + k * 11.5, PLASTER, 0, C.earth); }
        box(24, 11, 30, qx + 4, yQ + 6, qz, PLASTER, 0, C.tile);                               // the hall
        for (let k = -7; k <= 7; k++) column(qx + 20, qz + k * 8, yQ + 0.5, 6, 0.45);           // the north portico facing the pool
        box(6, 0.5, 120, qx + 20, yQ + 6.7, qz, PLASTER, 0, C.tile, false);
      } } }
    return grp;
  }

  let siteNoFound = null; // boxes whose base is at or above this height stand on a built floor and need no foundation
  // Roman marching camp of Cestius Gallus (War 2.515-528): a ditch and an earth
  // rampart topped with stakes, four gates, the two main streets, the commander's
  // tent with the standards, and rows of eight-man leather tents (contubernia).
  function buildCamp(grp, add, H, cx, cz) {
    const L = 300, W = 220, soil = (m) => { m.userData.soil = true; return m; };
    const cloth = (geo, x, y, z, c, rot = 0) => { add(geo, x, y, z, c, rot); grp.children[grp.children.length - 1].userData.cloth = true; };
    const bank = new THREE.Shape(); bank.moveTo(-2.2, 0); bank.lineTo(2.2, 0); bank.lineTo(0.8, 1.9); bank.lineTo(-0.8, 1.9); bank.closePath();
    const side = (x0, z0, x1, z1) => { // rampart, ditch and palisade along one side, with a gate gap in the middle
      const len = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / len, uz = (z1 - z0) / len, rot = Math.atan2(-uz, ux);
      for (let s0 = 0; s0 < len; s0 += 8) {
        const mid = s0 + 4; if (Math.abs(mid - len / 2) < 8) continue;
        const x = x0 + ux * mid, z = z0 + uz * mid, g = H(x, z); if (g == null) continue;
        const geo = new THREE.ExtrudeGeometry(bank, { depth: 8.4, bevelEnabled: false }); geo.translate(0, 0, -4.2); geo.rotateY(Math.PI / 2);
        add(geo, x, g - 0.3, z, [0.4, 0.31, 0.22], rot); soil(grp.children[grp.children.length - 1]);
        curCols.push({ t: 'b', x, z, hw: 4.2, hd: 2.2, c: Math.cos(rot), s: Math.sin(rot) });
        const ox = uz * 5, oz = -ux * 5, gd = H(x + ox, z + oz); // ditch: a dark trench just outside
        if (gd != null) { const d = new THREE.BoxGeometry(8.2, 0.2, 2.6); d.rotateY(rot); add(d, x + ox, gd - 0.02, z + oz, [0.3, 0.25, 0.2]); soil(grp.children[grp.children.length - 1]); }
        for (let k = -3.6; k <= 3.6; k += 0.6) add(new THREE.CylinderGeometry(0.06, 0.07, 1.5, 5), x + ux * k, g + 2.25, z + uz * k, [0.42, 0.31, 0.2]);
      }
      const gx = x0 + ux * len / 2, gz = z0 + uz * len / 2, ox = uz * 14, oz = -ux * 14, gt = H(gx + ox, gz + oz); // titulum: short bank before the gate
      if (gt != null) { const geo = new THREE.ExtrudeGeometry(bank, { depth: 14, bevelEnabled: false }); geo.translate(0, 0, -7); geo.rotateY(Math.PI / 2); add(geo, gx + ox, gt - 0.3, gz + oz, [0.4, 0.31, 0.22], rot); soil(grp.children[grp.children.length - 1]); }
    };
    const a = [cx - L / 2, cz - W / 2], b = [cx + L / 2, cz - W / 2], c2 = [cx + L / 2, cz + W / 2], d = [cx - L / 2, cz + W / 2];
    side(...a, ...b); side(...b, ...c2); side(...c2, ...d); side(...d, ...a);
    // Leather ridge tent: 3 x 3 m, low side walls, ridge at 2 m.
    const tent = new THREE.Shape(); tent.moveTo(-1.5, 0); tent.lineTo(1.5, 0); tent.lineTo(1.5, 0.6); tent.lineTo(0, 2.0); tent.lineTo(-1.5, 0.6); tent.closePath();
    const tentGeo = () => { const g = new THREE.ExtrudeGeometry(tent, { depth: 3, bevelEnabled: false }); g.translate(0, 0, -1.5); return g; };
    const roadX = cx + 40, roads = (x, z) => Math.abs(x - roadX) < 9 || Math.abs(z - cz) < 7 || (Math.abs(x - roadX) < 28 && Math.abs(z - cz) < 26);
    let n = 0;
    for (let x = cx - L / 2 + 22; x < cx + L / 2 - 20; x += 5.2) for (let z = cz - W / 2 + 22; z < cz + W / 2 - 20; z += 10) {
      if (roads(x, z) || Math.floor((x - cx) / 34) % 4 === 3) continue; // gaps between the cohort blocks
      const g = H(x, z), g2 = H(x + 1.5, z + 1.5); if (g == null || g2 == null || Math.abs(g - g2) > 0.8) continue;
      const tc = 0.2 + ((n * 37) % 7) * 0.012; cloth(tentGeo(), x, g - 0.05, z, [tc + 0.07, tc, tc - 0.08], Math.PI / 2);
      curCols.push({ t: 'b', x, z, hw: 1.5, hd: 1.5, c: 1, s: 0 }); n++;
      if (n % 5 === 0) { const sx = x + 2.1, sz = z + 3.3, gs = H(sx, sz); if (gs != null) { // shields and spears stacked at the tent door
        add(new THREE.CylinderGeometry(0.02, 0.02, 2.1, 5), sx, gs + 1.0, sz, [0.45, 0.33, 0.22]);
        const sh = new THREE.CylinderGeometry(0.5, 0.5, 0.04, 16); sh.rotateX(Math.PI / 2 - 0.25); sh.scale(0.6, 1.1, 1); add(sh, sx + 0.4, gs + 0.55, sz, [0.55, 0.28, 0.17]); } }
    }
    const pg = H(roadX, cz); // praetorium: the commander's large tent, the altar and the standards before it
    if (pg != null) {
      const big = new THREE.Shape(); big.moveTo(-6, 0); big.lineTo(6, 0); big.lineTo(6, 2.2); big.lineTo(0, 5); big.lineTo(-6, 2.2); big.closePath();
      const g = new THREE.ExtrudeGeometry(big, { depth: 16, bevelEnabled: false }); g.translate(0, 0, -8); cloth(g, roadX + 14, pg - 0.05, cz, [0.42, 0.33, 0.22], 0);
      curCols.push({ t: 'b', x: roadX + 14, z: cz, hw: 8, hd: 6, c: 1, s: 0 });
      add(stoneBox(1.2, 1.1, 1.2), roadX + 2, pg + 0.5, cz, [0.72, 0.68, 0.6]);
      for (const v of [-4, -2, 2, 4]) { add(new THREE.CylinderGeometry(0.04, 0.04, 3.6, 6), roadX + 4, pg + 1.8, cz + v, [0.45, 0.33, 0.22]);
        add(stoneBox(0.5, 0.65, 0.04), roadX + 4, pg + 3.1, cz + v, [0.62, 0.15, 0.1]); add(new THREE.SphereGeometry(0.12, 8, 6), roadX + 4, pg + 3.7, cz + v, [0.75, 0.6, 0.3]); }
    }
    for (let i = 0; i < 14; i++) { const x = cx + Math.sin(i * 7.3) * L * 0.4, z = cz + Math.cos(i * 4.1) * W * 0.4, g = H(x, z); if (g == null || roads(x, z)) continue; // cooking fires
      for (let k = 0; k < 7; k++) add(new THREE.SphereGeometry(0.18, 6, 4), x + Math.cos(k * 0.9) * 0.6, g + 0.05, z + Math.sin(k * 0.9) * 0.6, [0.55, 0.52, 0.47]); }
    return grp;
  }
  function buildSite(site) {
    siteNoFound = site.in_city ? -1e9 : null; // inside the city the ground is the city's own: no foundations from the land model
    const [cx, cz] = toGameLL(site.lat, site.lon), grp = new THREE.Group();
    curCols = []; curFloors = []; grp.userData.cols = curCols; grp.userData.floors = curFloors; grp.userData.x = cx; grp.userData.z = cz;
    const H = site.in_city ? (x, z) => (typeof window.height === 'function' ? window.height(x, z) : null) : (x, z) => regions.heightAt(x, z);
    const add = (geo, x, y, z, c, rot = 0, roof = null) => { const m = new THREE.Mesh(geo); m.position.set(x, y, z); m.rotation.y = rot; m.userData.c = c; m.userData.roof = roof; grp.add(m);
      const bx = geo.userData.box; if (bx && bx[1] > 1.2) curCols.push({ t: 'b', x, z, hw: bx[0] / 2, hd: bx[2] / 2, c: Math.cos(rot), s: Math.sin(rot) });
      if (bx) { // solid masonry never floats: carry it down to the lowest ground under its footprint
        const cs = Math.cos(rot), sn = Math.sin(rot); let g = 1e9;
        for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) { const lx = u * bx[0] / 2, lz = v * bx[2] / 2, gy = regions.heightAt(x + lx * cs + lz * sn, z - lx * sn + lz * cs); if (gy != null) g = Math.min(g, gy); }
        const bottom = y - bx[1] / 2;
        if (g < 1e8 && bottom > g - 0.1 && !(siteNoFound != null && bottom >= siteNoFound)) { const hh = bottom - g + 0.6, f = stoneBox(Math.max(0.04, bx[0] - 0.06), hh, Math.max(0.04, bx[2] - 0.06)); f.userData.box = null; /* a little narrower: in the very plane of the wall under it (a parapet on a house) the two flicker */ const fm = new THREE.Mesh(f); fm.position.set(x, bottom - hh / 2 + 0.02, z); fm.rotation.y = rot; fm.userData.c = c; grp.add(fm); }
      }
      return m; };
    const ring = (r0, r1, a0, a1, y0, h, c, solid = true) => { // closed ring wall segment (angles: 0 = north, +pi/2 = east)
      const sh = new THREE.Shape(), n = Math.max(8, Math.ceil((a1 - a0) * r1 / 2.5));
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; const px = Math.cos(a) * r1, pz = Math.sin(a) * r1; i ? sh.lineTo(px, -pz) : sh.moveTo(px, -pz); }
      for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; sh.lineTo(Math.cos(a) * r0, -Math.sin(a) * r0); }
      const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 1 }); g.rotateX(-Math.PI / 2);
      add(g, cx, y0, cz, c); if (solid) curCols.push({ t: 'a', x: cx, z: cz, r0, r1, a0, a1 });
    };
    const tower = (x, z, r, y0, h, c) => { add(new THREE.CylinderGeometry(r, r * 1.04, h, Math.max(16, Math.round(r * 5))), x, y0 + h / 2, z, c); curCols.push({ t: 'c', x, z, r }); };
    const low = (x, z, r) => { let lo = 1e9; for (let a = 0; a < 8; a++) { const y = H(x + Math.cos(a * 0.785) * r, z + Math.sin(a * 0.785) * r); if (y == null) return null; lo = Math.min(lo, y); } return lo; };
    const peak = (r) => { let top = -1e9; for (let i = 0; i < 24; i++) { const a = i * 0.26, rr = r * (i % 3) / 2; const y = H(cx + Math.cos(a) * rr, cz + Math.sin(a) * rr); if (y != null && y > top) top = y; } return top; };
    const wallRect = (x, z, w, d, h, c, base) => { // four walls on a rectangle, sunk to the lowest ground
      for (const [u, v, ww, dd] of [[0, -d / 2, w, 2], [0, d / 2, w, 2], [-w / 2, 0, 2, d], [w / 2, 0, 2, d]]) add(stoneBox(ww, h, dd), x + u, base + h / 2, z + v, c);
    };
    const t = site.type, who = site.people;
    if (window.__siteBuild?.[site.id]) return window.__siteBuild[site.id]({ THREE, site, grp, add, ring, tower, H, cx, cz, C, stoneBox, rnd, floors: curFloors, cols: curCols }); // a site in its own file
    if (site.id === 'herodium') return buildHerodium(grp, add, ring, tower, H);
    if (site.id === 'masada') return buildMasada(grp, add, H, cx, cz);
    if (site.id === 'jericho_pal') return buildJericho(grp, add, H, cx, cz);
    if (site.id === 'qumran') return buildQumran(grp, add, H, cx, cz);
    if (site.id === 'jericho_hippo') return buildHippodrome(grp, add, ring, H, cx, cz);
    if (t === 'garden') return buildBalsam(grp, add, H, cx, cz);
    if (t === 'cityplace') return CITY[site.id](grp, add, (x, z) => window.height ? window.height(x, z) : H(x, z), cx, cz);
    if (t === 'aqueduct') { // a channel of rubble masonry, plastered inside, covered with flat slabs; under ridges a tunnel with shafts
      const P = site.path.map(([la, lo, tn]) => [...toGameLL(la, lo), tn]);
      for (let j = 0; j + 1 < P.length; j++) { const [x0, z0, tn] = P[j], [x1, z1] = P[j + 1], L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(L / 4)), rot = Math.atan2(-(z1 - z0), x1 - x0);
        for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f, y = H(x, z); if (y == null) continue;
          if (tn) { if (k === (n >> 1)) add(stoneBox(1.7, 1.1, 1.7), x, y + 0.35, z, C.field, rot); continue; }
          const sl = L / n; add(stoneBox(sl + 0.3, 1.0, 1.3), x, y + 0.05, z, [0.52, 0.47, 0.39], rot);
          const c = stoneBox(sl + 0.1, 0.14, 1.0); c.userData.box = null; add(c, x, y + 0.6, z, [0.6, 0.56, 0.48], rot); } }
      return grp;
    }
    if (t === 'fortress') return buildHillFort(grp, add, H, cx, cz, site.id);
    if (t === 'palace') { // Hasmonean/Herodian winter palace: four wings round a peristyle court with a pool
      const y0 = low(cx, cz, 45); if (y0 == null) return null;
      for (const [u, v, w, d] of [[0, -24, 80, 12], [0, 24, 80, 12], [-34, 0, 12, 36], [34, 0, 12, 36]]) add(stoneBox(w, 9, d), cx + u, y0 + 4, cz + v, C.ashlar, 0, C.earth);
      for (let i = -3; i <= 3; i++) for (const v of [-15, 15]) add(new THREE.CylinderGeometry(0.45, 0.5, 6, 8), cx + i * 8, y0 + 3, cz + v, C.lime);
      add(stoneBox(30, 0.4, 14), cx, y0 + 0.1, cz, C.water);
      return grp;
    }
    if (t === 'camp') return buildCamp(grp, add, H, cx, cz);
    if (t === 'monument') {
      const y0 = low(cx, cz, 30); if (y0 == null) return null;
      if (TOMBS[site.id]) return TOMBS[site.id](grp, add, H, cx, cz, y0);
      if (site.id === 'augusteum') { // Herod's temple of Augustus on a podium
        add(stoneBox(24, 4, 34), cx, y0 + 2, cz, C.lime);
        add(stoneBox(14, 12, 22), cx, y0 + 10, cz, C.lime, 0, C.tile);
        for (let i = 0; i < 6; i++) add(new THREE.CylinderGeometry(0.7, 0.8, 12, 10), cx - 9, y0 + 10, cz - 7.5 + i * 3, C.lime);
        const roof = new THREE.CylinderGeometry(13.5, 13.5, 24, 3); roof.rotateX(Math.PI / 2); roof.rotateZ(Math.PI / 2); roof.scale(0.42, 1, 1); add(roof, cx, y0 + 18.5, cz, C.tile);
      } else if (site.id === 'machpelah' || site.id === 'mamre') { // Herodian enclosure of drafted ashlars
        const big = site.id === 'machpelah', W = big ? 59 : 65, D = big ? 34 : 50, Hh = big ? 12 : 4; wallRect(cx, cz, W, D, Hh, C.ashlar, y0 - 0.5);
        if (big) { // the upper course with flat pilasters, 16 on each long side and 8 on each short side, as on the standing walls
          for (let k = 0; k < 16; k++) for (const sd of [-1, 1]) add(stoneBox(1.1, 4.4, 0.35), cx - W / 2 + 2 + k * (W - 4) / 15, y0 + 9.3, cz + sd * (D / 2 + 1.15), C.ashlar);
          for (let k = 0; k < 8; k++) for (const sd of [-1, 1]) add(stoneBox(0.35, 4.4, 1.1), cx + sd * (W / 2 + 1.15), y0 + 9.3, cz - D / 2 + 2 + k * (D - 4) / 7, C.ashlar);
          for (const sd of [-1, 1]) { add(stoneBox(W + 2.8, 0.5, 0.6), cx, y0 + 11.8, cz + sd * (D / 2 + 1.1), C.ashlar); add(stoneBox(0.6, 0.5, D + 2.8), cx + sd * (W / 2 + 1.1), y0 + 11.8, cz, C.ashlar); } }
      } else { // Jacob's well below Mount Gerizim: a deep shaft with a stone curb and its cover stone, troughs, a paved apron
        const g = H(cx, cz) ?? y0, pv = stoneBox(9, 1.2, 9); pv.userData.box = null; add(pv, cx, g - 0.55, cz, [0.7, 0.65, 0.56]);
        add(new THREE.CylinderGeometry(1.25, 1.3, 0.75, 22, 1, true), cx, g + 0.37, cz, C.field); curCols.push({ t: 'c', x: cx, z: cz, r: 1.25 });
        { const rim = new THREE.RingGeometry(0.75, 1.25, 22); rim.rotateX(-Math.PI / 2); add(rim, cx, g + 0.75, cz, C.field).userData.box = null; }
        add(new THREE.CylinderGeometry(0.75, 0.75, 0.02, 18), cx, g + 0.1, cz, [0.08, 0.07, 0.06]);
        { const cv = new THREE.CylinderGeometry(0.85, 0.85, 0.18, 18); add(cv, cx + 1.6, g + 0.09, cz + 0.6, C.field); }
        for (const [u, v, r] of [[3, 0, 0], [0, 3.2, Math.PI / 2]]) { add(stoneBox(2.6, 0.55, 0.7), cx + u, g + 0.27, cz + v, C.field, r); add(stoneBox(2.3, 0.02, 0.45), cx + u, g + 0.52, cz + v, C.water, r).userData.box = null; }
        grp.userData.plants = []; for (let k = 0; k < 9; k++) { const a = k * 2.3, r = 14 + (k % 3) * 7, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, gy = H(x, z); if (gy != null) grp.userData.plants.push([k % 4 ? 0 : 1, k % 3, x, gy, z, 0.9, a]); }
        grp.userData.kit = { court: [cx + 4, cz + 4] }; }
      return grp;
    }
    if (t === 'water') { // Solomon's Pools: three stepped reservoirs
      for (let i = 0; i < 3; i++) { const x = cx - 10 + i * 6, z = cz - 120 + i * 120, g = low(x, z, 40); if (g == null) continue;
        wallRect(x, z, 70, 120, 3, C.ashlar, g - 1); add(stoneBox(66, 0.3, 116), x, g + 0.8, z, C.water); }
      return grp;
    }
    if (t === 'ruin') { // ruins standing in 66: low broken walls, fallen blocks
      const g0 = H(cx, cz); if (g0 == null) return null;
      const RU = [0.7, 0.66, 0.58];
      const seg = (x0, z0, x1, z1, k) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 4)), r = Math.atan2(-(z1 - z0), x1 - x0);
        for (let i = 0; i < n; i++) { if (rnd(k * 31 + i, 9) < 0.28) continue; const t0 = (i + 0.5) / n, x = x0 + (x1 - x0) * t0, z = z0 + (z1 - z0) * t0, gy = H(x, z); if (gy == null) continue;
          const h = 0.5 + rnd(k + i, 7) * 2.2; add(stoneBox(L / n + 0.1, h + 0.6, 2), x, gy - 0.6 + (h + 0.6) / 2, z, RU, r); } };
      const rect = (x, z, w, d, k) => { seg(x - w / 2, z - d / 2, x + w / 2, z - d / 2, k); seg(x + w / 2, z - d / 2, x + w / 2, z + d / 2, k + 1); seg(x + w / 2, z + d / 2, x - w / 2, z + d / 2, k + 2); seg(x - w / 2, z + d / 2, x - w / 2, z - d / 2, k + 3); };
      if (site.id === 'gerizim') { // the Samaritan sacred precinct (Magen), destroyed by John Hyrcanus about 111 BCE: walls, gate stubs, the altar base
        rect(cx, cz, 96, 136, 1);
        for (const sd of [-1, 1]) { const gy = H(cx + 48, cz + sd * 8) ?? g0; add(stoneBox(9, 3.5, 7), cx + 50, gy + 1.2, cz + sd * 8, RU); }
        add(stoneBox(20, 1.6, 20), cx, g0 + 0.3, cz, RU);
        for (let k = 0; k < 18; k++) { const a = k * 2.1, r = 6 + (k % 5) * 3, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, gy = H(x, z); if (gy != null) add(stoneBox(1.1, 0.6, 0.7), x, gy + 0.2, z, RU, a); }
      } else { // a tell: a broken town wall round the top, house foundations, fallen stones
        for (let i = 0; i < 18; i++) { const a0 = i / 18 * Math.PI * 2, a1 = (i + 1) / 18 * Math.PI * 2; seg(cx + Math.cos(a0) * 38, cz + Math.sin(a0) * 38, cx + Math.cos(a1) * 38, cz + Math.sin(a1) * 38, i * 7); }
        for (let i = 0; i < 8; i++) { const a = i * 2.4, r = 8 + (i % 4) * 6; const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; for (const [u, v, w, d] of [[0, -3, 7, 0.6], [0, 3, 7, 0.6], [-3.5, 0, 0.6, 6], [3.5, 0, 0.6, 6]]) { const gy = H(x + u, z + v); if (gy != null && rnd(i * 5 + u, 3) > 0.25) add(stoneBox(w, 0.9, d), x + u, gy - 0.1, z + v, RU); } }
      }
      return grp;
    }
    if (!site.houses) return null;
    // Villages and towns. Greek cities: limestone, red tile gables and a colonnaded street.
    const greek = who === 'greek', wallC = greek ? C.lime : who === 'idumean' ? C.idum : C.field;
    const n = Math.min(site.houses, 320), R = 14 * Math.sqrt(n) + 30;
    return buildVillage(site, grp, add, H, cx, cz, n, wallC, greek);
    for (let i = 0; i < n; i++) {
      const ang = rnd(i, 1) * Math.PI * 2, rr = R * Math.sqrt(rnd(i, 2));
      const x = cx + Math.cos(ang) * rr, z = cz + Math.sin(ang) * rr;
      const w = 6 + rnd(i, 3) * 5, d = 6 + rnd(i, 4) * 5, rot = (rnd(i, 5) - 0.5) * 0.5;
      const ys = [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].map(([u, v]) => H(x + u, z + v));
      if (ys.some((y) => y == null)) continue;
      const lo = Math.min(...ys), hi = Math.max(...ys); if (hi - lo > 4) continue; // too steep for a house
      const tall = (rnd(i, 6) < 0.2 ? 5.6 : 3.2) + (hi - lo);
      add(stoneBox(w, tall, d), x, lo - 0.3 + tall / 2, z, wallC, rot, greek ? null : C.earth);
      if (greek) { const g = new THREE.CylinderGeometry(1, 1, d, 3); g.rotateX(Math.PI / 2); g.rotateZ(Math.PI / 2); g.scale(w * 0.55, 0.9, 1); add(g, x, lo - 0.3 + tall + 0.4, z, C.tile, rot); }
      if (rnd(i, 7) < 0.6) { // a walled courtyard in front of the house
        const cd = 5 + rnd(i, 8) * 4, wall = 1.7 + (hi - lo);
        for (const [u, v, ww, dd] of [[0, d / 2 + cd, w, 0.6], [-w / 2, d / 2 + cd / 2, 0.6, cd], [w / 2, d / 2 + cd / 2, 0.6, cd]]) {
          const px = x + Math.cos(rot) * u + Math.sin(rot) * v, pz = z - Math.sin(rot) * u + Math.cos(rot) * v;
          add(stoneBox(ww, wall, dd), px, lo - 0.3 + wall / 2, pz, wallC, rot);
        }
      }
    }
    if (greek) for (let i = -12; i <= 12; i++) for (const v of [-4, 4]) { const x = cx + v, z = cz + i * 6, g = H(x, z); if (g != null) add(new THREE.CylinderGeometry(0.35, 0.4, 5, 8), x, g + 2.5, z, C.lime); }
    return grp;
  }
  // Parts shared by the sites that have a file of their own (yodfat.js, magdala.js).
  // Level places for houses: pads.add(n, e, turn, u0, u1, v0, v1, height); at() gives the height at a place, near() the distance to the nearest doorstep.
  window.__sitePads = () => { const M = new Map(), of = (n, e) => M.get(Math.floor(n / 16) + ',' + Math.floor(e / 16)) || []; return {
    add(n, e, r, u0, u1, v0, v1, y) { const q = { n, e, c: Math.cos(r), s: Math.sin(r), u0, u1, v0, v1, y }, R = Math.hypot(Math.max(-u0, u1), Math.max(-v0, v1)) + 3; for (let i = Math.floor((n - R) / 16); i <= (n + R) / 16; i++) for (let j = Math.floor((e - R) / 16); j <= (e + R) / 16; j++) { const k = i + ',' + j; M.has(k) || M.set(k, []); M.get(k).push(q); } },
    at(n, e) { for (const q of of(n, e)) { const a = n - q.n, b = e - q.e, u = a * q.c - b * q.s, v = a * q.s + b * q.c; if (u > q.u0 && u < q.u1 && v > q.v0 && v < q.v1) return q.y; } return null; },
    near(n, e) { let m = 40; for (const q of of(n, e)) { const a = n - q.n, b = e - q.e, u = a * q.c - b * q.s, v = a * q.s + b * q.c; m = Math.min(m, Math.hypot(Math.max(0, q.u0 - 1 - u, u - q.u1 - 1), Math.max(0, q.v0 - v, v - q.v1 - 1.6)) - 2); } return m; } }; };
  window.__siteKit = ({ THREE, grp, add, H, cx, cz, C, stoneBox, rnd, floors, cols }) => {
    const DARK = [0.14, 0.11, 0.08], WOOD = [0.36, 0.27, 0.19], CLAY = [0.6, 0.42, 0.3], PLAST = [0.86, 0.82, 0.73], kit = { comps: [], doors: [], wells: [] }, plants = grp.userData.plants = []; grp.userData.kit = kit; grp.userData.stone = 100;
    const put0 = add, plain = new Set([DARK, WOOD, CLAY, PLAST]); add = (g, x, y, z, c, r = 0, roof = null) => { const m = put0(g, x, y, z, c, r, roof); if (plain.has(c)) m.userData.paint = true; return m; }; // wood, pots and paint take the plain material
    const at = (n, e) => [cx + n, cz + e], sb = (w, h, d) => { const g = stoneBox(w, h, d); g.userData.box = null; return g; }; // sb: to look at only, no collider and no foundation
    const quad = (x, z, r, hw, hd, y) => floors.push({ t: 'q', x, z, hw, hd, c: Math.cos(r), s: Math.sin(r), y });
    const solid = (x, z, r, hw, hd) => cols.push({ t: 'b', x, z, hw, hd, c: Math.cos(r), s: Math.sin(r) });
    const frame = (n, e, r) => { const c = Math.cos(r), s = Math.sin(r); return (u, v) => [cx + n + u * c + v * s, cz + e - u * s + v * c]; };
    // a length of masonry with a sloping top, v metres to the right of the line a-b
    const run = (a, b, v, th, ta, tb, bot, c, extra = 0.1) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), r = Math.atan2(-dz, dx), g = sb(L + extra, 1, th), P = g.attributes.position;
      for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) < 0 ? bot : ta + (tb - ta) * (P.getX(i) / (L + extra) + 0.5)); g.computeVertexNormals();
      const x = (a[0] + b[0]) / 2 + Math.sin(r) * v, z = (a[1] + b[1]) / 2 + Math.cos(r) * v; add(g, x, 0, z, c, r); return { x, z, r, L }; };
    const door = (F, u, v, y, r) => { const [x, z] = F(u, v - 0.03); add(sb(1.05, 1.9, 0.1), x, y + 0.95, z, DARK, r); const [lx, lz] = F(u, v - 0.06); add(sb(1.6, 0.2, 0.2), lx, y + 2, lz, WOOD, r); return [x, z]; };
    const parapet = (F, u, v, w, d, y, r, c) => { for (const [a, b, p, q] of [[0, d / 2 - 0.14, w, 0.28], [0, -d / 2 + 0.14, w, 0.28], [-w / 2 + 0.14, 0, 0.28, d], [w / 2 - 0.14, 0, 0.28, d]]) { const [x, z] = F(u + a, v + b); add(sb(p, 0.42, q), x, y + 0.2, z, c, r); } };
    const block = (F, r, u, v, w, h, d, y, c) => { const [x, z] = F(u, v); add(stoneBox(w, h + 0.6, d), x, y + h / 2 - 0.3, z, c, r, C.earth); parapet(F, u, v, w, d, y + h, r, c); };
    // a house of one block: door to the lane, small high windows, beam ends, jars
    const house = (n, e, r, w, d, y, i, c) => { const F = frame(n, e, r), two = rnd(i, 24) < 0.12, h = two ? 5.3 : 3 + 0.3 * rnd(i, 25); block(F, r, 0, 0, w, h, d, y, c); const u = (rnd(i, 26) - 0.5) * (w - 3), [dx, dz] = door(F, u, -d / 2, y, r); kit.doors.push({ x: dx, y, z: dz, nx: -Math.sin(r), nz: -Math.cos(r) });
      for (const s of [-1, 1]) if (rnd(i, 27 + s) < 0.6 && Math.abs(s * w * 0.33 - u) > 1) { const [x, z] = F(s * w * 0.33, -d / 2 - 0.02); add(sb(0.4, 0.5, 0.08), x, y + (two ? 4 : 2.1), z, DARK, r); }
      for (let k = -w / 2 + 0.7; k < w / 2 - 0.4; k += 1.2) { const [x, z] = F(k, -d / 2 - 0.12), g = new THREE.CylinderGeometry(0.07, 0.07, 0.34, 5); g.rotateX(Math.PI / 2); add(g, x, y + h - 0.28, z, WOOD, r); }
      if (rnd(i, 30) < 0.35) for (let k = 0; k < 3; k++) { const [x, z] = F(-w / 2 + 0.6 + k * 0.45, -d / 2 - 0.4); add(new THREE.CylinderGeometry(0.17, 0.1, 0.62, 8), x, y + 0.31, z, CLAY); } };
    // a house round a walled yard; country.js furnishes the yard and rooms.js opens the door at its back
    const yardHouse = (n, e, r, y, i, c) => { const F = frame(n, e, r); block(F, r, 0, 6.4, 11, 3.2, 4.6, y, c); block(F, r, -7.3, 0.6, 4.4, 2.9, 7.2, y, c);
      for (const [u, v, p, s] of [[-5.6, -3.4, 3.6, 0.5], [4.2, -3.4, 5.4, 0.5], [6.8, 0.6, 0.5, 7.5]]) { const [x, z] = F(u, v); add(stoneBox(p, 1.9, s), x, y + 0.9, z, c, r); }
      const [x, z] = F(0.8, 0.8); add(sb(11.6, 0.5, 7.8), x, y, z, [0.72, 0.62, 0.48], r, [0.5, 0.42, 0.31]); quad(x, z, r, 5.8, 3.9, y + 0.25); door(F, 0, 4.1, y + 0.25, r); door(F, -4.95, 1.2, y + 0.25, r + 0.0001);
      kit.comps.push({ x: cx + n, z: cz + e, r, y, i: kit.comps.length, gate: F(-1.4, -4.6) }); if (rnd(i, 23) < 0.6) { const [tx, tz] = F(4.6, -1.6); plants.push([7, i % 3, tx, y + 0.2, tz, 0.55, i]); } };
    // a ritual bath in a walled court: over the rim by steps, and down into the water
    const bath = (n, e, y, c, lining) => { const F = frame(n, e, 0), box = (u, v, p, h, s, yy, col) => { const [x, z] = F(u, v); return add(sb(p, h, s), x, yy, z, col); };
      for (const [u, v, p, s] of [[0, -4, 9, 0.5], [0, 4, 9, 0.5], [4.4, 0, 0.5, 8], [-4.4, -2.6, 0.5, 2.8], [-4.4, 2.6, 0.5, 2.8]]) { const [x, z] = F(u, v); add(stoneBox(p, 2.6, s), x, y + 1.1, z, c); }
      for (const s of [-1, 1]) { box(0.6, s * 1.75, 5.4, 1.3, 0.4, y + 0.6, lining); solid(...F(0.6, s * 1.75), 0, 2.7, 0.2); } box(3.2, 0, 0.4, 1.3, 3.1, y + 0.6, lining);
      for (let j = 0; j < 4; j++) box(-2.7 + j * 0.42, 0, 0.44, 0.3 * (j + 1), 3.1, y + 0.15 * (j + 1), lining); for (let j = 0; j < 3; j++) box(-0.9 + j * 0.45, 0, 0.46, 1.1 - j * 0.3, 3.1, y + 0.55 - j * 0.15, lining);
      add(sb(2.7, 0.06, 3.1), ...((q) => [q[0], y + 0.62, q[1]])(F(1.7, 0)), C.water); floors.push({ t: 'r', x0: cx + n - 2.9, z0: cz + e, y0: y, x1: cx + n - 1.1, z1: cz + e, y1: y + 1.2, w: 3 }, { t: 'r', x0: cx + n - 1.1, z0: cz + e, y0: y + 1.2, x1: cx + n + 0.5, z1: cz + e, y1: y + 0.1, w: 3 }); return F(-5.6, 0); };
    const well = (n, e) => { const [x, z] = at(n, e), y = H(x, z); if (y == null) return; kit.wells.push([x + 1.6, z]); cols.push({ t: 'c', x, z, r: 0.75 }); add(new THREE.CylinderGeometry(0.7, 0.78, 0.7, 14), x, y + 0.3, z, C.ashlar); add(new THREE.CylinderGeometry(0.42, 0.42, 0.03, 12), x, y + 0.66, z, DARK); add(new THREE.CylinderGeometry(0.6, 0.6, 0.14, 12), x + 1, y + 0.08, z + 0.9, [0.74, 0.7, 0.62]); };
    // painted plaster: panels of red and yellow in black and white frames over a low band. put(t, width, height, middle, out, colour) sets one piece along a wall
    const painted = (len, put) => { put = ((f) => (...a) => { const m = f(...a); m.userData.paint = true; return m; })(put); const RED = [0.5, 0.1, 0.07], OCH = [0.74, 0.5, 0.13], BLK = [0.07, 0.06, 0.06], WHT = [0.9, 0.87, 0.8], k = Math.round(len / 1.4), s = len / k; // each layer stands a little proud of the last, so that no two share a plane
      for (let j = 0; j < k; j++) { const t = -len / 2 + s * (j + 0.5); put(t, s, 2.9, 1.5, 0.02, PLAST); put(t, s - 0.12, 1.7, 1.75, 0.035, BLK); put(t, s - 0.2, 1.62, 1.75, 0.045, WHT); put(t, s - 0.28, 1.54, 1.75, 0.055, j % 2 ? OCH : RED); put(t, s, 0.62, 0.4, 0.035, j % 2 ? RED : OCH); } };
    return { add, paint: (m) => { m.userData.paint = true; return m; }, kit, plants, at, sb, quad, solid, frame, run, door, parapet, block, house, yardHouse, bath, well, painted, DARK, WOOD, CLAY, PLAST }; };
  // A fishing boat after the hull found at Ginosar: 8.2 m long, 2.3 m wide, 1.2 m deep. Parts lie round its middle at the water line: [geometry, x, y, z, colour, cloth]
  window.__boatParts = (THREE, sail = false) => { const O = [], WD = [0.34, 0.24, 0.16], IN = [0.44, 0.33, 0.22], L = 8.2, half = (t) => 1.15 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.7)), 0.62), rim = (t) => 0.55 + 0.42 * t * t * t * t, keel = (t) => -0.5 + 0.62 * Math.pow(Math.abs(t), 3.4);
    const shell = (inset, flip) => { const P = [], I = [], A = 26, B = 12; for (let i = 0; i <= A; i++) { const t = -1 + 2 * i / A, w = Math.max(0.03, half(t) - inset), lo = keel(t) + inset, hi = rim(t); for (let j = 0; j <= B; j++) { const a = -1 + 2 * j / B, s = Math.sign(a) * Math.pow(Math.abs(a), 0.55); P.push(t * (L / 2 - inset), lo + (hi - lo) * Math.pow(Math.abs(a), 1.9), s * w); } }
      for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const a = i * (B + 1) + j, b = a + B + 1; flip ? I.push(a, a + 1, b, b, a + 1, b + 1) : I.push(a, b, a + 1, b, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
    O.push([shell(0, true), 0, 0, 0, WD], [shell(0.07, false), 0, 0, 0, IN]); const box = (w, h, d, x, y, z, c = WD, ry = 0, rz = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rz) g.rotateZ(rz); if (ry) g.rotateY(ry); O.push([g, x, y, z, c]); };
    for (let i = 0; i < 24; i++) { const t = -1 + (i + 0.5) / 12, u = -1 + i / 12, v = u + 1 / 12; for (const s of [-1, 1]) { const x0 = u * L / 2, x1 = v * L / 2, z0 = s * (half(u) - 0.03), z1 = s * (half(v) - 0.03); box(Math.hypot(x1 - x0, z1 - z0) + 0.03, 0.09, 0.13, (x0 + x1) / 2, rim(t) + 0.02, (z0 + z1) / 2, WD, -Math.atan2(z1 - z0, x1 - x0)); } }
    for (const x of [-2.2, -0.9, 1.1, 2.3]) box(0.28, 0.06, 2 * half(x / (L / 2)) - 0.1, x, 0.3, 0, IN); box(1.5, 0.06, 1.5, -3, 0.42, 0, IN); box(5.6, 0.05, 0.9, 0, -0.32, 0, IN);
    const pole = (r, h, x, y, z, rx = 0, rz = 0, c = WD) => { const g = new THREE.CylinderGeometry(r * 0.8, r, h, 7); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); O.push([g, x, y, z, c]); };
    pole(0.07, 5.2, 0.35, 2.3, 0); pole(0.045, 4.6, 0.35, 4.3, 0, Math.PI / 2); for (const s of [-1, 1]) { pole(0.03, 3.4, -3.4, 0.35, s * 0.95, s * 0.35, -0.75); box(0.7, 0.3, 0.03, -4.35, -0.65, s * 1.32, WD, 0, 0.8); for (const x of [-0.4, 1.7]) pole(0.026, 3.6, x, 0.68, s * 0.55, 0, Math.PI / 2 - 0.03, IN); }
    if (sail) { const g = new THREE.PlaneGeometry(4.3, 3.2, 10, 8), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, 0.55 * Math.cos(P.getX(i) * 0.7) * Math.cos(P.getY(i) * 0.9)); g.rotateY(Math.PI / 2); g.computeVertexNormals(); O.push([g, 0.42, 2.65, 0, [0.78, 0.7, 0.55], true]); } else { const g = new THREE.CylinderGeometry(0.13, 0.13, 4.2, 9); g.rotateX(Math.PI / 2); O.push([g, 0.42, 4.2, 0, [0.76, 0.68, 0.54]]); }
    return O; };
  // Masada, summer 66 CE. The mountain, the wall, the palaces and the rest are traced from the excavation plan and stand in
  // baked/masada*.txt (baked.js draws them). Here: the land under them, the water, and who holds the rock on the day.
  // If those files do not load, buildMasada() below builds the older, simpler Masada.
  function masadaBaked() {
    const GX = -51420.3, GZ = 11179.534, B = window.__baked; if (!B || B.off) return;
    let water = null, land = false, holder = null; // below: job 'sailor' means always a man; about one in eight is a woman
    const people = (site) => { const h = window.__siteHolder ? window.__siteHolder('masada').people : 'judean'; if (h === holder) return; holder = h; const roman = h === 'roman', E = site.extra;
      (window.__posts ||= {}).masada = E.posts.map(([x, z]) => [GX - z, GZ + x]); // the guard: soldiers of the crowd (districts.js)
      if (window.__avenue && __avenue.guests) __avenue.guests('masada', (roman ? E.romans : E.rebels).map(([x, y, z, yaw, a], i) => ({ x: GX - z, y: y + site.yOff, z: GZ + x, yaw: yaw + Math.PI / 2, a: a ? 'talk' : 'idle', job: i % 4 ? 'sailor' : '' }))); };
    B.add('masada', { gx: GX, gz: GZ, reach: 4200,
      ready(site) {
        const { land: L, water: W } = site.extra;
        if (!land) { land = true; const R = (L.n - 1) * 15, n = L.n; // the true heights every 30 m, pressed down under the mountain
          (window.__landPatches ||= []).push({ id: 'masada', x: GX - L.z0 - R, z: GZ + L.x0 + R, hw: R, hd: R, rot: 0, fade: 90,
            under: (X, Z) => L.c[Math.round((GX - X - L.z0) / 30) * n + Math.round((Z - GZ - L.x0) / 30)] === '1', // nothing grows under the mountain
            h(X, Z) { const x = (Z - GZ - L.x0) / 30, z = (GX - X - L.z0) / 30, i = Math.max(0, Math.min(n - 2, x | 0)), j = Math.max(0, Math.min(n - 2, z | 0)), a = x - i, b = z - j, k = j * n + i, h = L.h; return ((h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + n] * (1 - a) + h[k + n + 1] * a) * b) / 2; } });
          window.__regions.repatch(); }
        water = new THREE.Group(); water.name = 'masada water';
        for (const w of W) { const g = new THREE.ShapeGeometry(new THREE.Shape(w.p.map(([x, z]) => new THREE.Vector2(x, z)))), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, -P.getY(i), 0, P.getX(i)); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) { g.index.array.reverse(); g.computeVertexNormals(); }
          const m = new THREE.Mesh(g, matLib.get(7)); m.position.set(GX, w.y + site.yOff, GZ); m.renderOrder = 2; water.add(m); }
        const at = (x, z) => [GX - z, GZ + x];
        (window.__villageKit ||= {}).masada = { court: at(73.1, -241.9), snake: at(128.1, -213.2), stores: at(67.5, -314.7), palace: at(68, -380), tholos: at(77.6, -412.2), lower: at(67.3, -423.8), west: at(-27.2, -97.5), syn: at(-19.1, -293.2), bath: at(60.7, -337.2), pool: at(-17.9, 144.3), barracks: at(42.2, -206.7), westgate: at(-55.3, -156.2), cistern: at(-26.0, -201.5), north: at(68, -390) };
        scene.add(water); holder = null; people(site); const t1 = performance.now() + 5000; site.clock = setInterval(() => { people(site); // the rebels take the rock on a day of the calendar
          const f = window.__siteFloor(p.x, p.z); if (f != null && (p.y < f - 2.5 || p.y > f + 2.5 && performance.now() < t1)) p.y = f; }, 250); // someone who arrived before the walking grid did is put on it
      },
      gone(site) { clearInterval(site.clock); if (window.__posts) delete window.__posts.masada; if (water) { scene.remove(water); water.children.forEach((m) => m.geometry.dispose()); water = null; } } });
    (window.__siteBuild ||= {}).masada = (q) => (B.has('masada') ? null : buildMasada(q.grp, q.add, q.H, q.cx, q.cz));
  }
  if (window.__baked) masadaBaked(); else addEventListener('DOMContentLoaded', masadaBaked); // baked.js comes after this file
  // The older, simpler Masada, kept for when the files above fail. As it stood in 66 CE, after Yadin's and Netzer's excavation plans: a 600 x 300 m rhomboid plateau ringed by a
  // casemate wall (1,290 m, outer wall 1.4 m, inner 1 m, rooms 4 m deep, about 27 towers, four gates); the three-terrace
  // Northern Palace hanging off the north tip; the storeroom block and the large bathhouse behind it; the Western Palace,
  // the synagogue in the north-west casemates, the columbarium tower and the open pool in the south. No siege ramp yet (73 CE).
  function buildMasada(grp, add, H, cx, cz) {
    const top0 = H(cx, cz); if (top0 == null) return null;
    const ROCK = [0.56, 0.47, 0.37], LIME = C.lime, ASH = C.ashlar, PLAST = [0.86, 0.8, 0.68], DARK = [0.14, 0.11, 0.08];
    // the cliff edge, read from the terrain and sharpened: the 30 m terrain grid rounds the real cliffs off
    const N = 96, R = [];
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; let r = 30;
      for (; r < 420; r += 4) { const y = H(cx + Math.cos(a) * r, cz + Math.sin(a) * r); if (y == null || y < top0 - 9) break; }
      R.push(r * 1.2); }
    const Rs = R.map((r, i) => (R[(i + N - 1) % N] + 2 * r + R[(i + 1) % N]) / 4);
    let topMax = top0; // the cap is laid level over the highest rock inside the rim, so no terrain shows through it
    for (let i = 0; i < N; i += 2) for (const k of [0.2, 0.4, 0.6, 0.75, 0.88]) { const a = i / N * Math.PI * 2, y = H(cx + Math.cos(a) * Rs[i] * k, cz + Math.sin(a) * Rs[i] * k); if (y != null) topMax = Math.max(topMax, y); }
    const yTop = topMax + 0.3; siteNoFound = yTop - 0.5; const pt = (i, k = 1) => { const a = i / N * Math.PI * 2; return [cx + Math.cos(a) * Rs[i % N] * k, cz + Math.sin(a) * Rs[i % N] * k]; };
    const ang = (a) => ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2), rAt = (a) => Rs[Math.round(ang(a) / (Math.PI * 2) * N) % N];
    // plateau cap and cliff skirt as one mesh: rings from the centre to the edge, then down the cliff
    const rings = [0, 0.35, 0.65, 0.88, 1, 1.03, 1.12], P = [], K = [];
    const vy = (x, z, k) => k <= 1 ? yTop + 0.18 : k < 1.05 ? Math.min(yTop - 1, (H(x, z) ?? yTop - 3) + 0.5) : (H(x, z) ?? yTop - 60) - 1;
    for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < N; i++) {
      const q = [[i, rings[j]], [i + 1, rings[j]], [i + 1, rings[j + 1]], [i, rings[j + 1]]].map(([ii, k]) => { const [x, z] = pt(ii, k); return [x - cx, vy(x, z, k), z - cz]; });
      const col = j === rings.length - 2 ? [0.7, 0.6, 0.48] : [0.86, 0.76, 0.62];
      for (const t of [[0, 2, 1], [0, 3, 2]]) for (const v of t) { P.push(...q[v]); K.push(col); }
    }
    { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
      const nn = g.attributes.normal; for (let i = 0; i < nn.count; i++) if (nn.getY(i) < 0) { nn.setXYZ(i, -nn.getX(i), -nn.getY(i), -nn.getZ(i)); }
      const m = add(g, cx, 0, cz, [0.7, 0.6, 0.47]); m.userData.soil = true; }
    const poly = []; for (let i = 0; i < N; i++) poly.push(pt(i, 1.0));
    curFloors.push({ t: 'p', x: cx, z: cz, r: Math.max(...Rs) + 5, pts: poly, y: yTop + 0.05 });
    const ground = (x, z) => Math.max(H(x, z) ?? yTop, yTop);
    const box = (x, z, w, h, d, c, rot = 0, y = null, roof = null) => { const b = y ?? ground(x, z); return add(stoneBox(w, h, d), x, b + h / 2, z, c, rot, roof); };
    // A room you can walk into: four walls with a doorway (side 'n' | 's' | 'e' | 'w' in the room's own axes, u = north),
    // an optional flat roof of beams and mud that has no collider, and plaster on the walls.
    const room = (x, z, w, d, h, rot, door, c = PLAST, roof = true, t = 0.7, dw = 1.4) => { const y0 = ground(x, z), W = rotXZ(x, z, rot);
      const sides = { s: [-w / 2, 0, t, d, 'v'], n: [w / 2, 0, t, d, 'v'], w: [0, -d / 2, w, t, 'u'], e: [0, d / 2, w, t, 'u'] };
      for (const k in sides) { const [u, v, ww, dd, ax] = sides[k];
        if ((Array.isArray(door) ? door.includes(k) : door === k)) { const L = ax === 'v' ? dd : ww, half = (L - dw) / 2;
          for (const sg of [-1, 1]) { const [px, pz] = ax === 'v' ? W(u, sg * (dw / 2 + half / 2)) : W(sg * (dw / 2 + half / 2), v); add(stoneBox(ax === 'v' ? t : half, h, ax === 'v' ? half : t), px, y0 + h / 2, pz, c, rot); }
          const [lx, lz] = W(u, v); const li = stoneBox(ax === 'v' ? t : dw, h - 2.2, ax === 'v' ? dw : t); li.userData.box = null; add(li, lx, y0 + 2.2 + (h - 2.2) / 2, lz, c, rot); }
        else { const [px, pz] = W(u, v); add(stoneBox(ww, h, dd), px, y0 + h / 2, pz, c, rot); } }
      if (roof) { const r = stoneBox(w + 0.2, 0.3, d + 0.2); r.userData.box = null; add(r, x, y0 + h + 0.15, z, C.earth, rot); }
      return y0; };
    // casemate wall: an outer and an inner wall with cross walls; every casemate has its doorway in the inner wall and a
    // roof; towers every 35-40 m; four gates (Snake Path in the east, West, Water Gate in the north-west, South)
    const gates = [1.38, -1.62, -0.62, 3.2].map(ang), WH = 5.5;
    let since = 0;
    for (let i = 0; i < N; i++) {
      const am = ang((i + 0.5) / N * Math.PI * 2); if (gates.some((g) => Math.min(Math.abs(g - am), Math.PI * 2 - Math.abs(g - am)) < 0.035)) { since = 0; continue; }
      if (am < 0.16 || am > Math.PI * 2 - 0.16) continue; // the Northern Palace closes the north tip
      { const [x0, z0] = pt(i, 0.985), [x1, z1] = pt(i + 1, 0.985), L = Math.hypot(x1 - x0, z1 - z0), rot = Math.atan2(-(z1 - z0), x1 - x0);
        box((x0 + x1) / 2, (z0 + z1) / 2, L + 1.2, WH, 1.4, PLAST, rot); }
      { const [x0, z0] = pt(i, 0.955), [x1, z1] = pt(i + 1, 0.955), L = Math.hypot(x1 - x0, z1 - z0), rot = Math.atan2(-(z1 - z0), x1 - x0), half = (L - 1.2) / 2 + 0.3;
        for (const f of [0.25, 0.75]) { const fx = x0 + (x1 - x0) * (f === 0.25 ? half / 2 / L : 1 - half / 2 / L), fz = z0 + (z1 - z0) * (f === 0.25 ? half / 2 / L : 1 - half / 2 / L); box(fx, fz, half, WH, 1.0, PLAST, rot); }
        const [ax, az] = pt(i, 0.985), mx = (x0 + x1 + ax * 2) / 4, mz = (z0 + z1 + az * 2) / 4, Lr = Math.hypot(ax - x0, az - z0);
        const rf = stoneBox(L + 1, 0.3, Lr + 1.4); rf.userData.box = null; add(rf, mx, ground(mx, mz) + WH, mz, C.earth, rot); }
      const [ax, az] = pt(i, 0.985), [bx, bz] = pt(i, 0.955), Lc = Math.hypot(ax - bx, az - bz), rc = Math.atan2(-(az - bz), ax - bx);
      box((ax + bx) / 2, (az + bz) / 2, Lc, WH, 0.8, PLAST, rc);
      since += Math.hypot(...[0, 1].map((t) => pt(i + 1)[t] - pt(i)[t]));
      if (since > 38) { since = 0; const [tx, tz] = pt(i, 0.975), a = (i / N) * Math.PI * 2; box(tx, tz, 7, WH + 2.5, 7, PLAST, -a); }
    }
    for (const g of gates) { const r = rAt(g), x = cx + Math.cos(g) * r * 0.95, z = cz + Math.sin(g) * r * 0.95; // gatehouses: a square room with benches
      for (const s of [-1, 1]) box(x + Math.cos(g + Math.PI / 2) * 3.4 * s, z + Math.sin(g + Math.PI / 2) * 3.4 * s, 6, WH + 1, 1.2, PLAST, -g);
      for (const s of [-1, 1]) { const b = stoneBox(5, 0.45, 0.5); b.userData.box = null; add(b, x + Math.cos(g + Math.PI / 2) * 2.5 * s, ground(x, z) + 0.22, z + Math.sin(g + Math.PI / 2) * 2.5 * s, ASH, -g); } }
    // Northern Palace (Netzer): upper terrace with four rooms round a court and a semicircular porch; middle terrace
    // with a round pavilion of two concentric colonnades; lower terrace a square hall ringed by columns, its walls
    // painted to imitate marble panels; a small bath beside it. A stair down the west side of the prow joins them.
    const rn = rAt(0), nx = cx + rn, nz = cz, kit = grp.userData.kit = { north: [nx - 18, nz], store: [nx - 70, nz], bath: [nx - 50, nz - 34] };
    for (let k = 0; k < 4; k++) room(nx - 24 + (k % 2) * 12, nz - 9 + (k >> 1) * 18, 7, 7, 4.2, 0, k % 2 ? 's' : 'n');
    { const pv = stoneBox(14, 0.25, 12); pv.userData.box = null; add(pv, nx - 18, yTop + 0.1, nz, [0.84, 0.82, 0.76]); }
    { const g = new THREE.CylinderGeometry(8, 8, 1.2, 24, 1, false, 0, Math.PI); g.rotateY(-Math.PI / 2); add(g, nx - 6, yTop + 0.6, nz, PLAST); // semicircular porch
      for (let k = 0; k <= 8; k++) { const a = -Math.PI / 2 + k * Math.PI / 8; add(new THREE.CylinderGeometry(0.32, 0.36, 4, 10), nx - 6 + Math.cos(a) * 7.4, yTop + 3.2, nz + Math.sin(a) * 7.4, LIME); } }
    const xMid = nx + 10, yMid = Math.min(yTop - 12, Math.max(yTop - 20, (H(xMid, nz) ?? yTop - 20) + 2)); // terraces step down the prow
    kit.low = [nx + 28, nz]; const xLow = nx + 28, yLow = Math.min(yMid - 10, Math.max(yTop - 35, (H(xLow, nz) ?? yTop - 35) + 2));
    add(stoneBox(20, 3, 22), xMid, yMid - 1.5, nz, [0.74, 0.65, 0.52]); curFloors.push({ t: 'q', x: xMid, z: nz, hw: 10, hd: 11, c: 1, s: 0, y: yMid });
    for (const r of [7.5, 4.2]) { for (let k = 0; k < (r > 5 ? 16 : 10); k++) { const a = k * Math.PI * 2 / (r > 5 ? 16 : 10); add(new THREE.CylinderGeometry(0.3, 0.34, 4.5, 10), xMid + Math.cos(a) * r, yMid + 2.25, nz + Math.sin(a) * r, LIME); } }
    { const g = new THREE.CylinderGeometry(8.2, 8.2, 0.4, 32); add(g, xMid, yMid + 4.6, nz, C.earth); }
    add(stoneBox(20, 3, 20), xLow, yLow - 1.5, nz, [0.74, 0.65, 0.52]); curFloors.push({ t: 'q', x: xLow, z: nz, hw: 10, hd: 10, c: 1, s: 0, y: yLow });
    for (let u = -2; u <= 2; u++) for (const v of [-2, 2]) for (const sw of [0, 1]) { const px = sw ? xLow + v * 3.6 : xLow + u * 3.6, pz = sw ? nz + u * 3.6 : nz + v * 3.6;
      add(new THREE.CylinderGeometry(0.33, 0.38, 5, 12), px, yLow + 2.5, pz, LIME); }
    for (const [u, v, w, d] of [[-9.6, 0, 0.6, 19], [0, -9.6, 19, 0.6], [0, 9.6, 19, 0.6]]) { add(stoneBox(w, 5, d), xLow + u, yLow + 2.5, nz + v, PLAST); // the painted walls: a dado of imitation marble
      const dd = stoneBox(w + 0.06, 1.4, d + 0.06); dd.userData.box = null; add(dd, xLow + u, yLow + 0.75, nz + v, [0.62, 0.36, 0.26]); }
    for (const [u, v, w, d] of [[0, -6.3, 17, 5], [0, 6.3, 17, 5], [-6.3, 0, 5, 8]]) { const r = stoneBox(w, 0.4, d); r.userData.box = null; add(r, xLow + u, yLow + 5.2, nz + v, C.earth); } // roofed porticoes, open court
    { const bx = xLow - 2, bz = nz + 15; add(stoneBox(8, 3, 7), bx, yLow - 1.5, bz, [0.74, 0.65, 0.52]); curFloors.push({ t: 'q', x: bx, z: bz, hw: 4, hd: 3.5, c: 1, s: 0, y: yLow });
      for (const [u, v, w, d] of [[0, 3.3, 8, 0.5], [3.8, 0, 0.5, 7], [-3.8, 0, 0.5, 7]]) add(stoneBox(w, 3.2, d), bx + u, yLow + 1.6, bz + v, PLAST); }
    // the stair: two flights down the west side of the prow
    { const z0 = nz - 13; const f1 = { t: 'r', x0: nx - 1, z0, x1: nx + 6, z1: z0 - 5, w: 2.2, y0: yTop, y1: (yTop + yMid) / 2 }, f2 = { t: 'r', x0: nx + 6, z0: z0 - 5, x1: xMid - 2, z1: nz - 11, w: 2.2, y0: (yTop + yMid) / 2, y1: yMid };
      const f3 = { t: 'r', x0: xMid + 8, z0: nz - 11, x1: xMid + 14, z1: nz - 16, w: 2.2, y0: yMid, y1: (yMid + yLow) / 2 }, f4 = { t: 'r', x0: xMid + 14, z0: nz - 16, x1: xLow - 8, z1: nz - 10, w: 2.2, y0: (yMid + yLow) / 2, y1: yLow };
      for (const f of [f1, f2, f3, f4]) { curFloors.push(f); const L = Math.hypot(f.x1 - f.x0, f.z1 - f.z0), n = Math.ceil(L / 0.6), rot = Math.atan2(-(f.z1 - f.z0), f.x1 - f.x0);
        for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, y = f.y0 + (f.y1 - f.y0) * t; const s = stoneBox(L / n + 0.05, 0.5, 2.2); s.userData.box = null; add(s, f.x0 + (f.x1 - f.x0) * t, y - 0.25, f.z0 + (f.z1 - f.z0) * t, ASH, rot); } } }
    // storerooms: two blocks of long rooms either side of a corridor, each room with its doorway onto it
    for (let k = 0; k < 9; k++) for (const side of [-1, 1]) room(nx - 48 - k * 5.4, nz + side * 15, 4.6, 22, 4.2, 0, side < 0 ? 'e' : 'w');
    for (let k = 0; k < 4; k++) { const x = nx - 48 - k * 10.8, y = ground(x, nz + 15); for (let j = 0; j < 6; j++) add(new THREE.CylinderGeometry(0.28, 0.18, 0.8, 10), x + (j % 2) * 0.7 - 0.35, y + 0.4, nz + 6 + j * 2.2, [0.66, 0.42, 0.28]); } // storage jars
    // the large bathhouse (Netzer): a colonnaded court, changing room, warm, cold and hot rooms; the hot room on piers
    { const bx = nx - 50, bz = nz - 34;
      room(bx + 7, bz, 9, 8, 4.6, 0, 's'); room(bx, bz - 7, 6, 6, 4.6, 0, 'n'); room(bx, bz + 7, 6, 6, 4.6, 0, 'n'); room(bx - 9, bz, 11, 9, 5.2, 0, 'n');
      for (let k = 0; k < 12; k++) { const y = ground(bx - 9, bz); add(new THREE.CylinderGeometry(0.22, 0.22, 0.8, 8), bx - 13 + (k % 4) * 2.6, y + 0.4, bz - 2.5 + Math.floor(k / 4) * 2.5, [0.66, 0.4, 0.3]); } // hypocaust piers
      { const y = ground(bx - 9, bz), fl = stoneBox(10.2, 0.25, 8.2); fl.userData.box = null; add(fl, bx - 9, y + 0.92, bz, [0.82, 0.78, 0.7]); curFloors.push({ t: 'q', x: bx - 9, z: bz, hw: 5.1, hd: 4.1, c: 1, s: 0, y: y + 1.05 }); } // the floor carried on the piers
      for (let k = 0; k < 5; k++) add(new THREE.CylinderGeometry(0.3, 0.34, 4, 10), bx + 14, ground(bx + 14, bz) + 2, bz - 8 + k * 4, LIME); }
    // Western Palace: the core round a courtyard (throne room, the mosaic rooms), service wing and storerooms
    const wa = -1.62, rw = rAt(wa), wx = cx + Math.cos(wa) * (rw - 45), wz = cz + Math.sin(wa) * (rw - 45);
    kit.west = [wx, wz];
    for (const [u, v, w, d, door] of [[0, -11, 24, 7, 'e'], [0, 11, 24, 7, 'w'], [-11, 0, 7, 12, 'n'], [11, 0, 7, 12, 's'], [-11, -11, 7, 7, 'e'], [11, 11, 7, 7, 'w'], [-11, 11, 7, 7, 'w'], [11, -11, 7, 7, 'e']]) room(wx + u, wz + v, w, d, 5.2, 0, door);
    { const pv = stoneBox(14, 0.2, 14); pv.userData.box = null; add(pv, wx, ground(wx, wz) + 0.05, wz, [0.76, 0.55, 0.42]); } // the court
    for (let k = 0; k < 6; k++) room(wx + 28, wz - 15 + k * 6, 10, 5.4, 4.4, 0, 's'); // service rooms
    for (let k = 0; k < 5; k++) room(wx - 26, wz - 12 + k * 6, 9, 5.4, 4.4, 0, 'n'); // storerooms
    // synagogue in the north-west casemates (Yadin): a hall with benches along its walls and two rows of columns
    { const sa = -0.85, rs = rAt(sa), sx = cx + Math.cos(sa) * (rs - 14), sz = cz + Math.sin(sa) * (rs - 14), rot = -sa + Math.PI / 2;
      kit.syn = [sx, sz]; const y0 = room(sx, sz, 15, 12, 5, rot, 's', PLAST, true); const W = rotXZ(sx, sz, rot);
      for (let k = 0; k < 4; k++) for (const [u, v, w, d] of [[7.5 - 0.6 - k * 0.5, 0, 0.5, 11], [0, -6 + 0.6 + k * 0.5, 13, 0.5], [0, 6 - 0.6 - k * 0.5, 13, 0.5]]) { const [bx, bz] = W(u, v); const b = stoneBox(w, 0.45, d); b.userData.box = null; add(b, bx, y0 + 0.22 + k * 0.45, bz, ASH, rot); }
      for (const [u, v] of [[-3, -2.6], [1, -2.6], [-3, 2.6], [1, 2.6], [4, 0]]) { const [px, pz] = W(u, v); add(new THREE.CylinderGeometry(0.32, 0.36, 5, 12), px, y0 + 2.5, pz, PLAST); } }
    // columbarium (round tower with niches), the open swimming pool in the south, three small palaces in the east,
    // and a stepped ritual bath by the southern casemates
    const ca = 2.9, rc2 = rAt(ca), qx = cx + Math.cos(ca) * (rc2 - 55), qz = cz + Math.sin(ca) * (rc2 - 55);
    add(new THREE.CylinderGeometry(6, 6, 7, 28, 1, true), qx, ground(qx, qz) + 3.5, qz, PLAST); curCols.push({ t: 'a', x: qx, z: qz, r0: 5.6, r1: 6.4, a0: 0.3, a1: Math.PI * 2 });
    for (let r = 0; r < 4; r++) for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; add(stoneBox(0.25, 0.28, 0.3), qx + Math.cos(a) * 5.92, ground(qx, qz) + 1.2 + r * 1.2, qz + Math.sin(a) * 5.92, DARK, -a); }
    { const px = cx - 0.45 * rAt(Math.PI), pz = cz + 25, g = ground(px, pz); for (const [u, v, w, d] of [[0, -6, 20, 1], [0, 6, 20, 1], [-10, 0, 1, 13], [10, 0, 1, 13]]) add(stoneBox(w, 1.2, d), px + u, g + 0.3, pz + v, PLAST);
      add(stoneBox(19, 0.3, 11), px, g - 0.2, pz, C.water);
      for (let k = 0; k < 4; k++) { const s = stoneBox(0.5, 0.2, 3); s.userData.box = null; add(s, px - 9.2 + k * 0.5, g + 0.6 - k * 0.15, pz, PLAST); } }
    for (let k = 0; k < 3; k++) { const ea = 1.05 + k * 0.42, re = rAt(ea), ex = cx + Math.cos(ea) * (re - 32), ez = cz + Math.sin(ea) * (re - 32);
      room(ex, ez - 8, 18, 6, 4.4, 0, 'e'); room(ex, ez + 8, 18, 6, 4.4, 0, 'w'); room(ex - 8, ez, 5, 10, 4.4, 0, 'n'); }
    { const ma = 2.6, rm = rAt(ma), mx = cx + Math.cos(ma) * (rm - 12), mz = cz + Math.sin(ma) * (rm - 12), g = ground(mx, mz);
      for (const [u, v, w, d] of [[0, -1.8, 4, 0.4], [0, 1.8, 4, 0.4], [-1.8, 0, 0.4, 3.6]]) { const b = stoneBox(w, 0.8, d); b.userData.box = null; add(b, mx + u, g + 0.3, mz + v, PLAST); }
      add(stoneBox(3, 0.05, 3.2), mx + 0.2, g + 0.03, mz, DARK); for (let k = 0; k < 4; k++) { const s = stoneBox(0.5, 0.06, 3); s.userData.box = null; add(s, mx - 1 + k * 0.5, g + 0.25 - k * 0.05, mz, [0.82, 0.78, 0.7]); } }
    return grp;
  }
  // Herod's Third Palace at Jericho (Tulul Abu el-Alayiq), after Netzer: it straddles Wadi Qelt. North bank: the main wing
  // (86 x 40 m) with a peristyle court, the great reception hall (29 x 19 m) and a Roman bath with a round domed room;
  // a bridge over the wadi; south bank: the sunken garden (110 x 40 m) whose south wall is a row of niches round a central
  // semicircular exedra, the great pool (90 x 42 m) to its east, and an artificial mound crowned by a round hall.
  // West of it, the Hasmonean palace's twin swimming pools in their garden.
  function buildJericho(grp, add, H, cx, cz) {
    let xw = cx, lowY = 1e9; for (let x = cx - 100; x < cx + 400; x += 4) { const y = H(x, cz); if (y != null && y < lowY) { lowY = y; xw = x; } }
    const PL = [0.86, 0.79, 0.66], REt = [0.78, 0.7, 0.58], LIME = C.lime, GREEN = [0.36, 0.44, 0.24], DARK = [0.14, 0.11, 0.08];
    const gr = (x, z) => H(x, z) ?? lowY;
    const box = (x, z, w, h, d, c, y = null, roof = C.earth) => add(stoneBox(w, h, d), x, (y ?? gr(x, z)) + h / 2, z, c, 0, roof);
    const col = (x, z, h, y = null) => add(new THREE.CylinderGeometry(0.38, 0.44, h, 12), x, (y ?? gr(x, z)) + h / 2, z, LIME);
    // the wadi itself, a winter stream along its bed
    for (let z = cz - 260; z < cz + 260; z += 20) { let bx = xw, by = 1e9; for (let x = xw - 40; x < xw + 40; x += 3) { const y = H(x, z); if (y != null && y < by) { by = y; bx = x; } }
      if (by < 1e8) add(stoneBox(4, 0.06, 21), bx, by + 0.12, z + 10, C.water); }
    // North wing on the north bank (Netzer's Third Palace): rooms that open on a peristyle court, the great reception
    // hall (29 x 19 m) with an inner colonnade on three sides, and the bath wing with its round cold room. All enterable.
    const nX = xw + 32, nY = Math.max(gr(nX, cz), lowY + 6), wh = 6;
    { const fl = stoneBox(42, 0.4, 124); fl.userData.box = null; add(fl, nX, nY + 0.05, cz - 5, [0.8, 0.75, 0.64]);
      for (const [u, v, w, d] of [[0, -5, 42, 124]]) { const g = Math.min(gr(nX - 20, cz + v), gr(nX + 20, cz + v)); if (nY - g > 0.5) add(stoneBox(w, nY - g, d), nX + u, g + (nY - g) / 2, cz + v, PL).userData.box = null; }
      curFloors.push({ t: 'q', x: nX, z: cz - 5, hw: 21, hd: 62, c: 1, s: 0, y: nY + 0.25 }); }
    const roomAt = (x, z, w, d, door) => { const sides = { s: [-w / 2, 0, 0.7, d, 1], n: [w / 2, 0, 0.7, d, 1], w: [0, -d / 2, w, 0.7, 0], e: [0, d / 2, w, 0.7, 0] };
      for (const k in sides) { const [u, v, ww, dd, ax] = sides[k];
        if (k === door) { const L = ax ? dd : ww, dw = Math.min(2.2, L * 0.3), half = (L - dw) / 2;
          for (const sg of [-1, 1]) add(stoneBox(ax ? 0.7 : half, wh, ax ? half : 0.7), x + u + (ax ? 0 : sg * (dw + half) / 2), nY + wh / 2, z + v + (ax ? sg * (dw + half) / 2 : 0), PL);
          add(stoneBox(ax ? 0.7 : dw, 1.4, ax ? dw : 0.7), x + u, nY + wh - 0.7, z + v, PL).userData.box = null; }
        else add(stoneBox(ww, wh, dd), x + u, nY + wh / 2, z + v, PL); }
      const r = stoneBox(w + 0.2, 0.3, d + 0.2); r.userData.box = null; add(r, x, nY + wh + 0.15, z, C.earth); };
    for (let k = 0; k < 5; k++) for (const sd of [-1, 1]) roomAt(nX + sd * 15, cz - 33 + k * 10, 10, 10, sd > 0 ? 's' : 'n');
    for (const u of [-13, 0, 13]) roomAt(nX + u, cz - 43, 13, 10, u === 0 ? 'e' : (u < 0 ? 'n' : 's'));
    for (let k = -3; k <= 3; k++) for (const u of [-8, 8]) col(nX + u, cz - 18 + k * 5, 5.5, nY);
    for (const u of [-4, 0, 4]) col(nX + u, cz - 33, 5.5, nY);
    roomAt(nX, cz + 41, 19, 29, 'w'); // the reception hall
    for (let k = 0; k < 5; k++) { col(nX - 6, cz + 31 + k * 5, 5.5, nY); col(nX + 6, cz + 31 + k * 5, 5.5, nY); }
    for (const u of [-3, 3]) col(nX + u, cz + 51, 5.5, nY);
    { const dado = stoneBox(17.4, 1.2, 0.1); dado.userData.box = null; add(dado, nX, nY + 0.85, cz + 55.1, [0.62, 0.36, 0.26]);
      for (const sd of [-1, 1]) { const d2 = stoneBox(0.1, 1.2, 27.4); d2.userData.box = null; add(d2, nX + sd * 8.75, nY + 0.85, cz + 41, [0.62, 0.36, 0.26]); } }
    // bath wing north of the rooms: a vestibule, the round frigidarium (gap to the north), warm and hot rooms
    { const bz = cz - 60, r = 5.5;
      add(new THREE.CylinderGeometry(r, r, wh, 28, 1, true, 0.4 - 1.5 * Math.PI, 2 * Math.PI - 0.8), nX - 8, nY + wh / 2, bz, PL);
      curCols.push({ t: 'a', x: nX - 8, z: bz, r0: r - 0.4, r1: r + 0.4, a0: 0.4, a1: Math.PI * 2 - 0.4 });
      add(new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), nX - 8, nY + wh, bz, PL);
      for (let k = 0; k < 4; k++) { const n = new THREE.CylinderGeometry(0.9, 0.9, 2.4, 10, 1, true, 0, Math.PI); add(n, nX - 8 + Math.cos(k * 1.57 + 0.78) * (r - 0.5), nY + 1.6, bz + Math.sin(k * 1.57 + 0.78) * (r - 0.5), DARK); }
      roomAt(nX + 6, bz - 1, 10, 9, 's'); roomAt(nX + 6, bz + 8, 10, 8, 'w');
      const fl = stoneBox(9, 0.2, 7); fl.userData.box = null; add(fl, nX + 6, nY + 0.85, bz - 1, [0.82, 0.78, 0.7]);
      for (let k = 0; k < 12; k++) add(new THREE.CylinderGeometry(0.18, 0.18, 0.75, 8), nX + 3 + (k % 4) * 2, nY + 0.4, bz - 3.5 + Math.floor(k / 4) * 2.4, [0.66, 0.4, 0.3]);
      curFloors.push({ t: 'q', x: nX + 6, z: bz - 1, hw: 4.5, hd: 3.5, c: 1, s: 0, y: nY + 0.95 }); }
    grp.userData.kit = { north: [nX, cz - 18], hall: [nX, cz + 41], bath: [nX - 8, cz - 60] };
    // bridge across the wadi
    const bY = Math.max(nY, gr(xw - 22, cz)) + 0.2;
    add(stoneBox(44, 1.2, 7), xw, bY - 0.6, cz, PL); curFloors.push({ t: 'q', x: xw, z: cz, hw: 22, hd: 3.4, c: 1, s: 0, y: bY });
    for (const u of [-14, 0, 14]) { const g = gr(xw + u, cz); add(stoneBox(3, bY - g, 7), xw + u, g + (bY - g) / 2 - 0.6, cz, PL); }
    for (const s of [-1, 1]) add(stoneBox(44, 1, 0.5), xw, bY + 0.5, cz + s * 3.3, PL);
    // Sunken garden on the south bank: niche facade with the central exedra
    const gX = xw - 46, gY = gr(gX, cz);
    for (const [u, v, w, d, h] of [[-20, 0, 1.2, 110, 4], [20, 0, 1, 110, 1.4], [0, -55, 40, 1, 1.4], [0, 55, 40, 1, 1.4]]) box(gX + u, cz + v, w, h, d, PL, gY - 1, null);
    for (let k = -5; k <= 5; k++) { if (Math.abs(k) < 2) continue; const g = new THREE.CylinderGeometry(1.2, 1.2, 2.6, 12, 1, true, 0, Math.PI); add(g, gX - 19.2, gY + 1.3, cz + k * 8.5, DARK); }
    { const g = new THREE.CylinderGeometry(9, 9, 4, 28, 1, true, -Math.PI / 2, Math.PI); add(g, gX - 20, gY + 1, cz, PL); // the exedra, a little theatre of steps
      for (let k = 0; k < 4; k++) { const st = new THREE.CylinderGeometry(8.5 - k * 1.4, 8.5 - k * 1.4, 0.45, 26, 1, false, -Math.PI / 2, Math.PI); add(st, gX - 20, gY - 0.8 + k * 0.45, cz, PL); } }
    for (let i = -5; i <= 5; i++) for (const u of [-10, 0, 10]) { if (Math.abs(i) < 1 && u === -10) continue; // flower beds and potted plants in rows
      add(stoneBox(3, 0.4, 6), gX + u, gY - 0.6, cz + i * 9, GREEN).userData.box = null;
      add(new THREE.CylinderGeometry(0.35, 0.28, 0.7, 8), gX + u + 1.8, gY - 0.45, cz + i * 9, [0.6, 0.36, 0.24]); }
    // Great pool east of the garden
    { const px = gX, pz = cz + 120, g = gr(px, pz) - 1;
      for (const [u, v, w, d] of [[0, -45, 44, 1.5], [0, 45, 44, 1.5], [-21.5, 0, 1.5, 90], [21.5, 0, 1.5, 90]]) add(stoneBox(w, 2.2, d), px + u, g + 1.1, pz + v, PL);
      add(stoneBox(42, 0.3, 88), px, g + 0.9, pz, C.water); }
    // Artificial mound with the round hall
    { const mx = gX - 52, mz = cz - 45, g = gr(mx, mz), mh = 8;
      const cone = new THREE.CylinderGeometry(15, 26, mh, 28); add(cone, mx, g + mh / 2 - 0.5, mz, REt).userData.soil = true;
      curFloors.push({ t: 'd', x: mx, z: mz, r: 15, y: g + mh - 0.5 });
      add(new THREE.CylinderGeometry(8, 8, 6, 28), mx, g + mh + 2.5, mz, PL); curCols.push({ t: 'c', x: mx, z: mz, r: 8 });
      add(new THREE.SphereGeometry(8, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mx, g + mh + 5.5, mz, PL); }
    // Hasmonean palace garden with twin swimming pools and a pavilion
    { const hx = xw + 40, hz = cz - 160, g = gr(hx, hz) - 0.8;
      for (const s of [-1, 1]) { const pz = hz + s * 12;
        for (const [u, v, w, d] of [[0, -7, 19, 1], [0, 7, 19, 1], [-9.5, 0, 1, 15], [9.5, 0, 1, 15]]) add(stoneBox(w, 1.6, d), hx + u, g + 0.8, pz + v, PL);
        add(stoneBox(18, 0.3, 13), hx, g + 0.5, pz, C.water); }
      box(hx + 18, hz, 8, 5, 10, PL, null);
      for (const v of [-3, 0, 3]) col(hx + 13.5, hz + v, 4.5); }
    return grp;
  }
  // Khirbet Qumran in 66 CE, after de Vaux's plan as re-read by Magness: the square main building (about 37 x 37 m) round
  // a courtyard, its two-storey tower in the north-west corner with a stone glacis; the west building; the long assembly
  // hall (L77, 22 x 4.5 m) with its pantry of stacked dishes; large stepped pools (L48-49, L71) fed by an aqueduct that
  // brings flood water from Wadi Qumran in the west; the potters' kilns in the south-east; and east of the site
  // the cemetery of about 1,100 graves, low stone heaps in north-south rows.
  function buildQumran(grp, add, H, cx, cz) {
    const g0 = H(cx, cz); if (g0 == null) return null;
    const ST = [0.78, 0.71, 0.6], MUD = [0.72, 0.64, 0.52], DARK = [0.14, 0.11, 0.08];
    const gr = (x, z) => H(x, z) ?? g0;
    const box = (x, z, w, h, d, c = ST, roof = C.earth) => add(stoneBox(w, h, d), x, gr(x, z) + h / 2, z, c, 0, roof);
    // main building (enterable): outer walls with a gate on the north side, rooms with doorways round the courtyard,
    // the hollow tower, the west building, the assembly hall L77 with its pantry L86 of stacked dishes.
    const mx = cx + 8, mz = cz;
    let py = -1e9; for (let u = -20; u <= 20; u += 5) for (let v = -46; v <= 20; v += 5) py = Math.max(py, gr(mx + u, mz + v));
    py += 0.15;
    { let lo = 1e9; for (let u = -20; u <= 20; u += 5) for (let v = -46; v <= 20; v += 5) lo = Math.min(lo, gr(mx + u, mz + v));
      const fl = stoneBox(40, py - lo + 0.3, 40); fl.userData.box = null; add(fl, mx, (py + lo) / 2 - 0.15, mz, [0.74, 0.68, 0.56]);
      const wb = stoneBox(26, py - lo + 0.3, 24); wb.userData.box = null; add(wb, mx - 4, (py + lo) / 2 - 0.15, mz - 34, [0.74, 0.68, 0.56]);
      const hb = stoneBox(6, py - lo + 0.3, 28); hb.userData.box = null; add(hb, mx - 23, (py + lo) / 2 - 0.15, mz + 7, [0.74, 0.68, 0.56]);
      curFloors.push({ t: 'q', x: mx, z: mz, hw: 20, hd: 20, c: 1, s: 0, y: py }, { t: 'q', x: mx - 4, z: mz - 34, hw: 13, hd: 12, c: 1, s: 0, y: py }, { t: 'q', x: mx - 23, z: mz + 7, hw: 3, hd: 14, c: 1, s: 0, y: py }); }
    const roomAt = (x, z, w, d, door, h = 3.4, c = MUD) => { const sides = { s: [-w / 2, 0, 0.6, d, 1], n: [w / 2, 0, 0.6, d, 1], w: [0, -d / 2, w, 0.6, 0], e: [0, d / 2, w, 0.6, 0] };
      for (const k in sides) { const [u, v, ww, dd, ax] = sides[k];
        if (k === door) { const L = ax ? dd : ww, dw = Math.min(1.6, L * 0.3), half = (L - dw) / 2;
          for (const sg of [-1, 1]) add(stoneBox(ax ? 0.6 : half, h, ax ? half : 0.6), x + u + (ax ? 0 : sg * (dw + half) / 2), py + h / 2, z + v + (ax ? sg * (dw + half) / 2 : 0), c);
          add(stoneBox(ax ? 0.6 : dw, h - 2.2, ax ? dw : 0.6), x + u, py + 2.2 + (h - 2.2) / 2, z + v, c).userData.box = null; }
        else add(stoneBox(ww, h, dd), x + u, py + h / 2, z + v, c); }
      const r = stoneBox(w + 0.2, 0.25, d + 0.2); r.userData.box = null; add(r, x, py + h + 0.12, z, C.earth); };
    for (const [u, v, w, d] of [[18.5, -10, 1.1, 17], [18.5, 12, 1.1, 13], [-18.5, 0, 1.1, 37], [0, -18.5, 37, 1.1], [0, 18.5, 37, 1.1]]) add(stoneBox(w, 3.6, d), mx + u, py + 1.8, mz + v, ST);
    roomAt(mx - 12, mz - 12, 12, 12, 'n'); roomAt(mx - 12, mz + 10, 12, 16, 'n'); roomAt(mx + 12, mz + 12, 12, 12, 's'); roomAt(mx, mz - 13, 10, 10, 'e');
    // the tower: two storeys, thick walls, a stone glacis round its foot; a timber ceiling inside
    roomAt(mx + 13, mz - 13, 11, 10, 's', 8.5, ST);
    { const c = stoneBox(10, 0.2, 9); c.userData.box = null; add(c, mx + 13, py + 4.2, mz - 13, [0.42, 0.32, 0.22]); }
    for (const [u, v, w, d] of [[13, -18.8, 12, 1.6], [19.2, -13, 1.4, 11]]) add(stoneBox(w, 2.2, d), mx + u, py + 1.1, mz + v, ST);
    roomAt(mx - 10, mz - 34, 12, 22, 'e'); roomAt(mx + 2, mz - 34, 12, 22, 'e');
    roomAt(mx - 23, mz + 4, 4.6, 22, 'n', 4.2, ST);
    roomAt(mx - 23, mz + 17, 4.6, 4, 'n', 3.6);
    for (let k = 0; k < 30; k++) add(new THREE.CylinderGeometry(0.12, 0.08, 0.06, 10), mx - 24.6 + (k % 3) * 0.35, py + 0.05 + Math.floor(k / 15) * 0.07, mz + 15.6 + Math.floor(k / 3) % 5 * 0.4, [0.66, 0.42, 0.3]);
    // stepped pools: the great pool L71 in the south-east and L48-49 by the courtyard, with their steps
    const pool = (x, z, w, d, n) => { const g = gr(x, z);
      for (const [u, v, ww, dd] of [[0, -d / 2, w, 0.4], [0, d / 2, w, 0.4], [-w / 2, 0, 0.4, d], [w / 2, 0, 0.4, d]]) add(stoneBox(ww, 1.3, dd), x + u, g + 0.65, z + v, ST);
      for (let k = 0; k < n; k++) add(stoneBox(w - 0.8, 0.25, d / n), x, g + 1.0 - k * 0.26, z - d / 2 + d / n * (k + 0.5), [0.84, 0.8, 0.7]).userData.box = null;
      add(stoneBox(w - 0.8, 0.1, d * 0.35), x, g - 0.2, z + d * 0.3, C.water); };
    pool(mx - 30, mz + 26, 5.5, 18, 14);
    pool(mx - 2, mz + 25, 4, 9, 9);
    pool(mx + 26, mz - 6, 4, 8, 8);
    // aqueduct from the west and its channels through the site
    let ax = mx + 30, az = mz - 160;
    for (let k = 0; k < 26; k++) { const nx = mx + 30 - k * 1.3 + Math.sin(k * 0.5) * 4, nz = mz - 160 + k * 6.2, L = Math.hypot(nx - ax, nz - az), r = Math.atan2(-(nz - az), nx - ax);
      if (L > 0.1) for (const s of [-0.45, 0.45]) { const px = (ax + nx) / 2 + Math.sin(r) * s, pz = (az + nz) / 2 + Math.cos(r) * s; add(stoneBox(L + 0.2, 0.6, 0.3), px, gr(px, pz) + 0.3, pz, ST, r); }
      ax = nx; az = nz; }
    grp.userData.kit = { court: [mx, mz], hall: [mx - 23, mz + 4], tower: [mx + 13, mz - 13], west: [mx - 4, mz - 34] };
    // potters' kilns
    for (const [u, v] of [[-26, 30], [-21, 34]]) { const x = mx + u, z = mz + v; add(new THREE.CylinderGeometry(1.4, 1.7, 1.6, 16), x, gr(x, z) + 0.8, z, MUD); add(new THREE.CylinderGeometry(0.7, 0.7, 0.1, 12), x, gr(x, z) + 1.62, z, DARK); }
    // the cemetery: rows of north-south stone heaps east of the buildings
    for (let i = 0; i < 18; i++) for (let j = 0; j < 12; j++) { if (rnd(i * 31 + j, 3) < 0.15) continue;
      const x = mx - 40 + j * 5.5 + rnd(i, j) * 1.2, z = mz + 60 + i * 3.4 + rnd(j, i) * 0.6, g = gr(x, z); if (g == null) continue;
      const h = new THREE.SphereGeometry(1, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2); h.scale(1.0, 0.35, 0.45); add(h, x, g - 0.05, z, [0.66, 0.6, 0.52]); }
    return grp;
  }
  // Hasmonean-Herodian desert forts (Cypros, Hyrcania, Alexandrium, Dok): a wall with square towers that follows the
  // brow of the summit, a small palace block round a court with its bath, a cistern, and a path up to the gate.
  function buildHillFort(grp, add, H, cx, cz, id) {
    let top = -1e9, tx = cx, tz = cz;
    for (let i = 0; i < 60; i++) { const a = i * 2.4, r = 6 * Math.sqrt(i); const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, y = H(x, z); if (y != null && y > top) { top = y; tx = x; tz = z; } }
    if (top < -1e8) return null;
    const PL = [0.82, 0.76, 0.64], DARK = [0.14, 0.11, 0.08], N = 40, R = [];
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; let r = 10; for (; r < 70; r += 2) { const y = H(tx + Math.cos(a) * r, tz + Math.sin(a) * r); if (y == null || y < top - 7) break; } R.push(Math.max(14, r - 2)); }
    const Rs = R.map((r, i) => (R[(i + N - 1) % N] + 2 * r + R[(i + 1) % N]) / 4), pt = (i) => { const a = i / N * Math.PI * 2; return [tx + Math.cos(a) * Rs[i % N], tz + Math.sin(a) * Rs[i % N]]; };
    const gate = Math.floor(rnd(id.length, 5) * N); let since = 0;
    for (let i = 0; i < N; i++) { if (i === gate) continue;
      const [x0, z0] = pt(i), [x1, z1] = pt(i + 1), L = Math.hypot(x1 - x0, z1 - z0), rot = Math.atan2(-(z1 - z0), x1 - x0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, g = H(mx, mz) ?? top;
      add(stoneBox(L + 0.8, 4.5, 1.6), mx, g + 2.1, mz, PL, rot);
      since += L; if (since > 22) { since = 0; add(stoneBox(6, 7, 6), x0, (H(x0, z0) ?? g) + 3.3, z0, PL, rot); } }
    { const [gx, gz] = pt(gate); for (const s of [-1, 1]) { const a = gate / N * Math.PI * 2 + Math.PI / 2; add(stoneBox(5, 6, 5), gx + Math.cos(a) * 4 * s, (H(gx, gz) ?? top) + 2.8, gz + Math.sin(a) * 4 * s, PL); }
    }
    // the palace on the summit (enterable): rooms with doorways round a colonnaded court, a bath of three rooms with a
    // domed hot room on hypocaust piers, a cistern mouth. Sizes follow each excavated plan (Machaerus: Vörös; Cypros,
    // Alexandrium, Hyrcania: Netzer, Tsafrir & Hirschfeld; Dok: a small tower fort).
    const S = { machaerus: [30, 22, 4], cypros: [22, 16, 2], alexandrium: [24, 18, 2], hyrcania: [24, 20, 4], doq: [12, 10, 2] }[id] || [20, 16, 2];
    const [A, B, towers] = S, h = 5;
    let py = -1e9; for (let u = -1; u <= 1; u += 0.25) for (let v = -1; v <= 1; v += 0.25) { const y = H(tx + u * (A + 10), tz + v * (B + 4)); if (y != null) py = Math.max(py, y); } // levelled on its highest rock
    if (py < -1e8) py = top;
    { const fl = stoneBox(2 * A + 2, 0.3, 2 * B + 2); fl.userData.box = null; add(fl, tx, py + 0.02, tz, [0.8, 0.74, 0.62]); }
    curFloors.push({ t: 'q', x: tx, z: tz, hw: A + 1, hd: B + 1, c: 1, s: 0, y: py + 0.17 });
    const roomAt = (x, z, w, d, door) => { const sides = { s: [-w / 2, 0, 0.7, d, 1], n: [w / 2, 0, 0.7, d, 1], w: [0, -d / 2, w, 0.7, 0], e: [0, d / 2, w, 0.7, 0] };
      for (const k in sides) { const [u, v, ww, dd, ax] = sides[k];
        if (k === door) { const L = ax ? dd : ww, half = (L - 1.4) / 2; for (const sg of [-1, 1]) add(stoneBox(ax ? 0.7 : half, h, ax ? half : 0.7), x + u + (ax ? 0 : sg * (0.7 + half / 2)), py + h / 2, z + v + (ax ? sg * (0.7 + half / 2) : 0), PL); }
        else add(stoneBox(ww, h, dd), x + u, py + h / 2, z + v, PL); }
      const r = stoneBox(w + 0.2, 0.3, d + 0.2); r.userData.box = null; add(r, x, py + h + 0.15, z, C.earth); };
    const rw = 2 * A / 4; // a row of rooms along each long side, opening on the court
    for (let k = 0; k < 4; k++) for (const sd of [-1, 1]) roomAt(tx - A + rw * (k + 0.5), tz + sd * (B - 3), rw, 6, sd < 0 ? 'e' : 'w');
    roomAt(tx + A - 3.5, tz, 7, 2 * B - 12, 's'); // the reception hall (triclinium) across the court's north end
    const cA = A - 8, cB = B - 7;
    for (let k = 0; k <= 4; k++) for (const sd of [-1, 1]) add(new THREE.CylinderGeometry(0.3, 0.34, 4.2, 12), tx - cA + k * cA / 2, py + 2.1, tz + sd * cB, C.lime);
    { const bx = tx - A - 4.5, bz = tz; roomAt(bx, bz - 4, 6, 6, 'n'); roomAt(bx, bz + 4, 6, 6, 'n'); // the bath: changing and warm rooms, then the domed hot room
      add(new THREE.CylinderGeometry(3.2, 3.2, h, 20, 1, true, 0.4 - 1.5 * Math.PI, 2 * Math.PI - 0.8), bx - 6, py + h / 2, bz, PL); curCols.push({ t: 'a', x: bx - 6, z: bz, r0: 2.9, r1: 3.5, a0: 0.4, a1: Math.PI * 2 - 0.4 });
      add(new THREE.SphereGeometry(3.3, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), bx - 6, py + h, bz, PL);
      for (let k = 0; k < 9; k++) add(new THREE.CylinderGeometry(0.18, 0.18, 0.7, 8), bx - 7.6 + (k % 3) * 1.6, py + 0.35, bz - 1.6 + Math.floor(k / 3) * 1.6, [0.66, 0.4, 0.3]);
      const fl = stoneBox(5.2, 0.2, 5.2); fl.userData.box = null; add(fl, bx - 6, py + 0.8, bz, [0.82, 0.78, 0.7]); curFloors.push({ t: 'q', x: bx - 6, z: bz, hw: 2.6, hd: 2.6, c: 1, s: 0, y: py + 0.9 }); }
    for (let k = 0; k < towers; k++) { const sx = k & 1 ? 1 : -1, sz = k & 2 ? 1 : -1; add(stoneBox(7, h + 4, 7), tx + sx * (A + 2), py + (h + 4) / 2, tz + sz * (B + 2), PL, 0, C.earth); }
    if (id === 'machaerus') { add(new THREE.CylinderGeometry(7, 7.4, h + 6, 24), tx, py + (h + 6) / 2, tz + B + 12, PL); curCols.push({ t: 'c', x: tx, z: tz + B + 12, r: 7 }); } // the round east tower
    add(new THREE.CylinderGeometry(0.8, 0.8, 0.4, 14), tx - 3, py + 0.2, tz + 2, C.ashlar); add(new THREE.CylinderGeometry(0.5, 0.5, 0.42, 12), tx - 3, py + 0.21, tz + 2, DARK);
    return grp;
  }
  // Judean village of the 1st century, after excavated rural sites (Qiryat Sefer, Khirbet Badd Isa, Gamla, Kefar Hananya):
  // family compounds of fieldstone rooms round a shared courtyard, flat beam-and-earth roofs with a parapet (Deut. 22:8),
  // an outside stair to the roof, a bread oven (tabun) and a cistern in the yard; lanes between compounds follow the contour;
  // at the edge a threshing floor and an olive press. Each compound holds about three households.
  // Greek and Roman towns (Sebaste, Antipatris, Lydda's gentile quarter...) use the same compounds with tiled gable roofs
  // and lime-washed walls, a market square with a stoa, and, for a town, a circuit wall with towers.
  // Jericho, Tell es-Samarat (Netzer): a 315 x 85 m race course running north-south, closed by walls, with a theatre at its
  // north end whose cavea faces the track, and behind it on an artificial mound a large peristyle building (70 x 70 m).
  function buildHippodrome(grp, add, ring, H, cx, cz) {
    const lowAt = (pts) => { let hi = -1e9; for (const [x, z] of pts) { const y = H(x, z); if (y == null) return null; hi = Math.max(hi, y); } return hi; }; // levelled at its highest ground
    const sx = cx - 13 - 157.5, pts = []; for (let i = 0; i <= 6; i++) for (const v of [-42, 0, 42]) pts.push([sx - 157 + i * 52, cz + v]);
    const y0 = lowAt(pts); if (y0 == null) return null;
    const SAND = [0.58, 0.48, 0.34], WALL = C.ashlar, LIME = C.lime;
    const fl = add(stoneBox(315, 1.2, 85), sx, y0 - 0.3, cz, SAND); fl.userData.soil = true; // the track
    curFloors.push({ t: 'q', x: sx, z: cz, hw: 157.5, hd: 42.5, c: 1, s: 0, y: y0 + 0.3 });
    for (const sd of [-1, 1]) add(stoneBox(315, 4, 1.6), sx, y0 + 2, cz + sd * 43.3, WALL); // long walls
    for (const sd of [-1, 1]) add(stoneBox(1.6, 4, 37), sx - 158.3, y0 + 2, cz + sd * 24.5, WALL); // south wall with the gate
    add(stoneBox(1.4, 0.9, 200), sx, y0 + 0.75, cz, LIME); // the spina down the middle
    for (const u of [-100, 100]) add(new THREE.CylinderGeometry(0.9, 1.1, 4.5, 12), sx + u, y0 + 2.6, cz, LIME); // turning posts
    for (let k = 0; k < 12; k++) ring(13 + k * 2.1, 13 + (k + 1) * 2.1, -Math.PI / 2, Math.PI / 2, y0, 0.75 * (k + 1), LIME); // the cavea
    ring(13 + 12 * 2.1, 13 + 12 * 2.1 + 1.4, -Math.PI / 2, Math.PI / 2, y0, 9 + 2.2, WALL); // back wall of the cavea
    const orch = add(stoneBox(26, 0.4, 26), cx + 0.5, y0 + 0.05, cz, [0.82, 0.78, 0.7]); orch.geometry.userData.box = null;
    // the artificial mound and the building on it
    const mx = cx + 13 + 27 + 2 + 38, top = y0 + 8;
    const mound = add(stoneBox(78, 8.4, 78), mx, y0 + 3.8, cz, C.earth); mound.userData.soil = true;
    for (const [u, v, w, d] of [[0, -34, 70, 1.4], [0, 34, 70, 1.4], [34, 0, 1.4, 66.6], [-34, -21, 1.4, 25], [-34, 21, 1.4, 25]]) add(stoneBox(w, 6, d), mx + u, top + 3, cz + v, WALL, 0, C.earth);
    for (const [u, v, w, d] of [[0, -27, 54, 12], [0, 27, 54, 12], [27, 0, 12, 42]]) { const r = add(stoneBox(w, 0.35, d), mx + u, top + 6, cz + v, C.earth); r.geometry.userData.box = null; } // roofed wings
    for (let k = -4; k <= 4; k++) for (const [u, v] of [[k * 4.2, -19], [k * 4.2, 19], [-19, k * 4.2], [19, k * 4.2]]) add(new THREE.CylinderGeometry(0.4, 0.46, 5.4, 10), mx + u, top + 2.7, cz + v, LIME); // peristyle
    return grp;
  }
  // The royal balsam (opobalsamum) groves of Jericho: low shrubs in straight rows watered by stone channels, a fenced
  // estate with a guard's hut (Josephus War 4.469, Pliny NH 12.111).
  function buildBalsam(grp, add, H, cx, cz) {
    const plants = grp.userData.plants = [], CH = [0.66, 0.6, 0.5];
    const L = 150, Wd = 90;
    for (let r = -Wd / 2; r <= Wd / 2; r += 3.2) {
      if (Math.round((r + Wd / 2) / 3.2) % 4 === 0) { // a feeding channel between bands of rows
        for (let u = -L / 2; u < L / 2; u += 10) { const y = H(cx + u + 5, cz + r - 1.6); if (y == null) continue; const g = stoneBox(10.1, 0.5, 0.7); g.userData.box = null; add(g, cx + u + 5, y - 0.05, cz + r - 1.6, CH); }
      }
      for (let u = -L / 2; u <= L / 2; u += 2.3) { const x = cx + u, z = cz + r, y = H(x, z); if (y == null) continue;
        plants.push([3, (Math.abs(Math.round(u * 7 + r * 3)) % 3), x, y, z, 0.75 + rnd(Math.round(u * 10), Math.round(r * 10)) * 0.3, rnd(Math.round(r), Math.round(u)) * 6.28]); }
    }
    for (const [u, v, w, d] of [[0, -Wd / 2 - 3, L + 8, 0.7], [0, Wd / 2 + 3, L + 8, 0.7], [-L / 2 - 4, 0, 0.7, Wd + 6], [L / 2 + 4, -Wd / 4 - 6, 0.7, Wd / 2 - 3], [L / 2 + 4, Wd / 4 + 6, 0.7, Wd / 2 - 3]]) {
      const y = H(cx + u, cz + v); if (y == null) continue; add(stoneBox(w, 1.5, d), cx + u, y + 0.55, cz + v, C.field); }
    const hy = H(cx + L / 2 + 9, cz); if (hy != null) { add(stoneBox(4, 2.8, 4), cx + L / 2 + 9, hy + 1.3, cz, C.field, 0, C.earth); add(stoneBox(0.08, 1.8, 0.9), cx + L / 2 + 6.96, hy + 0.9, cz, [0.14, 0.11, 0.08]); }
    return grp;
  }
  // The ring of rock-cut tombs round Jerusalem and the north-west tower. A court cut down into bedrock is shown as rock
  // mass standing round a court at ground level, which reads the same from inside it.
  const BED = [0.66, 0.6, 0.5], DRESS = [0.82, 0.77, 0.66], HOLE = [0.12, 0.1, 0.08];
  const rotXZ = (cx, cz, r) => { const cs = Math.cos(r), sn = Math.sin(r); return (u, v) => [cx + u * cs + v * sn, cz - u * sn + v * cs]; };
  function rockCourt(add, W, w, d, h, y0, rot, open) { // four rock masses round a w x d court; open: which side has the way in ('s' / 'e')
    const t = 8;
    for (const [u, v, ww, dd, side] of [[0, -d / 2 - t / 2, w + 2 * t, t, 'w'], [0, d / 2 + t / 2, w + 2 * t, t, 'e'], [-w / 2 - t / 2, 0, t, d, 's'], [w / 2 + t / 2, 0, t, d, 'n']]) {
      if (side === open) { const half = (side === 'e' || side === 'w' ? ww : dd) / 2 - 2.5;
        for (const sg of [-1, 1]) { const [x, z] = side === 'e' || side === 'w' ? W(u + sg * (half / 2 + 2.5), v) : W(u, v + sg * (half / 2 + 2.5));
          add(stoneBox(side === 'e' || side === 'w' ? half : ww, h, side === 'e' || side === 'w' ? dd : half), x, y0 + h / 2 - 0.5, z, BED, rot).userData.soil = true; }
        continue; }
      const [x, z] = W(u, v); add(stoneBox(ww, h, dd), x, y0 + h / 2 - 0.5, z, BED, rot).userData.soil = true;
    }
  }
  function pyramid(add, x, y, z, b, h, c, rot = 0) { const g = new THREE.ConeGeometry(b * 0.7071, h, 4); g.rotateY(Math.PI / 4); add(g, x, y + h / 2, z, c, rot); }
  function facade(add, W, rot, u, v, w, h, y0, cols, frieze = true) { // a dressed porch face on the rock, with columns in antis and a low door
    const [x, z] = W(u, v); add(stoneBox(0.6, h, w), x, y0 + h / 2, z, DRESS, rot);
    if (frieze) { const [fx, fz] = W(u - 0.35, v); const f = stoneBox(0.3, 1.1, w); f.userData.box = null; add(f, fx, y0 + h - 0.9, fz, [0.74, 0.69, 0.58], rot); }
    for (let k = 0; k < cols; k++) { const [px, pz] = W(u - 1.2, v - w / 2 + (k + 1) * w / (cols + 1)); add(new THREE.CylinderGeometry(0.45, 0.5, h - 1.6, 14), px, y0 + (h - 1.6) / 2, pz, DRESS); }
    const [dx, dz] = W(u - 0.32, v); add(stoneBox(0.1, 1.1, 0.95), dx, y0 + 0.55, dz, HOLE, rot);
    const disc = new THREE.CylinderGeometry(0.75, 0.75, 0.3, 22); disc.rotateZ(Math.PI / 2); const [rx, rz] = W(u - 0.5, v + 1.3); add(disc, rx, y0 + 0.75, rz, DRESS, rot);
  }
  const stall = (add, x, y, z, rot, goods) => { // a market stall: posts, a cloth awning, a stone counter and its wares
    const W = rotXZ(x, z, rot);
    for (const [u, v] of [[-1.3, -1.6], [-1.3, 1.6], [1.3, -1.6], [1.3, 1.6]]) { const [px, pz] = W(u, v); add(new THREE.CylinderGeometry(0.07, 0.08, 2.5, 6), px, y + 1.25, pz, [0.36, 0.27, 0.19]); }
    const aw = new THREE.BoxGeometry(3.0, 0.04, 3.6); const m = add(aw, x, y + 2.5, z, [[0.62, 0.5, 0.33], [0.55, 0.36, 0.26], [0.7, 0.64, 0.5]][Math.abs(Math.round(x + z)) % 3], rot); m.userData.cloth = true;
    const [tx, tz] = W(-0.6, 0); const t = stoneBox(1.0, 0.85, 3.0); t.userData.box = null; add(t, tx, y + 0.42, tz, [0.76, 0.71, 0.6], rot);
    for (let k = 0; k < 5; k++) { const [gx, gz] = W(0.5 + (k % 2) * 0.55, -1.2 + k * 0.6);
      if (goods === 'jars') add(new THREE.CylinderGeometry(0.18, 0.12, 0.6, 10), gx, y + 0.3, gz, [0.66, 0.42, 0.28]);
      else if (goods === 'wood') { const g = new THREE.CylinderGeometry(0.1, 0.1, 2.2, 6); g.rotateZ(Math.PI / 2); for (let j = 0; j < 3; j++) add(g, gx, y + 0.12 + j * 0.2, gz + j * 0.05, [0.42, 0.3, 0.2], rot); }
      else { const g = new THREE.SphereGeometry(0.35, 10, 7); g.scale(1, 0.75, 1); add(g, gx, y + 0.27, gz, [[0.9, 0.86, 0.78], [0.42, 0.3, 0.45], [0.7, 0.2, 0.15]][k % 3]); } }
  };
  const CITY = {
    // Gat Shemanim ("oil press") at the foot of the Mount of Olives: a crushing basin with its upright stone wheel, and a
    // lever-and-weights press of the Second Temple type (like the presses at Gamla and Qedumim): a pressing bed with
    // stacked rope baskets, a long beam anchored in a niche in the wall, stone weights hung from its free end, a vat.
    gatshemanim(grp, add, H, cx, cz) { const y = H(cx, cz); if (y == null) return null;
      const ST = [0.7, 0.64, 0.55], WOOD = [0.38, 0.28, 0.19], DARK = [0.12, 0.09, 0.07];
      const fl = stoneBox(12, 1.4, 9); fl.userData.box = null; add(fl, cx, y - 0.65, cz, [0.66, 0.6, 0.5]);
      for (const [u, v, w, d] of [[-6, 0, 0.8, 9], [0, 4.5, 12, 0.8], [-4.5, -4.5, 3, 0.8]]) add(stoneBox(w, 1.6, d), cx + u, y + 0.8, cz + v, ST);
      // crushing basin and wheel
      const bx = cx + 2.5, bz = cz - 1.5;
      add(new THREE.CylinderGeometry(1.3, 1.4, 0.75, 24), bx, y + 0.37, bz, ST);
      add(new THREE.CylinderGeometry(1.0, 1.0, 0.06, 20), bx, y + 0.76, bz, [0.3, 0.26, 0.16]);
      add(new THREE.CylinderGeometry(0.12, 0.12, 1.4, 8), bx, y + 1.1, bz, WOOD);
      { const w = new THREE.CylinderGeometry(0.65, 0.65, 0.34, 20); w.rotateX(Math.PI / 2); add(w, bx + 0.55, y + 1.42, bz, ST);
        const ax = new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6); ax.rotateZ(Math.PI / 2); add(ax, bx + 0.4, y + 1.42, bz, WOOD); }
      // pressing bed, baskets, collecting vat
      const px = cx - 2, pz = cz + 0.5;
      add(stoneBox(1.8, 0.5, 1.8), px, y + 0.25, pz, ST);
      for (let k = 0; k < 4; k++) add(new THREE.CylinderGeometry(0.6, 0.62, 0.16, 16), px, y + 0.58 + k * 0.17, pz, [0.5, 0.4, 0.24]);
      add(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 16), px + 1.6, y + 0.02, pz, DARK);
      add(stoneBox(0.6, 0.12, 0.25), px + 1.1, y + 0.3, pz, ST);
      // lever beam from a niche in the west wall over the baskets to the weights
      { const L = 7.5, b = new THREE.BoxGeometry(L, 0.32, 0.32); add(b, cx - 5.4 + L / 2, y + 1.45, pz, WOOD).userData.box = null;
        add(stoneBox(0.9, 0.6, 1.0), cx - 5.6, y + 1.65, pz, DARK).userData.box = null;
        const ex = cx - 5.4 + L - 0.3;
        for (const s2 of [-0.35, 0.35]) { add(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 4), ex, y + 0.95, pz + s2, [0.6, 0.52, 0.36]);
          add(new THREE.CylinderGeometry(0.32, 0.36, 0.5, 14), ex, y + 0.3, pz + s2, ST); } }
      for (let k = 0; k < 5; k++) add(new THREE.CylinderGeometry(0.2, 0.14, 0.7, 10), cx - 4.8 + k * 0.5, y + 0.35, cz - 3.6, [0.66, 0.42, 0.28]);
      grp.userData.plants = [];
      for (let k = 0; k < 14; k++) { const a = k * 2.4, r = 11 + (k % 4) * 6, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, g = H(x, z); if (g != null) grp.userData.plants.push([0, k % 3, x, g, z, 0.8 + (k % 3) * 0.15, a]); }
      grp.userData.kit = { court: [cx - 6, cz] };
      return grp; },
    // En Rogel, where the Kidron meets the Hinnom: the spring of Joab's well, its shaft with a stone curb and a wooden
    // frame for the rope, a watering trough and a small paved apron.
    enrogel(grp, add, H, cx, cz) { const y = H(cx, cz); if (y == null) return null;
      const ST = [0.74, 0.68, 0.58], WOOD = [0.38, 0.28, 0.19];
      const pv = stoneBox(8, 1.4, 8); pv.userData.box = null; add(pv, cx, y - 0.65, cz, [0.72, 0.67, 0.58]);
      add(new THREE.CylinderGeometry(1.3, 1.35, 0.8, 24, 1, true), cx, y + 0.4, cz, ST); curCols.push({ t: 'c', x: cx, z: cz, r: 1.3 });
      { const rim = new THREE.RingGeometry(0.9, 1.3, 24); rim.rotateX(-Math.PI / 2); add(rim, cx, y + 0.8, cz, ST).userData.box = null; }
      add(new THREE.CylinderGeometry(0.9, 0.9, 0.7, 20, 1, true), cx, y + 0.45, cz, [0.4, 0.36, 0.3]);
      add(new THREE.CylinderGeometry(0.88, 0.88, 0.02, 20), cx, y - 0.3, cz, C.water);
      for (const s2 of [-1, 1]) add(new THREE.CylinderGeometry(0.08, 0.1, 2.2, 6), cx, y + 1.1, cz + s2 * 1.5, WOOD);
      { const bm = new THREE.CylinderGeometry(0.07, 0.07, 3.3, 6); bm.rotateX(Math.PI / 2); add(bm, cx, y + 2.15, cz, WOOD);
        add(new THREE.CylinderGeometry(0.012, 0.012, 2.4, 4), cx, y + 0.95, cz, [0.6, 0.52, 0.36]); }
      add(stoneBox(3.2, 0.6, 0.8), cx + 2.6, y + 0.3, cz, ST);
      add(stoneBox(2.9, 0.02, 0.5), cx + 2.6, y + 0.56, cz, C.water).userData.box = null;
      for (let k = 0; k < 3; k++) add(new THREE.CylinderGeometry(0.2, 0.14, 0.7, 10), cx - 2.2, y + 0.35, cz - 1 + k * 0.6, [0.66, 0.42, 0.28]);
      grp.userData.kit = { court: [cx + 3, cz + 2.5] };
      return grp; },
    // The Xystus: a paved square with porticoes in the upper city, facing the bridge to the Temple Mount; Agrippa II
    // spoke to the people from here in 66 (War 2.344). Estimated placement.
    xystus(grp, add, H, cx, cz) { const y = H(cx, cz); if (y == null) return null;
      const pv = stoneBox(30, 0.4, 30); pv.userData.box = null; add(pv, cx, y - 0.12, cz, [0.82, 0.78, 0.68]);
      for (const [u, v, w, d, cu, cv] of [[13, 0, 4, 30, 11, 0], [0, -13, 30, 4, 0, -11], [-13, 0, 4, 30, -11, 0]]) {
        add(stoneBox(u ? 0.8 : w, 6, u ? d : 0.8), cx + u + Math.sign(u) * 1.6, y + 3, cz + v + Math.sign(v) * 1.6, C.ashlar); // back wall
        const rf = stoneBox(u ? 4.6 : w, 0.35, u ? d : 4.6); rf.userData.box = null; add(rf, cx + u, y + 5.6, cz + v, C.earth);
        for (let k = -4; k <= 4; k++) add(new THREE.CylinderGeometry(0.32, 0.36, 5.4, 12), cx + (u ? cu : k * 3.2), y + 2.7, cz + (u ? k * 3.2 : cv), C.lime);
      }
      return grp; },
    // The public archive and council house: a closed hall that held the debt bonds, burnt in Av 66 (War 2.427).
    archive(grp, add, H, cx, cz) { const y = H(cx, cz); if (y == null) return null;
      for (const [u, v, w, d] of [[0, -7, 20, 0.9], [0, 7, 20, 0.9], [9.6, 0, 0.9, 13.1], [-9.6, -4.4, 0.9, 4.3], [-9.6, 4.4, 0.9, 4.3]]) add(stoneBox(w, 7, d), cx + u, y + 3.5, cz + v, C.ashlar, 0, C.earth);
      const rf = stoneBox(20.4, 0.4, 14.6); rf.userData.box = null; add(rf, cx, y + 7, cz, C.earth);
      for (let k = -2; k <= 2; k++) add(new THREE.CylinderGeometry(0.35, 0.4, 7, 12), cx + k * 3.6, y + 3.5, cz, C.lime);
      for (let k = 0; k < 5; k++) { const sh = stoneBox(0.5, 2.6, 2.2); sh.userData.box = null; add(sh, cx + 8.9, y + 1.3, cz - 5.2 + k * 2.6, [0.4, 0.3, 0.2]); } // shelves of documents
      for (let k = 0; k < 3; k++) { const st = stoneBox(1.2, 0.3, 4); st.userData.box = null; add(st, cx - 10.6 - k * 1.2, y - 0.1 - k * 0.3, cz, C.ashlar); }
      return grp; },
    // The Theodotos synagogue in the City of David: "for reading the Law and teaching the commandments, and the
    // guest-house and rooms and water installations for those who need them from abroad". Building not found; plan
    // follows first-century halls (benches, columns) with a hostel wing, a stepped bath and a cistern.
    theodotos(grp, add, H, cx, cz) { const y = H(cx, cz); if (y == null) return null;
      for (const [u, v, w, d] of [[0, -6, 13, 0.8], [0, 6, 13, 0.8], [-6.1, 0, 0.8, 11.2], [6.1, -3.6, 0.8, 4], [6.1, 3.6, 0.8, 4]]) add(stoneBox(w, 5, d), cx + u, y + 2.5, cz + v, C.field, 0, C.earth);
      for (let k = 0; k < 2; k++) for (const sd of [-1, 1]) { const b = stoneBox(11, 0.45, 0.5); b.userData.box = null; add(b, cx - 0.3, y + 0.2 + k * 0.45, cz + sd * (5.1 - k * 0.5), C.ashlar); }
      for (const sd of [-1, 1]) for (const u of [-3, 0, 3]) add(new THREE.CylinderGeometry(0.3, 0.34, 5, 10), cx + u, y + 2.5, cz + sd * 2.6, C.ashlar);
      const rf = stoneBox(13.4, 0.35, 12.6); rf.userData.box = null; add(rf, cx, y + 5, cz, C.earth);
      for (let k = 0; k < 4; k++) add(stoneBox(3.6, 3, 3.6), cx - 4.5 + k * 3.8, y + 1.5, cz - 9.4, C.field, 0, C.earth); // guest rooms
      for (let k = 0; k < 4; k++) add(stoneBox(0.9, 1.9, 0.08), cx - 4.5 + k * 3.8, y + 0.95, cz - 7.56, HOLE);
      const mx = cx + 9, mz = cz + 4; for (const [u, v, w, d] of [[0, -1.6, 3.4, 0.4], [0, 1.6, 3.4, 0.4], [1.5, 0, 0.4, 3.2]]) { const g = stoneBox(w, 0.7, d); g.userData.box = null; add(g, mx + u, y + 0.3, mz + v, [0.86, 0.8, 0.68]); }
      add(stoneBox(2.6, 0.05, 2.8), mx - 0.2, y + 0.02, mz, HOLE); add(new THREE.CylinderGeometry(0.55, 0.6, 0.6, 14), cx + 9, y + 0.3, cz - 3, C.ashlar);
      const pl = stoneBox(0.15, 0.7, 1.1); pl.userData.box = null; add(pl, cx + 6.6, y + 2.2, cz - 2.4, [0.9, 0.88, 0.82]); // the Greek dedication stone
      return grp; },
    // The Hasmonean palace, Agrippa II and Berenice's residence above the Xystus, looking over to the Temple (Ant. 20.189-190);
    // burnt in Av 66 (War 2.426). Estimated: a two-storey block round a colonnaded court, a dining room raised as a tower.
    hasmonean(grp, add, H, cx, cz) { const y = H(cx, cz); if (y == null) return null;
      for (const [u, v, w, d] of [[0, -13, 34, 1.2], [0, 13, 34, 1.2], [-16.4, 0, 1.2, 24.8], [16.4, -8, 1.2, 9], [16.4, 8, 1.2, 9]]) add(stoneBox(w, 9, d), cx + u, y + 4.5, cz + v, C.ashlar, 0, C.earth);
      for (const [u, v, w, d] of [[0, -9, 26, 0.8], [0, 9, 26, 0.8], [-12.6, 0, 0.8, 17], [12.6, -5, 0.8, 7], [12.6, 5, 0.8, 7]]) add(stoneBox(w, 9, d), cx + u, y + 4.5, cz + v, C.lime);
      for (const [u, v, w, d] of [[0, -11, 33, 4.8], [0, 11, 33, 4.8], [-14.5, 0, 4.4, 17.4]]) { const r = stoneBox(w, 0.35, d); r.userData.box = null; add(r, cx + u, y + 9, cz + v, C.earth); const f = stoneBox(w, 0.3, d); f.userData.box = null; add(f, cx + u, y + 4.5, cz + v, C.earth); }
      for (let k = -2; k <= 2; k++) for (const sd of [-1, 1]) add(new THREE.CylinderGeometry(0.35, 0.4, 4.4, 12), cx + k * 4.4, y + 2.2, cz + sd * 6.4, C.lime);
      add(stoneBox(9, 5, 9), cx - 11, y + 11.5, cz - 7, C.ashlar, 0, C.earth); // the raised dining room that overlooked the Temple courts
      const pv = stoneBox(24, 0.3, 16); pv.userData.box = null; add(pv, cx, y - 0.1, cz, [0.82, 0.78, 0.68]);
      return grp; },
    upmarket(grp, add, H, cx, cz) { // the upper market, where Florus' troops killed the crowd in Iyar 66 (War 2.305). Estimated.
      for (let k = 0; k < 8; k++) { const x = cx + (k % 4 - 1.5) * 5.5, z = cz + (k < 4 ? -4 : 4), y = H(x, z); if (y != null) stall(add, x, y, z, k < 4 ? 0 : Math.PI, 'jars'); } return grp; },
    woodmarket(grp, add, H, cx, cz) { // the timber market in Bezetha, burnt by Cestius in Tishrei 66 (War 2.530). Estimated.
      for (let k = 0; k < 6; k++) { const x = cx + (k % 3 - 1) * 6, z = cz + (k < 3 ? -4 : 4), y = H(x, z); if (y != null) stall(add, x, y, z, k < 3 ? 0 : Math.PI, 'wood'); }
      for (let j = 0; j < 3; j++) { const y = H(cx + 12, cz + j * 3 - 3); if (y == null) continue; const g = new THREE.CylinderGeometry(0.15, 0.15, 5, 8); g.rotateX(Math.PI / 2);
        for (let r = 0; r < 4; r++) for (let c = 0; c < 5 - r; c++) add(g, cx + 12 + (c - 2 + r / 2) * 0.32, y + 0.15 + r * 0.28, cz + j * 3 - 3, [0.45, 0.32, 0.2]); }
      return grp; },
    woolmarket(grp, add, H, cx, cz) { // the wool market of the new city (War 5.331). Estimated.
      for (let k = 0; k < 6; k++) { const x = cx + (k % 3 - 1) * 6, z = cz + (k < 3 ? -4 : 4), y = H(x, z); if (y != null) stall(add, x, y, z, k < 3 ? 0 : Math.PI, 'wool'); } return grp; },
  };
  const TOMBS = {

    // The Kidron monuments (Avigad 1954), cut from the east bank facing the Temple Mount, north to south:
    // Absalom's Pillar: a rock cube 6.8 m square with engaged Ionic columns, a Doric frieze and an Egyptian cornice, then a
    // built square attic, a round drum and a concave cone ending in a lotus, about 20 m in all; the Bene Hezir tomb: a porch
    // of two Doric columns between antae under a Doric frieze, cut in the cliff; Zechariah's tomb: a monolith cube 5.2 m
    // square with Ionic columns and a cavetto cornice under a pyramid. All three stand free in courts cut round them.
    kidron_tombs(grp, add, H, cx, cz) { const BX = (w, h, d, x, y, z, c, soil) => { const m = add(stoneBox(w, h, d), x, y + h / 2, z, c); if (soil) m.userData.soil = true; return m; };
      const col = (x, y, z, r, h) => add(new THREE.CylinderGeometry(r * 0.92, r, h, 12), x, y + h / 2, z, DRESS);
      const cornice = (x, y, z, w) => { const g = new THREE.CylinderGeometry(w * 0.76, w * 0.62, 0.9, 4, 1); g.rotateY(Math.PI / 4); add(g, x, y + 0.45, z, DRESS); };
      const g0 = (x, z) => H(x, z) ?? -60;
      const cube = (x, z, w, h, y) => { // a monolith cube with two Ionic half-columns on each face and quarter columns at the corners
        BX(w - 0.5, h, w - 0.5, x, y, z, DRESS);
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const f of [-0.2, 0.2]) col(x + a * (w / 2 - 0.3) + b * f * w, y, z + b * (w / 2 - 0.3) + a * f * w, 0.32, h);
        for (const a of [-1, 1]) for (const b of [-1, 1]) BX(0.7, h, 0.7, x + a * (w / 2 - 0.35), y, z + b * (w / 2 - 0.35), DRESS);
        BX(w, 0.85, w, x, y + h, z, [0.76, 0.71, 0.6]); cornice(x, y + h + 0.85, z, w); return y + h + 1.75; };
      // Absalom's Pillar
      { const x = cx + 42, z = cz - 2, y = g0(x, z) - 0.5; let t = cube(x, z, 6.8, 5.4, y);
        BX(5.6, 2.2, 5.6, x, t, z, C.ashlar); t += 2.2;
        add(new THREE.CylinderGeometry(2.45, 2.45, 1.2, 24), x, t + 0.6, z, C.ashlar); add(new THREE.TorusGeometry(2.45, 0.16, 6, 24).rotateX(Math.PI / 2), x, t + 1.2, z, DRESS); t += 1.2;
        const prof = []; for (let i = 0; i <= 10; i++) { const k = i / 10; prof.push(new THREE.Vector2(0.25 + 2.2 * Math.pow(1 - k, 1.8), k * 6.6)); }
        add(new THREE.LatheGeometry(prof, 20), x, t, z, C.ashlar); add(new THREE.SphereGeometry(0.45, 10, 6), x, t + 6.9, z, DRESS);
        add(new THREE.ConeGeometry(0.3, 1.1, 8), x, t + 7.7, z, DRESS);
        // the court cut round it: rock left standing behind (east) and at both sides
        BX(16, 8, 4, x, g0(x, z + 7) - 1, z + 7, BED, true); for (const s of [-1, 1]) BX(4, 7, 10, x + s * 7, g0(x + s * 7, z + 2) - 1, z + 2, BED, true); }
      // Bene Hezir: the porch cut into the cliff
      { const x = cx, z = cz, y = g0(x, z - 2);
        BX(20, 11, 10, x, g0(x, z + 6) - 1.5, z + 6, BED, true);
        BX(10.4, 6.6, 0.4, x, y, z + 0.8, HOLE); // the dark porch behind the columns
        for (const s of [-1, 1]) BX(1.3, 6, 2, x + s * 4.5, y, z, DRESS); // antae
        for (const s of [-1, 1]) col(x + s * 1.45, y, z, 0.45, 5.0);
        BX(10.6, 0.8, 2.2, x, y + 5.0, z, DRESS); BX(10.6, 0.8, 2.1, x, y + 5.8, z, [0.76, 0.71, 0.6]);
        for (let i = -6; i <= 6; i++) BX(0.38, 0.62, 0.12, x + i * 0.8, y + 5.88, z - 1.06, DRESS); // triglyphs
        BX(11, 0.35, 2.5, x, y + 6.6, z, DRESS); }
      // Zechariah's tomb
      { const x = cx - 19, z = cz - 1, y = g0(x, z) - 0.4; const t = cube(x, z, 5.2, 4.9, y);
        add(new THREE.ConeGeometry(5.2 * 0.7071, 4.3, 4).rotateY(Math.PI / 4), x, t + 2.15, z, DRESS);
        BX(14, 9, 4, x, g0(x, z + 6) - 1, z + 6, BED, true); for (const s of [-1, 1]) BX(3, 8, 9, x + s * 5.6, g0(x + s * 5.6, z + 2) - 1, z + 2, BED, true); }
      return grp; },
    // Tomb of Queen Helena of Adiabene (Tombs of the Kings): a broad stair, a court 27 x 26 m cut 8.5 m into the rock,
    // a vestibule 27.5 m wide behind two columns under a frieze of grapes, a rolling stone; three pyramids above (Ant. 20.95).
    helena_tomb(grp, add, H, cx, cz, y0) { const rot = 0, W = rotXZ(cx, cz, rot);
      rockCourt(add, W, 27, 26, 8.5, y0, rot, 's');
      for (let k = 0; k < 10; k++) { const [x, z] = W(-13.5 - 2 - k * 1.2, 0); const g = stoneBox(1.2, 0.35, 9); g.userData.box = null; add(g, x, y0 - 0.1, z, DRESS, rot); } // the stair
      facade(add, W, rot, 13.5 - 0.3, 0, 27, 7.5, y0, 2); // the vestibule on the far (north) side faces south into the court
      const [vx, vz] = W(13.5 + 5, 0); add(stoneBox(10, 9, 31), vx, y0 + 4, vz, BED, rot).userData.soil = true;
      for (const v of [-9, 0, 9]) { const [px, pz] = W(13.5 + 8, v); pyramid(add, px, y0 + 8, pz, 7, 8, DRESS, rot); }
      return grp; },
    // Jason's Tomb (Rehavia, 1st c. BCE): an outer and an inner court, a porch with one Doric column, a pyramid on top.
    jason_tomb(grp, add, H, cx, cz, y0) { const rot = Math.PI / 2, W = rotXZ(cx, cz, rot);
      rockCourt(add, W, 10, 7, 4.5, y0, rot, 's');
      const [ox, oz] = W(-11, 0); for (const sd of [-1, 1]) { const [x, z] = W(-11, sd * 4.5); add(stoneBox(12, 2.2, 1.2), x, y0 + 0.6, z, BED, rot).userData.soil = true; }
      facade(add, W, rot, 5 - 0.3, 0, 7, 4, y0, 1, false);
      const [px, pz] = W(9.5, 0); add(stoneBox(9, 4.6, 9), px, y0 + 2.1, pz, BED, rot).userData.soil = true; pyramid(add, px, y0 + 4.4, pz, 6, 4.6, DRESS, rot);
      return grp; },
    // Nicanor's tomb on Mount Scopus: a court with a dressed facade, a family vault (the ossuary of the gate-donor).
    nicanor_tomb(grp, add, H, cx, cz, y0) { const rot = -Math.PI / 2, W = rotXZ(cx, cz, rot);
      rockCourt(add, W, 12, 9, 5, y0, rot, 's'); facade(add, W, rot, 6 - 0.3, 0, 9, 4.5, y0, 2); return grp; },
    // Sanhedria: a gabled facade with an acanthus pediment over a two-storey vault.
    sanhedria(grp, add, H, cx, cz, y0) { const rot = 0, W = rotXZ(cx, cz, rot);
      rockCourt(add, W, 13, 10, 6, y0, rot, 's'); facade(add, W, rot, 6.5 - 0.3, 0, 10, 5.4, y0, 0);
      const g = new THREE.CylinderGeometry(1, 1, 0.5, 3); g.rotateX(Math.PI / 2); g.rotateY(Math.PI / 2); g.scale(1, 1.2, 4.6); const [x, z] = W(6.1, 0); add(g, x, y0 + 5.6, z, DRESS, rot);
      return grp; },
    // Akeldama (Hinnom): burial caves with carved facades along the scarp of the southern slope.
    akeldama(grp, add, H, cx, cz, y0) {
      for (let k = 0; k < 4; k++) { const x = cx + (k - 1.5) * 4, z = cz - 24 + k * 15, y = H(x, z); if (y == null) continue;
        const W = rotXZ(x, z, 0); add(stoneBox(7, 6, 10), x + 3, y + 2.2, z, BED).userData.soil = true; facade(add, W, 0, -0.5, 0, 4.2, 3.4, y - 0.3, 0); }
      return grp; },
    // Psephinus tower: octagonal, 70 cubits high, at the north-west corner of the third wall, whose foundations
    // Agrippa I laid and left (War 5.147-155). Placement estimated.
    psephinus(grp, add, H, cx, cz, y0) {
      add(new THREE.CylinderGeometry(9.5, 10.2, 33, 8), cx, y0 + 16, cz, C.ashlar);
      add(new THREE.CylinderGeometry(10.4, 10.4, 1.2, 8), cx, y0 + 33, cz, C.ashlar);
      for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; add(stoneBox(1.2, 1.4, 1.2), cx + Math.sin(a) * 9.9, y0 + 34.3, cz + Math.cos(a) * 9.9, C.ashlar, a); }
      for (const [dx, dz, len, r] of [[0, 60, 100, 0], [-55, 0, 90, Math.PI / 2]]) { const x = cx + dx, z = cz + dz, y = H(x, z) ?? y0;
        add(stoneBox(dx ? 6 : len, 2.4, dx ? len : 6), x, y + 0.8, z, [0.74, 0.68, 0.56]); } // Agrippa's great foundation blocks
      return grp; },
  };
  function buildVillage(site, grp, add, H, cx, cz, n, wallC, greek = false) {
    const DARK = [0.14, 0.11, 0.08], CLAY = [0.6, 0.45, 0.33], WOOD = [0.36, 0.27, 0.19], ROOF = C.earth; if (greek) wallC = [0.88, 0.85, 0.78];
    const gx = (H(cx + 6, cz) ?? 0) - (H(cx - 6, cz) ?? 0), gz = (H(cx, cz + 6) ?? 0) - (H(cx, cz - 6) ?? 0), up = Math.atan2(gx, gz);
    const comps_ = [], plants = grp.userData.plants = grp.userData.plants || [], dry = (H(cx, cz) ?? 0) < -900; grp.userData.comps = comps_;
    const comps = Math.max(site.hamlet ? 1 : 3, Math.round(n / 3)), Rv = 11 * Math.sqrt(comps) + 14, placed = [];
    for (let i = 0, tries = 0; placed.length < comps && tries < comps * 16; tries++, i++) { const late = Math.max(0, tries / (comps * 8) - 1); // on steep ground the village spreads out to find level places
      const ang = rnd(i, 11) * Math.PI * 2, rr = Rv * (1 + late) * Math.sqrt(rnd(i, 12));
      const ox = cx + Math.cos(ang) * rr, oz = cz + Math.sin(ang) * rr;
      if (placed.some(([px, pz]) => Math.hypot(px - ox, pz - oz) < 21)) continue;
      const rot = up + (rnd(i, 13) - 0.5) * 0.35, cs = Math.cos(rot), sn = Math.sin(rot);
      const W = (u, v) => [ox + u * cs + v * sn, oz - u * sn + v * cs];
      const ys = [[-9, -6], [9, -6], [-9, 10], [9, 10], [0, 2]].map(([u, v]) => H(...W(u, v)));
      if (ys.some((y) => y == null)) continue;
      const lo = Math.min(...ys), hi = Math.max(...ys); if (hi - lo > (late ? 5.6 : 4.5) || (regions.onRoad && [[0, 0], [-7, -4], [7, -4], [-7, 7], [7, 7]].some(([u, v]) => regions.onRoad(...W(u, v), 5)))) continue;
      placed.push([ox, oz]);
      const g0 = lo - 0.2, yard = ys[4]; comps_.push({ x: ox, z: oz, r: rot, y: yard, i: comps_.length }); // country.js furnishes the yard
      if (!greek && rnd(i, 18) < 0.6) { const [tx, tz] = W(rnd(i, 19) < 0.5 ? -8.5 : 8.8, -5.6), ty = H(tx, tz); if (ty != null) plants.push([dry ? 2 : [7, 0, 7, 0, 5][i % 5], i % 3, tx, ty, tz, 0.75 + 0.35 * rnd(i, 20), i * 1.7]); } // the household's fig, olive or palm
      const box = (u, v, w, h, d, y, c, roof = null) => { const [x, z] = W(u, v); return add(stoneBox(w, h, d), x, y + h / 2, z, c, rot, roof); };
      const cyl = (u, v, r, h, y, c, seg = 10) => { const [x, z] = W(u, v); add(new THREE.CylinderGeometry(r, r * 1.05, h, seg), x, y + h / 2, z, c); };
      // rooms: a broad room across the back, a side wing, sometimes an upper room (aliyah)
      const rooms = [[0, 6.4, 10 + rnd(i, 14) * 2, 4.6], [-7.3, 0.6, 4.4, 7.2]];
      if (rnd(i, 15) < 0.65) rooms.push([7.3, 0.6, 4.4, 5.8]);
      const backH = 3.1 + (hi - lo) * 0.5;
      rooms.forEach(([u, v, w, d], k) => {
        const h = (k ? 2.9 : 3.1) + (yard - g0);
        box(u, v, w, h, d, g0, wallC, greek ? null : ROOF);
        if (greek) { const [x, z] = W(u, v), along = w >= d, L = (along ? w : d) + 0.4, S = (along ? d : w) + 0.5; // a tiled gable roof
          const gb = new THREE.CylinderGeometry(1, 1, L, 3); gb.rotateZ(Math.PI / 2); gb.rotateX(-Math.PI / 2); gb.scale(1, 0.32 * S, 0.58 * S); if (!along) gb.rotateY(Math.PI / 2); add(gb, x, g0 + h + 0.16 * S, z, C.tile, rot); }
        // parapet on the roof
        else for (const [pu, pv, pw, pd] of [[0, d / 2 - 0.15, w, 0.3], [0, -d / 2 + 0.15, w, 0.3], [-w / 2 + 0.15, 0, 0.3, d], [w / 2 - 0.15, 0, 0.3, d]]) box(u + pu, v + pv, pw, 0.45, pd, g0 + h, wallC);
        // doorway facing the yard, with a wooden lintel; roof beams show along the yard face
        const face = k === 0 ? [u, v - d / 2 - 0.03] : [u + (k === 1 ? w / 2 + 0.03 : -w / 2 - 0.03), v], dw = k === 0 ? [1.05, 0.08] : [0.08, 1.05];
        box(face[0], face[1], dw[0], 1.95, dw[1], yard, DARK);
        box(face[0], face[1] + (k === 0 ? -0.05 : 0), k === 0 ? 1.5 : 0.18, 0.22, k === 0 ? 0.18 : 1.5, yard + 1.95, WOOD);
        if (k === 0) for (let b = -w / 2 + 0.8; b < w / 2 - 0.5; b += 1.1) { const [x, z] = W(u + b, v - d / 2 - 0.15); const g = new THREE.CylinderGeometry(0.09, 0.09, 0.4, 6); g.rotateX(Math.PI / 2); add(g, x, g0 + h - 0.3, z, WOOD, rot); }
        // small high windows on the outer walls
        if (k === 0) for (const b of [-w / 4, w / 4]) box(u + b, v + d / 2 + 0.03, 0.35, 0.55, 0.08, g0 + h - 1.2, DARK);
      });
      if (!greek && rnd(i, 16) < 0.3) { // upper room over part of the broad room
        const h = 2.6; box(-2, 6.4, 5, h, 4.2, g0 + backH, wallC, ROOF);
        box(-2, 6.4 - 2.13, 0.9, 1.8, 0.08, g0 + backH, DARK);
      }
      // outside stair up the side wing to the roof
      if (!greek) for (let s = 0; s < 6; s++) box(-4.6, -2.6 + s * 0.55, 0.9, 0.5 * (s + 1) + (yard - g0), 0.55, g0, wallC);
      // yard wall with a gate on the downhill side
      const yw = 1.8 + (yard - g0);
      box(-5.6, -3.4, 3.6, yw, 0.55, g0, wallC); box(4.9, -3.4, 5, yw, 0.55, g0, wallC);
      if (rooms.length < 3) box(7.3, 0.6, 0.55, yw, 7, g0, wallC);
      // tabun oven, cistern mouth, storage jars
      if (greek) cyl(2.6 + rnd(i, 17), 0.5, 0.5, 0.65, yard, CLAY, 10);
      cyl(-1.5, 1.2, 0.55, 0.28, yard, C.ashlar, 12); cyl(-1.5, 1.2, 0.32, 0.3, yard + 0.01, DARK, 10);
      if (greek) for (let j = 0; j < 3; j++) cyl(4.4 + j * 0.55, 3.4, 0.22, 0.75, yard, CLAY, 8);
      // a yard floor of beaten earth so the courtyard reads as level
      { const flat = (u, v, w, h, d, y, c) => { const g = stoneBox(w, h, d), [x, z] = W(u, v); g.userData.box = null; return add(g, x, y + h / 2, z, c, rot); }; // no collider: it is walked on
        flat(0, 0.8, 9.6, 0.25 + (yard - g0), 7.8, g0, [0.5, 0.4, 0.29]).userData.soil = true;
        const top = yard + 0.25, [fx0, fz0] = W(0, 0.8), cu = Math.cos(rot), su = Math.sin(rot); curFloors.push({ t: 'q', x: fx0, z: fz0, hw: 4.8, hd: 3.9, c: cu, s: su, y: top });
        let k = 4, gx, gz, gy; for (let q = 0; q < 4; q++) { [gx, gz] = W(-0.7, -3.1 - k * 0.32); gy = H(gx, gz); if (gy != null) k = Math.max(1, Math.min(18, Math.ceil((top - gy) / 0.2))); }
        if (gy != null && top - gy > 0.2) { const run = 0.32, v0 = -3.1 - k * run, [ex, ez] = W(-0.7, -3.05); [gx, gz] = W(-0.7, v0); gy = Math.min(H(gx, gz) ?? gy, top - 0.1); // steps up to the gate
          curFloors.push({ t: 'r', x0: gx, z0: gz, y0: gy, x1: ex, z1: ez, y1: top, w: 2.6 });
          for (let j = 0; j < k; j++) { const y1 = gy + (top - gy) * (j + 1) / k; flat(-0.7 + 0.08 * (rnd(j, i) - 0.5), v0 + run * (j + 0.5), 2.5 + 0.2 * rnd(i, j), y1 - g0 + 0.6, run + 0.04, g0 - 0.6, wallC); } } }
    }
    if (greek) { // market square with a stoa along one side
      let ay = null, alo = 1e9; for (let u = -17; u <= 17; u += 8.5) for (let v = -13; v <= 13; v += 6.5) { const g = H(cx + u, cz + v); if (g != null) { ay = Math.max(ay ?? -1e9, g); alo = Math.min(alo, g); } }
      if (ay != null) { const th = ay - alo + 0.6; add(stoneBox(34, th, 26), cx, ay + 0.2 - th / 2, cz, [0.86, 0.82, 0.72]).userData.box = null; // levelled square on a stepped base
        curFloors.push({ t: 'q', x: cx, z: cz, hw: 17, hd: 13, c: 1, s: 0, y: ay + 0.2 });
        for (let k = -7; k <= 7; k++) add(new THREE.CylinderGeometry(0.32, 0.36, 5, 10), cx + 9, ay + 2.6, cz + k * 1.8, C.lime);
        add(stoneBox(6, 6, 28), cx + 13, ay + 3, cz, C.lime, 0, null); const rf = new THREE.CylinderGeometry(1, 1, 28.5, 3); rf.rotateZ(Math.PI / 2); rf.rotateX(-Math.PI / 2); rf.rotateY(Math.PI / 2); rf.scale(5.6, 1.9, 1); add(rf, cx + 11.5, ay + 6.95, cz, C.tile); }
    }
    if (n >= 100) { // town wall with square towers
      const NW = 48; let since = 0;
      for (let i = 0; i < NW; i++) { if (i % 12 === 3) continue; const a0 = i / NW * Math.PI * 2, a1 = (i + 1) / NW * Math.PI * 2, rr = Rv + 16;
        const x0 = cx + Math.cos(a0) * rr, z0 = cz + Math.sin(a0) * rr, x1 = cx + Math.cos(a1) * rr, z1 = cz + Math.sin(a1) * rr, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, g = H(mx, mz);
        if (g == null) continue; const L = Math.hypot(x1 - x0, z1 - z0), rt = Math.atan2(-(z1 - z0), x1 - x0);
        add(stoneBox(L + 0.6, 5, 1.5), mx, g + 2.3, mz, wallC, rt); since += L; if (since > 30) { since = 0; add(stoneBox(5.5, 7.5, 5.5), x0, (H(x0, z0) ?? g) + 3.5, z0, wallC, rt); } }
    }
    if (greek) return grp;
    // threshing floor and olive press at the edge of the village
    const ea = up + Math.PI, tx = cx + Math.sin(ea) * (Rv + 22), tz = cz + Math.cos(ea) * (Rv + 22), ty = H(tx, tz);
    if (ty != null) { // a round floor of packed earth edged with a low curb, sunk into the slope
      let tlo = ty, thi = ty; for (let a = 0; a < 8; a++) { const y = H(tx + Math.cos(a * 0.785) * 7, tz + Math.sin(a * 0.785) * 7); if (y != null) { tlo = Math.min(tlo, y); thi = Math.max(thi, y); } }
      if (thi - tlo < 2.5) { add(new THREE.CylinderGeometry(7, 7, thi - tlo + 0.6, 28), tx, (thi + tlo) / 2 - 0.1, tz, [0.74, 0.66, 0.5]);
        add(new THREE.CylinderGeometry(7.35, 7.35, thi - tlo + 0.75, 28, 1, true), tx, (thi + tlo) / 2 - 0.05, tz, wallC); } }
    const ox2 = cx + Math.sin(up + 1.6) * (Rv + 10), oz2 = cz + Math.cos(up + 1.6) * (Rv + 10), oy = H(ox2, oz2);
    if (oy != null) { // crushing basin (yam) with an upright crushing stone (memel)
      add(new THREE.CylinderGeometry(1.25, 1.35, 0.7, 20), ox2, oy + 0.3, oz2, C.ashlar);
      const ml = new THREE.CylinderGeometry(0.62, 0.62, 0.35, 18); ml.rotateZ(Math.PI / 2); add(ml, ox2, oy + 1.25, oz2, C.ashlar);
      add(new THREE.CylinderGeometry(0.09, 0.09, 2.6, 6), ox2, oy + 1.25, oz2, WOOD).rotation.z = Math.PI / 2;
    }
    // The village kit. Positions are polar round the village, so every village differs with its slope.
    const P = (ang, r) => { const x = cx + Math.sin(ang) * r, z = cz + Math.cos(ang) * r; return [x, z, H(x, z)]; };
    const ROCK = [0.7, 0.66, 0.58], FIELD = [0.42, 0.38, 0.31], who = site.people, kit = { comps: comps_ }; grp.userData.kit = kit;
    const flat = (x, z, r, top = false) => { let lo = 1e9, hi = -1e9; for (let a = 0; a < 6; a++) { const y = H(x + Math.cos(a) * r, z + Math.sin(a) * r); if (y == null) return null; lo = Math.min(lo, y); hi = Math.max(hi, y); } return hi - lo < 2.2 ? (top ? hi : lo) : null; };
    // Terraces: dry-stone retaining walls, each piece turned along the local contour of the real slope.
    const grad = (x, z) => { const a = H(x + 2, z), b = H(x - 2, z), c = H(x, z + 2), d = H(x, z - 2); return a == null || b == null || c == null || d == null ? null : [(a - b) / 4, (c - d) / 4]; };
    for (const r of [Rv + 30, Rv + 40, Rv + 50, Rv + 61, Rv + 73]) for (let k = -14; k <= 14; k++) {
      const a = ea + k * 0.075 + (r % 7) * 0.01, [x, z, y] = P(a, r); if (y == null) continue;
      const gr = grad(x, z); if (!gr) continue; const sl = Math.hypot(gr[0], gr[1]); if (sl < 0.07 || sl > 0.5) continue;
      const th = Math.atan2(-gr[0], -gr[1]); // local x runs along the contour
      const g = stoneBox(r * 0.075 + 0.6, 1.3, 0.7); g.userData.box = null; add(g, x, y - 0.3 + sl * 0.35, z, FIELD, th);
    }
    // The village olive grove, in loose rows on the slope above the houses (palms down in the Jordan valley).
    for (let a = -3; a <= 3; a++) for (let b = 0; b < (portable ? 3 : 5); b++) { const [x0, z0] = P(up, Rv + 18 + b * 8.5), x = x0 + Math.cos(up) * a * 8.5 + rnd(a * 7 + b, 31) * 2.4, z = z0 - Math.sin(up) * a * 8.5 + rnd(a * 5 + b, 32) * 2.4, y = H(x, z);
      if (y != null && rnd(a * 11 + b, 33) < 0.85) plants.push([dry ? 2 : 0, (a + b + 9) % 3, x, y, z, 0.7 + 0.4 * rnd(a + b * 9, 34), a * 2.1 + b, 1]); }
    // Field towers (shomerot) of dry stone among the plots.
    for (const [da, r] of [[0.7, Rv + 85], [-0.9, Rv + 70], [2.2, Rv + 95]]) { const [x, z] = P(ea + da, r), y = flat(x, z, 2.2); if (y == null || y < window.__seaAt(x, z) + 2) continue;
      add(new THREE.CylinderGeometry(1.9, 2.2, 3.6, 14), x, y + 1.7, z, FIELD); add(stoneBox(0.7, 1.2, 0.2), x + 2.05, y + 0.6, z, DARK); }
    // Wine press: a square treading floor draining by a channel into a collecting vat.
    { const [x, z] = P(ea - 1.25, Rv + 38), y = flat(x, z, 3.5, true); if (y != null) { kit.press = [x, z];
      add(stoneBox(4.6, 2.4, 4.6), x, y - 0.93, z, ROCK); add(stoneBox(4.0, 0.06, 4.0), x, y + 0.29, z, [0.4, 0.3, 0.26]);
      add(stoneBox(0.3, 0.3, 1.6), x + 3.0, y + 0.05, z, ROCK); add(new THREE.CylinderGeometry(1.0, 1.0, 0.4, 18), x + 4.3, y + 0.05, z, ROCK); add(new THREE.CylinderGeometry(0.85, 0.85, 0.06, 18), x + 4.3, y + 0.26, z, DARK); } }
    // Rock-cut family tomb with loculi (kokhim): a dressed facade cut into a scarp, low doorway, rolling stone.
    { let best = null; for (let k = 0; k < 60; k++) { const a = ea + 0.6 + k * 0.105, [x, z, y] = P(a, Rv + 35 + (k % 6) * 14); if (y == null) continue; const gr = grad(x, z); if (gr && (!best || Math.hypot(...gr) > best[3])) best = [x, z, y, Math.hypot(...gr), gr]; }
      if (best && best[3] > 0.2) { const [x, z, y, sl, gr] = best, rt = Math.atan2(-gr[0], -gr[1]); kit.tomb = [x, z]; // facade faces downhill
        const dn = [-gr[0] / sl, -gr[1] / sl], yUp = H(x - dn[0] * 3, z - dn[1] * 3) ?? y, yDn = H(x + dn[0] * 2, z + dn[1] * 2) ?? y;
        const hgt = Math.max(2.6, yUp - yDn + 2.2), rockC = [0.62, 0.57, 0.48];
        add(stoneBox(7, hgt, 4), x - dn[0] * 1.6, yDn - 0.6 + hgt / 2, z - dn[1] * 1.6, rockC, rt); // the scarp block
        add(stoneBox(3.2, 2.3, 0.3), x + dn[0] * 0.45, yDn + 0.55, z + dn[1] * 0.45, [0.78, 0.73, 0.63], rt); // dressed facade
        add(stoneBox(0.62, 0.72, 0.1), x + dn[0] * 0.62, yDn + 0.36, z + dn[1] * 0.62, DARK, rt);
        const disc = new THREE.CylinderGeometry(0.6, 0.6, 0.26, 20); disc.rotateX(Math.PI / 2); add(disc, x + dn[0] * 0.8 + dn[1] * 0.95, yDn + 0.6, z + dn[1] * 0.8 - dn[0] * 0.95, rockC, rt);
        add(stoneBox(4.5, 0.25, 2.4), x + dn[0] * 1.6, yDn - 0.05, z + dn[1] * 1.6, ROCK, rt); } } // forecourt
    // Kiln and tannery vats downwind, east of the houses.
    { const [x, z] = P(Math.PI / 2 + 0.25, Rv + 40), y = flat(x, z, 2.5); if (y != null) { kit.kiln = [x, z];
      const dome = new THREE.SphereGeometry(1.6, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2); add(dome, x, y, z, CLAY); add(stoneBox(0.6, 0.7, 0.1), x, y + 0.35, z - 1.58, DARK);
      for (let k = 0; k < 4; k++) { add(new THREE.CylinderGeometry(0.55, 0.6, 0.8, 12), x + 4 + (k % 2) * 1.4, y + 0.3, z - 1 + (k >> 1) * 1.4, CLAY); add(new THREE.CylinderGeometry(0.47, 0.47, 0.05, 12), x + 4 + (k % 2) * 1.4, y + 0.72, z - 1 + (k >> 1) * 1.4, [0.32, 0.26, 0.18]); } } }
    if (who === 'judean' || who === 'herodian') { // stepped ritual bath (mikveh) cut into the rock, a low wall round its mouth
      const [x, z] = P(up + 0.8, Rv + 6), y = flat(x, z, 2.2); if (y != null) { kit.mikveh = [x, z];
        for (const [u, v, w, d] of [[0, -1.6, 3.4, 0.4], [0, 1.6, 3.4, 0.4], [-1.5, 0, 0.4, 3.2]]) { const g = stoneBox(w, 0.7, d); g.userData.box = null; add(g, x + u, y + 0.3, z + v, [0.86, 0.8, 0.68]); }
        add(stoneBox(2.6, 0.05, 2.8), x + 0.2, y + 0.02, z, DARK); for (let k = 0; k < 4; k++) add(stoneBox(0.5, 0.06, 2.6), x - 0.8 + k * 0.5, y + 0.06 - k * 0.04 + 0.12, z, [0.82, 0.78, 0.7]); } }
    if (who === 'idumean') { // a dovecote tower with rows of nesting holes, as in the Shephelah
      let x, z, y = null; for (let k = 0; k < 10 && y == null; k++) { [x, z] = P(up - 0.6 - k * 0.4, Rv + 10 + (k % 3) * 8); y = flat(x, z, 2.5); } if (y != null) { kit.dove = [x, z]; add(new THREE.CylinderGeometry(2.2, 2.4, 6, 18), x, y + 2.9, z, wallC);
        for (let r = 0; r < 4; r++) for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + r * 0.3; add(stoneBox(0.16, 0.18, 0.08), x + Math.sin(a) * 2.21, y + 3.4 + r * 0.6, z + Math.cos(a) * 2.21, DARK, a); } } }
    if (n >= 40 && (who === 'judean' || who === 'samaritan')) { // assembly hall (synagogue): benches round the walls, columns inside.
      // Small villages follow Kiryat Sefer (9.6 x 9.6 m, four columns); big ones Gamla's plan (about 15 x 14 m, two rows of five).
      const big = n >= 100, A = big ? 7.5 : 4.8, B = big ? 7 : 4.8, wh = big ? 4.2 : 3.6;
      let x, z, y = null; for (let k = 0; k < 10 && y == null; k++) { [x, z] = P(up + 2.4 + k * 0.45, Rv + 12 + (k % 3) * 6); y = flat(x, z, A, true); }
      if (y != null) { kit.syn = [x, z]; const rt = up + 2.4, cs = Math.cos(rt), sn = Math.sin(rt), Wd = (u, v) => [x + u * cs + v * sn, z - u * sn + v * cs];
        add(stoneBox(2 * A + 1.5, 3.4, 2 * B + 1.5), x, y - 1.65, z, ROCK, rt); // levelled podium
        for (const [u, v, w, d] of [[0, -B, 2 * A, 0.8], [0, B, 2 * A, 0.8], [-A - 0.1, 0, 0.8, 2 * B - 0.8]]) { const [a, b] = Wd(u, v); add(stoneBox(w, wh, d), a, y + wh / 2, b, wallC, rt, ROOF); }
        for (const v of [-1, 1]) { const [a, b] = Wd(A + 0.1, v * (B * 0.62)), dl = B * 0.72; add(stoneBox(0.8, wh, dl), a, y + wh / 2, b, wallC, rt); } // facade with a central doorway
        for (let k = 0; k < (big ? 3 : 2); k++) for (const sd of [-1, 1]) { const [a, b] = Wd(-0.5 + k * 0.25, sd * (B - 1.1 - k * 0.5)); const g = stoneBox(2 * A - 2, 0.45, 0.5); g.userData.box = null; add(g, a, y + 0.2 + k * 0.45, b, ROCK, rt); } // stepped benches
        const cu = big ? [-5.2, -2.6, 0, 2.6, 5.2] : [-2.4, 2.4], cv = big ? 3.2 : 2.4;
        for (const sd of [-1, 1]) for (const u of cu) { const [a, b] = Wd(u, sd * cv); add(new THREE.CylinderGeometry(0.3, 0.34, wh, 10), a, y + wh / 2, b, C.ashlar); }
        const [ra, rb] = Wd(0, 0); const roof = stoneBox(2 * A + 0.4, 0.3, 2 * B + 0.6); roof.userData.box = null; add(roof, ra, y + wh, rb, ROOF, rt); } }
    grp.userData.work = { thresh: ty != null ? [tx, tz] : null, press: oy != null ? [ox2, oz2] : null };
    return grp;
  }
  function mergeGroup(grp, mat, water = false, soil = false, cloth = false, paint = false) { // one draw call per site, colours baked per vertex
    const P = [], N = [], U = [], K = [], R = [], us = soil ? 4 : 8;
    grp.updateMatrixWorld(true);
    grp.children.forEach((m) => { if ((m.userData.c === C.water) !== water || !!m.userData.soil !== soil || !!m.userData.cloth !== cloth || !!m.userData.paint !== paint) return;
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g.applyMatrix4(m.matrixWorld);
      const p = g.attributes.position.array, nn = g.attributes.normal.array, c = m.userData.c, rf = m.userData.roof, bare = m.userData.bare || Math.max(...c) < 0.5 ? -127 : 0; // bare: dark stone and wood never take plaster
      P.push(...p); N.push(...nn);
      if (m.geometry.userData.box) U.push(...g.attributes.uv.array);
      else for (let i = 0; i < p.length; i += 3) { // world-space UVs so stone keeps its real size on curved walls
        const ax = Math.abs(nn[i]), ay = Math.abs(nn[i + 1]), az = Math.abs(nn[i + 2]);
        if (ay > 0.7) U.push(p[i] / us, p[i + 2] / us); else if (ax > az) U.push(p[i + 2] / us, p[i + 1] / us); else U.push(p[i] / us, p[i + 1] / us);
      }
      for (let i = 0; i < p.length; i += 3) { const top = rf && nn[i + 1] > 0.7; K.push(...(top ? rf : c)); R.push(top ? 127 : bare, 0, 0, 0); }
      g.dispose(); m.geometry.dispose();
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); if (!water && !soil && !cloth && !paint) g.setAttribute('aRoof', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int8Array(R), 4), 1, 0, true));
    const mesh = new THREE.Mesh(g, mat); mesh.castShadow = mesh.receiveShadow = true; return mesh;
  }
  const builtSites = new Map(); window.__builtSites = builtSites;
  // a site whose state has changed (window.__siteState[id]) is taken down, its ground is shaped again, and updateSites builds it anew
  window.__siteRebuild = (id) => { const m = builtSites.get(id); if (m && m.geometry) { scene.remove(m); m.geometry.dispose(); m.children.forEach((c) => c.userData.shared || c.geometry.dispose()); } builtSites.delete(id); builtSites.delete('x' + id); siteCols.delete(id); if ((window.__landPatches || []).some((q) => q.id === id)) regions.repatch(); };
  function updateSites(px, pz) { // build at most one site per call so a frame never stalls
    if (!regions) return;
    for (const site of landSites) if (site.file && !site.asked) { const [x, z] = toGameLL(site.lat, site.lon); if (Math.hypot(x - px, z - pz) > 9000) continue; site.asked = true; // sites with a file of their own: fetched on the way there
      const e = document.createElement('script'); e.src = site.file; e.onload = () => { site.file = null; if ((window.__landPatches || []).some((q) => q.id === site.id)) regions.repatch(); }; e.onerror = () => { e.remove(); setTimeout(() => { site.asked = false; }, 20000); }; // no line: try again a little later
      document.head.append(e); }
    // the nearest unbuilt site goes first, so the place the player stands in appears before far ones
    let next = null, nd = 3500;
    for (const site of landSites) { if (site.file || builtSites.has(site.id) || builtSites.has('x' + site.id)) continue; const [x, z] = toGameLL(site.lat, site.lon), d = Math.hypot(x - px, z - pz); if (d < nd && (!window.__siteActive || window.__siteActive(site)) && (site.in_city || regions.heightAt(x, z) != null)) { nd = d; next = site; } }
    let built = false;
    for (const site of landSites) {
      const [cx, cz] = toGameLL(site.lat, site.lon), d = Math.hypot(cx - px, cz - pz), have = builtSites.get(site.id);
      const live = !window.__siteActive || window.__siteActive(site);
      if (have && !live) { scene.remove(have); have.geometry.dispose(); have.children.forEach((c) => c.userData.shared || c.geometry.dispose()); builtSites.delete(site.id); siteCols.delete(site.id); continue; }
      if (!built && site === next && live && d < 3500 && !have && !builtSites.has('x' + site.id) && (site.in_city || regions.heightAt(cx, cz) != null)) {
        built = true; const g = buildSite(site);
        if (g && g.children.length) {
          const cols = g.userData.cols, floors = g.userData.floors; let R = 40;
          for (const k of cols) R = Math.max(R, Math.hypot(k.x - cx, k.z - cz) + (k.r1 || k.r || Math.max(k.hw || 0, k.hd || 0)) + 5); R += 10;
          for (const f of floors) R = Math.max(R, f.t === 'r' ? Math.hypot(f.x1 - cx, f.z1 - cz) + 5 : f.t === 'k' ? Math.hypot(f.x - cx, f.z - cz) + f.r1 + 5 : f.t === 'q' ? Math.hypot(f.x - cx, f.z - cz) + Math.max(f.hw, f.hd) + 5 : Math.hypot(f.x - cx, f.z - cz) + f.r + 5);
          siteCols.set(site.id, { x: cx, z: cz, R, cols, floors });
          const m = mergeGroup(g, matLib.get(g.userData.stone ?? (site.houses && site.type !== 'fortress' && site.id !== 'herodium' ? (site.people === 'greek' ? 2 : 100) : 2)));
          if (g.children.some((c) => c.userData.soil)) { const sm = mergeGroup(g, matLib.get(8), false, true); m.add(sm); }
          if (g.children.some((c) => c.userData.cloth)) { if (!window.__leather) { window.__leather = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, map: makeClothMap(), side: THREE.DoubleSide }); window.__leather.map.repeat.set(1, 1); } const cm = mergeGroup(g, window.__leather, false, false, true); m.add(cm); }
          if (g.children.some((c) => c.userData.paint)) m.add(mergeGroup(g, window.__plain ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, side: THREE.DoubleSide }), false, false, false, true)); // paint, wood, pots: colour without the stone's grain
          if (g.children.some((c) => c.userData.c === C.water)) { const w = mergeGroup(g, matLib.get(7), true); w.castShadow = false; w.geometry.translate(0, 0.25, 0); m.add(w); }
          if (g.userData.plants && window.__trees) { const T = window.__trees, by = new Map(), mm = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
            for (const p of g.userData.plants) { const k = p[0] * 3 + p[1] + (p[7] ? 100 : 0); if (!by.has(k)) by.set(k, []); by.get(k).push(p); }
            for (const [k, list] of by) { const im = new THREE.InstancedMesh((k >= 100 ? T.vegLow : T.vegGeo)[Math.floor(k % 100 / 3)][k % 100 % 3], T.vegMats, list.length); im.userData.shared = true; im.castShadow = true; im.receiveShadow = true;
              list.forEach((p, i) => { q.setFromAxisAngle(up, p[6]); mm.compose(new THREE.Vector3(p[2], p[3] - 0.05, p[4]), q, new THREE.Vector3(p[5], p[5], p[5])); im.setMatrixAt(i, mm); }); im.computeBoundingSphere(); m.add(im); } }
          // measured from the middle of the site: tens of kilometres from the city the screen card rounds to 4 mm, and walls would tremble as one looks round
          { const at = new THREE.Vector3(Math.round(cx), 0, Math.round(cz)); for (const o of [m, ...m.children]) if (o.isInstancedMesh) o.position.sub(at); else o.geometry.translate(-at.x, 0, -at.z); m.position.copy(at); }
          // phone memory (after Vesper): once a site's merged meshes are on the GPU, drop their CPU copies
          for (const o of [m, ...m.children]) if (o.geometry && !o.userData.shared && !o.isInstancedMesh) { const geo = o.geometry; geo.computeBoundingSphere(); geo.computeBoundingBox(); for (const k in geo.attributes) (geo.attributes[k].data || geo.attributes[k]).onUpload(dropArray); if (geo.index) geo.index.onUpload(dropArray); }
          scene.add(m); builtSites.set(site.id, m); window.__builtSites = builtSites; if (g.userData.work) (window.__villageWork ||= {})[site.id] = g.userData.work; if (g.userData.kit) (window.__villageKit ||= {})[site.id] = g.userData.kit;
        } else builtSites.set('x' + site.id, true);
      } else if (d > 6000 && have) {
        scene.remove(have); have.geometry.dispose(); have.children.forEach((c) => c.userData.shared || c.geometry.dispose()); builtSites.delete(site.id); siteCols.delete(site.id);
      }
    }
  }
  const cityRoot = new THREE.Group();
  scene.add(cityRoot);
  // Static city. Each cell is parsed once and kept. Cells are merged per material, and the heavy materials also per
  // square of the city, so each pass (view, sun shadow, far shadow) draws only the squares it sees. Only squares
  // whose cells changed are merged again.
  const cityMeshes = new Map(); // key -> merged mesh
  const cellCache = new Map();  // cell -> { n, buckets, last, sq }
  window.__cells = cellCache; window.__matLib = matLib; // read by the stones in facades.js
  const HEAVY = new Set([1, 2, 3, 4, 8, 9, 18, 24, 26, 28]), SQ = 260, dirtySq = new Set();
  let frameNo = 0, cityDirty = false, lastBuild = -1e9;
  function rebuildCity() {
    window.__roofs = [...cellCache.values()].flatMap((e) => e.buckets.roofs);
    const lists = new Map(); // key -> [texId, verts, buckets]
    for (const e of cellCache.values()) for (const [texId, b] of e.buckets) {
      const key = HEAVY.has(texId) ? texId + '@' + e.sq : '' + texId; let l = lists.get(key); if (!l) lists.set(key, l = [texId, 0, [], e.sq]); l[1] += b.verts; l[2].push(b);
    }
    for (const [key, mesh] of cityMeshes) if (!lists.has(key)) { cityRoot.remove(mesh); mesh.geometry.dispose(); cityMeshes.delete(key); }
    for (const [key, [texId, verts, list, sq]] of lists) {
      let mesh = cityMeshes.get(key);
      if (mesh && mesh.userData.verts === verts && !(HEAVY.has(texId) && dirtySq.has(sq))) continue;
      const pos = new Float32Array(verts * 3), norm = new Int8Array(verts * 4), uv = new Float32Array(verts * 2), col = new Uint8Array(verts * 4);
      let o = 0;
      for (const b of list) { pos.set(b.pos, o * 3); norm.set(b.norm, o * 4); uv.set(b.uv, o * 2); col.set(b.col, o * 4); o += b.verts; }
      const geo = new THREE.BufferGeometry(), nb = new THREE.InterleavedBuffer(norm, 4), cb = new THREE.InterleavedBuffer(col, 4);
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('normal', new THREE.InterleavedBufferAttribute(nb, 3, 0, true));
      if (texId === 2 || texId === 4 || texId === 10) geo.setAttribute('aRoof', new THREE.InterleavedBufferAttribute(nb, 1, 3, true));
      geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      geo.setAttribute('color', new THREE.InterleavedBufferAttribute(cb, 3, 0, true));
      geo.computeBoundingSphere();
      for (const k in geo.attributes) (geo.attributes[k].data || geo.attributes[k]).onUpload(dropArray); // the cells keep their own copy
      if (mesh) { mesh.geometry.dispose(); mesh.geometry = geo; }
      else {
        mesh = new THREE.Mesh(geo, matLib.get(texId));
        mesh.castShadow = texId !== 7 && texId !== 8 && texId !== 19 && texId !== 0 && texId !== 5;
        mesh.receiveShadow = true; if (texId === 19) mesh.renderOrder = -1; // the earth road goes under the winter stream
        mesh.matrixAutoUpdate = false;
        cityRoot.add(mesh);
        cityMeshes.set(key, mesh);
      }
      mesh.userData.verts = verts;
    }
    renderer.shadowMap.needsUpdate = true;
    cityDirty = false; dirtySq.clear();
    lastBuild = frameNo;
  }

  // Phones hold only the packs near the player. Everything else is drawn from the light far version, so the Temple Mount stands whole from the Mount of Olives.
  let farCity = null, farKey = '', farGone = false, mountGone = null;
  window.__recut = () => { cityDirty = true; for (const c of cityMeshes.keys()) if (c.includes('@')) dirtySq.add(c.split('@')[1]); }; // avenue.js has taken its street out
  function updateFarCity() {
    const F = lightVolume.far; if (!F || !packedWorld) return;
    if (!farCity) {
      const g = new THREE.BufferGeometry(), nor = new Int8Array(F.V * 4), P = F.pos, a = new THREE.Vector3(), b = new THREE.Vector3(), S = [0.04, 0.01, 0.05];
      for (let i = 0; i < F.V * 4; i += 12) { a.set((P[i + 4] - P[i]) * S[0], (P[i + 5] - P[i + 1]) * S[1], (P[i + 6] - P[i + 2]) * S[2]); b.set((P[i + 8] - P[i]) * S[0], (P[i + 9] - P[i + 1]) * S[1], (P[i + 10] - P[i + 2]) * S[2]);
        a.cross(b).normalize(); for (let k = 0; k < 12; k += 4) { nor[i + k] = a.x * 127; nor[i + k + 1] = a.y * 127; nor[i + k + 2] = a.z * 127; } }
      const at = (arr, n) => new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(arr, 4), 3, 0, n);
      g.setAttribute('position', at(P, false)); g.setAttribute('normal', at(nor, true)); g.setAttribute('color', at(F.col, true));
      g.setIndex(new THREE.BufferAttribute(new Uint32Array(F.V), 1).setUsage(THREE.DynamicDrawUsage));
      const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 });
      m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n vColor.rgb *= vColor.rgb;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normal * vec3(0.04, 0.01, 0.05);'); }; // undoes the scale of the mesh
      m.customProgramCacheKey = () => 'far';
      farCity = new THREE.Mesh(g, m); farCity.scale.set(...S); farCity.updateMatrix(); farCity.matrixAutoUpdate = false; farCity.frustumCulled = false; farCity.castShadow = false; farCity.receiveShadow = false; farCity.name = 'far city'; window.__farCity = farCity; scene.add(farCity);
    }
    const near = new Set(); for (const c of cellCache.keys()) if (c.page) near.add(c.page);
    const key = [...near].sort().join(); if (key === farKey && farGone === !!(window.__avenue && window.__avenue.on)) return; farKey = key; farGone = !!(window.__avenue && window.__avenue.on);
    const street = farGone && window.__avenue.farGone(F, [0.04, 0.01, 0.05]);
    if (!mountGone) { mountGone = new Uint8Array(F.V / 3); const P = F.pos; for (let t = 0; t < mountGone.length; t++) { const o = t * 12; if (porticoes().gone((P[o] + P[o + 4] + P[o + 8]) / 75, (P[o + 1] + P[o + 5] + P[o + 9]) / 300, (P[o + 2] + P[o + 6] + P[o + 10]) / 60)) mountGone[t] = 1; } }
    const ix = farCity.geometry.index; let v = 0, k = 0; F.ids.forEach((id, i) => { const e = v + F.n[i] * 3; if (!near.has(id)) while (v < e) { if (mountGone[v / 3 | 0] || street && street[v / 3 | 0]) { v++; continue; } ix.array[k++] = v++; } v = e; });
    farCity.geometry.setDrawRange(0, k); ix.clearUpdateRanges(); ix.addUpdateRange(0, k); ix.needsUpdate = true;
  }
  porticoes().build(scene, portable, portable ? 2 : 4);

  // Build Shared MakeHuman 17-Bone SkinnedMesh Resources
  const eyeTex = new THREE.TextureLoader().load('people/eye.jpg?v=90');
  eyeTex.colorSpace = THREE.SRGBColorSpace;
  const skinBump = makeProceduralBump('skin'), linenBump = makeProceduralBump('linen'), hairBump = makeProceduralBump('hair');
  const shared = { eyeTex, skinBump, linenBump, clothMap: makeClothMap(), brassMat: new THREE.MeshStandardMaterial({ color: 0xd4a44a, metalness: 0.90, roughness: 0.22 }) };

  // Multi-Material PBR Dynamic World Renderer (Blender Bay Horse Coat, Leather Saddle/Bridle, Brass Studs, Woven Blanket, Mane/Tail, Emissive Flames!)
  const dynRoot = new THREE.Group();
  scene.add(dynRoot);
  const dynMatMap = {
    horseHide: new THREE.MeshPhysicalMaterial({
      // a short summer coat: a soft sheen in the coat's own brown, not a pale gloss (that read as pink on the chestnut)
      vertexColors: true, roughness: 0.52, metalness: 0.0,
      sheen: 0.3, sheenRoughness: 0.5, sheenColor: new THREE.Color(0x7a5236),
      clearcoat: 0.06, clearcoatRoughness: 0.5,
      bumpMap: skinBump, bumpScale: 0.004, side: THREE.DoubleSide
    }),
    brass: new THREE.MeshStandardMaterial({
      vertexColors: true, metalness: 0.92, roughness: 0.20, side: THREE.DoubleSide
    }),
    leather: new THREE.MeshPhysicalMaterial({
      vertexColors: true, roughness: 0.48, metalness: 0.05,
      clearcoat: 0.22, clearcoatRoughness: 0.38,
      bumpMap: skinBump, bumpScale: 0.006, side: THREE.DoubleSide
    }),
    hair: new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.50, metalness: 0.04,
      bumpMap: hairBump, bumpScale: 0.012, side: THREE.DoubleSide
    }),
    fabric: new THREE.MeshPhysicalMaterial({
      vertexColors: true, roughness: 0.86, sheen: 0.35, sheenRoughness: 0.78,
      bumpMap: linenBump, bumpScale: 0.010, side: THREE.DoubleSide
    }),
    // flames glow: additive and unlit, so the tongues read as light rather than as flat orange cards
    fire: new THREE.MeshBasicMaterial({
      vertexColors: true, transparent: true, opacity: 0.8, depthWrite: !!window.createPostFX, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: true // with the post chain a flame over the sky must leave depth, or it is taken for sky and skips the tone map
    }),
    matte: new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 0.58, metalness: 0.04, side: THREE.DoubleSide
    }),
  };
  function makeDynGeo(capVerts) {
    const pos = new Float32Array(capVerts * 3);
    const norm = new Int8Array(capVerts * 4);
    const uv = new Float32Array(capVerts * 2);
    const col = new Uint16Array(capVerts * 4).fill(65535);
    const geo = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage);
    const normAttr = new THREE.BufferAttribute(norm, 4, true).setUsage(THREE.DynamicDrawUsage);
    const uvAttr = new THREE.BufferAttribute(uv, 2).setUsage(THREE.DynamicDrawUsage);
    const colAttr = new THREE.BufferAttribute(col, 4, true).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('position', posAttr);
    geo.setAttribute('normal', normAttr);
    geo.setAttribute('uv', uvAttr);
    geo.setAttribute('color', colAttr);
    geo.setDrawRange(0, 0);
    return { geo, pos, norm, uv, col, posAttr, normAttr, uvAttr, colAttr, capVerts };
  }
  // Soft round sprites (smoke, incense, dust motes): a radial alpha texture with additive blending, so they are never squares.
  { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    dynMatMap.soft = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: true }); }
  const dynBuckets = {};
  for (const key of Object.keys(dynMatMap)) {
    const initCap = 1500; // grows with use: the chip copies the whole buffer when it is still drawing from it
    const b = makeDynGeo(initCap);
    const mesh = new THREE.Mesh(b.geo, dynMatMap[key]);
    mesh.castShadow = key !== 'fire' && key !== 'soft';
    mesh.receiveShadow = key !== 'fire' && key !== 'soft';
    mesh.frustumCulled = false;
    mesh.visible = false;
    dynRoot.add(mesh);
    b.mesh = mesh;
    b.vCount = 0;
    dynBuckets[key] = b;
  }
  function dynBucketKey(texId) {
    if (texId === 22) return 'horseHide';
    if (texId === 29 || texId === 9) return 'brass';
    if (texId === 30) return 'leather';
    if (texId === 32) return 'hair';
    if (texId === 21 || texId === 31) return 'fabric';
    if (texId === 16 || texId === 14) return 'fire';
    if (texId === 15) return 'soft';
    return 'matte';
  }

  // Human Pool: 1 Hero + up to 24 visible NPCs (Male/Female/Priest/Pilgrim)
  const humanRoot = new THREE.Group();
  scene.add(humanRoot);
  const heroRig = new ThreeHuman(shared, false, true, false, true);
  humanRoot.add(heroRig.root);
  const npcPoolMale = [];
  const npcPoolFemale = [];
  const npcPoolPriest = [], _stripe = new THREE.Color();
  const maxPerPool = portable ? 8 : 14;
  for (let i = 0; i < maxPerPool; i++) {
    const m = new ThreeHuman(shared, false, false, false, i % 3 === 0);
    humanRoot.add(m.root); npcPoolMale.push(m);
    const f = new ThreeHuman(shared, true, false, true, false);
    humanRoot.add(f.root); npcPoolFemale.push(f);
    if (i < 6) {
      const pr = new ThreeHuman(shared, false, false, true, false);
      humanRoot.add(pr.root); npcPoolPriest.push(pr);
    }
  }

  window.__peopleRigs = { male: npcPoolMale, female: npcPoolFemale };
  const usedMale = new Array(npcPoolMale.length).fill(false);
  const npcPoolSoldier = [];
  for (let i = 0; i < (portable ? 6 : 10); i++) { const r = new ThreeHuman(shared, false, false, false, false, true); humanRoot.add(r.root); npcPoolSoldier.push(r); }
  const rigs = [heroRig, ...npcPoolMale, ...npcPoolFemale, ...npcPoolPriest, ...npcPoolSoldier]; for (const r of rigs) r.skeleton.update = () => {}; // done once a frame in renderFrame
  let lastW = 0, lastH = 0;

  function updateDynamicMesh(actorsBuf) {
    for (const k in dynBuckets) dynBuckets[k].vCount = 0;
    if (!actorsBuf || !actorsBuf.length) {
      for (const k in dynBuckets) dynBuckets[k].mesh.visible = false;
      return;
    }
    const vCount = Math.floor((actorsBuf.opaque || actorsBuf.length) / 10);
    for (let vi = 0; vi + 2 < vCount; vi += 3) {
      const texId = Math.round(actorsBuf[vi * 10 + 8]);
      if (texId === 12) continue;
      const bk = dynBuckets[dynBucketKey(texId)];
      if (bk.vCount + 3 > bk.capVerts) {
        const newCap = Math.ceil(bk.capVerts * 1.5 / 3) * 3;
        const nb = makeDynGeo(newCap);
        nb.pos.set(bk.pos.subarray(0, bk.vCount * 3));
        nb.norm.set(bk.norm.subarray(0, bk.vCount * 4));
        nb.uv.set(bk.uv.subarray(0, bk.vCount * 2));
        nb.col.set(bk.col.subarray(0, bk.vCount * 4));
        bk.geo.dispose();
        bk.geo = nb.geo; bk.pos = nb.pos; bk.norm = nb.norm; bk.uv = nb.uv; bk.col = nb.col;
        bk.posAttr = nb.posAttr; bk.normAttr = nb.normAttr; bk.uvAttr = nb.uvAttr; bk.colAttr = nb.colAttr;
        bk.capVerts = nb.capVerts;
        bk.mesh.geometry = bk.geo;
      }
      for (let k = 0; k < 3; k++) {
        const o = (vi + k) * 10;
        const o3 = bk.vCount * 3;
        const o2 = bk.vCount * 2;
        bk.pos[o3] = actorsBuf[o];
        bk.pos[o3 + 1] = actorsBuf[o + 1];
        bk.pos[o3 + 2] = actorsBuf[o + 2];
        bk.uv[o2] = actorsBuf[o + 3] || 0;
        bk.uv[o2 + 1] = actorsBuf[o + 4] || 0;
        const r = Math.min(1, actorsBuf[o + 5] / 255);
        const g = Math.min(1, actorsBuf[o + 6] / 255);
        const bl = Math.min(1, actorsBuf[o + 7] / 255);
        const o4 = bk.vCount * 4;
        bk.col[o4] = r * r * 65535;
        bk.col[o4 + 1] = g * g * 65535;
        bk.col[o4 + 2] = bl * bl * 65535;
        const n = actorsBuf[o + 9] | 0;
        bk.norm[o4] = (n >> 16) - 127;
        bk.norm[o4 + 1] = ((n >> 8) & 255) - 127;
        bk.norm[o4 + 2] = (n & 255) - 127;
        bk.vCount++;
      }
    }
    for (const k in dynBuckets) {
      const bk = dynBuckets[k];
      if (bk.vCount < 3) { bk.mesh.visible = false; continue; }
      for (const [a, n] of [[bk.posAttr, 3], [bk.normAttr, 4], [bk.uvAttr, 2], [bk.colAttr, 4]]) { a.clearUpdateRanges(); a.addUpdateRange(0, bk.vCount * n); a.needsUpdate = true; } // send only what is used
      bk.geo.setDrawRange(0, bk.vCount);
      bk.mesh.visible = true;
    }
  }

  function renderFrame(cam, parts, actorsBuf, t, frameState) {
    // 1. Resize renderer cleanly to canvas dimensions
    // street.js sets canvas.width/height from its pixel budget; render at exactly that size
    const w = canvas.width || window.innerWidth;
    const h = canvas.height || window.innerHeight;
    if (w !== lastW || h !== lastH) {
      renderer.setSize(w, h, false);
      lastW = w; lastH = h;
    }

    // 2. Sync Three.js PerspectiveCamera to street.js camera
    camera.fov = 2 * Math.atan(cam.fh) * (180 / Math.PI);
    camera.aspect = cam.fw / cam.fh;
    camera.updateProjectionMatrix();
    camera.position.set(cam.x, cam.y, cam.z);
    camera.lookAt(cam.x + cam.si * cam.cp, cam.y + cam.sp, cam.z - cam.co * cam.cp);

    // 3. Sync Sky, Fog, Sun, and Hemisphere Lighting
    const { light, player, showHero, visibleCrowd, onMount, npcDress, ivory, persona } = frameState;
    skyDome.position.copy(camera.position);
    skyDome.material.uniforms.uTime.value = t;
    const sx = light.sun[0], sy = Math.max(0.06, light.sun[1]), sz = light.sun[2];
    skyDome.material.uniforms.uSunDir.value.set(sx, sy, sz);
    // with the sun well up the air is blue and clear; the warm haze belongs to the hours round sunrise and sunset
    const high = THREE.MathUtils.smoothstep(light.sun[1], 0.12, 0.55) * (1 - 0.7 * (window.__raining || 0)), hz = (k, v) => Math.min(1, light.haze[k] / 255) * (1 - 0.8 * high) + v * 0.8 * high;
    const hr = hz(0, 0.66), hg = hz(1, 0.77), hb = hz(2, 0.88);
    fog.color.setRGB(hr, hg, hb); const mist = window.__mist || 0; if (mist) { const m = (hr + hg + hb) / 3 * 0.85; fog.color.lerp(_mistCol.setRGB(m * 0.97, m, m * 1.03), Math.min(1, mist * 12)); } // a mist is grey, whatever the hour
    // Thin the haze out in the open country, so the hills of Judea read for kilometres
    const outX = Math.max(-937 - player.x, 0, player.x - 325), outZ = Math.max(-980 - player.z, 0, player.z - 1550);
    const open = Math.min(1, Math.hypot(outX, outZ) / 500);
    fog.density = 0.0011 + (0.00028 - 0.0011) * open + mist; // clear enough to see the Temple from the Mount of Olives
    if (regions) { regions.update(player.x, player.z); if ((shadowFrame & 15) === 0) updateSites(player.x, player.z); }
    skyDome.material.uniforms.uHorizon.value.setRGB(hr, hg, hb);
    const dsum = light.direct[0] + light.direct[1] + light.direct[2];
    const asum = light.ambient[0] + light.ambient[1] + light.ambient[2];
    const dayness = Math.max(0, Math.min(1, (dsum - 0.5) / 1.2)); // 0 at night, 1 at noon
    { const wl = matLib.get(16); if (wl) { const night = 1 - dayness; wl.emissiveIntensity = 0.9 * night * night; if (window.__dayW) window.__dayW.value = 1 - night * night; } } // lit windows only after dusk; by day a dark opening
    skyDome.material.uniforms.uZenith.value.setRGB(0.08 + 0.16 * dayness - 0.08 * high, 0.14 + 0.30 * dayness - 0.05 * high, 0.26 + 0.44 * dayness + 0.05 * high);

    sunLight.position.set(player.x + sx * 90, player.y + sy * 90, player.z + sz * 90);
    sunLight.target.position.set(player.x, player.y, player.z);
    sunLight.color.setRGB(
      Math.min(1, 0.65 + light.direct[0] * 0.45),
      Math.min(1, 0.58 + light.direct[1] * 0.45),
      Math.min(1, 0.48 + light.direct[2] * 0.45)
    );
    // twilight: the whole sky glows before the sun is up, soft light without shadows, and the eye is wide open
    const twi = window.__twi = THREE.MathUtils.smoothstep(asum, 0.85, 1.45) * Math.max(0, 1 - dayness * 1.25);
    // without the far shadow a low sun would leak between the houses and light every step edge white
    sunLight.intensity = dsum * (0.35 + 0.5 * dayness) * (1 + 0.95 * high) * (window.__lowFx ? 0.15 + 0.85 * THREE.MathUtils.smoothstep(light.sun[1], 0.08, 0.4) : 1);
    hemiLight.intensity = asum * (0.3 + 0.35 * dayness - 0.12 * high) + (0.42 + 0.5 * open) * (1 - dayness); // starlight and moonlight off pale stone: the alleys stay readable
    hemiLight.intensity += 1.3 * twi;
    fillLight.intensity = 0.05 + 0.5 * dayness - 0.3 * high;
    if (window.__wildU) window.__wildU.uBounce.value.copy(sunLight.color).multiply(_warm).multiplyScalar(sunLight.intensity * (0.25 + 0.75 * sy) * 0.16); // sunlight thrown back by the slopes
    if (window.__wild) { const v = window.__wild.sunAt(light.sun, player.x, player.z); sunLight.intensity *= v; if (window.__wildU) window.__wildU.uBounce.value.multiplyScalar(0.35 + 0.65 * v); } // the hills stand between the sun and the player
    lightVolume.sun(light.sun, sunLight.color, sunLight.intensity, dayness); fillLight.intensity *= 1 - 0.85 * (1 - open) * lightVolume.U[12]; // the traced light takes the place of the fill
    scene.environmentIntensity = 0.24 + 0.61 * dayness - 0.1 * high + 0.3 * twi;
    dynMatMap.fire.opacity = 0.8 - 0.55 * dayness; // a flame is pale in full sun
    if ((frameNo & 127) === 0) loadSkyEnv(light.sun[1] < -0.04 ? 'night' : light.sun[1] < 0.16 ? 'sunset' : light.sun[1] > 0.62 ? 'noon' : light.sun[2] > 0 ? 'morning' : 'late_afternoon');

    // 4. Static city: keep every cell seen recently, merge when that set changes
    frameNo++;
    for (let i = 0; i < parts.length; i++) {
      const cell = parts[i];
      if (!cell || !cell.v) continue;
      const n = cell.count != null ? cell.count : (cell.used || cell.v.length);
      let e = cellCache.get(cell);
      if (!e || e.n !== n) { e = { n, buckets: parseCellBuckets(cell, packedWorld), last: 0, sq: Math.floor((cell.x + cell.X) / 2 / SQ) + '_' + Math.floor((cell.z + cell.Z) / 2 / SQ) }; cellCache.set(cell, e); cityDirty = true; dirtySq.add(e.sq); }
      e.last = frameNo;
    }
    if (frameNo % 120 === 0) for (const [cell, e] of cellCache) if (frameNo - e.last > 1800) { cellCache.delete(cell); cityDirty = true; dirtySq.add(e.sq); }
    // merge at once on first load, otherwise at most twice a second
    if (cityDirty && (cityMeshes.size === 0 || frameNo - lastBuild > 30)) rebuildCity();
    if (frameNo % 20 === 0) updateFarCity();
    porticoes().tick(camera);

    // 5. Render Hero (On Foot OR Seated in Horse Saddle!) + All Visible NPCs as 23-bone MakeHuman SkinnedMeshes!
    const skins = [0xc98c62, 0xc9966e, 0xad7652, 0xd8a278, 0xa86b47, 0xbf8058];
    if (showHero) {
      const isGuard = persona === 'fighter';
      if (window.__gear) window.__gear.dress(heroRig, onMount(player.x, player.z)); else heroRig.configure(
        skins[0],
        isGuard ? 0x415565 : 0xb89365,
        0x2e1e17,
        isGuard ? 0x963c29 : 0xf4e8c4,
        true,
        onMount(player.x, player.z)
      );
      if (player.riding && window.__THREE_RIDER__) {
        const rd = window.__THREE_RIDER__;
        heroRig.animate(rd.x, rd.y, rd.z, rd.heading, 0, 0, 1.0, t, 0, { rider: true, bank: rd.bank, cycle: rd.cycle, power: rd.power, idle: rd.idle, lean: rd.lean });
      } else if (!player.riding) {
        heroRig.animate(player.x, player.y, player.z, player.heading, player.phase, player.gait, 1.0, t, 0, player);
      } else {
        heroRig.root.visible = false;
      }
    } else {
      heroRig.root.visible = false;
    }

    window.__people.frustum(camera);
    let mIdx = 0, fIdx = 0, prIdx = 0, sIdx = 0; usedMale.fill(false);
    const far = window.__throng && window.__throng.ready ? window.__throng : null, rigR2 = far ? far.rigR2 * (window.__lowFx ? 0.5 : 0.4 + (window.__detail ?? 0.6)) : 1e9;
    for (let i = 0; i < visibleCrowd.length; i++) {
      const n = visibleCrowd[i];
      if (window.__avenue && window.__avenue.take(n, camera.position, t)) continue; // drawn by avenue.js
      if (far && n._r2 > rigR2 && n.kind !== 'soldier' && !n.talk && !n.combat && !n.hasBeast && !n.courier) { far.list.push(n); continue; } // throng.js draws the distant people
      if ((n.x - camera.position.x) ** 2 + (n.z - camera.position.z) ** 2 < 1 && Math.abs(camera.position.y - (n.visualY ?? n.y) - 1) < 1.6) continue; // never look through the inside of a passer-by
      const app = n.appearance ?? n.id;
      if (n.kind === 'soldier') {
        const r = npcPoolSoldier[sIdx++]; if (!r) continue;
        r.configure(skins[(app + 3) % 6], npcDress(n).tunic, app % 3 === 1 ? 0x211914 : 0x35231c, 0, app % 4 === 0, false, null, app);
        r.animate(n.x, n.visualY ?? n.y, n.z, n.angle, n.phase, n.gait, n.s || 1.0, t, app, n);
        continue;
      }
      const isPriest = n.color === ivory, G = n.group || '';
      const isFemale = !isPriest && (!G || G === 'villager') && app % 3 === 1; // children (G 'kid') wear the boys' figure without a beard
      let rig = null;
      if (isPriest && prIdx < npcPoolPriest.length) rig = npcPoolPriest[prIdx++];
      else if (isFemale && fIdx < npcPoolFemale.length) rig = npcPoolFemale[fIdx++];
      else if (!isFemale) { // groups that wear a mantle take a rig that has one
        const wantMantle = G === 'pharisee' || G === 'essene' || G === 'greek' || G === 'nabatean' || ((!G || G === 'villager') && app % 3 === 0); // the same men as in throng.js
        while (mIdx < npcPoolMale.length && usedMale[mIdx]) mIdx++;
        let k = -1;
        for (let j = mIdx; j < npcPoolMale.length; j++) if (!usedMale[j] && !!npcPoolMale[j].mantleMesh === wantMantle) { k = j; break; }
        if (k < 0) for (let j = mIdx; j < npcPoolMale.length; j++) if (!usedMale[j]) { k = j; break; }
        if (k >= 0) { usedMale[k] = true; rig = npcPoolMale[k]; }
      }
      if (!rig) { if (far) far.list.push(n); continue; }
      let skinHex = skins[app % 6];
      let hairHex = app % 8 === 5 ? 0x8a7661 : app % 3 === 1 ? 0x211914 : 0x35231c;
      const wear = npcDress(n); let clothHex = wear.tunic, mantleHex = wear.mantle;
      let hasBeardOrVeil = n.kid ? false : isFemale ? (app % 5 !== 0) : (app % 5 !== 2 && app % 7 !== 4), barefoot = onMount(n.x, n.z), look = null;
      if (G === 'pharisee') { hasBeardOrVeil = true; look = { tefillin: true }; }
      else if (G === 'essene') { hasBeardOrVeil = true; }
      else if (G === 'greek') { hasBeardOrVeil = false; hairHex = 0x2a1d16; }
      else if (G === 'nabatean') { skinHex = skins[(app % 2) ? 4 : 2]; hasBeardOrVeil = true; look = { headCloth: [0xd9c9a8, 0x9c6250, 0xe8e0cc][app % 3] }; }
      else if (G === 'bandit') { hasBeardOrVeil = true; hairHex = 0x1a1410; look = { headCloth: 0x3a3028 }; }
      else if (G === 'publican') { hasBeardOrVeil = true; }
      if (n.courier) { clothHex = 0xe09c38; mantleHex = 0xc78037; }
      else if (G === 'beggar') { barefoot = true; hairHex = 0x5a4a3c; }
      if (rig.clavi) { _stripe.setHex(wear.stripe); rig.clavi.value.set(_stripe.r, _stripe.g, _stripe.b, wear.stripe && !n.courier ? 1 : 0); }
      rig.configure(skinHex, clothHex, hairHex, mantleHex, hasBeardOrVeil, barefoot, look, app);
      rig.animate(n.x, n.visualY ?? n.y, n.z, n.angle, n.phase, n.gait, n.s || 1.0, t, app, n);
    }
    for (let i = 0; i < npcPoolMale.length; i++) if (!usedMale[i]) npcPoolMale[i].root.visible = false;
    for (let i = fIdx; i < npcPoolFemale.length; i++) npcPoolFemale[i].root.visible = false;
    for (let i = prIdx; i < npcPoolPriest.length; i++) npcPoolPriest[i].root.visible = false;
    for (let i = sIdx; i < npcPoolSoldier.length; i++) npcPoolSoldier[i].root.visible = false;

    // 6. Update Dynamic Non-Human World Geometry (horse, fires, grass, splashes)
    updateDynamicMesh(actorsBuf);

    // 7. Animate Reflective Water UV + Smart Shadow Throttling + Render Full Three.js PBR Frame!
    const wm = matLib.get(7); window.__waterK.value = 0.22 + 0.78 * dayness; if (wm.normalMap) wm.normalMap.offset.set(t * 0.011, t * 0.007); // slow drift of the ripples
    if (window.__waterT) window.__waterT.value = t;
    shadowFrame++;
    // redraw the shadow map when the player has moved or every few frames for the walkers; less often in the lite tier
    const lite = !!window.__lowFx, moved = Math.hypot(player.x - lastShadowX, player.z - lastShadowZ) > (lite ? 0.6 : 0.3);
    if (moved || shadowFrame % (lite ? 8 : 5) === 0) {
      renderer.shadowMap.needsUpdate = true;
      lastShadowX = player.x; lastShadowZ = player.z;
    }
    if (probe && cityMeshes.size && outX + outZ < 200 && probeFrame++ % 15 === 4) {   // in or near the city, where the pools are; not on the first frames, which are still empty and gave NaNs
      // one side of the cube at a time: all six in one frame made the picture stop for a moment
      const wm2 = matLib.get(7), C = probe.cam, f = probe.side = ((probe.side ?? -1) + 1) % 6, hide = [wm2, ...(window.__noProbe || [])].filter((o) => o.visible);
      if (!f) { C.position.set(player.x, player.y + 1.7, player.z); probe.k ^= 1; if (C.coordinateSystem !== renderer.coordinateSystem) { C.coordinateSystem = renderer.coordinateSystem; C.updateCoordinateSystem(); } C.updateMatrixWorld(); }
      const rt = probe.rts[probe.k]; skyDome.position.copy(C.position); for (const o of hide) o.visible = false;
      rt.texture.generateMipmaps = f === 5; const back = renderer.getRenderTarget(); renderer.setRenderTarget(rt, f); renderer.render(scene, C.children[f]); renderer.setRenderTarget(back);
      for (const o of hide) o.visible = true; skyDome.position.copy(camera.position);
      if (f === 5) { probe.rt = rt; rt.texture.needsPMREMUpdate = true; if (!wm2.envMap || !wm2.envMap.isRenderTargetTexture) { wm2.envMapIntensity = 0.95; wm2.needsUpdate = true; } wm2.envMap = rt.texture; }
    }
    updateLamps(player, light.flame || 0, t);
    if (!doorMesh && window.__doorways && window.__doorways.length && cityMeshes.size) window.__doorMesh = doorMesh = buildDoorways(window.__doorways);
    if (doorMesh) { doorU.uDay.value = 0.25 + 0.75 * dayness; doorU.uFlame.value = (1 - dayness) * (0.6 + 0.4 * (light.flame || 0)); }
    if (window.__frameFX) for (const f of window.__frameFX) { try { f(t, camera, player, dayness, light); } catch (e) { console.warn('frameFX', e); } } // life.js, sky.js and other add-ons
    if (window.__occU) { window.__occU.uOccCam.value.copy(camera.position); window.__occU.uOccHead.value.set(player.x, player.y + 1.45, player.z); }
    if (window.__foliageFX) { camera.updateMatrixWorld(); window.__foliageFX.update(t, camera, _sunDir.set(sx, light.sun[1], sz).normalize(), sunLight.color, dayness); }
    // the joints of all the people go to the chip here, together: an upload in the middle of a pass makes a phone store and reload the picture
    humanRoot.updateMatrixWorld();
    for (const r of rigs) if (r.root.visible) { const k = r.skeleton; THREE.Skeleton.prototype.update.call(k); if (!k.boneTexture) k.computeBoneTexture(); renderer.initTexture(k.boneTexture); }
    if (window.__gear) window.__gear.sync(renderer); // what the player wears and holds (gear.js)
    const inRoom = window.__room && window.__room.on, unshade = inRoom ? window.__room.shade(camera, humanRoot) : null; // inside a house only the house is drawn
    if (post && post.enabled) {
      try {
        _sunDir.set(sx, light.sun[1], sz).normalize();
        post.render({ fog, sunDir: _sunDir, sunColor: sunLight.color, dayness: inRoom ? 0.04 : dayness, player, nearSpan: shSpan, sky: skyDome, people: humanRoot, t });
        if (unshade) unshade(); return;
      } catch (e) { post.fail(e); renderer.setRenderTarget(null); }
    }
    if (post && !post.enabled && !scene.fog) scene.fog = fog;
    renderer.render(scene, camera); if (unshade) unshade();
  }

  return {
    gl: renderer.getContext(),
    scene,
    camera,
    renderer,
    heroRig,
    cityMeshes,
    dynBuckets,
    renderFrame,
    // Build every shader while the loading screen is still up, a few per frame. The scene is drawn into the post chain's own
    // target, and a shader built for the screen instead is another shader: it would be thrown away and built again in play.
    async warm(step) {
      const list = [], seen = new Set(), wait = () => new Promise((r) => setTimeout(r, 0));
      for (let i = 0; i < 60 && !scene.environment; i++) await new Promise((r) => setTimeout(r, 50));
      scene.traverse((o) => { if (!o.material || !(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return; const k = [].concat(o.material).map((m) => m.uuid).join() + o.type + o.receiveShadow + !!o.instanceColor; if (!seen.has(k)) { seen.add(k); list.push(o); } });
      const all = new Set();
      for (let i = 0; i < list.length; i += 3) {
        const old = renderer.getRenderTarget(); if (post && post.enabled) renderer.setRenderTarget(post.main);
        for (const o of list.slice(i, i + 3)) { const c = o.children; o.children = []; try { for (const m of renderer.compile(o, camera, scene)) all.add(m); } finally { o.children = c; } }
        renderer.setRenderTarget(old); step(0.8 * i / list.length); await wait();
      }
      for (let i = 0; i < 100; i++) { let left = 0; for (const p of renderer.info.programs) if (!p.isReady()) left++; if (!left) break; step(0.8 + 0.2 * (1 - left / renderer.info.programs.length)); await new Promise((r) => setTimeout(r, 60)); }
    },
    uploadMaterials(ids) { matLib.refresh(ids); },
    dispose() { renderer.dispose(); },
  };
};
})();

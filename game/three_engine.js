/**
 * The Last House — Full Three.js r170.0 PBR Engine
 * Replaces the legacy custom WebGL 2 renderer with:
 *  - Full Three.js WebGLRenderer (ACES Filmic, sRGB, PCFSoftShadowMap)
 *  - PBR Materials + Normal/Bump Maps for all 39 Jerusalem city/Temple materials (compatible with all 614 .bin chunks)
 *  - Atmospheric Rayleigh/Mie Sky Dome + Dynamic Sun/Moon/Hemisphere Lighting + FogExp2
 *  - 23-bone Full-Body MakeHuman (CC0) Male & Female THREE.SkinnedMesh Characters
 *    with photographic 3D eyeballs, sculpted hair/beards, rigged Judean tunics & tallit, and full skeletal animation
 */
// The ground: the one answer to "how high does a foot stand here". What is drawn and can be stood on IS the ground,
// so a pavement, a step, a stone or a threshing floor needs no floor of its own written by hand.
//   __ground.at(x, z, y, base)  the surface a body at height y stands on; base is the bare land there
//   __ground.hit(x, z, y, r)    is something solid there (only for places that say so)
//   __ground.add({ id, covers(x, z), at(x, z, top), hit })  a place answers for itself: the highest surface not above top, or null
//   __ground.skin(id, opts)     a place made of drawn triangles: .add(positions, index) now, .put(shape, matrix) many copies of one thing
(() => {
  // the triangles of a mesh that face up, lie below low and are larger than area: what a foot can stand on. st: numbers from one vertex to the next. both: a sheet that is drawn from both sides. Included where it is needed, also in workers
  const flat = (P, a, b, c, area = 0) => { const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], ny = uz * vx - ux * vz, nx = uy * vz - uz * vy, nz = ux * vy - uy * vx; return ny > 2 * area && ny * ny > 0.12 * (nx * nx + ny * ny + nz * nz); };
  const upward = (P, I, st = 3, low = 1e9, area = 0, both = false) => { const n = I ? I.length : P.length / st, L = []; for (let i = 0; i < n; i += 3) { const a = (I ? I[i] : i) * st, b = (I ? I[i + 1] : i + 1) * st, c = (I ? I[i + 2] : i + 2) * st; if (Math.min(P[a + 1], P[b + 1], P[c + 1]) >= low) continue; if (flat(P, a, b, c, area)) L.push(a, b, c); else if (both && flat(P, a, c, b, area)) L.push(a, c, b); }
    const out = new Float32Array(L.length * 3); for (let i = 0, o = 0; i < L.length; i++) for (let k = 0; k < 3; k++) out[o++] = P[L[i] + k]; return out; };
  // the same for one baked piece ({ a: its Int16 buffer, six to a vertex, I, sc, org, y }), in the axes of the game (north, up, east) from the middle of its place. Leaves out what is smaller than a coin
  const under = ({ a, I, sc, org, y }) => { const P = upward(new Int16Array(a.buffer), I, 6, 1e9, 4e-4 / sc / sc); for (let i = 0; i < P.length; i += 3) { const x = P[i] * sc + org[0]; P[i] = -P[i + 2] * sc - org[2]; P[i + 1] = P[i + 1] * sc + org[1] + y; P[i + 2] = x; } return { P }; };
  const STEP = 0.54, C = 1.5, BROAD = C * 16, places = new Map(), jobs = [], key = (i, j) => i * 131072 + j;
  // who may answer in a square of 32 m: kept, so that asking costs little however many places there are
  const D = 32, near = new Map(), shapes = new WeakMap(); let fresh = false;
  const about = (x, z) => { if (!fresh) { near.clear(); fresh = true; } const i = Math.floor(x / D), j = Math.floor(z / D), k = key(i, j); let L = near.get(k); if (!L) { if (near.size > 4000) near.clear(); near.set(k, L = [...places.values()].filter((p) => p.x0 === undefined || p.x1 > i * D && p.x0 < i * D + D && p.z1 > j * D && p.z0 < j * D + D)); } return L; };
  const G = window.__ground = { STEP, places, built: 0, // how many places were built so far
    add(p) { if (/^(site|town) /.test(p.id)) G.built++; places.set(p.id, p); fresh = false; return p; },
    remove(id) { const p = places.get(id); if (p) p.gone = true; places.delete(id); fresh = false; },
    skin(id, o) { G.remove(id); return G.add(new Skin(id, o || {})); },
    at(x, z, y, base) { if (y != null && y < base - 999) return base; /* a builder who asks from far below wants the bare floor */ const lim = (y != null && Math.abs(y - base) < 4 ? Math.max(y, base) : base) + STEP; let top = base; // someone told to stand "from above" (y = 10000) stands on the land and its floors
      for (const p of about(x, z)) { if (!p.covers(x, z)) continue; const q = p.at(x, z, lim); if (q == null) continue; if (q > top || p.own && top === base && q > base - 0.5) top = q; } // own: this skin is the land itself, also where it dips
      return top; },
    hit(x, z, y, r) { for (const p of about(x, z)) if (p.hit && p.covers(x, z) && p.hit(x, z, y, r)) return true; return false; },
    up: upward,
    // things drawn many times (a list of InstancedMesh, placed in the world's own axes): call again whenever they were laid out anew
    many(id, list) { let S = null; for (const im of list) { const g = im.geometry, A = im.instanceMatrix.array; if (!im.count) continue; if (!S) S = G.skin(id, { x: Math.round(A[12]), z: Math.round(A[14]) }); let s = shapes.get(g); if (!s) shapes.set(g, s = { P: upward(g.attributes.position.array, g.index && g.index.array, 3, 1e9, 0, true) });
      for (let k = 0; k < im.count; k++) { const m = Array.from(A.subarray(k * 16, k * 16 + 16)); m[12] -= S.x; m[14] -= S.z; S.put(s, m); } } if (!S) G.remove(id); },
    get busy() { return jobs.length > 0; } };
  class Skin {
    constructor(id, { x = 0, z = 0, own = false, keep = null }) { Object.assign(this, { id, x, z, own, keep, cells: new Map(), src: [], wait: new Map(), x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 }); } // measured from x, z: a chip and a Float32Array both round far from the city
    covers(x, z) { return x > this.x0 && x < this.x1 && z > this.z0 && z < this.z1; }
    grow(a, b, c, d) { if (a + this.x >= this.x0 && b + this.x <= this.x1 && c + this.z >= this.z0 && d + this.z <= this.z1) return; fresh = false; this.x0 = Math.min(this.x0, a + this.x); this.x1 = Math.max(this.x1, b + this.x); this.z0 = Math.min(this.z0, c + this.z); this.z1 = Math.max(this.z1, d + this.z); }
    // P: the corners of triangles, or a mesh with its index; what does not face up is left out. Sorted into squares a little in each frame
    add(P, I = null) { const s = this.src.push({ P, I }) - 1; jobs.push({ skin: this, s, i: 0, n: I ? I.length : P.length / 3 }); return this; }
    sort(s, i) { const { P, I } = this.src[s], a = (I ? I[i] : i) * 3, b = (I ? I[i + 1] : i + 1) * 3, c = (I ? I[i + 2] : i + 2) * 3; if (!flat(P, a, b, c)) return;
      const x0 = Math.min(P[a], P[b], P[c]), x1 = Math.max(P[a], P[b], P[c]), z0 = Math.min(P[a + 2], P[b + 2], P[c + 2]), z1 = Math.max(P[a + 2], P[b + 2], P[c + 2]); if (this.keep && !this.keep((x0 + x1) / 2 + this.x, (z0 + z1) / 2 + this.z, Math.min(P[a + 1], P[b + 1], P[c + 1]))) return;
      this.grow(x0, x1, z0, z1);
      // A large plaza can occupy tens of thousands of small squares. Index
      // its triangles separately, retaining the exact same surface test.
      const wide = (x1 - x0) * (z1 - z0) >= BROAD * BROAD;
      const size = wide ? BROAD : C;
      const cells = wide ? (this.broad ||= new Map()) : this.cells;
      for (let u = Math.floor(x0 / size); u <= Math.floor(x1 / size); u++) {
        for (let v = Math.floor(z0 / size); v <= Math.floor(z1 / size); v++) {
          const k = key(u, v);
          let L = cells.get(k);
          if (!L) cells.set(k, L = []);
          // Most street cells have a single source. Store just the offset
          // for source zero. A negative source marker introduces a pair.
          if (s === 0) L.push(i);
          else { L.push(-s, i); L.markers = (L.markers || 0) + 1; }
        }
      }
    }
    // one more copy of a thing. shape: { P } from up(); m: its matrix, measured from x, z. Worked out only when somebody comes near it
    put(shape, m) { if (!shape.P.length) return; if (shape.r === undefined) { let r = 0; for (let i = 0; i < shape.P.length; i += 3) r = Math.max(r, Math.hypot(shape.P[i], shape.P[i + 1], shape.P[i + 2])); shape.r = r; }
      const r = shape.r * Math.max(Math.hypot(m[0], m[1], m[2]), Math.hypot(m[4], m[5], m[6]), Math.hypot(m[8], m[9], m[10])), q = { shape, m }; this.grow(m[12] - r, m[12] + r, m[14] - r, m[14] + r); if (this.keep && !this.keep(m[12] + this.x, m[14] + this.z, m[13])) return;
      for (let u = Math.floor((m[12] - r) / C); u <= Math.floor((m[12] + r) / C); u++) for (let v = Math.floor((m[14] - r) / C); v <= Math.floor((m[14] + r) / C); v++) { const k = key(u, v), L = this.wait.get(k); L ? L.push(q) : this.wait.set(k, [q]); } }
    bake(q) { q.done = true; const A = q.shape.P, m = q.m, P = new Float32Array(A.length), s = this.src.push({ P, I: null }) - 1, keep = this.keep; for (let i = 0; i < A.length; i += 3) for (let k = 0; k < 3; k++) P[i + k] = m[k] * A[i] + m[4 + k] * A[i + 1] + m[8 + k] * A[i + 2] + m[12 + k]; this.keep = null; for (let i = 0; i < P.length / 3; i += 3) this.sort(s, i); this.keep = keep; }
    at(X, Z, lim) { const x = X - this.x, z = Z - this.z, k = key(Math.floor(x / C), Math.floor(z / C)), w = this.wait.get(k); if (w) { this.wait.delete(k); for (const q of w) if (!q.done) this.bake(q); }
      const top = this.surface(this.cells.get(k), x, z, lim, null);
      if (!this.broad) return top;
      const large = this.broad.get(key(Math.floor(x / BROAD), Math.floor(z / BROAD)));
      return this.surface(large, x, z, lim, top);
    }
    surface(L, x, z, lim, top) {
      if (!L) return top;
      let F = L.F;
      if (!F || L.n !== L.length) {
        L.n = L.length;
        F = L.F = new Float32Array((L.n - (L.markers || 0)) * 9);
        for (let i = 0, j = 0; i < L.n;) {
          const token = L[i++], source = token < 0 ? -token : 0;
          const { P, I } = this.src[source], offset = token < 0 ? L[i++] : token;
          for (let k = offset; k < offset + 3; k++) {
            const at = (I ? I[k] : k) * 3;
            F[j++] = P[at]; F[j++] = P[at + 1]; F[j++] = P[at + 2];
          }
        }
      }
      for (let i = 0; i < F.length; i += 9) { const ax = F[i] - x, az = F[i + 2] - z, bx = F[i + 3] - x, bz = F[i + 5] - z, cx = F[i + 6] - x, cz = F[i + 8] - z, u = bx * cz - bz * cx, v = cx * az - cz * ax, w = ax * bz - az * bx; if ((u < 0 || v < 0 || w < 0) && (u > 0 || v > 0 || w > 0)) continue; const t = u + v + w; if (!t) continue; const y = (u * F[i + 1] + v * F[i + 4] + w * F[i + 7]) / t; if (y <= lim && (top === null || y > top)) top = y; }
      return top; }
  }
  function work(ms) { const end = performance.now() + ms; while (jobs.length) { const j = jobs[0]; if (j.skin.gone || j.i >= j.n) { jobs.shift(); continue; } for (let k = 0; k < 64 && j.i < j.n; k++, j.i += 3) j.skin.sort(j.s, j.i); if (performance.now() > end) return; } }
  (window.__frameFX ||= []).push(() => { if (jobs.length) work(window.__arriving ? 40 : 1.5); });
  (window.__areaBusy ||= []).push(() => { if (jobs.length) return 'the ground underfoot'; });
})();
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
    vec3 w = cameraPosition + (vec4(viewPos, 0.0) * viewMatrix).xyz; float hall = mix(34.0, 14.0, smoothstep(0.1, 0.5, lvU[4].w)); lvRoom = mix(lvU[4].w, 1.0, smoothstep(hall - 6.0, hall, distance(w, lvU[4].xyz))); if (lvU[3].x <= 0.0) return vec3(0.0); // people in a dark hall outside Jerusalem are dark too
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
  // One decompression chunk and a reusable horizontal slice replace the
  // full expanded pack. Chunk boundaries can split even the header.
  async function readVolume(reader, renderer) {
    let chunk = new Uint8Array(0), at = 0;
    async function fill(out) {
      for (let written = 0; written < out.length;) {
        if (at === chunk.length) {
          const next = await reader.read();
          if (next.done) throw Error('Truncated city lighting');
          chunk = next.value;
          at = 0;
        }
        const size = Math.min(out.length - written, chunk.length - at);
        out.set(chunk.subarray(at, at + size), written);
        at += size;
        written += size;
      }
    }
    const header = new Int32Array(4);
    await fill(new Uint8Array(header.buffer));
    const [nx, nz, K] = header, n = nx * nz, N = n * K;
    if (nx < 1 || nz < 1 || K < 2 || N > 4 * 1024 * 1024) throw Error('Invalid city lighting dimensions');
    const pause = () => new Promise((f) => setTimeout(f, 0)), g = new Int16Array(n), hh = new Uint16Array(n);
    const bytes = new Uint8Array(g.buffer), slice = bytes.subarray(0, n);
    await fill(bytes);
    for (let j = 0; j < nz; j++) for (let i = 0, s = 0; i < nx; i++) { s += g[j * nx + i]; hh[j * nx + i] = THREE.DataUtils.toHalfFloat(s / 20); }
    const put = (t, data, w, h, dd) => { t.dispose(); t.image = dd ? { data, width: w, height: h, depth: dd } : { data, width: w, height: h }; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; };
    // The shader ignores the volume until both textures are ready. Only
    // reuse the first upload buffer after Three confirms the upload.
    const sky = new Uint8Array(n);
    let b;
    await pause(); const a = new Uint8Array(N * 4), full = [42, 42, 42, 85, 51, 51, 51, 51];
    for (let c = 0; c < 8; c++) { const out = c < 4 ? a : b, q = c & 3, m = 255 / full[c], row = new Uint8Array(nx);
      for (let k = 0; k < K; k++) { await fill(slice); row.fill(0); for (let j = 0; j < nz; j++) { let left = 0, corner = 0; const at = (k * nz + j) * nx;
        for (let i = 0; i < nx; i++) { const up = j ? row[i] : 0, v = (slice[j * nx + i] + (i ? left : 0) + (i && j ? up - corner : 0)) & 255; corner = up; left = row[i] = v; out[(at + i) * 4 + q] = v * m; } } }
      if (c === 3) {
        for (let i = 0; i < n; i++) sky[i] = a[(n + i) * 4 + 3];
        put(A, a, nx, nz, K);
        renderer?.initTexture(A);
        b = A.image.data === null ? a : new Uint8Array(N * 4);
      }
      await pause(); }
    // The optional far mesh is small and uses random-access byte planes.
    const parts = [chunk.subarray(at)];
    let length = chunk.length - at;
    if (length > 4 * 1024 * 1024) throw Error('Oversized distant city');
    for (;;) {
      const next = await reader.read();
      if (next.done) break;
      length += next.value.length;
      if (length > 4 * 1024 * 1024) throw Error('Oversized distant city');
      parts.push(next.value);
    }
    if (length) {
      const d = new Uint8Array(length);
      let o = 0;
      for (const part of parts) { d.set(part, o); o += part.length; }
      const m = new DataView(d.buffer).getUint32(0, true), q = 4 + m;
      const meta = JSON.parse(new TextDecoder().decode(d.subarray(4, q)));
      const T = meta.n.reduce((x, y) => x + y, 0), V = T * 3;
      if (!Number.isSafeInteger(T) || T < 0 || q + 6 * V + 3 * T !== length) throw Error('Invalid distant city');
      const pos = new Int16Array(V * 4), col = new Uint8Array(V * 4);
      for (let c = 0; c < 3; c++) for (let i = 0, s = 0; i < V; i++) { s = (s + d[q + c * V + i] + (d[q + (c + 3) * V + i] << 8)) & 65535; pos[i * 4 + c] = s; }
      for (let c = 0; c < 3; c++) for (let i = 0, s = 0; i < T; i++) { s = (s + d[q + 6 * V + c * T + i]) & 255; for (let k = 0; k < 3; k++) col[(i * 3 + k) * 4 + c] = s; }
      far = { ids: meta.ids, n: meta.n, pos, col, V }; await pause(); }
    eyes = { sky, g: hh, nx, nz };
    put(B, b, nx, nz, K); put(H, hh, nx, nz);
    U.set([-938 - 1.5, -980 - 1.5, nx * 3, nz * 3]); U[11] = K; ready = true;
  }
  async function load(renderer) {
    const ctl = new AbortController(), timer = setTimeout(() => {
      window.__faults?.note('light volume timed out');
      ctl.abort();
    }, 120000);
    let reader;
    try {
      const r = await fetch('regions/light.bin?v=113', { signal: ctl.signal });
      if (!r.ok || !r.body) throw Error('City lighting HTTP ' + r.status);
      reader = r.body.pipeThrough(new DecompressionStream('gzip')).getReader();
      await readVolume(reader, renderer);
    } finally {
      clearTimeout(timer);
      if (reader) {
        await reader.cancel().catch(() => {});
        reader.releaseLock();
      }
    }
  }
  const sm = THREE.MathUtils.smoothstep;
  // the share of the sky seen from a place, -1 where the volume does not reach
  const openAt = (x, y, z) => { const i = Math.round((x + 938) / 3), j = Math.round((z + 980) / 3); if (!eyes || i < 0 || j < 0 || i >= eyes.nx || j >= eyes.nz) return -1; const o = j * eyes.nx + i; return Math.abs(y - THREE.DataUtils.fromHalfFloat(eyes.g[o])) > 3 ? -1 : eyes.sky[o] / 255; };
  return { U, openAt, get far() { return far; }, load: renderer => load(renderer).catch((e) => console.warn('light volume', e)),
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
      s.lod.forEach((m, l) => { publishInstances(m, n[l]); }); }
  }
  return { cut, touches, gone, build, tick, stoa, column, COLS, H };
})());
window.__porticoes = porticoes;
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
  // Jerusalem's ordinary houses. The old city is made of plain blocks (city.js, block and house). Their record in `mapped` stays, and so do their
  // colliders, but each block is drawn as households round their courts, from the town kit. Used by city-cells.js (cut) and city-mesh.js (gone).
  const houses = (() => {
    const phone = matchMedia('(pointer: coarse)').matches, PAD = 0.4, OUT = 1, SQ = 300, OLD = new Set([0, 2, 4, 5, 16]), WALL = new Set([0, 2, 4, 16]); let list = null, seen = -1, placed = 0;
    const frac = (x, z, k) => { const s = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453; return s - Math.floor(s); }, lone = (q) => q[2] >= 9 && q[2] <= 12 && (q[3] === 8 || q[3] === 9) && Math.abs(q[0] + 55) > 20, row = (q) => q[2] > 6 && q[2] < 11.3 && (q[1] < -325 && q[1] > -368 && Math.abs(q[0] + 55) < 11.6 ? -55 : Math.abs(q[0] + 691) < 6 && Math.abs(q[1] + 182.4) < 1 ? -691 : 0), /* row: the shops of the upper street and the pair on the side passage; gives the x of their street */ lane = (q) => Math.abs(Math.abs(q[0] + 55) - 13.4) < 0.1 || !!row(q); // lone: farmsteads outside the walls; lane: the houses along the upper street, which face it
    function blocks() { if (list && seen === mapped.length) return list; seen = mapped.length; list = mapped.filter((q) => q[4] === 'house' && (lane(q) || lone(q) || q[2] > 10.8 && q[3] > 16.9) && !(window.__avenue && __avenue.inHole && __avenue.inHole(q[0], q[1]))).map((q) => [q[0] - q[2] / 2, q[1] - q[3] / 2, q[0] + q[2] / 2, q[1] + q[3] / 2, height(q[0], q[1]), q]); return list; }
    const near = (x0, z0, x1, z1) => blocks().filter((b) => b[0] - OUT - (row(b[5]) ? 1.6 : 0) < x1 && b[2] + OUT > x0 && b[1] - OUT < z1 && b[3] + OUT > z0), others = () => { if (rest && restN === mapped.length) return rest; restN = mapped.length; const mine = new Set(blocks().map((b) => b[5])); return rest = mapped.filter((q) => !mine.has(q)); };
    let rest = null, restN = -1; // upper floors of the old blocks stood out over the lane by up to 0.9 m; only a neighbour's own wall stays there
    const box = (b, x, z, m) => x > b[0] - m && x < b[2] + m && z > b[1] - m && z < b[3] + m, foreign = (x, z) => others().some((q) => Math.abs(x - q[0]) < q[2] / 2 + 0.05 && Math.abs(z - q[1]) < q[3] / 2 + 0.05);
    const within = (L, x, y, z) => L.some((b) => y > b[4] - 6 && (box(b, x, z, PAD) || y > b[4] + 2.4 && box(b, x, z, OUT) && !foreign(x, z)));
    const shopfront = (L, id, x, y, z) => L.some((b) => { const road = b[5][4] === 'house' && row(b[5]); if (!road || !(z > b[1] - 0.15 && z < b[3] + 0.15) || y < height(road, z) - 4) return false; const s = Math.sign(road - b[5][0]), f = s > 0 ? b[2] : b[0], o = (x - f) * s, up = y - height(road, z); if (up < 0.12 && !(s > 0 && (id === 5 || WALL.has(id))) && !(s < 0 && id === 4 && up > 0.065)) return false; // the old fronts, with their portals and pergolas
      if (o < -(b[2] - b[0]) - 0.3 || road !== -55) return false; if (s < 0) return o < 2.4; return o < 0.02 || o < 1.8 && up > 4.2 || o < 1 && (WALL.has(id) || id === 28 || id === 29 || z < -356 && id !== 25 || id === 5) || o < 1.2 && up > 2.6 && WALL.has(id); }); // west: the stalls and their cloth stay, without the ironwork of the old doors and the cloth on their walls
    const rail = (id, x, y, z) => id === 5 && x > -62.6 && x < -61.8 && (z > -351.9 && z < -346.4 && y > 10.1 && y < 10.55 || z > -342.45 && z < -337.9 && y > 6.9 && y < 7.55); // the rail of the weaver's cloth and the shelf of the jars, on the new walls
    const great = (x, y, z) => y > greatHouse.H + 0.005 && greatHouse.holds(x, z, y); // the great house of the upper city (quarter.js)
    const thin = (b, keep) => { if (keep.length * 9 === b.pos.length) return; for (const [k, n] of [['pos', 9], ['norm', 9], ['uv', 6], ['col', 9]]) { const from = b[k], to = []; for (const t of keep) for (let j = 0; j < n; j++) to.push(from[t * n + j]); b[k] = to; } };
    function cut(buckets, cell) { // takes the old blocks out of a part of the city
      if (cell.x == null || cell.x < greatHouse.X + 21 && cell.X > greatHouse.X - 1 && cell.z < greatHouse.Z + 11 && cell.Z > greatHouse.Z - 11) for (const b of buckets.values()) { const P = b.pos, keep = []; for (let i = 0; i < P.length; i += 9) if (!great((P[i] + P[i + 3] + P[i + 6]) / 3, (P[i + 1] + P[i + 4] + P[i + 7]) / 3, (P[i + 2] + P[i + 5] + P[i + 8]) / 3)) keep.push(i / 9); thin(b, keep); }
      const L = cell.x == null ? blocks() : near(cell.x, cell.z, cell.X, cell.Z); if (!L.length) return;
      for (const [id, b] of buckets) { const P = b.pos, keep = []; for (let i = 0; i < P.length; i += 9) { const x = (P[i] + P[i + 3] + P[i + 6]) / 3, y = (P[i + 1] + P[i + 4] + P[i + 7]) / 3, z = (P[i + 2] + P[i + 5] + P[i + 8]) / 3; if (rail(id, x, y, z) || !(OLD.has(id) && within(L, x, y, z)) && !shopfront(L, id, x, y, z)) keep.push(i / 9); }
        thin(b, keep); }
    }
    const grid = new Map(); let gridN = -1;
    function gone(x, y, z) { if (great(x, y, z)) return true; const L = blocks(); if (z > -369 && z < -324 && x > -70 && x < -38 && shopfront(L, 2, x, y, z)) return true; if (gridN !== L.length) { gridN = L.length; grid.clear(); for (const b of L) for (let i = Math.floor((b[0] - 1) / 32); i <= (b[2] + 1) / 32; i++) for (let j = Math.floor((b[1] - 1) / 32); j <= (b[3] + 1) / 32; j++) { const k = i * 4096 + j; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(b); } } const g = grid.get(Math.floor(x / 32) * 4096 + Math.floor(z / 32)); return !!g && within(g, x, y, z); }
    function build() { // every block becomes one to four lots, two rows back to back between the lanes
      const K = window.__townKit; if (!K || !K.lot || !blocks().length || placed === list.length) return; placed = list.length;
      for (const s of solids) if (s[0] > -53.2 && s[2] < -51 && s[2] - s[0] < 0.2 && s[1] > -372 && s[3] < -325) s[4] = s[5] = -999; // the posts of the old pergolas
      const sq = new Map(), doors = [];
      for (const b of list) { const q = b[5], [cx, cz, w, d] = q, face = lane(q), road = row(q) || -55, own = road === -55 && cx < -60 && !!row(q), one = lone(q), run = face ? d : w, dp = face ? w : one ? d : d / 2 - 0.05, n = Math.max(1, Math.round(run / (row(q) ? 9 : 11))), lw = run / n;
        for (let i = 0; i < n; i++) for (const s of face ? [cx < road ? 1 : -1] : one ? [1] : [-1, 1]) { const a0 = (i + 0.5) * lw - run / 2, r = face ? (s > 0 ? -Math.PI / 2 : Math.PI / 2) : s < 0 ? 0 : Math.PI, c = Math.round(Math.cos(r)), n0 = Math.round(Math.sin(r)), ox = face ? cx + s * w / 2 : cx + a0, oz = face ? cz + a0 : cz + s * d / 2;
          const rnd = (k) => frac(Math.round(ox * 4), Math.round(oz * 4), k + 0.5), at = (a, o) => [ox + a * c + o * n0, oz - a * n0 + o * c], { parts, door } = K.lot(at, r, lw, dp, (x, z) => cityFloor(x, z), rnd, { fam: 'lime', front: !own ? '' : cz > -354 ? 'f7' : cz > -361 ? 'f4' : '', /* a door beside the stall, not behind it */ shop: own ? 0 : face ? 0.55 : 0.14, high: face ? 0.7 : 0.45 });
          const key = Math.floor(cx / SQ) + '_' + Math.floor(cz / SQ); if (!sq.has(key)) sq.set(key, []); sq.get(key).push(...parts); if (door && rnd(20) < 0.45 && valid(door.x + door.nx * 0.95, door.z + door.nz * 0.95) && Math.abs(height(door.x + door.nx * 0.95, door.z + door.nz * 0.95) - door.y) < 0.5) doors.push(door); } }
      for (const [k, L] of sq) K.place('jerusalem ' + k, L); K.place('jerusalem great house', [{ k: 'mt9_q0', x: greatHouse.X, y: greatHouse.H, z: greatHouse.Z, r: Math.PI / 2 }]); (window.__villageKit ||= {}).jerusalem = { comps: [], doors };
    }
    const cityFloor = (x, z) => height(x, z, -1e4);
    (window.__frameFX || (window.__frameFX = [])).push((t, cam) => { if (placed !== (list ? list.length : -1) && window.__cells && window.__cells.size && Math.hypot(cam.position.x + 300, cam.position.z + 400) < 6000) build();
      const D = window.__doorways; if (D && D !== clean && list) { clean = window.__doorways = D.filter((d) => !gone(d[0], d[1] + 1, d[2]) && !gone(d[0] - d[5] * 0.3, d[1] + 1, d[2] - d[6] * 0.3)); } }); let clean = null;
    return { cut, gone, blocks };
  })();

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
// The open slopes outside the walls (picture 8, and what was drawn there as a pavement, 1) get the same soil as the land beyond the city's own square (land/wild.js), under the number 108, or a straight line would show on the hills where the two meet.
function hillSoil(all) { const O = window.__outskirts, out = { pos: [], norm: [], uv: [], col: [] }; for (const id of [8, 1]) soilOf(all, id, O, out); if (out.pos.length) all.set(108, out); }
function soilOf(buckets, id, O, hill) {
  const b = buckets.get(id); if (!b) return; const near = { pos: [], norm: [], uv: [], col: [] }, up = new Map(), P = b.pos;
  const normal = (x, y, z) => { const k = x + ',' + z; let n = up.get(k); if (n) return n; const h = (a, c) => O && O.open(a, c) ? O.base(a, c) : height(a, c, y + 1), dx = (h(x + 3, z) - h(x - 3, z)) / 6, dz = (h(x, z + 3) - h(x, z - 3)) / 6, L = Math.hypot(dx, 1, dz); n = Math.abs(dx) < 1.2 && Math.abs(dz) < 1.2 ? [-dx / L, 1 / L, -dz / L] : null; up.set(k, n || 0); return n; };
  const V = (k) => [P[k], P[k + 1], P[k + 2], b.uv[k / 3 * 2], b.uv[k / 3 * 2 + 1], b.norm[k], b.norm[k + 1], b.norm[k + 2], b.col[k], b.col[k + 1], b.col[k + 2]], half = (a, c) => a.map((v, q) => (v + c[q]) / 2);
  const soil = (x, z) => O ? O.soil(id, x, z) : id === 8 && (x > 228 || z > 172);
  function lay(A, B, C, deep) { const x = (A[0] + B[0] + C[0]) / 3, z = (A[2] + B[2] + C[2]) / 3, up = A[6] > 0.5, is = up && soil(x, z);
    if (O && !is && O.open(x, z) && O.edge(x, z) > 4 && !O.houseNear(x, z, 12)) return; // sides of the old loose stones
    if (up && deep && [A, B, C].some((q) => soil(q[0], q[2]) !== is) && Math.max(Math.hypot(A[0] - B[0], A[2] - B[2]), Math.hypot(B[0] - C[0], B[2] - C[2]), Math.hypot(C[0] - A[0], C[2] - A[2])) > 1.2) { // a big flag that lies half inside a wall and half outside it
      const a = half(B, C), c = half(A, B), e = half(C, A); lay(A, c, e, deep - 1); lay(c, B, a, deep - 1); lay(e, a, C, deep - 1); lay(c, a, e, deep - 1); return; }
    const t = is ? hill : near; for (const q of [A, B, C]) { t.pos.push(q[0], q[1], q[2]); t.uv.push(q[3], q[4]); const n = is && normal(q[0], q[1], q[2]); if (n) t.norm.push(...n); else t.norm.push(q[5], q[6], q[7]); if (is) t.col.push(0.285, 0.22, 0.1); else t.col.push(q[8], q[9], q[10]); } }
  for (let i = 0; i < P.length; i += 9) lay(V(i), V(i + 3), V(i + 6), 6);
  if (near.pos.length) buckets.set(id, near); else buckets.delete(id);
}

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
    { const N = b.norm, n = N.length - 9; if (Math.abs(N[n]) + Math.abs(N[n + 1]) + Math.abs(N[n + 2]) < 0.05) { // a corner of the face was double, so it was stored with no direction and stood black
      const P = b.pos, q = P.length - 9, e = [0, 1, 2].map((c) => P[q + 3 + c] - P[q + c]), f = [0, 1, 2].map((c) => P[q + 6 + c] - P[q + c]), m = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], L = Math.hypot(...m);
      if (L > 1e-6) { for (let c = 0; c < 9; c++) N[n + c] = m[c % 3] / L; const U = b.uv, u = U.length - 6, c = [0, 3, 6].find((c) => Math.abs(P[q + c]) > 0.1); if (Math.abs(m[1] / L) > 0.68 && c != null) { const f = U[u + c / 3 * 2] / P[q + c]; for (let k = 0; k < 3; k++) U[u + k * 2 + 1] = P[q + k * 3 + 2] * f; } } } } // lying flat, its picture runs along the ground
  }

  if (window.__avenue && (cell.x == null || window.__avenue.touches(cell.x, cell.z, cell.X, cell.Z))) window.__avenue.cut(buckets); // the stepped street replaces this part (avenue.js)
  if (cell.x == null || porticoes().touches(cell.x, cell.z, cell.X, cell.Z)) porticoes().cut(buckets); // and porticoes.js the columns of the Temple Mount
  houses.cut(buckets, cell); // and the town kit's houses its plain blocks (city/houses.js)
  if (window.__outskirts) window.__outskirts.cut(buckets, cell); // what stood outside the walls (land/outskirts.js)
  hillSoil(buckets);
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

  function pixelsFor(id) {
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
    return data;
  }

  // Keep the original luminance/RGB layers for software recovery. Expand
  // only when Three asks for upload bytes, including a later re-upload.
  function makeTex(id) {
    if (!textures?.[id]?.[0] && !waresRGB?.[id]?.[0]) return null;
    const tex = new THREE.DataTexture(null, 256, 256, THREE.RGBAFormat);
    let pixels = null;
    Object.defineProperty(tex.image, 'data', {
      enumerable: true, configurable: true,
      get() { return pixels ||= pixelsFor(id); }
    });
    tex.onUpdate = () => { pixels = null; };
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
        normalMap: rippleNormals(), normalScale: new THREE.Vector2(0.35, 0.35), transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, envMapIntensity: 0.5 });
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
    const L = new THREE.TextureLoader(), T = 2.6, img = (n, srgb) => { const t = L.load('pbr/dirt_floor/' + n + '.webp', undefined, undefined, () => { console.warn('picture not loaded', 'pbr/dirt_floor/' + n); window.__faults?.note('picture not loaded: pbr/dirt_floor/' + n + '.webp'); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = maxAniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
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
    const load = (n, f) => { const k = ['diff', 'nor', 'arm'].indexOf(n), url = street && portable ? `pbr/paving_${id}_${n}.webp` : base + n + '.webp'; let done = false;
      const bad = () => { done = true; console.warn('picture not loaded', url); window.__faults?.note('picture not loaded: ' + url); }; // no onError before: the material silently stayed procedural and nothing said why
      setTimeout(() => { if (!done) { console.warn('picture still coming after 60 s', url); window.__faults?.note('picture slow: ' + url + ' over 60 s'); } }, 60000);
      const got = (t) => { done = true; f(t); };
      if (!street || portable) return L.load(url, got, undefined, bad);
      /* the one picture opens to 54 MB; for phones it is cut into six (raw/tests/paving-phone.py) */
      (loadPBR.pic || (loadPBR.pic = new Promise((ok, no) => L.load('pbr/paving.webp', ok, undefined, no)))).then((t) => { const w = t.image.height / 2, c = document.createElement('canvas'); c.width = c.height = w; c.getContext('2d').drawImage(t.image, -k * w, id === 1 ? 0 : -w); got({ image: c, dispose() {} }); }, bad); };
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
        vec3 col = mix(uHorizon, uZenith, pow(h * h / (h + 0.07) * 1.07, 0.52)); // leaves the horizon gently: a steep start showed as a line in the sky from high places and over the sea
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

// Phones: a picture that has reached the graphics chip is packed to a quarter of its size (shared/astc.js, in the worker of baked.js) and put
// back in the same texture, so no other code has to know. Left alone: pictures with holes, small ones, and those drawn again and again.
function squeezer(renderer) {
  const gl = renderer.getContext(), S = window.__squeeze = { on: /[?&]astc=0/.test(location.search) ? false : !!gl.getExtension('WEBGL_compressed_texture_astc'), n: 0, saved: 0 }; if (!S.on) return;
  const P = THREE.Texture.prototype, old = Object.getOwnPropertyDescriptor(P, 'needsUpdate').set, wait = new Map(), mips = [THREE.LinearMipmapLinearFilter, THREE.LinearMipmapNearestFilter]; let busy = false;
  Object.defineProperty(P, 'needsUpdate', { configurable: true, set(v) { old.call(this, v); if (v && !this._packed && !this.isCompressedTexture && !this.isRenderTargetTexture && !this.isData3DTexture && this.type === THREE.UnsignedByteType && this.format === THREE.RGBAFormat) wait.set(this, performance.now()); } });
  const small = (im) => { const c = document.createElement('canvas'); c.width = c.height = 128; c.getContext('2d').drawImage(im, 0, 0, 128, 128); return c; }; // enough for the colours of the far crowd (people/throng.js); the open picture can go
  async function pack(t) {
    const im = t.image, w = im && im.width, h = im && im.height, flat = !im || !im.data, seen = t.version, srgb = t.colorSpace === THREE.SRGBColorSpace; if (!w || w * h < 65536 || w % 4 || h % 4 || !t.generateMipmaps || !mips.includes(t.minFilter) || !flat && !(im.data instanceof Uint8Array)) return;
    const src = flat ? await createImageBitmap(im, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }) : im.data.slice(), r = await window.__baked.kit.unpack('squeeze', { src, w, h, n: im.depth || 1, flip: flat && t.flipY, srgb }, flat ? [src] : [src.buffer]);
    if (!r.out || t.version !== seen || !renderer.properties.get(t).__webglTexture) return;
    t.dispose(); t._packed = t.isCompressedTexture = true; t.isDataTexture = false; if (t.isDataArrayTexture) { t.isDataArrayTexture = false; t.isCompressedArrayTexture = true; } t.format = THREE.RGBA_ASTC_4x4_Format; t.generateMipmaps = false; S.fill(t, r);
    t.source = new THREE.Source(im instanceof HTMLImageElement ? small(im) : { width: w, height: h, depth: im.depth || 1 }); t.needsUpdate = true; renderer.initTexture(t); t.mipmaps = []; S.n++; S.saved += w * h * (im.depth || 1) * 4 / 1048576;
  }
  S.fill = (t, r) => { t.mipmaps = r.lv.map(([width, height, at], l) => ({ width, height, data: r.out.subarray(at, l + 1 < r.lv.length ? r.lv[l + 1][2] : r.out.length) })); };
  setInterval(async () => { if (busy || !window.__baked?.kit) return; busy = true;
    for (const [t, at] of [...wait]) { if (renderer.properties.get(t).__webglTexture) { wait.delete(t); await pack(t).catch((e) => console.warn('squeeze', e)); } else if (performance.now() - at > 3e5) wait.delete(t); } busy = false; }, 200);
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
  if (portable) squeezer(renderer);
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
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 60000);
    fetch('hdri/' + name + '.txt', { signal: ctl.signal }).then((r) => { if (!r.ok) throw Error('hdri ' + r.status); return r.text(); }).then((b64) => {
      const bin = atob(b64), W = 512, H = 256, n = W * H, f = new Float32Array(n * 3); let sum = 0;
      for (let i = 0; i < n; i++) { const e = bin.charCodeAt(i * 4 + 3); if (!e) continue; const k = Math.pow(2, e - 136);
        for (let c = 0; c < 3; c++) { const v = Math.min(40, bin.charCodeAt(i * 4 + c) * k); f[i * 3 + c] = v; sum += v; } }
      const norm = name === 'night' ? 1 : 1.1 / (sum / n), d = new Uint16Array(n * 4);
      for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) d[i * 4 + c] = THREE.DataUtils.toHalfFloat(f[i * 3 + c] * norm); d[i * 4 + 3] = 15360; }
      const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
      t.mapping = THREE.EquirectangularReflectionMapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
      const pm = new THREE.PMREMGenerator(renderer), rt = pm.fromEquirectangular(t); pm.dispose(); t.dispose();
      if (skyEnvRT) skyEnvRT.dispose(); skyEnvRT = rt; scene.environment = rt.texture; skyEnvName = name;
    }).catch((e) => { console.warn('sky', name, e); window.__faults?.note('sky not loaded: ' + name); }).finally(() => { clearTimeout(timer); skyEnvBusy = false; });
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
  // No shader is built in the middle of a frame while the player looks. A thing that needs a new one stays out of the picture for the few
  // moments until the graphics chip has it ready; without this the whole game stands still for as long as the building takes.
  const shaderGate = (() => {
    const known = new WeakMap(), sigs = new Set(), wait = new Map(), stats = { late: [], drawn: 0 }, draw = renderer.renderBufferDirect, canAsk = !!renderer.getContext().getExtension('KHR_parallel_shader_compile');
    const sig = (o, m, g) => { const a = g.attributes; let s = m.uuid + m.side + (o.isInstancedMesh ? 'i' : '') + (o.isSkinnedMesh ? 's' : '') + (o.instanceColor ? 'c' : '') + (o.receiveShadow ? 'r' : '') + (o.isPoints ? 'p' : ''); if (a.tangent) s += 't'; if (a.color) s += 'v' + a.color.itemSize; if (a.uv1) s += '1'; if (a.normal) s += 'n'; if (g.morphAttributes.position) s += 'm'; return s; };
    const open = () => !window.__arriving && document.getElementById('load')?.hidden;
    renderer.renderBufferDirect = function (cam, sc, g, m, o, grp) {
      let k = known.get(o); if (k && k.has(m)) return draw.apply(this, arguments);
      if (!canAsk || sc && sc !== scene || !open()) { if (!sc || sc === scene) { sigs.add(sig(o, m, g)); if (!k) known.set(o, k = new WeakSet()); k.add(m); } return draw.apply(this, arguments); }
      const s = sig(o, m, g); if (sigs.has(s)) { if (!k) known.set(o, k = new WeakSet()); k.add(m); return draw.apply(this, arguments); }
      if (!wait.has(s)) wait.set(s, { o, m, t: 0 });
    };
    function step() { // between frames: ask for what is missing, and let in what is ready
      if (!wait.size) return; const now = performance.now(), made = renderer.info.programs; let asked = 0;
      for (const [s, w] of wait) {
        if (!w.t) { if (asked || performance.now() - now > 4) continue; w.t = now; const had = made.length; const { o, m } = w, c = o.children, om = o.material, old = renderer.getRenderTarget(); o.children = []; o.material = m;
          try { renderer.setRenderTarget(post && post.enabled ? post.main : null); renderer.compile(o, camera, scene); } catch (e) { console.warn('shader', e); } finally { o.children = c; o.material = om; renderer.setRenderTarget(old); }
          if (made.length === had) { sigs.add(s); wait.delete(s); continue; } // the same shader is already there, only this thing is new
          asked++; stats.late.push((o.name || o.parent && o.parent.name || o.type) + ' ' + m.type); if (stats.late.length > 40) stats.late.shift(); continue; }
        const p = renderer.properties.get(w.m).currentProgram; if (!p || p.isReady() || now - w.t > 30000) { sigs.add(s); wait.delete(s); } }
    }
    return { sig, step, stats, wait };
  })(); window.__shaderGate = shaderGate;
  if (post) scene.fog = null; // haze is drawn in the post pass from the same fog values
  const _sunDir = new THREE.Vector3(), _mistCol = new THREE.Color(), _warm = new THREE.Color(1, 0.8, 0.56);
  // Oil lamps, torches and braziers light their surroundings after dusk: a fixed pool of point lights
  // (fixed so shaders never recompile) moves to the lamps nearest the player and flickers with the flame.
  const lampPool = [], LAMPS = portable ? 3 : 6; let lampFrame = 0, lampPick = [];
  for (let i = 0; i < LAMPS; i++) { const l = new THREE.PointLight(0xff9844, 0, 11, 2); l.castShadow = false; scene.add(l); lampPool.push(l); }

  // Open doorways: a room seen in depth through the door (interior mapping). One quad per door that street.js marks
  // open; the fragment shader casts the view ray into a box room 3.6 x 2.7 x 4 m behind it and shades the plastered
  // walls, the beaten-earth floor and the beamed ceiling it meets, dim with depth, lit at night by the room's lamp.
  let doorMesh = null, doorsOf = null; const doorU = { uDay: { value: 1 }, uFlame: { value: 0 }, uLit: { value: 1 } }; window.__doorU = doorU; // uLit: share of homes with a lamp burning (life.js)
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
  // On a phone the light volume (uploaded one texture at a time) waits until the city is on
  // screen, so it never adds to the peak while loading. The placeholders and the fade-in in
  // light-volume.js cover the first seconds. Not __arriving, unlike the wild pack in
  // land/wild.js: the first arrival runs behind the loading screen, so that would unpack it
  // inside the peak, and nothing waits for the light volume behind the curtain.
  if (portable) {
    const wait = setInterval(() => { const el = document.getElementById('load');
      if (!el || el.hidden) { clearInterval(wait); lightVolume.load(renderer); } }, 400);
  } else lightVolume.load(renderer);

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
  const loadPlaces = (tries = 0) => Promise.all(['sites', 'hamlets'].map((f) => { const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 60000);
    return fetch(`land/${f}.json?v=${f === 'sites' ? 141 : 121}`, { signal: ctl.signal }).then((r) => { if (!r.ok) throw Error(f + ' ' + r.status); return r.json(); }).finally(() => clearTimeout(timer)); })).then(([j, small]) => {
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
  }).catch((e) => { console.warn('places', e); window.__faults?.note('places not loaded: ' + (e && e.message || e)); if (tries < 5) setTimeout(() => loadPlaces(tries + 1), 15000); }); // a silent catch here left the curtain waiting for 'places' for ever
  loadPlaces();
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
  const NONE = []; // the shapes of a place by squares of 8 m, so that a town of thousands costs no more than a farm
  function nearCols(s, x, z, m) {
    if (s.cols.length < 12 || m > 2) return s.cols;
    if (s.byN !== s.cols.length) {
      s.byN = s.cols.length;
      // A walking grid has no single square. Remember the full scan for
      // subsequent queries too, until the collider collection changes.
      if (s.cols.some(k => k.t === 'g')) { s.by = null; return s.cols; }
      s.by = new Map();
      for (const k of s.cols) {
        const e = 2 + (k.t === 'b' ? Math.hypot(k.hw, k.hd) : k.t === 'c' ? k.r : k.r1);
        for (let i = Math.floor((k.x - e) / 8); i <= Math.floor((k.x + e) / 8); i++) for (let j = Math.floor((k.z - e) / 8); j <= Math.floor((k.z + e) / 8); j++) { const q = i * 65536 + j, L = s.by.get(q); L ? L.push(k) : s.by.set(q, [k]); }
      }
    }
    if (!s.by) return s.cols;
    return s.by.get(Math.floor(x / 8) * 65536 + Math.floor(z / 8)) || NONE; }
  // Reject distant towns before calculating an exact distance for each walker.
  function outsideSite(s, x, z) {
    const dx = x - s.x, dz = z - s.z;
    return Math.abs(dx) > s.R || Math.abs(dz) > s.R || Math.hypot(dx, dz) > s.R;
  }
  window.__siteHit = (x, z, m = 0.3) => {
    for (const s of siteCols.values()) {
      if (outsideSite(s, x, z)) continue;
      for (const k of nearCols(s, x, z, m)) {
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
      if (outsideSite(s, x, z)) continue;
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
    if (window.__siteBuild?.[site.id]) { const r = window.__siteBuild[site.id]({ THREE, site, grp, add, ring, tower, H, cx, cz, C, stoneBox, rnd, floors: curFloors, cols: curCols }); if (r && r.next) { grp.userData.job = r; return grp; } return r; } // a site in its own file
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
      } else if (site.id === 'machpelah') { // Herodian enclosure of drafted ashlars
        wallRect(cx, cz, 31, 56.4, 18.6, C.ashlar, y0 - 0.5); // the core inside the stones of the kit
        {  // the wall as it stands (mon3.py of the town kit): plain courses below, above them sixteen flat pilasters on a long side and eight on a short one. No gate of that time is known
          const A = 29.65, B = 16.95, y = y0 + 6, list = [], put = (k, n, e, r, a = 1) => list.push({ k, x: cx + n, y, z: cz + e, r, a }), h = Math.PI / 2;
          for (let i = 0; i < 16; i++) { const e = -A + 3.65 + 3.25 * (i + 0.5); put('mt7_t1', -B, e, h); put('mt7_t1', B, e, -h); }
          const L = (2 * B - 7.3) / 8; for (let i = 0; i < 8; i++) { const n = -B + 3.65 + L * (i + 0.5); put('mt7_t1', n, -A, 0, L / 3.25); put('mt7_t1', n, A, Math.PI, L / 3.25); }
          put('mt7_t2', -B, A, h); put('mt7_t2', B, -A, -h); put('mt7_t2', -B, -A, 0); put('mt7_t2', B, A, Math.PI);
          if (window.__townKit) __townKit.place(site.id, list); }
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
    const n = Math.min(site.houses, 320);
    return buildVillage(site, grp, add, H, cx, cz, n, wallC, greek);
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
  // The fishing boat of the whole game, after the hull found at Ginosar: 8.2 m long, 2.3 m wide, a closed floor of boards above the water line. Made by north/towns/boatjs.py.
  // __boat(THREE, sail) gives its meshes (wood, cloth) round the middle at the water line; __boat.at(THREE, x, z, angle, sail) puts them on the water there; __boat.floor: height of the boards
  { const DATA = [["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GBINGBINHRYQGRMNHxgRHRYQHxgRLCEYLSIYHhcQHxcQIBgRIRkSNykdMCQaHxgRFxIMGBMNFxINGRMNGhQOGRMOGRMNGBINIRkSKB8VJx4VGRMNUD0rVUAtPi8hHhcQIBgRNyodHxgRVkIuHxcQHhcQIBgRIhoSPi8hQDEiPC0gGRMNGBINOSsfGRMNGRMNGRMNGBMNGRMNFxIMHxgRVUAtHxgRIBgRIBgRHxgRHxgRHhcQHhcQLSIYNikdMiYbGRMNGBINGRMOFxIMGBINFxIMHRYPGBINGBINFxIMHxgRGRMNHhYQHRYQJh0UNikdKB4VHhcQHhcQHhcQJRwUOCoeJx4VHxcQGRMNGRMOGBINGRMOGhMOGRMNFxIMFxIMGRMNGhMOIRkSGRMNHxgRHhcQLCEYOCseLiMZHhcQHhcQHhcQKR8WOiwfIBgRHRYQGRMNGBINGBINGBINGhQOGRMNGRMOGBINOiwfQDEiGBINGBINTzwqV0IuRzYmHxcQHxcQNCccHhcQUT0rHRYQHRYQIBgRIBgRNikdOCoePzAiGBINGBINPC0gGhMOMyYbGBINGRMNGBINGRMNHhYQUz8sHxgRHhYQHxcQHxgRHxgRHhcQHRYQLSIYMSUaLSIYFxINMycbFxINGhMOFxIMGRMNGBINGBINGRMNGBINGxQOGBINHxcQHhcQJBsTKiAXIhoSIBgRHxgRHRYQLyMZPC0gKB4VIBgRGBINGRMNGBINFxIMGRMNGRMOGBINGRMNGhMOGRMNIRkSGBMNHRYQHhcQLCIYNSgcJx4VHxgRHRYPIBgRMCQZNSgcHhcQHhcQGRMNGRMNGBINGRMNFxIMGRMNGRMOFxIMPS4hPzAiGRMONSkdUz8sVEAtTDkoIBgRHxgROSsfIBgRW0UwHhYQHRYQHxcQHxgRQTEjOy0fOCseGBINGBINNyoeGBINMycbGRMNGBINGRMNGRMNHRYPVD8tIBgRHhcQHxcQIBgRHxcQIBgRHhcQKB8WNCccNSgcGBINLyQZGBINFxIMGRMNGBINGRMNFxIMGBMNGRMOHhcQGBINHxcQHxgRMiYbMiYbJBsTHxcQHRYQHRYQJx4VRDQkKR8WIBgRGBINGRMNGBINGBINGRMNGBINGBINGBINFxIMGBINHxgRFxIMHhcQHxcQJx4VNCccJh0UHhcQHxcQIBgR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GRMOGRMOIhoSFxINFxIMGRMOIRkSFxINRTQlVkEuVUEuKiAWIBgRJh0VHxgRHxgRHhcQIRkRHRYQHhcQPS4hOiwfPC0gPS4hGBINPC4gGRMNGRMNGBINGBINGRMNGBINHRYQHhcQHhcQIRkSHhcQHhcQHhcQHxcQHhcQKyEXKyEXLiMZGRMOGBINGRMNGRMNGRMNGRMNGxQOGBINGRMNIRkRIBgRGRMNJRwUHhcQHhcQIBgRLSIYNykdJRwUHRYPIBgRHhcQNSgcNyodGhMOGRMOFxIMFxINGBINGBINGRMNGRMOGRMNGBINHBUPGRMNIBgRHxgRHRYQHRYQNCgcMCQaIxoTHRYQHxcQHxgRNikdMycbGBINGRMNGRMNGRMOGBINGRMNJRwUGRMNGRMOFxIMLiMZGBINRjUmTzwqVUAtLiMZHxgRKB4VHxgRIBgRHhcQIBkRHhYQHxcQNyodPi8hQzMkNikdGBINPzAiGBINFxIMGRMNGRMNGBINGRMNHhcQIBgRHxgRHxgRHxcQHhcQIBgRHxgRHxcQKiAXPS4hLCEXGBINGRMNGBINGBINGRMOGBINHhcQGBINGRMNHRYPHRYQGRMOKyAXIBgRHRYQHRYQMiYbMSUaJx4VJh0VHRYPHRYQOSseOiwfFxINGBINGBINGRMNGBINGRMNGBINHhYQFxINGBINIxoTGBINLCEYJh0UIBgRIBgROiwfNCccMCUaKiAWHRYQHxcQOCseQzMkGRMNGBINGhMOGRMNGBMNGBINPzAiJh0VFxIMGRMOOiwfGBINQjIjVkEuUD0rLiMZHRYQLCEXHhcQHhcQIBgRHRYQHxcQHhcQPC4gPzAiOy0gPC0gGBINNyodGBMNGRMNGBINGBINFxIMGBINHhcQHhcQUj4sIBgRIBgRHhcQIhoSIBgRHRYQKB4VMycbNSgcGBINGRMNGRMNGRMNFxIMGBINHxgRGBINGRMNGhQOGBINGRMNKR8WJh0UHhcQHxgRKR8WKR8WOSwfJRwUHxgRHxgRNCccQzMkGBINGBINGRMOGBINGBINFxIMGBINIRkSGBINGRMNHxgRFxIMKB4VLiMYHRYQHhcQMSUaNCccPS8hLSIYHhcQHhcQPS4gPC0gGRMNGRMNGRMNFxINGRMOGBINPC0gNCccGRMNGBINQTEjGBINOiwfVEAtTDopMCUaHhcQHhcQHhcQV0IvHhcQHhcQHRYQHxgROSsfPC0gPC0gQjIjFxINPC0gFxINGBINGhMOGBINGRMNGhMOHxgRHRYPTzwqHhcQIRkRHRYQIhoSHRYQHRYPMiYbNyodKiAXGBINGBINFxIMGBINGBINGBINGRMNGRMNGBINHRYQGRMNGRMNMSUaJBwUHRYQHhcQMCQZLiMYMiYbHxcQIBgRHhcQMycbOCseGRMNGBINGBINGRMNGhMOGRMOGBINGBINGRMOGRMNIxoTGBINLyQZHxgRHhYQHhcQKiAXOiwfOSseOSseHhcQHxcQMiYbNyoeGRMNGBINGRMNGRMNGBINGRMNQTIjQjIjGRMNGBINOy0gFxIMPC4gTDopWUMvKiAXHRYQHhcQIBgRTjsqVEAtHhcQHxcQHxcQPC0gPi8hOiwfOCoeGBINPC0gFxIMGBINGRMNGRMNGBINGBMNHRYPHxcRTjsqHxcQHxcQIBgRIxoTHxgRHRYQLCEYNikdNikdGRMOGRMNNCgcGRMOGBINGRMNGRMNGRMNGRMOIBkRGRMNGRMONCccKyAXHhcQIBgRLCEXLSIYOy0gNykdHxgRHhcQMiYbQDAiGBINGRMNGBINGRMNGBMNFxIMGRMOIBgRGBINGRMNJRwUGRMONSgcKR8WIBgRHhcQLCEXMSUaOSsfMSYaHxgRHRYQMiYbPS4gGBINGBINGBINGRMNGRMOGRMNRTQlRDQlGRMOFxIMOSwfGBINOSseUz8sUT4rHxcQHhcQHhcQHxgRUT0rTDopIRkRIBgRIRkSNSgcOiwfNCccNikdGRMNNSgcGRMNGRMOGBINGBINGRMNGRMNIBgRHhcQUj4sIBgRHhcQHhYQJRwUHhcQHRYQKyAXNSgcLSIYGRMNGRMNPS4hGBINGRMOGRMNFxIMGRMNGRMNHxcQGRMNGBMNJx4VLiMYHhcQHRYQJx4VMiYbHxcQIhoSHhYQHRYQJx0VIRkSGBINGRMNGRMNFxINGRMNGRMOGBINHBUPGBINGBINIRkSGRMNIRkSJBwTIBgRHRYPKiAWIhoSNikdPi8hHxcQHhcQNSgcMyYbGBINGBINFxIMGRMNGBINGhMOQTEjQDEiGBINGBINPi8hFxINOiwfVEAtVkEuIBgRHhcQHxcQHhcQUT0rUT0rIRkSHxcRIRkSMSUaOSsePS8hNCccGBINOy0gGBINFxIMGBINGRMNGRMNGRMOIRkSHxcQTDopIBgRIBgRHxgRJBsTIBgRHxgRJBwTOiwfPC0gGRMNGRMNNCccGBINGRMNGhMOFxINGBINGBINHRYPGBINGBINMiYbKiAWHxcQHxcQKB8WNikdOSseMycbIBgRHhYQMCQaNikdGRMNGBINGBINGRMNGRMOGBMNGRMNHRYPGBINGRMNIBgRGBINOy0gMCQaHRYQHhcQMiYbNSgcNCccLyQZHhcQIBgRLyQZOCseGBMNFxIMFxINGBINGRMOGRMNNikdNyodFxIMGRMNNykdGRMNRDMkTTspVEAtLSIYIBgRHhcQHxgRUj4sUz8sHRYQHhcQHxgRNyodOSseOSsfNyodGRMONCgcGBINGRMNGBINGBINGRMOGRMNHxgRHxgRUz8sHhYQHxcQHxgRIRkSHxgRHhcQJBwTOCoeNCgcGRMNGBINOywfGRMNGRMNGBINGRMNFxINGBMNGhQOGRMNGBINOiwfNSgcHhcQHxcRKB4VLCEXOiwfLyQZHhcQHhcQIhkSLiMZGBINGBINGhMOGRMNGBINFxIMGRMNIxsTGBINGBINGRMNFxINLCEYLiMZHRYQHhYQHxgRJh0VNSgdOSseHxgRHhcQLiMZQzMkGBINFxIMGBINGBINGBINGRMNRDQkPy8hGBINGBINMiYbGBINOSsfV0IuV0IuMSUaHhYQHRYQIRkSSzkoVEAtHhYQHRYQHxgROSseNyodNSgcNSgcGRMONikdGRMNGRMNGBINGBINGBINGRMOHhcQHhcQUT0rHxgRIBgRHxcRKB4VHxgRHhcQKiAWPC4gLiMYFxIMGRMONCgcGRMOGRMOGBINGRMOFxINGRMNHBUPGRMNGBMNNCccLiMZHxgRHRYQLCIYMCUaOy0gNSgcHhcQHhcQKB4VNyoeGBINGBINGRMNGBINFxINGBINGBINIhoSFxINGBINHhcQGBINNCccNikdHRYQHhcQLiMZNSgcOSsePzAiHxcQHRYQKB4VNikdGRMNGBINGRMNGBINGRMNGRMNPS4hOiwfGRMOGRMNLCIYGRMNOSwfUz8tVEAtLyMZIBgRHRYQHxcQHxgRV0IvHRYQHRYQHxgRNyodPi8hPS4gOCoeGBINPC4gGRMNGBINGRMNGBINGBINGRMNIRkSHxcRUj4sHhcQHxgRHhcQKyEXHhcQHxcQJBsTNikdNyodFxIMGBINGBINGBINFxIMGRMNFxIMFxINGRMNHRYQGRMNFxINKyEXMSUaHhcQHhcQJBsTMSUaPS8hLCEXHxcQHxgRJhwUMyYbGRMOGBINGBINGRMNFxINGBINGhMOJh0UFxIMFxIMHRYPGRMONSgdLCEXHxcRHRYQKB8WMSUaPzAiPzAiHRYQHhcQLCEYPS4gGBMNGBINGRMNGRMNGRMNFxINQzMkPi8hGBINFxINKyEXGRMOOCoeWUMvTzwqKyEXHhYQHhcQIhoSHhcQUz8sHxgRIBgRIBgRPS4hQDAiOCoeNyoeFxIMPC4gGRMNFxIMGBINGBINGRMNFxIMHxcQHhcQVkEuHxgRHRYQHxgRJx4VHhcQHhcQJBsTNSgdNyodGRMNFxIMGRMOGRMNGRMNGRMNGRMNGBINFxINHBUPGBINFxINMCUaKiAWIBgRHhcQKiAWKR8WPS4gMCQaIBgRHxgRJh0UMSUaGRMOGRMNGBINGBINFxIMGBMNFxIMLCIYGBMNGBINJBsTGBINLyQZMSUaHhcQHxcQJx4VLSIYPC0gOCseHxgRHRYPIhoSNyodGRMNGRMNGBINGBINGBINGBINRDMkPzAiGRMNGBINJRwUGBINPC4gUT0rUz8tNCccHhcQIBgRIRkSHxcQVkEuHRYQHhcQHxcQNikdOy0gPzAiPi8hGRMNPC0gGBINFxINFxIMGBINGRMNFxIMIBkRHhcQUz8sHxgRHhcQIBgRLiMZHhcQHRYQHxgRNikdOCseFxINGRMNGRMNGBINGBMNGBINGRMOGBMNFxIMGRMNFxINGRMNLiMZLiMZHhcQHhcQHRYQJBsTOiwfNikdHRYPHRYQIRkSJx0VGhMOGRMNFxIMGBINFxIMGBINGBINJRwUGBINFxIMHBYPFxIMQzMkMyYbHhcQHxcQIhoSJx0VNyodPS4hHxgRHhYQIBgRLCEXGBINGBINGRMNGRMNFxIMGBINPi8hOiwfFxINGRMNGBINGRMNPC4gVUEuW0UxOSsfHxcQIBgRHxgRHxcQHxcQHxgRIBgRHRYQPS4gQDEiQzMkPC0gGRMNOSseGRMNGBINGRMNGRMNGBINFxIMHxgRIBgRVUEuIBgRHRYQHhcQKiAWHRYQHxcRHxgRKB8VNCccGBINGRMOGRMNGRMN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IBYOFxAKIxsTMSUaPC4gQzMkGBEKGxMMHBMMGRELJBsTKB4VJh0UJBsTFxAKIRcOJBgPFxAKJRwUKB8WKyEXLSIYFg8KFxAKHxUNHhQNIxsTJRwUJRwUJBsTGBAKFw8KGBAKFxAKJRwUJRwULCIYKiAWFxAKFg8JIBYOJRkQJRwULyQZJBsTMycbFxAKHxUNHRQNFg8KOSseQjIjPi8hPC4gGxIMGRELGhILGxIMJBwTJh0UJRwUKR8WFg8JIxgPIhcPFxAKKyEXKyEXMycbKyEXFg8JFxAKHBMMIhoSJx0VJBsTKB4VFg8KFxAKFg8JFg8KIxsTJRwUKyEXJBwTGBAKGBAKFg8KIxgPJRwUJhwUJBwTJh0UGBAKFg8KFg8JFw8KPy8hPC4gNSgcJRwUHRQMHxUNFxAKIxsTKR8WIxsTJRwUGBAKIBYOFxAKFxAKKyEXKiAXMycbOywfFxAKGBAKHhQNIRYOJBwUJBwTJx4VIxoSGRELFg8JFg8KFxAKKyAXLCIYKyAXLyQZHBMMHRQMGxMMHRQNLCIYKyAXLyMZLCEXHBMMHRQNGhILGhILLCIYKyEXMCQZLSIYHRQNGxIMGxMMLCIYLSIYLSIYKyAXGxIMHBMMGxMMGhILLCEYLiMZLyQZLSMYGxMMHBMMLCEXKiAWLCEYLSIYHBMMGxIMGxMMLyQZMycbLiMZLSIYHxUNIBYOMSEVMyMWPi8hPS4hMCUaPC4gHBMMKRwSJBgPHBMMW0UwSzkoTzwqUz8sIhcPIRcOJxsRJBkQLiMZLyQZLSIYMiYbGxMMMSIVLB4THRQNPi8hKyEXRDQlLiMZHRQMHRQMJxoRKx0TLCIYLyQZLCIYKiAWGxIMHhUNHhUNKyEXLyQZLCIYMSUaIBYOIBYOKBsRJhoRMyYbNyoeKyAXOCoeJRkQHRQMRjUmTzwqWEMvSDYmGxMMIhcPIhcPLiMYLiMZLCEXMSUaHRQMKRwSKx4TIBYOMSUaMiYbOSseOSsfGxIMGxIMKBsRMCQaMSUaLiMZLSIYGxMMHBMMGxMMGxMMLiMYfV9DKiAWfV9DHRQMHRQMHRQMGxMMKiAXLCEXKyEXKyEXTzYiHBMMHBMMUTcjKyEXLiMYLCIYLSIYHRQMHRQMHRQMHBMMKyEXKyAXhmZIhGVHHBMMHBMMHRQMGxMMLyMZLiMYLSIYLiMYGxILGhILHRQMLiMZLCEXLCEYLCIYHBMMTDQhHRQM","FAABAAAAFQACAAEAFgADAAIAFwAEAAMAGAAFAAQAGQAGAAUAGgAHAAYAGwAIAAcAHAAJAAgAHQAKAAkAHgALAAoAHwAMAAsAIAANAAwAIQAOAA0AIgAPAA4AIwAQAA8AJAARABAAJQASABEAEwAUAAAAFAAVAAEAFQAWAAIAFgAXAAMAFwAYAAQAGAAZAAUAGQAaAAYAGgAbAAcAGwAcAAgAHAAdAAkAHQAeAAoAHgAfAAsAHwAgAAwAIAAhAA0AIQAiAA4AIgAjAA8AIwAkABAAJAAlABEAJgAnADoAJwAoADsAKAApADwAKQAqAD0AKgArAD4AKwAsAD8ALAAtAEAALQAuAEEALgAvAEIALwAwAEMAMAAxAEQAMQAyAEUAMgAzAEYAMwA0AEcANAA1AEgANQA2AEkANgA3AEoANwA4AEsAJgA6ADkAJwA7ADoAKAA8ADsAKQA9ADwAKgA+AD0AKwA/AD4ALABAAD8ALQBBAEAALgBCAEEALwBDAEIAMABEAEMAMQBFAEQAMgBGAEUAMwBHAEYANABIAEcANQBJAEgANgBKAEkANwBLAEoAYABNAEwAYQBOAE0AYgBPAE4AYwBQAE8AZABRAFAAZQBSAFEAZgBTAFIAZwBUAFMAaABVAFQAaQBWAFUAagBXAFYAawBYAFcAbABZAFgAbQBaAFkAbgBbAFoAbwBcAFsAcABdAFwAcQBeAF0AXwBgAEwAYABhAE0AYQBiAE4AYgBjAE8AYwBkAFAAZABlAFEAZQBmAFIAZgBnAFMAZwBoAFQAaABpAFUAaQBqAFYAagBrAFcAawBsAFgAbABtAFkAbQBuAFoAbgBvAFsAbwBwAFwAcABxAF0AcgBzAIYAcwB0AIcAdAB1AIgAdQB2AIkAdgB3AIoAdwB4AIsAeAB5AIwAeQB6AI0AegB7AI4AewB8AI8AfAB9AJAAfQB+AJEAfgB/AJIAfwCAAJMAgACBAJQAgQCCAJUAggCDAJYAgwCEAJcAcgCGAIUAcwCHAIYAdACIAIcAdQCJAIgAdgCKAIkAdwCLAIoAeACMAIsAeQCNAIwAegCOAI0AewCPAI4AfACQAI8AfQCRAJAAfgCSAJEAfwCTAJIAgACUAJMAgQCVAJQAggCWAJUAgwCXAJYArACZAJgArQCaAJkArgCbAJoArwCcAJsAsACdAJwAsQCeAJ0AsgCfAJ4AswCgAJ8AtAChAKAAtQCiAKEAtgCjAKIAtwCkAKMAuAClAKQAuQCmAKUAugCnAKYAuwCoAKcAvACpAKgAvQCqAKkAqwCsAJgArACtAJkArQCuAJoArgCvAJsArwCwAJwAsACxAJ0AsQCyAJ4AsgCzAJ8AswC0AKAAtAC1AKEAtQC2AKIAtgC3AKMAtwC4AKQAuAC5AKUAuQC6AKYAugC7AKcAuwC8AKgAvAC9AKkAvgC/ANIAvwDAANMAwADBANQAwQDCANUAwgDDANYAwwDEANcAxADFANgAxQDGANkAxgDHANoAxwDIANsAyADJANwAyQDKAN0AygDLAN4AywDMAN8AzADNAOAAzQDOAOEAzgDPAOIAzwDQAOMAvgDSANEAvwDTANIAwADUANMAwQDVANQAwgDWANUAwwDXANYAxADYANcAxQDZANgAxgDaANkAxwDbANoAyADcANsAyQDdANwAygDeAN0AywDfAN4AzADgAN8AzQDhAOAAzgDiAOEAzwDjAOIA+ADlAOQA+QDmAOUA+gDnAOYA+wDoAOcA/ADpAOgA/QDqAOkA/gDrAOoA/wDsAOsAAAHtAOwAAQHuAO0AAgHvAO4AAwHwAO8ABAHxAPAABQHyAPEABgHzAPIABwH0APMACAH1APQACQH2APUA9wD4AOQA+AD5AOUA+QD6AOYA+gD7AOcA+wD8AOgA/AD9AOkA/QD+AOoA/gD/AOsA/wAAAewAAAEBAe0AAQECAe4AAgEDAe8AAwEEAfAABAEFAfEABQEGAfIABgEHAfMABwEIAfQACAEJAfUACgELAR4BCwEMAR8BDAENASABDQEOASEBDgEPASIBDwEQASMBEAERASQBEQESASUBEgETASYBEwEUAScBFAEVASgBFQEWASkBFgEXASoBFwEYASsBGAEZASwBGQEaAS0BGgEbAS4BGwEcAS8BCgEeAR0BCwEfAR4BDAEgAR8BDQEhASABDgEiASEBDwEjASIBEAEkASMBEQElASQBEgEmASUBEwEnASYBFAEoAScBFQEpASgBFgEqASkBFwErASoBGAEsASsBGQEtASwBGgEuAS0BGwEvAS4BRAExATABRQEyATEBRgEzATIBRwE0ATMBSAE1ATQBSQE2ATUBSgE3ATYBSwE4ATcBTAE5ATgBTQE6ATkBTgE7AToBTwE8ATsBUAE9ATwBUQE+AT0BUgE/AT4BUwFAAT8BVAFBAUABVQFCAUEBQwFEATABRAFFATEBRQFGATIBRgFHATMBRwFIATQBSAFJATUBSQFKATYBSgFLATcBSwFMATgBTAFNATkBTQFOAToBTgFPATsBTwFQATwBUAFRAT0BUQFSAT4BUgFTAT8BUwFUAUABVAFVAUEBVgFXAWoBVwFYAWsBWAFZAWwBWQFaAW0BWgFbAW4BWwFcAW8BXAFdAXABXQFeAXEBXgFfAXIBXwFgAXMBYAFhAXQBYQFiAXUBYgFjAXYBYwFkAXcBZAFlAXgBZQFmAXkBZgFnAXoBZwFoAXsBVgFqAWkBVwFrAWoBWAFsAWsBWQFtAWwBWgFuAW0BWwFvAW4BXAFwAW8BXQFxAXABXgFyAXEBXwFzAXIBYAF0AXMBYQF1AXQBYgF2AXUBYwF3AXYBZAF4AXcBZQF5AXgBZgF6AXkBZwF7AXoBkAF9AXwBkQF+AX0BkgF/AX4BkwGAAX8BlAGBAYABlQGCAYEBlgGDAYIBlwGEAYMBmAGFAYQBmQGGAYUBmgGHAYYBmwGIAYcBnAGJAYgBnQGKAYkBngGLAYoBnwGMAYsBoAGNAYwBoQGOAY0BjwGQAXwBkAGRAX0BkQGSAX4BkgGTAX8BkwGUAYABlAGVAYEBlQGWAYIBlgGXAYMBlwGYAYQBmAGZAYUBmQGaAYYBmgGbAYcBmwGcAYgBnAGdAYkBnQGeAYoBngGfAYsBnwGgAYwBoAGhAY0BogGjAbYBowGkAbcBpAGlAbgBpQGmAbkBpgGnAboBpwGoAbsBqAGpAbwBqQGqAb0BqgGrAb4BqwGsAb8BrAGtAcABrQGuAcEBrgGvAcIBrwGwAcMBsAGxAcQBsQGyAcUBsgGzAcYBswG0AccBogG2AbUBowG3AbYBpAG4AbcBpQG5AbgBpgG6AbkBpwG7AboBqAG8AbsBqQG9AbwBqgG+Ab0BqwG/Ab4BrAHAAb8BrQHBAcABrgHCAcEBrwHDAcIBsAHEAcMBsQHFAcQBsgHGAcUBswHHAcYB3AHJAcgB3QHKAckB3gHLAcoB3wHMAcsB4AHNAcwB4QHOAc0B4gHPAc4B4wHQAc8B5AHRAdAB5QHSAdEB5gHTAdIB5wHUAdMB6AHVAdQB6QHWAdUB6gHXAdYB6wHYAdcB7AHZAdgB7QHaAdkB2wHcAcgB3AHdAckB3QHeAcoB3gHfAcsB3wHgAcwB4AHhAc0B4QHiAc4B4gHjAc8B4wHkAdAB5AHlAdEB5QHmAdIB5gHnAdMB5wHoAdQB6AHpAdUB6QHqAdYB6gHrAdcB6wHsAdgB7AHtAdkB7gHvAQIC7wHwAQMC8AHxAQQC8QHyAQUC8gHzAQYC8wH0AQcC9AH1AQgC9QH2AQkC9gH3AQoC9wH4AQsC+AH5AQwC+QH6AQ0C+gH7AQ4C+wH8AQ8C/AH9ARAC/QH+AREC/gH/ARIC/wEAAhMC7gECAgEC7wEDAgIC8AEEAgMC8QEFAgQC8gEGAgUC8wEHAgYC9AEIAgcC9QEJAggC9gEKAgkC9wELAgoC+AEMAgsC+QENAgwC+gEOAg0C+wEPAg4C/AEQAg8C/QERAhAC/gESAhEC/wETAhICFAIVAhwCFQIWAh0CFgIXAh4CFwIYAh8CGAIZAiACGQIaAiECFAIcAhsCFQIdAhwCFgIeAh0CFwIfAh4CGAIgAh8CGQIhAiACKAIjAiICKAIkAiMCKAIlAiQCKAImAiUCKAInAiYCKAIiAicCKQIqAi8CKgIrAi8CKwIsAi8CLAItAi8CLQIuAi8CLgIpAi8CMAIxAjgCMQIyAjkCMgIzAjoCMwI0AjsCNAI1AjwCNQI2Aj0CMAI4AjcCMQI5AjgCMgI6AjkCMwI7AjoCNAI8AjsCNQI9AjwCRAI/Aj4CRAJAAj8CRAJBAkACRAJCAkECRAJDAkICRAI+AkMCRQJGAksCRgJHAksCRwJIAksCSAJJAksCSQJKAksCSgJFAksCTAJNAlQCTQJOAlUCTgJPAlYCTwJQAlcCUAJRAlgCUQJSAlkCTAJUAlMCTQJVAlQCTgJWAlUCTwJXAlYCUAJYAlcCUQJZAlgCYAJbAloCYAJcAlsCYAJdAlwCYAJeAl0CYAJfAl4CYAJaAl8CYQJiAmcCYgJjAmcCYwJkAmcCZAJlAmcCZQJmAmcCZgJhAmcCaAJpAnACaQJqAnECagJrAnICawJsAnMCbAJtAnQCbQJuAnUCaAJwAm8CaQJxAnACagJyAnECawJzAnICbAJ0AnMCbQJ1AnQCfAJ3AnYCfAJ4AncCfAJ5AngCfAJ6AnkCfAJ7AnoCfAJ2AnsCfQJ+AoMCfgJ/AoMCfwKAAoMCgAKBAoMCgQKCAoMCggJ9AoMChAKFAowChQKGAo0ChgKHAo4ChwKIAo8CiAKJApACiQKKApEChAKMAosChQKNAowChgKOAo0ChwKPAo4CiAKQAo8CiQKRApACmAKTApICmAKUApMCmAKVApQCmAKWApUCmAKXApYCmAKSApcCmQKaAp8CmgKbAp8CmwKcAp8CnAKdAp8CnQKeAp8CngKZAp8CoAKhAqgCoQKiAqkCogKjAqoCowKkAqsCpAKlAqwCpQKmAq0CoAKoAqcCoQKpAqgCogKqAqkCowKrAqoCpAKsAqsCpQKtAqwCtAKvAq4CtAKwAq8CtAKxArACtAKyArECtAKzArICtAKuArMCtQK2ArsCtgK3ArsCtwK4ArsCuAK5ArsCuQK6ArsCugK1ArsCvAK9AsQCvQK+AsUCvgK/AsYCvwLAAscCwALBAsgCwQLCAskCvALEAsMCvQLFAsQCvgLGAsUCvwLHAsYCwALIAscCwQLJAsgC0ALLAsoC0ALMAssC0ALNAswC0ALOAs0C0ALPAs4C0ALKAs8C0QLSAtcC0gLTAtcC0wLUAtcC1ALVAtcC1QLWAtcC1gLRAtcC2ALZAuAC2QLaAuEC2gLbAuIC2wLcAuMC3ALdAuQC3QLeAuUC2ALgAt8C2QLhAuAC2gLiAuEC2wLjAuIC3ALkAuMC3QLlAuQC7ALnAuYC7ALoAucC7ALpAugC7ALqAukC7ALrAuoC7ALmAusC7QLuAvMC7gLvAvMC7wLwAvMC8ALxAvMC8QLyAvMC8gLtAvMC9AL1AvwC9QL2Av0C9gL3Av4C9wL4Av8C+AL5AgAD+QL6AgED9AL8AvsC9QL9AvwC9gL+Av0C9wL/Av4C+AIAA/8C+QIBAwADCAMDAwIDCAMEAwMDCAMFAwQDCAMGAwUDCAMHAwYDCAMCAwcDCQMKAw8DCgMLAw8DCwMMAw8DDAMNAw8DDQMOAw8DDgMJAw8DEAMRAxgDEQMSAxkDEgMTAxoDEwMUAxsDFAMVAxwDFQMWAx0DEAMYAxcDEQMZAxgDEgMaAxkDEwMbAxoDFAMcAxsDFQMdAxwDJAMfAx4DJAMgAx8DJAMhAyADJAMiAyEDJAMjAyIDJAMeAyMDJQMmAysDJgMnAysDJwMoAysDKAMpAysDKQMqAysDKgMlAysDLAMtAzQDLQMuAzUDLgMvAzYDLwMwAzcDMAMxAzgDMQMyAzkDLAM0AzMDLQM1AzQDLgM2AzUDLwM3AzYDMAM4AzcDMQM5AzgDQAM7AzoDQAM8AzsDQAM9AzwDQAM+Az0DQAM/Az4DQAM6Az8DQQNCA0cDQgNDA0cDQwNEA0cDRANFA0cDRQNGA0cDRgNBA0cDSANJA1ADSQNKA1EDSgNLA1IDSwNMA1MDTANNA1QDTQNOA1UDSANQA08DSQNRA1ADSgNSA1EDSwNTA1IDTANUA1MDTQNVA1QDXANXA1YDXANYA1cDXANZA1gDXANaA1kDXANbA1oDXANWA1sDXQNeA2MDXgNfA2MDXwNgA2MDYANhA2MDYQNiA2MDYgNdA2MDZANlA2wDZQNmA20DZgNnA24DZwNoA28DaANpA3ADaQNqA3EDZANsA2sDZQNtA2wDZgNuA20DZwNvA24DaANwA28DaQNxA3ADeANzA3IDeAN0A3MDeAN1A3QDeAN2A3UDeAN3A3YDeANyA3cDeQN6A38DegN7A38DewN8A38DfAN9A38DfQN+A38DfgN5A38DgAOBA4gDgQOCA4kDggODA4oDgwOEA4sDhAOFA4wDhQOGA40DgAOIA4cDgQOJA4gDggOKA4kDgwOLA4oDhAOMA4sDhQONA4wDlAOPA44DlAOQA48DlAORA5ADlAOSA5EDlAOTA5IDlAOOA5MDlQOWA5sDlgOXA5sDlwOYA5sDmAOZA5sDmQOaA5sDmgOVA5sDnAOdA6QDnQOeA6UDngOfA6YDnwOgA6cDoAOhA6gDoQOiA6kDnAOkA6MDnQOlA6QDngOmA6UDnwOnA6YDoAOoA6cDoQOpA6gDsAOrA6oDsAOsA6sDsAOtA6wDsAOuA60DsAOvA64DsAOqA68DsQOyA7cDsgOzA7cDswO0A7cDtAO1A7cDtQO2A7cDtgOxA7cDuAO5A8ADuQO6A8EDugO7A8IDuwO8A8MDvAO9A8QDvQO+A8UDuAPAA78DuQPBA8ADugPCA8EDuwPDA8IDvAPEA8MDvQPFA8QDzAPHA8YDzAPIA8cDzAPJA8gDzAPKA8kDzAPLA8oDzAPGA8sDzQPOA9MDzgPPA9MDzwPQA9MD0APRA9MD0QPSA9MD0gPNA9MD1APVA9wD1QPWA90D1gPXA94D1wPYA98D2APZA+AD2QPaA+ED1APcA9sD1QPdA9wD1gPeA90D1wPfA94D2APgA98D2QPhA+AD6APjA+ID6APkA+MD6APlA+QD6APmA+UD6APnA+YD6APiA+cD6QPqA+8D6gPrA+8D6wPsA+8D7APtA+8D7QPuA+8D7gPpA+8D8APxA/gD8QPyA/kD8gPzA/oD8wP0A/sD9AP1A/wD9QP2A/0D8AP4A/cD8QP5A/gD8gP6A/kD8wP7A/oD9AP8A/sD9QP9A/wDBAT/A/4DBAQABP8DBAQBBAAEBAQCBAEEBAQDBAIEBAT+AwMEBQQGBAsEBgQHBAsEBwQIBAsECAQJBAsECQQKBAsECgQFBAsEDAQNBBMEDQQOBBQEDgQPBBUEDwQQBBYEEAQRBBcEDAQTBBIEDQQUBBMEDgQVBBQEDwQWBBUEEAQXBBYEHQQZBBgEHQQaBBkEHQQbBBoEHQQcBBsEHQQYBBwEHgQfBCMEHwQgBCMEIAQhBCMEIQQiBCMEIgQeBCMEJAQlBCsEJQQmBCwEJgQnBC0EJwQoBC4EKAQpBC8EJAQrBCoEJQQsBCsEJgQtBCwEJwQuBC0EKAQvBC4ENQQxBDAENQQyBDEENQQzBDIENQQ0BDMENQQwBDQENgQ3BDsENwQ4BDsEOAQ5BDsEOQQ6BDsEOgQ2BDsEPAQ9BEMEPQQ+BEQEPgQ/BEUEPwRABEYEQARBBEcEPARDBEIEPQREBEMEPgRFBEQEPwRGBEUEQARHBEYETQRJBEgETQRKBEkETQRLBEoETQRMBEsETQRIBEwETgRPBFMETwRQBFMEUARRBFMEUQRSBFMEUgROBFMEVARVBFsEVQRWBFwEVgRXBF0EVwRYBF4EWARZBF8EVARbBFoEVQRcBFsEVgRdBFwEVwReBF0EWARfBF4EZQRhBGAEZQRiBGEEZQRjBGIEZQRkBGMEZQRgBGQEZgRnBGsEZwRoBGsEaARpBGsEaQRqBGsEagRmBGsEbARtBHMEbQRuBHQEbgRvBHUEbwRwBHYEcARxBHcEbARzBHIEbQR0BHMEbgR1BHQEbwR2BHUEcAR3BHYEfQR5BHgEfQR6BHkEfQR7BHoEfQR8BHsEfQR4BHwEfgR/BIMEfwSABIMEgASBBIMEgQSCBIMEggR+BIMEhASFBIsEhQSGBIwEhgSHBI0EhwSIBI4EiASJBI8EhASLBIoEhQSMBIsEhgSNBIwEhwSOBI0EiASPBI4ElQSRBJAElQSSBJEElQSTBJIElQSUBJMElQSQBJQElgSXBJsElwSYBJsEmASZBJsEmQSaBJsEmgSWBJsEnASdBKMEnQSeBKQEngSfBKUEnwSgBKYEoAShBKcEnASjBKIEnQSkBKMEngSlBKQEnwSmBKUEoASnBKYErQSpBKgErQSqBKkErQSrBKoErQSsBKsErQSoBKwErgSvBLMErwSwBLMEsASxBLMEsQSyBLMEsgSuBLMEtAS1BLsEtQS2BLwEtgS3BL0EtwS4BL4EuAS5BL8EtAS7BLoEtQS8BLsEtgS9BLwEtwS+BL0EuAS/BL4ExQTBBMAExQTCBMEExQTDBMIExQTEBMMExQTABMQExgTHBMsExwTIBMsEyATJBMsEyQTKBMsEygTGBMsEzATNBNMEzQTOBNQEzgTPBNUEzwTQBNYE0ATRBNcEzATTBNIEzQTUBNMEzgTVBNQEzwTWBNUE0ATXBNYE3QTZBNgE3QTaBNkE3QTbBNoE3QTcBNsE3QTYBNwE3gTfBOME3wTgBOME4AThBOME4QTiBOME4gTeBOME5ATlBOsE5QTmBOwE5gTnBO0E5wToBO4E6ATpBO8E5ATrBOoE5QTsBOsE5gTtBOwE5wTuBO0E6ATvBO4E9QTxBPAE9QTyBPEE9QTzBPIE9QT0BPME9QTwBPQE9gT3BPsE9wT4BPsE+AT5BPsE+QT6BPsE+gT2BPsE/AT9BAMF/QT+BAQF/gT/BAUF/wQABQYFAAUBBQcF/AQDBQIF/QQEBQMF/gQFBQQF/wQGBQUFAAUHBQYFDQUJBQgFDQUKBQkFDQULBQoFDQUMBQsFDQUIBQwFDgUPBRMFDwUQBRMFEAURBRMFEQUSBRMFEgUOBRMFFAUVBRsFFQUWBRwFFgUXBR0FFwUYBR4FGAUZBR8FFAUbBRoFFQUcBRsFFgUdBRwFFwUeBR0FGAUfBR4FJQUhBSAFJQUiBSEFJQUjBSIFJQUkBSMFJQUgBSQFJgUnBSsFJwUoBSsFKAUpBSsFKQUqBSsFKgUmBSsFLAUtBTMFLQUuBTQFLgUvBTUFLwUwBTYFMAUxBTcFLAUzBTIFLQU0BTMFLgU1BTQFLwU2BTUFMAU3BTYFPQU5BTgFPQU6BTkFPQU7BToFPQU8BTsFPQU4BTwFPgU/BUMFPwVABUMFQAVBBUMFQQVCBUMFQgU+BUMFRAVFBUsFRQVGBUwFRgVHBU0FRwVIBU4FSAVJBU8FRAVLBUoFRQVMBUsFRgVNBUwFRwVOBU0FSAVPBU4FVQVRBVAFVQVSBVEFVQVTBVIFVQVUBVMFVQVQBVQFVgVXBVsFVwVYBVsFWAVZBVsFWQVaBVsFWgVWBVsFXAVdBWMFXQVeBWQFXgVfBWUFXwVgBWYFYAVhBWcFXAVjBWIFXQVkBWMFXgVlBWQFXwVmBWUFYAVnBWYFbQVpBWgFbQVqBWkFbQVrBWoFbQVsBWsFbQVoBWwFbgVvBXMFbwVwBXMFcAVxBXMFcQVyBXMFcgVuBXMFdAV1BXsFdQV2BXwFdgV3BX0FdwV4BX4FeAV5BX8FdAV7BXoFdQV8BXsFdgV9BXwFdwV+BX0FeAV/BX4FhQWBBYAFhQWCBYEFhQWDBYIFhQWEBYMFhQWABYQFhgWHBYsFhwWIBYsFiAWJBYsFiQWKBYsFigWGBYsFjAWNBZMFjQWOBZQFjgWPBZUFjwWQBZYFkAWRBZcFjAWTBZIFjQWUBZMFjgWVBZQFjwWWBZUFkAWXBZYFnQWZBZgFnQWaBZkFnQWbBZoFnQWcBZsFnQWYBZwFngWfBaMFnwWgBaMFoAWhBaMFoQWiBaMFogWeBaMFpAWlBasFpQWmBawFpgWnBa0FpwWoBa4FqAWpBa8FpAWrBaoFpQWsBasFpgWtBawFpwWuBa0FqAWvBa4FtQWxBbAFtQWyBbEFtQWzBbIFtQW0BbMFtQWwBbQFtgW3BbsFtwW4BbsFuAW5BbsFuQW6BbsFugW2BbsFvAW9BcMFvQW+BcQFvgW/BcUFvwXABcYFwAXBBccFvAXDBcIFvQXEBcMFvgXFBcQFvwXGBcUFwAXHBcYFzQXJBcgFzQXKBckFzQXLBcoFzQXMBcsFzQXIBcwFzgXPBdMFzwXQBdMF0AXRBdMF0QXSBdMF0gXOBdMF1AXVBdsF1QXWBdwF1gXXBd0F1wXYBd4F2AXZBd8F1AXbBdoF1QXcBdsF1gXdBdwF1wXeBd0F2AXfBd4F5QXhBeAF5QXiBeEF5QXjBeIF5QXkBeMF5QXgBeQF5gXnBesF5wXoBesF6AXpBesF6QXqBesF6gXmBesF7AXtBfMF7QXuBfQF7gXvBfUF7wXwBfYF8AXxBfcF7AXzBfIF7QX0BfMF7gX1BfQF7wX2BfUF8AX3BfYF/QX5BfgF/QX6BfkF/QX7BfoF/QX8BfsF/QX4BfwF/gX/BQMG/wUABgMGAAYBBgMGAQYCBgMGAgb+BQMGBAYFBgsGBQYGBgwGBgYHBg0GBwYIBg4GCAYJBg8GBAYLBgoGBQYMBgsGBgYNBgwGBwYOBg0GCAYPBg4GFQYRBhAGFQYSBhEGFQYTBhIGFQYUBhMGFQYQBhQGFgYXBhsGFwYYBhsGGAYZBhsGGQYaBhsGGgYWBhsGHAYdBiMGHQYeBiQGHgYfBiUGHwYgBiYGIAYhBicGHAYjBiIGHQYkBiMGHgYlBiQGHwYmBiUGIAYnBiYGLQYpBigGLQYqBikGLQYrBioGLQYsBisGLQYoBiwGLgYvBjMGLwYwBjMGMAYxBjMGMQYyBjMGMgYuBjMGNAY1BjsGNQY2BjwGNgY3Bj0GNwY4Bj4GOAY5Bj8GNAY7BjoGNQY8BjsGNgY9BjwGNwY+Bj0GOAY/Bj4GRQZBBkAGRQZCBkEGRQZDBkIGRQZEBkMGRQZABkQGRgZHBksGRwZIBksGSAZJBksGSQZKBksGSgZGBksGTAZNBlMGTQZOBlQGTgZPBlUGTwZQBlYGUAZRBlcGTAZTBlIGTQZUBlMGTgZVBlQGTwZWBlUGUAZXBlYGXQZZBlgGXQZaBlkGXQZbBloGXQZcBlsGXQZYBlwGXgZfBmMGXwZgBmMGYAZhBmMGYQZiBmMGYgZeBmMGZAZlBmsGZQZmBmwGZgZnBm0GZwZoBm4GaAZpBm8GZAZrBmoGZQZsBmsGZgZtBmwGZwZuBm0GaAZvBm4GdQZxBnAGdQZyBnEGdQZzBnIGdQZ0BnMGdQZwBnQGdgZ3BnsGdwZ4BnsGeAZ5BnsGeQZ6BnsGegZ2BnsGfAZ9BoMGfQZ+BoQGfgZ/BoUGfwaABoYGgAaBBocGfAaDBoIGfQaEBoMGfgaFBoQGfwaGBoUGgAaHBoYGjQaJBogGjQaKBokGjQaLBooGjQaMBosGjQaIBowGjgaPBpMGjwaQBpMGkAaRBpMGkQaSBpMGkgaOBpMGlAaVBpsGlQaWBpwGlgaXBp0GlwaYBp4GmAaZBp8GlAabBpoGlQacBpsGlgadBpwGlwaeBp0GmAafBp4GpQahBqAGpQaiBqEGpQajBqIGpQakBqMGpQagBqQGpganBqsGpwaoBqsGqAapBqsGqQaqBqsGqgamBqsGrAatBrMGrQauBrQGrgavBrUGrwawBrYGsAaxBrcGrAazBrIGrQa0BrMGrga1BrQGrwa2BrUGsAa3BrYGvQa5BrgGvQa6BrkGvQa7BroGvQa8BrsGvQa4BrwGvga/BsMGvwbABsMGwAbBBsMGwQbCBsMGwga+BsMGxAbFBssGxQbGBswGxgbHBs0GxwbIBs4GyAbJBs8GxAbLBsoGxQbMBssGxgbNBswGxwbOBs0GyAbPBs4G1QbRBtAG1QbSBtEG1QbTBtIG1QbUBtMG1QbQBtQG1gbXBtsG1wbYBtsG2AbZBtsG2QbaBtsG2gbWBtsG3AbdBuMG3QbeBuQG3gbfBuUG3wbgBuYG4AbhBucG3AbjBuIG3QbkBuMG3gblBuQG3wbmBuUG4AbnBuYG7QbpBugG7QbqBukG7QbrBuoG7QbsBusG7QboBuwG7gbvBvMG7wbwBvMG8AbxBvMG8QbyBvMG8gbuBvMG9Ab1BvsG9Qb2BvwG9gb3Bv0G9wb4Bv4G+Ab5Bv8G9Ab7BvoG9Qb8BvsG9gb9BvwG9wb+Bv0G+Ab/Bv4GBQcBBwAHBQcCBwEHBQcDBwIHBQcEBwMHBQcABwQHBgcHBwsHBwcIBwsHCAcJBwsHCQcKBwsHCgcGBwsHDAcNBxMHDQcOBxQHDgcPBxUHDwcQBxYHEAcRBxcHDAcTBxIHDQcUBxMHDgcVBxQHDwcWBxUHEAcXBxYHHQcZBxgHHQcaBxkHHQcbBxoHHQccBxsHHQcYBxwHHgcfByMHHwcgByMHIAchByMHIQciByMHIgceByMHJAclBysHJQcmBywHJgcnBy0HJwcoBy4HKAcpBy8HJAcrByoHJQcsBysHJgctBywHJwcuBy0HKAcvBy4HNQcxBzAHNQcyBzEHNQczBzIHNQc0BzMHNQcwBzQHNgc3BzsHNwc4BzsHOAc5BzsHOQc6BzsHOgc2BzsHPAc9B0MHPQc+B0QHPgc/B0UHPwdAB0YHQAdBB0cHPAdDB0IHPQdEB0MHPgdFB0QHPwdGB0UHQAdHB0YHTQdJB0gHTQdKB0kHTQdLB0oHTQdMB0sHTQdIB0wHTgdPB1MHTwdQB1MHUAdRB1MHUQdSB1MHUgdOB1MHVAdVB1sHVQdWB1wHVgdXB10HVwdYB14HWAdZB18HVAdbB1oHVQdcB1sHVgddB1wHVwdeB10HWAdfB14HZQdhB2AHZQdiB2EHZQdjB2IHZQdkB2MHZQdgB2QHZgdnB2sHZwdoB2sHaAdpB2sHaQdqB2sHagdmB2sHbAdtB3MHbQduB3QHbgdvB3UHbwdwB3YHcAdxB3cHbAdzB3IHbQd0B3MHbgd1B3QHbwd2B3UHcAd3B3YHfQd5B3gHfQd6B3kHfQd7B3oHfQd8B3sHfQd4B3wHfgd/B4MHfweAB4MHgAeBB4MHgQeCB4MHggd+B4MHhAeFB4sHhQeGB4wHhgeHB40HhweIB44HiAeJB48HhAeLB4oHhQeMB4sHhgeNB4wHhweOB40HiAePB44HlQeRB5AHlQeSB5EHlQeTB5IHlQeUB5MHlQeQB5QHlgeXB5sHlweYB5sHmAeZB5sHmQeaB5sHmgeWB5sHnAedB6MHnQeeB6QHngefB6UHnwegB6YHoAehB6cHnAejB6IHnQekB6MHngelB6QHnwemB6UHoAenB6YHrQepB6gHrQeqB6kHrQerB6oHrQesB6sHrQeoB6wHrgevB7MHrwewB7MHsAexB7MHsQeyB7MHsgeuB7MHtAe1B7sHtQe2B7wHtge3B70Htwe4B74HuAe5B78HtAe7B7oHtQe8B7sHtge9B7wHtwe+B70HuAe/B74HxQfBB8AHxQfCB8EHxQfDB8IHxQfEB8MHxQfAB8QHxgfHB8sHxwfIB8sHyAfJB8sHyQfKB8sHygfGB8sHzAfNB9MHzQfOB9QHzgfPB9UHzwfQB9YH0AfRB9cHzAfTB9IHzQfUB9MHzgfVB9QHzwfWB9UH0AfXB9YH3QfZB9gH3QfaB9kH3QfbB9oH3QfcB9sH3QfYB9wH3gffB+MH3wfgB+MH4AfhB+MH4QfiB+MH4gfeB+MH5AflB+sH5QfmB+wH5gfnB+0H5wfoB+4H6AfpB+8H5AfrB+oH5QfsB+sH5gftB+wH5wfuB+0H6AfvB+4H9QfxB/AH9QfyB/EH9QfzB/IH9Qf0B/MH9QfwB/QH9gf3B/sH9wf4B/sH+Af5B/sH+Qf6B/sH+gf2B/sH/Af9BwMI/Qf+BwQI/gf/BwUI/wcACAYIAAgBCAcI/AcDCAII/QcECAMI/gcFCAQI/wcGCAUIAAgHCAYIDQgJCAgIDQgKCAkIDQgLCAoIDQgMCAsIDQgICAwIDggPCBMIDwgQCBMIEAgRCBMIEQgSCBMIEggOCBMIFAgVCBsIFQgWCBwIFggXCB0IFwgYCB4IGAgZCB8IFAgbCBoIFQgcCBsIFggdCBwIFwgeCB0IGAgfCB4IJQghCCAIJQgiCCEIJQgjCCIIJQgkCCMIJQggCCQIJggnCCsIJwgoCCsIKAgpCCsIKQgqCCsIKggmCCsILAgtCDMILQguCDQILggvCDUILwgwCDYIMAgxCDcILAgzCDIILQg0CDMILgg1CDQILwg2CDUIMAg3CDYIPQg5CDgIPQg6CDkIPQg7CDoIPQg8CDsIPQg4CDwIPgg/CEMIPwhACEMIQAhBCEMIQQhCCEMIQgg+CEMIRAhFCEsIRQhGCEwIRghHCE0IRwhICE4ISAhJCE8IRAhLCEoIRQhMCEsIRghNCEwIRwhOCE0ISAhPCE4IVQhRCFAIVQhSCFEIVQhTCFIIVQhUCFMIVQhQCFQIVghXCFsIVwhYCFsIWAhZCFsIWQhaCFsIWghWCFsIXAhdCGMIXQheCGQIXghfCGUIXwhgCGYIYAhhCGcIXAhjCGIIXQhkCGMIXghlCGQIXwhmCGUIYAhnCGYIbQhpCGgIbQhqCGkIbQhrCGoIbQhsCGsIbQhoCGwIbghvCHMIbwhwCHMIcAhxCHMIcQhyCHMIcghuCHMIdAh1CHsIdQh2CHwIdgh3CH0Idwh4CH4IeAh5CH8IdAh7CHoIdQh8CHsIdgh9CHwIdwh+CH0IeAh/CH4IhQiBCIAIhQiCCIEIhQiDCIIIhQiECIMIhQiACIQIhgiHCIsIhwiICIsIiAiJCIsIiQiKCIsIigiGCIsIjAiNCJMIjQiOCJQIjgiPCJUIjwiQCJYIkAiRCJcIjAiTCJIIjQiUCJMIjgiVCJQIjwiWCJUIkAiXCJYInQiZCJgInQiaCJkInQibCJoInQicCJsInQiYCJwIngifCKMInwigCKMIoAihCKMIoQiiCKMIogieCKMIpAilCKsIpQimCKwIpginCK0IpwioCK4IqAipCK8IpAirCKoIpQisCKsIpgitCKwIpwiuCK0IqAivCK4ItQixCLAItQiyCLEItQizCLIItQi0CLMItQiwCLQItgi3CLsItwi4CLsIuAi5CLsIuQi6CLsIugi2CLsIvAi9CMMIvQi+CMQIvgi/CMUIvwjACMYIwAjBCMcIvAjDCMIIvQjECMMIvgjFCMQIvwjGCMUIwAjHCMYIzQjJCMgIzQjKCMkIzQjLCMoIzQjMCMsIzQjICMwIzgjPCNMIzwjQCNMI0AjRCNMI0QjSCNMI0gjOCNMI1AjVCNsI1QjWCNwI1gjXCN0I1wjYCN4I2AjZCN8I1AjbCNoI1QjcCNsI1gjdCNwI1wjeCN0I2AjfCN4I5QjhCOAI5QjiCOEI5QjjCOII5QjkCOMI5QjgCOQI5gjnCOsI5wjoCOsI6AjpCOsI6QjqCOsI6gjmCOsI7AjtCPMI7QjuCPQI7gjvCPUI7wjwCPYI8AjxCPcI7AjzCPII7Qj0CPMI7gj1CPQI7wj2CPUI8Aj3CPYI/Qj5CPgI/Qj6CPkI/Qj7CPoI/Qj8CPsI/Qj4CPwI/gj/CAMJ/wgACQMJAAkBCQMJAQkCCQMJAgn+CAMJBAkFCQsJBQkGCQwJBgkHCQ0JBwkICQ4JCAkJCQ8JBAkLCQoJBQkMCQsJBgkNCQwJBwkOCQ0JCAkPCQ4JFQkRCRAJFQkSCREJFQkTCRIJFQkUCRMJFQkQCRQJFgkXCRsJFwkYCRsJGAkZCRsJGQkaCRsJGgkWCRsJHAkdCSMJHQkeCSQJHgkfCSUJHwkgCSYJIAkhCScJHAkjCSIJHQkkCSMJHgklCSQJHwkmCSUJIAknCSYJLQkpCSgJLQkqCSkJLQkrCSoJLQksCSsJLQkoCSwJLgkvCTMJLwkwCTMJMAkxCTMJMQkyCTMJMgkuCTMJNAk1CTsJNQk2CTwJNgk3CT0JNwk4CT4JOAk5CT8JNAk7CToJNQk8CTsJNgk9CTwJNwk+CT0JOAk/CT4JRQlBCUAJRQlCCUEJRQlDCUIJRQlECUMJRQlACUQJRglHCUsJRwlICUsJSAlJCUsJSQlKCUsJSglGCUsJTAlNCVMJTQlOCVQJTglPCVUJTwlQCVYJUAlRCVcJTAlTCVIJTQlUCVMJTglVCVQJTwlWCVUJUAlXCVYJXQlZCVgJXQlaCVkJXQlbCVoJXQlcCVsJXQlYCVwJXglfCWMJXwlgCWMJYAlhCWMJYQliCWMJYgleCWMJZAllCWsJZQlmCWwJZglnCW0JZwloCW4JaAlpCW8JZAlrCWoJZQlsCWsJZgltCWwJZwluCW0JaAlvCW4JdQlxCXAJdQlyCXEJdQlzCXIJdQl0CXMJdQlwCXQJdgl3CXsJdwl4CXsJeAl5CXsJeQl6CXsJegl2CXsJfAl9CYMJfQl+CYQJfgl/CYUJfwmACYYJgAmBCYcJfAmDCYIJfQmECYMJfgmFCYQJfwmGCYUJgAmHCYYJjQmJCYgJjQmKCYkJjQmLCYoJjQmMCYsJjQmICYwJjgmPCZMJjwmQCZMJkAmRCZMJkQmSCZMJkgmOCZMJlAmVCZsJlQmWCZwJlgmXCZ0JlwmYCZ4JmAmZCZ8JlAmbCZoJlQmcCZsJlgmdCZwJlwmeCZ0JmAmfCZ4JpQmhCaAJpQmiCaEJpQmjCaIJpQmkCaMJpQmgCaQJpgmnCasJpwmoCasJqAmpCasJqQmqCasJqgmmCasJrAmtCcAJrQmuCcEJrgmvCcIJrwmwCcMJsAmxCcQJsQmyCcUJsgmzCcYJswm0CccJtAm1CcgJtQm2CckJtgm3CcoJtwm4CcsJuAm5CcwJuQm6Cc0Jugm7Cc4Juwm8Cc8JvAm9CdAJvQm+CdEJrAnACb8JrQnBCcAJrgnCCcEJrwnDCcIJsAnECcMJsQnFCcQJsgnGCcUJswnHCcYJtAnICccJtQnJCcgJtgnKCckJtwnLCcoJuAnMCcsJuQnNCcwJugnOCc0JuwnPCc4JvAnQCc8JvQnRCdAJ5gnTCdIJ5wnUCdMJ6AnVCdQJ6QnWCdUJ6gnXCdYJ6wnYCdcJ7AnZCdgJ7QnaCdkJ7gnbCdoJ7wncCdsJ8AndCdwJ8QneCd0J8gnfCd4J8wngCd8J9AnhCeAJ9QniCeEJ9gnjCeIJ9wnkCeMJ5QnmCdIJ5gnnCdMJ5wnoCdQJ6AnpCdUJ6QnqCdYJ6gnrCdcJ6wnsCdgJ7AntCdkJ7QnuCdoJ7gnvCdsJ7wnwCdwJ8AnxCd0J8QnyCd4J8gnzCd8J8wn0CeAJ9An1CeEJ9Qn2CeIJ9gn3CeMJ+An5CQwK+Qn6CQ0K+gn7CQ4K+wn8CQ8K/An9CRAK/Qn+CREK/gn/CRIK/wkAChMKAAoBChQKAQoCChUKAgoDChYKAwoEChcKBAoFChgKBQoGChkKBgoHChoKBwoIChsKCAoJChwKCQoKCh0K+AkMCgsK+QkNCgwK+gkOCg0K+wkPCg4K/AkQCg8K/QkRChAK/gkSChEK/wkTChIKAAoUChMKAQoVChQKAgoWChUKAwoXChYKBAoYChcKBQoZChgKBgoaChkKBwobChoKCAocChsKCQodChwKMgofCh4KMwogCh8KNAohCiAKNQoiCiEKNgojCiIKNwokCiMKOAolCiQKOQomCiUKOgonCiYKOwooCicKPAopCigKPQoqCikKPgorCioKPwosCisKQAotCiwKQQouCi0KQgovCi4KQwowCi8KMQoyCh4KMgozCh8KMwo0CiAKNAo1CiEKNQo2CiIKNgo3CiMKNwo4CiQKOAo5CiUKOQo6CiYKOgo7CicKOwo8CigKPAo9CikKPQo+CioKPgo/CisKPwpACiwKQApBCi0KQQpCCi4KQgpDCi8KRApFClgKRQpGClkKRgpHCloKRwpIClsKSApJClwKSQpKCl0KSgpLCl4KSwpMCl8KTApNCmAKTQpOCmEKTgpPCmIKTwpQCmMKUApRCmQKUQpSCmUKUgpTCmYKUwpUCmcKVApVCmgKVQpWCmkKRApYClcKRQpZClgKRgpaClkKRwpbCloKSApcClsKSQpdClwKSgpeCl0KSwpfCl4KTApgCl8KTQphCmAKTgpiCmEKTwpjCmIKUApkCmMKUQplCmQKUgpmCmUKUwpnCmYKVApoCmcKVQppCmgKfgprCmoKfwpsCmsKgAptCmwKgQpuCm0KggpvCm4KgwpwCm8KhApxCnAKhQpyCnEKhgpzCnIKhwp0CnMKiAp1CnQKiQp2CnUKigp3CnYKiwp4CncKjAp5CngKjQp6CnkKjgp7CnoKjwp8CnsKfQp+CmoKfgp/CmsKfwqACmwKgAqBCm0KgQqCCm4KggqDCm8KgwqECnAKhAqFCnEKhQqGCnIKhgqHCnMKhwqICnQKiAqJCnUKiQqKCnYKigqLCncKiwqMCngKjAqNCnkKjQqOCnoKjgqPCnsKkAqRCqQKkQqSCqUKkgqTCqYKkwqUCqcKlAqVCqgKlQqWCqkKlgqXCqoKlwqYCqsKmAqZCqwKmQqaCq0KmgqbCq4KmwqcCq8KnAqdCrAKnQqeCrEKngqfCrIKnwqgCrMKoAqhCrQKoQqiCrUKkAqkCqMKkQqlCqQKkgqmCqUKkwqnCqYKlAqoCqcKlQqpCqgKlgqqCqkKlwqrCqoKmAqsCqsKmQqtCqwKmgquCq0KmwqvCq4KnAqwCq8KnQqxCrAKngqyCrEKnwqzCrIKoAq0CrMKoQq1CrQKygq3CrYKywq4CrcKzAq5CrgKzQq6CrkKzgq7CroKzwq8CrsK0Aq9CrwK0Qq+Cr0K0gq/Cr4K0wrACr8K1ArBCsAK1QrCCsEK1grDCsIK1wrECsMK2ArFCsQK2QrGCsUK2grHCsYK2wrICscKyQrKCrYKygrLCrcKywrMCrgKzArNCrkKzQrOCroKzgrPCrsKzwrQCrwK0ArRCr0K0QrSCr4K0grTCr8K0wrUCsAK1ArVCsEK1QrWCsIK1grXCsMK1wrYCsQK2ArZCsUK2QraCsYK2grbCscK3ArdCvAK3QreCvEK3grfCvIK3wrgCvMK4ArhCvQK4QriCvUK4grjCvYK4wrkCvcK5ArlCvgK5QrmCvkK5grnCvoK5wroCvsK6ArpCvwK6QrqCv0K6grrCv4K6wrsCv8K7ArtCgAL7QruCgEL3ArwCu8K3QrxCvAK3gryCvEK3wrzCvIK4Ar0CvMK4Qr1CvQK4gr2CvUK4wr3CvYK5Ar4CvcK5Qr5CvgK5gr6CvkK5wr7CvoK6Ar8CvsK6Qr9CvwK6gr+Cv0K6wr/Cv4K7AoAC/8K7QoBCwALFgsDCwILFwsECwMLGAsFCwQLGQsGCwULGgsHCwYLGwsICwcLHAsJCwgLHQsKCwkLHgsLCwoLHwsMCwsLIAsNCwwLIQsOCw0LIgsPCw4LIwsQCw8LJAsRCxALJQsSCxELJgsTCxILJwsUCxMLFQsWCwILFgsXCwMLFwsYCwQLGAsZCwULGQsaCwYLGgsbCwcLGwscCwgLHAsdCwkLHQseCwoLHgsfCwsLHwsgCwwLIAshCw0LIQsiCw4LIgsjCw8LIwskCxALJAslCxELJQsmCxILJgsnCxMLKAspCzwLKQsqCz0LKgsrCz4LKwssCz8LLAstC0ALLQsuC0ELLgsvC0ILLwswC0MLMAsxC0QLMQsyC0ULMgszC0YLMws0C0cLNAs1C0gLNQs2C0kLNgs3C0oLNws4C0sLOAs5C0wLOQs6C00LKAs8CzsLKQs9CzwLKgs+Cz0LKws/Cz4LLAtACz8LLQtBC0ALLgtCC0ELLwtDC0ILMAtEC0MLMQtFC0QLMgtGC0ULMwtHC0YLNAtIC0cLNQtJC0gLNgtKC0kLNwtLC0oLOAtMC0sLOQtNC0wLYgtPC04LYwtQC08LZAtRC1ALZQtSC1ELZgtTC1ILZwtUC1MLaAtVC1QLaQtWC1ULagtXC1YLawtYC1cLbAtZC1gLbQtaC1kLbgtbC1oLbwtcC1sLcAtdC1wLcQteC10LcgtfC14LcwtgC18LYQtiC04LYgtjC08LYwtkC1ALZAtlC1ELZQtmC1ILZgtnC1MLZwtoC1QLaAtpC1ULaQtqC1YLagtrC1cLawtsC1gLbAttC1kLbQtuC1oLbgtvC1sLbwtwC1wLcAtxC10LcQtyC14LcgtzC18LdAt1C4gLdQt2C4kLdgt3C4oLdwt4C4sLeAt5C4wLeQt6C40Legt7C44Lewt8C48LfAt9C5ALfQt+C5ELfgt/C5ILfwuAC5MLgAuBC5QLgQuCC5ULgguDC5YLgwuEC5cLhAuFC5gLhQuGC5kLdAuIC4cLdQuJC4gLdguKC4kLdwuLC4oLeAuMC4sLeQuNC4wLeguOC40LewuPC44LfAuQC48LfQuRC5ALfguSC5ELfwuTC5ILgAuUC5MLgQuVC5QLgguWC5ULgwuXC5YLhAuYC5cLhQuZC5gLrgubC5oLrwucC5sLsAudC5wLsQueC50LsgufC54LswugC58LtAuhC6ALtQuiC6ELtgujC6ILtwukC6MLuAulC6QLuQumC6ULugunC6YLuwuoC6cLvAupC6gLvQuqC6kLvgurC6oLvwusC6sLrQuuC5oLrguvC5sLrwuwC5wLsAuxC50LsQuyC54LsguzC58Lswu0C6ALtAu1C6ELtQu2C6ILtgu3C6MLtwu4C6QLuAu5C6ULuQu6C6YLugu7C6cLuwu8C6gLvAu9C6kLvQu+C6oLvgu/C6sLwAvBC8gLwQvCC8kLwgvDC8oLwwvEC8sLxAvFC8wLxQvGC80LwAvIC8cLwQvJC8gLwgvKC8kLwwvLC8oLxAvMC8sLxQvNC8wL1AvPC84L1AvQC88L1AvRC9AL1AvSC9EL1AvTC9IL1AvOC9ML1QvWC9sL1gvXC9sL1wvYC9sL2AvZC9sL2QvaC9sL2gvVC9sL3AvdC+QL3QveC+UL3gvfC+YL3wvgC+cL4AvhC+gL4QviC+kL3AvkC+ML3QvlC+QL3gvmC+UL3wvnC+YL4AvoC+cL4QvpC+gL8AvrC+oL8AvsC+sL8AvtC+wL8AvuC+0L8AvvC+4L8AvqC+8L8QvyC/cL8gvzC/cL8wv0C/cL9Av1C/cL9Qv2C/cL9gvxC/cL+Av5CwAM+Qv6CwEM+gv7CwIM+wv8CwMM/Av9CwQM/Qv+CwUM+AsADP8L+QsBDAAM+gsCDAEM+wsDDAIM/AsEDAMM/QsFDAQMDAwHDAYMDAwIDAcMDAwJDAgMDAwKDAkMDAwLDAoMDAwGDAsMDQwODBMMDgwPDBMMDwwQDBMMEAwRDBMMEQwSDBMMEgwNDBMMFAwVDBwMFQwWDB0MFgwXDB4MFwwYDB8MGAwZDCAMGQwaDCEMFAwcDBsMFQwdDBwMFgweDB0MFwwfDB4MGAwgDB8MGQwhDCAMKAwjDCIMKAwkDCMMKAwlDCQMKAwmDCUMKAwnDCYMKAwiDCcMKQwqDC8MKgwrDC8MKwwsDC8MLAwtDC8MLQwuDC8MLgwpDC8MMAwxDDgMMQwyDDkMMgwzDDoMMww0DDsMNAw1DDwMNQw2DD0MMAw4DDcMMQw5DDgMMgw6DDkMMww7DDoMNAw8DDsMNQw9DDwMRAw/DD4MRAxADD8MRAxBDEAMRAxCDEEMRAxDDEIMRAw+DEMMRQxGDEsMRgxHDEsMRwxIDEsMSAxJDEsMSQxKDEsMSgxFDEsMTAxNDFQMTQxODFUMTgxPDFYMTwxQDFcMUAxRDFgMUQxSDFkMTAxUDFMMTQxVDFQMTgxWDFUMTwxXDFYMUAxYDFcMUQxZDFgMYAxbDFoMYAxcDFsMYAxdDFwMYAxeDF0MYAxfDF4MYAxaDF8MYQxiDGcMYgxjDGcMYwxkDGcMZAxlDGcMZQxmDGcMZgxhDGcMaAxpDHAMaQxqDHEMagxrDHIMawxsDHMMbAxtDHQMbQxuDHUMaAxwDG8MaQxxDHAMagxyDHEMawxzDHIMbAx0DHMMbQx1DHQMfAx3DHYMfAx4DHcMfAx5DHgMfAx6DHkMfAx7DHoMfAx2DHsMfQx+DIMMfgx/DIMMfwyADIMMgAyBDIMMgQyCDIMMggx9DIMMhAyFDIwMhQyGDI0MhgyHDI4MhwyIDI8MiAyJDJAMiQyKDJEMhAyMDIsMhQyNDIwMhgyODI0MhwyPDI4MiAyQDI8MiQyRDJAMmAyTDJIMmAyUDJMMmAyVDJQMmAyWDJUMmAyXDJYMmAySDJcMmQyaDJ8MmgybDJ8MmwycDJ8MnAydDJ8MnQyeDJ8MngyZDJ8MoAyhDKgMoQyiDKkMogyjDKoMowykDKsMpAylDKwMpQymDK0MoAyoDKcMoQypDKgMogyqDKkMowyrDKoMpAysDKsMpQytDKwMtAyvDK4MtAywDK8MtAyxDLAMtAyyDLEMtAyzDLIMtAyuDLMMtQy2DLsMtgy3DLsMtwy4DLsMuAy5DLsMuQy6DLsMugy1DLsMvAy9DMQMvQy+DMUMvgy/DMYMvwzADMcMwAzBDMgMwQzCDMkMvAzEDMMMvQzFDMQMvgzGDMUMvwzHDMYMwAzIDMcMwQzJDMgM0AzLDMoM0AzMDMsM0AzNDMwM0AzODM0M0AzPDM4M0AzKDM8M0QzSDNcM0gzTDNcM0wzUDNcM1AzVDNcM1QzWDNcM1gzRDNcM2AzZDOAM2QzaDOEM2gzbDOIM2wzcDOMM3AzdDOQM3QzeDOUM2AzgDN8M2QzhDOAM2gziDOEM2wzjDOIM3AzkDOMM3QzlDOQM7AznDOYM7AzoDOcM7AzpDOgM7AzqDOkM7AzrDOoM7AzmDOsM7QzuDPMM7gzvDPMM7wzwDPMM8AzxDPMM8QzyDPMM8gztDPMM9Az1DPwM9Qz2DP0M9gz3DP4M9wz4DP8M+Az5DAAN+Qz6DAEN9Az8DPsM9Qz9DPwM9gz+DP0M9wz/DP4M+AwADf8M+QwBDQANCA0DDQINCA0EDQMNCA0FDQQNCA0GDQUNCA0HDQYNCA0CDQcNCQ0KDQ8NCg0LDQ8NCw0MDQ8NDA0NDQ8NDQ0ODQ8NDg0JDQ8NEA0RDRgNEQ0SDRkNEg0TDRoNEw0UDRsNFA0VDRwNFQ0WDR0NEA0YDRcNEQ0ZDRgNEg0aDRkNEw0bDRoNFA0cDRsNFQ0dDRwNJA0fDR4NJA0gDR8NJA0hDSANJA0iDSENJA0jDSINJA0eDSMNJQ0mDSsNJg0nDSsNJw0oDSsNKA0pDSsNKQ0qDSsNKg0lDSsNLA0tDTQNLQ0uDTUNLg0vDTYNLw0wDTcNMA0xDTgNMQ0yDTkNLA00DTMNLQ01DTQNLg02DTUNLw03DTYNMA04DTcNMQ05DTgNQA07DToNQA08DTsNQA09DTwNQA0+DT0NQA0/DT4NQA06DT8NQQ1CDUcNQg1DDUcNQw1EDUcNRA1FDUcNRQ1GDUcNRg1BDUcNSA1JDVANSQ1KDVENSg1LDVINSw1MDVMNTA1NDVQNTQ1ODVUNSA1QDU8NSQ1RDVANSg1SDVENSw1TDVINTA1UDVMNTQ1VDVQNXA1XDVYNXA1YDVcNXA1ZDVgNXA1aDVkNXA1bDVoNXA1WDVsNXQ1eDWMNXg1fDWMNXw1gDWMNYA1hDWMNYQ1iDWMNYg1dDWMNZA1lDWwNZQ1mDW0NZg1nDW4NZw1oDW8NaA1pDXANaQ1qDXENZA1sDWsNZQ1tDWwNZg1uDW0NZw1vDW4NaA1wDW8NaQ1xDXANeA1zDXINeA10DXMNeA11DXQNeA12DXUNeA13DXYNeA1yDXcNeQ16DX8Neg17DX8New18DX8NfA19DX8NfQ1+DX8Nfg15DX8NgA2BDYgNgQ2CDYkNgg2DDYoNgw2EDYsNhA2FDYwNhQ2GDY0NgA2IDYcNgQ2JDYgNgg2KDYkNgw2LDYoNhA2MDYsNhQ2NDYwNlA2PDY4NlA2QDY8NlA2RDZANlA2SDZENlA2TDZINlA2ODZMNlQ2WDZsNlg2XDZsNlw2YDZsNmA2ZDZsNmQ2aDZsNmg2VDZsNnA2dDaQNnQ2eDaUNng2fDaYNnw2gDacNoA2hDagNoQ2iDakNnA2kDaMNnQ2lDaQNng2mDaUNnw2nDaYNoA2oDacNoQ2pDagNsA2rDaoNsA2sDasNsA2tDawNsA2uDa0NsA2vDa4NsA2qDa8NsQ2yDbcNsg2zDbcNsw20DbcNtA21DbcNtQ22DbcNtg2xDbcNuA25Db8NuQ26DcANug27DcENuw28DcINvA29DcMNuA2/Db4NuQ3ADb8Nug3BDcANuw3CDcENvA3DDcINyQ3FDcQNyQ3GDcUNyQ3HDcYNyQ3IDccNyQ3EDcgNyg3LDc8Nyw3MDc8NzA3NDc8NzQ3ODc8Nzg3KDc8N0A3RDdcN0Q3SDdgN0g3TDdkN0w3UDdoN1A3VDdsN0A3XDdYN0Q3YDdcN0g3ZDdgN0w3aDdkN1A3bDdoN4Q3dDdwN4Q3eDd0N4Q3fDd4N4Q3gDd8N4Q3cDeAN4g3jDecN4w3kDecN5A3lDecN5Q3mDecN5g3iDecN6A3pDe8N6Q3qDfAN6g3rDfEN6w3sDfIN7A3tDfMN6A3vDe4N6Q3wDe8N6g3xDfAN6w3yDfEN7A3zDfIN+Q31DfQN+Q32DfUN+Q33DfYN+Q34DfcN+Q30DfgN+g37Df8N+w38Df8N/A39Df8N/Q3+Df8N/g36Df8NAA4BDgcOAQ4CDggOAg4DDgkOAw4EDgoOBA4FDgsOAA4HDgYOAQ4IDgcOAg4JDggOAw4KDgkOBA4LDgoOEQ4NDgwOEQ4ODg0OEQ4PDg4OEQ4QDg8OEQ4MDhAOEg4TDhcOEw4UDhcOFA4VDhcOFQ4WDhcOFg4SDhcOGA4ZDh8OGQ4aDiAOGg4bDiEOGw4cDiIOHA4dDiMOGA4fDh4OGQ4gDh8OGg4hDiAOGw4iDiEOHA4jDiIOKQ4lDiQOKQ4mDiUOKQ4nDiYOKQ4oDicOKQ4kDigOKg4rDi8OKw4sDi8OLA4tDi8OLQ4uDi8OLg4qDi8OMA4xDjcOMQ4yDjgOMg4zDjkOMw40DjoONA41DjsOMA43DjYOMQ44DjcOMg45DjgOMw46DjkONA47DjoOQQ49DjwOQQ4+Dj0OQQ4/Dj4OQQ5ADj8OQQ48DkAOQg5DDkcOQw5EDkcORA5FDkcORQ5GDkcORg5CDkcOSA5JDk8OSQ5KDlAOSg5LDlEOSw5MDlIOTA5NDlMOSA5PDk4OSQ5QDk8OSg5RDlAOSw5SDlEOTA5TDlIOWQ5VDlQOWQ5WDlUOWQ5XDlYOWQ5YDlcOWQ5UDlgOWg5bDl8OWw5cDl8OXA5dDl8OXQ5eDl8OXg5aDl8OYA5hDmcOYQ5iDmgOYg5jDmkOYw5kDmoOZA5lDmsOYA5nDmYOYQ5oDmcOYg5pDmgOYw5qDmkOZA5rDmoOcQ5tDmwOcQ5uDm0OcQ5vDm4OcQ5wDm8OcQ5sDnAOcg5zDncOcw50DncOdA51DncOdQ52DncOdg5yDncOeA55Dn8OeQ56DoAOeg57DoEOew58DoIOfA59DoMOeA5/Dn4OeQ6ADn8Oeg6BDoAOew6CDoEOfA6DDoIOiQ6FDoQOiQ6GDoUOiQ6HDoYOiQ6IDocOiQ6EDogOig6LDo8Oiw6MDo8OjA6NDo8OjQ6ODo8Ojg6KDo8OkA6RDpcOkQ6SDpgOkg6TDpkOkw6UDpoOlA6VDpsOkA6XDpYOkQ6YDpcOkg6ZDpgOkw6aDpkOlA6bDpoOoQ6dDpwOoQ6eDp0OoQ6fDp4OoQ6gDp8OoQ6cDqAOog6jDqcOow6kDqcOpA6lDqcOpQ6mDqcOpg6iDqcOqA6pDq8OqQ6qDrAOqg6rDrEOqw6sDrIOrA6tDrMOqA6vDq4OqQ6wDq8Oqg6xDrAOqw6yDrEOrA6zDrIOuQ61DrQOuQ62DrUOuQ63DrYOuQ64DrcOuQ60DrgOug67Dr8Ouw68Dr8OvA69Dr8OvQ6+Dr8Ovg66Dr8OwA7BDscOwQ7CDsgOwg7DDskOww7EDsoOxA7FDssOwA7HDsYOwQ7IDscOwg7JDsgOww7KDskOxA7LDsoO0Q7NDswO0Q7ODs0O0Q7PDs4O0Q7QDs8O0Q7MDtAO0g7TDtcO0w7UDtcO1A7VDtcO1Q7WDtcO1g7SDtcO2A7ZDt8O2Q7aDuAO2g7bDuEO2w7cDuIO3A7dDuMO2A7fDt4O2Q7gDt8O2g7hDuAO2w7iDuEO3A7jDuIO6Q7lDuQO6Q7mDuUO6Q7nDuYO6Q7oDucO6Q7kDugO6g7rDu8O6w7sDu8O7A7tDu8O7Q7uDu8O7g7qDu8O8A7xDvcO8Q7yDvgO8g7zDvkO8w70DvoO9A71DvsO8A73DvYO8Q74DvcO8g75DvgO8w76DvkO9A77DvoOAQ/9DvwOAQ/+Dv0OAQ//Dv4OAQ8AD/8OAQ/8DgAPAg8DDwcPAw8EDwcPBA8FDwcPBQ8GDwcPBg8CDwcPCA8JDw8PCQ8KDxAPCg8LDxEPCw8MDxIPDA8NDxMPCA8PDw4PCQ8QDw8PCg8RDxAPCw8SDxEPDA8TDxIPGQ8VDxQPGQ8WDxUPGQ8XDxYPGQ8YDxcPGQ8UDxgPGg8bDx8PGw8cDx8PHA8dDx8PHQ8eDx8PHg8aDx8PIA8hDycPIQ8iDygPIg8jDykPIw8kDyoPJA8lDysPIA8nDyYPIQ8oDycPIg8pDygPIw8qDykPJA8rDyoPMQ8tDywPMQ8uDy0PMQ8vDy4PMQ8wDy8PMQ8sDzAPMg8zDzcPMw80DzcPNA81DzcPNQ82DzcPNg8yDzcPOA85Dz8POQ86D0APOg87D0EPOw88D0IPPA89D0MPOA8/Dz4POQ9ADz8POg9BD0APOw9CD0EPPA9DD0IPSQ9FD0QPSQ9GD0UPSQ9HD0YPSQ9ID0cPSQ9ED0gPSg9LD08PSw9MD08PTA9ND08PTQ9OD08PTg9KD08PUA9RD1cPUQ9SD1gPUg9TD1kPUw9UD1oPVA9VD1sPUA9XD1YPUQ9YD1cPUg9ZD1gPUw9aD1kPVA9bD1oPYQ9dD1wPYQ9eD10PYQ9fD14PYQ9gD18PYQ9cD2APYg9jD2cPYw9kD2cPZA9lD2cPZQ9mD2cPZg9iD2cPaA9pD28PaQ9qD3APag9rD3EPaw9sD3IPbA9tD3MPaA9vD24PaQ9wD28Pag9xD3APaw9yD3EPbA9zD3IPeQ91D3QPeQ92D3UPeQ93D3YPeQ94D3cPeQ90D3gPeg97D38Pew98D38PfA99D38PfQ9+D38Pfg96D38PgA+BD4cPgQ+CD4gPgg+DD4kPgw+ED4oPhA+FD4sPgA+HD4YPgQ+ID4cPgg+JD4gPgw+KD4kPhA+LD4oPkQ+ND4wPkQ+OD40PkQ+PD44PkQ+QD48PkQ+MD5APkg+TD5cPkw+UD5cPlA+VD5cPlQ+WD5cPlg+SD5cPmA+ZD58PmQ+aD6APmg+bD6EPmw+cD6IPnA+dD6MPmA+fD54PmQ+gD58Pmg+hD6APmw+iD6EPnA+jD6IPqQ+lD6QPqQ+mD6UPqQ+nD6YPqQ+oD6cPqQ+kD6gPqg+rD68Pqw+sD68PrA+tD68PrQ+uD68Prg+qD68PsA+xD7cPsQ+yD7gPsg+zD7kPsw+0D7oPtA+1D7sPsA+3D7YPsQ+4D7cPsg+5D7gPsw+6D7kPtA+7D7oPwQ+9D7wPwQ++D70PwQ+/D74PwQ/AD78PwQ+8D8APwg/DD8cPww/ED8cPxA/FD8cPxQ/GD8cPxg/CD8cPyA/JD88PyQ/KD9APyg/LD9EPyw/MD9IPzA/ND9MPyA/PD84PyQ/QD88Pyg/RD9APyw/SD9EPzA/TD9IP2Q/VD9QP2Q/WD9UP2Q/XD9YP2Q/YD9cP2Q/UD9gP2g/bD98P2w/cD98P3A/dD98P3Q/eD98P3g/aD98P4A/hD+cP4Q/iD+gP4g/jD+kP4w/kD+oP5A/lD+sP4A/nD+YP4Q/oD+cP4g/pD+gP4w/qD+kP5A/rD+oP8Q/tD+wP8Q/uD+0P8Q/vD+4P8Q/wD+8P8Q/sD/AP8g/zD/cP8w/0D/cP9A/1D/cP9Q/2D/cP9g/yD/cP+A/5D/8P+Q/6DwAQ+g/7DwEQ+w/8DwIQ/A/9DwMQ+A//D/4P+Q8AEP8P+g8BEAAQ+w8CEAEQ/A8DEAIQCRAFEAQQCRAGEAUQCRAHEAYQCRAIEAcQCRAEEAgQChALEA8QCxAMEA8QDBANEA8QDRAOEA8QDhAKEA8QEBAREBcQERASEBgQEhATEBkQExAUEBoQFBAVEBsQEBAXEBYQERAYEBcQEhAZEBgQExAaEBkQFBAbEBoQIRAdEBwQIRAeEB0QIRAfEB4QIRAgEB8QIRAcECAQIhAjECcQIxAkECcQJBAlECcQJRAmECcQJhAiECcQKBApEC8QKRAqEDAQKhArEDEQKxAsEDIQLBAtEDMQKBAvEC4QKRAwEC8QKhAxEDAQKxAyEDEQLBAzEDIQORA1EDQQORA2EDUQORA3EDYQORA4EDcQORA0EDgQOhA7ED8QOxA8ED8QPBA9ED8QPRA+ED8QPhA6ED8QQBBBEEcQQRBCEEgQQhBDEEkQQxBEEEoQRBBFEEsQQBBHEEYQQRBIEEcQQhBJEEgQQxBKEEkQRBBLEEoQURBNEEwQURBOEE0QURBPEE4QURBQEE8QURBMEFAQUhBTEFcQUxBUEFcQVBBVEFcQVRBWEFcQVhBSEFcQWBBZEF8QWRBaEGAQWhBbEGEQWxBcEGIQXBBdEGMQWBBfEF4QWRBgEF8QWhBhEGAQWxBiEGEQXBBjEGIQaRBlEGQQaRBmEGUQaRBnEGYQaRBoEGcQaRBkEGgQahBrEG8QaxBsEG8QbBBtEG8QbRBuEG8QbhBqEG8QcBBxEHcQcRByEHgQchBzEHkQcxB0EHoQdBB1EHsQcBB3EHYQcRB4EHcQchB5EHgQcxB6EHkQdBB7EHoQgRB9EHwQgRB+EH0QgRB/EH4QgRCAEH8QgRB8EIAQghCDEIcQgxCEEIcQhBCFEIcQhRCGEIcQhhCCEIcQiBCJEI8QiRCKEJAQihCLEJEQixCMEJIQjBCNEJMQiBCPEI4QiRCQEI8QihCREJAQixCSEJEQjBCTEJIQmRCVEJQQmRCWEJUQmRCXEJYQmRCYEJcQmRCUEJgQmhCbEJ8QmxCcEJ8QnBCdEJ8QnRCeEJ8QnhCaEJ8QoBChEKcQoRCiEKgQohCjEKkQoxCkEKoQpBClEKsQoBCnEKYQoRCoEKcQohCpEKgQoxCqEKkQpBCrEKoQsRCtEKwQsRCuEK0QsRCvEK4QsRCwEK8QsRCsELAQshCzELcQsxC0ELcQtBC1ELcQtRC2ELcQthCyELcQuBC5EL8QuRC6EMAQuhC7EMEQuxC8EMIQvBC9EMMQuBC/EL4QuRDAEL8QuhDBEMAQuxDCEMEQvBDDEMIQyRDFEMQQyRDGEMUQyRDHEMYQyRDIEMcQyRDEEMgQyhDLEM8QyxDMEM8QzBDNEM8QzRDOEM8QzhDKEM8Q0BDRENcQ0RDSENgQ0hDTENkQ0xDUENoQ1BDVENsQ0BDXENYQ0RDYENcQ0hDZENgQ0xDaENkQ1BDbENoQ4RDdENwQ4RDeEN0Q4RDfEN4Q4RDgEN8Q4RDcEOAQ4hDjEOcQ4xDkEOcQ5BDlEOcQ5RDmEOcQ5hDiEOcQ6BDpEO8Q6RDqEPAQ6hDrEPEQ6xDsEPIQ7BDtEPMQ6BDvEO4Q6RDwEO8Q6hDxEPAQ6xDyEPEQ7BDzEPIQ+RD1EPQQ+RD2EPUQ+RD3EPYQ+RD4EPcQ+RD0EPgQ+hD7EP8Q+xD8EP8Q/BD9EP8Q/RD+EP8Q/hD6EP8QABEBEQcRARECEQgRAhEDEQkRAxEEEQoRBBEFEQsRABEHEQYRAREIEQcRAhEJEQgRAxEKEQkRBBELEQoRERENEQwREREOEQ0REREPEQ4REREQEQ8REREMERAREhETERcRExEUERcRFBEVERcRFREWERcRFhESERcRGBEZER8RGREaESARGhEbESERGxEcESIRHBEdESMRGBEfER4RGREgER8RGhEhESARGxEiESERHBEjESIRKRElESQRKREmESURKREnESYRKREoEScRKREkESgRKhErES8RKxEsES8RLBEtES8RLREuES8RLhEqES8RMBExETcRMREyETgRMhEzETkRMxE0EToRNBE1ETsRMBE3ETYRMRE4ETcRMhE5ETgRMxE6ETkRNBE7EToRQRE9ETwRQRE+ET0RQRE/ET4RQRFAET8RQRE8EUARQhFDEUcRQxFEEUcRRBFFEUcRRRFGEUcRRhFCEUcRSBFJEU8RSRFKEVARShFLEVERSxFMEVIRTBFNEVMRSBFPEU4RSRFQEU8RShFREVARSxFSEVERTBFTEVIRWRFVEVQRWRFWEVURWRFXEVYRWRFYEVcRWRFUEVgRWhFbEV8RWxFcEV8RXBFdEV8RXRFeEV8RXhFaEV8RYBFhEWcRYRFiEWgRYhFjEWkRYxFkEWoRZBFlEWsRYBFnEWYRYRFoEWcRYhFpEWgRYxFqEWkRZBFrEWoRcRFtEWwRcRFuEW0RcRFvEW4RcRFwEW8RcRFsEXARchFzEXcRcxF0EXcRdBF1EXcRdRF2EXcRdhFyEXcReBF5EX8ReRF6EYARehF7EYERexF8EYIRfBF9EYMReBF/EX4ReRGAEX8RehGBEYARexGCEYERfBGDEYIRiRGFEYQRiRGGEYURiRGHEYYRiRGIEYcRiRGEEYgRihGLEY8RixGMEY8RjBGNEY8RjRGOEY8RjhGKEY8RkBGREZcRkRGSEZgRkhGTEZkRkxGUEZoRlBGVEZsRkBGXEZYRkRGYEZcRkhGZEZgRkxGaEZkRlBGbEZoRoRGdEZwRoRGeEZ0RoRGfEZ4RoRGgEZ8RoRGcEaARohGjEacRoxGkEacRpBGlEacRpRGmEacRphGiEacRqBGpEa8RqRGqEbARqhGrEbERqxGsEbIRrBGtEbMRqBGvEa4RqRGwEa8RqhGxEbARqxGyEbERrBGzEbIRuRG1EbQRuRG2EbURuRG3EbYRuRG4EbcRuRG0EbgRuhG7Eb8RuxG8Eb8RvBG9Eb8RvRG+Eb8RvhG6Eb8RwBHBEccRwRHCEcgRwhHDEckRwxHEEcoRxBHFEcsRwBHHEcYRwRHIEccRwhHJEcgRwxHKEckRxBHLEcoR0RHNEcwR0RHOEc0R0RHPEc4R0RHQEc8R0RHMEdAR0hHTEdcR0xHUEdcR1BHVEdcR1RHWEdcR1hHSEdcR2BHZEd8R2RHaEeAR2hHbEeER2xHcEeIR3BHdEeMR2BHfEd4R2RHgEd8R2hHhEeAR2xHiEeER3BHjEeIR6RHlEeQR6RHmEeUR6RHnEeYR6RHoEecR6RHkEegR6hHrEe8R6xHsEe8R7BHtEe8R7RHuEe8R7hHqEe8R8BHxEfcR8RHyEfgR8hHzEfkR8xH0EfoR9BH1EfsR8BH3EfYR8RH4EfcR8hH5EfgR8xH6EfkR9BH7EfoRARL9EfwRARL+Ef0RARL/Ef4RARIAEv8RARL8EQASAhIDEgcSAxIEEgcSBBIFEgcSBRIGEgcSBhICEgcSCBIJEg8SCRIKEhASChILEhESCxIMEhISDBINEhMSCBIPEg4SCRIQEg8SChIREhASCxISEhESDBITEhISGRIVEhQSGRIWEhUSGRIXEhYSGRIYEhcSGRIUEhgSGhIbEh8SGxIcEh8SHBIdEh8SHRIeEh8SHhIaEh8SIBIhEicSIRIiEigSIhIjEikSIxIkEioSJBIlEisSIBInEiYSIRIoEicSIhIpEigSIxIqEikSJBIrEioSMRItEiwSMRIuEi0SMRIvEi4SMRIwEi8SMRIsEjASMhIzEjcSMxI0EjcSNBI1EjcSNRI2EjcSNhIyEjcSOBI5Ej8SORI6EkASOhI7EkESOxI8EkISPBI9EkMSOBI/Ej4SORJAEj8SOhJBEkASOxJCEkESPBJDEkISSRJFEkQSSRJGEkUSSRJHEkYSSRJIEkcSSRJEEkgSShJLEk8SSxJMEk8STBJNEk8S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mBOZE5YTmhObE5gTnBOdE5oTnhOfE5wToBOhE54TohOjE6ATpBOlE6ITphOnE6QTqBOpE6YTqhOrE6gTrBOtE6oTrhOvE6wTsBOxE64TshOzE7ATtBO1E7ITthO3E7QTuBO5E7YTuhO7E7gTvBO9E78TvhO/E8ETwBPBE8MTwhPDE8UTxBPFE8cTxhPHE8kTyBPJE8sTyhPLE80TzBPNE88TzhPPE9ET0BPRE9MT0hPTE9UT1BPVE9cT1hPXE9kT2BPZE9sT2hPbE90T3BPdE98T3hPfE+ET4BPhE+MT4hPjE+UT5BPlE+cT5hPnE+kT6BPpE+sT6hPrE+0TvBO/E74TvhPBE8ATwBPDE8ITwhPFE8QTxBPHE8YTxhPJE8gTyBPLE8oTyhPNE8wTzBPPE84TzhPRE9AT0BPTE9IT0hPVE9QT1BPXE9YT1hPZE9gT2BPbE9oT2hPdE9wT3BPfE94T3hPhE+AT4BPjE+IT4hPlE+QT5BPnE+YT5hPpE+gT6BPrE+oT6hPtE+wT8RPvE+4T8xPxE/AT9RPzE/IT9xP1E/QT+RP3E/YT+xP5E/gT/RP7E/oT/xP9E/wTART/E/4TAxQBFAAUBRQDFAIUBxQFFAQUCRQHFAYUCxQJFAgUDRQLFAoUDxQNFAwUERQPFA4UExQRFBAUFRQTFBIUFxQVFBQUGRQXFBYUGxQZFBgUHRQbFBoUHxQdFBwU8BPxE+4T8hPzE/AT9BP1E/IT9hP3E/QT+BP5E/YT+hP7E/gT/BP9E/oT/hP/E/wTABQBFP4TAhQDFAAUBBQFFAIUBhQHFAQUCBQJFAYUChQLFAgUDBQNFAoUDhQPFAwUEBQRFA4UEhQTFBAUFBQVFBIUFhQXFBQUGBQZFBYUGhQbFBgUHBQdFBoUHhQfFBwUIBQhFCMUIhQjFCUUJBQlFCcUJhQnFCkUKBQpFCsUKhQrFC0ULBQtFC8ULhQvFDEUMBQxFDMUMhQzFDUUNBQ1FDcUNhQ3FDkUOBQ5FDsUOhQ7FD0UPBQ9FD8UPhQ/FEEUQBRBFEMUQhRDFEUURBRFFEcURhRHFEkUSBRJFEsUShRLFE0UTBRNFE8UThRPFFEUIBQjFCIUIhQlFCQUJBQnFCYUJhQpFCgUKBQrFCoUKhQtFCwULBQvFC4ULhQxFDAUMBQzFDIUMhQ1FDQUNBQ3FDYUNhQ5FDgUOBQ7FDoUOhQ9FDwUPBQ/FD4UPhRBFEAUQBRDFEIUQhRFFEQURBRHFEYURhRJFEgUSBRLFEoUShRNFEwUTBRPFE4UThRRFFAUVRRTFFIUVxRVFFQUWRRXFFYUWxRZFFgUXRRbFFoUXxRdFFwUYRRfFF4UYxRhFGAUZRRjFGIUZxRlFGQUaRRnFGYUaxRpFGgUbRRrFGoUbxRtFGwUcRRvFG4UcxRxFHAUdRRzFHIUdxR1FHQUeRR3FHYUexR5FHgUfRR7FHoUfxR9FHwUgRR/FH4UgxSBFIAUVBRVFFIUVhRXFFQUWBRZFFYUWhRbFFgUXBRdFFoUXhRfFFwUYBRhFF4UYhRjFGAUZBRlFGIUZhRnFGQUaBRpFGYUahRrFGgUbBRtFGoUbhRvFGwUcBRxFG4UchRzFHAUdBR1FHIUdhR3FHQUeBR5FHYUehR7FHgUfBR9FHoUfhR/FHwUgBSBFH4UghSDFIAUhBSFFIcUhhSHFIkUiBSJFIsUihSLFI0UjBSNFI8UjhSPFJEUkBSRFJMUkhSTFJUUlBSVFJcUlhSXFJkUmBSZFJsUmhSbFJ0UnBSdFJ8UnhSfFKEUoBShFKMUohSjFKUUpBSlFKcUphSnFKkUqBSpFKsUqhSrFK0UrBStFK8UrhSvFLEUsBSxFLMUshSzFLUUhBSHFIYUhhSJFIgUiBSLFIoUihSNFIwUjBSPFI4UjhSRFJAUkBSTFJIUkhSVFJQUlBSXFJYUlhSZFJgUmBSbFJoUmhSdFJwUnBSfFJ4UnhShFKAUoBSjFKIUohSlFKQUpBSnFKYUphSpFKgUqBSrFKoUqhStFKwUrBSvFK4UrhSxFLAUsBSzFLIUshS1FLQUuRS3FLYUuxS5FLgUvRS7FLoUvxS9FLwUwRS/FL4UwxTBFMAUxRTDFMIUxxTFFMQUyRTHFMYUyxTJFMgUzRTLFMoUzxTNFMwU0RTPFM4U0xTRFNAU1RTTFNIU1xTVFNQU2RTXFNYU2xTZFNgU3RTbFNoU3xTdFNwU4RTfFN4U4xThFOAU5RTjFOIU5xTlFOQUuBS5FLYUuhS7FLgUvBS9FLoUvhS/FLwUwBTBFL4UwhTDFMAUxBTFFMIUxhTHFMQUyBTJFMYUyhTLFMgUzBTNFMoUzhTPFMwU0BTRFM4U0hTTFNAU1BTVFNIU1hTXFNQU2BTZFNYU2hTbFNgU3BTdFNoU3hTfFNwU4BThFN4U4hTjFOAU5BTlFOIU5hTnFOQU6BTpFOsU6hTrFO0U7BTtFO8U7hTvFPEU8BTxFPMU8hTzFPUU9BT1FPcU9hT3FPkU+BT5FPsU+hT7FP0U/BT9FP8U/hT/FAEVABUBFQMVAhUDFQUVBBUFFQcVBhUHFQkVCBUJFQsVChULFQ0VDBUNFQ8VDhUPFREVEBURFRMVEhUTFRUVFBUVFRcVFhUXFRkV6BTrFOoU6hTtFOwU7BTvFO4U7hTxFPAU8BTzFPIU8hT1FPQU9BT3FPYU9hT5FPgU+BT7FPoU+hT9FPwU/BT/FP4U/hQBFQAVABUDFQIVAhUFFQQVBBUHFQYVBhUJFQgVCBULFQoVChUNFQwVDBUPFQ4VDhURFRAVEBUTFRIVEhUVFRQVFBUXFRYVFhUZFRgVHRUbFRoVHxUdFRwVIRUfFR4VIxUhFSAVJRUjFSIVJxUlFSQVKRUnFSYVKxUpFSgVLRUrFSoVLxUtFSwVMRUvFS4VMxUxFTAVNRUzFTIVNxU1FTQVORU3FTYVOxU5FTgVPRU7FToVPxU9FTwVQRU/FT4VQxVBFUAVRRVDFUIVRxVFFUQVSRVHFUYVSxVJFUgVHBUdFRoVHhUfFRwVIBUhFR4VIhUjFSAVJBUlFSIVJhUnFSQVKBUpFSYVKhUrFSgVLBUtFSoVLhUvFSwVMBUxFS4VMhUzFTAVNBU1FTIVNhU3FTQVOBU5FTYVOhU7FTgVPBU9FToVPhU/FTwVQBVBFT4VQhVDFUAVRBVFFUIVRhVHFUQVSBVJFUYVShVLFUgVTBVNFU8VThVPFVEVUBVRFVMVUhVTFVUVVBVVFVcVVhVXFVkVWBVZFVsVWhVbFV0VXBVdFV8VXhVfFWEVYBVhFWMVYhVjFWUVZBVlFWcVZhVnFWkVaBVpFWsVahVrFW0VbBVtFW8VbhVvFXEVcBVxFXMVchVzFXUVdBV1FXcVdhV3FXkVeBV5FXsVehV7FX0VTBVPFU4VThVRFVAVUBVTFVIVUhVVFVQVVBVXFVYVVhVZFVgVWBVbFVoVWhVdFVwVXBVfFV4VXhVhFWAVYBVjFWIVYhVlFWQVZBVnFWYVZhVpFWgVaBVrFWoVahVtFWwVbBVvFW4VbhVxFXAVcBVzFXIVchV1FXQVdBV3FXYVdhV5FXgVeBV7FXoVehV9FXwVgRV/FX4VgxWBFYAVhRWDFYIVhxWFFYQViRWHFYYVixWJFYgVjRWLFYoVjxWNFYwVkRWPFY4VkxWRFZAVlRWTFZIVlxWVFZQVmRWXFZYVmxWZFZgVnRWbFZoVnxWdFZwVoRWfFZ4VoxWhFaAVpRWjFaIVpxWlFaQVqRWnFaYVqxWpFagVrRWrFaoVrxWtFawVgBWBFX4VghWDFYAVhBWFFYIVhhWHFYQViBWJFYYVihWLFYgVjBWNFYoVjhWPFYwVkBWRFY4VkhWTFZAVlBWVFZIVlhWXFZQVmBWZFZYVmhWbFZgVnBWdFZoVnhWfFZwVoBWhFZ4VohWjFaAVpBWlFaIVphWnFaQVqBWpFaYVqhWrFagVrBWtFaoVrhWvFawVsBWxFbMVshWzFbUVtBW1FbcVthW3FbkVuBW5FbsVuhW7Fb0VvBW9Fb8VvhW/FcEVwBXBFcMVwhXDFcUVxBXFFccVxhXHFckVyBXJFcsVyhXLFc0VzBXNFc8VzhXPFdEV0BXRFdMV0hXTFdUV1BXVFdcV1hXXFdkV2BXZFdsV2hXbFd0V3BXdFd8V3hXfFeEVsBWzFbIVshW1FbQVtBW3FbYVthW5FbgVuBW7FboVuhW9FbwVvBW/Fb4VvhXBFcAVwBXDFcIVwhXFFcQVxBXHFcYVxhXJFcgVyBXLFcoVyhXNFcwVzBXPFc4VzhXRFdAV0BXTFdIV0hXVFdQV1BXXFdYV1hXZFdgV2BXbFdoV2hXdFdwV3BXfFd4V3hXhFeAV5RXjFeIV5xXlFeQV6RXnFeYV6xXpFegV7RXrFeoV7xXtFewV8RXvFe4V8xXxFfAV9RXzFfIV9xX1FfQV+RX3FfYV+xX5FfgV/RX7FfoV/xX9FfwVARb/Ff4VAxYBFgAWBRYDFgIWBxYFFgQWCRYHFgYWCxYJFggWDRYLFgoWDxYNFgwWERYPFg4WExYRFhAW5BXlFeIV5hXnFeQV6BXpFeYV6hXrFegV7BXtFeoV7hXvFewV8BXxFe4V8hXzFfAV9BX1FfIV9hX3FfQV+BX5FfYV+hX7FfgV/BX9FfoV/hX/FfwVABYBFv4VAhYDFgAWBBYFFgIWBhYHFgQWCBYJFgYWChYLFggWDBYNFgoWDhYPFgwWEBYRFg4WEhYTFhAWFBYVFhcWFhYXFhkWGBYZFhsWGhYbFh0WHBYdFh8WHhYfFiEWIBYhFiMWIhYjFiUWJBYlFicWJhYnFikWKBYpFisWKhYrFi0WLBYtFi8WLhYvFjEWMBYxFjMWMhYzFjUWNBY1FjcWNhY3FjkWOBY5FjsWOhY7Fj0WPBY9Fj8WPhY/FkEWQBZBFkMWQhZDFkUWFBYXFhYWFhYZFhgWGBYbFhoWGhYdFhwWHBYfFh4WHhYhFiAWIBYjFiIWIhYlFiQWJBYnFiYWJhYpFigWKBYrFioWKhYtFiwWLBYvFi4WLhYxFjAWMBYzFjIWMhY1FjQWNBY3FjYWNhY5FjgWOBY7FjoWOhY9FjwWPBY/Fj4WPhZBFkAWQBZDFkIWQhZFFkQWSRZHFkYWSxZJFkgWTRZLFkoWTxZNFkwWURZPFk4WUxZRFlAWVRZTFlIWVxZVFlQWWRZXFlYWWxZZFlgWXRZbFloWXxZdFlwWYRZfFl4WYxZhFmAWZRZjFmIWZxZlFmQWaRZnFmYWaxZpFmgWbRZrFmoWbxZtFmwWcRZvFm4WcxZxFnAWdRZzFnIWdxZ1FnQWSBZJFkYWShZLFkgWTBZNFkoWThZPFkwWUBZRFk4WUhZTFlAWVBZVFlIWVhZXFlQWWBZZFlYWWhZbFlgWXBZdFloWXhZfFlwWYBZhFl4WYhZjFmAWZBZlFmIWZhZnFmQWaBZpFmYWahZrFmgWbBZtFmoWbhZvFmwWcBZxFm4WchZzFnAWdBZ1FnIWdhZ3FnQWeBZ5FoEWeRZ6FoIWehZ7FoMWexZ8FoQWfBZ9FoUWfRZ+FoYWfhZ/FocWeBaBFoAWeRaCFoEWehaDFoIWexaEFoMWfBaFFoQWfRaGFoUWfhaHFoYWjxaJFogWjxaKFokWjxaLFooWjxaMFosWjxaNFowWjxaOFo0WjxaIFo4WkBaRFpcWkRaSFpcWkhaTFpcWkxaUFpcWlBaVFpcWlRaWFpcWlhaQFpcWmBaZFp4WmRaaFp8WmhabFqAWmxacFqEWnRaeFqMWnhafFqQWnxagFqUWoBahFqYWohajFqgWoxakFqkWpBalFqoWpRamFqsWpxaoFq0WqBapFq4WqRaqFq8WqharFrAWrBatFrIWrRauFrMWrhavFrQWrxawFrUWsRayFrcWshazFrgWsxa0FrkWtBa1FroWmBaeFp0WmRafFp4WmhagFp8WmxahFqAWnRajFqIWnhakFqMWnxalFqQWoBamFqUWohaoFqcWoxapFqgWpBaqFqkWpRarFqoWpxatFqwWqBauFq0WqRavFq4WqhawFq8WrBayFrEWrRazFrIWrha0FrMWrxa1FrQWsRa3FrYWsha4FrcWsxa5FrgWtBa6FrkWwRa8FrsWwha9FrwWwxa+Fr0WxBa/Fr4WxhbBFsAWxxbCFsEWyBbDFsIWyRbEFsMWyxbGFsUWzBbHFsYWzRbIFscWzhbJFsgW0BbLFsoW0RbMFssW0hbNFswW0xbOFs0W1RbQFs8W1hbRFtAW1xbSFtEW2BbTFtIW2hbVFtQW2xbWFtUW3BbXFtYW3RbYFtcWwBbBFrsWwRbCFrwWwhbDFr0WwxbEFr4WxRbGFsAWxhbHFsEWxxbIFsIWyBbJFsMWyhbLFsUWyxbMFsYWzBbNFscWzRbOFsgWzxbQFsoW0BbRFssW0RbSFswW0hbTFs0W1BbVFs8W1RbWFtAW1hbXFtEW1xbYFtIW2RbaFtQW2hbbFtUW2xbcFtYW3BbdFtcW3hbfFucW3xbgFugW4BbhFukW4RbiFuoW4hbjFusW4xbkFuwW5BblFu0W3hbnFuYW3xboFucW4BbpFugW4RbqFukW4hbrFuoW4xbsFusW5BbtFuwW9RbvFu4W9RbwFu8W9RbxFvAW9RbyFvEW9RbzFvIW9Rb0FvMW9RbuFvQW9hb3Fv0W9xb4Fv0W+Bb5Fv0W+Rb6Fv0W+hb7Fv0W+xb8Fv0W/Bb2Fv0W/hb/FgQX/xYAFwUXABcBFwYXARcCFwcXAxcEFwkXBBcFFwoXBRcGFwsXBhcHFwwXCBcJFw4XCRcKFw8XChcLFxAXCxcMFxEXDRcOFxMXDhcPFxQXDxcQFxUXEBcRFxYXEhcTFxgXExcUFxkXFBcVFxoXFRcWFxsXFxcYFx0XGBcZFx4XGRcaFx8XGhcbFyAX/hYEFwMX/xYFFwQXABcGFwUXARcHFwYXAxcJFwgXBBcKFwkXBRcLFwoXBhcMFwsXCBcOFw0XCRcPFw4XChcQFw8XCxcRFxAXDRcTFxIXDhcUFxMXDxcVFxQXEBcWFxUXEhcYFxcXExcZFxgXFBcaFxkXFRcbFxoXFxcdFxwXGBceFx0XGRcfFx4XGhcgFx8XJxciFyEXKBcjFyIXKRckFyMXKhclFyQXLBcnFyYXLRcoFycXLhcpFygXLxcqFykXMRcsFysXMhctFywXMxcuFy0XNBcvFy4XNhcxFzAXNxcyFzEXOBczFzIXORc0FzMXOxc2FzUXPBc3FzYXPRc4FzcXPhc5FzgXQBc7FzoXQRc8FzsXQhc9FzwXQxc+Fz0XJhcnFyEXJxcoFyIXKBcpFyMXKRcqFyQXKxcsFyYXLBctFycXLRcuFygXLhcvFykXMBcxFysXMRcyFywXMhczFy0XMxc0Fy4XNRc2FzAXNhc3FzEXNxc4FzIXOBc5FzMXOhc7FzUXOxc8FzYXPBc9FzcXPRc+FzgXPxdAFzoXQBdBFzsXQRdCFzwXQhdDFz0XRBdFF0wXRRdGF00XRhdHF04XRxdIF08XSBdJF1AXSRdKF1EXRBdMF0sXRRdNF0wXRhdOF00XRxdPF04XSBdQF08XSRdRF1AXWBdTF1IXWBdUF1MXWBdVF1QXWBdWF1UXWBdXF1YXWBdSF1cXWRdaF18XWhdbF18XWxdcF18XXBddF18XXRdeF18XXhdZF18XYBdhF2gXYRdiF2kXYhdjF2oXYxdkF2sXZBdlF2wXZRdmF20XYBdoF2cXYRdpF2gXYhdqF2kXYxdrF2oXZBdsF2sXZRdtF2wXdBdvF24XdBdwF28XdBdxF3AXdBdyF3EXdBdzF3IXdBduF3MXdRd2F3sXdhd3F3sXdxd4F3sXeBd5F3sXeRd6F3sXehd1F3sXfBd9F4cXfRd+F4gXfhd/F4kXfxeAF4oXgBeBF4sXgReCF4wXgheDF40XgxeEF44XhBeFF48XfBeHF4YXfReIF4cXfheJF4gXfxeKF4kXgBeLF4oXgReMF4sXgheNF4wXgxeOF40XhBePF44XmReRF5AXmReSF5EXmReTF5IXmReUF5MXmReVF5QXmReWF5UXmReXF5YXmReYF5cXmReQF5gXmhebF6MXmxecF6MXnBedF6MXnReeF6MXnhefF6MXnxegF6MXoBehF6MXoReiF6MXoheaF6MXpBelF6oXpRemF6sXphenF6wXpxeoF60XpBeqF6kXpRerF6oXphesF6sXpxetF6wXrhevF7IXrxewF7IXsBexF7IXsReuF7IXsxe0F7kXtBe1F7oXtRe2F7sXthe3F7wXsxe5F7gXtBe6F7kXtRe7F7oXthe8F7sXvRe+F8EXvhe/F8EXvxfAF8EXwBe9F8EXwhfDF8gXwxfEF8kXxBfFF8oXxRfGF8sXwhfIF8cXwxfJF8gXxBfKF8kXxRfLF8oXzBfNF9AXzRfOF9AXzhfPF9AXzxfMF9AX0RfSF90X0hfTF94X0xfUF98X1BfVF+AX1RfWF+EX1hfXF+IX1xfYF+MX2BfZF+QX2RfaF+UX2hfbF+YX3BfdF+gX3RfeF+kX3hffF+oX3xfgF+sX4BfhF+wX4RfiF+0X4hfjF+4X4xfkF+8X5BflF/AX5RfmF/EX5xfoF/MX6BfpF/QX6RfqF/UX6hfrF/YX6xfsF/cX7BftF/gX7RfuF/kX7hfvF/oX7xfwF/sX8BfxF/wX8hfzF/4X8xf0F/8X9Bf1FwAY9Rf2FwEY9hf3FwIY9xf4FwMY+Bf5FwQY+Rf6FwUY+hf7FwYY+xf8FwcY/Rf+FwkY/hf/FwoY/xcAGAsYABgBGAwYARgCGA0YAhgDGA4YAxgEGA8YBBgFGBAYBRgGGBEYBhgHGBIYCBgJGBQYCRgKGBUYChgLGBYYCxgMGBcYDBgNGBgYDRgOGBkYDhgPGBoYDxgQGBsYEBgRGBwYERgSGB0YExgUGB8YFBgVGCAYFRgWGCEYFhgXGCIYFxgYGCMYGBgZGCQYGRgaGCUYGhgbGCYYGxgcGCcYHBgdGCgYHhgfGCoYHxggGCsYIBghGCwYIRgiGC0YIhgjGC4YIxgkGC8YJBglGDAYJRgmGDEYJhgnGDIYJxgoGDMY0RfdF9wX0hfeF90X0xffF94X1BfgF98X1RfhF+AX1hfiF+EX1xfjF+IX2BfkF+MX2RflF+QX2hfmF+UX3BfoF+cX3RfpF+gX3hfqF+kX3xfrF+oX4BfsF+sX4RftF+wX4hfuF+0X4xfvF+4X5BfwF+8X5RfxF/AX5xfzF/IX6Bf0F/MX6Rf1F/QX6hf2F/UX6xf3F/YX7Bf4F/cX7Rf5F/gX7hf6F/kX7xf7F/oX8Bf8F/sX8hf+F/0X8xf/F/4X9BcAGP8X9RcBGAAY9hcCGAEY9xcDGAIY+BcEGAMY+RcFGAQY+hcGGAUY+xcHGAYY/RcJGAgY/hcKGAkY/xcLGAoYABgMGAsYARgNGAwYAhgOGA0YAxgPGA4YBBgQGA8YBRgRGBAYBhgSGBEYCBgUGBMYCRgVGBQYChgWGBUYCxgXGBYYDBgYGBcYDRgZGBgYDhgaGBkYDxgbGBoYEBgcGBsYERgdGBwYExgfGB4YFBggGB8YFRghGCAYFhgiGCEYFxgjGCIYGBgkGCMYGRglGCQYGhgmGCUYGxgnGCYYHBgoGCcYHhgqGCkYHxgrGCoYIBgsGCsYIRgtGCwYIhguGC0YIxgvGC4YJBgwGC8YJRgxGDAYJhgyGDEYJxgzGDIYNBg1GDcYNBg3GDYYOBg5GDUYOBg1GDQYORg6GDcYORg3GDUYOhg7GDYYOhg2GDcYOxg4GDQYOxg0GDYYQBhBGD0YQRhCGD8YQRg/GD0YQhhDGD4YQxhAGDwYQxg8GD4YSBhJGEUYSBhFGEQYSRhKGEcYShhLGEYYShhGGEcYSxhIGEQYTBhNGE8YTBhPGE4YUBhRGE0YUBhNGEwYURhSGE8YURhPGE0YUhhTGE4YUhhOGE8YUxhQGEwYUxhMGE4YWBhZGFUYWBhVGFQYWRhaGFcYWRhXGFUYWhhbGFYYWhhWGFcYWxhYGFQYWxhUGFYYXBhdGF8YXBhfGF4YYBhhGF0YYRhiGF8YYRhfGF0YYhhjGF4YYhheGF8YYxhgGFwYYxhcGF4YZBhlGGcYZBhnGGYYaBhpGGUYaBhlGGQYaRhqGGcYaRhnGGUYahhrGGYYahhmGGcYaxhoGGQYaxhkGGYYcBhvGG0YcRhsGG4YdhhzGHIYdxh0GHUYeBh5GHsYeBh7GHoYfBh9GHkYfBh5GHgYfRh+GHsYfRh7GHkYfhh/GHoYfhh6GHsYfxh8GHgYfxh4GHoYhBiBGIAYhRiCGIMYihiLGIcYixiMGIkYixiJGIcYjBiNGIgYjBiIGIkYjRiKGIYYjRiGGIgYjhiPGJEYjhiRGJAYkhiTGI8YkhiPGI4YkxiUGJEYkxiRGI8YlBiVGJAYlBiQGJEYlRiSGI4YlRiOGJAYmhibGJcYmhiXGJYYmxicGJkYmxiZGJcYnBidGJgYnBiYGJkYnRiaGJYYnRiWGJgYohijGJ8YohifGJ4YpBilGKAYpBigGKEYphinGKkYphipGKgYqhirGKcYqhinGKYYqxisGKkYqxipGKcYrBitGKgYrBioGKkYrRiqGKYYrRimGKgYrhivGLEYrhixGLAYshizGK8YshivGK4Ysxi0GLEYsxixGK8YtBi1GLAYtBiwGLEYtRiyGK4Ythi3GLkYthi5GLgYuhi7GLcYuhi3GLYYuxi8GLkYuxi5GLcYvBi9GLgYvBi4GLkYvRi6GLYYvRi2GLgYvhi/GMEYvhjBGMAYwhjDGL8Ywhi/GL4YwxjEGMEYwxjBGL8YxBjFGMAYxBjAGMEYxRi+GMAYxhjHGMkYxhjJGMgYyhjLGMcYyhjHGMYYyxjMGMkYyxjJGMcYzBjNGMgYzRjKGMYYzRjGGMgY0hjTGM8Y0hjPGM4Y0xjUGNEY0xjRGM8Y1BjVGNAY1BjQGNEY1RjSGM4Y1RjOGNAY1hjXGNkY1hjZGNgY2hjbGNcY2hjXGNYY2xjZGNcY3BjYGNkY3RjaGNYY3RjWGNgY4hjjGN8Y4hjfGN4Y5BjgGOEY5RjmGOgY5RjoGOcY6hjoGOYY6xjsGOcY6xjnGOgY7BjpGOUY7BjlGOcY7RjuGPAY7RjwGO8Y8RjyGO4Y8RjuGO0Y8hjzGPAY8hjwGO4Y8xj0GO8Y8xjvGPAY9BjxGO0Y9BjtGO8Y+Rj6GPYY+hj7GPgY+hj4GPYY+xj8GPcY/Bj5GPUY/Bj1GPcY/Rj+GAAZ/RgAGf8YARkCGf4YARn+GP0YAhkDGQAZAxn/GAAZBBkFGQcZBBkHGQYZCBkJGQUZCBkFGQQZCRkKGQcZCRkHGQUZChkLGQYZChkGGQcZCxkIGQQZCxkEGQYZEBkRGQ0ZEBkNGQwZERkSGQ8ZERkPGQ0ZEhkTGQ4ZEhkOGQ8ZExkQGQwZExkMGQ4ZFBkVGRcZFBkXGRYZGBkZGRUZGBkVGRQZGRkaGRcZGRkXGRUZGhkbGRYZGhkWGRcZGxkUGRYZHBkdGR8ZHBkfGR4ZIBkhGR0ZIBkdGRwZIRkiGR8ZIRkfGR0ZIhkeGR8ZIxkgGRwZIxkcGR4ZKBkpGSUZKRkqGScZKRknGSUZKxkoGSQZKxkkGSYZMBkxGS0ZMBktGSwZMhkuGS8ZMxk0GTYZMxk2GTUZNxk4GTQZNxk0GTMZOBk5GTYZOBk2GTQZORk6GTUZORk1GTYZOhk3GTMZOhkzGTUZPxk8GTsZQBk9GT4ZQRlCGUQZQRlEGUMZRhlEGUIZRxlFGUEZRxlBGUMZSBlJGUsZSBlLGUoZTBlNGUkZTBlJGUgZTRlOGUsZTRlLGUkZThlPGUoZThlKGUsZTxlMGUgZTxlIGUoZVBlVGVEZVRlWGVMZVRlTGVEZVhlXGVIZVxlUGVAZVxlQGVIZWBlZGVsZWBlbGVoZXBldGVkZXBlZGVgZXhlfGVoZXhlaGVsZXxlcGVgZYBlhGWMZYBljGWIZZBllGWEZZBlhGWAZZRljGWEZZhlnGWIZZhliGWMZZxlgGWIZaBlpGWsZaBlrGWoZbBltGWkZbBlpGWgZbRlrGWkZbhlvGWoZbhlqGWsZbxlsGWgZbxloGWoZdRlzGXEZdhl0GXAZdhlwGXIZdxl4GXoZdxl6GXkZexl8GXgZexl4GXcZfBl6GXgZfRl+GXkZfRl5GXoZfhl7GXcZfhl3GXkZgxmCGYAZhBl/GYEZiRmKGYYZiRmGGYUZixmHGYgZjBmNGY8ZjBmPGY4ZkBmRGY0ZkBmNGYwZkRmSGY8ZkRmPGY0ZkhmTGY4ZkhmOGY8ZkxmMGY4ZmBmZGZUZmBmVGZQZmhmWGZcZmxmcGZ4ZmxmeGZ0ZnxmgGZwZnxmcGZsZoBmhGZ4ZoBmeGZwZoRmiGZ0ZohmfGZsZohmbGZ0ZoxmkGaYZoxmmGaUZpxmoGaQZpxmkGaMZqBmmGaQZqRmqGaUZqRmlGaYZqhmnGaMZqhmjGaUZrxmwGawZsBmxGa4ZsBmuGawZshmvGasZshmrGa0Ztxm4GbQZtxm0GbMZuBm5GbYZuRm6GbUZuRm1GbYZuhm3GbMZuxm8Gb4Zuxm+Gb0ZvxnAGbwZvxm8GbsZwBnBGb4ZwBm+GbwZwRnCGb0ZwRm9Gb4Zwhm7Gb0ZxxnEGcMZyBnJGcUZyBnFGcYZzxnNGcsZ0BnOGcoZ0BnKGcwZ"],["tQi0cUsAjAiKcfD/ywjMcbX/9Aj2cRAAwAjAcQAAoAjXcb7/6AiKcdr/4AipcUIAmAj2cSYAwAjAcQAAwAjPcbX/8wiIcfX/wAixcUsAjQj4cQsAwAjAcQAA","KSMZKiMZKyUaKiQaKyUbLCUbKCIZKyUbKyQaKiQaKSMZKiQaKyUbLCYbKyUa","BAABAAAABAACAAEABAADAAIABAAAAAMACQAGAAUACQAHAAYACQAIAAcACQAFAAgADgALAAoADgAMAAsADgANAAwADgAKAA0A"],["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mhH+C5oZwBEmDMAZmir6DMAZwCoADJoZwCogDZoZxComDGbmxSr6DGbmuyomDJoZvCr6DJoZmioADEDmmiogDcAZmioADMAZZiUaDWbmZiUkDZoZmiocDWbmmiomDZoZQCX6DMAZwCr6DEDmZiUmDD7mQCUADGbmwCoADGbmYCUmDGbmHyUmDJoZYSX6DGbmICX6DJoZZiUADEDmZiUADMAZZiUgDcAZZiUgDUDmZiUoDGbmmiosDGbmZiXUC5oZmirYC5oZQCUmDEDmwComDEDmwComDMAZQCUmDMAZ","dVk/dlo/el1BcVY9lnFQjmtMhGRHUT0rPzAiMycbVUEuh2ZIiGdJgmNGa1E5KyAXLCEXX0gza1E5bVI6KiAWSjgoQjIjUj4sSzkoUz8sUT0rSjgoZ043NSgcV0Ivi2lKl3NRmnVShmZIiWhJmXRSlHBPkm9OnXdUkG1Nl3JRKB8WKiAXLCEXWUMvYUo0VEAtLCIYfF5Cc1c9dFg+dVk/eVxBfmBDdlo/cFU8alE5a1E5g2RGl3NRk3BPhWVHQjIjNSgcOy0gfl9Dk29OiWhJaE84WkUwKyEXUD0raVA4bVM6cVU8KB8WRTQlSDYmSjgoRDQkSDcnQjIjQTEjbVI6WEMvMycbhmVHkm9OlXFQl3NRmXRSmHRRimlKjmxMlXFQmnVTkW5OUT0rKR8WKR8WKR8WaE84bVM6LCEYeVxBeFtAeVxBfl9Dd1o/eVxBeVxBZ043YUo0V0Iuf2FEkG1NjWtLk3BPZk02QTEjNSgcTjsqeFtAj21NgmNFYUo0KiAWKiAWWUQwZ043bVM6KyEXSDcnPzAiSTcnQTEjRzYmRjUlQTEjYks1NyodRjUlhmZIlnJQkW5NlHBPlHFPjGpLi2lKj21Nj21NlHBPlHBPLCEXKyAXKiAWWEMvaVA4Uz8sLCEYeVxBfl9DdVk/fV9De11Ce11Cd1pAa1E5VkEuYko0hWVHnXdUkm9OimlKPC0gNyodSDcncFU8kW5Odlk/aE84UT4rKyEXVEAtZUw2a1E5dVk+KyEXRTQlRTUlOiwfSzkoSDcnRDQlSDYmblM7VkIuNSgccVY9mHRRnXdUk3BPimhKiWhJjWtMlnJQmnRSnnhUkW5NWEMvKB8WKR8WKR8WZk02XkcyKiAXdVk/fmBEfF5Cd1pAeVxAeFtAfF5CdFg+VkEuaVA4fF5ClHBPl3JRhmVISjgnPS4hMiYbVkEue11Cj21Ne11CaE84KiAWLCEXXkcyYks1bVM6KiAWRTQlOCseRjUlRTQlTjsqTDopSDcnZ043NyodUj4siWhJk29PmHNRhmZIlXFPlXFQhWVHhmVHlXFQl3JRk3BPKR8WKR8WLCEXW0UwXUYyalA4KyEXc1c+fV9DfmBEd1pAeVxBfmBDeFtAhmZIaVA4a1E5e11CmXRSmHNRhWVHPzAiOSsfQzMkfF5ClnJQhmVHVUAtXUcyKyEXUT0ra1E5dlo/blQ7KiAXRTQlVUAtQzMkTTopSzkoRDQlRjUle11CVUAtNyodgmJFlHBPlnJQk3BPgWJFh2ZIjWtLmnVSm3ZTlHFPkm5OUz8sLCEYKR8WKR8WVUAtY0s1LCEXdlk/eVxAfmBEeFtAfmBDc1c9d1pAfV9DblM7bFI6e11Cj2xMiGdJh2dIiWhJi2lKa1E5MSUaWEMvjmxMjWtMkG1Nh2ZIMCQaMiYbMycbTDkofV9Dclc9MSUaMSUad1o/MSUaMycbMCQZg2NGhGRHkG1NhmZIjmxMhWVHcVU8jWtLjmxMkm9OimlKhGRHbVM6bFI6cVU8a1E5cVY9clc9dVk+bFI6a1E5bVM6cVY9a1E5cFU8a1E5bVM6dFg+KR8WNikdKyEXNCccFxAKIxgPLiMYNSgcPC0gOSseGBAKHRQNIxoTJRwUJx4VJBsTJRwUIhoSFw8KJh0VMycbKR8WLSIYFg8KGRELGhILFxAKPzAiNykdPzAiOy0fHBMMGBAKGxILHBMMJx4VJh0UNSgcKyEXFg8KGBAKGxMMHRQMIhoSIxsTJRwUIxsTFxAKKiAXLCIYJx0VMycbIxsTMSUaPC4gQzMkGBEKGxMMHBMMGRELJRwUKyEXHhQNJRwUFxAKJRkQJBsTMycbHRQNOSseQjIjPi8hPC4gJRwUKR8WIxgPIhcPFxAKKyEXKyEXMycbKyEXFg8JFxAKHBMMHxYOIhoSJx0VKB4VFg8KFxAKFg8JJRwUJhwUJBwTJh0UGBAKFg8JPy8hPC4gNSgcJRwUHRQMHxUNFxAKFg8KKyEXKiAXMycbOywfJBwUGRELFxAKKyAXGxMMHRQNLCIYKyAXLyMZLCEXHBMMGhILGhILLCIYKyEXMCQZLSIYHRQNGxIMGxMMHBMMLCEYLiMZLyQZLSMYGxMMHBMMHBMMHBMMLCEXKiAWLCEYLSIYHBMMGxIMHRQMGxMMPi8hPS4hMCUaPC4gHBMMJBgPW0UwSzkoTzwqUz8sIRcOJxsRJBkQLiMZMiYbGxMMMSIVLB4THRQNLiMZHRQMJxoRLCIYLyQZLCIYKiAWGxIMHhUNHxUNHhUNMSUaIBYOKBsRMyYbNyoeKyAXOCoeGhILJRkQIxgPHRQMRjUmTzwqWEMvSDYmGxMMIhcPIhcPJRkQLiMYHRQMIBYOMSUaMiYbOSseOSsfGxIMGxIMKBsRKBsRLiMZLSIYGxMMfV9DHRQMHRQMKiAXLCEXKyEXKyEXTzYiHBMMUTcjKyEXLiMYLCIYLSIYHRQMHBMMKyEXHBMMGxMMLyMZLiMYLSIYLiMYGxILGxIMGhILHRQMLiMZLCEXLCEYLCIYHBMMTDQhUDcjHRQM","AAABAAgAAQACAAkAAgADAAoAAwAEAAsABAAFAAwABQAGAA0AAAAIAAcAAQAJAAgAAgAKAAkAAwALAAoABAAMAAsABQANAAwAFAAPAA4AFAAQAA8AFAARABAAFAASABEAFAATABIAFAAOABMAFQAWABsAFgAXABsAFwAYABsAGAAZABsAGQAaABsAGgAVABsAHAAdACQAHQAeACUAHgAfACYAHwAgACcAIAAhACgAIQAiACkAHAAkACMAHQAlACQAHgAmACUAHwAnACYAIAAoACcAIQApACgAMAArACoAMAAsACsAMAAtACwAMAAuAC0AMAAvAC4AMAAqAC8AMQAyADcAMgAzADcAMwA0ADcANAA1ADcANQA2ADcANgAxADcAOAA5AEAAOQA6AEEAOgA7AEIAOwA8AEMAPAA9AEQAPQA+AEUAOABAAD8AOQBBAEAAOgBCAEEAOwBDAEIAPABEAEMAPQBFAEQATABHAEYATABIAEcATABJAEgATABKAEkATABLAEoATABGAEsATQBOAFMATgBPAFMATwBQAFMAUABRAFMAUQBSAFMAUgBNAFMAVABVAFwAVQBWAF0AVgBXAF4AVwBYAF8AWABZAGAAWQBaAGEAVABcAFsAVQBdAFwAVgBeAF0AVwBfAF4AWABgAF8AWQBhAGAAaABjAGIAaABkAGMAaABlAGQAaABmAGUAaABnAGYAaABiAGcAaQBqAG8AagBrAG8AawBsAG8AbABtAG8AbQBuAG8AbgBpAG8AcABxAHgAcQByAHkAcgBzAHoAcwB0AHsAdAB1AHwAdQB2AH0AcAB4AHcAcQB5AHgAcgB6AHkAcwB7AHoAdAB8AHsAdQB9AHwAhAB/AH4AhACAAH8AhACBAIAAhACCAIEAhACDAIIAhAB+AIMAhQCGAIsAhgCHAIsAhwCIAIsAiACJAIsAiQCKAIsAigCFAIsAjACNAJQAjQCOAJUAjgCPAJYAjwCQAJcAkACRAJgAkQCSAJkAjACUAJMAjQCVAJQAjgCWAJUAjwCXAJYAkACYAJcAkQCZAJgAoACbAJoAoACcAJsAoACdAJwAoACeAJ0AoACfAJ4AoACaAJ8AoQCiAKcAogCjAKcAowCkAKcApAClAKcApQCmAKcApgChAKcAqACpALAAqQCqALEAqgCrALIAqwCsALMArACtALQArQCuALUAqACwAK8AqQCxALAAqgCyALEAqwCzALIArAC0ALMArQC1ALQAvAC3ALYAvAC4ALcAvAC5ALgAvAC6ALkAvAC7ALoAvAC2ALsAvQC+AMMAvgC/AMMAvwDAAMMAwADBAMMAwQDCAMMAwgC9AMMAxADFAMwAxQDGAM0AxgDHAM4AxwDIAM8AyADJANAAyQDKANEAxADMAMsAxQDNAMwAxgDOAM0AxwDPAM4AyADQAM8AyQDRANAA2ADTANIA2ADUANMA2ADVANQA2ADWANUA2ADXANYA2ADSANcA2QDaAN8A2gDbAN8A2wDcAN8A3ADdAN8A3QDeAN8A3gDZAN8A4ADhAOgA4QDiAOkA4gDjAOoA4wDkAOsA5ADlAOwA5QDmAO0A4ADoAOcA4QDpAOgA4gDqAOkA4wDrAOoA5ADsAOsA5QDtAOwA9ADvAO4A9ADwAO8A9ADxAPAA9ADyAPEA9ADzAPIA9ADuAPMA9QD2APsA9gD3APsA9wD4APsA+AD5APsA+QD6APsA+gD1APsA/AD9AAQB/QD+AAUB/gD/AAYB/wAAAQcBAAEBAQgBAQECAQkB/AAEAQMB/QAFAQQB/gAGAQUB/wAHAQYBAAEIAQcBAQEJAQgBEAELAQoBEAEMAQsBEAENAQwBEAEOAQ0BEAEPAQ4BEAEKAQ8BEQESARcBEgETARcBEwEUARcBFAEVARcBFQEWARcBFgERARcBGAEZASABGQEaASEBGgEbASIBGwEcASMBHAEdASQBHQEeASUBGAEgAR8BGQEhASABGgEiASEBGwEjASIBHAEkASMBHQElASQBLAEnASYBLAEoAScBLAEpASgBLAEqASkBLAErASoBLAEmASsBLQEuATMBLgEvATMBLwEwATMBMAExATMBMQEyATMBMgEtATMBNAE1ATwBNQE2AT0BNgE3AT4BNwE4AT8BOAE5AUABOQE6AUEBNAE8ATsBNQE9ATwBNgE+AT0BNwE/AT4BOAFAAT8BOQFBAUABSAFDAUIBSAFEAUMBSAFFAUQBSAFGAUUBSAFHAUYBSAFCAUcBSQFKAU8BSgFLAU8BSwFMAU8BTAFNAU8BTQFOAU8BTgFJAU8BUAFRAVkBUQFSAVoBUgFTAVsBUwFUAVwBVAFVAV0BVQFWAV4BVgFXAV8BWAFZAWEBWQFaAWIBWgFbAWMBWwFcAWQBXAFdAWUBXQFeAWYBXgFfAWcBYAFhAWkBYQFiAWoBYgFjAWsBYwFkAWwBZAFlAW0BZQFmAW4BZgFnAW8BaAFpAXEBaQFqAXIBagFrAXMBawFsAXQBbAFtAXUBbQFuAXYBbgFvAXcBUAFZAVgBUQFaAVkBUgFbAVoBUwFcAVsBVAFdAVwBVQFeAV0BVgFfAV4BWAFhAWABWQFiAWEBWgFjAWIBWwFkAWMBXAFlAWQBXQFmAWUBXgFnAWYBYAFpAWgBYQFqAWkBYgFrAWoBYwFsAWsBZAFtAWwBZQFuAW0BZgFvAW4BaAFxAXABaQFyAXEBagFzAXIBawF0AXMBbAF1AXQBbQF2AXUBbgF3AXYBfwF5AXgBfwF6AXkBfwF7AXoBfwF8AXsBfwF9AXwBfwF+AX0BfwF4AX4BgAGBAYcBgQGCAYcBggGDAYcBgwGEAYcBhAGFAYcBhQGGAYcBhgGAAYcBiAGJAYsBiAGLAYoBjAGJAYgBjQGKAYsBjgGPAZEBjgGRAZABkgGRAY8BkwGOAZABlAGVAZcBlAGXAZYBmgGZAZgBmwGcAZ4BmwGeAZ0BnwGgAZwBnwGcAZsBoAGhAZ4BoQGiAZ0BoQGdAZ4BogGfAZsBowGkAaYBowGmAaUBpwGoAaQBqAGpAaYBqAGmAaQBqQGqAaUBqgGnAaMBqgGjAaUBqwGsAa4BqwGuAa0BrwGwAawBsAGxAa4BsAGuAawBsQGyAa0BsgGvAasBsgGrAa0BswG0AbYBswG2AbUBtwG0AbMBuAG5AbsBuAG7AboBvAG9Ab8BvAG/Ab4BwQHCAb8BwQG/Ab0BwwHAAbwBwwG8Ab4BxgHEAcUByQHIAccBzAHKAcsBzQHOAdABzQHQAc8B0wHUAdIB1AHVAdEB1gHXAdkB1gHZAdgB2wHcAdkB2wHZAdcB3AHdAdgB3QHaAdYB3QHWAdgB4QHiAd8B4QHfAd4B4gHjAeAB5AHlAecB5AHnAeYB6AHlAeQB6QHmAecB7wHtAesB8AHxAewB8QHuAeoB8QHqAewB8gHzAfUB8gH1AfQB+AH3AfYB+gH7AfkB/AH9Af8B/AH/Af4BAAL9AfwBAQICAv4BAQL+Af8BAwIEAgYCAwIGAgUCCAIJAgYCCAIGAgQCCQIKAgUCCgIHAgMCCgIDAgUCCwIMAg4CCwIOAg0CDwIQAgwCEAIRAg4CEAIOAgwCEQISAg0CEgIPAgsCEgILAg0CFwIYAhQCFwIUAhMCGAIZAhYCGQIaAhUCGQIVAhYCGwIcAh4CGwIeAh0CHwIcAhsCIAIdAh4CJQImAiQCJQIkAiICJwIhAiMCKwIsAikCLQIqAigCLwIwAi4CMQIyAjQCMQI0AjMCNQI2AjICNQIyAjECNgI3AjQCNwI4AjMCNwIzAjQCOgI7AjkCPAI9Aj8CPAI/Aj4CQAJBAj0CQAI9AjwCQQJCAj8CQgJDAj4CQgI+Aj8CQwJAAjwCRAJFAkcCRAJHAkYCSQJKAkcCSQJHAkUCSgJLAkYCSwJIAkQCSwJEAkYCTgJNAkwCTwJQAlICTwJSAlECVAJVAlICVAJSAlACVQJWAlECVgJTAk8CVgJPAlECWQJXAlgCWwJcAloCXQJeAmACXQJgAl8CYQJeAl0CYgJjAl8CYgJfAmACZAJlAmcCZAJnAmYCaAJnAmUCaQJkAmYCbAJrAmoCbQJuAnACbQJwAm8CcQJyAm4CcgJzAnACcgJwAm4CdAJxAm0CdAJtAm8CdQJ2AngCdQJ4AncCeQJ6AnYCeQJ2AnUCegJ7AngCewJ8AncCewJ3AngC"],["2w1AaMDR4AxyasDRgApba8DRIAhyasDRJQdAaMDRIAgOZsDRgAolZcDR4AwOZsDR2w1AaMDRnQxAaDHX/guRaTHXgAodajHXAgmRaTHXYwhAaDHXAgnvZjHXgApjZjHX/gvvZjHXnQxAaDHXIA1AaKLcWwzuaaLcgAqgaqLcpQjuaaLc4AdAaKLcpQiSZqLcgArgZaLcWwySZqLcIA1AaKLc+w1AaBPi9gyJahPigAp7axPiCgiJahPiBQdAaBPiCgj3ZRPigAoFZRPi9gz3ZRPi+w1AaBPi0gxAaITnJAy3aYTngApSaoTn3Ai3aYTnLghAaITn3AjJZoTngAouZoTnJAzJZoTn0gxAaITn2AxAaPXsKAy7afXsgApYavXs2Ai7afXsKAhAaPXs2AjFZvXsgAooZvXsKAzFZvXs2AxAaPXs/Q1AaGby9wyKambygAp9a2byCQiKambyAwdAaGbyCQj2ZWbygAoDZWby9wz2ZWby/Q1AaGbyGQ1AaNf3Vgzpadf3gAqZatf3qgjpadf35wdAaNf3qgiXZtf3gArnZdf3VgyXZtf3GQ1AaNf3oQxAaEj9AQyUaUj9gAohakj9/wiUaUj9XwhAaEj9/wjsZkj9gApfZkj9AQzsZkj9oQxAaEj93w1AaLgC4wx1argCgApfa7gCHQh1argCIQdAaLgCHQgLZrgCgAohZbgC4wwLZrgC3w1AaLgCZw1AaCkIjQwgaikIgArnaikIcwggaikImQdAaCkIcwhgZikIgAqZZSkIjQxgZikIZw1AaCkIgwxAaJoN7At/aZoNgAoDapoNFAl/aZoNfQhAaJoNFAkBZ5oNgAp9ZpoN7AsBZ5oNgwxAaJoNqA1AaAsTuwxOagsTgAooawsTRQhOagsTWAdAaAsTRQgyZgsTgApYZQsTuwwyZgsTqA1AaAsTrg1AaHwYwAxSanwYgAoua3wYQAhSanwYUgdAaHwYQAguZnwYgApSZXwYwAwuZnwYrg1AaHwYhQxAaO0d7QuAae0dgAoFau0dEwmAae0dewhAaO0dEwkAZ+0dgAp7Zu0d7QsAZ+0dhQxAaO0dYA1AaF4jiAwbal4jgArgal4jeAgbal4joAdAaF4jeAhlZl4jgAqgZV4jiAxlZl4jYA1AaF4j4w1AaM8o5Qx4as8ogApja88oGwh4as8oHQdAaM8oGwgIZs8ogAodZc8o5QwIZs8o4w1AaM8opQxAaEAuBAyXaUAugAolakAu/AiXaUAuWwhAaEAu/AjpZkAugApbZkAuBAzpZkAupQxAaEAuxA02aLvRzwxgarrRgApCa7rRMQhgarrRPgdAaLrRMQggZrrRgAo+ZbrRzwwgZrrRxA1KaLvRhgw1aC/X7Qt+aS/XgAoDai/XEwl+aS/XfQhAaC/XEwkCZy/XgAp9Zi/X7QsCZy/XhgxLaC/XCQ01aKXcSgzbaaXcgAqHaqXctgjbaaXc+QdAaKXctgilZqXcgAr5ZaXcSgylZqXcCQ1LaKXc5A02aBLi5Qx2ahLigApiaxLiGwh2ahLiHgdAaBLiGwgKZhLigAoeZRLi5QwKZhLi5A1KaBLiuww1aIHnEwykaYHngAo5aoHn7QikaYHnRwhAaIHn7QjcZoHngApHZoHnEwzcZoHnuwxLaIHnwQw1aPfsFwyoaffsgAo/avfs6QioaffsQQhAaPfs6QjYZvfsgApCZvfsFwzYZvfswQxLaPfs5Q02aGby5gx3ambygApja2byGgh3ambyHQdAaGbyGggJZmbygAodZWby5gwJZmby5Q1KaGbyAg01aNT3RQzWadP3gAqAatP3uwjWadP3AAhAaNP3uwiqZtP3gAoAZtP3RQyqZtP3Ag1LaNT3iQw1aEn98AuBaUn9gAoHakn9EAmBaUn9eQhAaEn9EAn/Zkn9gAp5Zkn98Av/Zkn9iQxLaEn9yA02aLoC0QxjaroCgApGa7oCLwhjaroCOgdAaLoCLwgdZroCgAo6ZboC0QwdZroCyA1KaLoCUA02aCcIfAwNaiYIgArNaiYIhAgNaiYIswdAaCYIhAhzZiYIgAqzZSYIfAxzZiYIUA1LaCcIbAw1aJsN2wtsaZsNgArqaZsNJQlsaZsNlghAaJsNJQkUZ5sNgAqWZpsN2wsUZ5sNbAxLaJsNkQ02aA4Tqgw7ag4TgAoPaw4TVgg7ag4TcQdAaA4TVghFZg4TgApxZQ4TqgxFZg4TkQ1KaA4Tlw02aHoYrgxAanoYgAoVa3oYUghAanoYawdAaHoYUghAZnoYgAprZXoYrgxAZnoYlw1KaHoYbgw1aO0d3QttaewdgArraewdIwltaewdlQhAaOwdIwkTZ+wdgAqVZuwd3QsTZ+wdbgxLaO0dSQ01aGEjdwwIamEjgArGamEjiQgIamEjugdAaGEjiQh4ZmEjgAq6ZWEjdwx4ZmEjSQ1LaGEjzA02aM0o1Axlas0ogApKa80oLAhlas0oNgdAaM0oLAgbZs0ogAo2Zc0o1AwbZs0ozA1KaM0ojgw1aDsu8wuEaTougAoMajouDQmEaToudAhAaDouDQn8ZjougAp0Zjou8wv8ZjoujgxLaDsu","z7+d1MShSkQ40sKf0MCdybmYxreWxreW0sGfz7+dv7CQR0E1v7CQz7+dy7uayrqZ0MCexbWVzr6cxbaWSEM3yLmY2Mej1cWh08Kgw7SU1sWizb2b1sWiRkA1xLWV0cCeyrqZz7+d0MCey7uazr6cwrOTSkQ4vK2Ox7iXwbKS08KgxreWzb2bzr6cwrOTSkQ4yLiXwrOTyLiXwrOT0cGezb2b08Ogz76cS0U5zr6cyLiX1MShv7CRxbaWyrqZzr6cxbaVR0E2x7iXwrOTxraWyrqZwrOT0MCexraWtKaIVE1Ak4dvx7iXsKKFu62OwrOTybmYx7iXw7SUSEM3u6yO0cCe0MCeva6PwLGR0MCezLyb0MCeR0I2va6Pz7+d0sKfuquN0L+d2MekxbaVuauMSUQ3tqiKzL2bzLyay7uaxraWzb2b18ajx7eWS0U5z7+dzLyawrOT0MCd0cGe1MOg0cGexbaVS0U508Ogy7uaxreWyrqZy7yaxLWUxreWwLGRS0U4vq+Qzb2b0sKf0L+dva6PxreW0MCewrOTRkA10MCdxbaVy7uZ1MSh1MSh1cSh08Ogz7+dSkU41cWiyrqZ0cGex7iXz7+d08KgyLiXs6WIR0E2u6yNzb6czLyb0cGeybmY0sKfg3lkjYJqRkE1gXdii4Fqlopymo51n5N4lYlxVU5ATkg7Vk9BUEo8VE0/TUc6TEY5UEo9Tkg7TUc6SkQ4SUM3RkA1SEM3R0E2S0U5RUA0S0U5R0I2TUc6RUA1RUA0TEY5SUQ4TEY5RkE1RkE1SkU4SEI2S0U5S0U5SUM3R0I2SkQ4S0U5RUA0RT80S0Y5R0E2SUM3SEI2SEI2SkQ4SUM3R0I2SkQ4RT80SkQ4SUM3SkQ4RUA1R0E1R0I2R0I2SkQ4RkE1SkQ4RkA1RUA0SEI3R0E2SEM3SkQ4S0U5S0U5S0U5SEM3TEY5SEI3R0E2R0I2SUM3SkQ4TEY5SEI3S0U5RkA1SUM3S0U4RkE1RUA0SUM3S0U4R0E2SUM3RkE1SkQ4R0E2RUA0RUA0TEY5RUA1SkQ4R0E2SkQ4S0Y5S0U5R0I2R0E2SEM3SEI3SEI2RT80RUA0R0E2RUA0S0U5S0U5S0U5SUM3RT80SUM3RT80R0E2S0U5SUQ4SkQ4R0I2S0U5SEI2SUM3S0U5SEM3R0E2SEM3R0I2SkQ4SUM3R0E2SEI3RUA0SkQ4RUA0SkQ4RkA1SkQ4S0U5RkA1TUc6R0E1RkA1T0k8Tkg7SEI3cmlXjIFqe3FdfHJeenFdcmlWgXdif3Vge3Fd","AAABAAoAAQACAAsAAgADAAwAAwAEAA0ABAAFAA4ABQAGAA8ABgAHABAABwAIABEACQAKABMACgALABQACwAMABUADAANABYADQAOABcADgAPABgADwAQABkAEAARABoAEgATABwAEwAUAB0AFAAVAB4AFQAWAB8AFgAXACAAFwAYACEAGAAZACIAGQAaACMAGwAcACUAHAAdACYAHQAeACcAHgAfACgAHwAgACkAIAAhACoAIQAiACsAIgAjACwAJAAlAC4AJQAmAC8AJgAnADAAJwAoADEAKAApADIAKQAqADMAKgArADQAKwAsADUALQAuADcALgAvADgALwAwADkAMAAxADoAMQAyADsAMgAzADwAMwA0AD0ANAA1AD4ANgA3AEAANwA4AEEAOAA5AEIAOQA6AEMAOgA7AEQAOwA8AEUAPAA9AEYAPQA+AEcAPwBAAEkAQABBAEoAQQBCAEsAQgBDAEwAQwBEAE0ARABFAE4ARQBGAE8ARgBHAFAASABJAFIASQBKAFMASgBLAFQASwBMAFUATABNAFYATQBOAFcATgBPAFgATwBQAFkAUQBSAFsAUgBTAFwAUwBUAF0AVABVAF4AVQBWAF8AVgBXAGAAVwBYAGEAWABZAGIAWgBbAGQAWwBcAGUAXABdAGYAXQBeAGcAXgBfAGgAXwBgAGkAYABhAGoAYQBiAGsAYwBkAG0AZABlAG4AZQBmAG8AZgBnAHAAZwBoAHEAaABpAHIAaQBqAHMAagBrAHQAbABtAHYAbQBuAHcAbgBvAHgAbwBwAHkAcABxAHoAcQByAHsAcgBzAHwAcwB0AH0AdQB2AH8AdgB3AIAAdwB4AIEAeAB5AIIAeQB6AIMAegB7AIQAewB8AIUAfAB9AIYAfgB/AIgAfwCAAIkAgACBAIoAgQCCAIsAggCDAIwAgwCEAI0AhACFAI4AhQCGAI8AhwCIAJEAiACJAJIAiQCKAJMAigCLAJQAiwCMAJUAjACNAJYAjQCOAJcAjgCPAJgAkACRAJoAkQCSAJsAkgCTAJwAkwCUAJ0AlACVAJ4AlQCWAJ8AlgCXAKAAlwCYAKEAAAAKAAkAAQALAAoAAgAMAAsAAwANAAwABAAOAA0ABQAPAA4ABgAQAA8ABwARABAACQATABIACgAUABMACwAVABQADAAWABUADQAXABYADgAYABcADwAZABgAEAAaABkAEgAcABsAEwAdABwAFAAeAB0AFQAfAB4AFgAgAB8AFwAhACAAGAAiACEAGQAjACIAGwAlACQAHAAmACUAHQAnACYAHgAoACcAHwApACgAIAAqACkAIQArACoAIgAsACsAJAAuAC0AJQAvAC4AJgAwAC8AJwAxADAAKAAyADEAKQAzADIAKgA0ADMAKwA1ADQALQA3ADYALgA4ADcALwA5ADgAMAA6ADkAMQA7ADoAMgA8ADsAMwA9ADwANAA+AD0ANgBAAD8ANwBBAEAAOABCAEEAOQBDAEIAOgBEAEMAOwBFAEQAPABGAEUAPQBHAEYAPwBJAEgAQABKAEkAQQBLAEoAQgBMAEsAQwBNAEwARABOAE0ARQBPAE4ARgBQAE8ASABSAFEASQBTAFIASgBUAFMASwBVAFQATABWAFUATQBXAFYATgBYAFcATwBZAFgAUQBbAFoAUgBcAFsAUwBdAFwAVABeAF0AVQBfAF4AVgBgAF8AVwBhAGAAWABiAGEAWgBkAGMAWwBlAGQAXABmAGUAXQBnAGYAXgBoAGcAXwBpAGgAYABqAGkAYQBrAGoAYwBtAGwAZABuAG0AZQBvAG4AZgBwAG8AZwBxAHAAaAByAHEAaQBzAHIAagB0AHMAbAB2AHUAbQB3AHYAbgB4AHcAbwB5AHgAcAB6AHkAcQB7AHoAcgB8AHsAcwB9AHwAdQB/AH4AdgCAAH8AdwCBAIAAeACCAIEAeQCDAIIAegCEAIMAewCFAIQAfACGAIUAfgCIAIcAfwCJAIgAgACKAIkAgQCLAIoAggCMAIsAgwCNAIwAhACOAI0AhQCPAI4AhwCRAJAAiACSAJEAiQCTAJIAigCUAJMAiwCVAJQAjACWAJUAjQCXAJYAjgCYAJcAkACaAJkAkQCbAJoAkgCcAJsAkwCdAJwAlACeAJ0AlQCfAJ4AlgCgAJ8AlwChAKAArACjAKIArQCkAKMArgClAKQArwCmAKUAsACnAKYAsQCoAKcAsgCpAKgAswCqAKkAtQCsAKsAtgCtAKwAtwCuAK0AuACvAK4AuQCwAK8AugCxALAAuwCyALEAvACzALIAvgC1ALQAvwC2ALUAwAC3ALYAwQC4ALcAwgC5ALgAwwC6ALkAxAC7ALoAxQC8ALsAxwC+AL0AyAC/AL4AyQDAAL8AygDBAMAAywDCAMEAzADDAMIAzQDEAMMAzgDFAMQA0ADHAMYA0QDIAMcA0gDJAMgA0wDKAMkA1ADLAMoA1QDMAMsA1gDNAMwA1wDOAM0A2QDQAM8A2gDRANAA2wDSANEA3ADTANIA3QDUANMA3gDVANQA3wDWANUA4ADXANYA4gDZANgA4wDaANkA5ADbANoA5QDcANsA5gDdANwA5wDeAN0A6ADfAN4A6QDgAN8A6wDiAOEA7ADjAOIA7QDkAOMA7gDlAOQA7wDmAOUA8ADnAOYA8QDoAOcA8gDpAOgA9ADrAOoA9QDsAOsA9gDtAOwA9wDuAO0A+ADvAO4A+QDwAO8A+gDxAPAA+wDyAPEA/QD0APMA/gD1APQA/wD2APUAAAH3APYAAQH4APcAAgH5APgAAwH6APkABAH7APoABgH9APwABwH+AP0ACAH/AP4ACQEAAf8ACgEBAQABCwECAQEBDAEDAQIBDQEEAQMBDwEGAQUBEAEHAQYBEQEIAQcBEgEJAQgBEwEKAQkBFAELAQoBFQEMAQsBFgENAQwBGAEPAQ4BGQEQAQ8BGgERARABGwESAREBHAETARIBHQEUARMBHgEVARQBHwEWARUBIQEYARcBIgEZARgBIwEaARkBJAEbARoBJQEcARsBJgEdARwBJwEeAR0BKAEfAR4BKgEhASABKwEiASEBLAEjASIBLQEkASMBLgElASQBLwEmASUBMAEnASYBMQEoAScBMwEqASkBNAErASoBNQEsASsBNgEtASwBNwEuAS0BOAEvAS4BOQEwAS8BOgExATABPAEzATIBPQE0ATMBPgE1ATQBPwE2ATUBQAE3ATYBQQE4ATcBQgE5ATgBQwE6ATkBqwCsAKIArACtAKMArQCuAKQArgCvAKUArwCwAKYAsACxAKcAsQCyAKgAsgCzAKkAtAC1AKsAtQC2AKwAtgC3AK0AtwC4AK4AuAC5AK8AuQC6ALAAugC7ALEAuwC8ALIAvQC+ALQAvgC/ALUAvwDAALYAwADBALcAwQDCALgAwgDDALkAwwDEALoAxADFALsAxgDHAL0AxwDIAL4AyADJAL8AyQDKAMAAygDLAMEAywDMAMIAzADNAMMAzQDOAMQAzwDQAMYA0ADRAMcA0QDSAMgA0gDTAMkA0wDUAMoA1ADVAMsA1QDWAMwA1gDXAM0A2ADZAM8A2QDaANAA2gDbANEA2wDcANIA3ADdANMA3QDeANQA3gDfANUA3wDgANYA4QDiANgA4gDjANkA4wDkANoA5ADlANsA5QDmANwA5gDnAN0A5wDoAN4A6ADpAN8A6gDrAOEA6wDsAOIA7ADtAOMA7QDuAOQA7gDvAOUA7wDwAOYA8ADxAOcA8QDyAOgA8wD0AOoA9AD1AOsA9QD2AOwA9gD3AO0A9wD4AO4A+AD5AO8A+QD6APAA+gD7APEA/AD9APMA/QD+APQA/gD/APUA/wAAAfYAAAEBAfcAAQECAfgAAgEDAfkAAwEEAfoABQEGAfwABgEHAf0ABwEIAf4ACAEJAf8ACQEKAQABCgELAQEBCwEMAQIBDAENAQMBDgEPAQUBDwEQAQYBEAERAQcBEQESAQgBEgETAQkBEwEUAQoBFAEVAQsBFQEWAQwBFwEYAQ4BGAEZAQ8BGQEaARABGgEbAREBGwEcARIBHAEdARMBHQEeARQBHgEfARUBIAEhARcBIQEiARgBIgEjARkBIwEkARoBJAElARsBJQEmARwBJgEnAR0BJwEoAR4BKQEqASABKgErASEBKwEsASIBLAEtASMBLQEuASQBLgEvASUBLwEwASYBMAExAScBMgEzASkBMwE0ASoBNAE1ASsBNQE2ASwBNgE3AS0BNwE4AS4BOAE5AS8BOQE6ATABOwE8ATIBPAE9ATMBPQE+ATQBPgE/ATUBPwFAATYBQAFBATcBQQFCATgBQgFDATkB"],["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HBMMFg8KKB8WKR8WLSIYLiMZGBAKFg8KGxMMGxMMIhoSJRwUFxAKGBAKFg8JIxsTIhoSIxsTJh0UFg8JFxAKOy0gOCoeLiMZLCEYHRQMGhILFxAKFxAKKyEXKR8WMSUaMiYbJBsTGBAKGRELLSIYHRQMGxIMLSIYLCEXLSIYMCQZGhILHBMMHRQMHRQMLCEYKiAWKyEXLiMZHBMMGxILHBMMHRQMLiMYKyEXKiAWKyEXHBMMHBMMGxMMHRQMKiAWLCIYLCEXKyAXHBMMGxMMHRQMHRQNNikdSTgnNSgcPzAiHRQMJRkQTjsqQjIjRTQlLiMYIBYOIhcPHhUNLSIYMCQZHRQNLyAUKx0SHhUNPC4gHBMMIhgPLyQZLiMYLCEYLSIYGxIMHRQMGhILHhUNMSUaHxUNKRwSNCccPC0gOCoePi8hHRQMIRcOKBsRGxIMSjgoPi8hPS4hSTcnHBMMHBMMHxUNIxgPLSIYGxIMHRQNNSgcMycbOy0gNSgcHBMMHBMMIRcOIRcOMCUaLSIYIRcOHhQNdFg+HBMMHBMMMCQaLyMZLiMZLSIYTTUhHRQNGxMMTDQhKiAXLCEXLCEXLCIYHBMMHRQMHRQMLiMZHRQMHBMMLyQZLiMYLCEXKyEXHBMMGxIMGxIMHBMMLiMZLCEYLSIYLCEYGxMMRzEfSjMgGxIL","AAABAAgAAQACAAkAAgADAAoAAwAEAAsABAAFAAwABQAGAA0AAAAIAAcAAQAJAAgAAgAKAAkAAwALAAoABAAMAAsABQANAAwAFAAPAA4AFAAQAA8AFAARABAAFAASABEAFAATABIAFAAOABMAFQAWABsAFgAXABsAFwAYABsAGAAZABsAGQAaABsAGgAVABsAHAAdACQAHQAeACUAHgAfACYAHwAgACcAIAAhACgAIQAiACkAHAAkACMAHQAlACQAHgAmACUAHwAnACYAIAAoACcAIQApACgAMAArACoAMAAsACsAMAAtACwAMAAuAC0AMAAvAC4AMAAqAC8AMQAyADcAMgAzADcAMwA0ADcANAA1ADcANQA2ADcANgAxADcAOAA5AEAAOQA6AEEAOgA7AEIAOwA8AEMAPAA9AEQAPQA+AEUAOABAAD8AOQBBAEAAOgBCAEEAOwBDAEIAPABEAEMAPQBFAEQATABHAEYATABIAEcATABJAEgATABKAEkATABLAEoATABGAEsATQBOAFMATgBPAFMATwBQAFMAUABRAFMAUQBSAFMAUgBNAFMAVABVAFwAVQBWAF0AVgBXAF4AVwBYAF8AWABZAGAAWQBaAGEAVABcAFsAVQBdAFwAVgBeAF0AVwBfAF4AWABgAF8AWQBhAGAAaABjAGIAaABkAGMAaABlAGQAaABmAGUAaABnAGYAaABiAGcAaQBqAG8AagBrAG8AawBsAG8AbABtAG8AbQBuAG8AbgBpAG8AcABxAHgAcQByAHkAcgBzAHoAcwB0AHsAdAB1AHwAdQB2AH0AcAB4AHcAcQB5AHgAcgB6AHkAcwB7AHoAdAB8AHsAdQB9AHwAhAB/AH4AhACAAH8AhACBAIAAhACCAIEAhACDAIIAhAB+AIMAhQCGAIsAhgCHAIsAhwCIAIsAiACJAIsAiQCKAIsAigCFAIsAjACNAJQAjQCOAJUAjgCPAJYAjwCQAJcAkACRAJgAkQCSAJkAjACUAJMAjQCVAJQAjgCWAJUAjwCXAJYAkACYAJcAkQCZAJgAoACbAJoAoACcAJsAoACdAJwAoACeAJ0AoACfAJ4AoACaAJ8AoQCiAKcAogCjAKcAowCkAKcApAClAKcApQCmAKcApgChAKcAqACpALEAqQCqALIAqgCrALMAqwCsALQArACtALUArQCuALYArgCvALcAsACxALkAsQCyALoAsgCzALsAswC0ALwAtAC1AL0AtQC2AL4AtgC3AL8AuAC5AMEAuQC6AMIAugC7AMMAuwC8AMQAvAC9AMUAvQC+AMYAvgC/AMcAwADBAMkAwQDCAMoAwgDDAMsAwwDEAMwAxADFAM0AxQDGAM4AxgDHAM8AqACxALAAqQCyALEAqgCzALIAqwC0ALMArAC1ALQArQC2ALUArgC3ALYAsAC5ALgAsQC6ALkAsgC7ALoAswC8ALsAtAC9ALwAtQC+AL0AtgC/AL4AuADBAMAAuQDCAMEAugDDAMIAuwDEAMMAvADFAMQAvQDGAMUAvgDHAMYAwADJAMgAwQDKAMkAwgDLAMoAwwDMAMsAxADNAMwAxQDOAM0AxgDPAM4A1wDRANAA1wDSANEA1wDTANIA1wDUANMA1wDVANQA1wDWANUA1wDQANYA2ADZAN8A2QDaAN8A2gDbAN8A2wDcAN8A3ADdAN8A3QDeAN8A3gDYAN8A4ADhAOMA4ADjAOIA5ADhAOAA5QDiAOMA5gDnAOkA5gDpAOgA6gDpAOcA6wDmAOgA7ADtAO8A7ADvAO4A8gDxAPAA8wD0APYA8wD2APUA9wD4APQA9wD0APMA+AD5APYA+QD6APUA+QD1APYA+gD3APMA+wD8AP4A+wD+AP0A/wAAAfwAAAEBAf4AAAH+APwAAQECAf0AAgH/APsAAgH7AP0AAwEEAQYBAwEGAQUBBwEIAQQBCAEJAQYBCAEGAQQBCQEKAQUBCgEHAQMBCgEDAQUBCwEMAQ4BCwEOAQ0BDwEMAQsBEAERARMBEAETARIBFAEVARcBFAEXARYBGQEaARcBGQEXARUBGwEYARQBGwEUARYBHgEcAR0BIQEgAR8BJAEiASMBJQEmASgBJQEoAScBKwEsASoBLAEtASkBLgEvATEBLgExATABMgEzAS8BMwE0ATEBMwExAS8BNQEyAS4BNQEuATABOAE5ATcBOAE3ATYBOgE4ATYBOwE8AT4BOwE+AT0BPwE8ATsBQAE9AT4BRgFEAUIBRwFIAUMBSAFFAUEBSAFBAUMBSQFKAUwBSQFMAUsBTwFOAU0BUQFSAVABUwFUAVYBUwFWAVUBVwFUAVMBWAFZAVYBWQFaAVUBWQFVAVYBWwFcAV4BWwFeAV0BXwFgAVwBYAFhAV4BYAFeAVwBYgFfAVsBYgFbAV0BYwFkAWYBYwFmAWUBZwFoAWQBaAFpAWYBaAFmAWQBagFnAWMBagFjAWUBbwFwAWwBbwFsAWsBcQFyAW0BcQFtAW4BcgFvAWsBcwF0AXYBcwF2AXUBdwF0AXMBeAF1AXYBfQF+AXwBfQF8AXoBfwF5AXsBgwGEAYEBhQGCAYABhwGIAYYBiQGKAYwBiQGMAYsBjQGOAYoBjQGKAYkBjwGQAYsBjwGLAYwBkAGNAYkBkgGTAZEBlAGVAZcBlAGXAZYBmAGZAZUBmAGVAZQBmgGbAZYBmgGWAZcBnAGdAZ8BnAGfAZ4BoAGhAZ0BoQGiAZ8BoQGfAZ0BowGgAZwBowGcAZ4BpgGlAaQBpwGoAaoBpwGqAakBqwGsAagBrAGtAaoBrAGqAagBrgGrAacBrgGnAakBsQGyAbABsgGvAbABtAG1AbMBtgG3AbkBtgG5AbgBugG3AbYBuwG8AbkBvAG9AbgBvAG4AbkBvQG6AbYBvgG/AcEBvgHBAcABwgHDAb8BwwHBAb8BxAG+AcABxwHGAcUByAHJAcsByAHLAcoBzAHNAckBzQHOAcsBzQHLAckBzgHPAcoBzwHMAcgBzwHIAcoB0AHRAdMB0AHTAdIB1AHVAdEB1AHRAdAB1gHXAdIB1gHSAdMB1wHUAdAB"],["gAwAa8DRgAwAa1vYgAwAa/fegAwAa5LlgAwAay7sgAwAa8nygAwAa2X5gAwAawAAgAwAa5sGgAwAazcNgAwAa9ITgAwAa24agAwAawkhgAwAa6UngAwAa0AuGQ94YRnSzg94YajYZxB4YTbf5BB4YcXlRhF4YVTsixF4YePytRF4YXH5wxF4YQAAtRF4YY8GixF4YR0NRhF4YawT5BB4YTsaZxB4Ycogzg94YVgnGQ94YectTRHwV3LSmxLwV/TYthPwV3bfnhTwV/jlUhXwV3rs0hXwV/zyHxbwV375ORbwVwAAHxbwV4IG0hXwVwQNUhXwV4YTnhTwVwgathPwV4ogmxLwVwwnTRHwV44txhJoTsrSehRoTkDZ7BVoTrXfGhdoTivmBhhoTqDsrhhoThXzEhloTov5NBloTgAAEhloTnUGrhhoTusMBhhoTmATGhdoTtUZ7BVoTksgehRoTsAmxhJoTjYtShPgRCPTIxXgRIzZsxbgRPXf+hfgRF3m+RjgRMbsrxngRC/zHBrgRJf5QBrgRAAAHBrgRGkGrxngRNEM+RjgRDoT+hfgRKMZsxbgRAsgIxXgRHQmShPgRN0sxhJYO3zTehRYO9jZ7BVYOzTgGhdYO5DmBhhYO+zsrhhYO0jzEhlYO6T5NBlYOwAAEhlYO1wGrhhYO7gMBhhYOxQTGhdYO3AZ7BVYO8wfehRYOygmxhJYO4QsTRHQMdXTmxLQMSTathPQMXPgnhTQMcPmUhXQMRLt0hXQMWHzHxbQMbH5ORbQMQAAHxbQMU8G0hXQMZ8MUhXQMe4SnhTQMT0ZthPQMY0fmxLQMdwlTRHQMSssGQ9IKC7Uzg9IKHDaZxBIKLPg5BBIKPXmRhFIKDjtixFIKHvztRFIKL35wxFIKAAAtRFIKEMGixFIKIUMRhFIKMgS5BBIKAsZZxBIKE0fzg9IKJAlGQ9IKNIrgAzAHobUgAzAHrzagAzAHvLggAzAHijngAzAHl7tgAzAHpTzgAzAHsr5gAzAHgAAgAzAHjYGgAzAHmwMgAzAHqISgAzAHtgYgAzAHg4fgAzAHkQlgAzAHnorZwz5asDRaAz4alvYaAz2avfeaQz1apLlaQz1ai7saQz0asnyagz0amX5agz0agAAagz0apsGaQz0ajcNaQz1atITaQz1am4aaAz2agkhaAz4aqUnZwz5akAuAA9yYRvStg9wYarYTxBvYTjfzRBuYcflLxFtYVXsdBFtYePynhFsYXL5rBFsYQAAnhFsYY4GdBFtYR0NLxFtYasTzRBuYTkaTxBvYcggtg9wYVYnAA9yYeUtNBHrV3fSgxLqV/jYnhPpV3nfhRToV/vlOhXoV3zsuhXnV/3yBxbnV3/5IRbnVwAABxbnV4EGuhXnVwMNOhXoV4QThRToVwUanhPpV4cggxLqVwgnNBHrV4ktrRJmTtHSYhRlTkbZ0xVkTrrfAhdkTi/m7RdjTqPslRhjThfz+RhjToz5GxljTgAA+RhjTnQGlRhjTukM7RdjTl0TAhdkTtEZ0xVkTkYgYhRlTromrRJmTi8tMRPgRCrTChXgRJLZmhbgRPrf4RfgRGLm3xjgRMnslRngRDHzAhrgRJj5JhrgRAAAAhrgRGgGlRngRM8M3xjgRDcT4RfgRJ4ZmhbgRAYgChXgRG4mMRPgRNYsrRJbO4PTYhRbO97Z0xVcOzngAhdcO5Tm7RddO+/slRhdO0rz+RhdO6X5GxldOwAA+RhdO1sGlRhdO7YM7RddOxETAhdcO2wZ0xVcO8cfYhRbOyImrRJbO30sNBHVMdrTgxLWMSnanhPXMXfghRTYMcbmOhXZMRTtuhXZMWPzBxbZMbH5IRbZMQAABxbZMU8GuhXZMZ0MOhXZMewShRTYMToZnhPXMYkfgxLWMdclNBHVMSYsAA9OKDDUtg9QKHPaTxBRKLXgzRBSKPfmLxFTKDntdBFTKHzznhFUKL75rBFUKAAAnhFUKEIGdBFTKIQMLxFTKMcSzRBSKAkZTxBRKEsftg9QKI0lAA9OKNArZwzHHobUaAzIHrzaaAzKHvLgaQzLHijnaQzLHl7taQzMHpTzagzMHsr5agzMHgAAagzMHjYGaQzMHmwMaQzLHqISaQzLHtgYaAzKHg4faAzIHkQlZwzHHnor","2sqn08Oi1MWj3s2qy7yc4dCs0sKhw7SV1MSiy7yb1sak38+r4M+szL2c2sqn3s6q28uo2Mil2cim0cGg0cGgzr6ev7GS386r18el08Sizb2d18el1sak1sak1MSj3s2q3MypzLyc2Mel3Mypz7+fz7+e0sOh1sak1cWj4M+r2cmnzL2dzr+e0MCf18el2cim18el2Mil0MCf08Oiybqay7yb18el2sqn2smn18el1cWj0MCf3Mup0sKhzr+e1MWj0cKg18elxriYybqa1cWkyLmZzL2dzr6e18eky7yczL2d386ry7yc2sqn1cWjybqaxbaXwrSVw7SVz7+ex7iZxreY1MWjxriYzL2c18elz7+e2Mim0cGgzr+ex7mZtqmMs6WJuKqNuayOsKOHxreYyruby7yc3Myp2cmnzLyc0cKguKqNtaeLu62Qp5qArJ+Dk4hxn5R6lopzuauOvrCSxreX0sKhybqa1MSiva+RrKCEuKuNppqAnJB4jIFrhHpldGtZgXdjiX9prqGFwrOVtKaKxreYkodwhnxnioBqgnhke3JekYZvg3plmY51lYpyk4hwn5N6qZyCi4FrkodwgHZizr+ezr+ewbKU0MCfz8Cfva+RsKOHuauOxreYwrSV2cmm1MSiybqa2cmmybqay7ub08SixreYxbeXva6Rw7SVx7iYuauO0cKgu62P0MGf0MCfybqav7CS3Mypz7+e0sOhy7ycv7GTy7yctKeKu62QyLmZwLKTxbaXwbKUzb2dyLmZz8Cfzb6d18el08Oh28uo1MSjz7+fxbaXzL2cv7CSz8Cf0sOhzr+e18elyruby7ycxreYxreY386ruqyP18elwrOU08OixbeXwrSVuauOwLGTybqazr+eyLmZzb6dwrSVwrOUxreYzLycw7WWuauOu62QrqGFrqGFzr+evK6QzL2dxreX18elyrub0sKhyrub3cypwrSVu62QxbaXtaeLuqyPqZ2CuKqNwrSVuKqNy7yb0sKhzL2dzb2d1MSi2cmm1MSiz8Cfv7GTz8CfvrCSmY52u62PuauOvrCSw7SVx7iYx7iY18el","AAABABAAAQACABEAAgADABIAAwAEABMABAAFABQABQAGABUABgAHABYABwAIABcACAAJABgACQAKABkACgALABoACwAMABsADAANABwADQAOAB0ADwAQAB8AEAARACAAEQASACEAEgATACIAEwAUACMAFAAVACQAFQAWACUAFgAXACYAFwAYACcAGAAZACgAGQAaACkAGgAbACoAGwAcACsAHAAdACwAHgAfAC4AHwAgAC8AIAAhADAAIQAiADEAIgAjADIAIwAkADMAJAAlADQAJQAmADUAJgAnADYAJwAoADcAKAApADgAKQAqADkAKgArADoAKwAsADsALQAuAD0ALgAvAD4ALwAwAD8AMAAxAEAAMQAyAEEAMgAzAEIAMwA0AEMANAA1AEQANQA2AEUANgA3AEYANwA4AEcAOAA5AEgAOQA6AEkAOgA7AEoAPAA9AEwAPQA+AE0APgA/AE4APwBAAE8AQABBAFAAQQBCAFEAQgBDAFIAQwBEAFMARABFAFQARQBGAFUARgBHAFYARwBIAFcASABJAFgASQBKAFkASwBMAFsATABNAFwATQBOAF0ATgBPAF4ATwBQAF8AUABRAGAAUQBSAGEAUgBTAGIAUwBUAGMAVABVAGQAVQBWAGUAVgBXAGYAVwBYAGcAWABZAGgAWgBbAGoAWwBcAGsAXABdAGwAXQBeAG0AXgBfAG4AXwBgAG8AYABhAHAAYQBiAHEAYgBjAHIAYwBkAHMAZABlAHQAZQBmAHUAZgBnAHYAZwBoAHcAaQBqAHkAagBrAHoAawBsAHsAbABtAHwAbQBuAH0AbgBvAH4AbwBwAH8AcABxAIAAcQByAIEAcgBzAIIAcwB0AIMAdAB1AIQAdQB2AIUAdgB3AIYAAAAQAA8AAQARABAAAgASABEAAwATABIABAAUABMABQAVABQABgAWABUABwAXABYACAAYABcACQAZABgACgAaABkACwAbABoADAAcABsADQAdABwADwAfAB4AEAAgAB8AEQAhACAAEgAiACEAEwAjACIAFAAkACMAFQAlACQAFgAmACUAFwAnACYAGAAoACcAGQApACgAGgAqACkAGwArACoAHAAsACsAHgAuAC0AHwAvAC4AIAAwAC8AIQAxADAAIgAyADEAIwAzADIAJAA0ADMAJQA1ADQAJgA2ADUAJwA3ADYAKAA4ADcAKQA5ADgAKgA6ADkAKwA7ADoALQA9ADwALgA+AD0ALwA/AD4AMABAAD8AMQBBAEAAMgBCAEEAMwBDAEIANABEAEMANQBFAEQANgBGAEUANwBHAEYAOABIAEcAOQBJAEgAOgBKAEkAPABMAEsAPQBNAEwAPgBOAE0APwBPAE4AQABQAE8AQQBRAFAAQgBSAFEAQwBTAFIARABUAFMARQBVAFQARgBWAFUARwBXAFYASABYAFcASQBZAFgASwBbAFoATABcAFsATQBdAFwATgBeAF0ATwBfAF4AUABgAF8AUQBhAGAAUgBiAGEAUwBjAGIAVABkAGMAVQBlAGQAVgBmAGUAVwBnAGYAWABoAGcAWgBqAGkAWwBrAGoAXABsAGsAXQBtAGwAXgBuAG0AXwBvAG4AYABwAG8AYQBxAHAAYgByAHEAYwBzAHIAZAB0AHMAZQB1AHQAZgB2AHUAZwB3AHYAaQB5AHgAagB6AHkAawB7AHoAbAB8AHsAbQB9AHwAbgB+AH0AbwB/AH4AcACAAH8AcQCBAIAAcgCCAIEAcwCDAIIAdACEAIMAdQCFAIQAdgCGAIUAlwCIAIcAmACJAIgAmQCKAIkAmgCLAIoAmwCMAIsAnACNAIwAnQCOAI0AngCPAI4AnwCQAI8AoACRAJAAoQCSAJEAogCTAJIAowCUAJMApACVAJQApgCXAJYApwCYAJcAqACZAJgAqQCaAJkAqgCbAJoAqwCcAJsArACdAJwArQCeAJ0ArgCfAJ4ArwCgAJ8AsAChAKAAsQCiAKEAsgCjAKIAswCkAKMAtQCmAKUAtgCnAKYAtwCoAKcAuACpAKgAuQCqAKkAugCrAKoAuwCsAKsAvACtAKwAvQCuAK0AvgCvAK4AvwCwAK8AwACxALAAwQCyALEAwgCzALIAxAC1ALQAxQC2ALUAxgC3ALYAxwC4ALcAyAC5ALgAyQC6ALkAygC7ALoAywC8ALsAzAC9ALwAzQC+AL0AzgC/AL4AzwDAAL8A0ADBAMAA0QDCAMEA0wDEAMMA1ADFAMQA1QDGAMUA1gDHAMYA1wDIAMcA2ADJAMgA2QDKAMkA2gDLAMoA2wDMAMsA3ADNAMwA3QDOAM0A3gDPAM4A3wDQAM8A4ADRANAA4gDTANIA4wDUANMA5ADVANQA5QDWANUA5gDXANYA5wDYANcA6ADZANgA6QDaANkA6gDbANoA6wDcANsA7ADdANwA7QDeAN0A7gDfAN4A7wDgAN8A8QDiAOEA8gDjAOIA8wDkAOMA9ADlAOQA9QDmAOUA9gDnAOYA9wDoAOcA+ADpAOgA+QDqAOkA+gDrAOoA+wDsAOsA/ADtAOwA/QDuAO0A/gDvAO4AAAHxAPAAAQHyAPEAAgHzAPIAAwH0APMABAH1APQABQH2APUABgH3APYABwH4APcACAH5APgACQH6APkACgH7APoACwH8APsADAH9APwADQH+AP0AlgCXAIcAlwCYAIgAmACZAIkAmQCaAIoAmgCbAIsAmwCcAIwAnACdAI0AnQCeAI4AngCfAI8AnwCgAJAAoAChAJEAoQCiAJIAogCjAJMAowCkAJQApQCmAJYApgCnAJcApwCoAJgAqACpAJkAqQCqAJoAqgCrAJsAqwCsAJwArACtAJ0ArQCuAJ4ArgCvAJ8ArwCwAKAAsACxAKEAsQCyAKIAsgCzAKMAtAC1AKUAtQC2AKYAtgC3AKcAtwC4AKgAuAC5AKkAuQC6AKoAugC7AKsAuwC8AKwAvAC9AK0AvQC+AK4AvgC/AK8AvwDAALAAwADBALEAwQDCALIAwwDEALQAxADFALUAxQDGALYAxgDHALcAxwDIALgAyADJALkAyQDKALoAygDLALsAywDMALwAzADNAL0AzQDOAL4AzgDPAL8AzwDQAMAA0ADRAMEA0gDTAMMA0wDUAMQA1ADVAMUA1QDWAMYA1gDXAMcA1wDYAMgA2ADZAMkA2QDaAMoA2gDbAMsA2wDcAMwA3ADdAM0A3QDeAM4A3gDfAM8A3wDgANAA4QDiANIA4gDjANMA4wDkANQA5ADlANUA5QDmANYA5gDnANcA5wDoANgA6ADpANkA6QDqANoA6gDrANsA6wDsANwA7ADtAN0A7QDuAN4A7gDvAN8A8ADxAOEA8QDyAOIA8gDzAOMA8wD0AOQA9AD1AOUA9QD2AOYA9gD3AOcA9wD4AOgA+AD5AOkA+QD6AOoA+gD7AOsA+wD8AOwA/AD9AO0A/QD+AO4A/wAAAfAAAAEBAfEAAQECAfIAAgEDAfMAAwEEAfQABAEFAfUABQEGAfYABgEHAfcABwEIAfgACAEJAfkACQEKAfoACgELAfsACwEMAfwADAENAf0A"]], geos = {}, raw = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer;
    const build = (THREE, list) => { const P = [], K = [], I = []; for (const [p, k, i] of list) { if (!p) continue; const o = P.length / 3; for (const v of new Int16Array(raw(p))) P.push(v * 0.00015625); for (const v of new Uint8Array(raw(k))) K.push(Math.pow(v / 255, 2.2)); for (const v of new Uint16Array(raw(i))) I.push(v + o); }
      const g = new THREE.BufferGeometry(), n = P.length / 3; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setAttribute('aTop', new THREE.Float32BufferAttribute(new Float32Array(n), 1)); g.setIndex(I); g.computeVertexNormals(); return g; };
    const parts = (THREE, sail) => { const own = sail ? 4 : 2; return geos[own] ||= [build(THREE, [DATA[0], DATA[own]]), build(THREE, [DATA[1], DATA[own + 1]])]; };
    window.__boat = (THREE, sail = false) => parts(THREE, sail).map((g, i) => { const mat = i ? window.__leather || new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: THREE.DoubleSide }) : window.__plain ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, side: THREE.DoubleSide }), m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.userData.c = [1, 1, 1]; m.userData[i ? 'cloth' : 'paint'] = true; return m; });
    window.__boat.part = (THREE, i) => geos['part' + i] ||= build(THREE, [DATA[i]]); // for sail.js: 0 hull, 1 rigging and nets, 2 oars out, 3 furled sail, 4 oars laid in, 5 open sail
    window.__boat.placed = []; // every boat put down by at(): [x, z, heading, length, width]
    window.__boat.floor = 0.12; // a boat only where it floats: at least 45 cm of water under bow, middle and stern; elsewhere nothing is built
    window.__boat.afloat = (x, z, angle) => [-3.6, 0, 3.6].every((d) => { const X = x + Math.cos(angle) * d, Z = z - Math.sin(angle) * d, h = window.__regions.heightAt(X, Z); return h != null && h < window.__seaAt(X, Z) - 0.45; });
    window.__boat.at = (THREE, x, z, angle, sail) => window.__boat.afloat(x, z, angle) ? (window.__boat.placed.push([x, z, Math.PI / 2 - angle, 8.4, 2.3]), window.__boat(THREE, sail)).map((m) => { m.position.set(x, window.__seaAt(x, z), z); m.rotation.y = angle; return m; }) : []; }
  // The foot of a tree or a bush: the lowest ground under the trunk, so that no root hangs in the air on a slope. No ground, or ground under water: null, and nothing is planted.
  window.__root = (x, z, r = 0.25) => { let y = Infinity; for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) { const h = window.__regions.heightAt(x + a, z + b); if (h == null || !Number.isFinite(h)) return null; y = Math.min(y, h); } return y < window.__seaAt(x, z) + 0.2 ? null : y; };
  // Masada, summer 66 CE. The mountain, the wall, the palaces and the rest are traced from the excavation plan and stand in
  // baked/masada*.txt (baked.js draws them). Here: the land under them, the water, and who holds the rock on the day.
  // If those files do not load, buildMasada() below builds the older, simpler Masada.
  function masadaBaked() {
    const GX = -51420.3, GZ = 11179.534, B = window.__baked; if (!B || B.off) return;
    const HINT = 'הדרך החוצה: בגב לים, שמאלה סביב פינת הארמון ודרך הפתח בקיר הלבן.';
    let water = null, land = false, holder = null; let told = 0; // below: job 'sailor' means always a man; about one in eight is a woman
    const people = (site) => { const h = window.__siteHolder ? window.__siteHolder('masada').people : 'judean'; if (h === holder) return; holder = h; const roman = h === 'roman', E = site.extra;
      (window.__posts ||= {}).masada = E.posts.map(([x, z]) => [GX - z, GZ + x]); // the guard: soldiers of the crowd (districts.js)
      if (window.__avenue && __avenue.guests) __avenue.guests('masada', (roman ? E.romans : E.rebels).map(([x, y, z, yaw, a], i) => ({ x: GX - z, y: y + site.yOff, z: GZ + x, yaw: yaw + Math.PI / 2, a: a ? 'talk' : 'idle', job: i % 4 ? 'sailor' : '' }))); };
    // The pleasure garden in the half round terrace of the Northern Palace (Stiebel and Gross 2018: wood, charcoal, pollen, a vine). Its place in the terrace, the two beds and the other plants are guesses.
    let garden = null;
    const plantGarden = (y) => { const cx = 68, cz = -380.4, back = -1.68, P = [], N = [], K = [], up = [0, 1, 0]; let s = 66; const R = () => (s = s * 16807 % 2147483647) / 2147483647; // back: the way the terrace looks out
      const at = (r, a, h = 0) => [cx + r * Math.cos(back + a), h, cz + r * Math.sin(back + a)], w = ([x, h, z]) => [-z, h, x]; // the plan's metres to the game's axes
      const tri = (a, b, c, col, n) => { const q = [w(a), w(b), w(c)], u = new THREE.Vector3(...q[1]).sub(new THREE.Vector3(...q[0])), v = new THREE.Vector3(...q[2]).sub(new THREE.Vector3(...q[0])), f = u.cross(v).normalize(), m = n ? new THREE.Vector3(...n) : f; if (f.dot(m) < 0) q.reverse(); for (const t of q) { P.push(...t); N.push(m.x, m.y, m.z); K.push(...col); } };
      const quad = (a, b, c, d, col, n) => { tri(a, b, c, col, n); tri(a, c, d, col, n); };
      const stick = (a, b, r, col) => { for (let k = 0; k < 5; k++) { const f = k * 1.2566, g = f + 1.2566, o = (q, t) => [q[0] + r * Math.cos(t), q[1], q[2] + r * Math.sin(t)], m = [-Math.sin(f + 0.63), 0.1, Math.cos(f + 0.63)]; quad(o(a, f), o(a, g), o(b, g), o(b, f), col, m); } };
      const shade = (c, k = 0.3) => { const f = 1 - k / 2 + k * R(); return c.map((v) => v * f); }, BARK = [0.13, 0.085, 0.055], solid = [], bushes = [];
      const leaf = (o, size, col, f = R() * 6.28) => { const e = 0.5 + 0.9 * R(), n = [Math.cos(f) * Math.sin(e), Math.cos(e), Math.sin(f) * Math.sin(e)], u = [-Math.sin(f), 0, Math.cos(f)], v = [Math.cos(f) * Math.cos(e), -Math.sin(e), Math.sin(f) * Math.cos(e)], L = [], m = w([n[0], n[1] + 0.5, n[2]]), t = R(); // hangs out from its stem, five lobes
        for (let i = 0; i < 15; i++) { const a = i * 0.4189 + t, r = size * (i % 3 ? 0.95 : 0.68), x = Math.cos(a) * r, z = Math.sin(a) * r, d = -0.2 * r; L.push([0, 1, 2].map((k) => o[k] + u[k] * x + v[k] * z + n[k] * d)); } for (let i = 0; i < 15; i++) tri(o, L[i], L[(i + 1) % 15], col, m); };
      const grape = (o, r, col) => { const e = [[1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1]], q = (d, k = r) => [o[0] + d[0] * k, o[1] + d[1] * k, o[2] + d[2] * k]; for (let i = 0; i < 4; i++) for (const h of [-1, 1]) { const a = e[i], b = e[(i + 1) % 4]; tri(q(a), q(b), q([0, h, 0]), col, w([a[0] + b[0], h, a[2] + b[2]])); } };
      for (const e of [-1, 1]) { const a0 = 0.24, a1 = 1.2, r0 = 2.3, r1 = 6.5, n = 12, da = (a1 - a0) / n, A = (i) => e * (a0 + da * i);
        for (let i = 0; i < n; i++) for (let j = 0; j < 7; j++) { const r = (k) => r0 + (r1 - r0) * k / 7, h = (a, k) => k % 7 && a % n ? 0.1 + 0.04 * Math.sin(a * 2.3 + k * 1.7) : 0.08; quad(at(r(j), A(i), h(i, j)), at(r(j + 1), A(i), h(i, j + 1)), at(r(j + 1), A(i + 1), h(i + 1, j + 1)), at(r(j), A(i + 1), h(i + 1, j)), shade([0.2, 0.14, 0.09]), up); }
        const kerb = (p, q) => { const d = [q[0] - p[0], q[2] - p[2]], l = Math.hypot(...d), u = [-d[1] / l * 0.08, d[0] / l * 0.08], o = (t, g, h) => [t[0] + u[0] * g, h, t[2] + u[1] * g], c = shade([0.62, 0.56, 0.45], 0.16); quad(o(p, -1, 0.16), o(q, -1, 0.16), o(q, 1, 0.16), o(p, 1, 0.16), c, up); for (const g of [-1, 1]) quad(o(p, g, 0), o(q, g, 0), o(q, g, 0.16), o(p, g, 0.16), c, [-u[1] * g * 12.5, 0, u[0] * g * 12.5]); };
        for (let i = 0; i < n; i++) for (const r of [r0, r1]) kerb(at(r, A(i)), at(r, A(i + 1))); for (const a of [a0, a1]) for (let k = 0; k < 6; k++) kerb(at(r0 + 0.7 * k, e * a), at(r0 + 0.7 * k + 0.7, e * a));
        for (let i = 0; i < 4; i++) { const a = e * (0.36 + 0.225 * i), o = at(5.8, a, 0.08), top = [o[0], 1.55, o[2]]; stick(o, top, 0.028, [0.3, 0.22, 0.14]); let p = [o[0] + 0.09, 0.05, o[2]]; // a vine on its stake
          for (let k = 1; k <= 6; k++) { const q = [o[0] + 0.1 * Math.cos(k * 1.7), 0.05 + k * 0.24, o[2] + 0.1 * Math.sin(k * 1.7)]; stick(p, q, 0.04 - k * 0.004, BARK); p = q; }
          for (let k = 0; k < 120; k++) { const h = 0.5 + 1.15 * Math.sqrt(R()), f = R() * 6.28, d = 0.12 + 0.42 * R() * (h > 1 ? 1 : 0.7); leaf([o[0] + d * Math.cos(f), h, o[2] + d * Math.sin(f)], 0.07 + 0.045 * R(), shade([0.13, 0.22, 0.05], 0.7), f); }
          for (let k = 0; k < 5; k++) { const f = R() * 6.28, b = [o[0] + 0.25 * Math.cos(f), 0.8 + 0.4 * R(), o[2] + 0.25 * Math.sin(f)]; for (let g = 0; g < 16; g++) { const c = 0.034 * (1 - g / 22); grape([b[0] + c * Math.cos(g * 2.4), b[1] - 0.011 * g, b[2] + c * Math.sin(g * 2.4)], 0.013, shade([0.1, 0.04, 0.09])); } }
          solid.push([o, 0.45]); }
        for (const [r, a, k] of [[3, 0.55, 0.13], [3.1, 0.98, 0.15], [4.3, 0.42, 0.17], [4.2, 0.74, 0.14], [4.5, 1.05, 0.18]]) { const o = at(r, e * a, 0.06); bushes.push([o, k]); solid.push([o, 0.55]); } } // clipped evergreen shrubs
      const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', P], ['normal', N], ['color', K]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3));
      garden = new THREE.Group(); garden.name = 'masada garden'; garden.position.set(GX, y, GZ); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; garden.add(m);
      const T = window.__trees; if (T) bushes.forEach(([o, k], i) => { const b = new THREE.Mesh((matchMedia('(pointer: coarse)').matches ? T.vegLow : T.vegGeo)[4][i % 3], T.vegMats); b.position.set(...w(o)); b.scale.setScalar(k); b.rotation.y = i * 1.9; b.castShadow = b.receiveShadow = true; garden.add(b); });
      scene.add(garden); if (window.__way) __way.things('garden masada', solid.map(([o, r]) => ({ shape: __way.disc(r, 1.4), x: GX - o[2], y, z: GZ + o[0] }))); };
    B.add('masada', { gx: GX, gz: GZ, reach: 4200, v: 3, laid: true,
      early(site) { // the land, the places and the people; behind the curtain this runs before the stones are in
        const L = site.extra.land;
        if (!land) { land = true; const R = (L.n - 1) * 15, n = L.n; // the true heights every 30 m, pressed down under the mountain
          (window.__landPatches ||= []).push({ id: 'masada', x: GX - L.z0 - R, z: GZ + L.x0 + R, hw: R, hd: R, rot: 0, fade: 90,
            under: (X, Z) => L.c[Math.round((GX - X - L.z0) / 30) * n + Math.round((Z - GZ - L.x0) / 30)] === '1', // nothing grows under the mountain
            h(X, Z) { const x = (Z - GZ - L.x0) / 30, z = (GX - X - L.z0) / 30, i = Math.max(0, Math.min(n - 2, x | 0)), j = Math.max(0, Math.min(n - 2, z | 0)), a = x - i, b = z - j, k = j * n + i, h = L.h; return ((h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + n] * (1 - a) + h[k + n + 1] * a) * b) / 2; } });
          window.__regions.repatch(); }
        const at = (x, z) => [GX - z, GZ + x];
        (window.__villageKit ||= {}).masada = { court: at(73.1, -241.9), snake: at(128.1, -213.2), stores: at(67.5, -314.7), palace: at(68, -380), tholos: at(77.6, -412.2), lower: at(67.3, -423.8), west: at(-27.2, -97.5), syn: at(-19.1, -293.2), bath: at(60.7, -337.2), pool: at(-17.9, 144.3), barracks: at(42.2, -206.7), westgate: at(-55.3, -156.2), cistern: at(-26.0, -201.5), north: at(68, -390) };
        holder = null; people(site); site.set = true;
      },
      ready(site) {
        if (!site.set) this.early(site); const W = site.extra.water;
        water = new THREE.Group(); water.name = 'masada water';
        for (const w of W) { const g = new THREE.ShapeGeometry(new THREE.Shape(w.p.map(([x, z]) => new THREE.Vector2(x, z)))), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, -P.getY(i), 0, P.getX(i)); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) { g.index.array.reverse(); g.computeVertexNormals(); }
          const m = new THREE.Mesh(g, matLib.get(7)); m.position.set(GX, w.y + site.yOff, GZ); m.renderOrder = 2; water.add(m); }
        plantGarden(60 + site.yOff); scene.add(water); const t1 = performance.now() + 5000; site.clock = setInterval(() => { people(site); // the rebels take the rock on a day of the calendar
          const f = window.__siteFloor(p.x, p.z); if (told < 4 && !window.__arriving && Math.hypot(GX - p.x + 384, p.z - GZ - 68) < 14 && p.y > site.yOff + 58 && performance.now() > (site.say || 0)) { told++; site.say = performance.now() + 1700; toast(HINT); } // the way out of the terrace is behind the corner of the palace
          if (f != null && (p.y < f - 2.5 || p.y > f + 2.5 && performance.now() < t1)) p.y = f; }, 250); // someone who arrived before the walking grid did is put on it
      },
      gone(site) { site.set = false; clearInterval(site.clock); if (window.__posts) delete window.__posts.masada; if (garden) { scene.remove(garden); garden.children[0].geometry.dispose(); garden = null; if (window.__way) __way.things('garden masada', null); } if (water) { scene.remove(water); water.children.forEach((m) => m.geometry.dispose()); water = null; } } });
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
  function stair(add, H, x, z, y, dx, dz, w, c) { // steps from a raised floor down to the ground, 20 cm each, wherever the ground meets them
    const ground = (d) => Math.min(...[-0.5, 0, 0.5].map((k) => H(x + dx * d - dz * w * k, z + dz * d + dx * w * k) ?? 1e9)), rot = Math.atan2(-dz, dx); let n = 0;
    while (n < 120 && ground(n * 0.4) < y - 0.2 * n - 0.1) n++; if (!n) return;
    for (let k = 1; k <= n; k++) { const d = (k - 0.5) * 0.4, top = y - 0.2 * k + 0.1, hh = Math.max(0.3, top - ground(d) + 0.4), b = stoneBox(0.42, hh, w); b.userData.box = null; add(b, x + dx * d, top - hh / 2, z + dz * d, c, rot); }
    curFloors.push({ t: 'r', x0: x, z0: z, y0: y, x1: x + dx * n * 0.4, z1: z + dz * n * 0.4, y1: y - 0.2 * n, w });
  }
  function buildHillFort(grp, add, H, cx, cz, id) {
    let top = -1e9, tx = cx, tz = cz;
    for (let i = 0; i < 60; i++) { const a = i * 2.4, r = 6 * Math.sqrt(i); const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, y = H(x, z); if (y != null && y > top) { top = y; tx = x; tz = z; } }
    if (top < -1e8) return null;
    const S = { machaerus: [30, 22, 4], cypros: [22, 16, 2], alexandrium: [24, 18, 2], hyrcania: [24, 20, 4], doq: [12, 10, 2] }[id] || [20, 16, 2], [A, B, towers] = S, h = 5;
    const PL = [0.82, 0.76, 0.64], DARK = [0.14, 0.11, 0.08], N = 40, R = [];
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; let r = 10; for (; r < 70; r += 2) { const y = H(tx + Math.cos(a) * r, tz + Math.sin(a) * r); if (y == null || y < top - 7) break; } const c = Math.cos(a), s = Math.abs(Math.sin(a)), box = Math.min((c < 0 ? A + 17 : A + 7) / Math.max(1e-6, Math.abs(c)), (B + 7) / Math.max(1e-6, s)); R.push(Math.max(box + 2, r - 2)); } // the wall goes round the palace, never through it
    const Rs = R.map((r, i) => (R[(i + N - 1) % N] + 2 * r + R[(i + 1) % N]) / 4), pt = (i) => { const a = i / N * Math.PI * 2; return [tx + Math.cos(a) * Rs[i % N], tz + Math.sin(a) * Rs[i % N]]; };
    const wide = B - 13.45, out = wide > 1.5 ? [tx - A - 1, tz + B - 6 - wide / 2, Math.min(4, wide)] : [tx - A - 0.6, tz + B + 1, 1.5]; // where one leaves the court
    const gate = Math.floor(((Math.atan2(out[1] - tz, wide > 1.5 ? -A - 18 : -A) / Math.PI / 2 + 1) % 1) * N); let since = 0; // the gate lies in front of it
    for (let i = 0; i < N; i++) { if (i === gate) continue;
      const [x0, z0] = pt(i), [x1, z1] = pt(i + 1), L = Math.hypot(x1 - x0, z1 - z0), rot = Math.atan2(-(z1 - z0), x1 - x0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, g = H(mx, mz) ?? top;
      add(stoneBox(L + 0.8, 4.5, 1.6), mx, g + 2.1, mz, PL, rot);
      since += L; if (since > 22) { since = 0; add(stoneBox(6, 7, 6), x0, (H(x0, z0) ?? g) + 3.3, z0, PL, rot); } }
    const [ga, gb] = [pt(gate), pt(gate + 1)], gm = [(ga[0] + gb[0]) / 2, (ga[1] + gb[1]) / 2], gl = Math.hypot(gb[0] - ga[0], gb[1] - ga[1]);
    for (const s of [-1, 1]) { const k = s * (0.5 + 2.2 / gl); add(stoneBox(5, 6, 5), gm[0] + (gb[0] - ga[0]) * k, (H(gm[0], gm[1]) ?? top) + 2.8, gm[1] + (gb[1] - ga[1]) * k, PL, Math.atan2(-(gb[1] - ga[1]), gb[0] - ga[0])); }
    // the palace on the summit (enterable): rooms with doorways round a colonnaded court, a bath of three rooms with a
    // domed hot room on hypocaust piers, a cistern mouth. Sizes follow each excavated plan (Machaerus: Vörös; Cypros,
    // Alexandrium, Hyrcania: Netzer, Tsafrir & Hirschfeld; Dok: a small tower fort).
    let py = -1e9; for (let u = -1; u <= 1; u += 0.25) for (let v = -1; v <= 1; v += 0.25) { const y = H(tx + u * (A + 10), tz + v * (B + 4)); if (y != null) py = Math.max(py, y); } // levelled on its highest rock
    if (py < -1e8) py = top;
    { const fl = stoneBox(2 * A + 2, 0.3, 2 * B + 2); fl.userData.box = null; add(fl, tx, py + 0.02, tz, [0.8, 0.74, 0.62]); }
    curFloors.push({ t: 'q', x: tx, z: tz, hw: A + 1, hd: B + 1, c: 1, s: 0, y: py + 0.17 });
    { const fl = stoneBox(13.5, 0.3, 15); fl.userData.box = null; add(fl, tx - A - 7.7, py + 0.02, tz, [0.8, 0.74, 0.62]); add(stoneBox(13, 1, 14.6), tx - A - 7.7, py - 0.6, tz, PL); curFloors.push({ t: 'q', x: tx - A - 7.7, z: tz, hw: 6.75, hd: 7.5, c: 1, s: 0, y: py + 0.17 }); } // under the bath
    { const d = Math.hypot(gm[0] - out[0], gm[1] - out[1]), side = wide > 1.5; stair(add, H, out[0], out[1], py + 0.17, side ? (gm[0] - out[0]) / d : 0, side ? (gm[1] - out[1]) / d : 1, out[2], PL); }
    const roomAt = (x, z, w, d, door) => { const sides = { s: [-w / 2, 0, 0.7, d, 1], n: [w / 2, 0, 0.7, d, 1], w: [0, -d / 2, w, 0.7, 0], e: [0, d / 2, w, 0.7, 0] };
      for (const k in sides) { const [u, v, ww, dd, ax] = sides[k];
        if (k === door) { const L = ax ? dd : ww, half = (L - 1.4) / 2; for (const sg of [-1, 1]) add(stoneBox(ax ? 0.7 : half, h, ax ? half : 0.7), x + u + (ax ? 0 : sg * (0.7 + half / 2)), py + h / 2, z + v + (ax ? sg * (0.7 + half / 2) : 0), PL); }
        else add(stoneBox(ww, h, dd), x + u, py + h / 2, z + v, PL); }
      const r = stoneBox(w + 0.2, 0.3, d + 0.2); r.userData.box = null; add(r, x, py + h + 0.15, z, C.earth); };
    const rw = 2 * A / 4; // a row of rooms along each long side, opening on the court
    for (let k = 0; k < 4; k++) for (const sd of [-1, 1]) roomAt(tx - A + rw * (k + 0.5), tz + sd * (B - 3), rw, 6, sd < 0 ? 'e' : 'w');
    roomAt(tx + A - 3.5, tz, 7, 2 * B - 12, 's'); // the reception hall (triclinium) across the court's north end
    const cA = A - 8, cB = B - 7;
    for (let k = 0; k <= 4; k++) for (const sd of [-1, 1]) { add(new THREE.CylinderGeometry(0.3, 0.34, 4.2, 12), tx - cA + k * cA / 2, py + 2.1, tz + sd * cB, C.lime); curCols.push({ t: 'c', x: tx - cA + k * cA / 2, z: tz + sd * cB, r: 0.34 }); }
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
    const front = add(stoneBox(15, 1.2, 85), cx - 6, y0 - 0.3, cz, SAND); front.userData.soil = true; // between the track and the theatre
    curFloors.push({ t: 'q', x: cx - 6, z: cz, hw: 7.5, hd: 42.5, c: 1, s: 0, y: y0 + 0.3 }, { t: 'd', x: cx + 0.5, z: cz, r: 13.5, y: y0 + 0.3 });
    stair(add, H, sx - 157.5, cz, y0 + 0.3, -1, 0, 11, WALL); // out through the south gate
    for (const sd of [-1, 1]) add(stoneBox(315, 4, 1.6), sx, y0 + 2, cz + sd * 43.3, WALL); // long walls
    for (const sd of [-1, 1]) add(stoneBox(1.6, 4, 37), sx - 158.3, y0 + 2, cz + sd * 24.5, WALL); // south wall with the gate
    add(stoneBox(1.4, 0.9, 200), sx, y0 + 0.75, cz, LIME); // the spina down the middle
    for (const u of [-100, 100]) add(new THREE.CylinderGeometry(0.9, 1.1, 4.5, 12), sx + u, y0 + 2.6, cz, LIME); // turning posts
    for (let k = 0; k < 12; k++) ring(13 + k * 2.1, 13 + (k + 1) * 2.1, -Math.PI / 2, Math.PI / 2, y0 - 4, 0.75 * (k + 1) + 4, LIME); // the cavea, founded below the lowest ground
    ring(13 + 12 * 2.1, 13 + 12 * 2.1 + 1.4, -Math.PI / 2, Math.PI / 2, y0 - 4, 13 + 2.2, WALL); // back wall of the cavea
    const orch = add(stoneBox(26, 0.4, 26), cx + 0.5, y0 + 0.12, cz, [0.82, 0.78, 0.7]); orch.geometry.userData.box = null;
    // the artificial mound and the building on it
    const mx = cx + 13 + 27 + 2 + 38, top = y0 + 8;
    const mound = add(stoneBox(78, 8.4, 78), mx, y0 + 3.8, cz, C.earth); mound.userData.soil = true; curCols.pop(); // one walks on it
    curFloors.push({ t: 'q', x: mx, z: cz, hw: 39, hd: 39, c: 1, s: 0, y: top }); stair(add, H, mx - 36.8, cz + 39, top, 0, 1, 3, WALL);
    for (const [u, v, w, d] of [[0, -34, 70, 1.4], [0, 34, 70, 1.4], [34, 0, 1.4, 66.6], [-34, -21, 1.4, 25], [-34, 21, 1.4, 25]]) add(stoneBox(w, 6, d), mx + u, top + 3, cz + v, WALL, 0, C.earth);
    for (const [u, v, w, d] of [[0, -27, 54, 12], [0, 27, 54, 12], [27, 0, 12, 42]]) { const r = add(stoneBox(w, 0.35, d), mx + u, top + 6, cz + v, C.earth); r.geometry.userData.box = null; } // roofed wings
    for (let k = -4; k <= 4; k++) for (const [u, v] of [[k * 4.2, -19], [k * 4.2, 19], [-19, k * 4.2], [19, k * 4.2]]) { add(new THREE.CylinderGeometry(0.4, 0.46, 5.4, 10), mx + u, top + 2.7, cz + v, LIME); curCols.push({ t: 'c', x: mx + u, z: cz + v, r: 0.46 }); } // peristyle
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

    // The great tombs of the Kidron stand with the land round the walls (land/outskirts.js), and so do Helena's tomb, Akeldama and Psephinus; here are only their names on the map
    kidron_tombs: (grp) => grp, helena_tomb: (grp) => grp, akeldama: (grp) => grp, psephinus: (grp) => grp,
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
  };
  function buildVillage(site, grp, add, H, cx, cz, n, wallC, greek = false) {
    const ground = H; H = (x, z) => { const y = ground(x, z); return y != null && y < window.__seaAt(x, z) + 0.8 ? null : y; }; // nothing is built in the lake
    const DARK = [0.14, 0.11, 0.08], CLAY = [0.6, 0.45, 0.33], WOOD = [0.36, 0.27, 0.19], ROOF = C.earth; if (greek) wallC = [0.88, 0.85, 0.78]; else if (window.__basalt?.(cx, cz) > 0.5) wallC = [0.36, 0.335, 0.31]; // houses are built of the rock at hand
    const gx = (H(cx + 6, cz) ?? 0) - (H(cx - 6, cz) ?? 0), gz = (H(cx, cz + 6) ?? 0) - (H(cx, cz - 6) ?? 0), up = Math.atan2(gx, gz);
    const comps_ = [], plants = grp.userData.plants = grp.userData.plants || [], dry = (H(cx, cz) ?? 0) < -900; grp.userData.comps = comps_;
    const comps = Math.max(site.hamlet ? 1 : 3, Math.round(n / 3)), Rv = 11 * Math.sqrt(comps) + 14, placed = [], parts = [], low = ((y) => y != null && y < window.__seaAt(cx, cz) + 45)(ground(cx, cz)); // the kit's four ways of building: basalt, sun-dried brick in the plains and the Jordan valley, field stone in the hills, tiled houses of the Greek towns
    const fam = greek ? 'city' : window.__basalt?.(cx, cz) > 0.5 ? 'bas' : dry || low ? 'mud' : 'lime', mono = fam === 'bas' ? [0.22, 0.21, 0.2] : null, piece = (k, x, z, y, r = 0, a = 1, b = a, h = 1) => parts.push({ k: 'm_' + k, x, y, z, r, a, b, h, tilt: 0, c: mono });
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
      // rooms: a broad room across the back, a side wing, sometimes a second wing or an upper room (aliyah). Parts of the town kit (town-kit.js), all facing the yard
      const at = yard + 0.25, bw = 10 + rnd(i, 14) * 2, two = rnd(i, 15) < 0.65, k = rnd(i, 47) < 0.5 ? 0 : 1, v = 0.92 + 0.14 * rnd(i, 42), tint = [v, v * (0.985 + 0.02 * rnd(i, 43)), v * (0.95 + 0.05 * rnd(i, 44))];
      const put = (nm, u, v, turn, a = 1, b = 1, y = at) => { const [x, z] = W(u, v); parts.push({ k: fam + '_' + nm, x, y, z, r: rot + turn * Math.PI / 2, a, b, tilt: 0, c: tint }); };
      const solid = (u, v, w, d) => { const [x, z] = W(u, v); curCols.push({ t: 'b', x, z, hw: w / 2, hd: d / 2, c: cs, s: sn }); };
      put('b' + k, 0, 4.1, 0, bw / 10, 1.05); solid(0, 6.4, bw, 4.6); comps_[comps_.length - 1].door = (k ? 1.8 : -1) * bw / 10;
      const wing = 'w' + (rnd(i, 48) < 0.5 ? 0 : 1); put(wing, -5.1, 0.6, 3, 7.2 / 5.4, 1.29); solid(-7.3, 0.6, 4.4, 7.2);
      if (two) { put('w' + (rnd(i, 49) < 0.5 ? 0 : 1), 5.1, 0.6, 1, 7.2 / 5.4, 1.29); solid(7.3, 0.6, 4.4, 7.2); }
      if (rnd(i, 16) < 0.3) put('u0', -2, 4.9, 0, 1, 1, at + window.__townKit.info(fam + '_b' + k).top);
      if (at - lo > 3) for (const [u, v, w, d] of [[0, 6.4, bw - 0.3, 4.3], [-7.3, 0.6, 4.1, 6.9]]) box(u, v, w, at - lo - 2.8, d, lo - 0.4, wallC); // on a steep slope the houses stand on a footing
      // outside stair up the side wing to the roof: it starts beside the door of the wing and ends in the corner of the broad room
      if (!greek) { const w = window.__townKit.info(fam + '_' + wing), v0 = 0.6 + w.door * 7.2 / 5.4 + 0.92, n = 12, run = (4.05 - v0) / n, foot = at - g0; for (let s = 0; s < n; s++) { const m = box(-4.62, v0 + run * (s + 0.5), 0.92, foot + (w.top + 0.2) * (s + 1) / n, run + 0.01, g0, fam === 'lime' ? C.ashlar : wallC), t = m.geometry.attributes.uv; for (let q = 0; q < t.count; q++) t.setX(q, t.getX(q) - s * run / 8); } } // one wall of stones, not twelve
      // yard wall with a gate on the downhill side
      put('y0', -5.6, -3.65, 0, 3.6 / 5.4, 1.2); solid(-5.6, -3.4, 3.6, 0.55); put('y0', 4.9, -3.65, 0, 5 / 5.4, 1.2); solid(4.9, -3.4, 5, 0.55);
      if (!two) { put('y0', 7.05, 0.6, 1, 7 / 5.4, 1.2); solid(7.3, 0.6, 0.55, 7); const w = 7.7 - bw / 2; put('y0', bw / 2 + w / 2, 4.1, 0, w / 5.4, 1.2); solid(bw / 2 + w / 2, 4.4, w, 0.55); }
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
    const done = () => { window.__townKit.place(site.id, parts); return grp; };
    if (greek) return done();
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
      piece('k2', x, z, y, da, 0.52, 0.52, 0.38); curCols.push({ t: 'c', x, z, r: 2.1 }); }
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
      let x, z, y = null; for (let k = 0; k < 8 && y == null; k++) { [x, z] = P(up + 0.8 + (k % 2 ? -1 : 1) * k * 0.12, Rv + 8 + k * 2); y = flat(x, z, 5); }
      if (y != null) { kit.mikveh = [x, z]; const r = up, c = Math.cos(r), s = Math.sin(r), at = (u, v) => [x + u * c + v * s, z - u * s + v * c]; piece('m0', x, z, y + 0.1, r);
        for (const [a0, a1, b0, b1] of [[0.3, 5, -5, 5.4], [-5, 0.4, 5, 5.45], [-5, -4.55, -5, 5], [-4.55, -2.95, -5, -4.55], [-1.25, 0.4, -5, -4.55], [-4.3, -0.2, -2.4, 4]]) { const [qx, qz] = at((a0 + a1) / 2, (b0 + b1) / 2); curCols.push({ t: 'b', x: qx, z: qz, hw: (a1 - a0) / 2, hd: (b1 - b0) / 2, c, s }); }
        const w = stoneBox(3.3, 0.02, 5.1), [wx, wz] = at(-2.25, 1.05); w.userData.box = null; add(w, wx, y + 0.53, wz, C.water, r); } }
    if (who === 'idumean') { // a dovecote tower with rows of nesting holes, as in the Shephelah
      let x, z, y = null; for (let k = 0; k < 10 && y == null; k++) { [x, z] = P(up - 0.6 - k * 0.4, Rv + 10 + (k % 3) * 8); y = flat(x, z, 2.5); } if (y != null) { kit.dove = [x, z]; add(new THREE.CylinderGeometry(2.2, 2.4, 6, 18), x, y + 2.9, z, wallC);
        for (let r = 0; r < 4; r++) for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + r * 0.3; add(stoneBox(0.16, 0.18, 0.08), x + Math.sin(a) * 2.21, y + 3.4 + r * 0.6, z + Math.cos(a) * 2.21, DARK, a); } } }
    if (n >= 40 && (who === 'judean' || who === 'samaritan')) { // assembly hall (synagogue): benches round the walls, columns inside.
      // Small villages follow Kiryat Sefer (9.6 x 9.6 m, four columns); big ones Gamla's plan (about 15 x 14 m, two rows of five).
      const big = n >= 100, A = big ? 7.5 : 4.8, B = big ? 7 : 4.8, wh = big ? 4.2 : 3.6;
      let x, z, y = null; for (let k = 0; k < 10 && y == null; k++) { [x, z] = P(up + 2.4 + k * 0.45, Rv + 12 + (k % 3) * 6); y = flat(x, z, A, true); }
      if (y != null) { kit.syn = [x, z]; const rt = up + 2.4, cs = Math.cos(rt), sn = Math.sin(rt), Wd = (u, v) => [x + u * cs + v * sn, z - u * sn + v * cs];
        const [fx, fz] = Wd(A, 0); add(stoneBox(2 * A + 1.5, 3.4, 2 * B + 1.5), x, y - 1.65, z, mono ? wallC : ROCK, rt).geometry.userData.box = null; // levelled podium; the hall itself is the kit's, its front to the village
        piece('q0', fx, fz, y + 0.05, rt - Math.PI / 2, 2 * B / 14.8, 2 * A / 13.4, wh / 4.6); curCols.push({ t: 'b', x, z, hw: A, hd: B, c: cs, s: sn }); kit.doors = [{ x: fx + 0.1 * cs, y: y + 0.05, z: fz - 0.1 * sn, nx: cs, nz: -sn }]; } }
    grp.userData.work = { thresh: ty != null ? [tx, tz] : null, press: oy != null ? [ox2, oz2] : null };
    return done();
  }
  const run = (it) => { let r; while (!(r = it.next()).done); return r.value; }, mergeGroup = (...a) => run(mergeSteps(...a));
  function* mergeSteps(grp, mat, water = false, soil = false, cloth = false, paint = false, lib = 0) { // one draw call per site, colours baked per vertex
    const P = [], N = [], U = [], K = [], R = [], us = soil ? 4 : lib === 1 ? 4.5 : lib === 2 ? 5 : 8; // lib: pieces that ask for a material of the library by number
    grp.updateMatrixWorld(true);
    let sum = 0; for (const m of grp.children) { if ((m.userData.c === C.water) !== water || !!m.userData.soil !== soil || !!m.userData.cloth !== cloth || !!m.userData.paint !== paint || (m.userData.mat || 0) !== lib) continue;
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g.applyMatrix4(m.matrixWorld);
      const p = g.attributes.position.array, nn = g.attributes.normal.array, c = m.userData.c, gc = g.attributes.color, gt = g.attributes.aTop, rf = m.userData.roof, bare = m.userData.bare || Math.max(...c) < 0.5 ? -127 : 0; // bare: dark stone and wood never take plaster
      P.push(...p); N.push(...nn); if (gc) { for (let i = 0; i < gc.count; i++) { const q = [gc.getX(i), gc.getY(i), gc.getZ(i)]; K.push(...q); R.push(gt.getX(i) ? 127 : Math.max(...q) < 0.5 ? -127 : 0, 0, 0, 0); } }
      if (m.geometry.userData.box) U.push(...g.attributes.uv.array);
      else for (let i = 0; i < p.length; i += 3) { // world-space UVs so stone keeps its real size on curved walls
        const ax = Math.abs(nn[i]), ay = Math.abs(nn[i + 1]), az = Math.abs(nn[i + 2]);
        if (ay > 0.7) U.push(p[i] / us, p[i + 2] / us); else if (ax > az) U.push(p[i + 2] / us, p[i + 1] / us); else U.push(p[i] / us, p[i + 1] / us);
      }
      if (!gc) for (let i = 0; i < p.length; i += 3) { const top = rf && nn[i + 1] > 0.7; K.push(...(top ? rf : c)); R.push(top ? 127 : bare, 0, 0, 0); }
      if ((sum += p.length) > 9000) { sum = 0; yield; } g.dispose(); m.geometry.dispose();
    } yield;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); yield; g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    yield; g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); yield; g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); if (!water && !soil && !cloth && !paint) g.setAttribute('aRoof', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int8Array(R), 4), 1, 0, true));
    const mesh = new THREE.Mesh(g, mat); mesh.castShadow = mesh.receiveShadow = true; return mesh;
  }
  // trodden earth of yards and floors: the soil of the hills without the wild grass that grows on it there
  let earthMat = null; const earthFloor = () => { const s = matLib.get(8); earthMat ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 }); if (earthMat.map !== s.map || earthMat.normalMap !== s.normalMap) { earthMat.map = s.map; earthMat.normalMap = s.normalMap; earthMat.normalScale.copy(s.normalScale); earthMat.needsUpdate = true; } return earthMat; };
  const low = (x, z, y) => { const h = window.height(x, z); return h == null || y < h + 3; }; // roofs are nobody's ground
  const builtSites = new Map(); window.__builtSites = builtSites;
  // behind the curtain of an arrival one place after the other is built without waiting; in play one in sixteen frames
  (window.__areaBusy ||= []).push((px, pz, peek) => { if (!regions) return; if (!landSites.length) return 'places'; if (!peek) updateSites(px, pz); for (const site of landSites) { if (window.__siteActive && !window.__siteActive(site)) continue; const [x, z] = toGameLL(site.lat, site.lon), d = Math.hypot(x - px, z - pz);
    if (d < 3500 && !site.lost && (site.in_city || regions.heightAt(x, z) != null) && !builtSites.has(site.id) && !builtSites.has('x' + site.id)) return (site.file ? 'file of ' : 'building ') + site.id; } });
  // a site whose state has changed (window.__siteState[id]) is taken down, its ground is shaped again, and updateSites builds it anew
  window.__siteRebuild = (id) => { if (work && work.id === id) work = null; const m = builtSites.get(id); if (m && m.geometry) { scene.remove(m); m.geometry.dispose(); m.children.forEach((c) => c.userData.shared || c.geometry.dispose()); } builtSites.delete(id); builtSites.delete('x' + id); siteCols.delete(id); window.__ground.remove('site ' + id); if ((window.__landPatches || []).some((q) => q.id === id)) regions.repatch(); };
  // One place at a time is raised: behind the curtain in one go, in play about 4 ms of work in a frame.
  let work = null;
  function step() { if (!work) return; const t0 = performance.now(), w = work, end = t0 + (window.__arriving ? 200 : 4); let r; try { do r = w.it.next(); while (!r.done && performance.now() < end); } catch (e) { console.warn('site', w.id, e); builtSites.set('x' + w.id, true); r = { done: true }; }
    const ms = performance.now() - t0; w.ms = (w.ms || 0) + ms; w.most = Math.max(w.most || 0, ms); if (r.done) { work = null; window.__did?.('built ' + w.id + ' (longest step ' + Math.round(w.most) + ' of)', w.ms); } }
  function* raise(site, cx, cz) {
        const g = buildSite(site); if (g && g.userData.job) yield* g.userData.job;
        if (g && g.children.length) {
          const cols = g.userData.cols, floors = g.userData.floors; let R = 40;
          for (const k of cols) R = Math.max(R, Math.hypot(k.x - cx, k.z - cz) + (k.r1 || k.r || Math.max(k.hw || 0, k.hd || 0)) + 5); R += 10;
          for (const f of floors) R = Math.max(R, f.t === 'r' ? Math.hypot(f.x1 - cx, f.z1 - cz) + 5 : f.t === 'k' ? Math.hypot(f.x - cx, f.z - cz) + f.r1 + 5 : f.t === 'q' ? Math.hypot(f.x - cx, f.z - cz) + Math.max(f.hw, f.hd) + 5 : Math.hypot(f.x - cx, f.z - cz) + f.r + 5);
          const colliders = { x: cx, z: cz, R, cols, floors };
          const m = yield* mergeSteps(g, matLib.get(g.userData.stone ?? (site.houses && site.type !== 'fortress' && site.id !== 'herodium' ? (site.people === 'greek' ? 2 : 100) : 2)));
          for (const k of new Set(g.children.map((c) => c.userData.mat).filter(Boolean))) m.add(yield* mergeSteps(g, matLib.get(k), false, false, false, false, k));
          if (g.children.some((c) => c.userData.soil)) { const sm = yield* mergeSteps(g, earthFloor(), false, true); m.add(sm); }
          if (g.children.some((c) => c.userData.cloth)) { if (!window.__leather) { window.__leather = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, map: makeClothMap(), side: THREE.DoubleSide }); window.__leather.map.repeat.set(1, 1); } const cm = yield* mergeSteps(g, window.__leather, false, false, true); m.add(cm); }
          if (g.children.some((c) => c.userData.paint)) m.add(yield* mergeSteps(g, window.__plain ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, side: THREE.DoubleSide }), false, false, false, true)); // paint, wood, pots: colour without the stone's grain
          if (g.children.some((c) => c.userData.c === C.water)) { const w = yield* mergeSteps(g, matLib.get(7), true); w.castShadow = false; w.geometry.translate(0, 0.25, 0); m.add(w); }
          if (g.userData.plants && window.__trees) { const T = window.__trees, by = new Map(), mm = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
            for (const p of g.userData.plants) { const k = p[0] * 3 + p[1] + (p[7] ? 100 : 0); if (!by.has(k)) by.set(k, []); by.get(k).push(p); }
            for (const [k, list] of by) { const M = new Float32Array(list.length * 16), kind = Math.floor(k % 100 / 3), v = k % 100 % 3; let ball = null;
              list.forEach((p, i) => { q.setFromAxisAngle(up, p[6]); const foot = window.__root(p[2], p[4]); mm.compose(new THREE.Vector3(p[2], (foot !== null && Math.abs(foot - p[3]) < 1.2 ? foot : p[3]) - 0.05, p[4]), q, new THREE.Vector3(p[5], p[5], p[5])).toArray(M, i * 16); });
              const lods = [T.vegGeo, T.vegLow, T.vegFar].map((S, l) => { const geo = S[kind] && S[kind][v]; if (!geo) return null; const im = T.white(new THREE.InstancedMesh(geo, T.vegMats, list.length)); im.instanceMatrix.array.set(M); if (!ball) { im.computeBoundingSphere(); ball = im.boundingSphere; } im.boundingSphere = ball; im.count = 0; im.userData.shared = true; im.castShadow = l < 2; im.receiveShadow = true; m.add(im); return im; });
              (m.userData.trees ||= []).push({ M, lods, least: k >= 100 ? 1 : 0 }); }
            sortTrees(m, cx, cz, true); }
          // measured from the middle of the site: tens of kilometres from the city the screen card rounds to 4 mm, and walls would tremble as one looks round
          { const at = new THREE.Vector3(Math.round(cx), 0, Math.round(cz)); for (const o of [m, ...m.children]) { if (o.isInstancedMesh) o.position.sub(at); else o.geometry.translate(-at.x, 0, -at.z); yield; } m.position.copy(at);
            const skin = window.__ground.skin('site ' + site.id, { x: at.x, z: at.z, keep: low }); for (const o of [m, ...m.children]) if (!o.isInstancedMesh && o.material !== matLib.get(7)) { skin.add(window.__ground.up(o.geometry.attributes.position.array, null, 3, 1e9, 0, o.material.side === THREE.DoubleSide)); yield; } } // what is drawn here is what one stands on
          // phone memory (after Vesper): once a site's merged meshes are on the GPU, drop their CPU copies
          for (const o of [m, ...m.children]) if (o.geometry && !o.userData.shared && !o.isInstancedMesh) { yield; const geo = o.geometry; geo.computeBoundingSphere(); geo.computeBoundingBox(); for (const k in geo.attributes) (geo.attributes[k].data || geo.attributes[k]).onUpload(dropArray); if (geo.index) geo.index.onUpload(dropArray); }
          siteCols.set(site.id, colliders); if (window.__way) __way.things('plants ' + site.id, (g.userData.plants || []).filter((q) => (window.__trunk || [])[q[0]] && q[5] > 0.3).map((q) => ({ shape: __way.disc(__trunk[q[0]]), x: q[2], y: q[3], z: q[4], m: [q[5], 0, 0, q[5]] }))); scene.add(m); builtSites.set(site.id, m); window.__builtSites = builtSites; if (g.userData.work) (window.__villageWork ||= {})[site.id] = g.userData.work; if (g.userData.kit) (window.__villageKit ||= {})[site.id] = g.userData.kit;
        } else builtSites.set('x' + site.id, true);
  }
  // The trees of a site, like those of the land: every leaf near the player, light ones further off, the lightest far away
  function sortTrees(m, x, z, now) {
    const t = m.userData; if (!t.trees || !now && Math.hypot(x - t.tx, z - t.tz) < 15) return; t.tx = x; t.tz = z;
    for (const { M, lods, least } of t.trees) { const n = [0, 0, 0]; let near = null; if (M.length < 480) { near = 1e9; for (let i = 0; i < M.length; i += 16) near = Math.min(near, Math.hypot(M[i + 12] - x, M[i + 14] - z)); } // fewer than thirty: all as the nearest one, in one drawing
      for (let i = 0; i < M.length; i += 16) { const d = near ?? Math.hypot(M[i + 12] - x, M[i + 14] - z); let l = Math.max(least, d < 120 ? 0 : d < 320 ? 1 : 2); while (l && !lods[l]) l--; lods[l].instanceMatrix.array.set(M.subarray(i, i + 16), n[l]++ * 16); }
      lods.forEach((im, l) => { if (im) { publishInstances(im, n[l]); } }); }
  }
  function updateSites(px, pz) {
    if (!regions) return; for (const m of builtSites.values()) if (m.userData) sortTrees(m, px, pz);
    if (work && Math.hypot(work.x - px, work.z - pz) > 5000) work = null; if (work) return step();
    for (const site of landSites) if (site.file && !site.asked) { const [x, z] = toGameLL(site.lat, site.lon); if (Math.hypot(x - px, z - pz) > 9000) continue; site.asked = true; // sites with a file of their own: fetched on the way there
      const e = document.createElement('script'); e.src = site.file; e.onload = () => { site.file = null; site.lost = false; if ((window.__landPatches || []).some((q) => q.id === site.id)) regions.repatch(); }; e.onerror = () => { e.remove(); site.lost = true; setTimeout(() => { site.asked = false; }, 20000); }; // no line: try again a little later
      document.head.append(e); }
    // the nearest unbuilt site goes first, so the place the player stands in appears before far ones
    let next = null, nd = 3500;
    for (const site of landSites) { if (site.file || builtSites.has(site.id) || builtSites.has('x' + site.id)) continue; const [x, z] = toGameLL(site.lat, site.lon), d = Math.hypot(x - px, z - pz); if (d < nd && (!window.__siteActive || window.__siteActive(site)) && (site.in_city || regions.heightAt(x, z) != null)) { nd = d; next = site; } }
    let built = false;
    for (const site of landSites) {
      const [cx, cz] = toGameLL(site.lat, site.lon), d = Math.hypot(cx - px, cz - pz), have = builtSites.get(site.id);
      const live = !window.__siteActive || window.__siteActive(site);
      if (have && !live) { scene.remove(have); have.geometry.dispose(); have.children.forEach((c) => c.userData.shared || c.geometry.dispose()); builtSites.delete(site.id); siteCols.delete(site.id); window.__ground.remove('site ' + site.id); window.__way && __way.things('plants ' + site.id); continue; }
      if (!built && site === next && live && d < 3500 && !have && !builtSites.has('x' + site.id) && (site.in_city || regions.heightAt(cx, cz) != null)) {
        built = true; work = { id: site.id, x: cx, z: cz, it: raise(site, cx, cz) }; step();
      } else if (d > 6000 && have) {
        scene.remove(have); have.geometry.dispose(); have.children.forEach((c) => c.userData.shared || c.geometry.dispose()); builtSites.delete(site.id); siteCols.delete(site.id); window.__ground.remove('site ' + site.id); window.__way && __way.things('plants ' + site.id);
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
  const soil = () => (window.__wild && window.__wild.farMat) || matLib.get(8), HEAVY = new Set([1, 2, 3, 4, 8, 108, 9, 18, 24, 26, 28]), SQ = 260, dirtySq = new Set();
  let frameNo = 0, cityDirty = false, lastBuild = -1e9;
  const cityGround = new Map(), NOT = new Set([7, 12, 16, 18, 24, 25, 28, 108]); // cell -> its skin; never leaves, water, windows, nor the coarse open land that the finer land covers
  function groundCells(x, z) { for (const [key, m] of cityMeshes) if (key.startsWith('108@') && m.material !== soil()) m.material = soil(); // the land's soil may be ready after the city
    for (const [cell, e] of cellCache) { const d = Math.max(cell.x - x, x - cell.X, cell.z - z, z - cell.Z, 0); let s = cityGround.get(cell);
      if (s && (d > 100 || s.e !== e)) { window.__ground.remove(s.id); cityGround.delete(cell); s = null; } if (s || d > 60) continue;
      s = window.__ground.skin('city ' + cell.x + ' ' + cell.z + ' ' + (cell.page || '') + cityGround.size, { keep: (a, b, y) => y < height(a, b) + 3 }); s.e = e; cityGround.set(cell, s); for (const [texId, b] of e.buckets) if (!NOT.has(texId)) s.add(b.pos); }
    for (const [cell, s] of cityGround) if (!cellCache.has(cell)) { window.__ground.remove(s.id); cityGround.delete(cell); } }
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
      if (texId === 108) { const w = new Uint8Array(verts * 4); for (let i = 0; i < w.length; i += 4) { w[i] = w[i + 3] = 255; w[i + 1] = 235; } geo.setAttribute('aW', new THREE.BufferAttribute(w, 4, true)); } // far from a road, open to the sky, not desert, above water
      geo.computeBoundingSphere();
      for (const k in geo.attributes) (geo.attributes[k].data || geo.attributes[k]).onUpload(dropArray); // the cells keep their own copy
      if (mesh) { mesh.geometry.dispose(); mesh.geometry = geo; }
      else {
        mesh = new THREE.Mesh(geo, texId === 108 ? soil() : matLib.get(texId));
        mesh.castShadow = texId !== 7 && texId !== 8 && texId !== 108 && texId !== 19 && texId !== 0 && texId !== 5;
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
    if (farCity) farCity.visible = Math.hypot(camera.position.x, camera.position.z) < 12000; // beyond what the camera can see
    const F = lightVolume.far; if (!F || !packedWorld) return;
    if (!farCity) {
      const g = new THREE.BufferGeometry(), nor = new Int8Array(F.V * 4), P = F.pos, a = new THREE.Vector3(), b = new THREE.Vector3(), S = [0.04, 0.01, 0.05];
      for (let i = 0; i < F.V * 4; i += 12) { a.set((P[i + 4] - P[i]) * S[0], (P[i + 5] - P[i + 1]) * S[1], (P[i + 6] - P[i + 2]) * S[2]); b.set((P[i + 8] - P[i]) * S[0], (P[i + 9] - P[i + 1]) * S[1], (P[i + 10] - P[i + 2]) * S[2]);
        a.cross(b).normalize(); for (let k = 0; k < 12; k += 4) { nor[i + k] = a.x * 127; nor[i + k + 1] = a.y * 127; nor[i + k + 2] = a.z * 127; } }
      const at = (arr, n) => new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(arr, 4), 3, 0, n);
      g.setAttribute('position', at(P, false)); g.setAttribute('normal', at(nor, true)); g.setAttribute('color', at(F.col, true));
      g.setIndex(new THREE.BufferAttribute(new Uint32Array(F.V), 1).setUsage(THREE.DynamicDrawUsage));
      const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 });
      m.onBeforeCompile = (sh) => { sh.uniforms.uRing = window.__wild ? window.__wild.uniforms.uRing : { value: new THREE.Vector4(1e9, 1e9, 1e9, 1e9) }; sh.fragmentShader = 'varying vec2 vXZ; ' + window.__outskirts.GLSL + '\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n if (openLand(vXZ) && vXZ.x > uRing.x && vXZ.y > uRing.y && vXZ.x < uRing.z && vXZ.y < uRing.w) discard;'); /* the finer land is drawn there */ sh.vertexShader = 'varying vec2 vXZ;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vXZ = (modelMatrix * vec4(position, 1.0)).xz;').replace('#include <color_vertex>', '#include <color_vertex>\n vColor.rgb *= vColor.rgb;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normal * vec3(0.04, 0.01, 0.05);'); }; // undoes the scale of the mesh
      m.customProgramCacheKey = () => 'far';
      farCity = new THREE.Mesh(g, m); farCity.scale.set(...S); farCity.updateMatrix(); farCity.matrixAutoUpdate = false; farCity.frustumCulled = false; farCity.castShadow = false; farCity.receiveShadow = false; farCity.name = 'far city'; window.__farCity = farCity; scene.add(farCity);
    }
    const near = new Set(); for (const c of cellCache.keys()) if (c.page) near.add(c.page);
    const key = [...near].sort().join(); if (key === farKey && farGone === !!(window.__avenue && window.__avenue.on)) return; farKey = key; farGone = !!(window.__avenue && window.__avenue.on);
    const street = farGone && window.__avenue.farGone(F, [0.04, 0.01, 0.05]);
    if (!mountGone) { mountGone = new Uint8Array(F.V / 3); const P = F.pos; for (let t = 0; t < mountGone.length; t++) { const o = t * 12; if (porticoes().gone((P[o] + P[o + 4] + P[o + 8]) / 75, (P[o + 1] + P[o + 5] + P[o + 9]) / 300, (P[o + 2] + P[o + 6] + P[o + 10]) / 60) || houses.gone((P[o] + P[o + 4] + P[o + 8]) / 75, (P[o + 1] + P[o + 5] + P[o + 9]) / 300, (P[o + 2] + P[o + 6] + P[o + 10]) / 60) || window.__outskirts && __outskirts.gone(-1, (P[o] + P[o + 4] + P[o + 8]) / 75, (P[o + 1] + P[o + 5] + P[o + 9]) / 300, (P[o + 2] + P[o + 6] + P[o + 10]) / 60)) mountGone[t] = 1; } }
    const ix = farCity.geometry.index; let v = 0, k = 0; F.ids.forEach((id, i) => { const e = v + F.n[i] * 3; if (!near.has(id)) while (v < e) { if (mountGone[v / 3 | 0] || street && street[v / 3 | 0]) { v++; continue; } ix.array[k++] = v++; } v = e; });
    farCity.geometry.setDrawRange(0, k); ix.clearUpdateRanges(); ix.addUpdateRange(0, k); ix.needsUpdate = true;
  }
  porticoes().build(scene, portable, portable ? 2 : 4);

  // Build Shared MakeHuman 17-Bone SkinnedMesh Resources
  const eyeTex = new THREE.TextureLoader().load('people/eye.jpg?v=90', undefined, undefined, () => { console.warn('picture not loaded', 'people/eye.jpg'); window.__faults?.note('picture not loaded: people/eye.jpg'); });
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
  // Where everything stands is worked out before each picture. Three.js does it for hidden things too, and here most are hidden: the
  // people nobody plays now, with 23 bones each. They wait until they are shown; a move of what holds them is remembered for that moment.
  const plainWorld = THREE.Object3D.prototype.updateMatrixWorld;
  function placeAll(o, force) {
    if (o.matrixAutoUpdate) o.updateMatrix();
    if (o.matrixWorldNeedsUpdate || force) { if (o.matrixWorldAutoUpdate) { if (o.parent) o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); else o.matrixWorld.copy(o.matrix); } o.matrixWorldNeedsUpdate = false; force = true; }
    const C = o.children; for (let i = 0; i < C.length; i++) { const c = C[i]; if (!c.visible) { if (force) c.matrixWorldNeedsUpdate = true; } else if (c.updateMatrixWorld === plainWorld) placeAll(c, force); else c.updateMatrixWorld(force); } }
  scene.updateMatrixWorld = function (force) { placeAll(this, !!force); };
  humanRoot.updateMatrixWorld = function (force) { if (!this.fresh) placeAll(this, !!force); };
  const heroRig = new ThreeHuman(shared, false, true, false, true);
  { const own = new Map([heroRig.beltMat, heroRig.eyes.material].map((m) => [m, window.__people.melting(m)])); heroRig.root.traverse((o) => { if (own.has(o.material)) o.material = own.get(o.material); }); heroRig.beltMat = own.get(heroRig.beltMat); }
  heroRig.root.traverse((o) => { for (const m of [].concat(o.material || [])) m.userData.gone = window.__heroGone ||= { value: 0 }; }); // so that the player can melt in where the eagle lands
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
  // A person keeps the same figure for as long as they are in sight. Handing the figures out anew in every frame, by order, made
  // people swap bodies, poses and clothes whenever the view turned. Someone new takes the figure that has been idle longest.
  function rigFor(n, pool, fits) {
    let r = n._rig; if (r && r.who === n && r.used !== frameNo && pool.includes(r) && r.used >= frameNo - 2) { r.used = frameNo; return r; }
    r = null; for (const q of pool) if (q.used !== frameNo && !(q.used === frameNo - 1 && q.who !== n && q.who._vis === frameNo) && (!r || (fits ? fits(q) - fits(r) : 0) > 0 || (!fits || fits(q) === fits(r)) && (q.used || 0) < (r.used || 0))) r = q;
    if (r) { r.who = n; n._rig = r; r.used = frameNo; } return r;
  }
  const npcPoolSoldier = window.__peopleRigs.soldier = [];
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

  const shBase = new THREE.Vector3(1e9, 0, 0), _sx = new THREE.Vector3(), _sy = new THREE.Vector3(), _sz = new THREE.Vector3(), _sv = new THREE.Vector3(); let lastPost = null, roomMix = 0;
  function renderFrame(cam, parts, actorsBuf, t, frameState) { if (window.__making) return; // behind the curtain the shaders are made first, no frame is drawn between them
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
    if (regions) { regions.update(player.x, player.z); if ((shadowFrame & 15) === 0 || work) updateSites(player.x, player.z); }
    skyDome.material.uniforms.uHorizon.value.setRGB(hr, hg, hb);
    const dsum = light.direct[0] + light.direct[1] + light.direct[2];
    const asum = light.ambient[0] + light.ambient[1] + light.ambient[2];
    const dayness = Math.max(0, Math.min(1, (dsum - 0.5) / 1.2)); // 0 at night, 1 at noon
    { const wl = matLib.get(16); if (wl) { const night = 1 - dayness; wl.emissiveIntensity = 0.9 * night * night; if (window.__dayW) window.__dayW.value = 1 - night * night; } } // lit windows only after dusk; by day a dark opening
    skyDome.material.uniforms.uZenith.value.setRGB(0.08 + 0.16 * dayness - 0.08 * high, 0.14 + 0.30 * dayness - 0.05 * high, 0.26 + 0.44 * dayness + 0.05 * high);

    { // the shadow map moves in whole texels, or the edges of shadows crawl while the player walks
      const c = sunLight.shadow.camera, step = (c.right - c.left) / sunLight.shadow.mapSize.x, o = shBase; if (Math.hypot(player.x - o.x, player.z - o.z) > 60) o.set(Math.round(player.x), Math.round(player.y), Math.round(player.z));
      _sz.set(sx, sy, sz).normalize(); _sx.set(0, 1, 0).cross(_sz).normalize(); _sy.copy(_sz).cross(_sx); _sv.set(player.x, player.y, player.z).sub(o);
      const a = _sv.dot(_sx), b = _sv.dot(_sy); _sv.add(o).addScaledVector(_sx, Math.round(a / step) * step - a).addScaledVector(_sy, Math.round(b / step) * step - b);
      sunLight.target.position.copy(_sv); sunLight.position.set(_sv.x + sx * 90, _sv.y + sy * 90, _sv.z + sz * 90); }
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
    if (!parts.old) for (let i = 0; i < parts.length; i++) {
      const cell = parts[i];
      if (!cell || !cell.v) continue;
      const n = cell.count != null ? cell.count : (cell.used || cell.v.length);
      let e = cellCache.get(cell);
      if (!e || e.n !== n) { e = { n, buckets: parseCellBuckets(cell, packedWorld), last: 0, sq: Math.floor((cell.x + cell.X) / 2 / SQ) + '_' + Math.floor((cell.z + cell.Z) / 2 / SQ) }; cellCache.set(cell, e); cityDirty = true; dirtySq.add(e.sq); }
      e.last = frameNo;
    }
    if (frameNo % 120 === 0 && !window.__room?.on) for (const [cell, e] of cellCache) if (frameNo - e.last > 1800) { cellCache.delete(cell); cityDirty = true; dirtySq.add(e.sq); }
    // merge at once on first load, otherwise at most twice a second
    if (cityDirty && (cityMeshes.size === 0 || frameNo - lastBuild > 30)) rebuildCity();
    if (frameNo % 20 === 0) { updateFarCity(); groundCells(player.x, player.z); }
    porticoes().tick(camera);

    // 5. Render Hero (On Foot OR Seated in Horse Saddle!) + All Visible NPCs as 23-bone MakeHuman SkinnedMeshes!
    const skins = [0xc98c62, 0xc9966e, 0xad7652, 0xd8a278, 0xa86b47, 0xbf8058];
    const me = window.__flight?.body || player; // see people/draw.js
    if (showHero) {
      const isGuard = persona === 'fighter';
      if (window.__gear) window.__gear.dress(heroRig, onMount(me.x, me.z)); else heroRig.configure(
        skins[0],
        isGuard ? 0x415565 : 0xb89365,
        0x2e1e17,
        isGuard ? 0x963c29 : 0xf4e8c4,
        true,
        onMount(me.x, me.z)
      );
      if (me.riding && window.__THREE_RIDER__) {
        const rd = window.__THREE_RIDER__;
        heroRig.animate(rd.x, rd.y, rd.z, rd.heading, 0, 0, 1.0, t, 0, { rider: true, bank: rd.bank, cycle: rd.cycle, power: rd.power, idle: rd.idle, lean: rd.lean, tip: rd.tip });
      } else if (!me.riding) {
        heroRig.animate(me.x, me.y, me.z, me.heading, me.phase, me.gait, 1.0, t, 0, me);
      } else {
        heroRig.root.visible = false;
      }
      heroRig.bones[4].visible = !(window.__heroGone?.value > 0.5); // hair and beard come with the second half
    } else {
      heroRig.root.visible = false;
    }

    window.__people.frustum(camera);
    const far = window.__throng && window.__throng.ready ? window.__throng : null, rigR2 = far ? far.rigR2 * (window.__lowFx ? 0.5 : 0.4 + (window.__detail ?? 0.6)) : 1e9;
    for (let i = 0; i < visibleCrowd.length; i++) {
      const n = visibleCrowd[i];
      if (window.__avenue && window.__avenue.take(n, camera.position, t)) continue; // drawn by avenue.js
      const p2 = (n.x - player.x) ** 2 + (n.z - player.z) ** 2, distant = far && p2 > rigR2 * (n._full ? 1.25 : 1) * (n.house?.sit != null ? 3 : 1); n._full = !distant;
      if (distant && n.kind !== 'soldier' && !n.talk && !n.combat && !n.hasBeast && !n.courier) { far.list.push(n); continue; } // throng.js draws the distant people
      if ((n.x - camera.position.x) ** 2 + (n.z - camera.position.z) ** 2 < 1 && Math.abs(camera.position.y - (n.visualY ?? n.y) - 1) < 1.6) continue; // never look through the inside of a passer-by
      const app = n.appearance ?? n.id;
      if (n.kind === 'soldier') {
        const r = rigFor(n, npcPoolSoldier); if (!r) continue;
        r.configure(skins[(app + 3) % 6], npcDress(n).tunic, app % 3 === 1 ? 0x211914 : 0x35231c, 0, app % 4 === 0, false, null, app);
        r.animate(n.x, n.visualY ?? n.y, n.z, n.angle, n.phase, n.gait, n.s || 1.0, t, app, n);
        continue;
      }
      const isPriest = n.color === ivory, G = n.group || '';
      const isFemale = !isPriest && (!G || G === 'villager') && app % 3 === 1; // children (G 'kid') wear the boys' figure without a beard
      let rig = null;
      if (isPriest) rig = rigFor(n, npcPoolPriest);
      else if (isFemale) rig = rigFor(n, npcPoolFemale);
      else { // groups that wear a mantle take a rig that has one
        const wantMantle = G === 'pharisee' || G === 'essene' || G === 'greek' || G === 'nabatean' || ((!G || G === 'villager') && app % 3 === 0); // the same men as in throng.js
        rig = rigFor(n, npcPoolMale, (r) => !!r.mantleMesh === wantMantle);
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
      else if (G === 'publican' || G === 'changer') { hasBeardOrVeil = true; }
      if (n._av && !G && !isPriest) { clothHex = _stripe.setRGB(...n._av.t1).getHex(); mantleHex = _stripe.setRGB(...n._av.t2).getHex(); } // the same clothes as avenue.js gave him
      if (n.courier) { clothHex = 0xe09c38; mantleHex = 0xc78037; }
      else if (G === 'beggar') { barefoot = true; hairHex = 0x5a4a3c; }
      if (rig.clavi) { _stripe.setHex(wear.stripe); rig.clavi.value.set(_stripe.r, _stripe.g, _stripe.b, wear.stripe && !n.courier ? 1 : 0); }
      rig.configure(skinHex, clothHex, hairHex, mantleHex, hasBeardOrVeil, barefoot, look, app);
      rig.animate(n.x, n.visualY ?? n.y, n.z, n.angle, n.phase, n.gait, n.s || 1.0, t, app, n);
    }
    for (const r of rigs) if (r !== heroRig && r.used !== frameNo) r.root.visible = false;

    // 6. Update Dynamic Non-Human World Geometry (horse, fires, grass, splashes)
    updateDynamicMesh(actorsBuf);

    // 7. Animate Reflective Water UV + Smart Shadow Throttling + Render Full Three.js PBR Frame!
    const wm = matLib.get(7); window.__waterK.value = 0.22 + 0.78 * dayness; if (wm.normalMap) wm.normalMap.offset.set(t * 0.011, t * 0.007); // slow drift of the ripples
    if (window.__waterT) window.__waterT.value = t;
    shadowFrame++;
    // redraw the shadow map when the player has moved or every few frames for the walkers; less often in the lite tier
    const lite = !!window.__lowFx, moved = Math.hypot(player.x - lastShadowX, player.z - lastShadowZ) > 0.6;
    if (moved || shadowFrame % (lite ? 8 : 5) === 0) {
      renderer.shadowMap.needsUpdate = true;
      lastShadowX = player.x; lastShadowZ = player.z;
    }
    // a new look round only after a walk of some metres (or now and then): it draws the city once more, and that was felt as a stutter
    if (probe && cityMeshes.size && outX + outZ < 200 && probeFrame++ % 15 === 4 && ((probe.side ?? 5) < 5 || Math.hypot(player.x - probe.x, player.z - probe.z) > 12 || t - probe.t > 60 || !(probe.t <= t))) {   // in or near the city, where the pools are; not on the first frames, which are still empty and gave NaNs
      // one side of the cube at a time: all six in one frame made the picture stop for a moment
      const wm2 = matLib.get(7), C = probe.cam, f = probe.side = ((probe.side ?? -1) + 1) % 6, hide = [wm2, ...(window.__noProbe || [])].filter((o) => o.visible);
      if (!f) { probe.x = player.x; probe.z = player.z; probe.t = t; C.position.set(player.x, player.y + 1.7, player.z); probe.k ^= 1; if (C.coordinateSystem !== renderer.coordinateSystem) { C.coordinateSystem = renderer.coordinateSystem; C.updateCoordinateSystem(); } C.updateMatrixWorld(); }
      const rt = probe.rts[probe.k]; skyDome.position.copy(C.position); for (const o of hide) o.visible = false;
      rt.texture.generateMipmaps = f === 5; const back = renderer.getRenderTarget(); renderer.setRenderTarget(rt, f); renderer.render(scene, C.children[f]); renderer.setRenderTarget(back);
      for (const o of hide) o.visible = true; skyDome.position.copy(camera.position);
      if (f === 5) { probe.rt = rt; rt.texture.needsPMREMUpdate = true; if (!wm2.envMap || !wm2.envMap.isRenderTargetTexture) { wm2.envMapIntensity = 0.95; wm2.needsUpdate = true; } wm2.envMap = rt.texture; }
    }
    updateLamps(player, light.flame || 0, t);
    if (window.__doorways && window.__doorways !== doorsOf && cityMeshes.size) { // the list grows shorter when a street or the town kit takes old houses out
      doorsOf = window.__doorways; if (doorMesh) { scene.remove(doorMesh); doorMesh.geometry.dispose(); doorMesh.material.dispose(); doorMesh.dispose(); }
      window.__doorMesh = doorMesh = doorsOf.length ? buildDoorways(doorsOf) : null; }
    if (doorMesh) { doorU.uDay.value = 0.25 + 0.75 * dayness; doorU.uFlame.value = (1 - dayness) * (0.6 + 0.4 * (light.flame || 0)); }
    // Detail is chosen by the distance from the player. The camera swings metres round him, and choosing by its place made houses,
    // stones and people change with every turn of the view. Only a camera that has left the player (a story) counts for itself.
    { const away = Math.hypot(camera.position.x - player.x, camera.position.z - player.z) > 16, q = away ? camera.position : player; const room = window.__room; (window.__lodAt ||= new THREE.Vector3()).set(q.x, room && room.on ? room.out.y + 1.6 : away ? q.y : q.y + 1.6, q.z); } // a room lies deep under its street, and the street must not change meanwhile
    if (window.__frameFX) for (const f of window.__frameFX) { try { f(t, camera, player, dayness, light); } catch (e) { console.warn('frameFX', e); } } // life.js, sky.js and other add-ons
    if (window.__occU) { window.__occU.uOccCam.value.copy(camera.position); window.__occU.uOccHead.value.set(player.x, player.y + 1.45, player.z); }
    if (window.__foliageFX) { camera.updateMatrixWorld(); window.__foliageFX.update(t, camera, _sunDir.set(sx, light.sun[1], sz).normalize(), sunLight.color, dayness); }
    // the joints of all the people go to the chip here, together: an upload in the middle of a pass makes a phone store and reload the picture
    humanRoot.fresh = false; humanRoot.updateMatrixWorld(); humanRoot.fresh = true; // once for all the passes of this picture
    for (const r of rigs) if (r.root.visible) { const k = r.skeleton; THREE.Skeleton.prototype.update.call(k); if (!k.boneTexture) k.computeBoneTexture(); renderer.initTexture(k.boneTexture); }
    if (window.__gear) window.__gear.sync(renderer); // what the player wears and holds (gear.js)
    const home = window.__room, unshade = home ? home.frame(camera, humanRoot) : null; roomMix += ((home && home.inside ? 1 : 0) - roomMix) * Math.min(1, 0.09); // inside a house only the house is drawn
    shaderGate.step();
    if (post && post.enabled) {
      try {
        _sunDir.set(sx, light.sun[1], sz).normalize();
        post.render(lastPost = { fog, sunDir: _sunDir, sunColor: sunLight.color, dayness: dayness + (0.04 - dayness) * roomMix, player, nearSpan: shSpan, sky: skyDome, people: humanRoot, t });
        humanRoot.fresh = false; if (unshade) unshade(); return;
      } catch (e) { post.fail(e); renderer.setRenderTarget(null); }
    }
    if (post && !post.enabled && !scene.fog) scene.fog = fog;
    renderer.render(scene, camera); humanRoot.fresh = false; if (unshade) unshade();
  }

  // One picture, behind the curtain, with one of every kind of thing in the place, also what now stands out of sight: each shader is used
  // once in the view and in both shadows. The chip finishes a shader only when something is drawn with it.
  function drawOnce(list) {
    if (!post || !post.enabled || !lastPost) return; const pick = new Set(list), was = []; for (const o of list) for (let q = o.parent; q; q = q.parent) pick.add(q);
    scene.traverse((o) => { if (o.isLight || o === scene) return; const thing = o.isMesh || o.isPoints || o.isLine || o.isSprite; was.push([o, o.visible, o.frustumCulled]); o.visible = thing ? pick.has(o) : true; if (thing) o.frustumCulled = false; });
    const seen = window.__onlySeen; window.__onlySeen = null; try { post.again(); renderer.shadowMap.needsUpdate = true; post.render(lastPost); } catch (e) { console.warn('draw once', e); } window.__onlySeen = seen;
    for (const [o, v, f] of was) { o.visible = v; o.frustumCulled = f; } post.again(); renderer.shadowMap.needsUpdate = true;
  }

  return {
    gl: renderer.getContext(),
    scene,
    camera,
    renderer,
    post,
    heroRig,
    cityMeshes,
    dynBuckets,
    renderFrame,
    // Build every shader while the loading screen is still up, a few per frame. The scene is drawn into the post chain's own
    // target, and a shader built for the screen instead is another shader: it would be thrown away and built again in play.
    async warm(step) {
      const list = [], seen = new Set(), wait = () => new Promise((r) => setTimeout(r, 0));
      for (let i = 0; i < 60 && !scene.environment; i++) await new Promise((r) => setTimeout(r, 50));
      scene.traverse((o) => { if (!o.material || !(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return; const k = [].concat(o.material).map((m) => shaderGate.sig(o, m, o.geometry)).join() + !!o.castShadow + (o.customDepthMaterial ? o.customDepthMaterial.uuid : ''); if (!seen.has(k)) { seen.add(k); list.push(o); } });
      const all = new Set();
      for (let i = 0; i < list.length; i += 3) {
        const old = renderer.getRenderTarget(); if (post && post.enabled) renderer.setRenderTarget(post.main);
        for (const o of list.slice(i, i + 3)) { const c = o.children; o.children = []; try { for (const m of renderer.compile(o, camera, scene)) all.add(m); } finally { o.children = c; } }
        renderer.setRenderTarget(old); step(0.8 * i / list.length); await wait();
      }
      for (let i = 0; i < 100; i++) { let left = 0; for (const p of renderer.info.programs) if (!p.isReady()) left++; if (!left) break; step(0.8 + 0.2 * (1 - left / renderer.info.programs.length)); await new Promise((r) => setTimeout(r, 60)); }
      drawOnce(list); await this.settled(30000);
    },
    // Resolves when the graphics chip has really finished all it was given. Script runs ahead of it: a curtain that opens on the script's word opens on a frozen picture.
    async settled(limit = 15000) {
      const gl = renderer.getContext(), s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t = performance.now(); gl.flush(); if (!s) return 0;
      while (performance.now() - t < limit && gl.clientWaitSync(s, 0, 0) === gl.TIMEOUT_EXPIRED) await new Promise((r) => setTimeout(r, 12)); gl.deleteSync(s); return performance.now() - t;
    },
    uploadMaterials(ids) { matLib.refresh(ids); },
    dispose() { renderer.dispose(); },
  };
};
})();

// gait.js: horses, donkeys, mules and camels drawn by the graphics chip.
// horse() and camel() in street.js build an animal point by point, about 10 ms and 98,000 points each, on every frame.
// Here each kind is built once in a ring of poses (standing, walk, trot, gallop). The poses are kept in a texture,
// the vertex shader blends between them, and an animal then costs one instance. Until a kind is ready the old way draws it.
(() => { 'use strict';
const N = 16, W = 2048, R = 3, TAU = Math.PI * 2, CAP = 10; // poses in a ring, texture width, half size of the box that holds an animal (m), animals of one look
// State zero stands still. Its cosine clock visits frames 7..1 twice.
// Store 0..8 once, followed by the complete rings for the other states.
const STAND = N / 2 + 1, SAVED = N - STAND;
function logicalFrame(at) { return at < STAND ? at : at + SAVED; }
function ringBase(state) { return state ? state * N - SAVED : 0; }
const LOOKS = {
  horse: { states: [[0, 0], [1.5, 1], [4, 1], [7.3, 1], [10, 1], [0, 0, true]], paces: [0, 1.5, 4, 7.3, 10] }, // [pace, gait, resting]
  ass: { states: [[0, 0, true], [1.6, 1], [4.6, 1]], paces: [0, 1.6, 4.6] }, // a donkey that is ridden
  beast: { states: [[0, 0, true], [1.2, 1]], paces: [0, 1.2] },
};
const kinds = new Map(), queue = [], meshes = new Map();
let big = null; // room to build one pose in
const G = window.__gait = { on: true, rate: 1, put, extras, kinds, drawn: 0 };
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { v = cl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, mx = (a, b, t) => a + (b - a) * t;

// one pose, as the loose triangles that street.js writes: x y z u v r g b texture normal
function pose(K, si, k, coat) {
  const [pace, gait, idle] = K.look.states[si], a = TAU * k / N, t = gait ? 1 : 1 + 1.4 * (1 - Math.cos(a)); // standing: the ring is time, there and back
  const q = { x: 0, y: 0, z: 0, heading: 0, phase: gait ? a : 0, gait, pace, idle: !!idle, grade: 0, bank: 0, turn: 0, accel: 0, study: true, lite: K.beast ? true : undefined, beast: K.beast, load: K.load, coat };
  const keep = [dynamic, liveShadows, window.__THREE_RIDER__, streamMesh.v, streamMesh.used]; streamMesh.v = big ||= new Float32Array(1200000); streamMesh.used = 0; dynamic = streamMesh; liveShadows = true;
  try { K.beast === 'camel' ? camel(q, t) : horse(q, t); big = streamMesh.v; return big.subarray(0, streamMesh.used); } finally { [dynamic, liveShadows, window.__THREE_RIDER__, streamMesh.v, streamMesh.used] = keep; }
}
const bucket = (x) => x === 22 ? 'horseHide' : x === 29 || x === 9 ? 'brass' : x === 30 ? 'leather' : x === 32 ? 'hair' : x === 21 || x === 31 ? 'fabric' : 'matte';
const ORDER = ['horseHide', 'brass', 'leather', 'hair', 'fabric', 'matte'];

function begin(K, v) { // join the loose triangles into shared points, sorted by material
  const n = v.length / 10, seen = new Map(), id = new Uint32Array(n), first = [];
  for (let i = 0; i < n; i++) { const o = i * 10, m = Math.max(v[o + 5], v[o + 6], v[o + 7], 1); // points join when the place, material and hue agree
    const key = Math.round(v[o] * 5e3) + ',' + Math.round(v[o + 1] * 5e3) + ',' + Math.round(v[o + 2] * 5e3) + ',' + v[o + 8] + ',' + Math.round(v[o + 5] / m * 6) + Math.round(v[o + 6] / m * 6) + Math.round(v[o + 7] / m * 6);
    let j = seen.get(key); if (j === undefined) { j = first.length; seen.set(key, j); first.push(i); } id[i] = j; }
  K.n = n; K.id = id; K.first = first; K.V = first.length;
  const by = ORDER.map(() => []); for (let i = 0; i < n; i += 3) { if (id[i] === id[i + 1] || id[i + 1] === id[i + 2] || id[i] === id[i + 2]) continue; by[ORDER.indexOf(bucket(v[i * 10 + 8]))].push(id[i], id[i + 1], id[i + 2]); }
  K.groups = []; const ix = []; by.forEach((l, m) => { if (l.length) { K.groups.push([ix.length, l.length, m]); for (const q of l) ix.push(q); } });
  K.index = new THREE.BufferAttribute(K.V > 65535 ? new Uint32Array(ix) : new Uint16Array(ix), 1);
  const P = new Float32Array(K.V * 3), U = new Float32Array(K.V * 2), I = new Float32Array(K.V); first.forEach((i, j) => { P.set(v.subarray(i * 10, i * 10 + 3), j * 3); U[j * 2] = v[i * 10 + 3]; U[j * 2 + 1] = v[i * 10 + 4]; I[j] = j; });
  K.pos = new THREE.BufferAttribute(P, 3); K.uv = new THREE.BufferAttribute(U, 2); K.idAttr = new THREE.BufferAttribute(I, 1);
  K.F = K.look.states.length * N - SAVED; K.data = new Uint16Array(W * Math.ceil(K.F * K.V / W) * 4); K.nrm = new Float32Array(K.V * 3);
}
function store(K, f, v) { // one pose into the texture: place in 16 bits a side, the normal folded into the fourth value
  const S = K.nrm, D = K.data, q = (x) => Math.round(cl((x + R) / (2 * R), 0, 1) * 65535); S.fill(0);
  for (let i = 0; i < K.n; i++) { const n = v[i * 10 + 9], j = K.id[i] * 3; S[j] += (n >> 16) - 127; S[j + 1] += (n >> 8 & 255) - 127; S[j + 2] += (n & 255) - 127; }
  for (let j = 0; j < K.V; j++) { const i = K.first[j] * 10, o = (f * K.V + j) * 4; D[o] = q(v[i]); D[o + 1] = q(v[i + 1]); D[o + 2] = q(v[i + 2]);
    let x = S[j * 3], y = S[j * 3 + 1], z = S[j * 3 + 2]; const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= s; y /= s; z /= s; if (z < 0) { const a = (1 - Math.abs(y)) * (x < 0 ? -1 : 1); y = (1 - Math.abs(x)) * (y < 0 ? -1 : 1); x = a; }
    D[o + 3] = Math.round((x + 1) * 127.5) << 8 | Math.round((y + 1) * 127.5); }
}
function colours(K, v) { const c = new Float32Array(K.V * 3), n = new Uint16Array(K.V); for (let i = 0; i < K.n; i++) { const j = K.id[i]; n[j]++; for (let a = 0; a < 3; a++) c[j * 3 + a] += Math.min(1, v[i * 10 + 5 + a] / 255); }
  const bay = !K.beast && livery !== 'ash' ? [0.36, 0.37, 0.42] : [1, 1, 1]; // the hide painted for the old renderer is too orange here
  for (let j = 0; j < K.V; j++) { const hide = v[K.first[j] * 10 + 8] === 22; for (let a = 0; a < 3; a++) c[j * 3 + a] = (c[j * 3 + a] / n[j]) ** 2 * (hide ? bay[a] : 1); } return new THREE.BufferAttribute(c, 3); }

function bakeOne() { // one pose per frame, so nothing stutters
  const K = queue[0]; if (!K) return;
  const frame = logicalFrame(K.at), v = pose(K, (frame / N) | 0, frame % N, K.coat);
  if (!K.at) begin(K, v); if (v.length / 10 === K.n) store(K, K.at, v); else if (K.at) K.data.copyWithin(K.at * K.V * 4, (K.at - 1) * K.V * 4, K.at * K.V * 4); // a pose that does not match repeats the one before
  if (++K.at < K.F) return; if (queue.length === 1) big = null;
  K.tex = new THREE.DataTexture(K.data, W, K.data.length / 4 / W, THREE.RGBAIntegerFormat, THREE.UnsignedShortType); K.tex.internalFormat = 'RGBA16UI'; K.tex.minFilter = K.tex.magFilter = THREE.NearestFilter; K.tex.generateMipmaps = false; K.tex.unpackAlignment = 1; K.tex.needsUpdate = true;
  K.tex.onUpdate = () => { K.tex.image.data = null; K.data = null; }; K.nrm = null; K.ready = true; queue.shift();
}

const HEAD = `
uniform highp usampler2D gTex; uniform int gV; attribute float aId; attribute vec4 aG0; attribute vec4 aG1;
vec3 gAt(float f, out vec3 n) { int i = int(f + 0.5) * gV + int(aId + 0.5); uvec4 t = texelFetch(gTex, ivec2(i & ${W - 1}, i >> 11), 0);
  vec2 o = vec2(float(t.a >> 8u), float(t.a & 255u)) / 127.5 - 1.0; n = vec3(o, 1.0 - abs(o.x) - abs(o.y)); float k = max(-n.z, 0.0); n.x += n.x >= 0.0 ? -k : k; n.y += n.y >= 0.0 ? -k : k;
  return vec3(t.xyz) / 65535.0 * ${(2 * R).toFixed(1)} - ${R.toFixed(1)}; }
void gPose(out vec3 P, out vec3 M) { float a = floor(aG0.w), f = aG0.w - a, b = mod(a + 1.0, ${N}.0); vec3 n0, n1, n2, n3;
  vec2 first = vec2(a, b);
  if (aG0.x == 0.0) first = min(first, ${N}.0 - first);
  P = mix(gAt(aG0.x + first.x, n0), gAt(aG0.x + first.y, n1), f); M = mix(n0, n1, f);
  if (aG0.z > 0.001) { vec3 Q = mix(gAt(aG0.y + a, n2), gAt(aG0.y + b, n3), f); P = mix(P, Q, aG0.z); M = mix(M, mix(n2, n3, f), aG0.z); }
  M = normalize(M + vec3(1e-5)); P /= aG1.w;                                         // aG1: lean into a turn, look aside, slope, size
  P.x -= aG1.x * max(0.0, P.y - 0.24) * 0.6;
  if (P.z < -0.5 && P.y > 1.29) { float l = aG1.y * smoothstep(0.5, 1.17, -P.z) * smoothstep(1.29, 1.59, P.y); P.x += (-P.z - 0.54) * l; P.z += P.x * l; }
  P.y -= P.z * aG1.z; P *= aG1.w; }
`;
function skin(K, m, depth) { const old = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { if (old) old(s, r); s.uniforms.gTex = { value: K.tex }; s.uniforms.gV = { value: K.V };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('void main() {', 'void main() {\n vec3 gP, gN; gPose(gP, gN);')
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = gN;').replace('#include <begin_vertex>', 'vec3 transformed = gP;'); };
  m.customProgramCacheKey = () => 'gait' + (depth ? 'd' : m.type + (m.userData.b || '')); return m; }
function meshOf(K, coat) { const key = K.key + '|' + coat; let m = meshes.get(key); if (m) return m;
  if (!K.mats) { const D = window.__threeEng.dynBuckets; K.mats = ORDER.map((b) => { const c = D[b].mesh.material.clone(); c.onBeforeCompile = D[b].mesh.material.onBeforeCompile; c.userData.b = b; if (b === 'horseHide') { c.sheen = 0; c.clearcoat = 0; c.roughness = 0.72; c.specularIntensity = 0.35; } // hair hardly mirrors the sky; when it did, the coat turned pink in the shade
    return skin(K, c); }); K.depth = skin(K, new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), true); }
  const g = new THREE.BufferGeometry(); g.setIndex(K.index); g.setAttribute('position', K.pos); g.setAttribute('normal', K.pos); g.setAttribute('uv', K.uv); g.setAttribute('aId', K.idAttr); g.setAttribute('color', colours(K, pose(K, 0, 0, coat)));
  if (!queue.length) big = null; // coat generation also uses the pose scratch buffer
  for (const [s, n, i] of K.groups) g.addGroup(s, n, i);
  const a0 = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 4), 4).setUsage(THREE.DynamicDrawUsage), a1 = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aG0', a0); g.setAttribute('aG1', a1);
  m = new THREE.InstancedMesh(g, K.mats, CAP); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.customDepthMaterial = K.depth; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.count = 0; m.name = 'gait ' + key; window.__scene.add(m); m = { m, a0, a1, n: 0 }; meshes.set(key, m); return m; }

const lookOf = (p) => p.beast ? [p.beast === 'camel' ? 'camel' : p.beast + (p.load ?? 0), p.load === 'ride' ? LOOKS.ass : LOOKS.beast, p.coat || 0] : ['horse', LOOKS.horse, livery];
function want(p) { const [key, look, coat] = lookOf(p); let K = kinds.get(key); if (!K) { K = { key, look, beast: p.beast, load: p.load ?? 0, coat, at: 0 }; kinds.set(key, K); p.beast ? queue.push(K) : queue.unshift(K); } return K; }
function blend(K, pace, q) { const L = K.look.paces; if (q < 0.98) { let i = 1; while (i + 1 < L.length && pace > (L[i] + L[i + 1]) / 2) i++; return [0, i, q]; } let i = 1; while (i + 2 < L.length && pace > L[i + 1]) i++; if (L.length < 3) return [0, 1, 1]; return [i, i + 1, cl((pace - L[i]) / (L[i + 1] - L[i]), 0, 1)]; }

// draw this animal here on this frame; false while its poses are not ready
function put(p, t) { if (!G.on || !window.__threeEng || !window.THREE) return false; const K = want(p); if (!K.ready) return false;
  const M = meshOf(K, lookOf(p)[2]); if (M.n >= CAP) return true; const i = M.n++, q = cl(p.gait || 0, 0, 1), a = p.phase || 0;
  let [s0, s1, k] = blend(K, p.pace || 0, q); if (!K.beast && p.idle && q < 0.05) { s0 = 5; k = 0; }
  const ring = ((a / TAU % 1) + 1) % 1, still = (t / 9 + (p.x * 0.37 + p.z * 0.11)) % 1, w = q > 0.02 ? ring : (still + 1) % 1; // standing, the ring turns with time
  M.a0.array.set([ringBase(s0), ringBase(s1), k, Math.min(N - 1e-3, w * N)], i * 4);
  M.a1.array.set([p.bank || 0, cl((p.turn || 0) * 0.135, -0.21, 0.21) + 0.024 * Math.sin(0.86 * t) * (1 - q) + 0.011 * q * Math.sin(a), cl(p.grade || 0, -0.52, 0.52), p.beast === 'donkey' ? 0.74 : p.beast === 'mule' ? 0.9 : 1], i * 4);
  const c = Math.cos(p.heading), s = Math.sin(p.heading); M.m.instanceMatrix.array.set([c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0, p.x, p.y, p.z, 1], i * 16); return true; }

// what still has to be worked out every frame: where the rider sits
function extras(p, t) { const K = kinds.get('horse') || { look: LOOKS.horse }, q = p.gait, a = p.phase, [s0, s1, k] = blend(K, p.pace, q), P = K.look.paces;
  const at = (pace, g) => { const gl = sm(4.8, 7.2, pace), tr = sm(1.8, 3.23, pace) * (1 - gl); return [g * ((0.023 + 0.029 * tr) * Math.cos(a * 2) + gl * 0.064 * Math.sin(a - 1.13)), 0.05 * gl * Math.sin(a - 0.24) + tr * g * 0.042 * Math.cos(2 * a - 0.68), -0.073 * gl + 0.029 * g * Math.sin(a - 0.59)]; };
  const A = at(P[s0], s0 ? 1 : 0), B = at(P[s1], 1), bob = mx(A[0], B[0], k), rise = mx(A[1], B[1], k), shift = mx(A[2], B[2], k);
  const bank = p.bank || 0, slope = cl(p.grade || 0, -0.52, 0.52), roll = -bank * 0.51 + 0.019 * q * Math.cos(a) + 0.012 * Math.sin(t * 0.83 + 0.4) * (1 - q), si = Math.sin(p.heading), co = Math.cos(p.heading);
  const lean = -0.061 - 0.247 * sm(3, 10, p.pace) - 0.007 * cl(p.accel || 0, -5, 5) - 0.119 * slope + 0.052 * q * Math.cos(a - 0.38);
  return { bob, slope, rider: { x: p.x + co * roll - si * shift, y: p.y + 0.678 + bob + rise, z: p.z + si * roll + co * shift, heading: p.heading, bank, cycle: a, power: q, idle: !!p.idle, lean, pace: p.pace, accel: p.accel || 0, grade: slope, t } }; }

G.prepare = () => { const K = kinds.get('horse'); if (K && K.ready) { meshOf(K, livery); window.__threeEng.renderer.initTexture(K.tex); } };
G.want = (q) => { const K = want(q); return K.ready; };
G.ready = (k) => { const K = kinds.get(k); return !!K && !!K.ready; };
// The pack animals within R metres of a place, made ready before anyone sees them. The old way of drawing one costs 10 ms and 5 MB in
// every frame, and it used to begin when the camera first turned to the animal. ms = time to spend now; true while some are missing.
G.near = (x, z, R, ms = 0) => { if (!G.on || typeof beasts === 'undefined') return false; const t = performance.now(), L = new Set(); for (const b of beasts) if (b.beast !== 'camel' && Math.hypot(b.x - x, b.z - z) < R) L.add(want(b));
  const left = () => [...L].some((K) => !K.ready); while (left() && performance.now() - t < ms) bakeOne();
  // Use the arrival budget to upload a completed pack animal before the
  // first turn of the camera. Never allocate textures on a readiness probe.
  if (ms > 0 && window.__arriving) {
    for (const K of L) {
      if (performance.now() - t >= ms) return true;
      if (K.ready && K.data) window.__threeEng.renderer.initTexture(K.tex);
    }
  }
  return left(); };
(window.__areaBusy ||= []).push((x, z, peek) => window.__threeEng && window.THREE && framesShown > 3 && G.near(x, z, 90, peek ? 0 : window.__arriving ? 150 : 0) && 'animals'); // peek: say what is missing, bake nothing
G.start = () => { G.drawn = 0; for (const M of meshes.values()) M.n = 0; if (!$('load').hidden || framesShown < 60) return; if (!kinds.has('horse')) want({}); if (framesShown % 60 === 0) G.near(p.x, p.z, 200); if (G.rate > 1 || framesShown % 3 === 0) for (let i = 0; i < G.rate; i++) bakeOne(); }; // one pose in three frames, long before the animal is reached
G.warm = (ms) => { if (!kinds.has('horse')) want({}); const t = performance.now(); while (performance.now() - t < ms && !G.ready('horse')) bakeOne(); }; // behind the loading screen, as fast as it goes
G.end = () => { for (const M of meshes.values()) { M.m.count = M.n; M.m.visible = M.n > 0; G.drawn += M.n; if (M.n) for (const [a, s] of [[M.a0, 4], [M.a1, 4], [M.m.instanceMatrix, 16]]) { a.clearUpdateRanges(); a.addUpdateRange(0, M.n * s); a.needsUpdate = true; } } };
})();

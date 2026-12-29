/* three_post.js: the frame after the scene is drawn.
 * Scene -> HDR target (MSAA) -> half-res pass (ambient occlusion + far sun shadow)
 * -> bloom chain -> final pass (tone map, aerial haze, vignette).
 * The sky dome writes display colours, so sky pixels skip the tone map.
 * window.createPostFX(THREE, renderer, scene, camera, { portable }) -> { render(state), enabled } or null.
 */
/* seen.js: of a thing that is drawn many times, only the ones in view go to the graphics chip.
 * Three.js leaves out a whole InstancedMesh or none of it, so a ring of trees round the player was worked out complete, also behind his back.
 * Just before the main picture the instances in view are gathered in front, the ones that only throw a shadow into the picture after them,
 * and right after it everything is as it was: whoever owns the mesh, the far shadow and the view from above still find all of it.
 * The choice holds for a turn of 10 degrees or a walk of 3 metres, so a standing player costs nothing. ?seen=0 switches it off.
 */
// Points of a shape that are the same in every respect become one, so the chip works each out once and not six times over. The picture stays the same to the bit.
window.__weld = function (g) { if (g.index) return g; const A = Object.values(g.attributes); if (A.some((a) => !(a.array instanceof Float32Array) || a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute)) return g;
  const n = g.attributes.position.count, bits = A.map((a) => [new Uint32Array(a.array.buffer, a.array.byteOffset, a.array.length), a.itemSize]), size = 1 << Math.ceil(Math.log2(n * 2 + 2)), table = new Int32Array(size).fill(-1), first = new Uint32Array(n), id = n < 65536 ? new Uint16Array(n) : new Uint32Array(n); let k = 0;
  for (let i = 0; i < n; i++) { let h = 2166136261; for (const [b, s] of bits) for (let j = i * s; j < i * s + s; j++) h = Math.imul(h ^ b[j], 16777619) ^ (h >>> 13); let q = (h >>> 0) & (size - 1);
    for (;; q = (q + 1) & (size - 1)) { const e = table[q]; if (e < 0) { table[q] = k; first[k] = i; id[i] = k++; break; } const f = first[e]; let same = true; for (const [b, s] of bits) for (let j = 0; same && j < s; j++) same = b[f * s + j] === b[i * s + j]; if (same) { id[i] = e; break; } } }
  for (const name in g.attributes) { const a = g.attributes[name], s = a.itemSize, v = new Float32Array(k * s); for (let i = 0; i < k; i++) for (let j = 0; j < s; j++) v[i * s + j] = a.array[first[i] * s + j]; g.setAttribute(name, new THREE.BufferAttribute(v, s, a.normalized)); }
  g.setIndex(new THREE.BufferAttribute(id, 1)); return g; };

window.__onlySeen = (function () {
'use strict';
if (/[?&]seen=0/.test(location.search)) return null;
const TURN = 0.175, WALK = 3, LEAST = 1500, KNOWN = new Set(['aFar']), FEW = 10; // LEAST: triangles that make the choice worth its price
const own = new WeakMap(), stats = { all: 0, drawn: 0, picked: 0 }; let list = [], tick = 0;
const smart = (g) => { for (const k in g.attributes) if (g.attributes[k].isInstancedBufferAttribute && !KNOWN.has(k)) return false; return true; }; // a shader that places its instances by itself

function gather(scene) { list = []; scene.traverse((o) => { if (!o.isInstancedMesh || !o.instanceMatrix) return; const g = o.geometry, n = (g.index ? g.index.count : g.attributes.position.count) / 3; if (n * o.instanceMatrix.count < LEAST) return;
    let e = own.get(o); if (!e) { own.set(o, e = { o, tris: n, whole: !smart(g), key: '', at: 0.75 + 0.25 * Math.random(), on: false, see: 0, shade: 0 }); if (!g.boundingSphere) g.computeBoundingSphere();
      const h = e.free = (o._listeners?.dispose || []).find((f) => f.name === 'onInstancedMeshDispose'), r = o.onBeforeRender, s = o.onBeforeShadow; o.onBeforeRender = function () { if (e.on) o.count = e.see; r.apply(this, arguments); }; o.onBeforeShadow = function () { if (e.on) o.count = e.shade; s.apply(this, arguments); };
      o.addEventListener('dispose', () => { own.delete(o); e.gone = true; if (e.P) for (const a of e.P.values()) drop(a, h); e.P = null; }); }
    list.push(e); }); }
function drop(a, free) { if (free) free({ target: { removeEventListener() {}, instanceMatrix: a, instanceColor: null } }); } // the room on the graphics chip, as Three.js itself gives it back

// where every instance stands: the middle and the radius, worked out again only when the owner has written
function places(e) { const o = e.o, n = o.count, A = o.instanceMatrix.array, c = o.geometry.boundingSphere.center, R = o.geometry.boundingSphere.radius, W = o.matrixWorld.elements, S = e.S && e.S.length >= n * 4 ? e.S : (e.S = new Float32Array(Math.max(n, o.instanceMatrix.count) * 4));
  for (let i = 0, j = 0; i < n; i++, j += 16) { const x = A[j] * c.x + A[j + 4] * c.y + A[j + 8] * c.z + A[j + 12], y = A[j + 1] * c.x + A[j + 5] * c.y + A[j + 9] * c.z + A[j + 13], z = A[j + 2] * c.x + A[j + 6] * c.y + A[j + 10] * c.z + A[j + 14];
    const k = Math.sqrt(Math.max(A[j] * A[j] + A[j + 1] * A[j + 1] + A[j + 2] * A[j + 2], A[j + 4] * A[j + 4] + A[j + 5] * A[j + 5] + A[j + 6] * A[j + 6], A[j + 8] * A[j + 8] + A[j + 9] * A[j + 9] + A[j + 10] * A[j + 10]));
    S[i * 4] = W[0] * x + W[4] * y + W[8] * z + W[12]; S[i * 4 + 1] = W[1] * x + W[5] * y + W[9] * z + W[13]; S[i * 4 + 2] = W[2] * x + W[6] * y + W[10] * z + W[14]; S[i * 4 + 3] = k * R * 1.05; } }

function choose(e, V) { const o = e.o, n = o.count, S = e.S, I = e.I && e.I.length >= n ? e.I : (e.I = new Uint32Array(Math.max(n, o.instanceMatrix.count))), late = e.late ||= [], m = V.m; let k = 0; late.length = 0;
  for (let i = 0; i < n; i++) { const x = S[i * 4], y = S[i * 4 + 1], z = S[i * 4 + 2], r = S[i * 4 + 3]; if (!r) continue; // shrunk to nothing by its owner
    const d = -(m[2] * x + m[6] * y + m[10] * z + m[14]), q = r + WALK;
    if (d > -q && Math.abs(m[0] * x + m[4] * y + m[8] * z + m[12]) < Math.max(d, 0) * V.tx + q * V.cx && Math.abs(m[1] * x + m[5] * y + m[9] * z + m[13]) < Math.max(d, 0) * V.ty + q * V.cy) { I[k++] = i; continue; }
    if (!o.castShadow) continue; const a = x - V.x, b = y - V.y, c = z - V.z, l = a * V.s.x + b * V.s.y + c * V.s.z; if (a * a + b * b + c * c - l * l < (V.span + q) ** 2) late.push(i); }
  e.see = k; for (const i of late) I[k++] = i; e.shade = k; stats.picked++; }

const copy = (e, name, from) => { const P = e.P ||= new Map(), s = from.itemSize; let a = P.get(name); if (!a || a.count < e.shade || a.array.constructor !== from.array.constructor) { if (a) drop(a, e.free); a = new THREE.InstancedBufferAttribute(new from.array.constructor(Math.min(from.count, Math.ceil(e.shade * 1.3) + 4) * s), s, from.normalized); a.setUsage(THREE.DynamicDrawUsage); P.set(name, a); }
  const F = from.array, T = a.array, I = e.I; for (let i = 0; i < e.shade; i++) { const p = I[i] * s, q = i * s; for (let j = 0; j < s; j++) T[q + j] = F[p + j]; } a.clearUpdateRanges(); a.addUpdateRange(0, e.shade * s); a.needsUpdate = true; return a; };

const V = { s: { x: 0, y: 1, z: 0 } }, seen = [];
// returns the function that puts everything back
return Object.assign(function (scene, camera, player, span, sun) {
  if (tick++ % 30 === 0) gather(scene);
  const m = V.m = camera.matrixWorldInverse.elements, hy = camera.fov * Math.PI / 360, hx = Math.atan(Math.tan(hy) * camera.aspect), ax = Math.min(1.45, hx + TURN), ay = Math.min(1.45, hy + TURN);
  V.tx = Math.tan(ax); V.ty = Math.tan(ay); V.cx = 1 / Math.cos(ax); V.cy = 1 / Math.cos(ay); V.x = player.x; V.y = player.y; V.z = player.z; V.span = span * 1.42; V.s = sun;
  const cx = camera.position.x, cy = camera.position.y, cz = camera.position.z, fx = -m[2], fy = -m[6], fz = -m[10]; seen.length = 0; stats.all = stats.drawn = 0;
  for (const e of list) { const o = e.o, n = o.count; if (e.gone || !n || !o.visible || n * e.tris < LEAST) continue; stats.all += n * e.tris;
    const key = o.instanceMatrix.version + ' ' + n + ' ' + o.position.x + ' ' + o.position.z, fresh = key !== e.key || e.A !== o.instanceMatrix.array;
    if (fresh) { e.key = key; e.A = o.instanceMatrix.array; o.updateWorldMatrix(true, false); places(e); }
    const moved = fresh || Math.abs(e.fov - camera.fov) > 3 || Math.hypot(cx - e.cx, cy - e.cy, cz - e.cz) > WALK * e.at || fx * e.fx + fy * e.fy + fz * e.fz < Math.cos(TURN * e.at);
    if (moved) { choose(e, V); e.cx = cx; e.cy = cy; e.cz = cz; e.fx = fx; e.fy = fy; e.fz = fz; e.fov = camera.fov; e.write = true; }
    stats.drawn += e.see * e.tris; if (e.shade > n * 0.85 && e.see > n * 0.85) { stats.drawn += (n - e.see) * e.tris; continue; } // nearly all of it: as it is
    if (!o.boundingSphere) o.computeBoundingSphere();
    if (!e.shade) { o.visible = false; seen.push(e); e.was = null; continue; }
    if (e.whole || n <= FEW) { if (!e.see) { e.was = { n, M: o.instanceMatrix, C: o.instanceColor }; e.on = true; e.shade = n; seen.push(e); } continue; } // a few that move: all, or only their shadows
    const g = o.geometry, w = e.was = { n, M: o.instanceMatrix, C: o.instanceColor, G: null }; if (e.write || !e.P) { e.write = false; copy(e, 'M', w.M); if (w.C) copy(e, 'C', w.C); for (const k of KNOWN) if (g.attributes[k]) copy(e, k, g.attributes[k]); }
    o.instanceMatrix = e.P.get('M'); if (w.C) o.instanceColor = e.P.get('C'); for (const k of KNOWN) if (g.attributes[k]) { (w.G ||= {})[k] = g.attributes[k]; g.attributes[k] = e.P.get(k); }
    e.on = true; o.count = e.shade; seen.push(e); }
  return () => { for (const e of seen) { const o = e.o, w = e.was; if (!w) { o.visible = true; continue; } e.on = false; o.instanceMatrix = w.M; o.instanceColor = w.C; o.count = w.n; for (const k in w.G) o.geometry.attributes[k] = w.G[k]; } seen.length = 0; };
}, { stats, own });
})();
(function () {
'use strict';


// Wind and light through leaves, shared by every plant material (call patch(mat, isLeaf) before first use).
// One slow bending field moves trunk, limbs and leaves together, stiffer near the ground;
// leaves add a small fast flutter. Leaves facing away from the sun glow with the light passing through.
window.__foliageFX = (function () {
  const U = { uWindT: { value: 0 }, uWind: { value: 1 }, uSunView: { value: null }, uLeafSun: { value: null } };
  function patch(mat, leaf) {
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      if (!U.uSunView.value) { U.uSunView.value = new THREE.Vector3(0, 1, 0); U.uLeafSun.value = new THREE.Color(0, 0, 0); }
      Object.assign(sh.uniforms, U);
      const pre = (leaf ? '#define LEAF\n' : '') + 'uniform float uWindT, uWind;\n';
      sh.vertexShader = pre + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      {
        vec3 root = vec3(0.0);
        #ifdef USE_INSTANCING
          root = instanceMatrix[3].xyz;
        #endif
        float stiff = smoothstep(0.3, 6.5, transformed.y);
        float sway = sin(0.13 * root.x + 0.09 * root.z - uWindT * 0.8) + 0.45 * sin(0.12 * root.z + 0.3 * root.x + 0.25 * transformed.y - uWindT * 1.3);
        transformed.xz += vec2(0.10, 0.06) * sway * stiff * stiff * uWind;
        #ifdef LEAF
          float ph = dot(transformed, vec3(3.1, 2.3, 2.7)) + root.x * 0.7;
          transformed += vec3(0.022, 0.03, 0.018) * sin(ph - uWindT * 4.1) * (0.3 + stiff) * uWind;
        #endif
      }`);
      if (!leaf) { // a trunk in the shade of its crown sees little sky and much sunlit soil, so it stays brown and not blue
        sh.uniforms.uBounce = (window.__wildU && window.__wildU.uBounce) || { value: new THREE.Color(0.3, 0.24, 0.16) };
        sh.uniforms.uNz = { value: window.__noiseTex() }; // bark: long plates between fissures that run along the limb; uv = metres round it and along it
        sh.vertexShader = 'varying vec2 vBk;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vBk = uv;');
        sh.fragmentShader = `varying vec2 vBk; uniform sampler2D uNz; uniform vec3 uBounce;
        float bNo(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return textureLod(uNz, (i + f + 0.5) / 256.0, 0.0).r; }\n` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        if (vBk.x > 0.0) { vec2 w = fwidth(vBk); float near = 1.0 - smoothstep(0.004, 0.03, max(w.x, w.y)), big = bNo(vBk * vec2(9.0, 3.0));
          float a = abs(bNo(vBk * vec2(34.0, 5.0) + big * 2.0) - 0.5) * 2.0, b = abs(bNo(vBk * vec2(80.0, 13.0) + 40.0) - 0.5) * 2.0, crack = smoothstep(0.02, 0.34, a) * (0.7 + 0.3 * smoothstep(0.0, 0.4, b));
          diffuseColor.rgb *= mix(1.0, (0.42 + 0.72 * crack) * (0.8 + 0.45 * big), near); }`).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, vec3(dot(reflectedLight.indirectDiffuse, vec3(0.3, 0.5, 0.2))), 0.65) + diffuseColor.rgb * uBounce * 0.9;`);
      }
      if (leaf) sh.fragmentShader = 'uniform vec3 uSunView, uLeafSun;\n' + sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      {
        float through = pow(clamp(dot(-geometryViewDir, uSunView), 0.0, 1.0), 4.0);
        reflectedLight.directDiffuse += diffuseColor.rgb * uLeafSun * (0.55 * through + 0.12);
      }`);
    };
    mat.customProgramCacheKey = () => (leaf ? 'leafFX' : 'barkFX');
    mat.needsUpdate = true;
  }
  // per frame: time, view-space sun, sun colour scaled by daylight
  function update(t, camera, sunDir, sunColor, dayness) {
    if (!U.uSunView.value) return;
    U.uWindT.value = t;
    U.uSunView.value.copy(sunDir).transformDirection(camera.matrixWorldInverse);
    U.uLeafSun.value.copy(sunColor).multiplyScalar(0.6 * dayness);
  }
  return { patch, update, U };
})();

const FULL_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

const COMMON = `
uniform sampler2D tDepth;
uniform mat4 uInvProj, uCamWorld;
vec3 viewPos(vec2 uv, float d){ vec4 v = uInvProj * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return v.xyz / v.w; }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
`;

// Half resolution: R = ambient occlusion, G = far sun shadow (1 = lit), B = how much of the sky the spot sees between the houses
const AO_FS = COMMON + `
uniform vec2 uTexel;          // one full-res texel
uniform float uProjY, uAoRadius;
uniform sampler2D tFarShadow; uniform mat4 uShadowMat; uniform vec3 uSunDir, uPlayer;
uniform float uShadowOn, uNearSpan, uFarTexel;
uniform sampler2D tTop; uniform vec4 uTop; uniform float uTopSpan; // the roofs from above: uTop = centre x, camera height, centre z, depth range
float topY(vec2 xz){ vec2 q = (xz - uTop.xz) / uTopSpan * 0.5 + 0.5; return uTop.y - texture2D(tTop, vec2(q.x, 1.0 - q.y)).r * uTop.w; }
varying vec2 vUv;
vec2 snap(vec2 uv){ return (floor(uv / uTexel - 0.25) + 0.5) * uTexel; } // the middle of one depth texel: between two texels the rounding flips and draws faint lines over the ground
vec3 nrm(vec2 uv, vec3 p){ // pick the smaller depth step on each axis, so edges do not smear the normal
  vec2 dx = vec2(uTexel.x * 2.0, 0.0), dy = vec2(0.0, uTexel.y * 2.0);
  vec3 l = viewPos(uv - dx, texture2D(tDepth, uv - dx).r), r = viewPos(uv + dx, texture2D(tDepth, uv + dx).r);
  vec3 b = viewPos(uv - dy, texture2D(tDepth, uv - dy).r), t = viewPos(uv + dy, texture2D(tDepth, uv + dy).r);
  vec3 ddx = abs(l.z - p.z) < abs(r.z - p.z) ? p - l : r - p;
  vec3 ddy = abs(b.z - p.z) < abs(t.z - p.z) ? p - b : t - p;
  return normalize(cross(ddx, ddy));
}
void main(){
  vec2 uv0 = snap(vUv); float d = texture2D(tDepth, uv0).r;
  if (d >= 0.999999) { gl_FragColor = vec4(1.0); return; }
  vec3 p = viewPos(uv0, d), n = nrm(uv0, p);
  float dist = -p.z;
  // Ambient occlusion: a rotated disk of 8 samples, scored by how far each rises above the surface
  float ao = 1.0;
  if (dist < 140.0) {
    float rpx = min(uAoRadius * uProjY * 0.5 / dist, 0.06);   // radius in uv units
    float a0 = ign(gl_FragCoord.xy) * 6.2831853, occ = 0.0;
    for (int i = 0; i < 8; i++) {
      float fi = float(i);
      float a = a0 + fi * 2.3999632, rr = rpx * sqrt((fi + 0.5) / 8.0);
      vec2 suv = snap(uv0 + vec2(cos(a), sin(a)) * rr * vec2(uTexel.y / uTexel.x, 1.0));
      vec3 s = viewPos(suv, texture2D(tDepth, suv).r) - p;
      float l2 = dot(s, s), ll = sqrt(l2);
      occ += max(0.0, dot(n, s) / max(ll, 1e-4) - 0.12) * clamp(1.0 - l2 / (uAoRadius * uAoRadius * 4.0), 0.0, 1.0);
    }
    ao = clamp(1.0 - occ / 8.0 * 2.4, 0.0, 1.0);
    ao = mix(ao, 1.0, smoothstep(90.0, 140.0, dist));
  }
  // Far sun shadow, beyond the reach of the engine's own shadow map
  float lit = 1.0;
  if (uShadowOn > 0.5) {
    vec3 wp = (uCamWorld * vec4(p, 1.0)).xyz;
    vec3 wn = normalize(mat3(uCamWorld) * n);
    float fade = smoothstep(uNearSpan * 0.72, uNearSpan * 0.98, length(wp.xz - uPlayer.xz));
    float ndl = dot(wn, uSunDir);
    if (fade > 0.0 && ndl > 0.0) {
      vec3 sp = (uShadowMat * vec4(wp + wn * uFarTexel * 1.5, 1.0)).xyz * 0.5 + 0.5;
      if (all(greaterThan(sp, vec3(0.0))) && all(lessThan(sp, vec3(1.0)))) {
        float bias = uFarTexel * 0.0004 * (1.0 + 2.0 * (1.0 - ndl)), sh = 0.0;
        vec2 o = vec2(0.6 / 2048.0);
        sh += step(sp.z - bias, texture2D(tFarShadow, sp.xy + vec2(-o.x, -o.y)).r);
        sh += step(sp.z - bias, texture2D(tFarShadow, sp.xy + vec2( o.x, -o.y)).r);
        sh += step(sp.z - bias, texture2D(tFarShadow, sp.xy + vec2(-o.x,  o.y)).r);
        sh += step(sp.z - bias, texture2D(tFarShadow, sp.xy + vec2( o.x,  o.y)).r);
        sh *= 0.25;
        lit = mix(1.0, sh, fade * smoothstep(0.0, 0.25, ndl));
      }
    }
  }
  // Sky light: in six directions, how high the houses stand over this spot
  float vis = 1.0;
  vec3 w0 = (uCamWorld * vec4(p, 1.0)).xyz; float far = max(abs(w0.x - uTop.x), abs(w0.z - uTop.z)) / uTopSpan;
  if (far < 0.95) {
    vec3 wn = normalize(mat3(uCamWorld) * n); vec2 o = w0.xz + wn.xz * 0.9; float a0 = ign(gl_FragCoord.xy) * 1.0472, sum = 0.0, ws = 0.0;
    if (topY(o) > w0.y + 1.6) vis = 0.5; // under a roof
    else {
      for (int i = 0; i < SKYD; i++) {
        float a = a0 * 6.0 / float(SKYD) + float(i) * 6.2832 / float(SKYD), t = 0.0; vec2 e = vec2(cos(a), sin(a)); float r = 1.6;
        for (int k = 0; k < 4; k++) { t = max(t, (topY(o + e * r) - w0.y - 0.4) / r); r *= 2.1; }
        float w = max(0.05, 0.55 + 0.45 * dot(wn.xz, e)); sum += w * (1.0 - t / sqrt(1.0 + t * t)); ws += w;
      }
      vis = sum / ws;
    }
    vis = mix(vis, 1.0, smoothstep(0.7, 0.95, far));
  }
  gl_FragColor = vec4(ao, lit, vis, 1.0);
}`;

const BRIGHT_FS = `
uniform sampler2D tColor, tDepth; uniform vec2 uTexel; uniform float uExposure; varying vec2 vUv;
void main(){
  vec3 c = vec3(0.0);
  c += texture2D(tColor, vUv + uTexel * vec2(-1.0, -1.0)).rgb; c += texture2D(tColor, vUv + uTexel * vec2(1.0, -1.0)).rgb;
  c += texture2D(tColor, vUv + uTexel * vec2(-1.0, 1.0)).rgb;  c += texture2D(tColor, vUv + uTexel * vec2(1.0, 1.0)).rgb;
  c *= 0.25 * uExposure;
  if (any(isnan(c)) || any(isinf(c))) c = vec3(0.0); // one bad pixel must not spread through the bloom chain
  c = min(c, vec3(64.0));
  float l = max(c.r, max(c.g, c.b));
  gl_FragColor = vec4(c * max(0.0, l - 1.0) / max(l, 1e-4), 1.0);   // only what the tone map would clip
}`;

const DOWN_FS = `
uniform sampler2D tSrc; uniform vec2 uTexel; varying vec2 vUv;
void main(){ // 9-tap tent from 4 bilinear reads + centre
  vec3 c = texture2D(tSrc, vUv).rgb * 0.5;
  c += texture2D(tSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb * 0.125; c += texture2D(tSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb * 0.125;
  c += texture2D(tSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb * 0.125;  c += texture2D(tSrc, vUv + uTexel * vec2(1.0, 1.0)).rgb * 0.125;
  gl_FragColor = vec4(c, 1.0);
}`;

const FINAL_FS = COMMON + `
uniform sampler2D tColor, tAO, tB1, tB2, tB3, tB4;
uniform vec2 uTexel, uAoTexel;
uniform float uDebug, uExposure, uBloom, uAoStrength, uSunShare, uFogDensity, uFogBase, uDay, uTime, uNight, uSkyOn;
uniform vec3 uFogColor, uSunDir, uSunColor; uniform vec4 uSunUV; // where the sun stands on the screen, and how strong its shafts are
varying vec2 vUv;
// Khronos PBR Neutral tone map: keeps base colours true and only rolls off highlights
vec3 neutral(vec3 c){
  const float start = 0.76, desat = 0.15;
  float x = min(c.r, min(c.g, c.b));
  float off = x < 0.08 ? x - 6.25 * x * x : 0.04;
  c -= off;
  float peak = max(c.r, max(c.g, c.b));
  if (peak < start) return c;
  float d = 1.0 - start, np = 1.0 - d * d / (peak + d - start);
  c *= np / peak;
  float g = 1.0 - 1.0 / (desat * (peak - np) + 1.0);
  return mix(c, vec3(np), g);
}
vec3 toSRGB(vec3 c){ c = clamp(c, 0.0, 1.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
void main(){
  float d = texture2D(tDepth, vUv).r;
  vec3 col = texture2D(tColor, vUv).rgb;
  vec3 bloom = texture2D(tB1, vUv).rgb * 0.5 + texture2D(tB2, vUv).rgb * 0.75 + texture2D(tB3, vUv).rgb + texture2D(tB4, vUv).rgb * 1.25;
  if (any(isnan(col)) || any(isinf(col))) col = vec3(0.0);
  if (any(isnan(bloom)) || any(isinf(bloom))) bloom = vec3(0.0);
  vec3 outc;
  if (d >= 0.999999) {
    outc = col + bloom * uBloom * 0.6;            // the sky dome already writes display colour
    outc = mix(outc, uFogColor, 0.97 * smoothstep(0.004, 0.08, uFogDensity)); // in a real mist the sky goes too
  } else {
    // depth-aware 3x3 upsample of the half-res AO/shadow
    vec3 p = viewPos(vUv, d);
    vec3 acc = vec3(0.0); float wsum = 0.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 suv = vUv + vec2(float(i), float(j)) * uAoTexel;
      float sz = viewPos(suv, texture2D(tDepth, suv).r).z;
      float w = 1.0 / (1e-3 + abs(sz - p.z) / max(0.3, -p.z * 0.02));
      acc += texture2D(tAO, suv).rgb * w; wsum += w;
    }
    acc /= wsum;
    if (any(isnan(acc)) || any(isinf(acc))) acc = vec3(1.0);
    if (uDebug > 0.5) { gl_FragColor = vec4(vec3(uDebug < 1.5 ? acc.r : uDebug < 2.5 ? acc.g : acc.b), 1.0); return; }
    float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
    col *= mix(1.0, acc.r, uAoStrength * (1.0 - 0.5 * smoothstep(0.6, 2.5, lum * uExposure)));
    col *= 1.0 - uSunShare * (1.0 - acc.g);
    // narrow lanes get less sky, and what comes back from the stone is warm
    float shade = 1.0 - smoothstep(0.25, 0.9, lum * uExposure);
    col *= mix(vec3(1.0), mix(vec3(0.42, 0.37, 0.31), vec3(1.0), acc.b), uDay * uSkyOn * (0.35 + 0.65 * shade));
    col = neutral(col * uExposure + bloom * uBloom);
    outc = toSRGB(col);
    // Aerial haze from the engine's fog values, thicker in low valleys, warm toward the sun
    vec3 wp = (uCamWorld * vec4(p, 1.0)).xyz, cam = uCamWorld[3].xyz;
    float dist = length(p);
    float midY = 0.5 * (wp.y + cam.y) - uFogBase;
    float hf = clamp(exp(-midY / 260.0), 0.35, 1.3);
    float f = 1.0 - exp(-uFogDensity * 0.27 * hf * dist);   // plain exponential: hills stay readable for kilometres
    vec3 v = normalize(wp - cam);
    float sun = pow(max(dot(v, uSunDir), 0.0), 6.0);
    vec3 fogc = uFogColor + uSunColor * sun * 0.28 * uDay;
    fogc = mix(fogc, fogc * vec3(0.86, 0.93, 1.06), smoothstep(900.0, 5000.0, dist) * uDay);
    outc = mix(outc, fogc, f);
  }
  #ifdef SHAFTS
  if (uSunUV.z > 0.002 && dot((uSunUV.xy - vUv) * vec2(uSunUV.w, 1.0), (uSunUV.xy - vUv) * vec2(uSunUV.w, 1.0)) < 1.6) { // the haze is bright where the sky shows round the sun and dark behind whatever stands in front of it
    vec2 st = (uSunUV.xy - vUv) / 10.0; float g = 0.0, w = 1.0, ws = 0.0, j = ign(gl_FragCoord.xy); for (int i = 0; i < 10; i++) { vec2 q = vUv + st * (float(i) + j); float in1 = step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0); g += w * step(0.999999, texture2D(tDepth, clamp(q, 0.0, 1.0)).r) * in1; ws += w; w *= 0.96; }
    vec2 e = (uSunUV.xy - vUv) * vec2(uSunUV.w, 1.0); float r = exp(-dot(e, e) * 2.6); outc += uSunColor * vec3(1.0, 0.88, 0.70) * (g / ws) * r * uSunUV.z * (1.0 - 0.6 * dot(outc, vec3(0.33))); }
  #endif
  // Purkinje shift (after Three World): in the dark the eye sees with rods, so colour fades toward blue-green
  float sl = dot(outc, vec3(0.15, 0.6, 0.25));
  outc = mix(outc, sl * vec3(0.8, 0.97, 1.16), uNight * 0.55 * (1.0 - smoothstep(0.25, 0.7, sl)));
  vec2 q = vUv - 0.5;
  outc *= 1.0 - 0.28 * dot(q, q) * 1.6;                       // soft vignette
  outc += (ign(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) / 255.0; // dither against banding
  gl_FragColor = vec4(outc, 1.0);
}`;

window.createPostFX = function createPostFX(THREE, renderer, scene, camera, opts) {
  try {
    if (/[?&]fx=0/.test(location.search)) return null;
    const portable = !!opts.portable;
    const gl = renderer.getContext();
    if (!(gl instanceof WebGL2RenderingContext)) return null;
    const halfOK = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
    const colorType = halfOK ? THREE.HalfFloatType : THREE.UnsignedByteType;

    const mkRT = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, Object.assign({
      type: colorType, depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter,
    }, o));
    const main = mkRT(4, 4, { depthBuffer: true, samples: portable ? 2 : 4, depthTexture: new THREE.DepthTexture(4, 4) });
    main.depthTexture.type = THREE.UnsignedIntType;
    const aoRT = mkRT(4, 4, { type: THREE.UnsignedByteType });
    const bl = [mkRT(4, 4), mkRT(4, 4), mkRT(4, 4), mkRT(4, 4)];

    // Far shadow: one big orthographic depth map from the sun, refreshed only now and then
    const FAR = portable ? 260 : 380, FSZ = portable ? 1024 : 2048;
    const farRT = new THREE.WebGLRenderTarget(FSZ, FSZ, { depthBuffer: true, depthTexture: new THREE.DepthTexture(FSZ, FSZ) });
    farRT.depthTexture.type = THREE.UnsignedIntType;
    const farCam = new THREE.OrthographicCamera(-FAR, FAR, FAR, -FAR, 1, 2400);
    const depthMat = new THREE.MeshDepthMaterial(); depthMat.colorWrite = false;
    const shadowMat = new THREE.Matrix4();
    // the roofs from above, for the sky light: redrawn when the player has walked a few metres
    const TOP = 90, topRT = new THREE.WebGLRenderTarget(portable ? 256 : 384, portable ? 256 : 384, { depthBuffer: true, depthTexture: new THREE.DepthTexture(4, 4) });
    topRT.depthTexture.type = THREE.UnsignedIntType;
    const topCam = new THREE.OrthographicCamera(-TOP, TOP, TOP, -TOP, 0, 200); topCam.up.set(0, 0, -1); let topX = 1e9, topZ = 1e9, topN = 0;
    let farFrame = 0, farWait = 0, farX = 1e9, farZ = 1e9, farSun = new THREE.Vector3();

    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    const qScene = new THREE.Scene(); qScene.add(quad);
    const qCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const mk = (fs, uniforms) => new THREE.ShaderMaterial({ vertexShader: FULL_VS, fragmentShader: fs, uniforms, depthTest: false, depthWrite: false });
    const camU = { tDepth: { value: main.depthTexture }, uInvProj: { value: new THREE.Matrix4() }, uCamWorld: { value: new THREE.Matrix4() } };
    const aoMat = mk('#define SKYD ' + (portable ? 4 : 6) + '\n' + AO_FS, Object.assign({}, camU, {
      uTexel: { value: new THREE.Vector2() }, uProjY: { value: 1 }, uAoRadius: { value: 1.1 },
      tFarShadow: { value: farRT.depthTexture }, uShadowMat: { value: shadowMat }, uSunDir: { value: new THREE.Vector3(0, 1, 0) },
      uPlayer: { value: new THREE.Vector3() }, uShadowOn: { value: 0 }, uNearSpan: { value: 40 }, uFarTexel: { value: 2 * FAR / FSZ },
      tTop: { value: topRT.depthTexture }, uTop: { value: new THREE.Vector4(0, 0, 0, 200) }, uTopSpan: { value: TOP },
    }));
    const brightMat = mk(BRIGHT_FS, { tColor: { value: main.texture }, tDepth: { value: main.depthTexture }, uTexel: { value: new THREE.Vector2() }, uExposure: { value: 1 } });
    const downMat = mk(DOWN_FS, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() } });
    const finalMat = mk((portable ? '' : '#define SHAFTS\n') + FINAL_FS, Object.assign({}, camU, {
      tColor: { value: main.texture }, tAO: { value: aoRT.texture },
      tB1: { value: bl[0].texture }, tB2: { value: bl[1].texture }, tB3: { value: bl[2].texture }, tB4: { value: bl[3].texture },
      uTexel: { value: new THREE.Vector2() }, uAoTexel: { value: new THREE.Vector2() },
      uDebug: { value: +((location.search.match(/fxdbg=(\d)/) || [])[1] || 0) }, uExposure: { value: 1.18 }, uBloom: { value: 0.07 }, uAoStrength: { value: 0.75 }, uSunShare: { value: 0 },
      uFogDensity: { value: 0.0011 }, uFogBase: { value: 0 }, uDay: { value: 1 }, uTime: { value: 0 }, uNight: { value: 0 }, uSkyOn: { value: 1 }, uSunUV: { value: new THREE.Vector4() },
      uFogColor: { value: new THREE.Color() }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunColor: { value: new THREE.Color(1, 0.9, 0.7) },
    }));

    let W = 0, H = 0, wasLite = false;
    const size = new THREE.Vector2();
    function resize() {
      renderer.getDrawingBufferSize(size);
      if (size.x === W && size.y === H) return;
      W = size.x; H = size.y;
      main.setSize(W, H);
      const hw = Math.max(1, W >> 1), hh = Math.max(1, H >> 1);
      aoRT.setSize(hw, hh);
      for (let i = 0; i < 4; i++) bl[i].setSize(Math.max(1, W >> (i + 2)), Math.max(1, H >> (i + 2)));
    }
    function pass(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(qScene, qCam); }

    function updateFarShadow(st) {
      const s = st.sunDir, moved = Math.hypot(st.player.x - farX, st.player.z - farZ) > FAR * 0.08;
      const turned = farSun.distanceToSquared(s) > 0.0004;
      // it draws the whole place once more, so only when something changed, or rarely; and not in the frame that also redraws the near shadow
      if (!(moved || turned || ++farFrame >= (window.__arriving ? 24 : 300))) return; if (renderer.shadowMap.needsUpdate && farWait++ < 5 && farX < 1e8) return; farWait = farFrame = 0;
      farX = st.player.x; farZ = st.player.z; farSun.copy(s);
      // snap the centre to whole texels so far shadows do not crawl as the player walks
      const texel = 2 * FAR / FSZ;
      farCam.up.set(0, 1, 0); if (Math.abs(s.y) > 0.98) farCam.up.set(0, 0, 1);
      farCam.position.set(0, 0, 0); farCam.lookAt(-s.x, -s.y, -s.z); farCam.updateMatrixWorld();
      const inv = farCam.matrixWorld.clone().invert();
      const c = new THREE.Vector3(st.player.x, st.player.y, st.player.z).applyMatrix4(inv);
      c.x = Math.round(c.x / texel) * texel; c.y = Math.round(c.y / texel) * texel;
      c.applyMatrix4(farCam.matrixWorld);
      farCam.position.copy(c).addScaledVector(s, 1200); farCam.updateMatrixWorld(); farCam.updateProjectionMatrix();
      shadowMat.multiplyMatrices(farCam.projectionMatrix, farCam.matrixWorldInverse);
      const sky = st.sky, skyVis = sky && sky.visible; if (sky) sky.visible = false; const nd = (window.__noDepth || []).filter((o) => o.visible); for (const o of nd) o.visible = false; // these move in their own shader, which the depth material does not know
      const om = scene.overrideMaterial, fg = scene.fog, bg = scene.background;
      scene.overrideMaterial = depthMat; scene.background = null;
      const su = renderer.shadowMap.needsUpdate; renderer.shadowMap.needsUpdate = false; renderer.setRenderTarget(farRT); renderer.clear(); renderer.render(scene, farCam); renderer.shadowMap.needsUpdate = su;
      scene.overrideMaterial = om; scene.fog = fg; scene.background = bg; if (sky) sky.visible = skyVis; for (const o of nd) o.visible = true;
    }

    // the middle of the picture from above, read back without waiting: __cover(x, z) is the height of the highest thing there, or -1e9. The camera asks it for roofs (game/camera.js)
    const CN = 64, CS = 22.4, coverRT = new THREE.WebGLRenderTarget(CN, CN, { depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false }), coverPx = new Uint8Array(CN * CN * 4); let cover = null, reading = false;
    const coverMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: topRT.depthTexture } }, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `varying vec2 v; uniform highp sampler2D t; void main() { highp float d = min(texture2D(t, 0.5 + (v - 0.5) * ${(CS / TOP).toFixed(5)}).r, 0.99999) * 255.0; gl_FragColor = vec4(floor(d) / 255.0, fract(d), 0.0, 1.0); }` });
    window.__cover = (x, z) => { if (!cover) return -1e9; const i = Math.floor((x - cover.x + CS) / (2 * CS) * CN), j = Math.floor((cover.z - z + CS) / (2 * CS) * CN); if (i < 0 || j < 0 || i >= CN || j >= CN) return -1e9; const o = (j * CN + i) * 4; return cover.y - (cover.px[o] + cover.px[o + 1] / 255) / 255 * 200; };
    function readCover(x, y, z) {
      if (reading) return; reading = true; pass(coverMat, coverRT);
      renderer.readRenderTargetPixelsAsync(coverRT, 0, 0, CN, CN, coverPx).then(() => { cover = { x, y, z, px: coverPx.slice() }; }).catch(() => {}).finally(() => { reading = false; });
    }

    function updateTop(st) {
      if (Math.hypot(st.player.x - topX, st.player.z - topZ) < 8 && topN++ % 240) return;
      topX = Math.round(st.player.x); topZ = Math.round(st.player.z); topN = 1; const y = st.player.y + 70;
      topCam.position.set(topX, y, topZ); topCam.lookAt(topX, y - 1, topZ); topCam.updateMatrixWorld(); topCam.updateProjectionMatrix();
      aoMat.uniforms.uTop.value.set(topX, y, topZ, 200);
      const off = [st.sky, st.people, ...(window.__noDepth || [])].filter((o) => o && o.visible), om = scene.overrideMaterial, bg = scene.background; for (const o of off) o.visible = false;
      scene.overrideMaterial = depthMat; scene.background = null; const su = renderer.shadowMap.needsUpdate; renderer.shadowMap.needsUpdate = false;
      renderer.setRenderTarget(topRT); renderer.clear(); renderer.render(scene, topCam);
      renderer.shadowMap.needsUpdate = su; scene.overrideMaterial = om; scene.background = bg; for (const o of off) o.visible = true;
      readCover(topX, y, topZ);
    }

    let fails = 0; const sv = new THREE.Vector3(), sv2 = new THREE.Vector3();
    return {
      enabled: true, main, again() { farX = topX = 1e9; }, // the next frame draws every pass
      render(st) {
        resize();
        const sunUp = st.sunDir.y > 0.03 && st.dayness > 0.05;
        // lite tier (set by street.js resPace when the lowest resolution is still too slow): no AO, far shadow or bloom passes
        const lite = !!window.__lowFx;
        if (sunUp && !lite) updateFarShadow(st);
        if (st.dayness > 0.05 && !lite) updateTop(st);
        camera.updateMatrixWorld();
        camU.uInvProj.value.copy(camera.projectionMatrixInverse);
        camU.uCamWorld.value.copy(camera.matrixWorld);
        const whole = window.__onlySeen && window.__onlySeen(scene, camera, st.player, st.nearSpan, st.sunDir); renderer.setRenderTarget(main); try { renderer.render(scene, camera); } finally { if (whole) whole(); }

        const eye = window.__eye, ex = (st.exposure || 1.18 + 0.14 * st.dayness) * (eye ? eye.k : 1);
        aoMat.uniforms.uTexel.value.set(1 / W, 1 / H);
        aoMat.uniforms.uProjY.value = camera.projectionMatrix.elements[5];
        aoMat.uniforms.uSunDir.value.copy(st.sunDir);
        aoMat.uniforms.uPlayer.value.set(st.player.x, st.player.y, st.player.z);
        aoMat.uniforms.uShadowOn.value = sunUp ? 1 : 0;
        aoMat.uniforms.uNearSpan.value = st.nearSpan;
        if (!lite) {
          pass(aoMat, aoRT);
          brightMat.uniforms.uTexel.value.set(1 / W, 1 / H); brightMat.uniforms.uExposure.value = ex;
          pass(brightMat, bl[0]);
          for (let i = 1; i < 4; i++) {
            downMat.uniforms.tSrc.value = bl[i - 1].texture;
            downMat.uniforms.uTexel.value.set(1 / bl[i - 1].width, 1 / bl[i - 1].height);
            pass(downMat, bl[i]);
          }
          wasLite = false;
        } else if (!wasLite) { // once: AO white (no occlusion, fully lit) so the final pass reads neutral values
          const cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha();
          renderer.setRenderTarget(aoRT); renderer.setClearColor(0xffffff, 1); renderer.clear(true, false, false);
          renderer.setClearColor(cc, ca); wasLite = true;
        }

        const u = finalMat.uniforms;
        u.uTexel.value.set(1 / W, 1 / H); u.uAoTexel.value.set(1 / aoRT.width, 1 / aoRT.height);
        u.uExposure.value = ex; u.uSunShare.value = sunUp && !lite ? 0.62 * st.dayness : 0; u.uBloom.value = lite ? 0 : 0.07;
        u.uFogDensity.value = st.fog.density; u.uFogBase.value = st.player.y - 20; u.uDay.value = st.dayness; u.uNight.value = eye ? eye.night : 0;
        u.uFogColor.value.copy(st.fog.color).convertLinearToSRGB();   // matches what Three's own fog used on screen
        u.uSunDir.value.copy(st.sunDir); u.uSunColor.value.copy(st.sunColor); u.uSkyOn.value = lite ? 0 : 1; u.uTime.value = st.t;
        { const v = sv.copy(st.sunDir).transformDirection(camera.matrixWorldInverse), f = Math.max(0, -v.z); sv2.copy(st.sunDir).multiplyScalar(1000).add(camera.position).project(camera); u.uSunUV.value.set(sv2.x * 0.5 + 0.5, sv2.y * 0.5 + 0.5, sunUp && !lite ? THREE.MathUtils.smoothstep(f, 0.35, 0.8) * st.dayness * (0.16 + 0.30 * Math.max(0, 1 - st.sunDir.y * 2)) : 0, W / H); }
        pass(finalMat, null);
      },
      fail(e) { if (++fails > 2) this.enabled = false; console.warn('postfx', e); },
    };
  } catch (e) { console.warn('postfx init', e); return null; }
};
})();

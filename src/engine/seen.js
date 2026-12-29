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

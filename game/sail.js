// Sailing: the player boards a fishing boat (shared/boat.js), steers it from the stern and lands anywhere along a shore or a quay.
// It names no place. window.__sail.berths lists where a boat waits: [id, x, z, heading, sabbath], sabbath = 1 where the boatmen are Jews and rest on it.
// What must not be sailed through, besides ground, quays and walls: window.__boat.placed (written by __boat.at) and window.__sail.ships, both [x, z, heading, length, width], and the `boats` of a town's kit.
// Heading as everywhere in the game: 0 looks to -z, and forward is (sin h, -cos h).
(() => { 'use strict';
const L = 4.2, SEAT = -2.95, DECK = 1.016, SIT = 0.45, DRAFT = 0.42, ROWERS = [1.6, -0.5], FULL = 3.5; // metres from the middle of the boat; FULL = the most a hull of this length can do, m/s
const S = window.__sail = { aboard: null, berths: [], ships: [], boats: new Map(), shore: null };
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), near = (x, z) => Math.hypot(x - p.x, z - p.z), sea = (x, z) => window.__seaAt(x, z);
const at = (b, d, s = 0) => [b.x + Math.sin(b.h) * d + Math.cos(b.h) * s, b.z - Math.cos(b.h) * d + Math.sin(b.h) * s]; // d metres toward the bow, s to the right

// ---------- where a boat can go ----------
const baked = (x, z) => { for (const c of window.__siteCols.values()) if (c.cols[0]?.t === 'g' && Math.hypot(x - c.x, z - c.z) < c.R) return true; return false; }; // there the walking grid calls all open water blocked
function dry(x, z) { // ground, quay or wall that a hull would touch
  const top = sea(x, z) - DRAFT, h = window.__regions.heightAt(x, z), f = window.__siteFloor(x, z);
  return h == null || h > top || (f != null && f > top) || (window.__siteHit(x, z, 0.1) && !baked(x, z));
}
const HULL = [[-L, 0], [-2, -1.1], [-2, 1.1], [0, -1.2], [0, 1.2], [2, -1.1], [2, 1.1], [L, 0]];
const inside = (x, z, [X, Z, h, l, w], m = 0.25) => { const u = x - X, v = z - Z; return Math.abs(u * Math.sin(h) - v * Math.cos(h)) < l / 2 + m && Math.abs(u * Math.cos(h) + v * Math.sin(h)) < w / 2 + m; };
const others = (b) => [...S.ships, ...(window.__boat.placed || []), ...Object.values(window.__villageKit || {}).flatMap((k) => (k.boats || []).map((q) => [q[0], q[1], Math.PI / 2 - q[2], 8.4, 2.3])), ...[...S.boats.values()].filter((o) => o !== b.self && o !== b).map((o) => [o.x, o.z, o.h, 2 * L, 2.3])].filter((o) => Math.hypot(o[0] - b.x, o[1] - b.z) < o[3] / 2 + L + 1);
function free(b) {
  const pts = HULL.map(([d, s]) => at(b, d, s)); if (pts.some(([x, z]) => dry(x, z))) return false;
  const me = [b.x, b.z, b.h, 2 * L, 2.3];
  return !others(b).some((o) => { if (pts.some(([x, z]) => inside(x, z, o))) return true;
    const q = { x: o[0], z: o[1], h: o[2] }; for (let k = -4; k <= 4; k++) if (inside(...at(q, k / 4 * o[3] / 2), me)) return true; return false; });
}
// is there no room for the oars on this side (-1 left, 1 right)
const tight = (b, s) => { const near = others(b); return ROWERS.some((seat) => [1.7, 2.4, 3.1].some((o) => { const [x, z] = at(b, seat - 0.5, s * o); return dry(x, z) || near.some((q) => inside(x, z, q)); })); };
// The nearest place beside the boat where a person can stand and walk on from. Some sites know their floors only round the player, so the player is put there for the question.
function standBy(b) {
  const w = sea(b.x, b.z), me = [p.x, p.y, p.z], ok = (x, z, y0) => { p.x = x; p.z = z; p.y = y0; const y = height(x, z, y0); return y > w - 0.55 && y < w + 2.4 && valid(x, z, y) ? y : null; }, all = [], add = (d, s, q) => { const [x, z] = at(b, d, s), y = ok(x, z, w + 1.5); if (y != null) all.push([q + (y < w ? 6 : 0), x, y, z]); }; // a dry place first
  for (const off of [1.6, 2.1, 2.7, 3.3]) for (let d = -4.5; d <= 4.5; d += 0.75) for (const s of [-1, 1]) add(d, s * off, off * 3 + Math.abs(d - SEAT));
  for (const e of [1, -1]) for (const o of [0.7, 1.4, 2.1]) for (const s of [0, -0.8, 0.8]) add(e * (L + o), s, 12 + o + Math.abs(s) + (e < 0 ? 0 : 3)); // or over the bow or the stern, as on a beach
  const inland = ([, x, y, z]) => { for (let k = 0; k < 16; k++) { let h = y; for (let r = 0.4; r < 40; r += 0.4) { const n = ok(x + Math.sin(k * 0.3927) * r, z - Math.cos(k * 0.3927) * r, h); if (n == null || Math.abs(n - h) > 0.5) break; h = n; if (h > w - 0.05 && r > 5) return true; } } return false; }; // not a ledge at the foot of a quay
  const best = all.sort((a, c) => a[0] - c[0]).filter((q, i, A) => !A.slice(0, i).some((o) => Math.hypot(o[1] - q[1], o[3] - q[3]) < 0.6)).slice(0, 10).find(inland);
  [p.x, p.y, p.z] = me; return best ? best.slice(1) : null;
}

// ---------- the boat on screen ----------
let oar = null, wake = null;
const shaft = (THREE) => { // one oar along +z from the hand to the blade, turning on the point where it rests
  const g = new THREE.CylinderGeometry(0.024, 0.028, 3, 6), P = g.attributes.position; g.rotateX(Math.PI / 2); g.translate(0, 0, 0.58); for (let i = 0; i < P.count; i++) if (P.getZ(i) > 1) P.setX(i, P.getX(i) * 0.6);
  const b = new THREE.BoxGeometry(0.15, 0.025, 0.62), out = new THREE.BufferGeometry(); b.translate(0, 0, 1.95); const pos = [], nor = [], idx = []; for (const q of [g, b]) { const o = pos.length / 3; pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array); for (const i of q.index.array) idx.push(i + o); }
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setIndex(idx); return out; };
// An unseen lid inside the hull, drawn after the boat and before the sea, so that no water shows in a boat that rolls
const lid = (THREE) => { const rim = [[4.05, 0], [3.6, 0.42], [3.2, 0.64], [2.8, 0.8], [2.4, 0.9], [2, 1], [1.2, 1.07], [0, 1.1]], half = [...rim, ...rim.slice(0, -1).reverse().map(([x, z]) => [-x, z])], out = new THREE.Shape(); half.forEach(([x, z], i) => (i ? out.lineTo(x, z) : out.moveTo(x, z))); [...half].reverse().forEach(([x, z]) => out.lineTo(x, -z));
  const g = new THREE.ShapeGeometry(out); g.rotateX(-Math.PI / 2); g.translate(0, 0.34, 0); return g; };
function build(b) {
  const THREE = window.THREE, g = new THREE.Group(), [wood, cloth] = window.__boat(THREE).map((m) => m.material), add = (i, mat) => { const m = new THREE.Mesh(window.__boat.part(THREE, i), mat); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  add(0, wood); add(1, cloth); b.furled = add(3, cloth); b.sail = add(5, cloth);
  oar ||= { geo: shaft(THREE), mat: new THREE.MeshStandardMaterial({ color: 0x8a6440, roughness: 0.85 }) }; b.oars = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(oar.geo, oar.mat); m.castShadow = true; g.add(m); return m; });
  oar.lid ||= lid(THREE); oar.none ||= new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }); b.lid = new THREE.Mesh(oar.lid, oar.none); b.lid.renderOrder = 1; g.add(b.lid); (window.__noDepth ||= []).push(b.lid);
  b.root = g; g.rotation.order = 'YXZ'; window.__scene.add(g);
}
function crew(b, on) { // two men at the oars; the player holds the steering oar. Josephus gives the boats of the lake crews of up to four (War 2.635)
  if (!on) { if (b.men) for (const n of b.men) { const i = crowd.indexOf(n); if (i >= 0) crowd.splice(i, 1); } b.men = null; return; }
  b.men ||= ROWERS.map((_, i) => ({ id: 940 + i + 2 * [...S.boats.values()].indexOf(b), kind: 'local', home: [b.x, b.z], path: null, index: 0, phase: 0, angle: 0, look: 0, wave: 0, wait: 1e9, vx: 0, vz: 0, gait: 0, grace: 0, s: 0.98, pace: 1, cool: 1e9, stuck: 0, color: [0xa88a5c, 0x8a7a5e][i], talk: 0, chat: 0, buddy: null, appearance: [9, 8][i], combat: 'boat', rider: true, house: { sit: 0.41, act: 'row', far: 0.42, up: 0.8, lean: 0 } }));
  for (const n of b.men) if (!crowd.includes(n)) crowd.push(n);
}
const bob = (b, t) => 0.028 * Math.sin(t * 1.3 + b.x * 0.01) + 0.014 * Math.sin(t * 2.1);
const lift = (b) => sea(b.x, b.z) + bob(b, time);
function show(b, dt) {
  if (!b.root) build(b); const g = b.root, turn = deltaTurn(b.seen ?? b.h, b.h); b.seen = Math.abs(turn) > 0.5 || b.seen == null ? b.h : b.seen + turn * (1 - Math.exp(-dt * 14));
  let x = b.x, z = b.z; if (S.aboard === b && !b.hop) { x = p.x - Math.sin(b.seen) * SEAT; z = p.z + Math.cos(b.seen) * SEAT; } // the player is drawn between two steps of the world, and the boat goes with the player
  g.position.set(x, lift(b), z); g.rotation.set(0.012 * Math.sin(time * 1.7 + 1) + 0.09 * b.heel, Math.PI / 2 - b.seen, 0.012 * Math.sin(time * 1.1) + 0.01 * b.v);
  const up = b.up, s = Math.max(0.04, up); b.sail.visible = up > 0.04; b.furled.visible = !b.sail.visible; b.sail.scale.set(0.45 + 0.55 * b.fill, s, 1); b.sail.position.set(0.42 * (1 - b.sail.scale.x), 4.28 * (1 - s), 0);
  if (t0(b)) b.no = S.aboard === b && !b.hop && !b.cast ? [tight(b, -1), tight(b, 1)] : [true, true]; for (const j of [0, 1]) b.trails[j] += cl((b.no[j] ? 1 : 0) - b.trails[j], -dt * 1.2, dt * 1.6); // where there is no room the oars trail along the hull
  // the stroke: arms out toward the stern with the blade behind the rower, the pull through the water, then back above it
  const q = b.stroke % 1, pull = q < 0.45, k = pull ? q / 0.45 : 1 - (q - 0.45) / 0.55, e = k * k * (3 - 2 * k), w = b.row, far = 0.42 + w * (0.2 - 0.42 * e), aft = b.trails, wet = pull ? Math.sin(Math.PI * Math.min(1, k * 1.15 + 0.05)) ** 0.4 : 0, dip = 0.1 + 0.29 * wet * w, sx = (far - 0.42) / 0.92, sy = -dip, THREE = window.THREE; g.updateMatrixWorld();
  ROWERS.forEach((seat, i) => { for (const [j, side] of [[0, -1], [1, 1]]) { const m = b.oars[i * 2 + j], u = aft[j] * aft[j] * (3 - 2 * aft[j]), a = Math.asin(sx) * (1 - u) - 1.36 * u, sz = side * Math.cos(a), sx1 = Math.sin(a); m.position.set(seat - 0.42, 0.74, side * 1.12); m.quaternion.setFromUnitVectors(V.a.set(0, 0, 1), V.b.set(sx1, sy, sz).normalize()); }
    const n = b.men && b.men[i]; if (n) { V.a.set(seat, 0.115, 0).applyMatrix4(g.matrixWorld); n.x = V.a.x; n.z = V.a.z; n.y = n.visualY = V.a.y; n.angle = b.seen + Math.PI; Object.assign(n.house, { act: aft[0] + aft[1] > 1 ? 'rest' : 'row', far, up: 0.625 + 0.92 * dip, lean: w * (0.34 - 0.62 * e) }); } });
}
const V = {}, t0 = (b) => { const n = performance.now(); if (n - (b.asked || 0) < 250) return false; b.asked = n; return true; };
// the wake: a widening band of broken water behind the stern
function foam(b, t) {
  const THREE = window.THREE, N = 48; if (!wake) { const g = new THREE.BufferGeometry(), idx = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 9), 3)); g.setAttribute('a', new THREE.BufferAttribute(new Float32Array(N * 9), 3)); for (let i = 0; i + 1 < N; i++) for (const k of [0, 1]) { const o = i * 3 + k; idx.push(o, o + 3, o + 1, o + 1, o + 3, o + 4); } g.setIndex(idx);
    wake = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uDay: { value: 1 } }, vertexShader: 'attribute vec3 a; varying vec3 v; varying vec2 w; void main(){ v = a; w = position.xz; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uT, uDay; varying vec3 v; varying vec2 w; float h(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main(){ float e = abs(v.x + 0.12 * (n(w * 1.7) - 0.5)), q = 0.6 * n(w * 3.0 + uT * 0.2) + 0.4 * n(w * 8.0 - uT * 0.3), s = smoothstep(0.35, 0.8, q + 0.35 * smoothstep(0.45, 0.85, e) - 0.25 * v.y) * smoothstep(0.95, 0.6, e) * smoothstep(0.0, 0.03, v.y); gl_FragColor = vec4(vec3(0.9, 0.93, 0.92) * (0.12 + 0.88 * uDay), s * v.z * (1.0 - v.y) * 0.6); }` }));
    wake.frustumCulled = false; wake.renderOrder = 3; wake.matrixAutoUpdate = false; window.__scene.add(wake); (window.__noDepth ||= []).push(wake); }
  wake.visible = !!b; if (!b) return; const T = b.trail ||= [], tip = at({ x: b.root.position.x, z: b.root.position.z, h: b.seen }, -L + 0.3), last = T[0];
  if (!last || Math.hypot(tip[0] - last[0], tip[1] - last[1]) > 0.7) { T.unshift([...tip, b.seen, t, cl(b.v / 2.4, 0, 1)]); if (T.length > N - 1) T.pop(); }
  const P = wake.geometry.attributes.position, A = wake.geometry.attributes.a, y = sea(b.x, b.z) + 0.035;
  for (let i = 0; i < N; i++) { const q = i ? T[Math.min(i, T.length) - 1] : [...tip, b.seen, t, cl(b.v / 2.4, 0, 1)], age = cl((t - q[3]) / 11, 0, 1), r = 0.45 + 2.3 * age, c = Math.cos(q[2]), s = Math.sin(q[2]); for (const k of [-1, 0, 1]) { P.setXYZ(i * 3 + k + 1, q[0] + c * r * k, y, q[1] + s * r * k); A.setXYZ(i * 3 + k + 1, k, i > T.length ? 1 : age, Math.abs(q[4])); } }
  P.needsUpdate = A.needsUpdate = true;
}

// ---------- going aboard, sailing, landing ----------
const seat = (b) => { const [x, z] = at(b, SEAT); return [x, lift(b) + DECK - SIT, z]; };
// the way between the shore and the seat at the stern: along the side, past the rowers and the mast, when it leads over the bow
function hop(b, spot, ashore) {
  const u = spot[0] - b.x, v = spot[2] - b.z, d = cl(u * Math.sin(b.h) - v * Math.cos(b.h), -L + 0.9, L - 0.9), side = u * Math.cos(b.h) + v * Math.sin(b.h) < 0 ? -0.78 : 0.78, y = lift(b) + 0.45, mid = Math.abs(d - SEAT) > 2.2 ? [d, SEAT + 0.8].map((k) => { const [x, z] = at(b, k, side); return [x, y, z]; }) : [], way = [spot, ...mid, seat(b)]; if (ashore) way.reverse();
  const run = [0]; for (let i = 1; i < way.length; i++) run.push(run[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][2] - way[i - 1][2])); b.hop = { way, run, ashore, t: 0, long: Math.max(1.1, run.at(-1) / 2.2), h: p.heading };
}
function board(b) {
  if (b.sabbath && typeof sabbathNow === 'function' && sabbathNow()) { toast('שבת היום. בשבת הסירות נשארות קשורות.'); return; }
  if (tour) stopTour(); endChat(); clearInput(); S.aboard = b; S.wish = null; S.shore = [p.x, p.y, p.z]; S.view = [distance, pitch]; b.v = 0; hop(b, S.shore, false); p.pace = p.gait = 0; p.vy = 0; distance = innerWidth < innerHeight ? 13 : 11; $('ride').hidden = true;
  toast('הפלגה · קדימה כדי לצאת, לצדדים כדי לפנות. כשהרוח נושבת מאחור נפתח המפרש.');
}
function land(b, spot) { b.v = 0; hop(b, spot, true); p.house = null; }
function leave(b, moved) { // moved: something else took the player away (the map, a story)
  S.aboard = null; b.hop = b.cast = null; b.v = b.row = b.heel = 0; p.house = null; p.vy = 0; [distance, pitch] = S.view; if (moved) S.boats.delete(b.id), hide(b); else S.shore = null;
}
function hide(b) { crew(b, false); if (b.root) { window.__scene.remove(b.root); window.__noDepth = window.__noDepth.filter((o) => o !== b.lid); b.root = null; } }
S.leave = () => S.aboard && leave(S.aboard, false);
S.move = (dt) => { // in place of the walk (core/motion.js), one step of the world
  const b = S.aboard; if (S.was && Math.hypot(p.x - S.was[0], p.z - S.was[1]) > 3) { S.was = null; leave(b, true); return false; }
  const turnBy = (down('KeyE') - down('KeyQ')) * 0.91 + pad.lookX * 1.32; yaw += turnBy * dt * 1.91; pitch = cl(pitch - dt * pad.lookY * 1.64, -1.12, 1.14);
  if (b.hop) {
    const h = b.hop, k = Math.min(1, h.t += dt / h.long), last = h.run.length - 1, D = k * k * (3 - 2 * k) * h.run[last]; let i = 1; while (i < last && D > h.run[i]) i++; const A = h.way[i - 1], B = h.way[i], e = (D - h.run[i - 1]) / Math.max(0.01, h.run[i] - h.run[i - 1]), step = last === 1 || i === (h.ashore ? last : 1); // the step between the boat and the shore
    p.x = A[0] + (B[0] - A[0]) * e; p.z = A[2] + (B[2] - A[2]) * e; p.y = A[1] + (B[1] - A[1]) * e + (step ? 0.35 * Math.sin(Math.PI * e) : 0); S.was = [p.x, p.z]; p.gait = k < 1 ? 0.5 : 0; p.phase += dt * 5;
    p.heading += deltaTurn(p.heading, !h.ashore && i === last ? b.h : Math.atan2(B[0] - A[0], A[2] - B[2])) * Math.min(1, dt * 7);
    if (k < 1) return true; b.hop = null; if (h.ashore) { S.was = null; p.y = height(p.x, p.z, p.y); leave(b); return true; }
    const u = S.shore[0] - b.x, v = S.shore[2] - b.z, along = u * Math.sin(b.h) - v * Math.cos(b.h), end = Math.abs(along) > L; b.cast = { along: end ? -Math.sign(along) : 0, side: end ? 0 : u * Math.cos(b.h) + v * Math.sin(b.h) > 0 ? -1 : 1, left: 3.4 };
  }
  if (b.cast) { // the men push her off from the quay before anyone rows, for boats lie bow to stern there
    const c = b.cast, step = Math.min(c.left, dt * (0.25 + 0.75 * Math.min(1, (3.6 - c.left) * 1.2, c.left * 1.5))), [x, z] = at(b, c.along * step, c.side * step), q = { self: b, x, z, h: b.h }; c.left -= step;
    if (c.left < 0.01 || !free(q)) b.cast = null; else { b.x = x; b.z = z; } }
  const a = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') + dx + pad.x, f = down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown') + dz + pad.y, k = Math.min(1, Math.hypot(a, f)), go = k > 0.12 && !b.cast, hard = running || down('ShiftLeft', 'ShiftRight') || pad.dash;
  const ahead = go && f > 0 && Math.abs(Math.atan2(a, f)) < 0.125; b.course = !ahead ? null : b.course == null || drag || turnBy || !autoLook ? yaw : b.course; // straight on: the way the player looked, for the camera itself goes back behind the boat
  const want = go ? deltaTurn(b.h, ahead ? b.course : yaw + Math.atan2(a, f)) : 0, astern = go && f < 0 && Math.abs(want) > 2.5 && b.v < 0.6;
  const wind = window.__wind || { x: 0, z: 1, speed: 2 }, tail = Math.sin(b.h) * wind.x - Math.cos(b.h) * wind.z, side = Math.cos(b.h) * wind.x + Math.sin(b.h) * wind.z; // how much of the wind comes from behind, and from the left
  const set = go && !astern && wind.speed > 1.5 && tail > (b.set ? -0.05 : 0.12) && b.v > (b.set ? 0 : 0.8); b.set = set; b.up += cl((set ? 1 : 0) - b.up, -dt * 0.7, dt * 0.45); b.fill += ((set ? cl(0.35 + 0.65 * tail, 0, 1) : 0) - b.fill) * Math.min(1, dt * 1.5);
  const oars = hard ? 2.3 : 1.6, blown = b.up * wind.speed * (0.3 + 0.5 * Math.max(0, tail)), rowing = go && (b.up < 0.6 || hard || blown < 2), to = !go ? 0 : astern ? -0.8 : Math.min(FULL, rowing ? Math.max(oars, blown + oars * 0.45) : blown) * k * (0.45 + 0.55 * Math.max(0, Math.cos(want)));
  b.v += (to - b.v) * (1 - Math.exp(-dt * (go ? 0.6 : 0.3))); if (!go && Math.abs(b.v) < 0.03) b.v = 0;
  b.row += ((rowing ? 1 : 0) - b.row) * Math.min(1, dt * 3); const s0 = b.stroke; b.stroke += (astern ? -1 : 1) * dt * b.row * (hard ? 0.62 : 0.45); if (rowing && Math.floor(s0 + 0.95) !== Math.floor(b.stroke + 0.95)) splash(b);
  const rate = go && !astern ? cl(want * 1.2, -1, 1) * (0.16 + 0.22 * cl(b.v / 2, 0, 1)) : 0; b.turn += (rate - b.turn) * (1 - Math.exp(-dt * 2)); b.heel += (cl(side * b.up * wind.speed * 0.2, -1, 1) - b.heel) * Math.min(1, dt);
  const next = { self: b, x: b.x + Math.sin(b.h) * b.v * dt, z: b.z - Math.cos(b.h) * b.v * dt, h: b.h + b.turn * dt }; let ok = free(next);
  if (!ok) { // it touches: turn without going, go without turning, or be pushed gently off what it touches
    const x = b.x, z = b.z, tries = [{ self: b, x: next.x, z: next.z, h: b.h }, { self: b, x, z, h: next.h }]; for (const r of [0.02, 0.08, 0.25, 0.6]) for (let i = 0; i < 12; i++) tries.push({ self: b, x: x + Math.sin(i * 0.5236) * r, z: z + Math.cos(i * 0.5236) * r, h: go ? next.h : b.h });
    const q = tries.find(free); b.v *= Math.exp(-dt * 6); if (q) { b.x += cl(q.x - x, -dt * 0.6, dt * 0.6); b.z += cl(q.z - z, -dt * 0.6, dt * 0.6); b.h = q.h; } }
  else { b.x = next.x; b.z = next.z; b.h = next.h; }
  [p.x, p.y, p.z] = seat(b); p.heading = b.h; p.house = { sit: SIT, act: 'helm' }; p.vy = p.pace = p.gait = p.grade = p.bank = 0; S.was = [p.x, p.z];
  followMovement(dt, go && !astern, drag || turnBy || pad.lookY); integrateEffects(dt); updatePlace(); return true;
};
function splash(b) { for (const seat of ROWERS) for (const s of [-1, 1]) { const [x, z] = at(b, seat - 0.9, s * 3.05), y = sea(x, z); for (let i = 0; i < 4; i++) particles.push({ x: x + Math.random() * 0.3, y: y + 0.03, z: z + Math.random() * 0.3, vx: Math.random() * 0.8 - 0.4, vy: 0.5 + Math.random() * 1.1, vz: Math.random() * 0.8 - 0.4, r: 0.008 + Math.random() * 0.012, water: true, life: 0.35 }); } if (typeof hoofSound === 'function') { hoofSound(-1, 'water', 0, false, { pace: 0.4 }); hoofSound(1, 'water', 0.05, false, { pace: 0.4 }); } }
// for the camera: is this point in the open (over water the ground rule of a walker does not hold)
S.open = (x, z, y) => { const h = window.__regions.heightAt(x, z), f = window.__siteFloor(x, z), top = Math.max(h ?? -1e9, f ?? -1e9), w = sea(x, z); return top < w - 0.4 ? y > w + 0.3 : valid(x, z, y - 0.37, 0.14) && y >= height(x, z, p.y) + 0.16; };

// ---------- the button, and the boats that wait ----------
let spot = null, spotAt = 0; const room = window.__room, extra0 = room.extra;
room.extra = () => { const b = S.aboard, now = performance.now();
  if (b) { if (b.hop || Math.abs(b.v) > 1.3) return null; if (now - spotAt > 300) { spotAt = now; spot = standBy(b); } const q = spot; return q && { label: 'ירידה לחוף', run: () => land(b, q) }; }
  const e = extra0 && extra0(); if (e) return e;
  for (const o of S.boats.values()) { const c = Math.cos(o.h), s = Math.sin(o.h), u = p.x - o.x, v = p.z - o.z, d = cl(u * s - v * c, -L, L); if (o.root && Math.hypot(u - s * d, v + c * d) < 3.6 && Math.abs(p.y - sea(o.x, o.z)) < 2.8) return { label: 'הפלגה בסירה', run: () => board(o) }; }
  return null; };
const ride0 = toggleRide; toggleRide = function () { if (S.aboard) { toast('קודם יורדים לחוף.'); return; } return ride0(); }; $('ride').onclick = () => toggleRide();
let last = 0, look = 0, wished = 0, shut = false;
(window.__frameFX ||= []).push((t, camera, player, dayness) => {
  if (!window.__regions || !window.__boat || !window.__siteCols) return; V.a ||= new window.THREE.Vector3(); V.b ||= new window.THREE.Vector3(); const dt = cl(t - last, 0, 0.1); last = t;
  if (S.wish && (!window.__arriving && shut || performance.now() - wished > 700)) { wished = performance.now(); if ((S.beside(S.wish) || S.tries++ > 20) && !window.__arriving) S.wish = null; shut = window.__arriving; } // behind the curtain, as soon as the floors are known
  const b = S.aboard; if (b && S.was && near(...S.was) > 60) { S.was = null; leave(b, true); }
  if (t - look > 0.5 || t < look) { look = t; for (const [id, x, z, h, sabbath] of S.berths) { const o = S.boats.get(id), d = near(x, z); if (d < 700 && (!o || o !== b && near(o.x, o.z) > 700)) { if (o) hide(o); S.boats.set(id, { id, x, z, h, sabbath, v: 0, turn: 0, up: 0, fill: 0, heel: 0, row: 0, stroke: 0, trails: [1, 1], no: [true, true] }); } } }
  for (const o of S.boats.values()) { const d = near(o.x, o.z); if (d > 900) { if (o.root) hide(o); continue; } crew(o, d < 70 && !(window.__room && window.__room.on)); show(o, dt); } // the men first: show() gives them their place
  if (b || wake) foam(S.aboard, t); if (wake && wake.visible) { wake.material.uniforms.uT.value = t % 3600; wake.material.uniforms.uDay.value = dayness; }
});
// direct links: #sail-<id> opens the game beside the boat that waits there
S.go = (id) => { const q = S.berths.find((b) => b[0] === id); if (!q) return; let n = 0; window.__linkWait = true;
  const go = () => { const sites = window.__landSites || []; if (!sites.length || !window.travelLand) { if (n++ < 240) setTimeout(go, 250); else window.__linkWait = false; return; }
    const lat = 31.7781 + (q[1] - 6) / 111000, lon = 35.2354 + (q[2] - 25) / 94370, s = sites.reduce((a, c) => (Math.hypot(c.lat - lat, c.lon - lon) < Math.hypot(a.lat - lat, a.lon - lon) ? c : a)); chooseTime(600); travelLand(s.he, lat, lon); window.__linkWait = false; S.wish = id; S.tries = 0; }; go(); };
S.beside = (id) => { const q = S.berths.find((b) => b[0] === id), b = q && near(q[1], q[2]) < 90 && { x: q[1], z: q[2], h: q[3] }, s = b && standBy(b); if (!s) return false; [p.x, p.y, p.z] = s; yaw = p.heading = Math.atan2(b.x - p.x, p.z - b.z); return true; };
Object.assign(S, { free, standBy, board, land, dry });
})();
// Where a boat waits for the player: [name, x, z, heading, 1 = its men are Jews and do not sail on the Sabbath]. Found on the built game: water deep enough under the whole hull,
// no other boat in the way, and a place to stand beside it. Quays and moles where the game has them, otherwise the beach, where one wades to the boat.
// Harbours are known at Caesarea, Dora, Ptolemais, Magdala, Capernaum, Tiberias, Gergesa and below Hippos, and Josephus speaks of boats on the Dead Sea (War 4.439, 4.481).
// The exact spots, and boats at Sycaminum, En Gedi, Ein Feshkha and the shore below Bethsaida, are guesses.
__sail.berths = [
  ['caesarea', 80350.6, -32455.6, 2.112, 0],
  ['ptolemais', 126664.5, -14782.5, 1.823, 0],
  ['dora', 92951.1, -30084.8, 1.9, 0],
  ['sycaminum', 116084.5, -26513.5, 1.309, 1],
  ['magdala', 116236.2, 26550.4, 1.571, 1],
  ['tiberias', 111900.5, 29118, 1.309, 1],
  ['capernaum', 122372.5, 32198, 2.356, 1],
  ['bethsaida', 124000, 37033.5, 0, 1],
  ['gergesa', 116034.4, 38706.3, 1.309, 0],
  ['hippos', 110544.6, 38172.1, 1.047, 0],
  ['feshkha', -7045.2, 20705.5, 1.309, 1],
  ['engedi', -35259.9, 15180.5, 2.356, 1]
];
// What stands in the water and is only drawn, so that nothing else knows of it: [x, z, heading, length, width]
__sail.ships = [
  ...[[80333.4,-32469.5,2.112,24,7.2],[80370.9,-32446.5,5.254,21,6.3],[80395.8,-32429.6,2.112,11,2.9],[80407.8,-32422.4,2.112,10,2.6],[80422.4,-32415.7,2.112,19,5.7],[80365.8,-32546.6,5.254,22,6.6],[80392.5,-32532.9,2.112,10,2.6],[80320.1,-32539.8,3.683,20,6.0],[80404.7,-32699.2,0.14,26,7.8],[80413.6,-32746.2,3.466,22,6.6],[80434.7,-32785.4,0.601,30,9.0],[80457.4,-32818.2,0.73,12,3.1],[80498.3,-32857.7,0.828,25,7.5],[80544.6,-32888.6,1.192,20,6.0],[80569.7,-32897.8,1.354,11,2.9],[80633.0,-32897.8,1.737,24,7.2],[80676.4,-32881.7,2.134,28,8.4],[80522.0,-32665.0,2.771,12,3.1],[80612.0,-32615.0,3.971,11,2.9],[80647.0,-32730.0,0.571,13,3.4],[80552.0,-32755.0,2.071,27,8.1],[80832.0,-32787.0,4.271,24,7.2],[80784.0,-32809.0,0,6.4,6.4],[80797.0,-32819.0,0,6.4,6.4],[80808.0,-32831.0,0,6.4,6.4],[80757.0,-32758.0,0,6.4,6.4],[80769.0,-32747.0,0,6.4,6.4],[80778.0,-32734.0,0,6.4,6.4]], // the ships and the six pillars with statues at Caesarea (caesarea/build/gen.py)
  ...[[116309.7,26554.4,-2.479,10.8,3.4],[116303.4,26562.3,-2.459,10.6,3.4],[116297.2,26569.8,-2.446,10.1,3.4],[116291.4,26576.8,-2.438,9.2,3.4],[116286.2,26582.9,-2.432,8.1,3.4],[116281.7,26588.0,-2.422,6.7,3.4],[116278.1,26592.0,-2.391,5.2,3.4],[116275.4,26594.7,-2.294,3.7,3.4],[116273.4,26596.1,-1.956,2.4,3.4],[116272.0,26596.4,-1.571,1.8,3.4],[116270.9,26596.4,-1.571,1.6,3.4],[116269.8,26596.4,-1.571,1.7,3.4]], // the breakwater of Magdala (north/towns/magdala.py)
];

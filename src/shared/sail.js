// Sailing: the player boards any boat or ship that floats at a quay or a beach, steers it from the stern and lands anywhere along a shore.
// It names no place. window.__sail.berths lists where a fishing boat with its men waits: [id, x, z, heading, sabbath], sabbath = 1 where the boatmen are Jews and rest on it.
// S.moor(id, x, z, heading, kind, length, sabbath, open) puts a vessel in a harbour: 'boat' (shared/boat.js), 'coaster' or 'ship' (shared/ship.js). All that lie still are drawn together, a few draws for all of them;
// the nearest one and the one that sails are real objects with men on them. A ship too deep for the shore lowers its own small boat.
// What must not be sailed through, besides ground, quays, walls and other vessels: window.__boat.placed and window.__sail.ships, both [x, z, heading, length, width], and the `boats` of a town's kit.
// Heading as everywhere in the game: 0 looks to -z, and forward is (sin h, -cos h).
(() => { 'use strict';
const S = window.__sail = { aboard: null, berths: [], ships: [], boats: new Map(), moored: new Map(), shore: null };
// half: from the middle to the bow; seat, floor: the steersman's place, along the boat and its height above the water; full: the most it can do, m/s; oars, wind: what rowing and the sail give; turn: at rest and at speed
const BOAT = { kind: 'boat', half: 4.2, wide: 2.3, seat: -2.95, floor: 0.566, sit: 0.45, draft: 0.42, full: 3.5, gain: 0.6, turn: [0.16, 0.22, 2], oars: [1.6, 2.3], wind: [0.3, 0.5], sets: 0.12, view: [13, 11], zoom: 18, tilt: null, reach: 2.45, high: 2.8, far: 900, scale: 1, beat: 1,
  row: { inb: 0.92, out: 2.26, y: 0.74, z: 1.12, up: 0.625, air: 0.1, wet: 0.39 }, men: [[1.6, 0, 0.115, 0.41], [-0.5, 0, 0.115, 0.41]] }, KIND = {}; // men: [along, side, floor, bench]; side 0 = one man with an oar in each hand
function kindOf(kind, len) { if (kind === 'boat') return BOAT; const id = kind + len; if (KIND[id]) return KIND[id]; const m = window.__ship(kind), k = len / m.L, big = kind === 'ship', deck = (x) => m.deck(x) * k, top = big ? m.poop[1] + 0.42 : m.deck(m.seat) + 0.39, pivot = m.deck(m.rows[0]) + m.port, out = big ? 5.3 : 2.75;
  return KIND[id] = { kind, model: m, scale: k, half: len / 2, wide: m.W * k, seat: m.seat * k, floor: top * k - 0.45, sit: 0.45, draft: big ? 1.1 : 0.55, full: big ? 5.2 : 4.2, gain: big ? 0.28 : 0.45, turn: big ? [0.07, 0.13, 3] : [0.12, 0.2, 2.5], oars: big ? [0.9, 1.3] : [1.4, 2], wind: big ? [0.42, 0.75] : [0.36, 0.62], sets: big ? -0.05 : 0.05, view: big ? [27, 24] : [16, 14], zoom: big ? 38 : 24, tilt: big ? -0.2 : null, reach: big ? 3.4 : 2.8, high: 3.6, far: big ? 2600 : 1600, beat: big ? 0.6 : 0.85, deck,
    row: { inb: m.inb, out, y: pivot, z: m.at(m.rows[0], pivot), up: m.port * k, air: Math.max(0.08, (pivot - 0.45) / out), wet: (pivot + 0.14) / (out * 0.95) }, men: m.rows.flatMap((x) => [-1, 1].map((e) => [x, e, m.deck(x), (big ? 0.39 : 0.39) * k])) }; }
const hullOf = (k) => k.pts ||= k === BOAT ? [[-4.2, 0], [-2, -1.1], [-2, 1.1], [0, -1.2], [0, 1.2], [2, -1.1], [2, 1.1], [4.2, 0]] : [-1, -0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8, 1].flatMap((t) => { const w = (1 - Math.abs(t) ** 2.6) ** 0.62 * k.wide * 0.46; return w < 0.1 ? [[t * k.half, 0]] : [[t * k.half, -w], [t * k.half, w]]; });
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), near = (x, z) => Math.hypot(x - p.x, z - p.z), sea = (x, z) => window.__seaAt(x, z);
const at = (b, d, s = 0) => [b.x + Math.sin(b.h) * d + Math.cos(b.h) * s, b.z - Math.cos(b.h) * d + Math.sin(b.h) * s]; // d metres toward the bow, s to the right

// ---------- where a boat can go ----------
const baked = (x, z) => { for (const c of window.__siteCols.values()) if (c.cols[0]?.t === 'g' && Math.hypot(x - c.x, z - c.z) < c.R) return true; return false; }; // there the walking grid calls all open water blocked
function dry(x, z, draft = BOAT.draft) { // ground, quay or wall that a hull would touch
  const top = sea(x, z) - draft, h = window.__regions.heightAt(x, z); if (h == null || h > top) return true; for (const o of S.moored.values()) if (o.baked && inside(x, z, o.box, 0.4)) return false; const f = window.__siteFloor(x, z); // where a ship lay, the town may still know its deck
  return (f != null && f > top) || (window.__siteHit(x, z, 0.1) && !baked(x, z));
}
const inside = (x, z, [X, Z, h, l, w], m = 0.25) => { const u = x - X, v = z - Z; return Math.abs(u * Math.sin(h) - v * Math.cos(h)) < l / 2 + m && Math.abs(u * Math.cos(h) + v * Math.sin(h)) < w / 2 + m; };
const boxOf = (o) => [o.x, o.z, o.h, 2 * o.k.half, o.k.wide];
const others = (b, more = 0) => { const L = [], add = (o) => { if (Math.hypot(o[0] - b.x, o[1] - b.z) < o[3] / 2 + b.k.half + 1 + more) L.push(o); }; S.ships.forEach(add); (window.__boat.placed || []).forEach(add); for (const k of Object.values(window.__villageKit || {})) for (const q of k.boats || []) add([q[0], q[1], Math.PI / 2 - q[2], 8.4, 2.3]); for (const o of S.boats.values()) if (o !== b.self && o !== b) add(boxOf(o)); return L; };
function touch(b, all) { // how much of the hull touches something. all: count, otherwise stop at the first
  const pts = hullOf(b.k).map(([d, s]) => at(b, d, s)); let n = 0; for (const [x, z] of pts) if (dry(x, z, b.k.draft)) { n++; if (!all) return n; }
  const me = boxOf(b); for (const o of others(b)) { for (const [x, z] of pts) if (inside(x, z, o)) { n++; if (!all) return n; }
    const q = { x: o[0], z: o[1], h: o[2] }, m = Math.max(4, Math.ceil(o[3] / 3)); for (let k = -m; k <= m; k++) if (inside(...at(q, k / m * o[3] / 2), me)) { n++; if (!all) return n; } }
  return n; }
const free = (b) => !touch(b); // a vessel that lies hard against a quay is held by it at first: it may move as long as that does not get worse
const goes = (q, b) => { if (!b.held) return free(q); const n = touch(q, true); if (n > b.held) return false; b.held = n; return true; };
// is there no room for the oars on this side (-1 left, 1 right)
const tight = (b, s) => { const R = b.k.row, near = others(b, 4), out = R.out * b.k.scale; return b.k.men.some(([seat]) => [0.27, 0.6, 0.92].some((e) => { const [x, z] = at(b, seat * b.k.scale - 0.5, s * (R.z * b.k.scale + e * out * 0.95)); return dry(x, z) || near.some((q) => inside(x, z, q)); })); };
// The nearest place beside the boat where a person can stand and walk on from. Some sites know their floors only round the player, so the player is put there for the question.
function standBy(b) {
  const { half: L, wide, seat: SEAT } = b.k, W = wide / 2 - 1.15, w = sea(b.x, b.z), me = [p.x, p.y, p.z], ok = (x, z, y0) => { p.x = x; p.z = z; p.y = y0; const y = height(x, z, y0); return y > w - 0.55 && y < w + 2.4 && valid(x, z, y) ? y : null; }, all = [], add = (d, s, q) => { const [x, z] = at(b, d, s), y = ok(x, z, w + 1.5); if (y != null) all.push([q + (y < w ? 6 : 0), x, y, z]); }; // a dry place first
  for (const off of L > 9 ? [1.8, 3, 4.4] : [1.6, 2.1, 2.7, 3.3]) for (let d = -L - 0.3; d <= L + 0.3; d += L > 9 ? 1.5 : 0.75) for (const s of [-1, 1]) add(d, s * (off + W), off * 3 + Math.abs(d - SEAT) * (L > 9 ? 0.3 : 1));
  for (const e of [1, -1]) for (const o of [0.7, 1.4, 2.1]) for (const s of [0, -0.8, 0.8]) add(e * (L + o), s, 12 + o + Math.abs(s) + (e < 0 ? 0 : 3)); // or over the bow or the stern, as on a beach
  const inland = ([, x, y, z]) => { for (let k = 0; k < 16; k++) { let h = y; for (let r = 0.4; r < 40; r += 0.4) { const n = ok(x + Math.sin(k * 0.3927) * r, z - Math.cos(k * 0.3927) * r, h); if (n == null || Math.abs(n - h) > 0.5) break; h = n; if (h > w - 0.05 && r > 5) return true; } } return false; }; // not a ledge at the foot of a quay
  const best = all.sort((a, c) => a[0] - c[0]).filter((q, i, A) => !A.slice(0, i).some((o) => Math.hypot(o[1] - q[1], o[3] - q[3]) < 0.6)).slice(0, 10).find(inland);
  [p.x, p.y, p.z] = me; return best ? best.slice(1) : null;
}

// ---------- the boat on screen ----------
let wake = null; const sets = {}, one = () => { const T = window.THREE; return sets.wood ||= { wood: new T.MeshStandardMaterial({ color: 0x8a6440, roughness: 0.85 }), none: new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide }) }; };
const shaft = (THREE, inb, out, thick) => { // one oar along +z from the hand to the blade, turning on the point where it rests
  const len = inb + out - 0.18, z0 = -inb, g = new THREE.CylinderGeometry(0.024 * thick, 0.028 * thick, len, 6), P = g.attributes.position; g.rotateX(Math.PI / 2); g.translate(0, 0, z0 + len / 2); for (let i = 0; i < P.count; i++) if (P.getZ(i) > out * 0.5) P.setX(i, P.getX(i) * 0.6);
  const b = new THREE.BoxGeometry(0.15 * thick, 0.025 * thick, 0.62 * thick), o2 = new THREE.BufferGeometry(); b.translate(0, 0, out - 0.31 * thick); const pos = [], nor = [], idx = []; for (const q of [g, b]) { const o = pos.length / 3; pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array); for (const i of q.index.array) idx.push(i + o); }
  o2.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o2.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); o2.setIndex(idx); return o2; };
// An unseen lid inside the hull, drawn after the boat and before the sea, so that no water shows in a boat that rolls
const lid = (THREE) => { const rim = [[4.05, 0], [3.6, 0.42], [3.2, 0.64], [2.8, 0.8], [2.4, 0.9], [2, 1], [1.2, 1.07], [0, 1.1]], half = [...rim, ...rim.slice(0, -1).reverse().map(([x, z]) => [-x, z])], out = new THREE.Shape(); half.forEach(([x, z], i) => (i ? out.lineTo(x, z) : out.moveTo(x, z))); [...half].reverse().forEach(([x, z]) => out.lineTo(x, -z));
  const g = new THREE.ShapeGeometry(out); g.rotateX(-Math.PI / 2); g.translate(0, 0.34, 0); return g; };
function build(b) {
  const THREE = window.THREE, k = b.k, m = k.model, g = new THREE.Group(), [wood, cloth] = window.__boat(THREE).map((q) => q.material), own = one(), add = (geo, mat, to = g) => { const q = new THREE.Mesh(geo, mat); q.castShadow = q.receiveShadow = true; to.add(q); return q; };
  if (!m) { add(window.__boat.part(THREE, 0), wood); add(window.__boat.part(THREE, 1), cloth); b.furled = add(window.__boat.part(THREE, 3), cloth); b.sail = add(window.__boat.part(THREE, 5), cloth); b.lid = new THREE.Mesh(sets.lid ||= lid(THREE), own.none); b.lid.renderOrder = 1; g.add(b.lid); (window.__noDepth ||= []).push(b.lid); }
  else { add(m.part(THREE, 'hull'), wood); add(m.part(THREE, 'ropes'), cloth); const rig = b.rig = new THREE.Group(); rig.position.x = m.mast + 0.24; g.add(rig); add(m.part(THREE, 'yard'), wood, rig); b.furled = add(m.part(THREE, 'furled'), cloth, rig); b.sail = add(m.part(THREE, 'sail'), cloth, rig); b.rudders = [-1, 1].map((e) => { const q = add(m.part(THREE, 'rudder'), wood); q.position.set(m.rx, m.ry, e * m.rz); return q; }); }
  const geo = sets['oar ' + k.kind] ||= shaft(THREE, k.row.inb, k.row.out, k.kind === 'ship' ? 2 : k.kind === 'coaster' ? 1.2 : 1); b.oars = k.men.flatMap(([x, side], i) => (side ? [side] : [-1, 1]).map((e) => { const q = add(geo, own.wood); q.userData = { x, side: e, man: i }; return q; }));
  b.root = g; g.scale.setScalar(k.scale); g.rotation.order = 'YXZ'; window.__scene.add(g);
}
function crew(b, on) { // two men at the oars; the player holds the steering oar. Josephus gives the boats of the lake crews of up to four (War 2.635)
  if (!on) { if (b.men) for (const n of b.men) { const i = crowd.indexOf(n); if (i >= 0) crowd.splice(i, 1); } b.men = null; return; }
  b.men ||= b.k.men.map(([, , , bench], i) => ({ id: 940 + (S.men = (S.men || 0) + 1), kind: 'local', home: [b.x, b.z], path: null, index: 0, phase: 0, angle: 0, look: 0, wave: 0, wait: 1e9, vx: 0, vz: 0, gait: 0, grace: 0, s: 0.98, pace: 1, cool: 1e9, stuck: 0, color: [0xa88a5c, 0x8a7a5e, 0x9c7a58, 0x7e7462][i], talk: 0, chat: 0, buddy: null, appearance: [9, 8, 9, 8][i], combat: 'boat', rider: true, house: { sit: bench, act: 'row', far: 0.42, up: 0.8, lean: 0 } }));
  for (const n of b.men) if (!crowd.includes(n)) crowd.push(n);
}
const bob = (b, t) => (0.028 * Math.sin(t * 1.3 / Math.sqrt(b.k.scale) + b.x * 0.01) + 0.014 * Math.sin(t * 2.1)) * (b.k === BOAT ? 1 : 1.3);
const lift = (b) => sea(b.x, b.z) + bob(b, time);
function show(b, dt) {
  if (!b.root) build(b); const g = b.root, turn = deltaTurn(b.seen ?? b.h, b.h); b.seen = Math.abs(turn) > 0.5 || b.seen == null ? b.h : b.seen + turn * (1 - Math.exp(-dt * 14));
  let x = b.x, z = b.z; if (S.aboard === b && !b.hop) { x = p.x - Math.sin(b.seen) * b.k.seat; z = p.z + Math.cos(b.seen) * b.k.seat; } // the player is drawn between two steps of the world, and the boat goes with the player
  g.position.set(x, lift(b), z); { const q = b.k === BOAT ? 1 : 0.7; g.rotation.set(0.012 * q * Math.sin(time * 1.7 * q + 1 + b.z) + 0.09 * b.heel * q, Math.PI / 2 - b.seen, 0.012 * q * Math.sin(time * 1.1 * q) + 0.01 * b.v * q); }
  const up = b.up, s = Math.max(0.04, up); b.sail.visible = up > 0.04; b.furled.visible = !b.sail.visible; b.sail.scale.set(0.45 + 0.55 * b.fill, s, 1); if (b.rig) { b.sail.position.y = b.k.model.yard * (1 - s); b.rig.rotation.y = b.trim; for (const q of b.rudders) q.rotation.y = b.turn * 2.2; } else b.sail.position.set(0.42 * (1 - b.sail.scale.x), 4.28 * (1 - s), 0);
  if (t0(b)) b.no = S.aboard === b && !b.hop && !b.cast ? [tight(b, -1), tight(b, 1)] : [true, true]; for (const j of [0, 1]) b.trails[j] += cl((b.no[j] ? 1 : 0) - b.trails[j], -dt * 1.2, dt * 1.6); // where there is no room the oars trail along the hull
  // the stroke: arms out toward the stern with the blade behind the rower, the pull through the water, then back above it
  const R = b.k.row, k1 = b.k.scale, q = b.stroke % 1, pull = q < 0.45, k = pull ? q / 0.45 : 1 - (q - 0.45) / 0.55, e = k * k * (3 - 2 * k), w = b.row, far = 0.42 + w * (0.2 - 0.42 * e), aft = b.trails, wet = pull ? Math.sin(Math.PI * Math.min(1, k * 1.15 + 0.05)) ** 0.4 : 0, dip = R.air + (R.wet - R.air) * wet * w, sx = (far - 0.42) / (R.inb * k1), sy = -dip; g.updateMatrixWorld();
  for (const m of b.oars) { const { x, side } = m.userData, u = ((v) => v * v * (3 - 2 * v))(aft[side < 0 ? 0 : 1]), a = Math.asin(cl(sx, -1, 1)) * (1 - u) - 1.36 * u; m.position.set(x - 0.42 / k1, R.y, side * R.z); m.quaternion.setFromUnitVectors(V.a.set(0, 0, 1), V.b.set(Math.sin(a), sy, side * Math.cos(a)).normalize()); }
  if (b.men) b.k.men.forEach(([x, side, floor], i) => { const n = b.men[i]; V.a.set(x, floor, side * (R.z - R.inb * 0.95)).applyMatrix4(g.matrixWorld); if (!side) V.a.set(x, floor, 0).applyMatrix4(g.matrixWorld); n.x = V.a.x; n.z = V.a.z; n.y = n.visualY = V.a.y; n.angle = b.seen + Math.PI; const trail = side ? aft[side < 0 ? 0 : 1] : (aft[0] + aft[1]) / 2; Object.assign(n.house, { act: trail > 0.5 ? 'rest' : 'row', far, up: R.up + R.inb * k1 * dip, lean: w * (0.34 - 0.62 * e) }); });
}
const V = {}, t0 = (b) => { const n = performance.now(); if (n - (b.asked || 0) < 250) return false; b.asked = n; return true; };
// the wake: a widening band of broken water behind the stern
function foam(b, t) {
  const THREE = window.THREE, N = 48; if (!wake) { const g = new THREE.BufferGeometry(), idx = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 9), 3)); g.setAttribute('a', new THREE.BufferAttribute(new Float32Array(N * 9), 3)); for (let i = 0; i + 1 < N; i++) for (const k of [0, 1]) { const o = i * 3 + k; idx.push(o, o + 3, o + 1, o + 1, o + 3, o + 4); } g.setIndex(idx);
    wake = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uDay: { value: 1 } }, vertexShader: 'attribute vec3 a; varying vec3 v; varying vec2 w; void main(){ v = a; w = position.xz; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float uT, uDay; varying vec3 v; varying vec2 w; float h(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
        void main(){ float e = abs(v.x + 0.12 * (n(w * 1.7) - 0.5)), q = 0.6 * n(w * 3.0 + uT * 0.2) + 0.4 * n(w * 8.0 - uT * 0.3), s = smoothstep(0.35, 0.8, q + 0.35 * smoothstep(0.45, 0.85, e) - 0.25 * v.y) * smoothstep(0.95, 0.6, e) * smoothstep(0.0, 0.03, v.y); gl_FragColor = vec4(vec3(0.9, 0.93, 0.92) * (0.12 + 0.88 * uDay), s * v.z * (1.0 - v.y) * 0.6); }` }));
    wake.frustumCulled = false; wake.renderOrder = 3; wake.matrixAutoUpdate = false; window.__scene.add(wake); (window.__noDepth ||= []).push(wake); }
  wake.visible = !!b; if (!b) return; const T = b.trail ||= [], fat = b.k.wide / 2.3, tip = at({ x: b.root.position.x, z: b.root.position.z, h: b.seen }, -b.k.half * 0.93), last = T[0];
  if (!last || Math.hypot(tip[0] - last[0], tip[1] - last[1]) > 0.7 * Math.sqrt(fat)) { T.unshift([...tip, b.seen, t, cl(b.v / 2.4, 0, 1)]); if (T.length > N - 1) T.pop(); }
  const P = wake.geometry.attributes.position, A = wake.geometry.attributes.a, y = sea(b.x, b.z) + 0.035;
  for (let i = 0; i < N; i++) { const q = i ? T[Math.min(i, T.length) - 1] : [...tip, b.seen, t, cl(b.v / 2.4, 0, 1)], age = cl((t - q[3]) / 11, 0, 1), r = (0.45 + 2.3 * age) * fat ** 0.8, c = Math.cos(q[2]), s = Math.sin(q[2]); for (const k of [-1, 0, 1]) { P.setXYZ(i * 3 + k + 1, q[0] + c * r * k, y, q[1] + s * r * k); A.setXYZ(i * 3 + k + 1, k, i > T.length ? 1 : age, Math.abs(q[4])); } }
  P.needsUpdate = A.needsUpdate = true;
}

// ---------- going aboard, sailing, landing ----------
const seat = (b) => { const [x, z] = at(b, b.k.seat); return [x, lift(b) + b.k.floor, z]; };
// the way between the shore and the seat at the stern: along the side, past the rowers and the mast, when it leads over the bow
function hop(b, spot, ashore) {
  const K = b.k, L = K.half, SEAT = K.seat, u = spot[0] - b.x, v = spot[2] - b.z, side = u * Math.cos(b.h) + v * Math.sin(b.h) < 0 ? -1 : 1, w = lift(b), on = (d, s, y) => { const [x, z] = at(b, d, s); return [x, w + y, z]; }; let d = cl(u * Math.sin(b.h) - v * Math.cos(b.h), -L + 0.9, L - 0.9), mid;
  if (!K.model) mid = Math.abs(d - SEAT) > 2.2 ? [on(d, side * 0.78, 0.45), on(SEAT + 0.8, side * 0.78, 0.45)] : [];
  else { const m = K.model, k = K.scale, top = K.kind === 'ship' ? m.poop[0] * k : SEAT, front = top + 1.6, near = cl(d, front, L * 0.62), rail = (x) => m.at(x / k, m.rail(x / k)) * k, z = (x) => side * Math.min(rail(x) - 0.55, 2.2 * k); // over the rail, along the deck, and up the ladder to the steersman's bench
    mid = [on(near, side * rail(near), m.rail(near / k) * k + 0.05), on(near, z(near), K.deck(near)), ...(near > front + 0.5 ? [on(front, z(front), K.deck(front))] : []), ...(K.kind === 'ship' ? [on(top - 0.25, z(front), m.poop[1] * k), on(SEAT + 0.6, side * 0.5, m.poop[1] * k)] : [])]; }
  const way = [spot, ...mid, seat(b)]; if (ashore) way.reverse();
  const run = [0]; for (let i = 1; i < way.length; i++) run.push(run[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][2] - way[i - 1][2])); b.hop = { way, run, ashore, t: 0, long: Math.max(1.1, run.at(-1) / (K.model ? 2.7 : 2.2)), h: p.heading };
}
function board(b, from) { // from: the vessel the player comes from, when it is not the shore
  if (b.sabbath && typeof sabbathNow === 'function' && sabbathNow()) { toast('שבת היום. בשבת הסירות נשארות קשורות.'); return; }
  if (tour) stopTour(); endChat(); clearInput(); S.aboard = b; S.wish = null; if (from) from.v = from.row = 0; else { S.shore = [p.x, p.y, p.z]; S.view = [distance, pitch]; } S.off = [p.x, p.y, p.z]; if (from) { const [x, z] = at(from, cl((b.x - from.x) * Math.sin(from.h) - (b.z - from.z) * Math.cos(from.h), -from.k.half, from.k.half)); S.off = [x, p.y, z]; } b.v = 0; b.held = touch(b, true); S.was = null; p.house = null; hop(b, [p.x, p.y, p.z], false); p.pace = p.gait = 0; p.vy = 0; distance = b.k.view[innerWidth < innerHeight ? 0 : 1]; if (b.k.tilt != null) pitch = b.k.tilt; $('ride').hidden = true; if (from) return;
  toast('הפלגה · קדימה כדי לצאת, לצדדים כדי לפנות. כשהרוח נושבת מאחור נפתח המפרש.');
}
function land(b, spot) { b.v = 0; hop(b, spot, true); p.house = null; }
function leave(b, moved) { // moved: something else took the player away (the map, a story)
  S.aboard = null; b.hop = b.cast = null; b.v = b.row = b.heel = 0; p.house = null; p.vy = 0; [distance, pitch] = S.view; if (moved) S.boats.delete(b.id), hide(b), draw.stale = true; else S.shore = null;
}
function hide(b) { crew(b, false); if (b.root) { window.__scene.remove(b.root); window.__noDepth = (window.__noDepth || []).filter((o) => o !== b.lid); b.root = b.rig = b.trail = null; } }
S.leave = () => S.aboard && leave(S.aboard, false);
S.move = (dt) => { // in place of the walk (core/motion.js), one step of the world
  const b = S.aboard; if (S.was && Math.hypot(p.x - S.was[0], p.z - S.was[1]) > 3) { S.was = null; leave(b, true); return false; }
  const turnBy = (down('KeyE') - down('KeyQ')) * 0.91 + pad.lookX * 1.32; yaw += turnBy * dt * 1.91; pitch = cl(pitch - dt * pad.lookY * 1.64, -1.12, 1.14);
  if (b.hop) {
    const h = b.hop, k = Math.min(1, h.t += dt / h.long), last = h.run.length - 1, D = k * k * (3 - 2 * k) * h.run[last]; let i = 1; while (i < last && D > h.run[i]) i++; const A = h.way[i - 1], B = h.way[i], e = (D - h.run[i - 1]) / Math.max(0.01, h.run[i] - h.run[i - 1]), step = last === 1 || i === (h.ashore ? last : 1); // the step between the boat and the shore
    p.x = A[0] + (B[0] - A[0]) * e; p.z = A[2] + (B[2] - A[2]) * e; p.y = A[1] + (B[1] - A[1]) * e + (step ? 0.35 * Math.sin(Math.PI * e) : 0); S.was = [p.x, p.z]; p.gait = k < 1 ? 0.5 : 0; p.phase += dt * 5;
    p.heading += deltaTurn(p.heading, !h.ashore && i === last ? b.h : Math.atan2(B[0] - A[0], A[2] - B[2])) * Math.min(1, dt * 7);
    if (k < 1) return true; b.hop = null; if (h.ashore) { S.was = null; p.y = height(p.x, p.z, p.y); leave(b); return true; }
    const u = S.off[0] - b.x, v = S.off[2] - b.z, along = u * Math.sin(b.h) - v * Math.cos(b.h), end = Math.abs(along) > b.k.half; b.cast = { along: end ? -Math.sign(along) : 0, side: end ? 0 : u * Math.cos(b.h) + v * Math.sin(b.h) > 0 ? -1 : 1, left: 3.4 };
  }
  if (b.cast) { // the men push her off from the quay before anyone rows, for boats lie bow to stern there
    const c = b.cast, step = Math.min(c.left, dt * (0.25 + 0.75 * Math.min(1, (3.6 - c.left) * 1.2, c.left * 1.5))), [x, z] = at(b, c.along * step, c.side * step), q = { self: b, k: b.k, x, z, h: b.h }; c.left -= step;
    if (c.left < 0.01 || !goes(q, b)) b.cast = null; else { b.x = x; b.z = z; } }
  const a = down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') + dx + pad.x, f = down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown') + dz + pad.y, k = Math.min(1, Math.hypot(a, f)), go = k > 0.12 && !b.cast, hard = running || down('ShiftLeft', 'ShiftRight') || pad.dash;
  const ahead = go && f > 0 && Math.abs(Math.atan2(a, f)) < 0.125; b.course = !ahead ? null : b.course == null || drag || turnBy || !autoLook ? yaw : b.course; // straight on: the way the player looked, for the camera itself goes back behind the boat
  const want = go ? deltaTurn(b.h, ahead ? b.course : yaw + Math.atan2(a, f)) : 0, astern = go && f < 0 && Math.abs(want) > 2.5 && b.v < 0.6;
  const wind = window.__wind || { x: 0, z: 1, speed: 2 }, tail = Math.sin(b.h) * wind.x - Math.cos(b.h) * wind.z, side = Math.cos(b.h) * wind.x + Math.sin(b.h) * wind.z; // how much of the wind comes from behind, and from the left
  const set = go && !astern && wind.speed > 1.5 && tail > b.k.sets - (b.set ? 0.17 : 0) && b.v > (b.set ? 0 : 0.5 * b.k.oars[0]); b.trim += (cl(-0.5 * Math.atan2(side, Math.max(0.15, tail)), -0.6, 0.6) * b.up - b.trim) * Math.min(1, dt * 0.8); b.set = set; b.up += cl((set ? 1 : 0) - b.up, -dt * 0.7, dt * 0.45); b.fill += ((set ? cl(0.35 + 0.65 * tail, 0, 1) : 0) - b.fill) * Math.min(1, dt * 1.5);
  const oars = b.k.oars[hard ? 1 : 0], blown = b.up * wind.speed * (b.k.wind[0] + b.k.wind[1] * Math.max(0, tail)), rowing = go && (b.up < 0.6 || hard || blown < 2), to = !go ? 0 : astern ? -0.5 * b.k.oars[0] : Math.min(b.k.full, rowing ? Math.max(oars, blown + oars * 0.45) : blown) * k * (0.45 + 0.55 * Math.max(0, Math.cos(want)));
  b.v += (to - b.v) * (1 - Math.exp(-dt * (go ? b.k.gain : b.k.gain / 2))); if (!go && Math.abs(b.v) < 0.03) b.v = 0;
  b.row += ((rowing ? 1 : 0) - b.row) * Math.min(1, dt * 3); const s0 = b.stroke; b.stroke += (astern ? -1 : 1) * dt * b.row * (hard ? 0.62 : 0.45) * b.k.beat; if (rowing && Math.floor(s0 + 0.95) !== Math.floor(b.stroke + 0.95)) splash(b);
  const rate = go && !astern ? cl(want * 1.2, -1, 1) * (b.k.turn[0] + b.k.turn[1] * cl(b.v / b.k.turn[2], 0, 1)) : 0; b.turn += (rate - b.turn) * (1 - Math.exp(-dt * (b.k.model ? 1.2 : 2))); b.heel += (cl(side * b.up * wind.speed * 0.2, -1, 1) - b.heel) * Math.min(1, dt);
  const next = { self: b, x: b.x + Math.sin(b.h) * b.v * dt, z: b.z - Math.cos(b.h) * b.v * dt, h: b.h + b.turn * dt }; const ok = goes(Object.assign(next, { k: b.k }), b);
  if (!ok) { // it touches: turn without going, go without turning, or be pushed gently off what it touches
    const x = b.x, z = b.z, tries = [{ self: b, k: b.k, x: next.x, z: next.z, h: b.h }, { self: b, k: b.k, x, z, h: next.h }]; for (const r of [0.02, 0.08, 0.25, 0.6]) for (let i = 0; i < 12; i++) tries.push({ self: b, k: b.k, x: x + Math.sin(i * 0.5236) * r, z: z + Math.cos(i * 0.5236) * r, h: go ? next.h : b.h });
    const q = tries.find((o) => goes(o, b)); b.v *= Math.exp(-dt * 6); if (q) { b.x += cl(q.x - x, -dt * 0.6, dt * 0.6); b.z += cl(q.z - z, -dt * 0.6, dt * 0.6); b.h = q.h; } }
  else { b.x = next.x; b.z = next.z; b.h = next.h; }
  [p.x, p.y, p.z] = seat(b); p.heading = b.h; p.house = { sit: b.k.sit, act: 'helm' }; p.vy = p.pace = p.gait = p.grade = p.bank = 0; S.was = [p.x, p.z];
  followMovement(dt, go && !astern, drag || turnBy || pad.lookY); integrateEffects(dt); updatePlace(); return true;
};
function splash(b) { const K = b.k, out = (K.row.z + K.row.out * 0.86) * K.scale; for (const [x0] of K.men.filter((q) => q[1] <= 0)) for (const s of [-1, 1]) { const [x, z] = at(b, x0 * K.scale - 0.9, s * out), y = sea(x, z); for (let i = 0; i < 4; i++) particles.push({ x: x + Math.random() * 0.3, y: y + 0.03, z: z + Math.random() * 0.3, vx: Math.random() * 0.8 - 0.4, vy: 0.5 + Math.random() * 1.1, vz: Math.random() * 0.8 - 0.4, r: 0.008 + Math.random() * 0.012, water: true, life: 0.35 }); } if (typeof hoofSound === 'function') { hoofSound(-1, 'water', 0, false, { pace: 0.4 }); hoofSound(1, 'water', 0.05, false, { pace: 0.4 }); } }
// for the camera: is this point in the open (over water the ground rule of a walker does not hold)
S.open = (x, z, y) => { if (S.aboard) for (const q of S.moored.values()) if (q.baked && inside(x, z, q.box, 0.6)) return y > sea(x, z) + (near(q.x, q.z) < S.aboard.k.half ? 0.3 : 4.5); // the town still knows the hull and the mast of a ship that lies where it was built
  const h = window.__regions.heightAt(x, z), f = window.__siteFloor(x, z), top = Math.max(h ?? -1e9, f ?? -1e9), w = sea(x, z); if (top < w - 0.4) return y > w + 0.3; const clear = (u, v) => !!S.aboard && y > top + 6 || valid(u, v, y - 0.37, 0.14) && y >= height(u, v, p.y) + 0.16; // the camera of a ship hangs over the roofs of the quay
  return clear(x, z) || !!S.aboard && (clear(x - 0.7, z) && clear(x + 0.7, z) || clear(x, z - 0.7) && clear(x, z + 0.7)); }; // from a deck the camera looks past a post or a crane on the quay

// ---------- the button, and the boats that wait ----------
let spot = null, spotAt = 0; const room = window.__room, extra0 = room.extra;
const edge = (o, x = p.x, z = p.z) => { const c = Math.cos(o.h), s = Math.sin(o.h), u = x - o.x, v = z - o.z, L = o.k.half * 0.85, d = cl(u * s - v * c, -L, L); return Math.hypot(u - s * d, v + c * d) - o.k.wide / 2; }; // how far this point is from its side
const NAME = { boat: 'הפלגה בסירה', coaster: 'הפלגה בסירת משא', ship: 'הפלגה באונייה' }, floats = (o) => (o.ok ??= free({ ...o, self: o }) || touch({ ...o, self: o }, true) < hullOf(o.k).length * 0.5);
function tender(b) { // the ship's own small boat, let down beside it
  const id = 'tender ' + b.id, old = S.boats.get(id); for (const d of [0, -0.4, 0.4, -0.75, 0.75]) for (const s of [1, -1]) { const [x, z] = at(b, d * b.k.half, s * (b.k.wide / 2 + 1.6)), o = fresh(id, x, z, b.h, 'boat'); if (!free({ ...o, self: old || o })) continue; if (old) hide(old); S.boats.set(id, o); o.real = true; return o; } return null; }
const beside = (b) => { let best = null, m = 3; for (const o of S.boats.values()) if (o !== b && o.k.model) { const e = Math.min(...[-1, 0, 1].map((d) => edge(o, ...at(b, d * b.k.half * 0.8)))) - b.k.wide / 2; if (e < m) { m = e; best = o; } } return best; };
room.extra = () => { const b = S.aboard, now = performance.now();
  if (b) { if (b.hop || Math.abs(b.v) > 1.3) return null; if (now - spotAt > (b.k.model ? 600 : 300)) { spotAt = now; const s = standBy(b); spot = s ? { label: 'ירידה לחוף', run: () => land(b, s) } : null; if (!spot) { const o = beside(b); if (o && !b.k.model) spot = { label: o.k.kind === 'ship' ? 'עלייה לאונייה' : 'מעבר לסירת המשא', run: () => board(o, b) }; else if (b.k.kind === 'ship' && Math.abs(b.v) < 0.5) spot = { label: 'ירידה לסירה', run: () => { const o = tender(b); if (o) { build(o); board(o, b); } else toast('אין כאן מקום להוריד סירה.'); } }; } } return spot; }
  const e = extra0 && extra0(); if (e) return e; let best = null, m = 9; for (const o of S.boats.values()) { const d = edge(o); if (d < o.k.reach && d < m && Math.abs(p.y - sea(o.x, o.z)) < o.k.high && floats(o)) { m = d; best = o; } }
  return best && { label: NAME[best.k.kind], run: () => { best.real = true; if (!best.root) build(best); board(best); } }; };
const ride0 = toggleRide; toggleRide = function () { if (S.aboard) { toast('קודם יורדים לחוף.'); return; } return ride0(); }; $('ride').onclick = () => toggleRide();
let last = 0, look = 0, wished = 0, shut = false;
(window.__frameFX ||= []).push((t, camera, player, dayness) => {
  if (!window.__regions || !window.__boat || !window.__siteCols) return; V.a ||= new window.THREE.Vector3(); V.b ||= new window.THREE.Vector3(); const dt = cl(t - last, 0, 0.1); last = t;
  if (S.wish && (!window.__arriving && shut || performance.now() - wished > 700)) { wished = performance.now(); if ((S.beside(S.wish) || S.tries++ > 20) && !window.__arriving) S.wish = null; shut = window.__arriving; } // behind the curtain, as soon as the floors are known
  const b = S.aboard; if (b && S.was && near(...S.was) > 60) { S.was = null; leave(b, true); }
  if (t - look > 0.5 || t < look) { look = t; harbours(b); }
  for (const o of S.boats.values()) { const d = near(o.x, o.z); if (d > o.k.far) { if (o.root) hide(o); continue; } if (!o.real) continue; crew(o, d < 70 && !(window.__room && window.__room.on)); show(o, dt); } // the men first: show() gives them their place
  draw(t);
  if (b || wake) foam(S.aboard, t); if (wake && wake.visible) { wake.material.uniforms.uT.value = t % 3600; wake.material.uniforms.uDay.value = dayness; }
});
// ---------- the vessels that lie in the harbours ----------
const fresh = (id, x, z, h, kind, len = 8.4, sabbath = 0, open = 0) => ({ id, x, z, h, k: kindOf(kind, len), sabbath, open, v: 0, turn: 0, up: 0, fill: 0, heel: 0, row: 0, stroke: 0, trim: 0, trails: [1, 1], no: [true, true] });
S.moor = (id, x, z, h, kind = 'boat', len = 8.4, sabbath = 0, open = 0, baked = false) => { if (!S.moored.has(id)) S.moored.set(id, { x, z, h, kind, len, sabbath, open, baked, box: [x, z, h, len, kindOf(kind, len).wide] }); };
function harbours(b) { // who is there: a vessel that was left far away is back in its place when the player comes to the harbour again
  for (const [id, x, z, h, sabbath] of S.berths) { const o = S.boats.get(id), d = near(x, z); if (d < 700 && (!o || o !== b && near(o.x, o.z) > 700)) { if (o) hide(o); const q = fresh(id, x, z, h, 'boat', 8.4, sabbath); q.real = q.ok = true; S.boats.set(id, q); } }
  let best = null, m = 45; for (const [id, q] of S.moored) { const R = kindOf(q.kind, q.len).far; let o = S.boats.get(id); const d = near(q.x, q.z); if (d < R && (!o || o !== b && d < 700 && near(o.x, o.z) > R)) { if (o) hide(o); o = fresh(id, q.x, q.z, q.h, q.kind, q.len, q.sabbath, q.open); S.boats.set(id, o); draw.stale = true; } else if (o && d > R + 200 && !o.moved && o !== b) { hide(o); S.boats.delete(id); draw.stale = true; continue; }
    if (!o) continue; if (o === b) o.moved = true; if (o.k.model && !o.dim !== d < (o.dim ? 150 : 190)) { o.dim = !o.dim; draw.stale = true; } const e = edge(o); if (!o.open && e < m) { m = e; best = o; } if (o.real && !o.moved && e > 60) { o.real = false; hide(o); draw.stale = true; } }
  if (best && !best.real) { best.real = true; draw.stale = true; } }
const heaps = {}; function draw(t) { // those that lie still, all of one kind in one go
  if (S.boats.size === 0 && !draw.stale) return; const T = window.THREE, by = {}; if (draw.stale || !draw.by) { for (const o of S.boats.values()) if (!o.real) (by[o.k.kind + (o.open ? ' open' : '') + (o.dim ? ' far' : '')] ||= []).push(o); draw.by = by; draw.stale = false; for (const k in heaps) if (!by[k]) heaps[k].forEach((q) => { q.visible = false; }); draw.new = true; }
  for (const key in draw.by) { const L = draw.by[key], kind = L[0].k.kind; let H = heaps[key]; if (!H || H.cap < L.length) { if (H) H.forEach((q) => { window.__scene.remove(q); q.dispose(); }); const [wood, cloth] = window.__boat(T, key === 'boat open'), geo = kind === 'boat' ? [wood.geometry, cloth.geometry] : ['wood', 'cloth'].map((n) => window.__ship(kind, / far$/.test(key)).part(T, n)); H = heaps[key] = geo.map((g, i) => { const q = new T.InstancedMesh(g, [wood, cloth][i].material, L.length + 4); q.castShadow = q.receiveShadow = true; q.name = 'moored ' + key; window.__scene.add(q); return q; }); H.cap = L.length + 4; }
    if (!draw.new && Math.min(...L.map((o) => near(o.x, o.z))) > 250) continue; // far away nobody sees them rock
    L.forEach((o, i) => { const q = o.k === BOAT ? 1 : 0.7; V.e ||= new T.Euler(0, 0, 0, 'YXZ'); V.q ||= new T.Quaternion(); V.m ||= new T.Matrix4(); V.m.compose(V.a.set(o.x, lift(o), o.z), V.q.setFromEuler(V.e.set(0.012 * q * Math.sin(time * 1.7 * q + 1 + o.z), Math.PI / 2 - o.h, 0.012 * q * Math.sin(time * 1.1 * q))), V.b.setScalar(o.k.scale)); for (const h of H) h.setMatrixAt(i, V.m); });
    for (const h of H) { h.count = L.length; h.visible = true; h.instanceMatrix.needsUpdate = true; if (draw.new) h.computeBoundingSphere(); } }
  draw.new = false; }
// where a ship has sailed away from a quay whose stones still know its deck, there is only water now
{ let set = false, M = []; (window.__frameFX ||= []).push(() => { if (set || !window.__siteHit || !window.__siteFloor) return; set = true; const h0 = window.__siteHit, f0 = window.__siteFloor, gone = (x, z) => { if (M.n !== S.moored.size) { M = [...S.moored].filter(([, q]) => q.baked); M.n = S.moored.size; } for (let i = 0; i < M.length; i++) { const q = M[i][1]; if (Math.abs(x - q.box[0]) > 60 || Math.abs(z - q.box[1]) > 60 || !inside(x, z, q.box, 0)) continue; const o = S.boats.get(M[i][0]); if (o && Math.hypot(o.x - q.x, o.z - q.z) > 2) return true; } return false; }; window.__siteHit = (x, z, m) => gone(x, z) || h0(x, z, m); window.__siteFloor = (x, z) => gone(x, z) ? null : f0(x, z); }); }
// direct links: #sail-<id> opens the game beside the boat that waits there
const home = (id) => { const m = S.moored.get(id); return m ? [id, m.x, m.z, m.h, m.kind, m.len] : S.berths.find((b) => b[0] === id); };
S.go = (id) => { const q = home(id); if (!q) return; let n = 0; window.__linkWait = true;
  const go = () => { const sites = window.__landSites || []; if (!sites.length || !window.travelLand) { if (n++ < 240) setTimeout(go, 250); else window.__linkWait = false; return; }
    const lat = 31.7781 + (q[1] - 6) / 111000, lon = 35.2354 + (q[2] - 25) / 94370, s = sites.reduce((a, c) => (Math.hypot(c.lat - lat, c.lon - lon) < Math.hypot(a.lat - lat, a.lon - lon) ? c : a)); chooseTime(600); travelLand(s.he, lat, lon); window.__linkWait = false; S.wish = id; S.tries = 0; }; go(); };
S.beside = (id) => { const q = home(id), b = q && near(q[1], q[2]) < 90 && fresh(id, q[1], q[2], q[3], q[5] ? q[4] : 'boat', q[5]), s = b && standBy(b); if (!s) return false; [p.x, p.y, p.z] = s; yaw = p.heading = Math.atan2(b.x - p.x, p.z - b.z); return true; };
Object.assign(S, { free, touch, standBy, board, land, dry, edge, tender, fresh });
})();

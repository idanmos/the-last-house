// ---------- the caravans in the world ----------
const STEP = 4.1, SPEED = 1.15, near = (a, b, r) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2 < r * r, SEE = phone ? 105 : 160;
const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), ease = (a, b, k) => a + (b - a) * Math.min(1, k);
// a path is a line of points one metre apart
function track(P) { const o = [], c = (a, b, d, e, t) => 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t); let left = 0;
  for (let i = 0; i + 1 < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(P.length - 1, i + 2)], L = Math.hypot(d[0] - b[0], d[1] - b[1]); for (; left < L; left++) o.push([c(a[0], b[0], d[0], e[0], left / L), c(a[1], b[1], d[1], e[1], left / L)]); left -= L; }
  o.at = s => { s = cl(s, 0, o.length - 1.001); const i = s | 0, f = s - i; return [mx(o[i][0], o[i + 1][0], f), mx(o[i][1], o[i + 1][1], f)]; }; return o; }
let ids = 9000;
function man(x, z, look = {}) { const id = ids++, n = { x, z, y: height(x, z), id, kind: 'traveler', nabatean: true, group: 'nabatean', visitor: false, home: [x, z], path: null, index: 0, phase: id, angle: 0, look: 0, wave: 0, wait: 0, vx: 0, vz: 0, gait: 0, grace: 0, s: 0.97 + (id * 7 % 5) * 0.018, pace: 1.1, cool: 0, stuck: 0, color: 0x8a6a46, talk: 0, chat: 0, buddy: null, hasBeast: true, cv: greet, ...look }; crowd.push(n); return n; }
function greet(bearing, d, dt, t) { const n = this, on = n.talk > 0, seat = !!n.house; // called by walkers() in street.js instead of the usual wandering
  if (on && !seat && !n.rider) n.angle += cl(turnTo(n.angle, bearing), -dt * 3, dt * 3); n.look = ease(n.look, d < 6 || on ? cl(turnTo(n.angle, bearing), -0.9, 0.9) : 0.15 * Math.sin(t * 0.7 + n.id), dt * 5);
  n.wave = ease(n.wave, on && !n.rider ? 0.35 + 0.4 * Math.max(0, Math.sin(t * 2.5 + n.id)) : 0, dt * 6); n.nod = on ? 0.011 * Math.sin(6.5 * t + n.id) : 0; }
const camel = (k, load, more) => ({ x: 0, z: 0, y: 0, heading: 0, id: k * 1.7 + load, tint: C.TINT[k % C.TINT.length], load, phase: (k * 0.37) % 1, pace: SPEED, gait: 0, sit: 0, want: 0, look: 0, graze: 0, call: 0, foot: [0, 0, 0, 0], goal: [0, 0, 0, 0], d2: 1e9, k, ...more });
// the master rides in front; behind him strings of camels, each led on foot, tied head to tail (Mishnah Shabbat 5:3); a guard closes the line
function caravan(path, strings, o) { const V = { path, s: 60, v: 0, state: 'walk', wait: 0, camels: [], men: [], ropes: [], ...o }; let off = 0, k = V.seed || 0;
  const M = man(0, 0); M.off = 0; V.men.push(M); const mc = camel(k++, 4, { off: 0, rider: M }); V.camels.push(mc); off = 4.3;
  for (const n of strings) { const L = man(0, 0); L.off = off; V.men.push(L); off += 2.7; let head = null; for (let i = 0; i < n; i++) { const c = camel(k, k % 4, { off, bell: i === n - 1, lead: head ? null : L, tie: head }); k++; V.camels.push(c); head = c; off += STEP; } off += 0.4; }
  const G = man(0, 0); G.off = off - 0.5; V.men.push(G); V.len = G.off; V.home = path.camp != null ? path.camp : 1e9; C.list.push(V); return V; }
function ground(c, fast, dt = 1) { const si = Math.sin(c.heading), co = Math.cos(c.heading), Y = (u, w) => height(c.x + co * u - si * w, c.z + si * u + co * w, c.y);
  if (fast || dt > 0.04 || (C.tick + c.k) % 4 === 0) { const h = Y(0, 0), g = c.goal; c.h = h; [[0.12, -0.53], [0.12, 0.6], [-0.12, -0.53], [-0.12, 0.6]].forEach(([u, w], i) => g[i] = cl(Y(u, w), h - 0.5, h + 0.5)); }
  const k = fast ? 1 : Math.min(1, dt * 11); c.y = ease(c.y, c.h, k); for (let i = 0; i < 4; i++) c.foot[i] = ease(c.foot[i], c.goal[i] - c.y, k); }
const groan = c => { if (c.call < 0.05) { c.call = 1; animalCall('camel', c.x, c.z, 0.5); } };
function kneel(c, dt) { // about six seconds down, seven up
  if (c.sit !== c.want) { if (c.sit === 0 || c.sit === 1) groan(c); c.sit = c.want > c.sit ? Math.min(1, c.sit + dt / 6) : Math.max(0, c.sit - dt / 7); } }
function life(c, dt, t, still) { const d = Math.hypot(p.x - c.x, p.z - c.z); c.t = t; const b = Math.atan2(p.x - c.x, c.z - p.z), r = turnTo(c.heading, b); c.look = ease(c.look, d < 7 && Math.abs(r) < 2 ? -cl(r, -1.1, 1.1) : still ? 0.35 * Math.sin(t * 0.13 + c.k * 2) : 0.06 * Math.sin(t * 0.3 + c.k), dt * 1.6);
  c.graze = ease(c.graze, still && !c.sit && !c.tie && !c.lead && d > 5 && Math.sin(t * 0.05 + c.k * 1.9) > 0.35 ? 0.85 : 0, dt * 0.7); c.call = Math.max(0, c.call - dt * 0.6); if (d < 45 && Math.random() < dt * 0.012) groan(c); }
function stepMan(V, n, dt, x, z, face) { // walks straight to a place
  const dx = x - n.x, dz = z - n.z, d = Math.hypot(dx, dz), v = Math.min(d, dt * 1.25); if (d > 0.04) { n.x += dx / d * v; n.z += dz / d * v; n.phase += v * TAU / ((window.__stride ? __stride(n.id) : 1.39) * n.s); n.angle += cl(turnTo(n.angle, Math.atan2(dx, -dz)), -dt * 5, dt * 5); n.gait = ease(n.gait, 1, dt * 8); n.y = height(n.x, n.z, n.y); return false; }
  n.gait = ease(n.gait, 0, dt * 8); const q = turnTo(n.angle, face); n.angle += cl(q, -dt * 3, dt * 3); return Math.abs(q) < 0.1; }
const gale = () => { const w = window.__wind; return w ? { x: w.x * w.speed, z: w.z * w.speed } : { x: 0, z: 0 }; }; // metres a second
// loose cloth hangs like a pendulum: the walk and the wind push it, its weight brings it back
function swing(c, dt) { const s = c.swing ||= [0, 0, 0.004], v = c.sv ||= [0, 0], W = gale(), si = Math.sin(c.heading), co = Math.cos(c.heading), a = c.phase * TAU, q = c.gait, wx = co * W.x + si * W.z, wz = -si * W.x + co * W.z, gust = 0.6 + 0.4 * Math.sin(lastT * 0.9 + c.k) * Math.sin(lastT * 0.37 + c.k * 2);
  for (let n = Math.ceil(dt / 0.034), h = dt / n; n-- > 0;) { v[0] += (-38 * s[0] - 2.6 * v[0] + q * 1.7 * Math.sin(a + 0.9) + wx * 0.42 * gust) * h; v[1] += (-38 * s[1] - 2.6 * v[1] + q * 1.7 * Math.sin(a * 2 + 0.4) + 0.5 * q + wz * 0.42 * gust) * h; s[0] = cl(s[0] + v[0] * h, -0.16, 0.16); s[1] = cl(s[1] + v[1] * h, -0.16, 0.16); }
  s[2] = 0.003 + 0.0016 * Math.min(8, Math.hypot(W.x, W.z)) * gust; }
function put1(V, c, dt, ds, fast) { const s = V.s - c.off, a = V.path.at(s + 0.53), b = V.path.at(s - 0.6), w = 0.10 * Math.sin(s * 0.11 + c.k * 2.1); const h = Math.atan2(a[0] - b[0], b[1] - a[1]); c.heading = fast ? h : c.heading + turnTo(c.heading, h) * Math.min(1, dt * 5);
  c.x = mx(a[0], b[0], 0.47) + Math.cos(h) * w; c.z = mx(a[1], b[1], 0.47) + Math.sin(h) * w; c.pace = Math.max(0.5, V.v); c.phase += ds / C.stride(c.pace); c.gait = ease(c.gait, cl(V.v / 0.7), dt * 4); }
function seat(V, i) { const a = 0.9 + i * 1.02 + (V.seat || 0), h = camp.h, u = Math.cos(a) * 1.5, w = Math.sin(a) * 1.5, x = camp.x + Math.cos(h) * u - Math.sin(h) * w, z = camp.z + Math.sin(h) * u + Math.cos(h) * w; return [x, z, Math.atan2(camp.x - x, z - camp.z)]; }
function mount(V, n, c, dt, t) { const q = C.saddle(c); n.angle = c.heading; n.x = q[0]; n.z = q[2]; n.y = c.y; n.visualY = q[1] - 1.03; n.rider = true; n.idle = V.v < 0.1; n.cycle = c.phase * TAU; n.power = 0.35 * c.gait; n.bank = 0; n.lean = 0.1 * Math.sin(c.phase * TAU * 2) * c.gait; }
const night = () => hour < 5.2 || hour > 19.3;
function step(V, dt, t) { const P = V.path, d = Math.min(...[0, 0.5, 1].map(k => { const q = P.at(V.s - V.len * k); return Math.hypot(q[0] - p.x, q[1] - p.z); })), seen = d < SEE + 40, fast = !V.seen && seen; V.seen = seen; V.d = d;
  const talking = V.men.some(n => n.talk > 0), F = P.at(V.s + 2.6), blocked = Math.hypot(F[0] - p.x, F[1] - p.z) < (p.riding ? 2.6 : 1.7); let go = 0;
  if (V.state === 'walk') { go = talking || blocked ? 0 : SPEED;
    if (V.s < V.home) { if (V.home - V.s < 75 && camp.guest && camp.guest !== V) go = V.home - V.s < 70 ? 0 : go; else if (V.home - V.s < 75) camp.guest = V; if (V.s >= V.home - 0.9) go = Math.min(go, 0.25); if (V.s >= V.home - 0.1) { V.state = 'down'; V.wait = 0; } }
    else if (camp.guest === V && V.s - V.len > V.home + 25) camp.guest = null;
    if (V.s > P.length - 4) { if (d > SEE + 30) { V.s = V.len + 2; V.seen = false; if (V.once) V.done = true; } else go = 0; } }
  V.v = ease(V.v, go, dt * 1.6); if (V.v < 0.01) V.v = 0; const ds = V.v * dt; V.s += ds; V.wait += dt;
  if (V.state === 'down') { V.camels.forEach((c, i) => { if (V.wait > 1.5 + i * 1.1) c.want = 1; }); if (V.wait > 30 + 150 + V.len && !night()) { V.state = 'up'; V.wait = 0; } }
  else if (V.state === 'up') { const all = V.men.every(n => n.home2); V.camels.forEach((c, i) => { if (all && V.wait > 4 + i * 1.3) c.want = 0; }); if (!all) V.wait = Math.min(V.wait, 3); else if (V.camels.every(c => !c.sit)) { V.state = 'walk'; V.home = -1; for (const n of V.men) n.home2 = false; } }
  if (V.s < 40 + V.len && V.home < 0 && P.camp != null) V.home = P.camp;
  if (!seen) { for (const n of V.men) { const q = P.at(V.s - n.off); n.x = q[0]; n.z = q[1]; n.house = null; } for (const c of V.camels) { c.sit = c.want; c.d2 = 1e9; } return; }
  V.camels.forEach(c => { put1(V, c, dt, ds, fast); ground(c, fast, dt); kneel(c, dt); life(c, dt, t, V.v < 0.05); swing(c, dt); });
  V.men.forEach((n, i) => { const c = i ? null : V.camels[0], q = P.at(V.s - n.off), f = P.at(V.s - n.off + 0.6), h = Math.atan2(f[0] - q[0], q[1] - f[1]);
    if (V.state === 'down' && (!c || c.sit === 1) && V.wait > 6 + i * 2.5) { n.rider = false; n.visualY = undefined; const [x, z, a] = seat(V, i); if (!n.house && stepMan(V, n, dt, x, z, a)) { n.house = { sit: 0, act: i % 2 ? 'eat' : 'rest' }; n.y = height(x, z, n.y); } }
    else if (V.state === 'up' && !n.home2) { if (V.wait > i * 0.8) { n.house = null; const u = c ? 0.95 : 0; if (stepMan(V, n, dt, q[0] + Math.cos(h) * u, q[1] + Math.sin(h) * u, h)) n.home2 = true; } }
    else if (c) mount(V, n, c, dt, t);
    else if (!n.talk) { n.house = null; n.x = q[0]; n.z = q[1]; n.y = height(q[0], q[1], fast ? undefined : n.y); n.angle = fast ? h : n.angle + turnTo(n.angle, h) * Math.min(1, dt * 6); n.phase += ds * TAU / ((window.__stride ? __stride(n.id) : 1.39) * n.s); n.gait = ease(n.gait, cl(V.v / 0.57), dt * 8); }
    else n.gait = ease(n.gait, 0, dt * 6); });
}
C.saddle = c => { const o = slotOf(c), v = C.point(o, 25, [0, 2.24, 0.02]), si = Math.sin(c.heading), co = Math.cos(c.heading); return [c.x + co * v[0] - si * v[2], c.y + v[1], c.z + si * v[0] + co * v[2]]; };
const slotOf = c => { pose(c, CAP - 2); return CAP - 2; }; // worked out in a spare row
const spot = (c, slot, b, v) => { const q = C.point(slot, b, v), si = Math.sin(c.heading), co = Math.cos(c.heading); return [c.x + co * q[0] - si * q[2], c.y + q[1], c.z + si * q[0] + co * q[2]]; };

// ropes: one little tube bent in the shader between two points
let ropes = null;
function ropeMesh(T, scene) { const N = 12, g = new T.InstancedBufferGeometry(), P = [], I = [], cap = 26; for (let i = 0; i <= N; i++) for (let k = 0; k < 4; k++) P.push(i / N, Math.cos(k * TAU / 4), Math.sin(k * TAU / 4)); for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + (k + 1) % 4; I.push(a, b, a + 4, b, b + 4, a + 4); }
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const A = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4), B = new T.InstancedBufferAttribute(new Float32Array(cap * 3), 3); g.setAttribute('aA', A); g.setAttribute('aB', B); g.instanceCount = 0;
  const m = new T.MeshStandardMaterial({ color: 0x8a7350, roughness: 0.95, side: T.DoubleSide }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aA; attribute vec3 aB;').replace('#include <beginnormal_vertex>', 'vec3 rd = normalize(aB - aA.xyz + vec3(0., -aA.w * 4. * (1. - 2. * position.x), 0.)), ru = normalize(cross(rd, vec3(.01, 1., .02))), rw = cross(ru, rd); vec3 objectNormal = ru * position.y + rw * position.z;').replace('#include <begin_vertex>', 'vec3 transformed = mix(aA.xyz, aB, position.x) - vec3(0., aA.w * 4. * position.x * (1. - position.x), 0.) + objectNormal * max(.0095, .0011 * length((modelViewMatrix * vec4(mix(aA.xyz, aB, position.x), 1.)).xyz));'); };
  const M = new T.Mesh(g, m); M.frustumCulled = false; M.receiveShadow = true; M.name = 'caravan ropes'; scene.add(M); ropes = { M, g, A, B, n: 0, cap }; C.meshes2 = [M]; }
function rope(a, b, slack, O) { const R = ropes; if (R.n >= R.cap) return; const L = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), i = R.n++; R.A.array.set([a[0] - O[0], a[1] - O[1], a[2] - O[2], Math.max(0.04, (slack - L) * 0.42)], i * 4); R.B.array.set([b[0] - O[0], b[1] - O[1], b[2] - O[2]], i * 3); }
const rein = (n, u) => { const c = Math.cos(n.angle), i = Math.sin(n.angle), w = -0.43 * n.s; return [n.x + c * u - i * w, n.visualY + (n.idle ? 0.84 : 1.14) * n.s, n.z + i * u + c * w]; };
const hand = n => { const g = Math.min(1, n.gait), fw = 0.02 + 0.2 * Math.sin(0.34 * g * Math.sin(n.phase)), s = n.s, c = Math.cos(n.angle), i = Math.sin(n.angle); return [n.x + (c * 0.25 + i * fw) * s, n.y + (0.80 + 0.05 * g) * s, n.z + (i * 0.25 - c * fw) * s]; };

// the soft shade under a body, where little sky reaches the ground
let shade = null;
function shadeMesh(T, scene) { const N = 6, g = new T.InstancedBufferGeometry(), P = [], I = [], cap = 40; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) P.push(i / N * 2 - 1, 0, j / N * 2 - 1); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; I.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); } g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const A = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4), B = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4), E = new T.InstancedBufferAttribute(new Float32Array(cap), 1); g.setAttribute('aA', A); g.setAttribute('aB', B); g.setAttribute('aE', E); g.instanceCount = 0; // aA: place and heading; aB: half width, half length, slope along, slope across; aE: strength
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6, vertexShader: 'attribute vec4 aA, aB; attribute float aE; varying vec2 q; varying float e; void main() { q = position.xz; e = aE; vec2 p = q * aB.xy; float c = cos(aA.w), s = sin(aA.w); gl_Position = projectionMatrix * modelViewMatrix * vec4(aA.x + c * p.x - s * p.y, aA.y + p.y * aB.z + p.x * aB.w + .025, aA.z + s * p.x + c * p.y, 1.); }', fragmentShader: 'varying vec2 q; varying float e; void main() { float d = max(0., 1. - dot(q, q)); gl_FragColor = vec4(0., 0., 0., e * d * d); }' });
  const M = new T.Mesh(g, m); M.frustumCulled = false; M.renderOrder = 2; M.name = 'caravan shade'; scene.add(M); shade = { M, g, A, B, E, cap }; }
function shades(all, place, O) { const S = shade, day = 0.5; let n = 0; const put = (x, y, z, h, a, b, sz, sx, e) => { if (n >= S.cap) return; S.A.array.set([x - O[0], y - O[1], z - O[2], h], n * 4); S.B.array.set([a, b, sz, sx], n * 4); S.E.array[n++] = e; };
  for (const c of all) if (c.d2 < 2500) { const f = c.foot, s = c.sit, si = Math.sin(c.heading), co = Math.cos(c.heading); put(c.x + si * 0.1, c.y + (f[0] + f[1] + f[2] + f[3]) / 4, c.z - co * 0.1, c.heading, 0.95 + 0.1 * s, 1.75, (f[1] + f[3] - f[0] - f[2]) / 2.26, (f[0] + f[1] - f[2] - f[3]) / 0.48 * 0.5, day * (0.62 + 0.6 * s)); }
  S.g.instanceCount = n; S.M.visible = n > 0; S.M.position.set(...O); S.A.needsUpdate = S.B.needsUpdate = S.E.needsUpdate = true; }

// the cloaks of the caravan people: real cloth, worked out while the game runs. A sheet of threads hangs from the shoulders, falls by its weight, and is moved by the walk and the wind
const CW = 11, CH = 14, CN = CW * CH, CLOAKS = phone ? 4 : 7, cloaks = { slots: [], M: null }, DYE = [[0.20, 0.125, 0.075], [0.055, 0.042, 0.036], [0.42, 0.34, 0.23], [0.24, 0.045, 0.03], [0.10, 0.075, 0.055]];
const links = []; for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) for (const [a, b, k] of [[1, 0, 1], [0, 1, 1], [1, 1, 0.3], [-1, 1, 0.3], [2, 0, 0.12], [0, 2, 0.12]]) if (i + a >= 0 && i + a < CW && j + b < CH) links.push([j * CW + i, (j + b) * CW + i + a, k, a, b]);
function cloakMesh(T, scene) { const g = new T.BufferGeometry(), I = [], uv = []; for (let c = 0; c < CLOAKS; c++) { for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) uv.push(i / (CW - 1), j / (CH - 1)); for (let j = 0; j + 1 < CH; j++) for (let i = 0; i + 1 < CW; i++) { const a = c * CN + j * CW + i; I.push(a, a + 1, a + CW, a + 1, a + CW + 1, a + CW); } cloaks.slots.push({ n: null, P: new Float32Array(CN * 3), Q: new Float32Array(CN * 3) }); }
  g.setIndex(I); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); for (const k of ['position', 'normal', 'color']) g.setAttribute(k, new T.BufferAttribute(new Float32Array(CLOAKS * CN * 3), 3).setUsage(T.DynamicDrawUsage));
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: T.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.uSurf = { value: C.gearMap }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;').replace('void main() {', 'void main() { vQ = uv;'); // woven wool with a dark hem and two woven lines above it
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ; uniform mediump sampler2DArray uSurf;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat e = min(min(vQ.x, 1. - vQ.x) * 1.1, 1. - vQ.y), W = fwidth(e) + .001, wv = texture(uSurf, vec3(vQ * vec2(5., 6.), 0.)).r; float ln = (smoothstep(.030 - W, .030 + W, e) - smoothstep(.042 - W, .042 + W, e)) + (smoothstep(.055 - W, .055 + W, e) - smoothstep(.062 - W, .062 + W, e)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.46, .30, .12), .8 * ln) * (.5 + .75 * wv);'); };
  const M = new T.Mesh(g, m); M.frustumCulled = false; M.castShadow = M.receiveShadow = true; M.name = 'caravan cloaks'; M.visible = false; scene.add(M); cloaks.M = M; }
const LEN = 1.12, restOf = (j, a, b) => { const w = 0.60 + 0.75 * j / (CH - 1); return Math.hypot(a * w / (CW - 1), b * LEN / (CH - 1)); };
function wear(s, n, dt, fresh) { const { P, Q } = s, h = n.angle, si = Math.sin(h), co = Math.cos(h), y0 = n.visualY ?? n.y, S = n.s, ride = !!n.rider, W = gale(), step1 = 1 / 60, lean = n.gait * 0.03;
  // where the collar lies: over both shoulders and round the back of the neck
  const pin = i => { const q = (i / (CW - 1) * 2 - 1), a = q * 1.38, u = 0.245 * Math.sin(a), w = 0.05 + 0.205 * Math.cos(a) - lean, y = 1.505 - 0.07 * Math.abs(Math.sin(a)) ** 2; return [n.x + (co * u - si * w) * S, y0 + y * S, n.z + (si * u + co * w) * S]; }, pins = []; for (let i = 0; i < CW; i++) pins.push(pin(i));
  if (fresh) { for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) { const k = (j * CW + i) * 3, q = pins[i], f = 1 + 0.5 * j / CH; P[k] = n.x + (q[0] - n.x) * f; P[k + 1] = q[1] - j * LEN / (CH - 1) * 0.97; P[k + 2] = n.z + (q[2] - n.z) * f; } Q.set(P); }
  let T = fresh ? 40 : Math.min(2, Math.max(1, Math.round(dt / step1))); const T0 = T, was = s.pins || pins, end = pins.map(q => q.slice()); s.pins = end;
  if (!fresh) { const k = cl(1 - T * step1 / Math.max(dt, step1)), m = CW >> 1, d = [0, 1, 2].map(i => (end[m][i] - was[m][i]) * k); for (let i = 0; i < CN * 3; i++) { P[i] += d[i % 3]; Q[i] += d[i % 3]; } for (const q of was) for (let i = 0; i < 3; i++) q[i] += d[i]; } const gust = 0.55 + 0.45 * Math.sin(lastT * 1.3 + n.id) * Math.sin(lastT * 0.53 + n.id * 2);
  while (T-- > 0) { if (!fresh) { const f = 1 - T / T0; for (let i = 0; i < CW; i++) for (let j = 0; j < 3; j++) pins[i][j] = was[i][j] + (end[i][j] - was[i][j]) * f; }
    for (let i = 0; i < CN; i++) { const k = i * 3, air = 0.985, x = P[k], y = P[k + 1], z = P[k + 2], fl = 0.5 + 0.5 * Math.sin(lastT * 3.1 + i * 0.7); P[k] += (x - Q[k]) * air + W.x * 0.00011 * gust * fl; P[k + 1] += (y - Q[k + 1]) * air - 9.8 * step1 * step1; P[k + 2] += (z - Q[k + 2]) * air + W.z * 0.00011 * gust * fl; Q[k] = x; Q[k + 1] = y; Q[k + 2] = z; }
    for (let it = 0; it < 4; it++) { for (const L of links) { const a = L[0] * 3, b = L[1] * 3, dx = P[b] - P[a], dy = P[b + 1] - P[a + 1], dz = P[b + 2] - P[a + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, f = (d - L[5] * S) / d * 0.5 * L[2]; P[a] += dx * f; P[a + 1] += dy * f; P[a + 2] += dz * f; P[b] -= dx * f; P[b + 1] -= dy * f; P[b + 2] -= dz * f; }
      for (let i = 0; i < CW; i++) { P[i * 3] = pins[i][0]; P[i * 3 + 1] = pins[i][1]; P[i * 3 + 2] = pins[i][2]; } }
    // the body under the cloth: a leaning oval, wider where the legs stride; a rider sits on the back of the camel
    for (let i = CW; i < CN; i++) { const k = i * 3, x = P[k] - n.x, z = P[k + 2] - n.z, y = (P[k + 1] - y0) / S; let u = (co * x + si * z) / S, w = (-si * x + co * z) / S; const a = y > 1.05 ? 0.285 : 0.235, b = y > 1.05 ? 0.275 : 0.17 + 0.10 * n.gait * (1 - y), r = (u / a) ** 2 + (w / b) ** 2; if (r < 1) { const f = 1 / Math.sqrt(Math.max(r, 0.02)); u *= f; w *= f; P[k] = n.x + (co * u - si * w) * S; P[k + 2] = n.z + (si * u + co * w) * S; }
      if (ride) { const top = y0 + (1.06 - 1.05 * Math.max(0, w - 0.15) - 1.6 * u * u) * S; if (P[k + 1] < top) { P[k + 1] = top; } } else if (P[k + 1] < n.y + 0.05) P[k + 1] = n.y + 0.05; } } }
for (const L of links) L.push(restOf(Math.floor(L[0] / CW), L[3], L[4]));
function dress(dt, e, O, off) { const M = cloaks.M, g = M.geometry, A = g.attributes.position.array, K = g.attributes.color.array, near1 = off ? [] : C.men().filter(n => !n.house && (n.d2 = (n.x - e.x) ** 2 + (n.z - e.z) ** 2) < (phone ? 300 : 700)).sort((a, b) => a.d2 - b.d2).slice(0, CLOAKS); let any = false;
  for (const s of cloaks.slots) if (s.n && !near1.includes(s.n)) s.n = null; for (const n of near1) if (!cloaks.slots.some(s => s.n === n)) { const s = cloaks.slots.find(s => !s.n); if (s) { s.n = n; s.fresh = true; } }
  cloaks.slots.forEach((s, c) => { const o = c * CN * 3; if (!s.n) { if (!s.empty) { A.fill(0, o, o + CN * 3); s.empty = true; } return; } any = true; s.empty = false; const n = s.n; if (Math.hypot(s.P[0] - n.x, s.P[2] - n.z) > 1.5) s.fresh = true; if (dt > 0 || s.fresh) wear(s, n, dt, s.fresh); s.fresh = false; const dye = DYE[n.id % DYE.length]; for (let i = 0; i < CN; i++) { const k = i * 3; A[o + k] = s.P[k] - O[0]; A[o + k + 1] = s.P[k + 1] - O[1]; A[o + k + 2] = s.P[k + 2] - O[2]; K[o + k] = dye[0]; K[o + k + 1] = dye[1]; K[o + k + 2] = dye[2]; } });
  M.visible = any; if (!any) return; M.position.set(...O); g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; g.computeVertexNormals(); g.attributes.normal.needsUpdate = true; }
C.men = () => C.list.flatMap(V => V.seen ? V.men : []);

// the camp by the road below the city: a black tent, goods, a fire
const camp = C.camp = { x: 0, z: 0, h: 0, guest: null, men: [] };
function pitchCamp(D) { for (const [k, M] of [['camp', set.camp], ['campFar', set.campFar]]) { const a = M.g.attributes.position, si = Math.sin(camp.h), co = Math.cos(camp.h), y0 = height(camp.x, camp.z); for (let i = 0; i < a.count; i++) { const u = a.getX(i), w = a.getZ(i); a.setY(i, a.getY(i) + height(camp.x + co * u - si * w, camp.z + si * u + co * w) - y0); } a.needsUpdate = true; }
  camp.y = height(camp.x, camp.z); camp.slot = { x: camp.x, y: camp.y, z: camp.z, heading: camp.h }; for (const i of [4, 5]) { const [x, z, a] = seat({}, i), n = man(x, z, { angle: a, house: { sit: 0, act: i === 4 ? 'eat' : 'rest' } }); camp.men.push(n); } }

// the player walks round the goods, the fire and the cloth of the tent: [side, depth, radius]
const SOLID = [[0, 0, 0.55], [-3.5, -2.3, 0.95], [3.7, -2, 0.6], [3.2, -3.35, 0.6], [2.3, 3, 0.6], [1.9, 4.45, 0.6], ...[-2.7, -2, -1.3, -0.6, 0.1, 0.8, 1.5, 2.2, 2.9].map(u => [u, 5.2, 0.45]), ...[2.4, 3.1, 3.8, 4.5].flatMap(w => [[3, w, 0.4], [-3, w, 0.4]])];
function around() { const si = Math.sin(camp.h), co = Math.cos(camp.h), dx = p.x - camp.x, dz = p.z - camp.z; if (dx * dx + dz * dz > 60) return; let u = co * dx + si * dz, w = -si * dx + co * dz; for (const [a, b, r] of SOLID) { const R = r + 0.28, d = Math.hypot(u - a, w - b); if (d < R && d > 0.001) { u = a + (u - a) * R / d; w = b + (w - b) * R / d; } } p.x = camp.x + co * u - si * w; p.z = camp.z + si * u + co * w; }

// the bells: a dull bronze note at each step of the last camel of a string (Mishnah Shabbat 5:4)
function bell(c) { const a = typeof audio !== 'undefined' && audio, d = Math.hypot(c.x - p.x, c.z - p.z), g = 0.05 * cl(1 - d / 38) ** 2; if (!a || muted || a.state !== 'running' || g < 0.001) return; const now = a.currentTime, out = a.createGain(), pan = a.createStereoPanner ? a.createStereoPanner() : null; out.gain.value = g; if (pan) { pan.pan.value = cl(((c.x - p.x) * Math.cos(yaw) + (c.z - p.z) * Math.sin(yaw)) / Math.max(d, 1), -1, 1) * 0.8; out.connect(pan); pan.connect(volume); } else out.connect(volume);
  const f = 410 + (c.k * 53) % 190; for (const [m, v, l] of [[1, 1, 0.5], [2.41, 0.55, 0.28], [3.9, 0.3, 0.14], [5.6, 0.16, 0.07]]) { const o = a.createOscillator(), e = a.createGain(); o.frequency.value = f * m * (1 + Math.random() * 0.006); e.gain.setValueAtTime(v, now); e.gain.exponentialRampToValueAtTime(0.0008, now + l); o.connect(e); e.connect(out); o.start(now); o.stop(now + l); } }

// nobody walks through a camel
function push(q, c, r) { const si = Math.sin(c.heading), co = Math.cos(c.heading), dx = q.x - c.x, dz = q.z - c.z; if (Math.abs(q.y - c.y) > 2) return; const w = -si * dx + co * dz, u = co * dx + si * dz, e = w - cl(w, -1.2, 0.7), R = 0.62 + r, d = Math.hypot(u, e); if (d >= R) return;
  const k = (R - d) / Math.max(d, 0.01), px = u * k, pz = e * k, x = q.x + co * px - si * pz, z = q.z + si * px + co * pz; if (valid(x, z, height(x, z, q.y), 0.3)) { q.x = x; q.z = z; } }

C.skip = (V, s) => { for (let i = 0; i < s * 10; i++) step(V, 0.1, lastT + i * 0.1); }; // for tests
let lastT = 0, land = null, landT = 0;
const inJerusalem = () => p.z > -700 && p.z < 1900 && Math.abs(p.x - roadEast(cl(p.z, 0, 1500))) < 900;
// away from the city a caravan is on the way whenever the player is near one of the great roads
function landRoads(t) { if (land && land.done || land && Math.min(...[0, 0.5, 1].map(k => { const q = land.path.at(land.s - land.len * k); return Math.hypot(q[0] - p.x, q[1] - p.z); })) > 500) { for (const n of land.men) crowd.splice(crowd.indexOf(n), 1); C.list.splice(C.list.indexOf(land), 1); land = null; landT = t + 20; }
  if (land || t < landT || inJerusalem()) return; landT = t + 3; const R = window.__regions && __regions.sites && __regions.sites.roads; if (!R) return; let best = null, bd = 220; for (const r of R) if (r.game) for (let i = 0; i < r.game.length; i += 2) { const q = r.game[i], d = Math.hypot(q[0] - p.x, q[2] - p.z); if (d < bd) { bd = d; best = [r, i]; } } if (!best) return;
  const [r, i] = best, flip = Math.random() < 0.5, G = r.game.slice(Math.max(0, i - 26), i + 27).map(q => [q[0], q[2]]), at = Math.min(i, 26), mid = G[at]; if (flip) G.reverse(); if (G.length < 14) return;
  const lane = G.map((q, k) => { const a = G[Math.max(0, k - 1)], b = G[Math.min(G.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - (b[1] - a[1]) / l * 0.9, q[1] + (b[0] - a[0]) / l * 0.9]; }), P = track(lane); let s0 = 0, m = 1e9; P.forEach((q, k) => { const d = Math.hypot(q[0] - mid[0], q[1] - mid[1]); if (d < m) { m = d; s0 = k; } });
  land = caravan(P, phone ? [4, 3] : [5, 5], { seed: (Math.random() * 40) | 0, once: true }); land.s = Math.max(land.len + 2, s0 - 150); }

let pace = 0.018; C.fur = true;
function frame(t, cam, player, day) { pace += (Math.min(0.1, t) - pace) * 0.02; C.fur = C.fur ? pace < 0.028 : pace < 0.021; // the fur layers are left out on a device that cannot keep up
  let dt = cl(t - lastT, 0, 0.1); lastT = t; C.tick = (C.tick || 0) + 1; const off = window.__room && __room.on || window.__battle && __battle.on;
  for (const V of C.list) step(V, dt, t); landRoads(t);
  const e = cam.position, M = cam.matrixWorld.elements, fx = -M[8], fz = -M[10], fl = Math.hypot(fx, fz) || 1, O = [Math.round(e.x), Math.round(e.y), Math.round(e.z)], all = [], see = (x, z, r) => ((x - e.x) * fx + (z - e.z) * fz) / fl > -r;
  if (!off) { for (const V of C.list) if (V.seen) for (const c of V.camels) { c.d2 = (c.x - e.x) ** 2 + (c.z - e.z) ** 2; if (c.d2 < SEE * SEE && see(c.x, c.z, 6)) all.push(c); }
    const mc = C.malchu; if (mc && near(mc, p, 70) && activeWalker(townsfolk.caravaner)) { life(mc, dt, t, true); swing(mc, dt); mc.d2 = (mc.x - e.x) ** 2 + (mc.z - e.z) ** 2; if (see(mc.x, mc.z, 6)) all.push(mc); push(p, mc, 0.3); } }
  all.sort((a, b) => a.d2 - b.d2); all.length = Math.min(all.length, CAP - 2); C.draw(all, O, cd(e, off, see), t);
  shades(all, null, O); dress(dt, e, O, off);
  ropes.n = 0; const has = new Set(all); for (const c of all) { if (c.d2 > 2500) continue; if (c.lead && !c.lead.house && near(c.lead, c, 5)) rope(spot(c, c.slot, 5, [0, 1.76, -1.58]), hand(c.lead), 1.9, O); else if (c.tie && has.has(c.tie)) rope(spot(c, c.slot, 5, [0, 1.76, -1.58]), spot(c.tie, c.tie.slot, 0, [0.02, 1.66, 0.52]), 2.5, O); if (c.rider && c.rider.rider) for (const s of [0.05, -0.05]) rope(spot(c, c.slot, 5, [s, 1.78, -1.60]), rein(c.rider, s * 2.2), 1.75, O); }
  const R = ropes; R.g.instanceCount = R.n; R.M.visible = R.n > 0; R.M.position.set(...O); R.A.needsUpdate = R.B.needsUpdate = true;
  for (const c of all) { if (c.d2 < 1600 && c.bell) { const k = Math.floor(c.phase * 2); if (k !== c.beat && c.gait > 0.3) bell(c); c.beat = k; } if (c.d2 < 900) { if (!(c.rider && c.rider === p)) push(p, c, p.riding ? 0.75 : 0.3); for (const n of _walkerList) if (!n.cv && near(n, c, 3)) push(n, c, 0.32); for (const b of beasts) if (near(b, c, 4)) push(b, c, 0.5); } }
  if (!off) around();
  if (window.__flames && !off && near(camp, p, 140)) { for (let i = 0; i < 3; i++) __flames.push(camp.x + 0.13 * Math.cos(i * 2.1), camp.y + 0.10, camp.z + 0.13 * Math.sin(i * 2.1), 0.42 - 0.06 * i, i * 1.7); } }
const cd = (e, off, see) => { if (off || !camp.slot) return null; const d2 = (camp.x - e.x) ** 2 + (camp.z - e.z) ** 2; return d2 < 170 * 170 && see(camp.x, camp.z, 9) ? { ...camp.slot, d2, wind: [0, 0, 0.012 + 0.006 * Math.min(8, (window.__wind?.speed || 0))] } : null; };

// the road of Jerusalem: from the Mount of Olives down to the camp by the Kidron, and back
function cityRoad() { const lane = 1.35, far = [], back = [], R = 9, Z = 370; camp.z = Z; camp.x = roadEast(Z) + 28; camp.h = -Math.PI / 2; const reg = window.__regions && __regions.sites && __regions.sites.roads.find(r => r.id === 'r_bethphage'); let ext = [];
  if (reg) { const G = reg.game; let i = 0, m = 1e9; G.forEach((q, k) => { const d = Math.hypot(q[0] - roadEast(1500), q[2] - 1500); if (d < m) { m = d; i = k; } }); ext = G.slice(i + 4, i + 26).map(q => [q[0], q[2]]); }
  const line = []; for (let z = 402; z <= 1490; z += 12) line.push([roadEast(z), z]); line.push(...ext); const side = (L, s) => L.map((q, k) => { const a = L[Math.max(0, k - 1)], b = L[Math.min(L.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - (b[1] - a[1]) / l * s, q[1] + (b[0] - a[0]) / l * s]; }); // keep to the right
  const inn = side(line, -lane).reverse(), out = side(line, lane), ring = []; for (let a = 180; a <= 450; a += 15) ring.push([camp.x + R * Math.cos(a * TAU / 360), Z + R * Math.sin(a * TAU / 360)]);
  const cross = [[camp.x - R - 7, Z + 17], [camp.x - R - 1, Z + 7]], leave = [[camp.x - R + 1, Z + R + 1.5], [camp.x - R - 8, Z + R + 7]], A = track([...inn, ...cross, ...ring]), P = track([...inn, ...cross, ...ring, ...leave, ...out]); P.camp = A.length - 1; return P; }

// opens the game beside the caravan: #caravan
C.go = () => { const V = C.list[0]; window.__toCaravan = false; if (!V) return; V.state = 'walk'; V.home = V.path.camp; V.s = V.path.camp - 160; V.v = SPEED; V.seen = false; for (const c of V.camels) { c.sit = c.want = 0; c.gait = 1; } for (const n of V.men) { n.house = null; n.home2 = false; } camp.guest = V;
  const a = V.path.at(V.s + 4), b = V.path.at(V.s + 3), h = Math.atan2(a[0] - b[0], b[1] - a[1]); if (typeof dismount === 'function') dismount(false); if (first) changeView(false); for (const r of [-4.6, -5.6, -3.8, 4.5]) { const x = a[0] + Math.cos(h) * r, z = a[1] + Math.sin(h) * r; if (valid(x, z, height(x, z), 0.5)) { p.x = x; p.z = z; break; } } p.y = height(p.x, p.z); p.gait = p.pace = 0; const m = V.path.at(V.s - 3); yaw = p.heading = Math.atan2(m[0] - p.x, p.z - m[1]); pitch = -0.04; distance = 4.6; };
async function data() { const s = window.__CARAVAN_DATA; delete window.__CARAVAN_DATA; const r = new Response(new Blob([bin(s)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))); return r.json(); }
(async () => { const nap = s => new Promise(r => setTimeout(r, s * 1000)); while (!window.__scene || !window.__THREE_ACTIVE__ || !document.getElementById('load')?.hidden || !townsfolk.caravaner) await nap(0.5);
  const D = await data(); await nap(0.05); C.build(window.THREE, D, window.__scene); ropeMesh(window.THREE, window.__scene); shadeMesh(window.THREE, window.__scene); cloakMesh(window.THREE, window.__scene); (window.__noDepth ||= []).push(...C.meshes, ropes.M, shade.M, cloaks.M);
  for (let i = 0; i < 24 && !(window.__regions && __regions.sites); i++) await nap(0.5); // the road beyond the Mount of Olives comes with the land
  const P = cityRoad(), n = phone ? [3, 3] : [4, 3]; pitchCamp(D); caravan(P, n, { seed: 1, seat: 0 }).s = P.camp - 190; const B = caravan(P, n, { seed: 13, seat: 0 }); B.s = P.camp + 520; B.home = -1;
  const m = townsfolk.caravaner; for (const [u, w] of [[2.4, 2.2], [2.4, -2.2], [-2.4, 2.2], [-2.4, -2.2], [0, 3], [0, -3]]) { const x = m.x + u, z = m.z + w; if (valid(x, z, height(x, z, m.y), 0.9)) { const c = C.malchu = camel(3, 0, { x, z, y: height(x, z, m.y), heading: 0, sit: 1, want: 1 }); ground(c, true); break; } }
  if (window.__threeEng && __threeEng.warm) await Promise.race([__threeEng.warm(() => {}), nap(4)]); // the shaders are built before the first camel comes into sight
  C.on = true; window.__frameFX.push(frame); if (window.__toCaravan) C.go(); })();

// The griffon vulture's flight. It comes down over the player's shoulder, springs off the ground in front of them and takes the view up with it; the player stays standing there.
// Where one looks is where one flies: the bird banks and comes round to the view. To land it glides down, brakes, touches the ground beside the player, and the view goes back to them.
// The griffon (nesher) nested on these cliffs and in the Judean desert. Gliding 13 to 23 m/s and banks of 20 to 40 degrees are Pennycuick's measurements of its African kin (J. Exp. Biol. 55, 1971).
(() => { 'use strict';
const F = window.__flight = { on: false, up: 0, from: null, down: null, body: null, wind: 0 }, LOW = 16, HIGH = 330, G = 9.81, HIP = window.__bird.HIP; // how near and far from the ground, in metres; HIP: the middle of the body over the feet
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), sm = (a, b, v) => { v = cl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, soft = (v) => v * v * v * (v * (v * 6 - 15) + 10), sea = (x, z) => (window.__seaAt ? window.__seaAt(x, z) : -1e9);
const inCity = (x, z) => x > -937 && x < 325 && z > -980 && z < 1550, known = (x, z) => inCity(x, z) || window.__regions?.heightAt(x, z) != null;
const ground = (x, z) => Math.max(height(x, z, 1e4), sea(x, z)), floorAt = (x, z, y) => Math.max(height(x, z, y), sea(x, z)); // the highest floor there; the floor under y
const houses = (x, z, h) => !inCity(x, z) && !!window.__siteHit && [0, 12, 26, 40].some((m) => window.__siteHit(x + Math.sin(h) * m, z - Math.cos(h) * m, 2)); // over the walls of a town, never through them

// ---------- the bird: S now, S0 one step of the world earlier; the picture is drawn between them ----------
const S = { x: 0, y: 0, z: 0, h: 0, pitch: 0, bank: 0, v: 0, vy: 0, beat: 0, ph: 0, fold: 0, legs: 0, brake: 0, stand: 0, raise: 0, walk: 0, stride: 0, crouch: 0 }, S0 = { ...S }, V = { ...S };
let bird = null, stage = '', T = 0, path = null, want = 0, go = 1, round = 0, vel = [0, 0, 0]; // stage: come, spring, air, cross, down, run, then without the player: stand, away
const enter = (s) => { stage = F.stage = s; T = 0; };
const between = (k) => { for (const n in S) V[n] = S0[n] + (n === 'h' ? deltaTurn(S0.h, S.h) : S[n] - S0[n]) * k; return V; };
const beating = (dt, hz) => { S.beat = ease(S.beat, want, want > S.beat ? 6 : 2.2, dt); const was = Math.floor(S.ph / 6.2832 - 0.04); S.ph += dt * 6.2832 * hz * (1 + 0.18 * Math.sin(S.ph)); if (S.beat > 0.3 && Math.floor(S.ph / 6.2832 - 0.04) !== was) { whoosh(S.beat); if (S.y - floorAt(S.x, S.z, S.y) < 2.6) puff(9 * S.beat); } }; // the stroke down is the quicker one
const puff = (n) => { const y = floorAt(S.x, S.z, S.y); if (y <= sea(S.x, S.z) + 0.1) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 0.8 + Math.random() * 1.6; particles.push({ x: S.x + Math.cos(a) * 0.4, y: y + 0.05, z: S.z + Math.sin(a) * 0.4, vx: Math.cos(a) * v, vy: 0.3 + Math.random() * 0.8, vz: Math.sin(a) * v, r: 0.01 + Math.random() * 0.018, water: false, life: 0 }); } };
let noise = null;
const whoosh = (k) => { if (muted || !audio || audio.state !== 'running') return; if (!noise) { noise = audio.createBuffer(1, audio.sampleRate / 2, audio.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain(), at = audio.currentTime; s.buffer = noise; f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(240, at); f.frequency.linearRampToValueAtTime(520, at + 0.12); f.frequency.linearRampToValueAtTime(200, at + 0.3); g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(0.1 * k, at + 0.09); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.32); s.connect(f).connect(g).connect(volume); s.start(at); s.stop(at + 0.34); };

// ---------- a curved way through the air, from one place and speed to another ----------
const curve = (a, va, b, vb, D) => ({ a, b, D, t: 0, m: va.map((v) => v * D), n: vb.map((v) => v * D) });
const on = (c, k) => { const k2 = k * k, k3 = k2 * k, q = [2 * k3 - 3 * k2 + 1, k3 - 2 * k2 + k, 3 * k2 - 2 * k3, k3 - k2]; return [0, 1, 2].map((i) => q[0] * c.a[i] + q[1] * c.m[i] + q[2] * c.b[i] + q[3] * c.n[i]); };
const clear = (x, y, z, r) => (y > ground(x, z) + 6 || (valid(x, z, y - 0.4, r, 1) && y > floorAt(x, z, y) + 0.2 && !(ground(x, z) > floorAt(x, z, y) + 1.5 && ground(x, z) < y + 9)));
const blocked = (c, from = 0) => { let n = 0; for (let i = 1; i < 26; i++) { const k = i / 26; if (k < from) continue; const [x, y, z] = on(c, k); if (!clear(x, y, z, 0.7)) n++; } return n; };
function follow(dt) { // one step along the curve; the body turns, tilts and leans as the way bends
  const c = path, k = Math.min(1, (c.t += dt) / c.D), q = on(c, k), vx = (q[0] - S.x) / dt, vy = (q[1] - S.y) / dt, vz = (q[2] - S.z) / dt, v = Math.hypot(vx, vz), h0 = S.h;
  if (v > 1.2) S.h += deltaTurn(S.h, Math.atan2(vx, -vz)) * (1 - Math.exp(-9 * dt)); const lean = Math.atan(cl((S.h - h0) / dt * v / G, -1.4, 1.4));
  [S.x, S.y, S.z] = q; S.v = v; S.vy = vy; S.bank = ease(S.bank, lean, 4, dt); return k; }
const tilt = (dt, more = 0) => { S.pitch = ease(S.pitch, cl(Math.atan2(S.vy, Math.max(4, S.v)) * 0.65 + more, -0.75, 0.95), 5, dt); };

// ---------- up ----------
const dir = (h, f, r = 0) => [Math.sin(h) * f + Math.cos(h) * r, -Math.cos(h) * f + Math.sin(h) * r], openSky = (x, z, y) => valid(x, z, y, 1) && ground(x, z) < height(x, z, y) + 1.5;
const way = (x, z, y, h0) => { let best = h0, most = -1; for (let i = 0; i < 16; i++) { const h = h0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 8; let d = 1; while (d < 14 && valid(x + Math.sin(h) * d, z - Math.cos(h) * d, y + 1, d < 3 ? 0.7 : 1.35) && ground(x + Math.sin(h) * d, z - Math.cos(h) * d) < y + 2.4) d++; d -= i * 0.35; if (d > most) { most = d; best = h; } } return best; }; // the clearest way out, nearest to the view, wide enough for the wings and under the open sky: not through a door
async function start() {
  if (F.on || F.wait || window.__arriving) return; if (p.fall || window.__battle?.on) { toast('קודם מסיימים את הקרב.'); return; }
  if (panel.open) panel.close(); if (window.__sail?.aboard) __sail.leave(); if (window.__room?.on) { F.wait = true; await __room.leave(); F.wait = false; if (__room.on) return; }
  stopTour(); endChat(); clearInput(); const riding = p.riding, near = stage === 'stand' && Math.hypot(S.x - p.x, S.z - p.z) < 14;
  F.body = { ...p, riding, pace: 0, gait: 0, bank: 0 }; if (riding) dismount(false); resetMotion(); F.wasFirst = first; if (first) changeView(false); p.vy = 0;
  Object.assign(F, { on: true, soon: false, up: 34, down: null, from: [p.x, p.y, p.z], was: [p.x, p.z] }); F.free = F.pull = 1; F.lag = null;
  toast('מעוף הנשר · למעלה עולים, למטה יורדים, והצדדים פונים. לנחיתה: אותו כפתור.');
  if (near) { F.way = way(S.x, S.z, height(S.x, S.z, S.y), yaw); enter('spring'); F.glide(2.4); return; }
  // where the bird touches the ground: three steps ahead of the player, or the nearest place under the open sky
  let q = null; const from = F.last ? [F.last.x, F.last.y, F.last.z] : [p.x, p.y + 2, p.z];
  const rest = (a, b, up, wide) => { const x = p.x + a, z = p.z + b, y = height(x, z, p.y); if (Math.abs(y - p.y) < up && openSky(x, z, y) && (!wide || [0.4, 0.6, 0.8, 1].every((k) => valid(p.x + a * k, p.z + b * k, p.y + 1, 1.35)))) q = [x, y + HIP, z]; };
  for (const wide of [true, false]) { // first where it is open all the way from the player and as wide as the wings: not in the passage of a house he looks into
    for (const [f, r] of [[3.4, 1.7], [3.4, -1.7], [3.2, 0.9], [3.2, -0.9], [4.5, 0.5], [2, 1.8], [2, -1.8], [6, 0], [0.5, 2.2], [0.5, -2.2]]) if (!q) rest(...dir(yaw, f + (riding ? 1 : 0), r), 1.4, wide);
    for (let r = 3; r <= (wide ? 8 : 40) && !q; r += 1.5) for (let k = 0; k < 16 && !q; k++) rest(...dir(yaw + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 8, r), 5, wide); }
  q ||= [p.x, ground(p.x, p.z) + HIP, p.z]; F.way = way(q[0], q[2], q[1] - HIP, yaw); F.roof = Math.hypot(q[0] - p.x, q[2] - p.z) > 9 || q[1] > p.y + 3;
  if (F.roof) { place(q, F.way); enter('spring'); F.glide(3); return; } // from under a roof: the bird waits outside, and the view goes out to it
  const e = dir(F.way, 4.5), hand = Math.cos(yaw) * (q[0] - p.x) + Math.sin(yaw) * (q[2] - p.z); let c = null; for (const [bk, up, side] of [[7, 2.6, 1.9], [7, 2.6, -1.9], [6, 4.5, 1.3], [6, 4.5, -1.3], [4, 7, 0], [1, 9, 0]].sort((u, w) => (w[2] * hand > 0) - (u[2] * hand > 0))) { const [a, b] = dir(yaw, -bk, side), P = [from[0] + a, from[1] + up, from[2] + b], sp = 11, l = Math.hypot(q[0] - P[0], q[2] - P[2]) || 1; c = curve(P, [(q[0] - P[0]) / l * sp, -1, (q[2] - P[2]) / l * sp], q, [e[0], -1.2, e[1]], 1.45); if (!blocked(c, bk > 4 ? 0.5 : 0.1)) break; }
  path = c; place(c.a, Math.atan2(q[0] - c.a[0], c.a[2] - q[2])); Object.assign(S, { v: 11, vy: -1, legs: 0.3, stand: 0, fold: 0, beat: 0 }); Object.assign(S0, S); enter('come'); F.glide(0.9); whoosh(0.8); }
const place = (q, h) => { Object.assign(S, { x: q[0], y: q[1], z: q[2], h, bank: 0, v: 0, vy: 0, beat: 0, fold: 0, brake: 0, stand: 1, legs: 1, pitch: 0.45, raise: 0, stride: 0, crouch: 0 }); Object.assign(S0, S); };
function spring(dt) { // it crouches with the wings up, and the first stroke carries it off
  if (T < 0.2) { S.crouch = ease(S.crouch, 1, 14, dt); S.y = ease(S.y, floorAt(S.x, S.z, S.y) + HIP - 0.09, 14, dt); S.raise = ease(S.raise, 1, 14, dt); S.fold = ease(S.fold, 0, 16, dt); S.ph = 0; S.v = ease(S.v, 1.6, 6, dt); S.vy = 0; want = 0; }
  else { if (T - dt < 0.2) { S.ph = 0.1; S.beat = 0.7; S.vy = 3.4; puff(16); whoosh(1); } want = 1; beating(dt, 2.7); S.crouch = ease(S.crouch, -0.4, 14, dt); S.raise = ease(S.raise, 0, 6, dt); S.v = ease(S.v, 7, 1.6, dt); S.vy = ease(S.vy, 5.4, 2, dt); }
  S.h += deltaTurn(S.h, F.way) * (1 - Math.exp(-4 * dt)); const [a, b] = dir(S.h, S.v * dt), free = valid(S.x + a * 9, S.z + b * 9, S.y, 0.8, 1); S.x += free ? a : a * 0.1; S.z += free ? b : b * 0.1; S.y += S.vy * dt;
  S.brake = ease(S.brake, 0, 4, dt); S.stand = ease(S.stand, 0, 7, dt); S.pitch = ease(S.pitch, 0.42, 6, dt); S.bank = ease(S.bank, 0, 4, dt); S.legs = ease(S.legs, T > 0.55 ? 0 : 1, 3, dt); S.stride = 0; }

// ---------- along ----------
function air(dt) {
  const turn = cl(down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') + dx + pad.x, -1, 1), side = turn * (0.45 + 0.55 * Math.abs(turn)), f = cl(down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown') + dz + pad.y, -1, 1), fast = running || down('ShiftLeft', 'ShiftRight') || pad.dash, D = stage === 'cross' && F.down;
  yaw += pad.lookX * 1.2 * dt; pitch = cl(pitch - dt * pad.lookY * 1.4, -1.0, 0.7); let left = 1e9;
  let off = 0; if (D) { left = Math.hypot(D[0] - S.x, D[2] - S.z); const to = Math.atan2(D[0] - S.x, S.z - D[2]); off = Math.abs(deltaTurn(S.h, to)); if (off > 0.9 && left < 50) F.out = true; else if (off < 0.9 || left > 80) F.out = false; // too near to turn to it: first away, then back
    yaw += cl(deltaTurn(yaw, F.out ? S.h : to) * 2, -1.1, 1.1) * dt; pitch = ease(pitch, -0.14, 1.5, dt); }
  else if (Math.abs(side) > 0.02) yaw += deltaTurn(yaw, S.h + side * 0.22) * (1 - Math.exp(-3.2 * Math.abs(side) * dt)); // the stick: the bird turns, and the view goes round with it
  if (!known(S.x + Math.sin(S.h) * 400, S.z - Math.cos(S.h) * 400) && !D) yaw += 1.0 * dt; // the edge of the land: the bird turns away
  const lean = round ? round * 0.85 : cl(side * 0.72 + deltaTurn(S.h, yaw) * 1.5, -0.92, 0.92), rate = G * Math.tan(S.bank) / Math.max(11, Math.min(S.v, 22)); S.bank = ease(S.bank, lean, 3, dt); S.h += rate * dt;
  if (Math.abs(f) > 0.04 && !D) { F.stick = true; pitch = ease(pitch, f * 0.42 - 0.12, 1.8, dt); } else if (drag || pad.lookY || D) F.stick = false; else if (F.stick) pitch = ease(pitch, -0.12, 1.6, dt); // the stick: up climbs, down comes down, as far as it is pushed; let go, and the bird flies level again. A drag looks up or down, and the bird goes where one looks
  const push = D ? 0 : Math.abs(f), climb = cl((pitch + 0.12) * (1 - push) + (D ? 0 : f * 0.7), -0.75, 0.7), vMax = left > 600 ? 120 : 48, aim = D ? cl(left * 0.35, 20, vMax) : 17 + (fast ? 8 : 0) - (climb > 0 ? 3 : 14) * Math.sin(climb); S.v = ease(S.v, aim, D ? 1.1 : 0.8, dt);
  const wall = (m, a = 0) => { const X = S.x + Math.sin(S.h + a) * m, Z = S.z - Math.cos(S.h + a) * m; return inCity(X, Z) && S.y < ground(X, Z) + 75 && !valid(X, Z, S.y - 3, 3, 6); }, near = wall(5) || wall(10), far = near || wall(20) || wall(32) || wall(45), soon = far || wall(64) || wall(84); // towers and roofs ahead: over them, never through
  if (round) { const a = deltaTurn(S.h, yaw); if (Math.abs(side) > 0.5 || !(wall(14, a) || wall(28, a) || wall(45, a) || wall(64, a))) round = 0; } else if (far && F.up <= 0 && Math.abs(side) < 0.5) round = wall(26, 0.9) && !wall(26, -0.9) ? -1 : 1; // before a high wall it climbs in circles, as vultures do, until the way it looks is open
  go = ease(go, near ? 0.04 : far ? 0.75 : 1, near ? 9 : 2.5, dt); const d = S.v * Math.cos(climb) * dt * go, x = S.x + Math.sin(S.h) * d, z = S.z - Math.cos(S.h) * d; if (known(x, z)) { S.x = x; S.z = z; }
  let g = -1e9; for (const s of [0, 0.7, 1.5, 2.4]) g = Math.max(g, ground(S.x + Math.sin(S.h) * S.v * s, S.z - Math.cos(S.h) * S.v * s)); const here = ground(S.x, S.z), low = g + (F.up > 0 ? 4 : LOW) + (houses(S.x, S.z, S.h) ? 14 : 0);
  let vy = S.v * Math.sin(climb); if (F.up > 0) { vy = Math.max(vy, 7); F.up -= Math.max(0, S.vy) * dt; } if (S.y < low) vy = Math.max(vy, Math.min(F.up > 0 ? 8 : 13, (low - S.y) * 0.9)); if (D && S.y > low + 30) vy = -6; vy = Math.min(vy, (here + HIGH - S.y) * 0.5); if (soon) vy = Math.max(vy, F.up > 0 ? 8 : near ? 10 : far || round ? 8 : 4);
  const pull = near || S.y < here + 6 ? 26 : 10; S.vy += cl((vy - S.vy) * 2.6, -pull, pull) * dt; S.y += S.vy * dt;
  // it beats its wings only to climb, to gather speed, and a few strokes now and then
  const need = cl(Math.max((S.vy - 1.2) / 5, (aim - S.v - 1.5) / 5, (12 - S.v) / 4), 0, 1), idle = S.v < 19 && S.vy > -1.5 && (time * 0.066) % 1 < 0.1 ? 0.45 : 0; want = need > 0.15 ? 0.45 + 0.55 * need : idle; beating(dt, 2 + 0.6 * S.beat);
  S.legs = ease(S.legs, 0, 2.4, dt); S.brake = ease(S.brake, 0, 3, dt); S.crouch = ease(S.crouch, 0, 5, dt); S.raise = ease(S.raise, 0, 5, dt); S.stand = ease(S.stand, 0, 5, dt); S.fold = ease(S.fold, S.vy < -7 ? 0.22 : 0, 2, dt); tilt(dt, 0.02 + 0.1 * S.beat); // in a dive the wings close a little
  if (D && off < 0.9 && left < cl((S.y - D[1]) * 1.1, 70, 190)) glideTo(D); }

// ---------- down ----------
const dry = (x, z) => known(x, z) && height(x, z) > sea(x, z) + 0.2 && (observer || !innerBounds(x, z)), REACH = 8000;
const spot = (X, Z) => { // the nearest place to stand to X, Z: there, or else on rings round it, as far as the next shore
  const keep = [p.x, p.y, p.z]; let q = null;
  for (let r = 0; r <= REACH && !q; r += r < 300 ? 30 : 75) for (let k = 0, n = r ? 16 : 1; k < n && !q; k++) { const [a, b] = dir(S.h + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 8, r); if (!dry(X + a, Z + b)) continue;
    p.x = X + a; p.z = Z + b; p.y = height(p.x, p.z); freeSpot(); if (dry(p.x, p.z) && valid(p.x, p.z, p.y)) q = [p.x, p.y, p.z]; }
  [p.x, p.y, p.z] = keep; return q; };
const ahead = (x, z) => Math.abs(deltaTurn(S.h, Math.atan2(x - S.x, S.z - z))) < 0.9 && Math.hypot(x - S.x, z - S.z) > 16;
function land() {
  if (!F.on || F.down) return; if (stage !== 'air') { F.soon = true; return; } F.soon = false; const h = S.y - ground(S.x, S.z), seen = Math.max(0.08, 0.1 - pitch), m = cl(Math.min(h / Math.tan(seen), h * 1.6), 24, 230), [a, b] = dir(Math.abs(deltaTurn(S.h, yaw)) < 0.8 ? yaw : S.h, m); // where one looks, or straight on while the bird is still turning there, but not far: the player goes on from there, never from where the flight began
  const q = spot(S.x + a, S.z + b); if (!q) { toast('עוד רחוק מהחוף. מתקרבים אליו ונוחתים.'); return; }
  const far = Math.hypot(q[0] - S.x, q[2] - S.z); F.out = false; if (far > 300) toast('הנשר נוחת על הקרקע הקרובה.'); F.down = q; if (far > 300 || !ahead(q[0], q[2])) enter('cross'); else glideTo(q); }
function glideTo(q) { // the bird comes to rest two steps ahead of the player and to one side; of all the ways in, the one that is clear and asks for the smallest turn
  const P = [S.x, S.y, S.z], v0 = vel, to = Math.atan2(q[0] - S.x, S.z - q[2]), L = Math.hypot(q[0] - S.x, q[1] - S.y, q[2] - S.z); let best = null, least = 1e9;
  for (let i = 0; i < 12; i++) for (const steep of [0, 1]) for (const s of [1.7, -1.7]) { const h = to + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 6, [a, b] = dir(h, 2.5, s), e = [q[0] + a, 0, q[2] + b]; e[1] = height(e[0], e[2], q[1]) + HIP; if (Math.abs(e[1] - HIP - q[1]) > 1.6 || !valid(e[0], e[2], e[1] - HIP, 0.6)) { if (least > 1e8 && !best) best = { e, h, c: null }; continue; }
    const [ra, rb] = dir(h, 1.5), t = [e[0] - ra, e[1] + 0.12, e[2] - rb], w = dir(h, steep ? 2.2 : 5), c = curve(P, v0, t, [w[0], steep ? -3.4 : -1.7, w[1]], cl(L * (1 + 0.12 * Math.ceil(i / 2)) / Math.min(34, 8.5 + 0.1 * L), 2.4, 13)), cost = blocked(c, 0.15) * 3 + Math.ceil(i / 2) * 0.7 + steep * 1.2; if (cost < least) { least = cost; best = { e, h, c }; } }
  if (!best.c) best.c = curve(P, v0, [best.e[0], q[1] + HIP + 0.1, best.e[2]], [0, -2.5, 0], cl(L / Math.min(34, 8.5 + 0.1 * L), 2.4, 13));
  path = best.c; path.h = best.h; F.body = { ...p, x: q[0], y: q[1], z: q[2], heading: best.h, phase: 0, gait: 0, pace: 0, riding: false }; GONE.value = 1; enter('down'); }
function come(dt) { const k = follow(dt), r = path.D - path.t; S.brake = ease(S.brake, sm(0.75, 0.2, r) * 0.7, 9, dt); S.legs = ease(S.legs, 1, 5, dt); tilt(dt, 0.45 * S.brake); want = 0; S.beat = ease(S.beat, 0, 4, dt); S.fold = 0; if (k >= 1) { S.vy = 0; F.glide(2.6); enter('spring'); } }
function descend(dt) {
  const r = path.D - path.t, k = follow(dt), g = floorAt(S.x, S.z, S.y) + HIP; if (S.y < g) S.y = g;
  S.brake = ease(S.brake, sm(1.5, 0.5, r), 5, dt); S.legs = ease(S.legs, sm(2.6, 1.2, r), 4, dt); want = r < 1.15 && r > 0.12 ? 0.62 : S.v < 9 && r > 1.6 ? 0.5 : 0; beating(dt, 2.5); S.fold = ease(S.fold, S.vy < -9 ? 0.25 : 0, 2.5, dt); tilt(dt, 0.95 * S.brake);
  yaw += cl(deltaTurn(yaw, r < 2.2 ? path.h : S.h) * 2, -1.3, 1.3) * dt; pitch = ease(pitch, -0.16, 1.6, dt); if (k >= 1) { S.stride = 0.7; S.walk = 0; puff(10); enter('run'); } }
function runOut(dt) { // two long steps, wings still up
  S.v = ease(S.v, 0, 3.4, dt); const [a, b] = dir(S.h, S.v * dt); if (valid(S.x + a * 8, S.z + b * 8, S.y - HIP, 0.4, 1)) { S.x += a; S.z += b; } S.walk += dt * 11; S.stride = ease(S.stride, 0, 2.6, dt); S.vy = 0; S.y += cl((floorAt(S.x, S.z, S.y) + HIP + 0.05 * Math.abs(Math.sin(S.walk)) * S.stride - S.y) * 12, -2.4, 5) * dt;
  want = 0; beating(dt, 2.2); S.brake = ease(S.brake, 0, 2.6, dt); S.raise = ease(S.raise, T < 0.35 ? 0.7 : 0, 6, dt); S.stand = ease(S.stand, 1, 3.5, dt); S.bank = ease(S.bank, 0, 6, dt); S.pitch = ease(S.pitch, 0.45, 4.5, dt); S.legs = 1; S.fold = T > 0.45 ? ease(S.fold, 1, 3, dt) : S.fold; }
function away(dt) { // without the player: up and out of sight
  if (T < 1.6) return spring(dt); S.v = ease(S.v, 13, 0.7, dt); S.vy = ease(S.vy, T < 9 ? 6 : 1, 1, dt); S.h += 0.12 * dt; S.bank = ease(S.bank, 0.16, 1, dt); const [a, b] = dir(S.h, S.v * dt); S.x += a; S.z += b; S.y += S.vy * dt; want = T < 9 ? 0.8 : 0; beating(dt, 2.4); S.legs = ease(S.legs, 0, 2.4, dt); S.crouch = ease(S.crouch, 0, 5, dt); S.stand = ease(S.stand, 0, 5, dt); tilt(dt, 0.1 * S.beat); }

// ---------- one step of the world ----------
F.toggle = () => (F.on ? land() : start());
function stop(at) { const B = F.body; F.on = false; F.down = null; F.body = null; if (!at) GONE.value = 0;
  if (at) { [p.x, p.y, p.z] = [B.x, B.y, B.z]; p.heading = B.heading; } else { stage = ''; F.mix = null; }
  simPrev = null; p.vy = p.pace = p.gait = p.grade = p.bank = 0; F.fresh = at ? performance.now() + 15000 : 0; camAuto.t = -1; if (F.wasFirst) changeView(true); updatePlace(); }
F.move = (dt) => { // in place of the walk (core/motion.js)
  if (Math.hypot(p.x - F.was[0], p.z - F.was[1]) > 60) { stop(); return false; } // the map or a story took the player elsewhere
  Object.assign(S0, S); T += dt; ({ come, spring, air, cross: air, down: descend, run: runOut })[stage]?.(dt); vel = [(S.x - S0.x) / dt, (S.y - S0.y) / dt, (S.z - S0.z) / dt];
  if (stage === 'spring' && T > 0.95) { F.up -= S.y - F.from[1]; enter('air'); go = 1; if (F.soon) land(); }
  if (stage !== 'come') { p.x = S.x; p.y = S.y - (S.stand > 0.5 ? HIP : 0); p.z = S.z; p.heading = S.h; } F.was = [p.x, p.z]; p.vy = p.pace = p.gait = 0; F.wind = cl((S.v - 6) / 30, 0, 0.5);
  if ((F.mark = (F.mark || 0) + dt) > 1) { F.mark = 0; if (dry(S.x, S.z)) F.from = [S.x, height(S.x, S.z), S.z]; } // a game closed in the air goes on from the ground below
  if (stage === 'run' && T > 0.55) { stop(true); F.glide(1.7); stage = F.stage = 'stand'; }
  integrateEffects(dt); updatePlace(); return true; };
const GONE = window.__heroGone ||= { value: 0 }; // 1: the player is not to be seen (people/human.js)

// ---------- the view ----------
F.glide = (long) => { F.mix = F.last ? { a: F.last, t0: performance.now(), long: long * 1000 } : null; }; // from the last picture to the next way of looking, without a cut
F.shift = (y) => { for (const c of new Set([F.last, F.mix?.a])) if (c) c.y += y; }; // the whole room moves with the player and the view (city/passage.js)
let clock = 0;
function chase(aspect, now) { // behind the bird: it draws away as it gathers speed, and the view comes after
  const dt = cl((now - clock) / 1000, 0, 0.1), k = 4.2, u = Math.min(1, 21 / Math.max(1, Math.hypot(V.v, V.vy))), w = [Math.sin(V.h) * V.v * go * u / k, V.vy * u / k, -Math.cos(V.h) * V.v * go * u / k], e = Math.exp(-k * dt); clock = now; F.lag = F.lag ? F.lag.map((l, i) => w[i] + (l - w[i]) * e) : [0, 0, 0];
  const [reach, lift, , scale] = cameraShape(), low = stage === 'down' || stage === 'run' ? sm(3, 0.8, path ? path.D - path.t : 0) : 0, back = ((aspect < 0.8 ? 4.4 : 3.7) - 0.3 * low) * reach, c = Math.cos(pitch * 0.8), X = V.x - F.lag[0] - Math.sin(yaw) * back * c, Y = V.y - F.lag[1] * 0.8 + 1.05 - 0.15 * low + (lift - 0.127) * back - Math.sin(pitch * 0.8) * back, Z = V.z - F.lag[2] + Math.cos(yaw) * back * c;
  let free = 1; if (V.y < ground(V.x, V.z) + 14) for (let i = 1; i <= 14; i++) { const t = i / 14, x = V.x + (X - V.x) * t, y = V.y + 0.5 + (Y - V.y - 0.5) * t, z = V.z + (Z - V.z) * t; if (!valid(x, z, y - 0.37, 0.14) || y < floorAt(x, z, y) + 0.3) { free = Math.max(0.2, (i - 1) / 14); break; } }
  F.pull = (F.pull ?? 1) + cl((free - (F.pull ?? 1)) * 9, -1.7, 0.5) * dt; F.free = ease(F.free ?? 1, F.pull, 9, dt); const t = F.free, tall = aspect < 0.8 ? 0.95 : 0.66;
  return camAt(V.x + (X - V.x) * t, V.y + 0.5 + (Y - V.y - 0.5) * t, V.z + (Z - V.z) * t, yaw, pitch - 0.1 - Math.atan2((lift - 0.127) * back, Math.hypot(X - V.x, Z - V.z)), tall * scale * (1 + 0.1 * sm(16, 34, V.v)), aspect); }
F.view = (aspect, walk) => { const now = performance.now(), M = F.mix; let c, show = false; if (F.on && stage !== 'come') c = chase(aspect, now); else { clock = now; [c, show] = window.__room?.view ? __room.view(aspect, walk) : walk(aspect); }
  if (M) { const k = (now - M.t0) / M.long; if (k >= 1) F.mix = null; else { const w = soft(cl(k, 0, 1)), a = M.a, m = (n) => a[n] + (c[n] - a[n]) * w, y0 = Math.atan2(a.si, a.co); c = camAt(m('x'), m('y'), m('z'), y0 + deltaTurn(y0, Math.atan2(c.si, c.co)) * w, Math.asin(cl(m('sp'), -1, 1)), m('fh'), aspect); } }
  F.last = c; window.__room?.seen?.(c); const B = F.body || p; if (F.on || F.mix) show = GONE.value < 1 && Math.hypot(c.x - B.x, c.y - B.y - (B.riding ? 2.3 : 1.5), c.z - B.z) > (window.__room?.pass || window.__room?.near ? 0.72 : 1.1) && (B.x - c.x) ** 2 + (B.z - c.z) ** 2 < 67600; F.seen = show; return [c, show]; };
const make = () => { bird = window.__bird.build(window.THREE); bird.visible = false; window.__scene.add(bird); };
(window.__areaBusy ||= []).push((x, z, peek) => { if (!peek && window.THREE && window.__scene && window.__threeEng && !bird) make(); return bird ? '' : 'eagle'; }); // the bird is made behind the first curtain, so that its shaders are ready before it is called
(window.__frameFX ||= []).push((t) => {
  if (F.fresh && !F.on && performance.now() < F.fresh && !valid(p.x, p.z, p.y) && p.pace < 0.05) freeSpot(); // houses that were still on their way when the bird came down
  const flown = F.on && (stage === 'spring' ? T > 0.12 : stage === 'down' ? path.D - path.t > 0.3 : stage !== 'come' && stage !== 'run'), g = cl((performance.now() - (F.g ?? 0)) / 1000, 0, 0.05); F.g = performance.now(); if (flown || GONE.value) GONE.value = cl(GONE.value + (flown ? g / 0.6 : -g / 0.7), 0, 1); // the player goes up with the bird, and comes back out of it where it lands
  const B = F.body; if (B?.riding && GONE.value >= 1) { restingHorse = { mount: B.mount || 'horse', x: B.x, y: B.y, z: B.z, heading: B.heading, phase: 0, gait: 0, pace: 0, idle: true, bank: 0, grade: B.grade || 0, c: B.c }; B.riding = false; } // the animal stays where it was
  if (!F.on) F.wind = 0; if (!stage || !window.THREE || !window.__scene) { if (bird) bird.visible = false; return; }
  const now = performance.now(), dt = cl((now - (F.t ?? now)) / 1000, 0, 0.1); F.t = now;
  if (F.on) between(cl(simAcc / SIM_H, 0, 1)); else { T += dt; // the bird after the landing: it folds its wings, looks about, and goes its own way
    if (stage === 'stand') { runOut(dt); if (T > 9 || T > 2.5 && Math.hypot(S.x - p.x, S.z - p.z) > 8) { F.way = way(S.x, S.z, S.y - HIP, S.h); enter('away'); } } else if (stage === 'away') away(dt); if (window.__room?.on || Math.hypot(S.x - p.x, S.z - p.z) > 260 || T > 40) { stage = ''; return; } Object.assign(V, S); }
  if (!bird) make(); bird.visible = true; window.__bird.pose(bird, V, t); });
const extra0 = window.__room.extra; window.__room.extra = () => (F.on ? null : extra0 && extra0()); // in the air there is one button, the eagle's
const ride0 = toggleRide; toggleRide = function () { if (F.on) { toast('קודם נוחתים.'); return; } return ride0(); };
addEventListener('keydown', (e) => { if (e.code === 'KeyZ' && !e.repeat && !panel.open && $('load').hidden && !window.__arriving && !e.metaKey && !e.ctrlKey && !e.altKey) F.toggle(); });
const byLink = () => { if (!/^#eagle(-|$)/.test(location.hash)) return; const wait = setInterval(() => { if (!$('load').hidden || window.__arriving || window.__linkWait || window.__arriveAt || !window.__scene) return; clearInterval(wait); start(); }, 400); }; // #eagle, or #eagle-theatre and the like: first there, then up
byLink(); addEventListener('hashchange', byLink);
})();

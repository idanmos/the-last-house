// The horse, the donkey and the camel: the animal comes when it is called, waits for the player to get on, and stays where they get off.
// What sets one animal apart from another is in the table MOUNTS (core/motion.js); the wheel that calls them is in ui/wheel.js.
(() => { 'use strict';
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), TAU = Math.PI * 2;
const R = window.__mounts = { loose: [] }; // loose: animals on the way to the player, or on their way off
let plan = null, T = 0, busy = 0, rising = 0, sit = 0, want = 0, mine = null; // plan: what is going on: { kind, stage, a, at }; sit: how far the camel under the player has knelt; rising: the player is still swinging over (people/human.js)

// ---------- how each one is drawn ----------
const DONKEY = { beast: 'donkey', load: 'ride', coat: 0x75655a }, views = new WeakMap();
R.shape = (a) => { if (a.mount === 'camel') { camelOf(a); return null; } if (a.mount !== 'donkey') return a; let v = views.get(a); if (!v) views.set(a, v = {}); return Object.assign(v, a, DONKEY, { pace: a.pace / 0.74, study: false }); }; // a small animal steps as a large one does at a higher speed
let clock = 0; const camelOf = (a) => { const C = window.__caravan; if (!C?.on) return null; if (!a.c) a.c = C.fresh(); if (!C.mine.includes(a.c)) C.mine.push(a.c); a.c.used = clock; C.keep(a.c, a, time, a.seen === time ? 0 : Math.min(0.05, time - (a.seen ?? time))); a.seen = time; return a.c; };
R.draw = (me, t, eyes, gait) => { // the animal under the player, and where they sit on it; false for the horse, which has its own way (people/draw.js)
  if (me.mount === 'donkey') { const v = R.shape(me); if (!(gait && gait.put(v, t))) horse(v, t, eyes); const e = gait ? gait.extras(v, t) : null; if (!e) return true; if (eyes) reinHands(me, e.bob * 0.74 - 0.44, e.slope); else Object.assign(window.__THREE_RIDER__ = e.rider, { y: me.y + 0.27 + (e.rider.y - me.y - 0.678) * 0.74, x: me.x + (e.rider.x - me.x) * 0.74 - Math.sin(me.heading) * 0.16, z: me.z + (e.rider.z - me.z) * 0.74 + Math.cos(me.heading) * 0.16, idle: true }); return true; }
  if (me.mount !== 'camel') return false; const C = window.__caravan; if (!C?.on) return false;
  me.sit = me === p ? sit : 0; me.c = mine ||= C.fresh(); const c = camelOf(me), q = C.saddle(c), a = c.phase * TAU; c.rider = { rider: true, angle: me.heading, s: 1, x: q[0], z: q[2], visualY: q[1] - 1.03, idle: me.pace < 0.1 };
  if (eyes) reinHands(me, q[1] - me.y - 1.62, 0); else window.__THREE_RIDER__ = { x: q[0], y: q[1] - 1.03, z: q[2], heading: me.heading, bank: c.tilt, cycle: a, power: 0.35 * c.gait, idle: me.pace < 0.1, lean: 0.1 * Math.sin(a * 2) * c.gait, tip: C.tip(c) * 0.75 }; return true; };
R.lift = () => (p.mount === 'camel' && mine ? -1.02 * sit : 0);
(window.__frameFX ||= []).push(() => { clock++; const C = window.__caravan; if (C?.on) C.mine = C.mine.filter((c) => c.used >= clock - 2); }); // whoever was not drawn is gone

// ---------- room to stand ----------
const at = (x, z, h, f, r) => [x + Math.sin(h) * f + Math.cos(h) * r, z - Math.cos(h) * f + Math.sin(h) * r];
const room = (x, z, h, M) => Math.abs(height(x, z, p.y) - p.y) < 1.1 && horseClear(x, z, h, M);
function place(M) { const w = Math.max(1, M.size) * 1.25; for (const h of [yaw, yaw + Math.PI / 2, yaw - Math.PI / 2, yaw + Math.PI / 4, yaw - Math.PI / 4]) for (const [f, r] of [[0.1, w], [0.1, -w], [2.1 * M.size, 0.5], [2.1 * M.size, -0.5], [-2.2 * M.size, 0]]) { const [x, z] = at(p.x, p.z, h, f, r); if (room(x, z, h, M) && sight(p.x, p.z, p.y, x, z)) return { x, z, h }; } return null; } // beside the player, looking the way they look
function from(M, to) { // where it comes from: out of sight if there is such a place, along a clear line
  let best = null, most = -1; for (let i = 0; i < 16; i++) { const h = yaw + Math.PI + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 8; let d = 0; while (d < 13 && room(...at(to.x, to.z, h, d + 1, 0), h + Math.PI, M)) d++; const hid = Math.abs(deltaTurn(h, yaw + Math.PI)) < 1.25, s = d - (hid ? 0 : 6); if (s > most) { most = s; best = { h, d, hid }; } } return best; }
const beast = (kind, x, z, h, o) => ({ mount: kind, x, z, y: height(x, z, p.y), heading: h, phase: 0, gait: 0, pace: 0, idle: true, bank: 0, grade: 0, turn: 0, accel: 0, sit: 0, ...o });

// ---------- why not now ----------
R.why = (kind) => { if (p.fall || window.__battle?.on) return 'קודם מסיימים את הקרב'; if (kind === 'eagle') return ''; if (window.__flight?.on) return 'קודם נוחתים'; if (window.__room?.on || window.__room?.pass) return 'רק מחוץ לבית'; if (window.__sail?.aboard) return 'קודם יורדים לחוף'; if (footOnly(p.x, p.z)) return 'כאן הולכים ברגל בלבד'; if (sabbathNow()) return 'בשבת לא רוכבים'; if (kind === 'camel' && !window.__caravan?.on) return 'הגמל עוד בדרך'; return ''; };
R.now = () => (window.__flight?.on ? 'eagle' : p.riding ? p.mount || 'horse' : '');

// ---------- calling, getting on, getting off ----------
// A call can finish while the wheel is open. Only cancel the same animal
// that was approaching when the player opened it, never a completed ride.
R.approaching = () => !p.riding && plan?.a ? plan.a : null;
R.cancelCall = (animal) => {
  if (!animal || animal !== R.approaching()) return false;
  plan = null;
  leave(animal);
  toast('הקריאה בוטלה');
  return true;
};
R.call = (kind) => {
  const no = R.why(kind); if (no) { toast(no + '.'); return; } if (kind === 'eagle') { plan = null; R.loose.length = 0; window.__flight.toggle(); return; }
  if (R.now() === kind) return R.off(); if (p.riding) return R.off(() => R.call(kind)); if (plan && plan.kind === kind) return;
  if (tour?.auto) guideFoot(false); endChat(); const M = MOUNTS[kind], to = place(M); if (!to) { toast('צריך מקום פנוי ל' + M.he.slice(1) + '.'); return; }
  if (plan) leave(plan.a); let a = restingHorse && (restingHorse.mount || 'horse') === kind && Math.hypot(restingHorse.x - p.x, restingHorse.z - p.z) < 30 ? restingHorse : null;
  if (restingHorse && !a) leave(restingHorse); restingHorse = null; let hid = true;
  if (!a) { const s = from(M, to), [x, z] = at(to.x, to.z, s.h, Math.max(0, s.d), 0); a = beast(kind, x, z, s.h + Math.PI); hid = s.hid || s.d > 9; }
  R.loose = R.loose.filter((q) => q !== a); R.loose.push(a); a.off = 0; if (!hid) a.y = height(a.x, a.z, p.y); plan = { kind, a, to, stage: 'come' }; T = 0; note(987, 1568, .28, .067); note(1397, 1109, .27, .055, .21); if (kind === 'donkey') window.__gait?.want({ ...DONKEY });
};
R.hold = () => busy > 0 || rising > 0 || p.mount === 'camel' && sit > 0.02 || plan?.stage === 'sink'; // the animal stands still while someone gets on or off
const leave = (a) => { if (Math.hypot(a.x - p.x, a.z - p.z) > 60) return; a.mount ||= 'horse'; a.off = 0.01; a.way = Math.atan2(a.x - p.x, p.z - a.z); if (!R.loose.includes(a)) R.loose.push(a); };
function on() { const { a, kind } = plan, M = MOUNTS[kind]; plan = null; R.loose = R.loose.filter((q) => q !== a); sit = a.sit || 0; want = 0; mine = a.c || null; if (kind === 'camel') want = 1;
  window.__flight?.glide?.(1.7); resetMotion(); Object.assign(p, { x: a.x, z: a.z, y: a.y, heading: a.heading, riding: true, mount: kind, phase: a.phase, pace: 0, gait: 0 }); simPrev = null; rising = 1.7; running = false; $('run').classList.remove('on');
  distance = M.far; pitch = clamp(pitch, -.22, -.043); $('ride').classList.add('on'); toast('רכיבה על ' + M.he.slice(1) + ' · לירידה: אותו כפתור'); }
R.off = (then) => { if (!p.riding || plan?.stage === 'sink') return; running = false; $('run').classList.remove('on'); plan = { kind: p.mount, stage: 'sink', then }; T = 0; if (p.mount === 'camel') { want = 1; if (mine) window.__caravan.groan(mine); } };
function down() { const { then } = plan, M = mountOf(), c = mine, low = sit; plan = null; if (!leaveMount(false)) { want = 0; toast('צריך מקום פנוי לצד ' + M.he + '.'); return; }
  simPrev = null; if (restingHorse) Object.assign(restingHorse, { sit: low, c }); mine = null; sit = want = 0; dismount(false); distance = 4.45; T = 0; if (then) setTimeout(then, 1400); else toast(M.he + ' מחכה כאן'); }
function walk(a, x, z, v, dt) { // one step of a loose animal towards x, z; gives the distance that is left
  const M = MOUNTS[a.mount] || MOUNTS.horse, dx = x - a.x, dz = z - a.z, d = Math.hypot(dx, dz), t = Math.atan2(dx, -dz), q = deltaTurn(a.heading, t), near = d < 1.2; a.turn = ease(a.turn || 0, near ? 0 : cl(q * 3, -M.turn, M.turn), 6, dt); a.heading += a.turn * dt;
  a.pace = ease(a.pace, Math.min(v, d * 1.5 + 0.25) * (near ? 1 : Math.max(0.15, Math.cos(q))), 4, dt); const s = Math.min(d, a.pace * dt); if (near) { a.x += dx / (d || 1) * s; a.z += dz / (d || 1) * s; } else { a.x += Math.sin(a.heading) * s; a.z -= Math.cos(a.heading) * s; }
  a.y = ease(a.y, height(a.x, a.z, a.y), 14, dt); a.phase += TAU * s / M.stride(a.pace); a.gait = ease(a.gait, cl(a.pace / 0.9, 0, 1), 8, dt); a.idle = a.pace < 0.05; return d; }
R.step = (dt) => {
  T += dt; busy = Math.max(0, busy - dt); if (rising > 0 && (rising -= dt) <= 0) want = 0; const down1 = (s, w) => (w > s ? Math.min(1, s + dt / 2.1) : Math.max(0, s - dt / 2.4)); if (p.mount === 'camel') { sit = down1(sit, want); } else sit = want = 0;
  if (restingHorse?.sit) restingHorse.sit = down1(restingHorse.sit, T > 2.2 ? 0 : 1);
  for (const a of [...R.loose]) if (a.off) { a.off += dt; a.sit = down1(a.sit || 0, 0); if (!a.sit) { let h = a.way; for (const k of [0, 0.5, -0.5, 1, -1, 1.6, -1.6]) if (room(...at(a.x, a.z, a.way + k, 2.2, 0), a.way + k, MOUNTS[a.mount] || MOUNTS.horse)) { h = a.way + k; break; } walk(a, ...at(a.x, a.z, h, 8, 0), 2, dt); } const d = Math.hypot(a.x - p.x, a.z - p.z); if (d > 45 || a.off > 14 && Math.abs(deltaTurn(yaw, Math.atan2(a.x - p.x, p.z - a.z))) > 1.2 || a.off > 40) R.loose.splice(R.loose.indexOf(a), 1); }
  if (!plan) return; const { a, to, kind } = plan, M = MOUNTS[kind];
  if (plan.stage !== 'sink' && (window.__flight?.on || window.__room?.on || window.__room?.pass || window.__sail?.aboard || Math.hypot(a.x - p.x, a.z - p.z) > 60)) { if (window.__room?.pass) leave(a); else R.loose = R.loose.filter((q) => q !== a); plan = null; return; }
  if (plan.stage === 'come') {
    if (Math.hypot(p.x - (plan.px ??= p.x), p.z - (plan.pz ??= p.z)) > 1 && p.pace < 1) { const n = place(M); if (n) plan.to = n; plan.px = p.x; plan.pz = p.z; } // the player went on: it comes after them
    const d = walk(a, plan.to.x, plan.to.z, M.came, dt); if (d < 0.5) { a.heading += deltaTurn(a.heading, plan.to.h) * (1 - Math.exp(-5 * dt)); if (d < 0.08 && Math.abs(deltaTurn(a.heading, plan.to.h)) < 0.12 && p.pace < 0.8) ready(); } if (T > 9 && p.pace < 0.8) { if (Math.hypot(a.x - p.x, a.z - p.z) > 6 || !sight(p.x, p.z, p.y, a.x, a.z)) { Object.assign(a, { x: plan.to.x, z: plan.to.z, heading: plan.to.h, pace: 0, gait: 0 }); a.y = height(a.x, a.z, p.y); } ready(); } }
  else if (plan.stage === 'kneel') { a.pace = 0; a.gait = ease(a.gait, 0, 6, dt); a.sit = down1(a.sit, 1); if (a.sit >= 0.98 && Math.hypot(p.x - a.x, p.z - a.z) < 3.4) beside(); }
  else if (plan.stage === 'side') { a.pace = 0; a.gait = ease(a.gait, 0, 6, dt); if (kind === 'camel') a.sit = down1(a.sit, 1); }
  else if (plan.stage === 'sink') { if (p.pace < 0.15 && (kind !== 'camel' || sit >= 0.98)) down(); } };
const ready = () => { const { a, kind } = plan; a.pace = a.turn = 0; if (kind === 'camel') { plan.stage = 'kneel'; T = 0; a.c && window.__caravan.groan(a.c); } else beside(); };
// ---------- up to the saddle on foot ----------
const stick = () => Math.hypot(dx + pad.x, dz + pad.y) > 0.3 || ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].some((k) => down0(k)), down0 = (k) => keys.has(k);
function beside() { // the player goes round the animal to its flank: the left one, unless they are on the right already
  const { a, kind } = plan, S = MOUNTS[kind].size, w = 0.68 * Math.max(1, S * 1.08), u = p.x - a.x, v = p.z - a.z, c = Math.cos(a.heading), s = Math.sin(a.heading), r = u * c + v * s, f = u * s - v * c, own = r > 0.25 ? 1 : -1, path = [], free = ([f, r]) => { const [x, z] = at(a.x, a.z, a.heading, f, r), y = height(x, z, a.y); return valid(x, z, y) && Math.abs(y - a.y) < 0.6; };
  const g = [own, -own].find((g) => free([0.05, g * w])); plan.stage = 'side'; T = 0; if (!g) { plan.path = []; return; }
  if (Math.abs(r) < w * 0.9 || g !== own && Math.abs(f) < 1.5 * S) { const e = (f < 0 ? -1.75 : 1.75) * S; if (g !== own) path.push([e, own * w * 1.1]); path.push([Math.abs(f) > 1.5 * S || g !== own ? e : f, g * w * 1.25]); } path.push([0.05, g * w]); plan.path = path.filter(free); }
function stroll(dt) { // one step of that walk
  const { a, path } = plan; if (stick()) { plan.stage = 'come'; plan.to = { x: a.x, z: a.z, h: a.heading }; plan.px = p.x; plan.pz = p.z; T = 0; return false; }
  const q = path[0] && at(a.x, a.z, a.heading, ...path[0]), left = q ? strollTo(...q, dt, 1.5) : strollTo(p.x, p.z, dt, 0), y = height(p.x, p.z, p.y); p.y = ease(p.y, y, 14, dt); p.vy = 0; if (path.length > 1 ? left < 0.25 : q && left < 0.05) path.shift();
  if (!path.length) { const t = Math.atan2(a.x - p.x, p.z - a.z), k = deltaTurn(p.heading, t); p.heading += k * (1 - Math.exp(-8 * dt)); if (Math.abs(k) < 0.2 && p.pace < 0.1 || T > 7) on(); } else if (T > 7) path.length = 0;
  integrateEffects(dt); sounds(false, false, dt); return true; }
R.land = () => { busy = 1.15; window.__flight?.glide?.(1.3); }; // from the saddle to the ground: the feet are not free yet (story/journey.js)
const move0 = move; move = function (dt) { R.step(dt); if (plan?.stage === 'side' && !p.fall && stroll(dt)) return; if (busy > 0 && !p.riding && !window.__flight?.on) { p.pace = p.gait = 0; integrateEffects(dt); sounds(false, false, dt); return; } return move0(dt); };
})();

// The griffon vulture's flight: the player leaves the body where it stands and looks at the land from the air, then comes down where there is room.
// Where one looks is where one flies. The griffon (nesher) nested on these cliffs and in the Judean desert, and glides without beating its wings for hours.
(() => { 'use strict';
const F = window.__flight = { on: false, v: 0, bank: 0, up: 0, from: null, down: null }, SPAN = 1.32, LOW = 16, HIGH = 330; // half the span, and how near and far from the ground, in metres
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), sea = (x, z) => (window.__seaAt ? window.__seaAt(x, z) : -1e9);
const inCity = (x, z) => x > -937 && x < 325 && z > -980 && z < 1550, known = (x, z) => inCity(x, z) || window.__regions?.heightAt(x, z) != null;
const ground = (x, z) => Math.max(height(x, z, 1e4), sea(x, z)); // the highest floor there

// ---------- the bird ----------
let bird = null;
function build() {
  const T = window.THREE, pos = [], col = [], idx = [], DARK = [0.055, 0.043, 0.034], BUFF = [0.36, 0.25, 0.15], PALE = [0.52, 0.42, 0.3], WHITE = [0.72, 0.66, 0.56];
  const mesh = (fill) => { pos.length = col.length = idx.length = 0; fill(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex([...idx]); g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.castShadow = true; m.frustumCulled = false; return m; };
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: T.DoubleSide }), put = (x, y, z, c) => (pos.push(x, y, z), col.push(...c), pos.length / 3 - 1), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const tube = (rows, c) => { const N = 14, o = pos.length / 3; rows.forEach(([z, y, rx, ry], i) => { for (let k = 0; k <= N; k++) { const a = k / N * Math.PI * 2; put(Math.cos(a) * rx, y + Math.sin(a) * ry, z, c(i, Math.sin(a))); } }); for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k < N; k++) { const a = o + i * (N + 1) + k, b = a + N + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } };
  // a feather lies along a line from root to tip, with a raised shaft, so that light finds an edge on each one
  const feather = (x0, y0, z0, x1, y1, z1, w, c0, c1) => { const L = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / L, nz = (x1 - x0) / L, S = [[0, 0.55], [0.35, 1], [0.75, 0.92], [0.94, 0.55], [1, 0.08]], o = pos.length / 3;
    S.forEach(([t, k]) => { const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, z = z0 + (z1 - z0) * t, c = mix(c0, c1, t); put(x + nx * w * k, y - 0.006, z + nz * w * k, c); put(x, y + 0.006, z, mix(c, PALE, 0.12)); put(x - nx * w * k, y - 0.006, z - nz * w * k, c); });
    for (let i = 0; i < 4; i++) for (const j of [0, 1]) { const a = o + i * 3 + j; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } };
  const B = new T.Group(); B.rotation.order = 'YXZ';
  B.add(mesh(() => { // the bird looks to -z
    tube([[0.44, 0.02, 0.02, 0.02], [0.3, 0.02, 0.09, 0.06], [0.08, 0, 0.15, 0.12], [-0.16, 0, 0.15, 0.125], [-0.32, 0.02, 0.1, 0.09], [-0.36, 0.025, 0.105, 0.095]], (i, up) => mix(BUFF, PALE, 0.35 - up * 0.3));
    tube([[-0.34, 0.025, 0.1, 0.09], [-0.39, 0.03, 0.085, 0.08], [-0.42, 0.035, 0.045, 0.045]], () => WHITE); // the ruff
    tube([[-0.4, 0.035, 0.042, 0.042], [-0.5, 0.03, 0.036, 0.038], [-0.56, 0.03, 0.043, 0.042], [-0.62, 0.025, 0.03, 0.032]], () => WHITE);
    tube([[-0.61, 0.024, 0.024, 0.026], [-0.67, 0.016, 0.014, 0.02], [-0.69, -0.002, 0.004, 0.008]], () => DARK); // the beak
    for (let k = -4; k <= 4; k++) feather(k * 0.012, 0.012 - Math.abs(k) * 0.002, 0.34, k * 0.055, -0.01 - Math.abs(k) * 0.006, 0.68 - Math.abs(k) * 0.016, 0.034, BUFF, DARK); }));
  B.wings = [-1, 1].map((s) => { // the arm to the wrist, and the hand with its seven fingers
    const arm = new T.Group(), hand = new T.Group(); arm.position.set(s * 0.11, 0.06, -0.12); hand.position.set(s * 0.56, 0.03, -0.1);
    arm.add(mesh(() => { for (let k = 0; k < 15; k++) { const u = k / 14, x = s * u * 0.6; feather(x, 0.02 + 0.02 * u, -0.06 - 0.06 * u, x + s * 0.03, -0.012, 0.4 - 0.05 * u, 0.034, mix(BUFF, DARK, 0.45), DARK); }
      for (let r = 0; r < 3; r++) for (let k = 0; k < 17; k++) { const u = k / 16, x = s * u * 0.6; feather(x, 0.05 - r * 0.012 + 0.012 * u, -0.13 + r * 0.075 - 0.06 * u, x + s * 0.01, 0.034 - r * 0.014, 0.06 + r * 0.075 - 0.05 * u, 0.027, mix(PALE, BUFF, 0.3 + r * 0.2), mix(BUFF, DARK, r * 0.14)); }
      const o = pos.length / 3; for (let k = 0; k <= 8; k++) { const u = k / 8, x = s * u * 0.58, z = -0.1 - 0.075 * u; for (let j = 0; j <= 6; j++) { const a = j / 6 * Math.PI * 2; put(x, 0.032 + 0.02 * u + Math.sin(a) * (0.05 - 0.028 * u), z + Math.cos(a) * (0.09 - 0.05 * u), BUFF); } } for (let k = 0; k < 8; k++) for (let j = 0; j < 6; j++) { const a = o + k * 7 + j; idx.push(a, a + 7, a + 1, a + 1, a + 7, a + 8); } }));
    hand.add(mesh(() => { for (let k = 0; k < 10; k++) { const a = 1.5 - k * 0.155, len = k < 3 ? 0.5 : 0.52 + 0.022 * k - (k === 9 ? 0.09 : 0), x0 = s * (0.02 + k * 0.016), z0 = -0.02 - k * 0.006; feather(x0, 0.012, z0, x0 + s * Math.cos(a) * len, 0.012 + (k > 2 ? 0.05 + k * 0.006 : 0), z0 + Math.sin(a) * len, 0.036 - 0.0012 * k, mix(BUFF, DARK, 0.55), DARK); }
      for (let r = 0; r < 2; r++) for (let k = 0; k < 7; k++) { const a = 1.5 - k * 0.2; feather(s * k * 0.018, 0.028 - r * 0.008, -0.03, s * (k * 0.018 + Math.cos(a) * (0.17 + r * 0.07)), 0.026 - r * 0.012, -0.03 + Math.sin(a) * (0.17 + r * 0.07), 0.03, BUFF, mix(BUFF, DARK, 0.3 + 0.2 * r)); } }));
    arm.add(hand); arm.hand = hand; arm.side = s; B.add(arm); return arm; });
  window.__scene.add(B); return B;
}

// ---------- up, along, down ----------
const spot = () => { // room to stand under the bird
  const keep = [p.x, p.y, p.z]; p.y = height(p.x, p.z); freeSpot(); const ok = known(p.x, p.z) && valid(p.x, p.z, p.y) && p.y > sea(p.x, p.z) - 0.3, q = ok && [p.x, p.y, p.z]; [p.x, p.y, p.z] = keep; return q; };
function start() {
  if (F.on) return; if (window.__sail?.aboard || window.__room?.on || p.fall || window.__battle?.on) { toast('אי אפשר לצאת למעוף מכאן.'); return; }
  if (panel.open) panel.close(); stopTour(); endChat(); dismount(false); clearInput(); resetMotion(); Object.assign(F, { on: true, v: 9, bank: 0, up: 46, down: null, from: [p.x, p.y, p.z], was: [p.x, p.z], wasFirst: first }); if (first) changeView(false); p.y += 3; pitch = -0.12; p.vy = 0;
  toast('מעוף הנשר · גוררים את המבט כדי לכוון, וקדימה כדי להאיץ. לנחיתה: הכפתור, או Z.');
}
function stop(at) { F.on = false; F.down = null; if (bird) bird.visible = false; if (at) [p.x, p.y, p.z] = at; p.vy = p.pace = p.gait = p.grade = p.bank = 0; pitch = -0.05; if (F.wasFirst) changeView(true); updatePlace(); }
function land() { if (!F.on || F.down) return; const q = spot(); if (!q) { toast('אין כאן מקום לנחות. ממשיכים עוד קצת.'); return; } F.down = { a: [p.x, p.y, p.z], b: q, t: 0, long: cl((p.y - q[1]) / 22, 1.6, 6) }; }
F.toggle = () => (F.on ? land() : start());
F.move = (dt) => { // in place of the walk (core/motion.js), one step of the world
  if (Math.hypot(p.x - F.was[0], p.z - F.was[1]) > 60) { stop(); return false; } // the map or a story took the player elsewhere
  if (F.down) { const d = F.down, k = Math.min(1, d.t += dt / d.long), e = k * k * (3 - 2 * k); p.x = d.a[0] + (d.b[0] - d.a[0]) * e; p.z = d.a[2] + (d.b[2] - d.a[2]) * e; p.y = d.a[1] + (d.b[1] + 0.6 - d.a[1]) * e; F.bank = ease(F.bank, 0, 3, dt); pitch = ease(pitch, -0.12, 2, dt); F.was = [p.x, p.z]; if (k >= 1) stop(d.b); return true; }
  const side = cl(down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') + dx + pad.x, -1, 1), f = cl(down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown') + dz + pad.y, -1, 1), fast = running || down('ShiftLeft', 'ShiftRight') || pad.dash;
  F.bank = ease(F.bank, side, 2.4, dt); yaw += (F.bank * 0.75 + pad.lookX * 1.2) * dt; pitch = cl(pitch - dt * pad.lookY * 1.4, -1.0, 0.7);
  const climb = cl(pitch + 0.12, -0.75, 0.5); F.v = ease(F.v, 15 + 9 * Math.max(0, f) - 7 * Math.max(0, -f) + (fast ? 8 : 0) - 9 * Math.sin(climb), 0.9, dt);
  const wall = (m) => { const X = p.x + Math.sin(yaw) * m, Z = p.z - Math.cos(yaw) * m; return inCity(X, Z) && !valid(X, Z, p.y - 3, 3, 6); }, near = wall(5) || wall(10), far = near || wall(20) || wall(32) || wall(45); // towers and roofs ahead: over them, never through
  const d = F.v * Math.cos(climb) * dt * (near ? 0.04 : far ? 0.6 : 1), x = p.x + Math.sin(yaw) * d, z = p.z - Math.cos(yaw) * d; let y = p.y + F.v * Math.sin(climb) * dt;
  if (F.up > 0) { const u = Math.min(F.up, 14 * dt); F.up -= u; y += u; }
  if (known(x, z) && known(x + Math.sin(yaw) * 400, z - Math.cos(yaw) * 400)) { p.x = x; p.z = z; } else yaw += 0.8 * dt; // the edge of the land: the bird turns away
  const g = Math.max(ground(p.x, p.z), ground(p.x + Math.sin(yaw) * F.v, p.z - Math.cos(yaw) * F.v)) + (F.up > 0 ? 3 : LOW); if (y < g) y = Math.min(g, y + 16 * dt); y = Math.min(y, Math.max(p.y - 6 * dt, g + HIGH));
  if (far) y = p.y + 20 * dt;
  p.y = y; p.heading = yaw; p.vy = p.pace = p.gait = 0; F.was = [p.x, p.z]; integrateEffects(dt); updatePlace(); return true;
};
F.camera = (aspect) => { const back = aspect < 0.8 ? 5.2 : 4.3, c = Math.cos(pitch * 0.8), y = p.y + 1.05 - Math.sin(pitch * 0.8) * back; return [camAt(p.x - Math.sin(yaw) * back * c, y, p.z + Math.cos(yaw) * back * c, yaw, pitch - 0.1, aspect < 0.8 ? 0.95 : 0.66, aspect), false]; };
(window.__frameFX ||= []).push((t) => {
  if (!F.on) { if (bird) bird.visible = false; return; } if (!window.THREE || !window.__scene) return; bird ||= build(); bird.visible = true;
  const beat = F.up > 0 || F.down && F.down.t > 0.75 ? 1 : 0, k = F.beat = (F.beat || 0) + (beat - (F.beat || 0)) * 0.08, w = Math.sin(t * 7.5) * 0.5 * k, soft = Math.sin(t * 1.7) * 0.02;
  bird.position.set(p.x, p.y, p.z); bird.rotation.set(cl(pitch, -0.8, 0.5) * 0.7, -yaw, -F.bank * 0.62);
  for (const a of bird.wings) { a.rotation.z = a.side * (0.13 + w + soft - 0.05 * F.bank * a.side); a.hand.rotation.z = a.side * (0.07 + Math.sin(t * 7.5 - 0.9) * 0.45 * k + soft); a.rotation.y = a.side * (F.down ? 0.12 : 0.03); a.hand.rotation.y = -a.side * cl((F.v - 22) * 0.03, 0, 0.4); }
});
const extra0 = window.__room.extra; window.__room.extra = () => (F.on ? (F.down || F.up > 0 ? null : { label: 'נחיתה', run: land }) : extra0 && extra0());
const ride0 = toggleRide; toggleRide = function () { if (F.on) { toast('קודם נוחתים.'); return; } return ride0(); };
addEventListener('keydown', (e) => { if (e.code === 'KeyZ' && !e.repeat && !panel.open && $('load').hidden && !window.__arriving && !e.metaKey && !e.ctrlKey && !e.altKey) F.toggle(); });
const byLink = () => { if (!/^#eagle(-|$)/.test(location.hash)) return; const go = setInterval(() => { if (!$('load').hidden || window.__arriving || window.__linkWait || window.__arriveAt || !window.__scene) return; clearInterval(go); start(); }, 400); }; // #eagle, or #eagle-theatre and the like: first there, then up
byLink(); addEventListener('hashchange', byLink);
})();

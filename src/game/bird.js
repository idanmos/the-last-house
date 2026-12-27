// The griffon vulture: its body, and the pose that goes with each moment of its flight (game/flight.js).
(() => { 'use strict';
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mx = (a, b, k) => a + (b - a) * k;
function build(T) {
  const pos = [], col = [], idx = [], DARK = [0.055, 0.043, 0.034], BUFF = [0.36, 0.25, 0.15], PALE = [0.52, 0.42, 0.3], WHITE = [0.72, 0.66, 0.56], HORN = [0.2, 0.2, 0.19];
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: T.DoubleSide }), put = (x, y, z, c) => (pos.push(x, y, z), col.push(...c), pos.length / 3 - 1), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const mesh = (fill) => { pos.length = col.length = idx.length = 0; fill(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex([...idx]); g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.castShadow = true; m.frustumCulled = false; return m; };
  const tube = (rows, c, N = 14) => { const o = pos.length / 3; rows.forEach(([z, y, rx, ry, x = 0], i) => { for (let k = 0; k <= N; k++) { const a = k / N * Math.PI * 2; put(x + Math.cos(a) * rx, y + Math.sin(a) * ry, z, c(i, Math.sin(a))); } }); for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k < N; k++) { const a = o + i * (N + 1) + k, b = a + N + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); } };
  const limb = (a, b, ra, rb, c, N = 7) => { const o = pos.length / 3, d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = new T.Vector3(1, 0, 0).cross(d).normalize(), w = new T.Vector3().crossVectors(d, u); for (const [q, r] of [[a, ra], [b, rb]]) for (let k = 0; k <= N; k++) { const t = k / N * Math.PI * 2, s = Math.cos(t) * r, e = Math.sin(t) * r; put(q[0] + u.x * s + w.x * e, q[1] + u.y * s + w.y * e, q[2] + u.z * s + w.z * e, c); } for (let k = 0; k < N; k++) idx.push(o + k, o + k + 1, o + N + 1 + k, o + k + 1, o + N + 2 + k, o + N + 1 + k); };
  // a feather lies along a line from root to tip, with a raised shaft, so that light finds an edge on each one
  const feather = (x0, y0, z0, x1, y1, z1, w, c0, c1) => { const L = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / L, nz = (x1 - x0) / L, S = [[0, 0.55], [0.35, 1], [0.75, 0.92], [0.94, 0.55], [1, 0.08]], o = pos.length / 3;
    S.forEach(([t, k]) => { const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, z = z0 + (z1 - z0) * t, c = mix(c0, c1, t); put(x + nx * w * k, y - 0.006, z + nz * w * k, c); put(x, y + 0.006, z, mix(c, PALE, 0.12)); put(x - nx * w * k, y - 0.006, z - nz * w * k, c); });
    for (let i = 0; i < 4; i++) for (const j of [0, 1]) { const a = o + i * 3 + j; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } };
  const B = new T.Group(), part = (x, y, z, ...m) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.order = 'YXZ'; if (m.length) g.add(...m); B.add(g); return g; }; B.rotation.order = 'YXZ'; // the bird looks to -z
  B.add(mesh(() => { tube([[0.44, 0.02, 0.02, 0.02], [0.3, 0.02, 0.09, 0.06], [0.08, 0, 0.15, 0.12], [-0.16, 0, 0.15, 0.125], [-0.32, 0.02, 0.1, 0.09], [-0.36, 0.025, 0.07, 0.065]], (i, up) => mix(BUFF, PALE, 0.35 - up * 0.3)); tube([[-0.29, 0.02, 0.1, 0.09], [-0.34, 0.025, 0.115, 0.105], [-0.39, 0.03, 0.09, 0.085], [-0.42, 0.035, 0.045, 0.045]], () => WHITE); })); // and the ruff round the neck
  B.head = part(0, 0.035, -0.38, mesh(() => { tube([[0, 0, 0.042, 0.042], [-0.12, -0.005, 0.036, 0.038], [-0.18, -0.005, 0.043, 0.042], [-0.24, -0.01, 0.03, 0.032]], () => WHITE); tube([[-0.23, -0.011, 0.024, 0.026], [-0.29, -0.019, 0.014, 0.02], [-0.31, -0.037, 0.004, 0.008]], () => DARK); }));
  B.tail = part(0, 0.012, 0.34, mesh(() => { for (let k = -4; k <= 4; k++) feather(k * 0.012, -Math.abs(k) * 0.002, 0, k * 0.055, -0.022 - Math.abs(k) * 0.006, 0.34 - Math.abs(k) * 0.016, 0.034, BUFF, DARK); }));
  B.legs = [-1, 1].map((s) => part(s * 0.07, -0.07, 0.1, mesh(() => { limb([0, 0.03, 0], [0, -0.15, -0.03], 0.05, 0.026, BUFF); limb([0, -0.14, -0.03], [0, -0.29, 0], 0.017, 0.014, HORN); for (const a of [-0.45, 0, 0.45]) limb([0, -0.29, 0], [Math.sin(a) * 0.1, -0.305, -Math.cos(a) * 0.1], 0.013, 0.005, HORN, 5); limb([0, -0.29, 0], [0, -0.305, 0.05], 0.012, 0.005, HORN, 5); })));
  B.wings = [-1, 1].map((s) => { // the arm to the wrist, and the hand with its seven fingers
    const arm = part(s * 0.11, 0.06, -0.12), hand = new T.Group(); arm.rotation.order = 'XYZ'; hand.position.set(s * 0.56, 0.03, -0.1); arm.side = s; arm.hand = hand;
    arm.add(arm.skin = mesh(() => { for (let k = 0; k < 15; k++) { const u = k / 14, x = s * u * 0.6; feather(x, 0.02 + 0.02 * u, -0.06 - 0.06 * u, x + s * 0.03, -0.012, 0.4 - 0.05 * u, 0.034, mix(BUFF, DARK, 0.45), DARK); }
      for (let r = 0; r < 3; r++) for (let k = 0; k < 17; k++) { const u = k / 16, x = s * u * 0.6; feather(x, 0.05 - r * 0.012 + 0.012 * u, -0.13 + r * 0.075 - 0.06 * u, x + s * 0.01, 0.034 - r * 0.014, 0.06 + r * 0.075 - 0.05 * u, 0.027, mix(PALE, BUFF, 0.3 + r * 0.2), mix(BUFF, DARK, r * 0.14)); }
      const o = pos.length / 3; for (let k = 0; k <= 8; k++) { const u = k / 8, x = s * u * 0.58, z = -0.1 - 0.075 * u; for (let j = 0; j <= 6; j++) { const a = j / 6 * Math.PI * 2; put(x, 0.032 + 0.02 * u + Math.sin(a) * (0.05 - 0.028 * u), z + Math.cos(a) * (0.09 - 0.05 * u), BUFF); } } for (let k = 0; k < 8; k++) for (let j = 0; j < 6; j++) { const a = o + k * 7 + j; idx.push(a, a + 7, a + 1, a + 1, a + 7, a + 8); } }), hand);
    hand.add(hand.skin = mesh(() => { for (let k = 0; k < 10; k++) { const a = 1.5 - k * 0.155, len = k < 3 ? 0.5 : 0.52 + 0.022 * k - (k === 9 ? 0.09 : 0), x0 = s * (0.02 + k * 0.016), z0 = -0.02 - k * 0.006; feather(x0, 0.012, z0, x0 + s * Math.cos(a) * len, 0.012 + (k > 2 ? 0.05 + k * 0.006 : 0), z0 + Math.sin(a) * len, 0.036 - 0.0012 * k, mix(BUFF, DARK, 0.55), DARK); }
      for (let r = 0; r < 2; r++) for (let k = 0; k < 7; k++) { const a = 1.5 - k * 0.2; feather(s * k * 0.018, 0.028 - r * 0.008, -0.03, s * (k * 0.018 + Math.cos(a) * (0.17 + r * 0.07)), 0.026 - r * 0.012, -0.03 + Math.sin(a) * (0.17 + r * 0.07), 0.03, BUFF, mix(BUFF, DARK, 0.3 + 0.2 * r)); } }));
    return arm; });
  return B;
}
// S: place, heading h, pitch, bank, speed v; beat 0..1 and its phase ph; fold 0..1 of the wings; legs 0 (under the tail) .. 1 (reaching for the ground); brake 0..1; stand 0..1
function pose(B, S, t) {
  const down = Math.sin(S.ph), top = Math.cos(S.ph), late = Math.cos(S.ph - 0.9), up = Math.max(0, -down) * S.beat, open = 1 - S.fold, live = Math.sin(t * 1.7) * 0.018 + Math.sin(t * 0.73) * 0.014;
  B.position.set(S.x, S.y - (top - 0.2) * 0.075 * S.beat * (1 - S.stand), S.z); B.rotation.set(S.pitch, -S.h, -S.bank);
  for (const a of B.wings) { const s = a.side, H = a.hand, fast = cl((S.v - 17) * 0.03, 0, 0.5) * open;
    const lift = 0.13 + live + 0.85 * top * S.beat + 0.32 * S.brake * (1 - S.beat * 0.6) + 0.5 * S.raise, sweep = 0.03 + 0.3 * S.brake + 0.24 * down * S.beat - fast * 0.5;
    a.rotation.set(-0.3 * down * S.beat * open, s * mx(sweep, -1.42, S.fold), s * mx(lift, -0.05, S.fold) - 0.05 * S.bank); a.skin.scale.set(mx(1, 0.55, S.fold), 1, mx(1, 0.42, S.fold)); a.position.x = s * mx(0.11, 0.1, S.fold);
    H.position.x = s * 0.56 * mx(1, 0.55, S.fold); H.rotation.set(0, -s * mx(fast + 0.7 * up - 0.1 * S.brake, 0.1, S.fold), s * open * (0.07 + live + 0.5 * late * S.beat - 0.25 * up)); H.skin.scale.set(mx(1, 0.85, S.fold), mx(1, 0.5, S.fold), mx(1, 0.16, S.fold)); }
  B.tail.scale.x = 0.85 + 1.1 * S.brake + 0.25 * Math.abs(S.bank) + 0.3 * S.beat; B.tail.rotation.set(0.45 * S.brake + 0.1 * S.beat - 0.35 * S.stand, 0, 0.35 * S.bank);
  const look = S.stand * (Math.sin(t * 0.9) + Math.sin(t * 2.3) * 0.4) * 0.5; B.head.rotation.set(-S.pitch * 0.55 * (1 - S.stand) + 0.25 * S.stand, look, S.bank * 0.7); B.head.scale.z = 1 + 0.5 * S.stand; // the head stays level while the body tilts
  B.legs.forEach((l, i) => { const step = Math.sin(S.walk + i * Math.PI) * S.stride; l.rotation.x = mx(-1.45, -S.pitch + 0.75 * S.brake * (1 - S.stand) + step, S.legs); l.scale.y = mx(0.8, 1, S.legs) - 0.35 * S.crouch; });
}
window.__bird = { build, pose, HIP: 0.36 };
})();

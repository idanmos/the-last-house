// camels.js: the camel caravans (their shapes are in assets/caravan.js). The camel was sculpted from side photographs (tools: sculpt.py, build.py, gear.py), stands on a skeleton of 26 bones,
// and is drawn by instances: a small texture holds the bones, so one camel costs about a kilobyte a frame.
(() => { 'use strict';
const TAU = Math.PI * 2, CAP = 28, NB = 26, phone = matchMedia('(pointer: coarse)').matches, SHELLS = phone ? 6 : 10;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mx = (a, b, t) => a + (b - a) * t, sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const C = window.__caravan = { ready: false, list: [], drawn: 0, tris: 0 };

// ---------- the skeleton ----------
let J, PAR, set, tex, bones;
const ang = (dy, dz) => Math.atan2(-dz, -dy); // 0 = straight down, forward is positive
// every bone gets a place and a turn in the side plane (pitch), plus yaw and roll where needed; M = place * turn * back to the rest joint
function put(o, b, y, z, p, x = J[b][0], yaw = 0, roll = 0) { // writes the 3x4 matrix, rows first
  const cp = Math.cos(p), sp = Math.sin(p), cy = Math.cos(yaw), sy = Math.sin(yaw), cr = Math.cos(roll), sr = Math.sin(roll), j = J[b], k = o + b * 12;
  const a = [cy * cr + sy * sp * sr, -cy * sr + sy * sp * cr, sy * cp, cp * sr, cp * cr, -sp, -sy * cr + cy * sp * sr, sy * sr + cy * sp * cr, cy * cp];
  for (let r = 0; r < 3; r++) { bones[k + r * 4] = a[r * 3]; bones[k + r * 4 + 1] = a[r * 3 + 1]; bones[k + r * 4 + 2] = a[r * 3 + 2]; bones[k + r * 4 + 3] = [x, y, z][r] - a[r * 3] * j[0] - a[r * 3 + 1] * j[1] - a[r * 3 + 2] * j[2]; }
}
const at = (o, b, v) => { const k = o + b * 12; return [0, 4, 8].map(r => bones[k + r] * v[0] + bones[k + r + 1] * v[1] + bones[k + r + 2] * v[2] + bones[k + r + 3]); };
const DUTY = 0.63, FALL = { 17: 0, 9: 0.17, 21: 0.5, 13: 0.67 }; // the feet of one side move almost together: hind, then fore
C.stride = v => 1.45 + 0.4 * v;
const quick = v => sm(1.5, 3.8, v || 1), early = v => mx(0.17, 0.06, quick(v)), duty = v => mx(DUTY, 0.42, quick(v)) - 0.1 * sm(5, 7.5, v || 1); // from the walk to the pace: both feet of a side swing as one, and there is a moment when none is on the ground
C.step = (v, i) => [0, 0.5, 1 - early(v), 0.5 - early(v)][i];
// c: phase (turns), gait 0..1, pace, sit 0..1, t, id, slope, foot[4] ground heights under the feet, look (yaw), graze
function pose(c, slot) {
  const o = slot * NB * 12, run = quick(c.pace), Du = duty(c.pace), q = c.gait, t = c.t + c.id * 7.3, ph = c.phase, s = c.sit || 0, w = Math.sin(TAU * ph * 2 + 0.6), S = C.stride(c.pace || 1.1);
  // down: first on the front knees, then the hind legs fold, then the chest settles
  const f = 0.56 * sm(0, 0.36, s) + 0.44 * sm(0.62, 1, s), r = 0.06 * sm(0, 0.3, s) + 0.94 * sm(0.38, 0.8, s), breath = Math.sin(t * 1.1) * 0.004 * (1 - q);
  const fore = c.foot ? (c.foot[0] + c.foot[2]) / 2 : 0, hind = c.foot ? (c.foot[1] + c.foot[3]) / 2 : 0, yF = fore - f * 1.0, yR = hind - r * 1.0;
  const pit = Math.atan((yF - yR) / 1.05) + q * 0.014 * Math.sin(TAU * ph * 2 + 1.9), Y = 1.5 + (yF * 0.57 + yR * 0.43) + q * ((0.014 + 0.034 * run) * w - 0.022), sway = q * (0.018 + 0.016 * run) * Math.sin(TAU * ph + 0.5), roll = q * (0.034 + 0.02 * run) * Math.sin(TAU * ph + 0.9) + (c.tilt || 0);
  const cp = Math.cos(pit), sp = Math.sin(pit), R = (y, z) => [Y + (y - 1.5) * cp - (z + 0.1) * sp, -0.1 + (y - 1.5) * sp + (z + 0.1) * cp]; // from the rest pose to the moving trunk
  put(o, 0, Y, -0.1, pit, sway, 0, roll); { const [y, z] = R(1.62, 0.4); put(o, 1, y, z, pit + breath, sway, q * 0.03 * Math.sin(TAU * ph + 2), roll * 0.7); }
  { const [y, z] = R(1.75, 0); put(o, 25, y + q * 0.008 * Math.sin(TAU * ph * 2 - 0.4), z, pit, sway * 1.15, 0, roll * 1.25 + q * 0.012 * Math.sin(TAU * ph + 0.2)); }
  // neck and head: a slow nod with each pair of steps, the head stays level
  const g = c.graze || 0, look = c.look || 0, up = 0.24 * sm(0.5, 1, s), nod = q * 0.055 * Math.sin(TAU * ph * 2 + 2.6) + (1 - q) * 0.02 * Math.sin(t * 0.7);
  let [y, z] = R(J[2][1], J[2][2]), p = pit * 0.7 + nod + up - g * 0.75, x = sway, yaw = look * 0.25; put(o, 2, y, z, p, x, yaw, roll * 0.5);
  [x, y, z] = at(o, 2, J[3]); p += nod * 0.5 + up * 0.7 - g * 0.95; yaw += look * 0.3; put(o, 3, y, z, p, x, yaw); [x, y, z] = at(o, 3, J[4]); p += -nod * 0.6 - up * 0.9 - g * 0.25; yaw += look * 0.25; put(o, 4, y, z, p, x, yaw);
  [x, y, z] = at(o, 4, J[5]); p = mx(p, -0.02 + 0.03 * Math.sin(t * 0.43) - nod * 0.4, 0.85) - g * 0.45; yaw += look * 0.2; put(o, 5, y, z, p, x, yaw);
  const chew = c.chew ?? (Math.sin(t * 0.21 + c.id) > -0.2 ? 1 : 0), cy = t * 5.2; [x, y, z] = at(o, 5, J[6]); put(o, 6, y, z, p - 0.045 * chew * (1 + Math.sin(cy)) - (c.call || 0) * 0.32, x, yaw + 0.05 * chew * Math.cos(cy));
  const tw = 0.10 * q * Math.sin(TAU * ph) + 0.12 * Math.max(0, Math.sin(t * 0.9)) * Math.sin(t * 5); [y, z] = R(J[7][1], J[7][2]); put(o, 7, y, z, -0.12 * s, sway, tw * 0.6, tw); [x, y, z] = at(o, 7, J[8]); put(o, 8, y, z, -0.5 * s, x, tw, tw * 1.6);
  // legs: the foot is worked out first, then the knee between it and the trunk
  for (const b of [9, 13, 17, 21]) { const front = b < 17, k = front ? (b === 9 ? 0 : 2) : (b === 17 ? 1 : 3), u = (((ph + (front ? early(c.pace) + (b === 13 ? 0.5 : 0) : FALL[b])) % 1) + 1) % 1, G = c.foot ? c.foot[k] : 0, j = J[b], e = J[b + 1], n = J[b + 2], h = J[b + 3], mid = front ? -0.53 : 0.60;
    const st = u < Du, v = (u - Du) / (1 - Du), X = S * Du / 2, z0 = st ? mx(-X, X, u / Du) : mx(X, -X, v - 0.12 * Math.sin(TAU * v)), lift = st ? 0 : (front ? 0.13 : 0.11) * (1 + 0.9 * run) * Math.sin(Math.PI * v) ** 1.2;
    let tz = mx(h[2], mid + z0, q), ty = 0.10 + G + lift * q, foot = st ? 0 : -q * (front ? 0.75 : 0.5) * Math.sin(Math.PI * Math.min(1, v * 1.25)); const swing = q * -z0 / X;
    let up1 = pit * 0.5 + (front ? 0.36 : 0.40) * swing + (front ? 0 : 0.04 * q); const [jy, jz] = R(j[1], j[2]), sit = front ? 0 : 0.9 * sm(0.4, 0.8, s); up1 = mx(up1, sit, sm(0.05, 0.6, s));
    const c1 = Math.cos(up1), s1 = Math.sin(up1), ey = jy + (e[1] - j[1]) * c1 - (e[2] - j[2]) * s1, ez = jz + (e[1] - j[1]) * s1 + (e[2] - j[2]) * c1, l1 = Math.hypot(n[1] - e[1], n[2] - e[2]), l2 = Math.hypot(h[1] - n[1], h[2] - n[2]);
    const far = l1 + l2 - 0.004, dz = tz - ez; if (Math.hypot(ty - ey, dz) > far) { const y2 = ey - Math.sqrt(Math.max(0.01, far * far - dz * dz)); if (y2 > ty) { foot += cl((y2 - ty) / 0.11, 0, 0.8) * (dz < 0 ? 1 : -1) * (st ? 1 : 0.4); ty = y2; } } // the leg is straight: roll over the pad
    const d = cl(Math.hypot(ty - ey, tz - ez), 0.2, far), base = ang(ty - ey, tz - ez), bend = Math.acos(cl((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * (front ? 1 : -1);
    let a1 = base + bend, ky = ey - l1 * Math.cos(a1), kz = ez - l1 * Math.sin(a1), a2 = ang(ty - ky, tz - kz);
    if (s > 0) { const m = front ? sm(0.16, 0.4, s) : sm(0.56, 0.88, s), b1 = front ? Math.acos(cl((ey - 0.075 - G) / l1, 0.02, 1)) : -1.10, b2 = front ? -1.50 : 1.60; a1 = mx(a1, b1, m); a2 = mx(a2, b2, m); foot = mx(foot, front ? -1.75 : 0.55, m); ky = ey - l1 * Math.cos(a1); kz = ez - l1 * Math.sin(a1); }
    const wide = 1 + 0.25 * s, px = (b === 9 || b === 17 ? 1 : -1), X0 = i => J[i][0] + px * (front ? 0.02 : 0.05) * s;
    put(o, b, jy, jz, up1, J[b][0] + sway * 0.8); put(o, b + 1, ey, ez, a1 - ang(n[1] - e[1], n[2] - e[2]), X0(b + 1) + sway * 0.6); put(o, b + 2, ky, kz, a2 - ang(h[1] - n[1], h[2] - n[2]), X0(b + 2) * wide / (1 + 0.1 * s) + sway * 0.25);
    put(o, b + 3, ky - l2 * Math.cos(a2), kz - l2 * Math.sin(a2), foot + (c.slope || 0) * (1 - s), X0(b + 3) * wide / (1 + 0.1 * s)); }
  return o;
}
C.point = (slot, b, v) => at(slot * NB * 12, b, v); // where a point of the resting camel is now, in the camel's own space

// ---------- the meshes ----------
const bin = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
function geometry(T, d) { const g = new T.BufferGeometry(), A = (n, a, s, norm) => g.setAttribute(n, new T.BufferAttribute(a, s, norm)), P = new Int16Array(bin(d.p).buffer), F = new Float32Array(P.length);
  for (let i = 0; i < P.length; i++) F[i] = P[i] / 8192 * (d.s || 1); A('position', F, 3); const m4 = new Int8Array(bin(d.m).buffer), ao = new Float32Array(d.n); for (let i = 0; i < d.n; i++) ao[i] = m4[i * 4 + 3] / 127;
  A('aAo', ao, 1); A('normal', m4, 4, true); A('aCol', bin(d.c), 4, true); A('aBone', bin(d.b), 4, false); A('aWgt', bin(d.w), 4, true); if (d.u) { const u = new Int16Array(bin(d.u).buffer), f = new Float32Array(u.length); for (let i = 0; i < u.length; i++) f[i] = u[i] / 1024; A('uv', f, 2); }
  g.setIndex(new T.BufferAttribute(new Uint16Array(bin(d.i).buffer), 1)); g.tris = d.t; return g; }
// one picture holds the surfaces: fur, woven hair, striped wool, leather, wood, rope, palm basket, clay, bronze, and the strands of the hair cards
function surfaces(T) { const N = 256, c = document.createElement('canvas'); c.width = N * 4; c.height = N * 3; const x = c.getContext('2d', { willReadFrequently: true }); let sd = 5; const r = (a = 0, b = 1) => { sd = (sd * 16807) % 2147483647; return a + (b - a) * sd / 2147483647; };
  const tile = (i, base, f) => { x.save(); x.translate((i % 4) * N, (i >> 2) * N); x.beginPath(); x.rect(0, 0, N, N); x.clip(); x.fillStyle = `rgb(${base},${base},${base})`; x.fillRect(0, 0, N, N); f(); x.restore(); };
  const dash = (n, L, wd, a, lo, hi, al) => { for (let i = 0; i < n; i++) { const X = r(0, N), Y = r(0, N), l = L * r(0.5, 1.3), q = a + r(-0.35, 0.35), v = r(lo, hi) | 0; x.strokeStyle = `rgba(${v},${v},${v},${al})`; x.lineWidth = wd * r(0.6, 1.4); for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { if (X + ox < -L * 2 || X + ox > N + L * 2 || Y + oy < -L * 2 || Y + oy > N + L * 2) continue; x.beginPath(); x.moveTo(X + ox, Y + oy); x.quadraticCurveTo(X + ox + Math.cos(q) * l * 0.5 + r(-2, 2), Y + oy + Math.sin(q) * l * 0.5, X + ox + Math.cos(q + 0.25) * l, Y + oy + Math.sin(q + 0.25) * l); x.stroke(); } } };
  tile(0, 165, () => { for (let i = 0; i < 40; i++) { const v = r(120, 205) | 0, X = r(0, N), Y = r(0, N), R = r(14, 40); for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { const g = x.createRadialGradient(X + ox, Y + oy, 0, X + ox, Y + oy, R); g.addColorStop(0, `rgba(${v},${v},${v},.35)`); g.addColorStop(1, `rgba(${v},${v},${v},0)`); x.fillStyle = g; x.fillRect(0, 0, N, N); } } dash(5200, 15, 1, 1.15, 85, 245, 0.42); });
  const weave = (a, b, per) => { for (let j = 0; j < N; j += per) for (let i = 0; i < N; i += per) { const e = ((i / per + j / per) & 1), v = (e ? a : b) + r(-22, 22) | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(i, j, per, per); x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(i, j + per - 1, per, 1); } };
  tile(1, 150, () => { weave(190, 128, 4); dash(700, 12, 0.8, 0.4, 60, 240, 0.35); });
  tile(2, 170, () => { weave(215, 175, 4); });
  tile(3, 170, () => { dash(900, 18, 1, 0.8, 110, 215, 0.25); for (let i = 0; i < 260; i++) { x.strokeStyle = `rgba(60,60,60,${r(0.05, 0.3)})`; x.beginPath(); const X = r(0, N), Y = r(0, N); x.moveTo(X, Y); x.lineTo(X + r(-14, 14), Y + r(-14, 14)); x.stroke(); } });
  tile(4, 165, () => { for (let j = 0; j < N; j++) { const v = 160 + 38 * Math.sin(j * 0.21 + 2 * Math.sin(j * 0.049)) + r(-26, 26) | 0; x.strokeStyle = `rgba(${v},${v},${v},.8)`; x.beginPath(); x.moveTo(0, j); x.bezierCurveTo(N * 0.3, j + 3, N * 0.6, j - 3, N, j); x.stroke(); } });
  tile(5, 120, () => { for (let k = -4; k < 12; k++) { const g = x.createLinearGradient(0, 0, 22, 14); x.save(); x.translate(k * 32, 0); x.rotate(0); x.fillStyle = '#ddd'; x.beginPath(); x.moveTo(0, 0); x.lineTo(24, 0); x.lineTo(24 + 128, N); x.lineTo(128, N); x.fill(); x.restore(); } dash(1500, 14, 1, 1.0, 90, 235, 0.35); });
  tile(6, 120, () => { for (let j = 0; j < N; j += 16) for (let i = 0; i < N; i += 32) { const o = (j / 16 & 1) * 16, v = r(165, 235) | 0; for (const q of [0, -N]) { x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.ellipse(i + o + 16 + q, j + 8, 15.5, 6.8, 0.22, 0, TAU); x.fill(); x.strokeStyle = 'rgba(70,70,70,.45)'; for (let l = -1; l < 2; l++) { x.beginPath(); x.moveTo(i + o + 4 + q, j + 6 + l * 3); x.lineTo(i + o + 28 + q, j + 10 + l * 3); x.stroke(); } } } });
  tile(7, 195, () => { for (let j = 0; j < N; j += 3) { const v = 195 + r(-22, 22) | 0; x.fillStyle = `rgba(${v},${v},${v},.6)`; x.fillRect(0, j, N, 3); } dash(300, 5, 1.6, 0, 120, 235, 0.3); });
  tile(8, 175, () => dash(900, 6, 1.4, 0.6, 110, 230, 0.25));
  const im = x.getImageData(0, 0, c.width, c.height), D = im.data; // the strands need see-through ground: four locks of hair in the tenth square
  const s = document.createElement('canvas'); s.width = s.height = N; const y = s.getContext('2d'); for (let k = 0; k < 4; k++) for (let i = 0; i < 42; i++) { const X = k * 64 + 32 + r(-19, 19), e = k * 64 + 32 + (X - k * 64 - 32) * r(0.2, 1.1) + r(-6, 6), L = r(150, 252), v = r(150, 255) | 0; y.strokeStyle = `rgb(${v},${v},${v})`; y.lineWidth = r(1.4, 3.6); y.beginPath(); y.moveTo(X, 0); y.quadraticCurveTo(X + r(-5, 5), L * 0.5, cl(e, k * 64 + 3, k * 64 + 61), L); y.stroke(); }
  const mk = (cv, w) => { const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = w; t.anisotropy = 4; t.flipY = false; return t; }; x.putImageData(im, 0, 0); // each surface on its own sheet, so that small copies do not bleed
  const cut = i => { const q = document.createElement('canvas'); q.width = q.height = N; q.getContext('2d').drawImage(c, (i % 4) * N, (i >> 2) * N, N, N, 0, 0, N, N); return q; }, all = document.createElement('canvas'); void all;
  const L = new Uint8Array(N * N * 4 * 8); for (let i = 1; i < 9; i++) L.set(cut(i).getContext('2d').getImageData(0, 0, N, N).data, (i - 1) * N * N * 4); const arr = new T.DataArrayTexture(L, N, N, 8); arr.wrapS = arr.wrapT = T.RepeatWrapping; arr.minFilter = T.LinearMipmapLinearFilter; arr.magFilter = T.LinearFilter; arr.generateMipmaps = true; arr.anisotropy = 4; arr.needsUpdate = true;
  const F = new Uint8Array(N * N * 4), cell = 4, H = []; for (let i = 0; i < (N / cell) ** 2; i++) H.push([r(0, cell), r(0, cell), r(0.35, 1), r()]); // the length and the shade of every hair
  for (let Y = 0; Y < N; Y++) for (let X = 0; X < N; X++) { let b = 0, g = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const cx = Math.floor(X / cell) + i, cy = Math.floor(Y / cell) + j, q = H[((cy + N / cell) % (N / cell)) * (N / cell) + (cx + N / cell) % (N / cell)], d = Math.hypot(X - cx * cell - q[0], Y - cy * cell - q[1]), v = q[2] * cl(1.25 - d / 2.2); if (v > b) { b = v; g = q[3]; } } const k = (Y * N + X) * 4; F[k] = b * 255; F[k + 1] = g * 255; F[k + 3] = 255; }
  const sh = new T.DataTexture(F, N, N); sh.wrapS = sh.wrapT = T.RepeatWrapping; sh.minFilter = T.LinearMipmapLinearFilter; sh.magFilter = T.LinearFilter; sh.generateMipmaps = true; sh.needsUpdate = true;
  return { shell: sh, fur: mk(cut(0), T.RepeatWrapping), gear: arr, hair: mk(s, T.ClampToEdgeWrapping) }; }
const HEAD = `
uniform highp sampler2D uBones; uniform float uT; attribute vec4 aCol, aBone, aWgt, aAt, aLook; attribute float aAo; varying vec4 vC; varying vec3 vR, vRn, vTint; varying float vAo, vLoad, vLayer;
int row; mat4 bone(float b) { int i = int(b) * 3; return transpose(mat4(texelFetch(uBones, ivec2(i, row), 0), texelFetch(uBones, ivec2(i + 1, row), 0), texelFetch(uBones, ivec2(i + 2, row), 0), vec4(0., 0., 0., 1.))); }
mat4 gM; vec3 spin(vec3 p) { float c = cos(aAt.w), s = sin(aAt.w); return vec3(c * p.x - s * p.z, p.y, s * p.x + c * p.z); }
`;
// loose cloth and tassels swing with the walk and the wind (aLook.xyz); they never swing into the animal
const SWING = `float fr = mod(aCol.a * 255. + .5, 16.) / 15.; float sd = sign(pp.x + 1e-4), out1 = aLook.x * sd; out1 = out1 < 0. ? out1 * .12 : out1;
  pp += fr * (vec3(sd * (out1 + .35 * abs(aLook.y) + length(aLook.xy) * .22 * sin(uT * 5.1 + pp.z * 11. + sd)), .8 * abs(aLook.x) * fr, aLook.y) + normal * aLook.z * (sin(uT * 2.3 + pp.x * 2.1 + pp.z * 1.4) + .5 * sin(uT * 4.1 - pp.x * 3.7 + pp.z * 2.9)));`;
// short fur: the skin drawn again a few times, a little farther out each time, with only the hairs that reach that far
const FUR = `float h = vLayer * (.008 + .010 * smoothstep(1.5, 2.1, pp.y) * smoothstep(-1.2, -.3, pp.z)) * (1. - .8 * smoothstep(-1.45, -1.6, pp.z)) * smoothstep(.12, .7, pp.y) + .001; pp += normal * h + vec3(0., -.55, .75) * h * vLayer;`;
const BUMP = `vec3 bumpy(vec3 N, vec3 P, float h, float k) { vec3 a = dFdx(P), b = dFdy(P), r1 = cross(b, N), r2 = cross(N, a); float D = dot(a, r1); vec3 g = sign(D) * (dFdx(h) * r1 + dFdy(h) * r2); vec3 q = abs(D) * N - k * g; float l = dot(q, q); return l > 1e-24 ? q * inversesqrt(l) : N; }\n`;
// the baked light darkens what the open sky cannot reach; pale things pass some of it on
const LIGHT = `{ float o = gAo; vec3 al = diffuseColor.rgb, A = 2.0404 * al - .3324, B = -4.7951 * al + .6417, D = 2.7552 * al + .6903, m = max(vec3(o), ((o * A + B) * o + D) * o); reflectedLight.indirectDiffuse *= m; reflectedLight.indirectSpecular *= o; reflectedLight.directDiffuse *= mix(1., o, .25); }`;
// at the edge of a thin triangle the smoothing reads values from outside it, so they are brought back into range: unclamped, they made glowing dots
const SAFE = 'vec4 gC = clamp(vC, 0., 1.); float gA0 = clamp(vAo, 0., 1.);\n';
const uT = { value: 0 };
function material(T, kind, S, depth) { const hair = kind === 'hair', fur = kind === 'fur' || kind === 'shell', shell = kind === 'shell', gear = kind === 'gear', m = depth ? new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }) : new T.MeshStandardMaterial({ roughness: 0.9, side: fur ? T.FrontSide : T.DoubleSide });
  m.onBeforeCompile = s => { s.uniforms.uBones = { value: tex }; s.uniforms.uSurf = { value: S[shell ? 'fur' : kind] }; s.uniforms.uT = uT; if (shell) s.uniforms.uHairs = { value: S.shell };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD + (fur ? '' : 'varying vec2 vQ;\n')).replace('void main() {', `void main() { row = int(mod(aLook.w, 64.)); vLayer = floor(aLook.w / 64.) / ${SHELLS}.; vLoad = step(.25, fract(aLook.w)); vAo = aAo; gM = bone(aBone.x) * aWgt.x + bone(aBone.y) * aWgt.y + bone(aBone.z) * aWgt.z + bone(aBone.w) * aWgt.w; vC = aCol; vR = position; vRn = normal; vTint = aLook.rgb; vec3 pp = position; ${gear ? SWING : shell ? FUR : ''} ${fur ? '' : ' vQ = uv;'}`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = spin(mat3(gM) * normal) + vec3(0., 1e-3, 0.);').replace('#include <begin_vertex>', 'vec3 transformed = spin((gM * vec4(pp, 1.)).xyz) + aAt.xyz;');
    if (depth) return; const lay = gear ? 'uniform mediump sampler2DArray uSurf;' : 'uniform sampler2D uSurf;' + (shell ? ' uniform sampler2D uHairs;' : '');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vC; varying vec3 vR, vRn, vTint; varying float vAo, vLoad, vLayer; ' + (fur ? '' : 'varying vec2 vQ; ') + 'float gH, gGl, gAo, gK; ' + lay + '\n' + BUMP)
      .replace('#include <color_fragment>', SAFE + (fur ? `vec3 w = abs(vRn); w /= w.x + w.y + w.z + 1e-4; vec2 side = vec2(vR.z, -vR.y); gH = texture2D(uSurf, side * 2.6).r * w.x + texture2D(uSurf, vec2(vR.x, vR.z) * 2.6).r * w.y + texture2D(uSurf, vec2(vR.x + .4, -vR.y) * 2.6).r * w.z;
        gGl = step(.9, gC.a); gAo = mix(gA0, min(1., gC.a / .8), vLoad * (1. - gGl)); gK = 1.; float soft = texture2D(uSurf, side * .55 + .3).r; diffuseColor.rgb = mix(gC.rgb * 1.6 * vTint * (.42 + .62 * gH + .36 * soft), gC.rgb, gGl);
        ${shell ? `if (gC.a > .9) discard; vec2 hq = (w.x > w.y && w.x > w.z ? side : w.y > w.z ? vR.xz : vec2(vR.x, -vR.y)) * 7.; vec2 hs = texture2D(uHairs, hq).rg; if (hs.r < vLayer * .92 + .04) discard; diffuseColor.rgb *= (.62 + .55 * vLayer) * (.8 + .45 * hs.g); gH = 0.;` : ''}
        if (vR.z < -1.55 && vR.y > 1.7) { vec2 q = vec2(-vR.z, vR.y), a = vec2(1.768, 1.853), b = vec2(1.814, 1.826) - a; float d = length(q - a - b * clamp(dot(q - a, b) / dot(b, b), 0., 1.)); float lip = abs(q.y - (1.772 + .9 * (1.80 - q.x) * (1.80 - q.x))) + max(0., 1.61 - q.x); // nostril and mouth
          diffuseColor.rgb *= mix(.16, 1., smoothstep(.0005, .0075, d)) * mix(.25, 1., smoothstep(.001, .005, lip)); }`
        : hair ? `vec4 hx = texture2D(uSurf, vQ); if (hx.a < .42) discard; gH = 0.; gGl = 0.; gAo = .85; gK = 0.; diffuseColor.rgb = gC.rgb * 1.6 * vTint * (.45 + .7 * hx.r) * mix(.8, 1.12, vQ.y);`
        : `float id = floor((gC.a * 255. + .5) / 16.); vec2 fq = fwidth(vQ); gK = 1. - smoothstep(.0015, .006, max(fq.x, fq.y)); gAo = gA0; gH = texture(uSurf, vec3(vQ, id == 8. ? 0. : id)).r; gGl = id == 7. ? .55 : id == 2. ? .3 : 0.; vec3 k = gC.rgb * 1.6;
        if (id == 1.) { // a striped rug: every edge is softened by the width of a pixel, and far away the stripes melt into their mean colour
          vec3 red = vec3(.27, .035, .022), blue = vec3(.03, .05, .10), dark = vec3(.035, .025, .02), cream = vec3(.50, .40, .26), base = k; float c = vQ.y * .9, W = fwidth(c) * .75 + .002, y = fract(c), x = abs(fract(vQ.x * 2.) - .5), z = x * .12;
          #define BAND(a, b) (smoothstep(a - W, a + W, y) * (1. - smoothstep(b - W, b + W, y)))
          k = mix(k, dark, BAND(-1., .07)); k = mix(k, red, BAND(.07, .24)); float lz = abs(y - .155) / .06 + abs(fract(vQ.x * 4.) - .5) * 2.4; k = mix(k, cream, 1. - smoothstep(.55 - W * 16., .55 + W * 16., lz)); k = mix(k, dark, 1. - smoothstep(.22 - W * 16., .22 + W * 16., lz));
          k = mix(k, dark, BAND(.24, .28 + z)); k = mix(k, dark, BAND(.46, .50)); k = mix(k, base * .72, BAND(.50, .62)); k = mix(k, blue, BAND(.62, .66)); k = mix(k, red * 1.3, BAND(.84, .90)); k = mix(k, dark, BAND(1., 2.));
          k = mix(k, base * .52 + red * .28 + dark * .2, smoothstep(.12, .4, W)); }
        if (id == 0.) { float c = vQ.y * .5 + .13, W = fwidth(c) + .002, y = fract(c); k *= mix(1., mix(1.7, .6, smoothstep(.10 - W, .10 + W, y)), (1. - smoothstep(.16 - W, .16 + W, y)) * smoothstep(-W, W, y)); }
        if (id == 8.) { float th = vQ.y * 20., tw = fwidth(th); k *= mix(1., .55 + .9 * abs(fract(th) - .5) * 2., 1. - smoothstep(.3, .8, tw)); } // the threads of a tassel
        diffuseColor.rgb = k * (.35 + .95 * mix(.66, gH, .35 + .65 * gK));`))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.93, ' + (fur ? '.12' : '.5') + ', gGl);').replace('#include <normal_fragment_maps>', hair || shell ? 'normal = normalize(vNormal);' : 'normal = bumpy(normal, -vViewPosition, gH, gK * ' + (fur ? '.0055 * (1. - gGl)' : '.006') + ');')
      .replace('#include <aomap_fragment>', LIGHT); };
  m.customProgramCacheKey = () => 'caravan2' + kind + !!depth; return m; }
C.build = (T, D, scene) => { J = D.joints; PAR = D.parent; bones = new Float32Array(CAP * NB * 12); tex = new T.DataTexture(bones, NB * 3, CAP, T.RGBAFormat, T.FloatType); tex.minFilter = tex.magFilter = T.NearestFilter; tex.generateMipmaps = false;
  const S = surfaces(T); C.gearMap = S.gear; const mats = {}; for (const k of ['fur', 'hair', 'gear', 'shell']) mats[k] = [material(T, k, S), material(T, k === 'gear' ? k : 'fur', S, true)];
  const make = (d, kind, cap, name, shadow = true) => { const g = geometry(T, d), at = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(T.DynamicDrawUsage), lk = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(T.DynamicDrawUsage), q = new T.InstancedBufferGeometry(); q.setIndex(g.index); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setAttribute('aAt', at); q.setAttribute('aLook', lk); q.instanceCount = 0;
    const m = new T.Mesh(q, mats[kind][0]); m.customDepthMaterial = mats[kind][1]; m.frustumCulled = false; m.castShadow = shadow; m.receiveShadow = true; m.name = 'caravan ' + name; m.visible = false; scene.add(m); return { m, g: q, at, lk, n: 0, tris: g.tris }; };
  set = { body: D.body.map((d, i) => make(d, 'fur', CAP, 'body' + i)), shell: make(D.body[0], 'shell', SHELLS * (phone ? 1 : 3), 'fur', false), hair: make(D.hair, 'hair', 6, 'hair', false), saddle: make(D.saddle, 'gear', CAP, 'saddle'), far: make(D.saddleFar, 'gear', CAP, 'saddle far'), mid: make(D.saddleMid, 'gear', CAP, 'saddle mid'), loads: D.loads.map((d, i) => make(d, 'gear', CAP, 'load' + i)), loadsFar: D.loadsFar.map((d, i) => make(d, 'gear', CAP, 'load far' + i)), camp: make(D.camp, 'gear', 1, 'camp'), campFar: make(D.campFar, 'gear', 1, 'camp far') };
  for (let b = 0; b < NB; b++) for (const k of [0, 5, 10]) bones[(CAP - 1) * NB * 12 + b * 12 + k] = 1; // the last row stands still, for the camp
  C.meshes = [...set.body, set.shell, set.hair, set.saddle, set.mid, set.far, ...set.loads, ...set.loadsFar, set.camp, set.campFar]; C.ready = true; };
const add = (M, c, w, a, O) => { const i = M.n; if ((i + 1) * 4 > M.at.array.length) return; M.n++; M.at.array.set([c.x - O[0], c.y - O[1], c.z - O[2], c.heading], i * 4); M.lk.array.set([a[0], a[1], a[2], w], i * 4); };
// draws the camels of the list, the nearest first; d2 is the squared distance from the eye. swing: how far the loose cloth hangs out of true
const STILL = [0, 0, 0.004];
C.draw = (list, O, place, t = 0) => { uT.value = t % 1000; for (const M of C.meshes) M.n = 0; let hairy = 0; C.tris = 0; list = list.slice(0, CAP);
  list.forEach((c, i) => { const l = c.d2 < (phone ? 90 : 200) ? 0 : c.d2 < (phone ? 700 : 1600) ? 1 : 2, load = c.load >= 0 && c.load < 4 ? 0.5 : 0, w = c.swing || STILL; c.slot = i; pose(c, i); add(set.body[l], c, i + load, c.tint, O);
    if (!l && hairy++ < (phone ? 3 : 6)) add(set.hair, c, i, c.tint, O); if (c.d2 < (phone ? 16 : 36) && C.fur !== false && !window.__lowFx) for (let k = 1; k <= SHELLS; k++) add(set.shell, c, i + load + 64 * k, c.tint, O);
    if (c.load >= 0 || c.saddled) { add(l ? l < 2 ? set.mid : set.far : set.saddle, c, i, w, O); if (c.load >= 0) add((l ? set.loadsFar : set.loads)[c.load], c, i, w, O); } });
  if (place) add(place.d2 < 900 ? set.camp : set.campFar, place, CAP - 1, place.wind || STILL, O);
  for (const M of C.meshes) { M.g.instanceCount = M.n; M.m.visible = M.n > 0; M.m.position.set(...O); C.tris += M.n * M.tris; if (M.n) for (const a of [M.at, M.lk]) { a.clearUpdateRanges(); a.addUpdateRange(0, M.n * 4); a.needsUpdate = true; } } C.drawn = list.length; if (list.length || place) tex.needsUpdate = true; };
C.TINT = [[0.46, 0.285, 0.145], [0.54, 0.36, 0.20], [0.36, 0.20, 0.10], [0.55, 0.40, 0.25], [0.27, 0.155, 0.085], [0.50, 0.32, 0.17]]; // fawn, sand, chestnut, pale, dark brown
// ---------- the caravans in the world ----------
const STEP = 4.1, SPEED = 1.15, near = (a, b, r) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2 < r * r, SEE = phone ? 105 : 160;
const turnTo = (a, b) => { let d = b - a; if (d > Math.PI || d < -Math.PI) { d %= Math.PI * 2; if (d > Math.PI) d -= Math.PI * 2; else if (d < -Math.PI) d += Math.PI * 2; } return d; }, ease = (a, b, k) => a + (b - a) * Math.min(1, k);
// a path is a line of points one metre apart
function track(P) { const o = [], c = (a, b, d, e, t) => 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t); let left = 0;
  for (let i = 0; i + 1 < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[i], d = P[i + 1], e = P[Math.min(P.length - 1, i + 2)], L = Math.hypot(d[0] - b[0], d[1] - b[1]); for (; left < L; left++) o.push([c(a[0], b[0], d[0], e[0], left / L), c(a[1], b[1], d[1], e[1], left / L)]); left -= L; }
  return lineOf(o); }
function lineOf(o) { o.at = s => { s = cl(s, 0, o.length - 1.001); const i = s | 0, f = s - i; return [mx(o[i][0], o[i + 1][0], f), mx(o[i][1], o[i + 1][1], f)]; }; return o; }
// The way is cleared before anybody walks it, and looked over again a little ahead of the first camel: what has come to stand there since is walked round
const W = window.__way, WIDE = 0.8, run = (g, ms) => { const t = performance.now(); let r; do r = g.next(); while (!r.done && performance.now() - t < ms); return r; };
const shut = (P, a, b) => { for (let i = Math.max(0, a | 0); i <= b && i < P.length; i++) { const h = height(P[i][0], P[i][1], 1e4); if (h == null || W.still(P[i][0], P[i][1], h, WIDE - 0.15)) return true; } return false; };
function look(V, dt, d) { // gives true while the caravan must stand and wait for its way
  if (V.fix) { const r = run(V.fix.g, C.ms); if (!r.done) return true; const { a, b } = V.fix, L = r.value.pieces; V.fix = null; if (L.length !== 1) { V.shut = 20; return true; } const add = L[0].length - (b - a); V.path = lineOf([...V.path.slice(0, a), ...L[0], ...V.path.slice(b)]); V.path.camp = V.camp0; if (V.camp0 != null && V.camp0 >= b) { V.path.camp = V.camp0 += add; if (V.home > 0 && V.home < 1e9) V.home += add; } if (V.s >= b) V.s += add; return false; }
  if (V.shut > 0) { V.shut -= dt; return true; } if ((V.eye = (V.eye || 0) - dt) > 0) return false; V.eye = 0.6; const from = V.seen ? V.s + 1.2 : V.s - V.len - 2; if (V.ver !== W.version) V.eye = 0.1; V.ver = W.version;
  if (!shut(V.path, from, V.s + 16)) return false; const a = Math.max(0, Math.floor(V.seen ? V.s + 1 : V.s - V.len - 12)), b = Math.min(V.path.length, Math.floor(V.s + 60)); V.fix = { a, b, g: W.path(V.path.slice(a, b), WIDE) }; return true; }
// who stands before a camel or its leader: the whole string waits, for they are tied to each other
const mine = (V, o) => o.herd === V, FRONT = 1.75;
function held(V, dt) { let by = null; for (const c of V.camels) { const si = Math.sin(c.heading), co = Math.cos(c.heading); W.near(c.x + si * FRONT, c.z - co * FRONT, c.y, c.off ? 0.35 : 0.6, null, v => { if (!mine(V, v.o) && !v.o.rope) by = v; }); if (by) break; }
  if (!by) for (const n of V.men) if (!n.rider && !n.house) { W.near(n.x + Math.sin(n.angle) * 0.5, n.z - Math.cos(n.angle) * 0.5, n.y, 0.2, n, v => { if (!mine(V, v.o) && !v.o.rope) by = v; }); if (by) break; }
  V.stood = by ? (V.stood || 0) + dt : 0; if (V.stood > 7) { V.stood = 0; const q = by.o; W.things('stands before ' + V.no, [{ shape: W.disc(q === p && p.riding ? 1.3 : 0.6), x: q.x, y: q.y, z: q.z }], true); V.forget = 40; } if (V.forget > 0 && (V.forget -= dt) <= 0) W.things('stands before ' + V.no, null, true); return !!by; }
W.movers('caravans', add => { for (const V of C.list) if (V.seen) { for (const c of V.camels) { add(c, 0.55, [-1.05, -0.25, 0.55], c.heading); if (!c.sit) { c.call1 ||= { soft: true, herd: V }; c.call1.x = c.x; c.call1.z = c.z; c.call1.y = c.y; if (V.v > 0 || V.stood) add(c.call1, 0.8, [2.1], c.heading); }
      const L = c.tie || (c.lead && !c.lead.house ? c.lead : null); if (L && !c.sit) { const r = c.rope ||= { rope: true, herd: V }, si = Math.sin(c.heading), co = Math.cos(c.heading), ax = c.x + si * 1.3, az = c.z - co * 1.3, bx = c.tie ? L.x - Math.sin(L.heading) * 1.3 : L.x, bz = c.tie ? L.z + Math.cos(L.heading) * 1.3 : L.z; r.x = ax; r.z = az; r.y = c.y; const l = Math.hypot(bx - ax, bz - az); if (l > 0.5) add(r, 0.15, [l * 0.3, l * 0.7], Math.atan2(bx - ax, az - bz)); } }
    for (const n of V.men) if (!n.rider) add(n, 0.24); } if (C.malchu) add(C.malchu, 0.55, [-1.05, -0.25, 0.55], C.malchu.heading); });
let ids = 9000;
function man(x, z, look = {}) { const id = ids++, n = { x, z, y: height(x, z), id, kind: 'traveler', nabatean: true, group: 'nabatean', visitor: false, home: [x, z], path: null, index: 0, phase: id, angle: 0, look: 0, wave: 0, wait: 0, vx: 0, vz: 0, gait: 0, grace: 0, s: 0.97 + (id * 7 % 5) * 0.018, pace: 1.1, cool: 0, stuck: 0, color: 0x8a6a46, talk: 0, chat: 0, buddy: null, hasBeast: true, cv: greet, ...look }; crowd.push(n); return n; }
function greet(bearing, d, dt, t) { const n = this, on = n.talk > 0, seat = !!n.house; // called by walkers() in street.js instead of the usual wandering
  if (on && !seat && !n.rider) n.angle += cl(turnTo(n.angle, bearing), -dt * 3, dt * 3); n.look = ease(n.look, d < 6 || on ? cl(turnTo(n.angle, bearing), -0.9, 0.9) : 0.15 * Math.sin(t * 0.7 + n.id), dt * 5);
  n.wave = ease(n.wave, on && !n.rider ? 0.35 + 0.4 * Math.max(0, Math.sin(t * 2.5 + n.id)) : 0, dt * 6); n.nod = on ? 0.011 * Math.sin(6.5 * t + n.id) : 0; }
const camel = (k, load, more) => ({ x: 0, z: 0, y: 0, heading: 0, id: k * 1.7 + load, tint: C.TINT[k % C.TINT.length], load, phase: (k * 0.37) % 1, pace: SPEED, gait: 0, sit: 0, want: 0, look: 0, graze: 0, call: 0, foot: [0, 0, 0, 0], goal: [0, 0, 0, 0], d2: 1e9, k, ...more });
// the master rides in front; behind him strings of camels, each led on foot, tied head to tail (Mishnah Shabbat 5:3); a guard closes the line
let count = 0;
function caravan(path, strings, o) { const V = { path: Object.assign(lineOf(path.slice()), { camp: path.camp }), camp0: path.camp, no: ++count, s: 60, v: 0, state: 'walk', wait: 0, camels: [], men: [], ropes: [], ...o }; let off = 0, k = V.seed || 0;
  const M = man(0, 0); M.off = 0; V.men.push(M); const mc = camel(k++, 4, { off: 0, rider: M }); V.camels.push(mc); off = 4.3;
  for (const n of strings) { const L = man(0, 0); L.off = off; V.men.push(L); off += 2.7; let head = null; for (let i = 0; i < n; i++) { const c = camel(k, k % 4, { off, bell: i === n - 1, lead: head ? null : L, tie: head }); k++; V.camels.push(c); head = c; off += STEP; } off += 0.4; }
  const G = man(0, 0); G.off = off - 0.5; V.men.push(G); V.len = G.off; V.home = path.camp != null ? path.camp : 1e9; for (const q of [...V.camels, ...V.men]) q.herd = V; C.list.push(V); return V; }
function ground(c, fast, dt = 1) { const si = Math.sin(c.heading), co = Math.cos(c.heading), Y = (u, w) => height(c.x + co * u - si * w, c.z + si * u + co * w, c.y);
  if (fast || c.h == null || dt > 0.04 || (C.tick + c.k) % 4 === 0) { const h = Y(0, 0), g = c.goal; c.h = h; [[0.12, -0.53], [0.12, 0.6], [-0.12, -0.53], [-0.12, 0.6]].forEach(([u, w], i) => g[i] = cl(Y(u, w), h - 0.5, h + 0.5)); }
  const k = fast ? 1 : Math.min(1, dt * 11); c.y = ease(c.y, c.h, k); for (let i = 0; i < 4; i++) c.foot[i] = ease(c.foot[i], c.goal[i] - c.y, k); }
const groan = c => { if (c.call < 0.05) { c.call = 1; animalCall('camel', c.x, c.z, 0.5); } };
function kneel(c, dt) { // about six seconds down, seven up
  if (c.sit !== c.want) { if (c.sit === 0 || c.sit === 1) groan(c); c.sit = c.want > c.sit ? Math.min(1, c.sit + dt / 6) : Math.max(0, c.sit - dt / 7); } }
function life(c, dt, t, still) { const d = Math.hypot(p.x - c.x, p.z - c.z); c.t = t; const b = Math.atan2(p.x - c.x, c.z - p.z), r = turnTo(c.heading, b); c.look = ease(c.look, d < 7 && Math.abs(r) < 2 ? -cl(r, -1.1, 1.1) : still ? 0.35 * Math.sin(t * 0.13 + c.k * 2) : 0.06 * Math.sin(t * 0.3 + c.k), dt * 1.6);
  c.graze = ease(c.graze, still && !c.sit && !c.tie && !c.lead && d > 5 && Math.sin(t * 0.05 + c.k * 1.9) > 0.35 ? 0.85 : 0, dt * 0.7); c.call = Math.max(0, c.call - dt * 0.6); if (d < 45 && Math.random() < dt * 0.012) groan(c); }
function stepMan(V, n, dt, x, z, face) { // walks straight to a place
  const dx = x - n.x, dz = z - n.z, d = Math.hypot(dx, dz); n.slow = d > 0.12 ? (n.slow || 0) + dt : 0; n.pass = n.slow > 20; // twenty seconds in the press of the camp, and he squeezes past the others
  if (d > (n.slow > 1 ? 0.12 : 0.04)) { const q = W.aim(n, x, z, 0.22), ax = q[0] - n.x, az = q[1] - n.z, l = Math.hypot(ax, az) || 1, k = Math.min(l, dt * 1.25), v = W.step(n, n.x + ax / l * k, n.z + az / l * k, 0.2); if (v < k * 0.3 && n.slow > 1) W.lost(n, x, z, 0.2); n.phase += v * TAU / ((window.__stride ? __stride(n.id) : 1.39) * n.s); n.angle += cl(turnTo(n.angle, Math.atan2(ax, -az)), -dt * 5, dt * 5); n.gait = ease(n.gait, v > k * 0.3 ? 1 : 0, dt * 8); n.y = height(n.x, n.z, n.y); return false; }
  n.slow = 0; n.pass = false; n.way = null; n.gait = ease(n.gait, 0, dt * 8); const q = turnTo(n.angle, face); n.angle += cl(q, -dt * 3, dt * 3); return Math.abs(q) < 0.1; }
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
function step(V, dt, t) { let P = V.path; const d = Math.min(...[0, 0.5, 1].map(k => { const q = P.at(V.s - V.len * k); return Math.hypot(q[0] - p.x, q[1] - p.z); })), close = d < SEE + 40, wait = close && V.state === 'walk' && look(V, dt, d), seen = close && (V.seen || !wait), fast = !V.seen && seen; P = V.path; V.seen = seen; V.d = d; if (close && !seen) { for (const c of V.camels) c.d2 = 1e9; return; } // it comes into sight only on a clear way
  const talking = V.men.some(n => n.talk > 0), blocked = wait || seen && !fast && V.state === 'walk' && held(V, dt); let go = 0;
  if (V.state === 'walk') { go = talking || blocked ? 0 : SPEED;
    if (V.s < V.home) { if (V.home - V.s < 75 && camp.guest && camp.guest !== V) go = V.home - V.s < 70 ? 0 : go; else if (V.home - V.s < 75) camp.guest = V; if (V.s >= V.home - 0.9) go = Math.min(go, 0.25); if (V.s >= V.home - 0.1) { V.state = 'down'; V.wait = 0; } }
    else if (camp.guest === V && V.s - V.len > V.home + 25) camp.guest = null;
    if (V.s > P.length - 4) { if (d > SEE + 30) { V.s = V.len + 2; V.seen = false; if (V.once) V.done = true; } else go = 0; } }
  V.v = ease(V.v, go, dt * (blocked ? 6 : 1.6)); if (V.v < 0.01) V.v = 0; const ds = V.v * dt; V.s += ds; V.wait += dt;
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
  camp.y = height(camp.x, camp.z); campThings(); camp.slot = { x: camp.x, y: camp.y, z: camp.z, heading: camp.h }; for (const i of [4, 5]) { const [x, z, a] = seat({}, i), n = man(x, z, { angle: a, house: { sit: 0, act: i === 4 ? 'eat' : 'rest' } }); camp.men.push(n); } }

// the goods, the fire and the cloth of the tent: [side, depth, radius]
const SOLID = [[0, 0, 0.55], [-3.5, -2.3, 0.95], [3.7, -2, 0.6], [3.2, -3.35, 0.6], [2.3, 3, 0.6], [1.9, 4.45, 0.6], ...[-2.7, -2, -1.3, -0.6, 0.1, 0.8, 1.5, 2.2, 2.9].map(u => [u, 5.2, 0.45]), ...[2.4, 3.1, 3.8, 4.5].flatMap(w => [[3, w, 0.4], [-3, w, 0.4]])];
const campThings = () => { const si = Math.sin(camp.h), co = Math.cos(camp.h); W.things('camp of the caravans', SOLID.map(([u, w, r]) => ({ shape: W.disc(r), x: camp.x + co * u - si * w, y: camp.y, z: camp.z + si * u + co * w }))); };

// the camels that the player rides or that wait for them (game/mounts.js)
C.mine = []; C.fresh = () => camel(2, 4, { k: 2, off: 0 });
C.keep = (c, a, t, dt) => { Object.assign(c, { x: a.x, z: a.z, y: a.y, heading: a.heading, phase: a.phase / TAU, pace: a.pace, gait: a.gait, tilt: -(a.bank || 0) * 0.8, slope: 0 }); c.t = t; if (dt > 0) { ground(c, false, dt); swing(c, dt); c.call = Math.max(0, c.call - dt * 0.6); } c.y = a.y; c.sit = a.sit || 0; };
C.groan = c => groan(c); C.tip = c => { const o = slotOf(c), f = C.point(o, 25, [0, 2.1, -0.4]), b = C.point(o, 25, [0, 2.1, 0.4]); return Math.atan2(f[1] - b[1], b[2] - f[2]); }; // how far the saddle is tilted, front up

// the bells: a dull bronze note at each step of the last camel of a string (Mishnah Shabbat 5:4)
function bell(c) { const a = typeof audio !== 'undefined' && audio, d = Math.hypot(c.x - p.x, c.z - p.z), g = 0.05 * cl(1 - d / 38) ** 2; if (!a || muted || a.state !== 'running' || g < 0.001) return; const now = a.currentTime, out = a.createGain(), pan = a.createStereoPanner ? a.createStereoPanner() : null; out.gain.value = g; if (pan) { pan.pan.value = cl(((c.x - p.x) * Math.cos(yaw) + (c.z - p.z) * Math.sin(yaw)) / Math.max(d, 1), -1, 1) * 0.8; out.connect(pan); pan.connect(volume); } else out.connect(volume);
  const f = 410 + (c.k * 53) % 190; for (const [m, v, l] of [[1, 1, 0.5], [2.41, 0.55, 0.28], [3.9, 0.3, 0.14], [5.6, 0.16, 0.07]]) { const o = a.createOscillator(), e = a.createGain(); o.frequency.value = f * m * (1 + Math.random() * 0.006); e.gain.setValueAtTime(v, now); e.gain.exponentialRampToValueAtTime(0.0008, now + l); o.connect(e); e.connect(out); o.start(now); o.stop(now + l); } }

C.ms = 2.5; C.held = held; C.road = () => ({ land, plan: !!plan, wait: landT - lastT }); C.skip = (V, s) => { for (let i = 0; i < s * 10; i++) step(V, 0.1, lastT + i * 0.1); }; // for tests
let lastT = 0, land = null, landT = 0, plan = null; const tried = new Map(); // roads where no string of camels can pass now
const inJerusalem = () => p.z > -700 && p.z < 1900 && Math.abs(p.x - roadEast(cl(p.z, 0, 1500))) < 900;
// away from the city a caravan is on the way whenever the player is near one of the great roads
function landRoads(t) { if (land && land.done || land && Math.min(...[0, 0.5, 1].map(k => { const q = land.path.at(land.s - land.len * k); return Math.hypot(q[0] - p.x, q[1] - p.z); })) > 500) { for (const n of land.men) crowd.splice(crowd.indexOf(n), 1); W.things('stands before ' + land.no, null, true); C.list.splice(C.list.indexOf(land), 1); land = null; landT = t + 20; }
  if (plan) { const r = run(plan.g, C.ms); if (!r.done) return; const { mid } = plan; plan = null; landT = t + 4; let P = null, s0 = 0, m = 60; for (const L of r.value.pieces) L.forEach((q, k) => { const d = Math.hypot(q[0] - mid[0], q[1] - mid[1]); if (d < m) { m = d; s0 = k; P = L; } });
    const n = phone ? [4, 3] : [5, 5], len = 4.3 + n.reduce((a, b) => a + b * STEP + 3.1, 0); if (!P || P.length < len + 90) return; tried.clear(); land = caravan(P, n, { seed: (Math.random() * 40) | 0, once: true }); land.s = Math.max(land.len + 2, s0 - 150); return; }
  if (land || t < landT || inJerusalem() || window.__roadways && !__roadways.clear) return; landT = t + 3; const R = window.__regions && __regions.sites && __regions.sites.roads; if (!R) return; let best = null; // the nearest road that goes on for at least 300 m, 600 m of it to each side
  for (const r of R) if (r.game && !(tried.get(r) > t)) { const L = r.game; let i = -1, d0 = 220; for (let k = 0; k < L.length; k += 2) { const d = Math.hypot(L[k][0] - p.x, L[k][2] - p.z); if (d < d0) { d0 = d; i = k; } } if (i < 0 || best && d0 > best.d) continue;
    const reach = (k, s) => { let l = 0; while (L[k + s] && l < 600) { l += Math.hypot(L[k + s][0] - L[k][0], L[k + s][2] - L[k][2]); k += s; } return [k, l]; }, [u, lu] = reach(i, -1), [v, lv] = reach(i, 1); if (lu + lv > 300) best = { r, i, u, v, d: d0, back: Math.abs(lu - lv) > 60 ? lu < lv : Math.random() < 0.5 }; } if (!best) return;
  const G = best.r.game.slice(best.u, best.v + 1).map(q => [q[0], q[2]]), mid = G[best.i - best.u]; tried.set(best.r, t + 120); if (best.back) G.reverse(); /* it comes from the longer side, so that it is far when it sets out */
  const lane = G.map((q, k) => { const a = G[Math.max(0, k - 1)], b = G[Math.min(G.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - (b[1] - a[1]) / l * 0.9, q[1] + (b[0] - a[0]) / l * 0.9]; }); plan = { g: W.path(track(lane), WIDE), mid }; }

let pace = 0.018; C.fur = true;
function frame(t, cam, player, day) { pace += (Math.min(0.1, t) - pace) * 0.02; C.fur = C.fur ? pace < 0.028 : pace < 0.021; // the fur layers are left out on a device that cannot keep up
  let dt = cl(t - lastT, 0, 0.1); lastT = t; C.tick = (C.tick || 0) + 1; const off = window.__room && __room.on || window.__battle && __battle.on;
  for (const V of C.list) step(V, dt, t); landRoads(t);
  const e = cam.position, M = cam.matrixWorld.elements, fx = -M[8], fz = -M[10], fl = Math.hypot(fx, fz) || 1, O = [Math.round(e.x), Math.round(e.y), Math.round(e.z)], all = [], see = (x, z, r) => ((x - e.x) * fx + (z - e.z) * fz) / fl > -r;
  if (!off) { for (const V of C.list) if (V.seen) for (const c of V.camels) { c.d2 = (c.x - e.x) ** 2 + (c.z - e.z) ** 2; if (c.d2 < SEE * SEE && see(c.x, c.z, 6)) all.push(c); }
    const mc = C.malchu; if (mc && near(mc, p, 70) && activeWalker(townsfolk.caravaner)) { life(mc, dt, t, true); swing(mc, dt); mc.d2 = (mc.x - e.x) ** 2 + (mc.z - e.z) ** 2; if (see(mc.x, mc.z, 6)) all.push(mc); } }
  if (!off) for (const c of C.mine) { c.d2 = (c.x - e.x) ** 2 + (c.z - e.z) ** 2; if (c.d2 < SEE * SEE && see(c.x, c.z, 6)) all.push(c); }
  all.sort((a, b) => a.d2 - b.d2); all.length = Math.min(all.length, CAP - 2); C.draw(all, O, cd(e, off, see), t);
  shades(all, null, O); dress(dt, e, O, off);
  ropes.n = 0; const has = new Set(all); for (const c of all) { if (c.d2 > 2500) continue; if (c.lead && !c.lead.house && near(c.lead, c, 5)) rope(spot(c, c.slot, 5, [0, 1.76, -1.58]), hand(c.lead), 1.9, O); else if (c.tie && has.has(c.tie)) rope(spot(c, c.slot, 5, [0, 1.76, -1.58]), spot(c.tie, c.tie.slot, 0, [0.02, 1.66, 0.52]), 2.5, O); if (c.rider && c.rider.rider) for (const s of [0.05, -0.05]) rope(spot(c, c.slot, 5, [s, 1.78, -1.60]), rein(c.rider, s * 2.2), 1.75, O); }
  const R = ropes; R.g.instanceCount = R.n; R.M.visible = R.n > 0; R.M.position.set(...O); R.A.needsUpdate = R.B.needsUpdate = true;
  for (const c of all) { if (c.d2 < 1600 && c.bell) { const k = Math.floor(c.phase * 2); if (k !== c.beat && c.gait > 0.3) bell(c); c.beat = k; } }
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
(async () => { const nap = s => new Promise(r => setTimeout(r, s * 1000)); while (!window.__CARAVAN_DATA || !window.__scene || !window.__THREE_ACTIVE__ || !townsfolk.caravaner) await nap(0.25);
  let made = false; (window.__areaBusy ||= []).push(() => (made ? '' : 'caravan')); // the first curtain waits for the camels, so that their shaders are built with all the others and not in play
  const D = await data(); await nap(0.05); C.build(window.THREE, D, window.__scene); ropeMesh(window.THREE, window.__scene); shadeMesh(window.THREE, window.__scene); cloakMesh(window.THREE, window.__scene); (window.__noDepth ||= []).push(...C.meshes, ropes.M, shade.M, cloaks.M); made = true;
  for (let i = 0; i < 24 && !(window.__regions && __regions.sites); i++) await nap(0.5); // the road beyond the Mount of Olives comes with the land
  const P = cityRoad(), n = phone ? [3, 3] : [4, 3]; pitchCamp(D); caravan(P, n, { seed: 1, seat: 0 }).s = P.camp - 190; const B = caravan(P, n, { seed: 13, seat: 0 }); B.s = P.camp + 520; B.home = -1;
  const m = townsfolk.caravaner; for (const [u, w] of [[2.4, 2.2], [2.4, -2.2], [-2.4, 2.2], [-2.4, -2.2], [0, 3], [0, -3]]) { const x = m.x + u, z = m.z + w; if (valid(x, z, height(x, z, m.y), 0.9)) { const c = C.malchu = camel(3, 0, { x, z, y: height(x, z, m.y), heading: 0, sit: 1, want: 1 }); ground(c, true); break; } }
  if (window.__threeEng && __threeEng.warm) await Promise.race([__threeEng.warm(() => {}), nap(4)]); // the shaders are built before the first camel comes into sight
  C.on = true; window.__frameFX.push(frame); if (window.__toCaravan) C.go(); })();
})();

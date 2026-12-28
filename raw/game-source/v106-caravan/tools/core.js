// caravan.js: the camel caravans. The camel was sculpted from side photographs (tools: sculpt.py, build.py, gear.py), stands on a skeleton of 26 bones,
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
// c: phase (turns), gait 0..1, pace, sit 0..1, t, id, slope, foot[4] ground heights under the feet, look (yaw), graze
function pose(c, slot) {
  const o = slot * NB * 12, q = c.gait, t = c.t + c.id * 7.3, ph = c.phase, s = c.sit || 0, w = Math.sin(TAU * ph * 2 + 0.6), S = C.stride(c.pace || 1.1);
  // down: first on the front knees, then the hind legs fold, then the chest settles
  const f = 0.56 * sm(0, 0.36, s) + 0.44 * sm(0.62, 1, s), r = 0.06 * sm(0, 0.3, s) + 0.94 * sm(0.38, 0.8, s), breath = Math.sin(t * 1.1) * 0.004 * (1 - q);
  const fore = c.foot ? (c.foot[0] + c.foot[2]) / 2 : 0, hind = c.foot ? (c.foot[1] + c.foot[3]) / 2 : 0, yF = fore - f * 1.0, yR = hind - r * 1.0;
  const pit = Math.atan((yF - yR) / 1.05) + q * 0.014 * Math.sin(TAU * ph * 2 + 1.9), Y = 1.5 + (yF * 0.57 + yR * 0.43) + q * (0.014 * w - 0.022), sway = q * 0.018 * Math.sin(TAU * ph + 0.5), roll = q * 0.034 * Math.sin(TAU * ph + 0.9) + (c.tilt || 0);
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
  for (const b of [9, 13, 17, 21]) { const front = b < 17, k = front ? (b === 9 ? 0 : 2) : (b === 17 ? 1 : 3), u = (((ph + FALL[b]) % 1) + 1) % 1, G = c.foot ? c.foot[k] : 0, j = J[b], e = J[b + 1], n = J[b + 2], h = J[b + 3], mid = front ? -0.53 : 0.60;
    const st = u < DUTY, v = (u - DUTY) / (1 - DUTY), X = S * DUTY / 2, z0 = st ? mx(-X, X, u / DUTY) : mx(X, -X, v - 0.12 * Math.sin(TAU * v)), lift = st ? 0 : (front ? 0.13 : 0.11) * Math.sin(Math.PI * v) ** 1.2;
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
//WORLD
})();

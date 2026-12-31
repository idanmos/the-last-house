'use strict';
// One player, dressed and armed by whoever plays: the items, their 3D shapes on the body, how they are held, and the gear page.
// Everything worn is one skinned mesh with one material (one draw call), rebuilt only when something changes.
// Shapes are in metres. Body space: +x is the left side, -z the way the person faces, as in three_people.js.
(() => {
const T = window.THREE, V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
const KEY = 'house.gear', phone = matchMedia('(pointer: coarse)').matches;
// surfaces, read by the shader below
const PLAIN = 0, WOOD = 1, LEATHER = 2, MAIL = 3, SCALE = 4, IRON = 5, WOOL = 6, BRONZE = 7, SCUTUM = 8, OVAL = 9;
const C = { iron: 0x938d82, steel: 0xb4b2ac, bronze: 0xb98a45, wood: 0x7a5534, dark: 0x4a3020, leather: 0x6a4327, black: 0x2e211a, rope: 0xb8a27a, bone: 0xd9ccb0, red: 0x8c2b20, cream: 0xd9caa6, horn: 0x54483a, feather: 0xcfc6b4 };

// ---------- a mesh builder: parts are added with their bone, colour and surface
const BR = 23, BL = 24, BN = 25, BA = 26; // our own bones after the 23 of the body: right hand, left hand, bow string, arrow
class Kit {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.k = []; this.j = []; this.w = []; this.i = []; }
  // surface from a grid of points fn(u, v); both = also closed from behind at the given thickness
  patch(fn, nu, nv, o) {
    const g = new T.BufferGeometry(), p = [], uv = [], ix = [];
    for (let a = 0; a <= nv; a++) for (let b = 0; b <= nu; b++) { const q = fn(b / nu, a / nv); p.push(q[0], q[1], q[2]); uv.push(q[3] ?? b / nu, q[4] ?? a / nv); }
    for (let a = 0; a < nv; a++) for (let b = 0; b < nu; b++) { const s = a * (nu + 1) + b, t = s + nu + 1; o.flip ? ix.push(s, t, s + 1, s + 1, t, t + 1) : ix.push(s, s + 1, t, s + 1, t + 1, t); }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return this.add(g, o);
  }
  add(g, { at = [0, 0, 0], rot, m, scale, bone = 0, col = 0xffffff, k = PLAIN, su = 1, sv = 1, b2, w2 }) {
    const M = new T.Matrix4().compose(V(...at), new T.Quaternion().setFromEuler(new T.Euler(...(rot || [0, 0, 0]))), V(...(scale || [1, 1, 1]))); if (m) M.premultiply(m);
    const N = new T.Matrix3().getNormalMatrix(M), P = g.attributes.position, Q = g.attributes.normal, U = g.attributes.uv, o = this.p.length / 3, v = V(0, 0, 0), c = new T.Color(col), turn = M.determinant() < 0;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i); const w = b2 != null ? w2(v) : 0; v.applyMatrix4(M); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(Q, i).applyMatrix3(N).normalize(); this.n.push(v.x, v.y, v.z);
      this.u.push(U ? U.getX(i) * su : 0, U ? U.getY(i) * sv : 0); this.c.push(c.r, c.g, c.b); this.k.push(k); this.j.push(bone, b2 || 0, 0, 0); this.w.push(1 - w, w, 0, 0);
    }
    const I = g.index ? g.index.array : [...Array(P.count).keys()]; for (let i = 0; i < I.length; i += 3) this.i.push(o + I[i], o + I[i + (turn ? 2 : 1)], o + I[i + (turn ? 1 : 2)]); return this;
  }
  // part of an existing body or garment, pushed out along its normals: it bends with the body
  worn(g, ok, off, { col, k, su = 1, clampY = -9, clampX = 9, fwd = 0 }) {
    const A = g.attributes, I = g.index.array, map = new Map(), c = new T.Color(col);
    const take = (i) => { if (map.has(i)) return map.get(i); const n = this.p.length / 3, nx = A.normal.getX(i), ny = A.normal.getY(i), nz = A.normal.getZ(i); map.set(i, n);
      this.p.push(clamp(A.position.getX(i) + nx * off, -clampX, clampX), Math.max(clampY, A.position.getY(i) + ny * off), A.position.getZ(i) + nz * off - fwd * clamp((A.position.getY(i) - 1.5) / 0.12, 0, 1)); this.n.push(nx, ny, nz); this.u.push(A.uv.getX(i) * su, A.uv.getY(i) * su); this.c.push(c.r, c.g, c.b); this.k.push(k);
      for (let q = 0; q < 4; q++) { this.j.push(A.skinIndex.getComponent(i, q)); this.w.push(A.skinWeight.getComponent(i, q)); } return n; };
    const P = A.position; for (let i = 0; i < I.length; i += 3) if (ok(P, I[i]) || ok(P, I[i + 1]) || ok(P, I[i + 2])) this.i.push(take(I[i]), take(I[i + 1]), take(I[i + 2])); return this;
  }
  done() {
    const g = new T.BufferGeometry(), f = (n, a) => new T.Float32BufferAttribute(a, n); g.setAttribute('position', f(3, this.p)); g.setAttribute('normal', f(3, this.n)); g.setAttribute('color', f(3, this.c)); g.setAttribute('uv', f(2, this.u)); g.setAttribute('aK', f(1, this.k));
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.j, 4)); g.setAttribute('skinWeight', f(4, this.w)); g.setIndex(this.i); return g;
  }
}
const lathe = (pts, seg = 20) => new T.LatheGeometry((pts[0][1] > pts[pts.length - 1][1] ? [...pts].reverse() : pts).map(([r, y]) => new T.Vector2(r, y)), seg), cyl = (r1, r2, h, s = 10) => new T.CylinderGeometry(r1, r2, h, s), ball = (r, s = 12) => new T.SphereGeometry(r, s, Math.ceil(s * 0.7)), box = (x, y, z) => new T.BoxGeometry(x, y, z);
const tube = (pts, r, n = 16, s = 6) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => V(...p))), n, r, s);
// a blade with a ridge down the middle: w(t) half width, bend(t) sideways offset, from y0 along +y
function blade(K, y0, len, w, th, bend, o) {
  const n = 22; for (const [s, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) K.patch((u, v) => { const x = bend(v); return [x + s * w(v) * u, y0 + len * v, z * th * (1 - u) * (1 - v * 0.55), u * 0.04, v * len]; }, 1, n, { ...o, flip: s * z < 0 });
}

// ---------- the things themselves, each in its own space: the grip at the origin, the point toward +y; shields face -z
const flat = () => 0, taper = (t, a, b, from) => t < from ? mix(a, b, t / from) : b * Math.sqrt(Math.max(0, 1 - ((t - from) / (1 - from)) ** 1.6));
const hilt = (K, o, wood, guard, pommel) => { K.add(lathe([[0.001, -0.052], [0.013, -0.05], [0.0155, -0.03], [0.012, -0.012], [0.0155, 0.006], [0.012, 0.024], [0.0145, 0.045]], 12), { ...o, col: wood, k: WOOD, su: 0.09, sv: 0.1 }); if (guard) K.add(ball(1, 14), { ...o, at: [0, 0.052, 0], scale: [0.034, 0.012, 0.02], col: C.dark, k: WOOD }); if (pommel) K.add(ball(0.021, 14), { ...o, at: [0, -0.066, 0], col: C.dark, k: WOOD }); };
const SHAPE = {
  sica(K, o) { hilt(K, o, C.bone, false, true); K.add(cyl(0.017, 0.017, 0.012, 12), { ...o, at: [0, 0.05, 0], col: C.bronze, k: BRONZE }); blade(K, 0.054, 0.3, (t) => taper(t, 0.017, 0.016, 0.45), 0.0035, (t) => 0.075 * t * t - 0.012 * t, { ...o, col: C.steel, k: IRON }); },
  gladius(K, o) { hilt(K, o, C.wood, true, true); K.add(box(0.056, 0.004, 0.026), { ...o, at: [0, 0.064, 0], col: C.bronze, k: BRONZE }); blade(K, 0.064, 0.5, (t) => t < 0.8 ? 0.0245 : 0.0245 * (1 - (t - 0.8) / 0.2), 0.0045, flat, { ...o, col: C.steel, k: IRON }); },
  spear(K, o, d = 0.35) { K.add(cyl(0.011, 0.0135, 2.0, 10), { ...o, at: [0, d, 0], col: C.wood, k: WOOD, su: 0.08, sv: 2 }); const y = d + 1; K.add(lathe([[0.0145, y - 0.05], [0.0155, y - 0.02], [0.012, y + 0.05], [0.006, y + 0.09]], 12), { ...o, col: C.iron, k: IRON }); blade(K, y + 0.05, 0.24, (t) => 0.026 * Math.sin(PI * Math.min(1, 0.18 + t * 0.82)) ** 0.8 * (t > 0.98 ? 0.2 : 1), 0.006, flat, { ...o, col: C.steel, k: IRON }); K.add(cyl(0.0135, 0.003, 0.1, 10), { ...o, at: [0, d - 1.04, 0], col: C.iron, k: IRON }); for (let i = 0; i < 6; i++) K.add(new T.TorusGeometry(0.0135, 0.0028, 5, 10), { ...o, at: [0, i * 0.022 - 0.055, 0], rot: [PI / 2, 0, 0], col: C.leather, k: LEATHER }); },
  axe(K, o) { K.add(tube([[0, -0.1, 0], [0.004, 0.1, 0], [-0.004, 0.32, 0], [0, 0.56, 0]], 0.0145, 14, 9), { ...o, col: C.wood, k: WOOD, su: 0.6, sv: 0.08 }); K.add(box(0.05, 0.056, 0.034), { ...o, at: [-0.008, 0.5, 0], col: C.iron, k: IRON });
    for (const z of [1, -1]) K.patch((u, v) => { const x = 0.012 + 0.115 * u, h = mix(0.026, 0.07, u * u); return [x, 0.5 - u * 0.008 + (v - 0.5) * 2 * h, z * 0.0155 * (1 - u) + z * 0.0004, u * 0.1, v * 0.1]; }, 8, 8, { ...o, col: C.steel, k: IRON, flip: z > 0 }); },
  staff(K, o) { K.add(tube([[0, -0.75, 0], [0.008, -0.2, 0.004], [-0.006, 0.3, -0.004], [0.006, 0.8, 0]], 0.0155, 26, 9), { ...o, col: 0x8a6440, k: WOOD, su: 1.5, sv: 0.09 }); K.add(ball(0.022, 10), { ...o, at: [0.006, 0.8, 0], scale: [1, 1.3, 1], col: 0x7a5534, k: WOOD }); },
  sling(K, o) { for (const x of [0.012, -0.012]) K.add(tube([[x * 0.4, 0, 0], [x * 0.7, 0.28, 0], [x * 1.8, 0.56, 0]], 0.0028, 10, 5), { ...o, col: C.rope, k: WOOL }); K.patch((u, v) => { const a = (u - 0.5) * 2.6, w = 0.028 * Math.sin(PI * clamp(v, 0.04, 0.96)); return [Math.sin(a) * w, 0.55 + v * 0.09 - Math.cos(a) * 0.004, Math.cos(a) * w, u * 0.06, v * 0.09]; }, 8, 8, { ...o, col: C.leather, k: LEATHER }); K.add(ball(0.02, 10), { ...o, at: [0, 0.597, 0.008], col: 0x9a9284, k: PLAIN }); },
  // the recurved composite bow of the east, strung; its limbs and string follow the string bone when it is drawn
  bow(K, o, string) {
    const pull = (v) => string ? 0.14 * clamp((Math.abs(v.y) - 0.1) / 0.45, 0, 1) ** 2 : 0, S = { ...o, b2: BN, w2: pull };
    for (const s of [1, -1]) { const pts = [[0, 0, 0], [0, 0.1 * s, -0.01], [0, 0.28 * s, 0.012], [0, 0.45 * s, 0.085], [0, 0.55 * s, 0.13], [0, 0.63 * s, 0.112]], curve = new T.CatmullRomCurve3(pts.map((p) => V(...p)));
      K.patch((u, v) => { const q = curve.getPoint(v), t = curve.getTangent(v), a = u * 2 * PI, w = mix(0.017, 0.0085, v), h = mix(0.0135, 0.006, v), nz = t.y * s, ny = -t.z * s; return [Math.cos(a) * w, q.y + ny * Math.sin(a) * h, q.z + nz * Math.sin(a) * h, u * 0.08, v * 0.65]; }, 10, 22, { ...S, col: C.horn, k: LEATHER, flip: s > 0 }); }
    K.add(cyl(0.0185, 0.0185, 0.12, 12), { ...o, scale: [1, 1, 0.9], col: C.leather, k: LEATHER, su: 0.1, sv: 0.12 });
    for (const s of [1, -1]) K.add(cyl(0.0014, 0.0014, 1, 5), { ...o, at: [0, 0.3 * s, 0.145], scale: [1, 0.6, 1], rot: [0.0, 0, 0], col: C.cream, k: WOOL, b2: string ? BN : null, w2: (v) => s * v.y < 0 ? 1 : 0.14 });
  },
  arrow(K, o, len = 0.74) { // the nock at the origin, the point toward -z; a three-winged iron head
    K.add(cyl(0.0038, 0.0038, len, 6), { ...o, at: [0, 0, -len / 2], rot: [PI / 2, 0, 0], col: C.cream, k: WOOD, su: 0.03, sv: len });
    for (let i = 0; i < 3; i++) { const a = i * 2.094, x = Math.cos(a), y = Math.sin(a); for (const f of [false, true]) { K.patch((u, v) => [x * 0.013 * v * (u > 0.98 ? 0.5 : 1), y * 0.013 * v, -0.03 - 0.12 * u, u, v], 3, 1, { ...o, col: C.feather, k: WOOL, flip: f }); K.patch((u, v) => [x * 0.0095 * v * (1 - u), y * 0.0095 * v * (1 - u), -len - 0.036 * u, u, v], 2, 1, { ...o, col: C.iron, k: IRON, flip: f }); } }
  },
  quiver(K, o) { K.add(lathe([[0.001, 0], [0.036, 0.004], [0.043, 0.03], [0.05, 0.56], [0.054, 0.575], [0.047, 0.57], [0.044, 0.5]], 18), { ...o, col: C.leather, k: LEATHER, su: 0.3, sv: 0.6 }); for (const y of [0.1, 0.42]) K.add(new T.TorusGeometry(0.049, 0.005, 6, 20), { ...o, at: [0, y, 0], rot: [PI / 2, 0, 0], col: C.black, k: LEATHER });
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.034 * Math.sqrt(i / 9), M = new T.Matrix4().makeRotationX(-PI / 2).setPosition(Math.cos(a) * r, 0.66 + (i % 3) * 0.012, Math.sin(a) * r); SHAPE.arrow(K, { ...o, m: o.m ? o.m.clone().multiply(M) : M }, 0.3); } },
  round(K, o) { disc(K, o, 0.31, 0.31, 0.05, LEATHER, 0x7c5231); for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI; K.add(ball(0.0055, 6), { ...o, at: [Math.cos(a) * 0.268, Math.sin(a) * 0.268, -0.0235], col: C.bronze, k: BRONZE }); } K.add(new T.TorusGeometry(0.31, 0.011, 8, 48), { ...o, col: C.black, k: LEATHER }); boss(K, o, 0.075, -0.05); },
  oval(K, o) { disc(K, o, 0.3, 0.53, 0.012, OVAL, C.red); K.add(new T.TorusGeometry(1, 0.026, 6, 64), { ...o, scale: [0.3, 0.53, 0.35], col: C.bronze, k: BRONZE }); boss(K, o, 0.092, -0.012); },
  scutum(K, o) { const W = 0.98, H = 0.5, R = 0.43, at = (u, v, d) => { const a = (u - 0.5) * 2 * W; return [Math.sin(a) * (R + d), (v - 0.5) * 2 * H, R - 0.09 - Math.cos(a) * (R + d), (u - 0.5) * 2, (v - 0.5) * 2]; };
    K.patch((u, v) => at(u, v, 0), 26, 8, { ...o, col: C.red, k: SCUTUM, flip: true }); K.patch((u, v) => { const q = at(u, v, -0.009); return [q[0], q[1], q[2], u * 0.8, v]; }, 26, 2, { ...o, col: C.wood, k: WOOD });
    const edge = []; for (let i = 0; i <= 14; i++) edge.push(at(i / 14, 0, 0).slice(0, 3)); for (const s of [1, -1]) { K.add(tube(edge.map((p) => [p[0], p[1] * s, p[2]]), 0.009, 24, 6), { ...o, col: C.bronze, k: BRONZE }); const e = at(s > 0 ? 1 : 0, 0.5, 0); K.add(cyl(0.009, 0.009, 2 * H, 6), { ...o, at: [e[0], 0, e[2]], col: C.bronze, k: BRONZE }); }
    K.patch((u, v) => { const q = at(0.5 + (u - 0.5) * 0.27, 0.5 + (v - 0.5) * 0.24, 0.004); return [q[0], q[1], q[2], u * 0.2, v * 0.24]; }, 8, 2, { ...o, col: C.iron, k: IRON, flip: true }); boss(K, o, 0.085, -0.094); },
};
function disc(K, o, rx, ry, dome, k, col) { const f = (r) => -dome * (1 - r * r); K.patch((u, v) => { const a = u * 2 * PI; return [Math.cos(a) * v * rx, Math.sin(a) * v * ry, f(v) - 0.004, k === LEATHER ? Math.cos(a) * v * rx : Math.cos(a) * v, k === LEATHER ? Math.sin(a) * v * ry : Math.sin(a) * v]; }, 48, 10, { ...o, col, k, flip: true }); K.patch((u, v) => { const a = u * 2 * PI; return [Math.cos(a) * v * rx, Math.sin(a) * v * ry, f(v) + 0.005, Math.cos(a) * v * rx, Math.sin(a) * v * ry]; }, 48, 6, { ...o, col: C.wood, k: WOOD }); K.add(cyl(0.012, 0.012, 0.16, 8), { ...o, at: [0, 0, 0.022], rot: [0, 0, PI / 2], col: C.leather, k: LEATHER }); }
function boss(K, o, r, z) { K.add(lathe([[0.001, r * 0.62], [r * 0.4, r * 0.56], [r * 0.68, r * 0.34], [r * 0.78, 0.004], [r * 1.12, 0], [r * 1.14, -0.004]], 24), { ...o, at: [0, 0, z], rot: [-PI / 2, 0, 0], col: C.iron, k: IRON, su: 0.3, sv: 0.12 }); }

// ---------- worn on the body
const geo = (n, l = 1) => window.__people.geo(n, l), BONE = (i) => window.__threeEng.heroRig.spec.bones[i];
// a belt that follows the tunic: widest cloth in each direction at that height
function belt(K, y0, h, off, col, k) {
  const P = geo('tunic_m', 0).attributes.position, N = 40, R = new Float32Array(N); for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); if (Math.abs(P.getY(i) - y0) > 0.02 || Math.abs(x) > 0.24) continue; const a = Math.round((Math.atan2(x, -z) / 6.2832 + 1) * N) % N; for (const q of [a, (a + 1) % N, (a + N - 1) % N]) R[q] = Math.max(R[q], Math.hypot(x, z)); }
  const r = (u) => { const f = u * N, i = Math.floor(f) % N; return mix(R[i] || 0.16, R[(i + 1) % N] || 0.16, f - Math.floor(f)) + off; }, S = [[-1, 0], [-0.9, 0.005], [0.9, 0.005], [1, 0]];
  K.patch((u, v) => { const [dy, dr] = S[Math.round(v * 3)], a = u * 2 * PI; return [Math.sin(a) * (r(u) + dr), y0 + dy * h, -Math.cos(a) * (r(u) + dr), u, v * h * 2]; }, 60, 3, { bone: 1, b2: 0, w2: () => 0.35, col, k, flip: true }); return r;
}
const WORN = {
  mail(K) { K.worn(geo('tunic_m'), (P, i) => P.getY(i) > 0.985, 0.013, { col: C.iron, k: MAIL }); skirt(K, 0.74, 0.03, C.iron, MAIL); const r = belt(K, 1.0, 0.024, 0.036, C.leather, LEATHER); plates(K, r); },
  scale(K) { K.worn(geo('tunic_m'), (P, i) => P.getY(i) > 0.985 && Math.abs(P.getX(i)) < 0.215, 0.015, { col: 0xa08a5c, k: SCALE, clampX: 0.225 }); skirt(K, 0.79, 0.032, 0xa08a5c, SCALE); const r = belt(K, 1.0, 0.024, 0.038, C.leather, LEATHER); plates(K, r); },
  double(K) { K.worn(geo('body_male'), (P, i) => { const y = P.getY(i); return y > 0.035 && y < 0.17 && P.getZ(i) > -0.12 && Math.abs(P.getX(i)) < 0.3; }, 0.0045, { col: C.leather, k: LEATHER, su: 0.5 }); },
  greaves(K) { K.worn(geo('body_male'), (P, i) => { const y = P.getY(i), x = Math.abs(P.getX(i)); return y > 0.12 && y < 0.5 && P.getZ(i) < 0.03 && x < 0.3; }, 0.007, { col: C.bronze, k: BRONZE, su: 0.5 }); },
  cloth(K, col) { K.worn(geo('veil_f'), (P, i) => P.getY(i) > 1.43, 0.004, { col, k: WOOL, su: 1, fwd: 0.02 }); const h = BONE(4); K.add(lathe([[0.001, 0.112], [0.03, 0.108], [0.062, 0.092], [0.088, 0.06], [0.1, 0.022], [0.103, -0.006], [0.1, -0.01]], 32), { bone: 4, at: [0, h[1] + 0.098, h[2] + 0.004], rot: [-0.14, 0, 0], scale: [0.97, 1, 1.16], col, k: WOOL, su: 0.6, sv: 0.3 }); K.add(new T.TorusGeometry(0.104, 0.0065, 8, 40), { bone: 4, at: [0, h[1] + 0.112, h[2] + 0.004], rot: [PI / 2 - 0.14, 0, 0], scale: [0.97, 1.15, 1], col: C.black, k: WOOL }); },
  cap(K) { const h = BONE(4); K.add(lathe([[0.001, 0.15], [0.02, 0.147], [0.045, 0.134], [0.07, 0.112], [0.091, 0.078], [0.104, 0.036], [0.108, 0], [0.112, -0.014], [0.114, -0.008], [0.113, 0.006], [0.107, 0.008]], 32), { bone: 4, at: [0, h[1] + 0.09, h[2] + 0.014], rot: [-0.16, 0, 0], scale: [0.96, 1, 1.14], col: 0x7d6a55, k: WOOL, su: 0.6, sv: 0.3 }); },
  helmet(K) {
    const h = BONE(4), at = [0, h[1] + 0.072, h[2] + 0.012], o = { bone: 4, at }, X = 0.113, Z = 0.129;
    K.add(lathe([[0.001, 0.135], [0.03, 0.131], [0.062, 0.114], [0.09, 0.082], [0.107, 0.04], [0.113, 0], [0.115, -0.012]], 36), { ...o, scale: [1, 1, Z / X], col: C.iron, k: IRON, su: 0.7, sv: 0.2 });
    K.add(new T.TorusGeometry(0.115, 0.0055, 8, 40), { ...o, at: [0, at[1] - 0.004, at[2]], rot: [PI / 2, 0, 0], scale: [1, Z / X, 1], col: C.bronze, k: BRONZE }); K.add(lathe([[0.001, 0.028], [0.007, 0.026], [0.009, 0.016], [0.006, 0.008], [0.014, 0]], 12), { ...o, at: [0, at[1] + 0.133, at[2]], col: C.bronze, k: BRONZE });
    for (const flip of [true, false]) K.patch((u, v) => { const a = mix(-1.45, 1.45, u), r = 1 + 0.42 * v * v * Math.cos(a * 0.5) ** 0.6, d = -0.012 - 0.052 * v; return [Math.sin(a) * X * r, d, Math.cos(a) * Z * r, u * 0.4, v * 0.06]; }, 28, 5, { ...o, col: C.iron, k: IRON, flip }); // neck guard, flaring behind
    for (const s of [1, -1]) for (const flip of [true, false]) K.patch((u, v) => { const w = 0.34 * (1 - 0.35 * v * v), a = s * mix(1.18 - w, 1.18 + w * 0.8, u), r = mix(1.0, 0.76, v ** 0.7); return [Math.sin(a) * X * r, -0.012 - 0.108 * v, -Math.cos(a) * Z * r + 0.004 - 0.018 * v, u * 0.07, v * 0.1]; }, 8, 8, { ...o, col: C.iron, k: IRON, flip }); // cheek guards
  },
};
// the armour below the belt: a skirt outside the cloth, down to y1
function skirt(K, y1, off, col, k) {
  const P = geo('tunic_m', 0).attributes.position, N = 32, H = 5, R = Array.from({ length: H + 1 }, () => new Float32Array(N)), y = (i) => mix(1.0, y1, i / H);
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), q = Math.round((1.0 - P.getY(i)) / (1.0 - y1) * H); if (q < 0 || q > H || Math.hypot(x, z) > 0.4) continue; const a = Math.round((Math.atan2(x, -z) / 6.2832 + 1) * N) % N; for (const b of [a, (a + 1) % N, (a + N - 1) % N]) for (const h of [q, Math.min(H, q + 1)]) R[h][b] = Math.max(R[h][b], Math.hypot(x, z)); }
  const at = (h, a) => { let m = 0; for (let d = -3; d <= 3; d++) m += R[h][(a + d + N) % N] || 0.2; return m / 7 + off; };
  for (const flip of [true, false]) K.patch((u, v) => { const h = Math.round(v * H), a = u * 2 * PI, q = at(h, Math.round(u * N) % N) - (flip ? 0 : 0.004) - (h ? 0 : 0.012); return [Math.sin(a) * q, y(h), -Math.cos(a) * q, u * 1.1, y(h)]; }, N, H, { bone: 0, col, k, flip });
}
// belt plates of a military belt
function plates(K, r) { for (let i = -2; i <= 2; i++) { const a = i * 0.24, R = r(((a / 2 / PI) + 1) % 1) + 0.0075; K.add(box(0.034, 0.034, 0.003), { bone: 1, at: [Math.sin(a) * R, 1.0, -Math.cos(a) * R], rot: [0, -a, 0], col: C.bronze, k: BRONZE }); } }
// where things hang when they are not in the hand: [bone, position, rotation]
const HANG = {
  sica: [0, [0.1, 1.05, -0.205], [0.06, 0.45, 2.75]], gladius: [0, [0.215, 1.03, -0.03], [0.22, 1.5, 3.02]], axe: [0, [-0.205, 1.09, 0.06], [-0.12, 1.5, PI - 0.1]],
  spear: [2, [-0.1, 1.05, 0.215], [0, 0, 0.32]], staff: [2, [-0.05, 1.12, 0.215], [0, 0, 0.32]], bow: [2, [0.03, 1.22, 0.235], [0, PI, -0.6]], quiver: [2, [0.13, 0.86, 0.2], [0.05, 0, 0.42]],
  round: [2, [0, 1.17, 0.25], [0.06, PI, 0]], oval: [2, [0, 1.08, 0.25], [0.05, PI, 0]], scutum: [2, [0, 1.06, 0.3], [0.05, PI, 0]],
};
const hang = (n) => { const [bone, at, rot] = HANG[n]; return { bone, m: new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)).setPosition(...at) }; };
function scabbard(K, n) { // leather over wood, with a metal mouth and tip; it stays on the belt when the blade is out
  const o = hang(n), L = n === 'sica' ? 0.31 : 0.52, w = n === 'sica' ? 0.023 : 0.031, bend = n === 'sica' ? (t) => 0.075 * t * t - 0.012 * t : flat;
  K.patch((u, v) => { const a = u * 2 * PI, q = w * (v > 0.86 ? 1 - (v - 0.86) / 0.14 * 0.75 : 1); return [bend(v) + Math.cos(a) * q, 0.06 + L * v, Math.sin(a) * 0.012, u * 0.14, v * L]; }, 16, 20, { ...o, col: C.leather, k: LEATHER, flip: true });
  K.add(cyl(1, 1, 0.03, 16), { ...o, at: [0, 0.075, 0], scale: [w + 0.002, 1, 0.014], col: C.bronze, k: BRONZE }); if (n === 'gladius') { for (const y of [0.17, 0.3]) K.add(cyl(1, 1, 0.012, 16), { ...o, at: [0, y, 0], scale: [w + 0.002, 1, 0.014], col: C.bronze, k: BRONZE }); K.add(ball(0.011, 10), { ...o, at: [0, 0.06 + L + 0.006, 0], col: C.bronze, k: BRONZE }); }
}

// ---------- one material for all of it
let MAT = null;
function material() {
  if (MAT) return MAT; MAT = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0, side: T.DoubleSide });
  MAT.onBeforeCompile = (s) => {
    s.vertexShader = 'attribute float aK; varying float vK; varying vec2 vG;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vK = aK; vG = uv;');
    s.fragmentShader = `varying float vK; varying vec2 vG; float gH = 0.0, gR = 0.8, gM = 0.0;
      float gh(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float gn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(gh(i), gh(i + vec2(1, 0)), f.x), mix(gh(i + vec2(0, 1)), gh(i + vec2(1, 1)), f.x), f.y); }
      ` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { int k = int(vK + 0.5); vec2 g = vG; float px = max(length(dFdx(g)), length(dFdy(g))); vec3 c = diffuseColor.rgb; float n = gn(g * 60.0), n2 = gn(g * 9.0 + 3.0);
        if (k == 1) { float w = gn(vec2(g.x * 220.0, g.y * 7.0)) * 0.6 + gn(vec2(g.x * 60.0, g.y * 3.0)) * 0.4; c *= 0.72 + 0.5 * w; gH = w * 0.0006; gR = 0.72; }
        else if (k == 2) { float w = gn(g * 420.0) * 0.6 + n * 0.4; c *= 0.75 + 0.4 * n2 + 0.12 * w; gH = w * 0.0005; gR = 0.52 + 0.25 * n2; }
        else if (k == 3) { float f = 1.0 - smoothstep(0.35, 0.9, px * 125.0); vec2 q = g * vec2(105.0, 125.0); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 e = fract(q) - 0.5; float r = smoothstep(0.2, 0.02, abs(length(e) - 0.36)); c *= mix(0.62, 0.28 + 0.95 * r, f) * (0.8 + 0.35 * n2); gH = r * 0.0014 * f; gR = 0.48; gM = 0.6; }
        else if (k == 4) { vec2 q = g * vec2(44.0, 36.0); float row = floor(q.y); q.x += 0.5 * mod(row, 2.0); vec2 e = fract(q); float lip = length(vec2((e.x - 0.5) * 1.15, max(0.0, 0.5 - e.y))) ; float in_ = 1.0 - smoothstep(0.46, 0.52, lip); float f = 1.0 - smoothstep(0.35, 0.9, px * 44.0); float id = gh(vec2(floor(q.x), row));
          c *= mix(0.75, (0.35 + 0.65 * in_) * (0.78 + 0.4 * id) * (0.72 + 0.4 * (1.0 - e.y)), f); gH = (in_ * 0.4 + (1.0 - e.y) * 0.6) * 0.0032 * f; gR = 0.36 + 0.16 * id; gM = 0.85; }
        else if (k == 5) { c *= 0.78 + 0.3 * n2 + 0.08 * n; c = mix(c, c * vec3(0.62, 0.45, 0.34), smoothstep(0.66, 0.9, gn(g * 31.0 + 7.0)) * 0.5); gH = gn(g * 75.0) * 0.0005; gR = 0.3 + 0.24 * n2; gM = 0.92; }
        else if (k == 6) { vec2 q = g * 2400.0; float f = 1.0 - smoothstep(0.1, 0.35, px * 2400.0 / 6.28); float w = sin(q.x) * sin(q.y) * f; c *= 0.86 + 0.1 * w + 0.16 * n2; gH = w * 0.0003; gR = 0.95; }
        else if (k == 7) { c *= 0.76 + 0.36 * n2; c = mix(c, vec3(0.16, 0.2, 0.13), smoothstep(0.72, 0.95, n) * 0.35); gH = gn(g * 75.0) * 0.0003; gR = 0.28 + 0.24 * n2; gM = 0.95; }
        else if (k >= 8) { vec2 q = abs(g); vec3 y = vec3(0.62, 0.42, 0.13); float d = 9.0, aa = max(px, 0.004); 
          if (k == 8) { q.y *= 1.35; float zig = abs(q.x - 0.045 - 0.05 * abs(fract(q.y * 4.0) - 0.5)); if (q.y > 0.36 && q.y < 1.1) d = min(d, zig - 0.028); // thunderbolt up and down from the boss
            vec2 w = q - vec2(0.62, 0.0); float r = length(w * vec2(1.0, 0.8)); if (w.x < 0.24) d = min(d, abs(r - 0.36) - 0.055 + 0.06 * w.y); if (w.x < 0.2) d = min(d, abs(r - 0.21) - 0.035 + 0.05 * w.y); d = min(d, abs(max(q.x, q.y / 1.35 * 1.02) - 0.9) - 0.012); }
          else { float r = length(q); d = min(abs(r - 0.86) - 0.02, abs(length(q - vec2(0.0, 0.62)) - 0.15) - 0.03); d = min(d, abs(length(q - vec2(0.6, 0.0)) - 0.17) - 0.03); }
          c = mix(c, y, 1.0 - smoothstep(-aa, aa, d)); float wear = smoothstep(0.62, 0.85, gn(g * 14.0) * 0.6 + gn(g * vec2(70.0, 9.0)) * 0.4); c = mix(c * (0.75 + 0.4 * gn(g * 5.0)), vec3(0.2, 0.12, 0.07), wear * 0.75); gH = -wear * 0.0006 + gn(g * vec2(90.0, 6.0)) * 0.0003; gR = 0.6 + 0.2 * wear; }
        diffuseColor.rgb = c; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = gR;').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor = gM;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 P = -vViewPosition, sx = dFdx(P), sy = dFdy(P), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1); vec3 gr = sign(det) * (dFdx(gH) * r1 + dFdy(gH) * r2); normal = normalize(abs(det) * normal - gr); }`);
  };
  MAT.customProgramCacheKey = () => 'gear'; return MAT;
}

// ---------- putting it on: the mesh with its own bones, and how the hands hold it
const DRAWN = { melee: 1, range: 1 };
function build(e, mode) {
  const K = new Kit(), R = { bone: BR }, L = { bone: BL }, stow = !DRAWN[mode];
  if (e.body && WORN[e.body]) WORN[e.body](K); if (e.legs) WORN[e.legs](K); if (e.feet === 'double' && mode !== 'bare') WORN.double(K);
  if (e.head === 'cloth') WORN.cloth(K, hex(DYES, e.headDye, 'cream')); else if (e.head) WORN[e.head](K);
  if (mode !== 'bare') {
    const long = e.melee === 'spear' || e.melee === 'staff', blade_ = e.melee === 'sica' || e.melee === 'gladius';
    if (blade_) scabbard(K, e.melee);
    if (e.melee) { if (mode === 'melee' || (mode === 'carry' && long)) SHAPE[e.melee](K, R); else SHAPE[e.melee](K, hang(e.melee)); }
    if (e.range === 'bow') SHAPE.quiver(K, hang('quiver'));
    if (mode === 'range') { if (e.range === 'bow') { SHAPE.bow(K, L, true); SHAPE.arrow(K, { bone: BA }); } else SHAPE.sling(K, R); } else if (e.range === 'bow') SHAPE.bow(K, hang('bow'), false);
    if (e.shield) SHAPE[e.shield](K, stow || (mode === 'range' && e.range === 'bow') ? hang(e.shield) : L);
  }
  return K.i.length ? K.done() : null;
}
const cache = new Map(), geoFor = (e, mode) => { const k = [e.body, e.legs, e.feet, e.head, e.head === 'cloth' && e.headDye, e.melee, e.range, e.shield, mode].join(); if (!cache.has(k)) { if (cache.size > 7) { const o = cache.keys().next().value; const g = cache.get(o); if (g && g !== mesh.geometry) g.dispose(); cache.delete(o); } cache.set(k, build(e, mode)); } return cache.get(k); };
let mesh = null, rig = null, props = null;
const _a = V(), _b = V(), _c = V(), _p = V(), _q = new T.Quaternion(), _m = new T.Matrix4(), dir = (x, y, z) => _a.set(x, y, z).normalize().clone();
function attach(r) {
  if (rig === r) return; rig = r; const bones = r.bones; props = [0, 1, 2, 3].map(() => new T.Bone()); bones[10].add(props[0]); bones[7].add(props[1]); props[1].add(props[2], props[3]);
  const inv = [...r.skeleton.boneInverses.map((m) => m.clone()), new T.Matrix4(), new T.Matrix4(), new T.Matrix4().makeTranslation(0, 0, -0.145), new T.Matrix4()];
  mesh = new T.SkinnedMesh(new T.BufferGeometry(), material()); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.visible = false; const sk = new T.Skeleton([...bones, ...props], inv); mesh.bind(sk, new T.Matrix4()); r.root.add(mesh);
  if (window.__threeEng && window.__threeEng.renderFrame) sk.update = () => {}; // sent once a frame, with the joints of all the people (three_engine.js)
  props[0].position.copy(r.restLocal[20]).multiplyScalar(0.9); props[1].position.copy(r.restLocal[17]).multiplyScalar(0.95);
  const old = r.animate.bind(r);
  r.animate = (x, y, z, h, ph, gait, sc, t, id, pose) => {
    const show = pose && pose.studio, on = show ? show !== 'stow' && show : fighting() ? (window.__battle.weapon === 'sling' ? 'range' : 'melee') : null, e = r.gear || now(), free = pose && !pose.rider && !pose.house && !pose.fall && !pose.act;
    const mode = on || (r.bareNow ? 'bare' : free && (e.melee === 'spear' || e.melee === 'staff') ? 'carry' : 'stow'), g = geoFor(e, mode);
    mesh.visible = !!g; if (g && mesh.geometry !== g) mesh.geometry = g;
    const st = pose && pose.strike, arms = DRAWN[mode] && !pose.fall, q = arms ? Object.create(pose, { strike: { value: st && st.kind === 'bow' ? null : st }, guard: { value: 0 }, combat: { value: 1 } }) : pose;
    old(x, y, z, h, ph, gait, sc, t, id, q); if (pose && pose.fall) return hold(mode, e, null, t);
    if (mode === 'carry') { r.aim(8, dir(-0.22, -0.95, -0.12 + 0.12 * Math.sin(ph) * Math.min(1, gait || 0))); r.aim(9, dir(-0.12, -0.12, -1)); r.aim(10, dir(0.05, -0.1, -1)); r.curl(1, 1.6); }
    if (arms) { stance(r, mode, e, pose, gait || 0, ph); if (mode === 'melee') r.curl(1, 1.6); }
    hold(mode, e, pose, t);
  };
}
const fighting = () => window.__battle && window.__battle.on;
function stance(r, mode, e, pose, gait, ph) {
  const st = pose.strike, g = Math.max(0, Math.min(1, pose.guard || 0)), sw = 0.12 * Math.sin(ph) * Math.min(1, gait), bow = mode === 'range' && e.range === 'bow';
  if (!st && !bow && mode === 'range') { r.aim(8, dir(-0.35, -0.85, 0.22 + sw)); r.aim(9, dir(0.02, -0.05, -1)); r.aim(10, dir(0.05, 0.1, -1)); } // a sword or a spear is held as recorded (human.js, bout)
  if (e.shield && !bow) r.shieldArm(pose);
  else if (!bow && g) { r.aim(5, dir(0.1, 0, -0.8)); r.aim(6, dir(-0.5, 0.4, -0.6)); r.aim(7, dir(-0.5, 0.5, -0.6)); }
  if (bow) { // stand side on, raise, draw to the cheek, loose at 0.42
    const k = st ? st.k : -1, up = st ? clamp(k / 0.12, 0, 1) * clamp((1 - k) / 0.22, 0, 1) : 0, s = up * up * (3 - 2 * up), d = st && k < 0.42 ? Math.sin(clamp((k - 0.1) / 0.24, 0, 1) * PI / 2) : 0; r.drawn = d; r.nocked = st && k < 0.42 && k > 0.04;
    r.bones[1].rotation.y -= 0.42 * s; r.bones[2].rotation.y -= 0.42 * s; r.bones[4].rotation.y += 0.72 * s; r.updateBodyQuats();
    r.aim(5, dir(0.3 * (1 - s) + 0.1 * s, mix(-0.85, 0.16, s), mix(-0.35, -1, s))); r.aim(6, dir(mix(-0.1, 0.02, s), mix(-0.3, 0.12, s), -1)); r.aim(7, dir(0, 0.05, -1)); r.curl(0, 1.35);
    if (s > 0) { r.jointPos(7, _p); const x0 = _p.x, y0 = _p.y + 0.01, z0 = _p.z; r.jointPos(4, _b); const T1 = V(mix(x0, _b.x - 0.07, 0.25 + 0.75 * d), mix(y0, _b.y - 0.07, d), mix(z0 + 0.3, _b.z - 0.03, d)); if (st && k >= 0.42) T1.set(_b.x - 0.16, _b.y - 0.02, _b.z + 0.1); reachR(r, T1, s); } else r.aim(8, dir(-0.25, -0.95, 0.05 - sw)), r.aim(9, dir(-0.05, -0.75, -0.6)), r.aim(10, dir(0, -0.6, -0.8));
    r.curl(1, d > 0 || !st ? 1.1 : 0.35);
  }
}
function reachR(r, target, s) { // the drawing arm: the elbow goes out and back, level with the arrow
  const S = r.jointPos(8, V()), a = r.restLocal[9].length(), b = r.restLocal[10].length(), d = target.clone().sub(S), l = Math.min(d.length(), (a + b) * 0.995); d.normalize();
  const pole = V(-1, 0.12, 0.75); pole.addScaledVector(d, -pole.dot(d)).normalize(); const x = (a * a - b * b + l * l) / (2 * l), h = Math.sqrt(Math.max(0, a * a - x * x)), E = S.clone().addScaledVector(d, x).addScaledVector(pole, h), G = S.clone().addScaledVector(d, l);
  const u = E.clone().sub(S).normalize().lerp(V(-0.25, -0.95, 0), 1 - s).normalize(), f = G.sub(E).normalize().lerp(V(-0.05, -0.7, -0.7), 1 - s).normalize(); r.aim(8, u); r.aim(9, f); r.aim(10, f.clone().lerp(V(0.2, 0, -1), 0.4).normalize());
}
const frame = (y, zish) => { const yy = y.clone().normalize(), x = yy.clone().cross(zish).normalize(), z = x.clone().cross(yy); return new T.Quaternion().setFromRotationMatrix(_m.makeBasis(x, yy, z)); };
function hold(mode, e, pose, t) {
  const r = rig, st = pose && pose.strike, g = pose ? pose.guard || 0 : 0, put = (i, hand, q) => props[i].quaternion.copy(_q.copy(r.bodyQ[hand]).invert()).multiply(q);
  if (mode === 'melee' || mode === 'carry') {
    const f = _b.copy(r.restDir[10]).applyQuaternion(r.bodyQ[10]).clone(); let d, z;
    if (e.melee === 'spear' || e.melee === 'staff') {
      if (mode === 'carry' || !pose) d = V(0.02, 1, -0.05); else if (st && st.kind === 'spear') d = V(0.05, 0.02 + 0.12 * Math.max(0, 1 - st.k * 2.4), -1); else if (st) d = f.clone().multiplyScalar(0.8).add(V(0, 0.6, 0)); else d = V(0.12, 0.42, -1); z = V(1, 0, 0.3);
    } else { d = pose ? f.clone().multiplyScalar(st ? 0.86 : 0.62) : f.clone(); const lift = V(0, 1, 0.12).addScaledVector(f, -f.y).normalize(); d.addScaledVector(lift, st && st.k > 0.4 && st.k < 0.8 ? 0.25 : 0.7); z = V(1, 0, 0); } // the edge leads the cut
    const q = frame(d, z); if (e.melee === 'sica' || e.melee === 'axe') q.multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), PI)); put(0, 10, q);
  } else if (mode === 'range' && e.range !== 'bow') { const a = t * 13, d = st ? (st.k < 0.42 ? V(Math.cos(st.k * 34), 0.12, Math.sin(st.k * 34)) : V(0, mix(0.4, -0.7, clamp((st.k - 0.42) / 0.3, 0, 1)), -1)) : V(0.03 * Math.sin(a * 0.15), -1, 0.05); put(0, 10, frame(d, V(1, 0, 0.01))); }
  if (mode === 'range' && e.range === 'bow') {
    const s = pose && st ? 1 : 0, q = frame(V(mix(0.35, 0.12, s), 1, mix(-0.5, 0, s)), V(mix(0.6, 0.02, s), 0, 1)); put(1, 7, q); props[2].position.set(0, 0, 0.145); props[3].scale.setScalar(r.nocked ? 1 : 0.0001);
    if (r.nocked) { r.jointPos(10, _p); _p.add(_c.copy(r.restLocal[20]).multiplyScalar(0.8).applyQuaternion(r.bodyQ[10])); r.jointPos(7, _b).add(_c.copy(props[1].position).applyQuaternion(r.bodyQ[7])); _p.sub(_b).applyQuaternion(q.clone().invert()); if (r.drawn > 0.02) props[2].position.lerp(_p, Math.min(1, r.drawn * 6)); props[3].position.copy(props[2].position); props[3].quaternion.setFromUnitVectors(V(0, 0, -1), V(0.022, 0.02, 0).sub(props[2].position).normalize()); }
  } else if (e.shield && DRAWN[mode]) { props[2].position.set(0, 0, 0.145); if (r.sh && pose) put(1, 7, r.sh.q); }
}

// hair under a helmet, cap or cloth: only what shows below the rim
function hairline(r, on) { r.noFuzz = !!on; r.fuzz.visible = !on && r.lod < 2; const { geo, cut, cached } = window.__people; r.hairMesh.geometry = on ? cached('hairlow' + (on === 'cloth'), () => cut(geo('hair_m', 1), (P, i) => P.getY(i) < 1.655 && (on !== 'cloth' || P.getZ(i) < 0))) : geo(r.hairName, r.lod); }

// ---------- what he owns and wears
const DYES = { linen: ['פשתן טבעי', 0xb89365], cream: ['צמר לבן', 0xf4e8c4], brown: ['קליפות אגוז', 0x7a5236], madder: ['פואה', 0x93402c], blue: ['אסטיס', 0x415565], green: ['אסטיס ורכפה', 0x68764a], yellow: ['רכפה', 0xb89443], dark: ['צמר כהה', 0x40352d] };
const hex = (o, k, d) => (o[k] || o[d])[1];
const SKINS = [0xc98c62, 0xd8a278, 0xbf8058, 0xad7652, 0xa86b47], HAIR = { dark: ['שחור', 0x2e1e17], brown: ['חום', 0x5a3a22], grey: ['אפור', 0x9a938a] }, CLAVI = { madder: ['אדמדם', 0x7a2a20], plum: ['סגול (פואה ואיסטיס)', 0x4a2338], blue: ['כחול', 0x263f63] };
const STORY = 'מתקבל בפרקי המרד, אחרי ';
// price in issars (24 to the denarius, a day's wage) (0 = never sold); step = chapters of the revolt behind him before it is his; owned from the start: free
// weapons: dmg, dur (seconds a blow), reach (metres), kind of movement, front = how much of a blow passes a shield, tire = strength it takes
const ITEMS = {
  sica: { slot: 'melee', name: 'סיקה', free: 1, dmg: 1, dur: 0.92, reach: 1.9, front: 0.39, tire: 0.07, seen: 1, text: 'פגיון קצר ומעוקל. מהיר, וקל להסתיר אותו תחת הבגד.', src: 'יוסף בן מתתיהו, קדמוניות כ׳ 186. הידית והנדן משוערים.' },
  staff: { slot: 'melee', name: 'מקל הליכה', free: 1, dmg: 0.8, dur: 1, reach: 2.5, front: 0.5, tire: 0.07, poise: 1.6, text: 'מקל עץ ארוך. מכה חלשה, אבל מרחיק את היריב ומוציא אותו משיווי משקל.', src: 'משנה, ברכות ט׳ 5: לא ייכנס אדם להר הבית במקלו.' },
  axe: { slot: 'melee', name: 'גרזן', price: 9, dmg: 1.65, dur: 1.42, reach: 1.95, front: 0.62, tire: 0.13, seen: 1.05, text: 'גרזן עבודה מברזל. מכה איטית וכבדה, גם מבעד למגן.', src: 'כלי עבודה נפוץ בתקופה. הצורה משוערת.' },
  spear: { slot: 'melee', name: 'חנית', price: 16, dmg: 1.15, dur: 1.18, reach: 2.9, kind: 'spear', front: 0.42, tire: 0.09, seen: 1.15, text: 'דקירה ארוכה, שמשאירה את האויב רחוק.', src: 'חניתות נמצאו במצדה. האורך משוער.' },
  gladius: { slot: 'melee', name: 'חרב רומית', step: 4, how: 'חלוקת הנשק ממצדה', dmg: 1.3, dur: 1, reach: 2.05, front: 0.45, tire: 0.085, seen: 1.12, text: 'להב ברזל ישר בנדן עור. מאוזנת וחזקה.', src: 'חרב באורך כ־60 ס״מ, בנדן עור, נמצאה בתעלת הניקוז בירושלים ושויכה לחייל רומי משנת 66.' },
  sling: { slot: 'range', name: 'קלע', free: 1, dmg: 0.8, dur: 1.1, kind: 'sling', speed: 32, range: 40, front: 0.39, tire: 0.05, seen: 1, text: 'חבל וכיס עור. נזק קל, ואבנים יש בכל מקום.', src: 'אבני קלע נמצאו בגמלא.' },
  bow: { slot: 'range', name: 'קשת מורכבת', price: 26, step: 4, how: 'חלוקת הנשק ממצדה', dmg: 1.25, dur: 1.45, kind: 'bow', speed: 48, range: 70, front: 0.45, tire: 0.07, seen: 1.12, text: 'קשת מזרחית מעץ, קרן וגיד. טווח ארוך ופגיעה חזקה, אבל המתיחה איטית.', src: 'ראשי חצים מברזל נמצאו במצדה במאות. הקשת עצמה משוערת.' },
  round: { slot: 'shield', name: 'מגן עץ ועור', key: 'shield', price: 12, how: 'הסיפור של חברון', hurt: 0.8, block: 1, tire: 1, seen: 1.08, text: 'מגן עגול וקל. לא מאט אותך.', src: 'שרידי מגנים נמצאו במצדה. הצורה והציפוי משוערים.' },
  oval: { slot: 'shield', name: 'מגן חיל העזר', step: 3, how: 'כיבוש אנטוניה', hurt: 0.7, block: 1.15, tire: 1.08, seen: 1.2, text: 'מגן סגלגל של חייל רומי. מכסה יותר, ומעט כבד.', src: 'מוכר מתבליטים רומיים. הציור עליו משוער.' },
  scutum: { slot: 'shield', name: 'סקוטום', step: 6, how: 'הקרב בבית חורון', hurt: 0.58, block: 1.4, tire: 1.2, seen: 1.3, text: 'מגן הלגיון. ההגנה הטובה ביותר, והכבד ביותר.', src: 'בבית חורון הפשיטו המורדים את חללי הרומאים (מלחמת היהודים ב׳ 554). הציור משוער.' },
  scale: { slot: 'body', name: 'שריון קשקשים', step: 4, how: 'חלוקת הנשק ממצדה', hurt: 0.74, tire: 1.1, seen: 1.2, text: 'קשקשי ברונזה תפורים על בד.', src: 'קשקשי שריון נמצאו במצדה בכמות גדולה. גזרת השריון משוערת.' },
  mail: { slot: 'body', name: 'שריון שרשראות', step: 3, how: 'כיבוש אנטוניה', hurt: 0.66, tire: 1.16, seen: 1.25, text: 'אלפי טבעות ברזל. הגנה חזקה ומשקל כבד.', src: 'שריון מקובל של חיל העזר הרומי.' },
  helmet: { slot: 'head', name: 'קסדת ברזל', step: 6, how: 'הקרב בבית חורון', hurt: 0.88, tire: 1.04, seen: 1.2, text: 'קסדה רומית עם מגן עורף ומגני לחיים.', src: 'טיפוס מקובל במאה הראשונה.' },
  cap: { slot: 'head', name: 'כובע לבד', price: 4, hurt: 0.98, seen: 0.97, text: 'כובע של עובדים ונוסעים.', src: 'נפוץ במזרח הרומי. הצורה משוערת.' },
  cloth: { slot: 'head', name: 'סודר', free: 1, seen: 0.93, text: 'בד על הראש, קשור בחבל. מסתיר חלק מהפנים.', src: 'הסודר נזכר במשנה. דרך הקשירה משוערת.' },
  greaves: { slot: 'legs', name: 'מגיני שוק', step: 6, how: 'הקרב בבית חורון', hurt: 0.94, tire: 1.03, seen: 1.08, text: 'ברונזה על השוקיים, של קנטוריון.', src: 'סימן מוכר של קנטוריונים בתבליטים.' },
  sandals: { slot: 'feet', name: 'סנדלי עור', free: 1, text: 'סוליה ורצועות.', src: 'סנדלים רבים נמצאו במצדה ובמערות מדבר יהודה.' },
  double: { slot: 'feet', name: 'סנדלי עור כפולים', key: 'sandals', price: 10, rest: 1.35, text: 'עור עבה סביב כף הרגל. הכוח מתאושש מהר יותר.', src: 'הצורה משוערת.' },
};
const SLOTS = [['melee', 'נשק ביד', 0], ['range', 'נשק לטווח', 0], ['shield', 'מגן', 1], ['body', 'שריון', 1], ['head', 'ראש', 1], ['legs', 'שוקיים', 1], ['feet', 'רגליים', 0], ['dress', 'בגדים', 0], ['look', 'מראה', 0]];
const START = { melee: 'sica', range: 'sling', shield: null, body: null, head: null, legs: null, feet: 'sandals', tunic: 'linen', clavi: null, mantle: 'cream', headDye: 'cream', skin: 0, face: 'm0', hair: 'dark', beard: 0.02 };
let W = { ...START }, view = null; try { W = Object.assign(W, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
const P = () => window.__prog, owns = (id) => { const i = ITEMS[id]; return !!(i.free || (P() && P().has(i.key || id)) || (i.step && typeof revolt !== 'undefined' && revolt.step >= i.step)); };
for (const [s] of SLOTS) if (W[s] && !ITEMS[W[s]]) W[s] = START[s];
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(W)); } catch {} if (P()) P().tune(); };
// the sum of what he wears: hurt (how much of a blow gets through), seen (how fast guards notice), rest, tire
function sum(e = now()) { const r = { hurt: 1, seen: e.mantle === 'dark' && !e.body ? 0.82 : 1, rest: 1, tire: 1 }; for (const [s] of SLOTS) { const i = ITEMS[e[s]]; if (!i) continue; r.hurt *= i.hurt || 1; r.seen *= i.seen || 1; r.rest *= i.rest || 1; if (s !== 'melee' && s !== 'range') r.tire *= i.tire || 1; } r.seen = Math.min(1.6, r.seen); return r; }
// a sword and a shield lent for one fight: he has them on until it ends, and his own things stay as they were
let lent = null; const now = () => lent || W, lend = (o) => { lent = o ? { ...W, ...o } : null; };
const weapon = () => ITEMS[window.__battle && window.__battle.weapon === 'sling' ? now().range : now().melee];

// dressed anew every frame by three_engine.js; cheap, since only what changed is rebuilt
function dress(r, barefoot, e) {
  attach(r); r.gear = e = e || now(); r.bareNow = barefoot; const u = r.clavi && r.clavi.value, c = CLAVI[e.clavi]; if (u) { const q = _col.setHex(c ? c[1] : 0); u.set(q.r, q.g, q.b, c ? 1 : 0); }
  r.configure(SKINS[e.skin] || SKINS[0], hex(DYES, e.tunic, 'linen'), hex(HAIR, e.hair, 'dark'), hex(DYES, e.mantle, 'cream'), e.beard > 0, barefoot, { head: e.face, beard: e.beard });
  r.mantleMesh.visible = !!e.mantle && !e.body; hairline(r, e.head);
}
const _col = new T.Color();

// ---------- pictures of the things, taken from the models themselves
let ST = null; const pics = {};
function studio() {
  if (ST) return ST; const S = new T.Scene(), sun = new T.DirectionalLight(0xffe6c4, 3.4), rim = new T.DirectionalLight(0xd8d6e0, 1.3); sun.position.set(-2.2, 3.6, -3); rim.position.set(2.5, 2.5, 3.2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -1.4, right: 1.4, top: 2.3, bottom: -0.4, near: 0.5, far: 9 }); sun.shadow.normalBias = 0.02;
  S.add(sun, sun.target, rim, new T.HemisphereLight(0xcfd9e6, 0x6a5038, 0.9)); const floor = new T.Mesh(new T.CircleGeometry(1.05, 64), new T.MeshStandardMaterial({ color: 0x6f5d47, roughness: 0.95 })); floor.rotation.x = -PI / 2; floor.receiveShadow = true; S.add(floor); S.environmentIntensity = 0.75;
  return ST = { S, floor, sun, cam: new T.PerspectiveCamera(26, 1, 0.05, 30) };
}
// draws a scene of ours with the game's own renderer (the game stands still while a page is open), and copies the picture out
function shoot(ctx, w, h, bg, shadow) {
  const E = window.__threeEng, R = E.renderer, { S, cam } = studio(), size = R.getSize(new T.Vector2()), z = Math.min(2, size.x / w, size.y / h), W2 = Math.floor(w * z), H2 = Math.floor(h * z), lv = window.__lv, day = lv && lv.U[12];
  S.environment = E.scene.environment; S.background = _bg.set(bg); cam.aspect = w / h; cam.updateProjectionMatrix(); if (lv) lv.U[12] = 0;
  R.setRenderTarget(null); R.setViewport(0, 0, W2, H2); R.setScissor(0, 0, W2, H2); R.setScissorTest(true); R.shadowMap.needsUpdate = !!shadow; R.render(S, cam);
  ctx.imageSmoothingQuality = 'high'; ctx.drawImage(R.domElement, 0, size.y - H2, W2, H2, 0, 0, w, h); R.setScissorTest(false); R.setViewport(0, 0, size.x, size.y); R.shadowMap.needsUpdate = true; if (lv) lv.U[12] = day;
}
const _bg = new T.Color(), LAY = { sica: [0.12, 0.5], gladius: [0.24, 0.72], spear: [0.95, 0.75], axe: [0.25, 0.8], staff: [0, 1.75], sling: [0.32, 0.85], bow: [0, 1.4] };
function pic(id) {
  if (pics[id]) return pics[id]; const c = document.createElement('canvas'); c.width = c.height = 176; const i = ITEMS[id], K = new Kit(); if (id === 'sandals' || !window.__threeEng) return null;
  if (id === 'cloth') WORN.cloth(K, DYES.cream[1]); else if (WORN[id]) WORN[id](K); else SHAPE[id](K, {}, id === 'spear' ? 0 : undefined);
  const g = K.done(), m = new T.Mesh(g, material()), s = studio(); g.computeBoundingBox(); const b = g.boundingBox, mid = b.getCenter(V()), wide = b.getSize(V()), long = i.slot === 'melee' || i.slot === 'range', L = long ? LAY[id][1] : Math.max(wide.x, wide.y) * 1.12;
  if (long) { m.position.set(0, 1, 0); m.rotation.set(0, 0.35, id === 'bow' ? 0.4 : 0.75); m.updateMatrix(); mid.set(0, id === 'spear' ? 0.92 : LAY[id][0], 0).applyMatrix4(m.matrix); } else { m.rotation.y = i.slot === 'shield' ? 0.4 : i.slot === 'head' ? 0.6 : 0.3; m.updateMatrix(); mid.applyMatrix4(m.matrix); }
  for (const o of s.S.children) if (o.isMesh || o.isGroup) o.visible = false; s.S.add(m); s.cam.position.set(mid.x, mid.y + L * 0.12, mid.z - L / 2 / Math.tan(13 * PI / 180)); s.cam.lookAt(mid); shoot(c.getContext('2d'), 176, 176, 0x54473a); s.S.remove(m); g.dispose(); s.floor.visible = true; return pics[id] = c;
}
// the round button of the fight: the game's own medallion with the thing itself inside
const PAINTED = { sica: 'ui/m_sword.webp', gladius: 'ui/m_sword.webp', sling: 'ui/m_sling.webp' }, medals = {};
function medal(id, img) {
  if (PAINTED[id]) { img.src = PAINTED[id]; return; } if (medals[id]) { img.src = medals[id]; return; }
  const base = new Image(); base.onload = () => { const c = document.createElement('canvas'), n = c.width = c.height = 192, x = c.getContext('2d'); x.drawImage(base, 0, 0, n, n); x.beginPath(); x.arc(n / 2, n / 2, n * 0.355, 0, 7); x.clip(); const p = pic(id); if (p) x.drawImage(p, n * 0.12, n * 0.12, n * 0.76, n * 0.76); img.src = medals[id] = c.toDataURL(); }; base.onerror = () => { console.warn('picture not loaded', PAINTED.sica); window.__faults?.note('picture not loaded: ' + PAINTED.sica); }; base.src = PAINTED.sica;
}

// ---------- the page: the figure, turned with a finger, beside what he can put on
let slot = 'melee', sel = null, turn = -0.45, act = null, buying = false, looping = 0, base = null;
const E = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
function page(buy = false) {
  buying = buy; view = { ...W }; sel = null; const { add } = sheetPage('ציוד'); setTimeout(() => { for (const b of document.querySelectorAll('#jTabs [data-k]')) b.classList.toggle('on', b.dataset.k === 'gear'); }); const wrap = add('div', '', 'gearP'), left = E('div', 'gFig'), cv = E('canvas'), right = E('div', 'gSide'); left.append(cv, E('small', 'gTurn', 'גררו כדי לסובב')); wrap.append(left, right);
  let from = null; cv.onpointerdown = (e) => { from = [e.clientX, turn]; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = (e) => { if (from) turn = from[1] + (e.clientX - from[0]) * 0.012; }; cv.onpointerup = cv.onpointercancel = () => { from = null; };
  const nav = E('div', 'gNav'), body = E('div', 'gBody'); right.append(nav, body);
  for (const [s, name] of SLOTS) { const b = E('button', '', name); b.onclick = () => { slot = s; sel = null; view = { ...W }; fill(); }; b.dataset.s = s; nav.append(b); }
  const foot = E('div', 'gFoot'), more = E('button', 'secondary', 'כישורים ומוניטין'); more.onclick = () => P().page(true); const wheel = E('button', 'secondary', 'גלגל הציוד'); wheel.onclick = () => { panel.close(); window.__wheel(); }; foot.append(more, wheel); wrap.append(foot);
  function choose(id) { // put it on; what he does not own yet is only tried on
    sel = id; act = null; const s = ITEMS[id]; view = { ...W }; const off = W[slot] === id && SLOTS.find((q) => q[0] === slot)[2]; view[slot] = off ? null : id; if (owns(id)) { W = { ...view }; save(); }
    if (!off && (slot === 'melee' || slot === 'range')) act = { t: performance.now(), mode: slot, kind: s.kind || 'sword', dur: s.dur }; else if (!off && slot === 'shield') act = { t: performance.now(), mode: 'melee', kind: null, dur: 1.4 }; fill();
  }
  const set = (k, v) => { W[k] = v; view = { ...W }; save(); fill(); };
  const chips = (title, k, list) => { body.append(E('h3', '', title)); const row = E('div', 'gChips'); for (const [v, name, color] of list) { const b = E('button', color != null ? 'dye' : ''); b.setAttribute('aria-pressed', String(W[k] === v)); if (color != null) { const i = E('i'); i.style.background = '#' + color.toString(16).padStart(6, '0'); b.append(i); } if (name) b.append(E('span', '', name)); b.onclick = () => set(k, v); row.append(b); } body.append(row); };
  const dyes = (o) => Object.entries(o).map(([k, [n, c]]) => [k, n, c]);
  function fill() {
    for (const b of nav.children) b.setAttribute('aria-pressed', String(b.dataset.s === slot)); const on = nav.querySelector('[aria-pressed=true]'); if (nav.scrollWidth > nav.clientWidth) on.scrollIntoView({ block: 'nearest', inline: 'center' }); body.replaceChildren();
    if (slot === 'dress') { chips('כתונת', 'tunic', dyes(DYES)); chips('פסים על הכתונת', 'clavi', [[null, 'בלי'], ...dyes(CLAVI)]); chips('טלית או גלימה', 'mantle', [[null, 'בלי'], ...['cream', 'brown', 'madder', 'blue'].map((k) => [k, DYES[k][0], DYES[k][1]]), ...(P().has('cloak') ? [['dark', 'גלימת צמר כהה', DYES.dark[1]]] : [])]); if (W.head === 'cloth') chips('הסודר', 'headDye', ['cream', 'linen', 'brown', 'madder', 'dark'].map((k) => [k, DYES[k][0], DYES[k][1]]));
      if (buying && !P().has('cloak')) sell(P().GEAR.cloak[0], P().GEAR.cloak[1], P().GEAR.cloak[2], 'cloak'); body.append(E('p', 'gSrc', 'צבעי צמר מצמחים היו מוכרים בתקופה, ופסים על הכתונת היו מקובלים. הגוונים המדויקים משוערים.' + (W.body ? ' מעל השריון לא לובשים טלית.' : ''))); }
    else if (slot === 'look') { chips('פנים', 'face', [['m0', 'צעיר'], ['m1', 'רחב'], ['m2', 'צר'], ['m3', 'מבוגר']]); chips('גוון העור', 'skin', SKINS.map((c, i) => [i, '', c])); chips('שיער', 'hair', dyes(HAIR)); chips('זקן', 'beard', [[0, 'מגולח'], [0.009, 'קצר'], [0.02, 'מלא'], [0.034, 'ארוך']]); }
    else {
      const grid = E('div', 'gGrid'); for (const id in ITEMS) { const i = ITEMS[id]; if (i.slot !== slot) continue; const b = E('button', owns(id) ? '' : 'far'), p = pic(id); b.dataset.id = id; b.setAttribute('aria-pressed', String(view[slot] === id)); if (p) b.append(p); b.append(E('span', '', i.name)); if (!owns(id)) b.append(E('em', '', i.price ? i.price + ' איסרים' : 'עוד לא שלך')); b.onclick = () => choose(id); grid.append(b); } body.append(grid);
      const id = sel || view[slot], i = ITEMS[id]; if (!i) body.append(E('p', 'gSrc', 'עוד לא נבחר כאן דבר. בחרו פריט כדי לראות אותו על הדמות.'));
      else { body.append(E('h3', '', i.name), E('p', '', i.text), E('p', 'gSrc', i.src)); if (!owns(id)) { const how = [i.price && 'נמכר בחנויות', i.step && STORY + i.how, !i.step && i.how && 'מתקבל בסיפורי הארץ'].filter(Boolean).join(', או '); if (buying && i.price) sell(null, how, i.price, i.key || id, id); else body.append(E('p', 'gHow', how + '.')); } else if (W[slot] === id && SLOTS.find((q) => q[0] === slot)[2]) { const b = E('button', 'secondary', 'להוריד'); b.onclick = () => choose(id); body.append(b); } }
    }
    const a = sum(view), w = ITEMS[view.melee], rows = [['כוח המכה', w.dmg / 1.7], ['מהירות', 0.92 / w.dur / a.tire], ['הגנה', Math.min(1, (1 - a.hurt) * 1.35 + 0.05)], ['הסתרה', clamp(1.1 - (a.seen * (ITEMS[view.melee].seen || 1) - 0.8) * 0.75, 0.05, 1)]], bars = E('div', 'gBars');
    for (const [n, v] of rows) { const r = E('div'), i = E('i'); i.style.setProperty('--v', clamp(v, 0, 1)); r.append(E('b', '', n), i); bars.append(r); } body.append(bars);
  }
  function sell(name, text, price, key, id) { if (name) body.append(E('h3', '', name)); body.append(E('p', 'gHow', text + '.')); const b = E('button', 'primary', 'לקנות · ' + price + ' איסרים'); b.disabled = P().coins < price; b.onclick = () => { P().pay(-price); P().give(key, true); if (id) { W[slot] = id; } else W.mantle = 'dark'; view = { ...W }; save(); fill(); }; body.append(b); if (b.disabled) body.append(E('p', 'gSrc', 'יש לך ' + P().coins + ' איסרים.')); }
  loop(cv, ++looping); fill();
}
function loop(cv, n) {
  const rig2 = window.__threeEng && window.__threeEng.heroRig; if (!rig2) return; let last = 0; const R = window.__threeEng.renderer, was = base = base || R.getSize(new T.Vector2());
  const back = () => { if (n === looping) { R.setSize(was.x, was.y, false); base = null; looping++; } }; panel.addEventListener('close', back, { once: true }); // the game gets its canvas back at its own size
  const step = (now) => {
    if (n !== looping) return; if (!cv.isConnected || !panel.open) return back(); requestAnimationFrame(step); if (now - last < 32 || document.hidden) return; last = now;
    const r = cv.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * k), h = Math.round(r.height * k); if (!w || !h) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const z = k < 1.5 ? 2 : 1.25, now2 = R.getSize(new T.Vector2()); if (now2.x < w * z - 2 || now2.y < h * z - 2) R.setSize(Math.ceil(w * z), Math.ceil(h * z), false);
    const s = studio(), home = rig2.root.parent, t = now / 1000, near = slot === 'head' || slot === 'look' ? 1 : 0; s.near = (s.near ?? near) + (near - (s.near ?? near)) * 0.14;
    let pose = { studio: 'stow' }; if (act) { const q = (now - act.t) / 1000 / act.dur; if (q > 1.7) act = null; else pose = { studio: act.mode, strike: act.kind && q < 1 ? { k: q, kind: act.kind } : null, guard: act.kind ? 0 : Math.sin(clamp(q / 1.7, 0, 1) * PI) }; }
    const keep = [rig2.px, rig2.pz, rig2.lt]; dress(rig2, false, view); rig2.animate(0, 0, 0, turn, 0, 0, 1, t, 0, pose); s.S.add(rig2.root); rig2.root.updateMatrixWorld(true); sync(null);
    const f = s.near, y = mix(0.93, 1.5, f), d = mix(act || view.melee === 'spear' || view.melee === 'staff' ? 5.4 : 4.9, 2.1, f), a = w / h; s.cam.position.set(0, y + 0.18, -(s.d = (s.d || d) + (d - (s.d || d)) * 0.14) * Math.max(1, 0.62 / a)); s.cam.lookAt(0, y, 0);
    shoot(cv.getContext('2d'), w, h, 0x3a3027, true); if (home) home.add(rig2.root); rig2.gear = null; [rig2.px, rig2.pz, rig2.lt] = keep;
  }; requestAnimationFrame(step);
}
// the joints go to the graphics chip: called by three_engine.js once a frame, and by the page
function sync(renderer) { if (!mesh || !mesh.visible) return; for (const q of props) q.updateMatrixWorld(true); for (const k of renderer ? [mesh.skeleton] : [mesh.skeleton, rig.skeleton]) { T.Skeleton.prototype.update.call(k); if (!k.boneTexture) k.computeBoneTexture(); if (renderer) renderer.initTexture(k.boneTexture); } }
document.head.append(Object.assign(E('style'), { textContent: `
.gearP{display:grid;grid-template-columns:minmax(0,43%) minmax(0,1fr);gap:0 18px;align-items:start}.gFig{position:sticky;top:calc(var(--tabs,60px) + env(safe-area-inset-top) + 6px);height:min(72vh,640px);border:2px solid #9B7F54;background:#2c241d;overflow:hidden}.gFig canvas{width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab}html body #panel .gFig .gTurn{position:absolute;inset:auto 0 6px;text-align:center;color:#e9dcbf;opacity:.75;font-size:13px;pointer-events:none}
.gNav{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}.gNav button,.gChips button{min-height:40px;padding:4px 12px;margin:0;width:auto;font:700 15px var(--fr);border-radius:3px}html body #panel .gearP button[aria-pressed=true]:not(.primary):not(.secondary){background:#264B73!important;border-color:#264B73!important}html body #panel .gearP button[aria-pressed=true] span,html body #panel .gearP button[aria-pressed=true] em,html body #panel .gearP .gNav button[aria-pressed=true]:not(.primary):not(.secondary){color:#fff6df!important}
.gGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}.gGrid button{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:3px;padding:5px 5px 7px;margin:0;width:auto;border-radius:3px;font:700 15px/1.15 var(--fr)}.gGrid canvas{width:100%;aspect-ratio:1;display:block}.gGrid em{font:500 13px Heebo;opacity:.85}.gGrid .far canvas{filter:saturate(.35) brightness(.72)}
.gBody h3{margin:14px 0 4px}.gBody p{margin:4px 0}.gSrc{font-size:14px;opacity:.82}.gHow{font-weight:700}.gChips{display:flex;flex-wrap:wrap;gap:6px}.gChips .dye{display:flex;align-items:center;gap:7px}.gChips i{width:24px;height:24px;border-radius:50%;border:1px solid rgba(60,40,15,.6)}
.gBars{display:grid;grid-template-columns:1fr 1fr;gap:8px 18px;margin:16px 0 8px}.gBars i{display:block;height:7px;border-radius:4px;background:linear-gradient(to left,#a9762f calc(var(--v)*100%),rgba(90,60,25,.25) 0)}[dir=ltr] .gBars i{background:linear-gradient(to right,#a9762f calc(var(--v)*100%),rgba(90,60,25,.25) 0)}
.gFoot{grid-column:1/-1;display:flex;gap:8px;margin-top:10px}.gFoot button{flex:1;margin:0}
@media(max-width:640px){.gearP{grid-template-columns:minmax(0,1fr)}.gFig{top:calc(var(--tabs,50px) + env(safe-area-inset-top));height:42vh;z-index:3;margin-bottom:8px}.gNav{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-inline:-8px;padding-inline:8px}.gNav button{flex:none;min-height:44px}.gGrid{grid-template-columns:repeat(3,1fr)}}` }));

window.__gear = { dress, sync, page, sum, weapon, medal, owns, pic, ITEMS, get W() { return W; }, get now() { return now(); }, lend, wear(o) { Object.assign(W, o); save(); }, attach, hairline, START, props: () => props, mesh: () => mesh,
  got(key) { for (const id in ITEMS) if ((ITEMS[id].key || id) === key && (!W[ITEMS[id].slot] || key === 'sandals')) W[ITEMS[id].slot] = id; if (key === 'cloak') W.mantle = 'dark'; save(); }, // a gift is put on at once where nothing was worn
  armed: () => !!(W.shield || W.body || W.head === 'helmet' || W.melee === 'spear' || W.melee === 'gladius' || W.range === 'bow') };
})();

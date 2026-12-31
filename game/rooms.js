'use strict';
// Houses you can walk into. Every open doorway in the city (window.__doorways) and every village house with a yard door
// (window.__villageKit) leads to a room built on the spot from its place, so the same door always opens on the same home.
// While the player is inside, the room stands 300 m under its own door and only the room is drawn. Going in and out: passage.js.
// What stands in the rooms follows finds and texts: the Burnt House and the Herodian Quarter (Avigad), village houses at
// Kiryat Sefer and Gamla, the workshop at Hizma, and the Mishnah's lists of household work. The families are invented.
(() => {
const THREE = window.THREE, phone = matchMedia('(pointer: coarse)').matches, $id = (id) => document.getElementById(id);
const DEEP = -300, PI2 = Math.PI * 2, H = window.__room = { on: false, inside: false, pass: false, out: null, group: null, data: null, near: null };
const hash = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

// ---------- materials: photo-scanned sets, tinted per vertex ----------
let mats = null;
function material(k) {
  if (!mats) {
    const L = new THREE.TextureLoader(), an = phone ? 2 : 6;
    const set = (dir, mean, rough, normal = 1) => {
      const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, side: THREE.DoubleSide }), got = () => { m.wants--; }, put = (key, t, srgb) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = an; if (srgb) t.colorSpace = THREE.SRGBColorSpace; m[key] = t; m.needsUpdate = true; got(); }; m.wants = 2;
      const lin = mean.map((v) => Math.pow(v / 255, 2.2)), g = lin[0] * 0.3 + lin[1] * 0.59 + lin[2] * 0.11;
      setTimeout(() => { if (m.wants > 0) { console.warn('room pictures still coming after 30 s', dir, m.wants); window.__faults?.note('picture slow: pbr/' + dir + ' over 30 s'); } }, 30000);
      L.load('pbr/' + dir + '/diff.webp', (t) => { m.color.setRGB(0.55 / lin[0] * 0.8 + 0.11 / g, 0.55 / lin[1] * 0.8 + 0.11 / g, 0.55 / lin[2] * 0.8 + 0.11 / g, THREE.LinearSRGBColorSpace); put('map', t, true); }, undefined, got);
      L.load('pbr/' + dir + '/nor.webp', (t) => { m.normalScale = new THREE.Vector2(normal, normal); put('normalMap', t); }, undefined, got);
      return m;
    };
    const plain = (rough, metal = 0) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: metal, side: THREE.DoubleSide });
    mats = {
      plaster: set('clay_plaster', [114, 90, 60], 0.94, 0.9), earth: set('dirt_floor', [182, 140, 99], 0.97, 0.8), wood: set('raw_plank_wall', [165, 129, 86], 0.82, 1), linen: set('rough_linen', [145, 171, 205], 0.96, 0.7),
      stone: set('marble_01', [177, 157, 121], 0.72, 0.8), clay: plain(0.82), smooth: plain(0.6), bronze: plain(0.36, 0.85), glass: Object.assign(plain(0.08), { transparent: true, opacity: 0.5 }),
      glow: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), flame: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
    };
  }
  if (k === 'fresco' && !mats.fresco) { // painted panels: red and ochre fields, a dark foot, thin cream frames, a green band
    const c = document.createElement('canvas'), N = c.width = phone ? 512 : 1024, M = c.height = N, g = c.getContext('2d'), Y = (m) => M * (1 - m / 3.3), X = (m) => N * m / 3.8, R = (col, x0, y0, x1, y1) => { g.fillStyle = col; g.fillRect(X(x0), Y(y1), X(x1) - X(x0), Y(y0) - Y(y1)); };
    R('#d9ccb0', 0, 0, 3.8, 3.3); R('#4a1d17', 0, 0, 3.8, 0.42); for (let i = 0; i < 4; i++) { const x = i * 0.95; R('#5f2a20', x + 0.08, 0.07, x + 0.87, 0.35); R(i % 2 ? '#c08a3a' : '#96332a', x + 0.035, 0.5, x + 0.915, 1.95); g.strokeStyle = i % 2 ? '#7a2a20' : '#dcc592'; g.lineWidth = X(0.012); g.strokeRect(X(x + 0.11), Y(1.86), X(0.73), Y(0.59) - Y(1.86)); g.strokeStyle = '#2c2622'; g.lineWidth = X(0.007); g.strokeRect(X(x + 0.13), Y(1.84), X(0.69), Y(0.61) - Y(1.84)); }
    R('#46603f', 0, 1.99, 3.8, 2.09); R('#2c2622', 0, 2.1, 3.8, 2.115); for (let i = 0; i < 38; i++) R('#96332a', i * 0.1, 2.16, i * 0.1 + 0.05, 2.21); R('#2c2622', 0, 2.25, 3.8, 2.262);
    for (let i = 0; i < 2600; i++) { const x = Math.random() * N, y = Math.random() * M, q = 2 + 22 * Math.random() ** 4; g.fillStyle = Math.random() < 0.5 ? 'rgba(240,226,196,.05)' : 'rgba(30,16,8,.05)'; g.beginPath(); g.ellipse(x, y, q, q * 0.6, x, 0, PI2); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = phone ? 2 : 8; mats.fresco = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide, map: t });
  }
  return mats[k];
}

// ---------- a builder that merges everything of one material into one mesh ----------
function Kit(W, D, Hh) {
  const B = {}, solids = [], looks = [];
  // light that reaches a point: corners and the foot of the walls stay darker, as in a room with one door
  const ao = (x, y, z) => { const e = (d, r) => 0.62 + 0.38 * Math.min(1, Math.max(0, d) / r); return e(W / 2 - Math.abs(x), 0.5) * e(D - z, 0.5) * e(z + 0.25, 0.35) * e(y + 0.12, 0.35) * e(Hh - y, 0.6); };
  function add(mat, g, c, x = 0, y = 0, z = 0, r = null, opt = {}) {
    const b = B[mat] || (B[mat] = { p: [], n: [], c: [], u: [], i: [] });
    if (r) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r))); g.translate(x, y, z);
    const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, o = b.p.length / 3, flat = opt.flat;
    for (let i = 0; i < p.count; i++) {
      const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), nz = Math.abs(n.getZ(i)), k = flat ? 1 : ao(X, Y, Z), q = opt.paint ? opt.paint(X, Y, Z) : c;
      b.p.push(X, Y, Z); b.n.push(n.getX(i), n.getY(i), n.getZ(i)); b.c.push(q[0] * k, q[1] * k, q[2] * k);
      const s = opt.uv || 0.5; if (opt.painted) b.u.push((nx > nz ? Z : X) / 3.8, Y / 3.3); else if (opt.grain != null) { const q = [X, Y, Z], g0 = opt.grain, w = g0 === 0 ? Y + Z : g0 === 1 ? X + Z : X + Y; b.u.push(q[g0] * 0.5 + opt.off, (Math.floor(opt.off * 17) + 0.5) / 17 + Math.max(-0.024, Math.min(0.024, (w - opt.mid[g0]) * 0.16))); } else if (opt.swap) b.u.push(u.getY(i) * opt.swap[1] * 0.5, (Math.floor(opt.swap[0] * 17) + 0.1 + 0.8 * u.getX(i)) / 17); else if (opt.own) b.u.push(u.getX(i) * opt.own[0], u.getY(i) * opt.own[1]); else if (ny > nx && ny > nz) b.u.push(X * s, Z * s); else if (nx > nz) b.u.push(Z * s, Y * s); else b.u.push(X * s, Y * s);
    }
    if (g.index) for (const i of g.index.array) b.i.push(o + i); else for (let i = 0; i < p.count; i++) b.i.push(o + i);
    g.dispose();
  }
  const K = { W, D, Hh, B, solids, looks, add,
    box: (mat, w, h, d, c, x, y, z, r, opt) => add(mat, new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z, r, opt),
    // a block with worn, rounded edges
    slab: (mat, w, h, d, c, x, y, z, r, opt) => { if (mat === 'wood') opt = { ...opt, grain: h > w && h > d ? 1 : w >= d ? 0 : 2, off: hash(x * 7 + y, z * 3), mid: [y + h / 2 + z, x + z, x + y + h / 2] }; const b = Math.min(0.03, w / 5, h / 5, d / 5), s = new THREE.Shape([[-w / 2 + b, -h / 2 + b], [w / 2 - b, -h / 2 + b], [w / 2 - b, h / 2 - b], [-w / 2 + b, h / 2 - b]].map((q) => new THREE.Vector2(...q))), g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2 }); g.translate(0, 0, -d / 2 + b); add(mat, g, c, x, y + h / 2, z, r, opt); },
    lathe: (mat, pts, c, x, y, z, s = 1, r = null, n = phone ? 16 : 26) => add(mat, new THREE.LatheGeometry(new THREE.SplineCurve(pts.map((q) => new THREE.Vector2(q[0] * s, q[1] * s))).getPoints(phone ? 18 : 30), n), c, x, y, z, r, { own: [3, 2] }),
    rod: (mat, r0, r1, l, c, x, y, z, r, n = 8) => add(mat, new THREE.CylinderGeometry(r0, r1, l, n, 3), c, x, y, z, r, mat === 'wood' ? { swap: [hash(x + y * 3, z), l] } : { own: [r0 * 6, l] }),
    tube: (mat, pts, r, c, n = 14) => add(mat, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), n, r, 6), c, 0, 0, 0, null, { own: [4, 1] }),
    solid: (x, z, w, d, h) => solids.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2, h]),
    look: (x, z, verb, text, key) => looks.push({ x, z, verb, text, key }),
    done(group) {
      for (const k in B) { const b = B[k], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2)); g.setIndex(b.i);
        const m = new THREE.Mesh(g, material(k)); m.castShadow = k !== 'glow' && k !== 'flame' && k !== 'glass'; m.receiveShadow = m.castShadow; group.add(m); }
    } };
  return K;
}

// ---------- colours (linear) ----------
const C = { lime: [0.72, 0.66, 0.55], mud: [0.5, 0.4, 0.28], floor: [0.44, 0.35, 0.25], wood: [0.36, 0.23, 0.13], dark: [0.2, 0.125, 0.07], clay: [0.5, 0.22, 0.11], pale: [0.62, 0.45, 0.3], chalk: [0.72, 0.68, 0.58], linen: [0.68, 0.6, 0.46], blue: [0.07, 0.13, 0.27], red: [0.4, 0.075, 0.05], ochre: [0.6, 0.36, 0.1], green: [0.12, 0.17, 0.07], straw: [0.52, 0.38, 0.17], wine: [0.2, 0.035, 0.06], bronze: [0.62, 0.4, 0.18], soot: [0.09, 0.07, 0.055], bread: [0.55, 0.32, 0.13], cream: [0.78, 0.7, 0.54] };
const mul = (c, k) => c.map((v) => v * k);

// ---------- the shell: walls with thickness, a real doorway and windows, beams and a clay ceiling ----------
function shell(K, S, look) {
  const { W, D, Hh } = K, T = 0.55, seed = S.seed, wob = (a, b, c) => (Math.sin(a * 2.3 + seed * 9) * Math.sin(b * 1.9 + c) + Math.sin(a * 5.1 + b * 4.3 + seed) * 0.4) * 0.018;
  // one wall in its own plane (u along, y up), with holes [u0, y0, u1, y1]; at() puts a point of the wall in the room, k = depth into the wall
  const wall = (len, holes, at, inward) => {
    const us = [-len / 2, len / 2], ys = [-0.12, 0.84, 0.88, Hh + 0.08]; for (const h of holes) { us.push(h[0], h[2]); ys.push(h[1], h[3]); }
    const cut = (a, step) => { const s = [...new Set(a)].sort((p, q) => p - q), o = []; for (let i = 0; i < s.length - 1; i++) { const n = Math.max(1, Math.round((s[i + 1] - s[i]) / step)); for (let k = 0; k < n; k++) o.push(s[i] + (s[i + 1] - s[i]) * k / n); } o.push(s.at(-1)); return o; };
    const U = cut(us, phone ? 0.5 : 0.3), Y = cut(ys, phone ? 0.5 : 0.3), P = [], I = [], hole = (u, y) => holes.some((h) => u > h[0] && u < h[2] && y > h[1] && y < h[3]);
    for (const y of Y) for (const u of U) P.push(...at(u, y, hole(u, y) || y < -0.11 || Math.abs(u) > len / 2 - 0.01 ? 0 : wob(u, y, inward[0] * 3 + inward[2])));
    for (let j = 0; j < Y.length - 1; j++) for (let i = 0; i < U.length - 1; i++) { if (hole((U[i] + U[i + 1]) / 2, (Y[j] + Y[j + 1]) / 2)) continue; const a = j * U.length + i, b = a + 1, c = a + U.length, d = c + 1; I.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals();
    const n = g.attributes.normal; if (n.getX(0) * inward[0] + n.getZ(0) * inward[2] < 0) { for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } g.setIndex(I); g.computeVertexNormals(); }
    K.add(look.fresco ? 'fresco' : 'plaster', g, C.lime, 0, 0, 0, null, look.fresco ? { painted: true, paint: () => [1, 1, 1] } : { paint: look.wall });
    { // the body of the wall behind the plaster: it keeps the sun out
      const h = holes[0], put = (u0, u1, y0, y1) => { if (u1 - u0 < 0.02 || y1 - y0 < 0.02) return; const [x, , z] = at((u0 + u1) / 2, 0, -0.33), along = Math.abs(inward[2]) > 0; K.box('earth', along ? u1 - u0 : 0.3, y1 - y0, along ? 0.3 : u1 - u0, C.floor, x, y0, z, null, { flat: true }); }, L = len / 2;
      if (!h) put(-L, L, -0.1, Hh); else { put(-L, h[0] - 0.03, -0.1, Hh); put(h[2] + 0.03, L, -0.1, Hh); put(h[0], h[2], h[3] + 0.03, Hh); put(h[0], h[2], -0.1, h[1] - 0.03); }
    }
    for (const h of holes) { const lit = mul(look.wall((h[0] + h[2]) / 2, 1.5, 0), 0.92); // the reveals, through the thickness of the wall
      const side = (a, b) => { const p0 = at(...a, 0), p1 = at(...b, 0), q0 = at(...a, -T), q1 = at(...b, -T), g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute([...p0, ...p1, ...q0, ...q1], 3)); g2.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(8), 2)); g2.setIndex([0, 1, 2, 1, 3, 2]); g2.computeVertexNormals(); K.add('plaster', g2, lit, 0, 0, 0, null, { flat: true }); };
      side([h[0], h[1]], [h[0], h[3]]); side([h[2], h[1]], [h[2], h[3]]); side([h[0], h[3]], [h[2], h[3]]); side([h[0], h[1]], [h[2], h[1]]); }
  };
  const door = [-S.hw, -0.12, S.hw, S.hh], win = [S.winU - 0.28, 1.72, S.winU + 0.28, 2.22];
  wall(W, [door], (u, y, k) => [u, y, -k * -1], [0, 0, 1]);
  wall(W, S.winSide === 0 ? [win] : [], (u, y, k) => [u, y, D - k], [0, 0, -1]);
  wall(D, S.winSide === 1 ? [win] : [], (u, y, k) => [W / 2 - k, y, D / 2 + u], [-1, 0, 0]);
  wall(D, S.winSide === 2 ? [win] : [], (u, y, k) => [-W / 2 + k, y, D / 2 + u], [1, 0, 0]);
  { // floor
    const g = new THREE.PlaneGeometry(W + 0.1, D + 0.9, phone ? 12 : 24, phone ? 12 : 24); g.rotateX(-Math.PI / 2); const p = g.attributes.position; if (!look.paved) for (let i = 0; i < p.count; i++) p.setY(i, wob(p.getX(i), p.getZ(i), 2) * 0.5); g.computeVertexNormals();
    K.add(look.paved ? 'stone' : 'earth', g, look.floor, 0, 0, D / 2 - 0.4, null, { uv: look.paved ? 0.6 : 0.4 }); }
  K.slab('stone', S.hw * 2, 0.09, 0.5, mul(C.chalk, 0.8), 0, -0.03, -0.3, null, { flat: true }); // the threshold, worn by feet
  K.slab('stone', S.hw * 2 + 0.46, 0.24, 0.16, mul(C.chalk, 0.75), 0, S.hh, 0.0); // lintel
  // ceiling: poles across the room, reeds over them, packed clay above
  { const g = new THREE.PlaneGeometry(W, D, 6, 6); g.rotateX(Math.PI / 2); K.add('wood', g, mul(C.straw, 0.5), 0, Hh, D / 2, null, { uv: 1.6 }); const n = Math.round(D / 0.62); for (let i = 0; i < n; i++) { const z = (i + 0.5) * D / n, r = 0.075 + 0.025 * hash(i, seed); K.rod('wood', r, r * 1.1, W + 0.1, mul(C.wood, 0.55 + 0.3 * hash(i, seed + 3)), 0, Hh - r - 0.02, z, [0, 0, Math.PI / 2], 9); } }
  K.box('earth', W + 1.4, 0.3, D + 1.2, C.floor, 0, -0.38, D / 2 - 0.1); K.box('earth', W + 1.4, 0.3, D + 1.4, C.floor, 0, Hh + 0.02, D / 2); for (const a of [-1, 1]) for (const z of [-0.34, D + 0.34]) K.box('earth', 0.6, Hh + 0.4, 0.6, C.floor, a * (W / 2 + 0.33), -0.2, z); // packed earth outside, so no light leaks in at the seams
  // the light of the window
  const wc = [S.winU, 1.97], at = S.winSide === 0 ? [wc[0], wc[1], D + T] : S.winSide === 1 ? [W / 2 + T, wc[1], D / 2 + wc[0]] : [-W / 2 - T, wc[1], D / 2 + wc[0]]; S.winAt = at;
  { const g = new THREE.PlaneGeometry(0.9, 0.8); if (S.winSide) g.rotateY(Math.PI / 2); S.skyMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, toneMapped: false }); const m = new THREE.Mesh(g, S.skyMat); m.position.set(...at); S.group.add(m); }
  for (const q of [-0.14, 0.02, 0.17]) { const [x, y, z] = S.winSide === 0 ? [wc[0] + q, 1.97, D + 0.3] : S.winSide === 1 ? [W / 2 + 0.3, 1.97, D / 2 + wc[0] + q] : [-W / 2 - 0.3, 1.97, D / 2 + wc[0] + q]; K.rod('wood', 0.016, 0.016, 0.52, mul(C.dark, 0.9), x, y, z, null, 6); } // a wooden grille
}

// ---------- the things of a house ----------
const JAR = [[0.02, 0], [0.09, 0.04], [0.15, 0.16], [0.175, 0.34], [0.14, 0.46], [0.065, 0.525], [0.055, 0.58], [0.072, 0.6], [0.05, 0.605], [0.045, 0.5]], JUG = [[0.05, 0], [0.1, 0.07], [0.095, 0.16], [0.035, 0.22], [0.034, 0.27], [0.048, 0.29], [0.03, 0.28]], POT = [[0.02, 0], [0.12, 0.03], [0.165, 0.1], [0.14, 0.18], [0.1, 0.205], [0.12, 0.23], [0.095, 0.215]], BOWL = [[0.03, 0], [0.045, 0.008], [0.1, 0.04], [0.125, 0.075], [0.118, 0.075], [0.09, 0.045], [0.0, 0.02]], STONEJAR = [[0.12, 0], [0.14, 0.03], [0.09, 0.09], [0.18, 0.2], [0.215, 0.42], [0.215, 0.58], [0.24, 0.6], [0.24, 0.65], [0.19, 0.65], [0.18, 0.3]], CUP = [[0.035, 0], [0.045, 0.01], [0.05, 0.09], [0.044, 0.09], [0.038, 0.02]], BASKET = [[0.13, 0], [0.18, 0.09], [0.205, 0.2], [0.215, 0.225], [0.185, 0.21], [0.15, 0.08], [0, 0.04]];
const F = {
  jar: (K, x, z, s = 1, c = C.clay, y = 0) => { K.lathe('clay', JAR, c, x, y, z, s); for (const q of [-1, 1]) K.add('clay', new THREE.TorusGeometry(0.045 * s, 0.012 * s, 6, 12, Math.PI), c, x + q * 0.135 * s, y + 0.41 * s, z, [0, 0, q * -1.57]); if (!y) K.solid(x, z, 0.32 * s, 0.32 * s, 0.6 * s); },
  jug: (K, x, y, z, s = 1, c = C.pale) => { K.lathe('clay', JUG, c, x, y, z, s); K.tube('clay', [[x + 0.035 * s, y + 0.25 * s, z], [x + 0.1 * s, y + 0.24 * s, z], [x + 0.092 * s, y + 0.13 * s, z]], 0.01 * s, c, 8); },
  bowl: (K, x, y, z, s = 1, c = C.pale) => K.lathe('clay', BOWL, c, x, y, z, s), pot: (K, x, y, z, s = 1, c = mul(C.clay, 0.45)) => K.lathe('clay', POT, c, x, y, z, s),
  stoneJar: (K, x, z, s = 1) => { K.lathe('stone', STONEJAR, C.chalk, x, 0, z, s); K.solid(x, z, 0.46 * s, 0.46 * s, 0.65 * s); }, cup: (K, x, y, z) => { K.lathe('smooth', CUP, C.chalk, x, y, z); K.box('smooth', 0.012, 0.04, 0.03, C.chalk, x + 0.056, y + 0.03, z); },
  basket: (K, x, y, z, fill, s = 1) => { K.lathe('linen', BASKET, C.straw, x, y, z, s); if (fill) for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.035 * Math.sqrt(i) * s; K.add('clay', new THREE.SphereGeometry((0.036 + 0.008 * hash(i)) * s, 8, 6), mul(fill, 0.8 + 0.5 * hash(i, 5)), x + Math.cos(a) * r, y + (0.17 + 0.03 * (1 - r * 5)) * s, z + Math.sin(a) * r); } },
  loaf: (K, x, y, z, s = 1) => { const g = new THREE.SphereGeometry(0.105 * s, 14, 8); g.scale(1, 0.24, 1); K.add('clay', g, C.bread, x, y + 0.024 * s, z, null, { paint: (a, b, c) => mul(C.bread, 0.75 + 0.5 * hash(Math.round(a * 60), Math.round(c * 60))) }); },
  lamp: (K, S, x, y, z) => { // a Herodian oil lamp: a wheel-made body with a splayed spout
    const g = new THREE.SphereGeometry(0.045, 14, 8); g.scale(1, 0.5, 1); K.add('clay', g, C.pale, x, y + 0.02, z); K.box('clay', 0.036, 0.02, 0.05, C.pale, x, y + 0.012, z - 0.058); S.lamps.push([x, y + 0.055, z - 0.08]); },
  mat: (K, x, z, w, l, c, r = 0) => { const g = new THREE.PlaneGeometry(w, l, 8, 14); g.rotateX(-Math.PI / 2); K.add('linen', g, c, x, 0.018, z, [0, r, 0], { uv: 2, paint: (X, Y, Z) => { const v = Math.cos(r) * (Z - z) + Math.sin(r) * (X - x), e = Math.abs(v) / l * 2; return e > 0.78 && e < 0.9 ? C.red : e > 0.62 && e < 0.7 ? C.blue : c; } }); },
  cushion: (K, x, y, z, c, w = 0.44) => { const g = new THREE.SphereGeometry(w / 2, 16, 10); g.scale(1, 0.3, 0.86); K.add('linen', g, c, x, y + 0.06, z, null, { uv: 3 }); },
  bench: (K, x, z, w, d, h = 0.42) => { K.slab('plaster', w, h, d, mul(C.lime, 0.88), x, 0, z); K.solid(x, z, w, d, h); },
  table: (K, x, z, w = 1.2, d = 0.7, h = 0.42) => { K.slab('wood', w, 0.05, d, C.wood, x, h - 0.05, z); for (const a of [-1, 1]) for (const b of [-1, 1]) K.rod('wood', 0.028, 0.034, h - 0.05, mul(C.wood, 0.8), x + a * (w / 2 - 0.08), (h - 0.05) / 2, z + b * (d / 2 - 0.08)); K.solid(x, z, w, d, h); },
  stool: (K, x, z, h = 0.42) => { K.slab('wood', 0.4, 0.05, 0.32, C.wood, x, h - 0.05, z); for (const a of [-1, 1]) for (const b of [-1, 1]) K.rod('wood', 0.02, 0.025, h - 0.05, mul(C.wood, 0.75), x + a * 0.15, (h - 0.05) / 2, z + b * 0.11, [b * 0.08, 0, -a * 0.08]); },
  chest: (K, x, z, r = 0) => { for (let i = 0; i < 4; i++) K.slab('wood', 0.86, 0.11, 0.44, mul(C.wood, 0.75 + 0.3 * hash(i, 4)), x, i * 0.112, z, [0, r, 0]); K.slab('wood', 0.92, 0.06, 0.5, mul(C.wood, 0.9), x, 0.45, z, [0, r, 0]); K.box('bronze', 0.09, 0.1, 0.012, C.bronze, x + Math.sin(r) * 0.25, 0.36, z + Math.cos(r) * 0.25, [0, r, 0]); K.solid(x, z, r ? 0.5 : 0.92, r ? 0.92 : 0.5, 0.5); },
  shelf: (K, x, y, z, w, r = 0) => { K.slab('wood', w, 0.045, 0.27, C.wood, x, y, z, [0, r, 0]); for (const q of [-1, 1]) K.rod('wood', 0.02, 0.02, 0.26, mul(C.wood, 0.7), x + Math.cos(r) * q * (w / 2 - 0.12), y - 0.02, z - Math.sin(r) * q * (w / 2 - 0.12), [Math.PI / 2, 0, r], 6); },
  loom: (K, x, z, r = 0) => { // the warp-weighted loom leans on the wall; loom weights of clay keep the threads tight
    const M = (u, y, v) => [x + Math.cos(r) * u + Math.sin(r) * v, y, z - Math.sin(r) * u + Math.cos(r) * v], rod = (a, b, rr, c = C.wood) => K.tube('wood', [M(...a), M((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), M(...b)], rr, c, 6);
    for (const q of [-0.72, 0.72]) rod([q, 0, -0.32], [q, 2.05, 0], 0.036); rod([-0.86, 1.95, -0.02], [0.86, 1.95, -0.02], 0.04); rod([-0.76, 0.95, -0.2], [0.76, 0.95, -0.2], 0.022, C.pale); rod([-0.76, 0.42, -0.14], [0.76, 0.42, -0.14], 0.018);
    for (let i = 0; i < 44; i++) { const u = -0.6 + i * 1.2 / 43, b = i % 2 ? -0.3 : -0.15; rod([u, 1.93, -0.02], [u, 0.3, b], 0.0032, C.cream); if (i % 4 < 2) { const g = new THREE.SphereGeometry(0.036, 9, 7); g.scale(1, 1.25, 0.8); K.add('clay', g, mul(C.clay, 0.75), ...M(u, 0.24, b)); } }
    const cl = new THREE.PlaneGeometry(1.24, 0.72, 20, 24); cl.rotateX(-0.055); K.add('linen', cl, C.linen, ...M(0, 1.57, -0.035), [0, r, 0], { uv: 4, paint: (X, Y) => { const q = 1.93 - Y; return q > 0.18 && q < 0.25 || q > 0.31 && q < 0.33 ? C.red : q > 0.5 && q < 0.56 ? C.blue : q > 0.6 && q < 0.61 ? C.ochre : C.linen; } });
    K.solid(x - Math.sin(r) * 0.15, z - Math.cos(r) * 0.15, r ? 0.45 : 1.6, r ? 1.6 : 0.45, 2); K.look(...[M(0, 0, -0.5)].map((q) => [q[0], q[2]])[0], 'נול', 'נול משקולות. חוטי השתי תלויים מן הקורה, ומשקולות חרס מותחות אותם. משקולות כאלה נמצאו בבתים רבים מן התקופה. האריגה נמנית במשנה בין מלאכות הבית.', 'loom'); },
  quern: (K, x, z) => { K.slab('stone', 0.36, 0.1, 0.62, [0.16, 0.155, 0.15], x, 0, z, [0.06, 0, 0]); K.rod('stone', 0.05, 0.05, 0.4, [0.2, 0.19, 0.18], x, 0.16, z + 0.02, [0, 0, Math.PI / 2], 10); const g = new THREE.SphereGeometry(0.11, 12, 6); g.scale(1, 0.3, 1); K.add('earth', g, C.cream, x, 0.02, z - 0.42); K.solid(x, z, 0.4, 0.66, 0.2); K.look(x, z - 0.5, 'אבן ריחיים', 'אבן שחיקה מבזלת. את הבזלת הביאו מן הגליל ומן הגולן, כי אבן הגיר של ירושלים משאירה חול בקמח. "טוחנת ואופה ומכבסת" הן המלאכות הראשונות ברשימת המשנה (כתובות ה, ה).', 'quern'); },
  oven: (K, S, x, z) => { // tabun: a clay dome with an opening on top, bread is slapped on its hot wall
    K.lathe('clay', [[0.46, 0], [0.47, 0.18], [0.4, 0.42], [0.25, 0.55], [0.21, 0.56], [0.22, 0.5], [0.36, 0.36], [0.4, 0.1]], mul(C.mud, 0.9), x, 0, z); const g = new THREE.CircleGeometry(0.33, 20); g.rotateX(-Math.PI / 2); K.add('glow', g, [1.6, 0.34, 0.05], x, 0.2, z, null, { flat: true, paint: (X, Y, Z) => { const q = 0.35 + 1.3 * hash(Math.round(X * 40), Math.round(Z * 40)); return [1.5 * q, 0.3 * q, 0.04 * q]; } });
    S.fires.push([x, 0.62, z]); K.solid(x, z, 0.94, 0.94, 0.56); K.look(x, z - 0.75, 'תנור', 'תנור חרס. מסיקים אותו בגפת זיתים ובזרדים, ומדביקים את הבצק לדופן החמה מבפנים. לשבת אין נותנים בו לחם אלא אם יקרמו פניו מבעוד יום (שבת א, י).', 'oven'); },
  niche: (K, S, x, y, z, r) => { K.slab('stone', 0.5, 0.06, 0.22, C.chalk, x, y, z, [0, r, 0]); F.lamp(K, S, x, y + 0.06, z); },
  strings: (K, x, z, y) => { K.tube('linen', [[x, y, z], [x + 0.01, y - 0.35, z], [x, y - 0.72, z]], 0.008, C.straw, 6); for (let i = 0; i < 9; i++) { const g = new THREE.SphereGeometry(0.036, 9, 7), a = i * 2.4; K.add('clay', g, i % 3 ? [0.5, 0.25, 0.1] : [0.62, 0.55, 0.4], x + Math.cos(a) * 0.035, y - 0.25 - i * 0.055, z + Math.sin(a) * 0.035); } },
  bed: (K, x, z, c) => { for (const q of [-1, 1]) K.slab('wood', 0.06, 0.07, 1.85, C.wood, x + q * 0.4, 0.28, z); for (const q of [-1, 1]) { K.slab('wood', 0.86, 0.07, 0.06, C.wood, x, 0.28, z + q * 0.9); for (const w of [-1, 1]) K.rod('wood', 0.03, 0.035, 0.36, C.wood, x + w * 0.4, 0.18, z + q * 0.88); } const g = new THREE.BoxGeometry(0.76, 0.12, 1.74, 6, 2, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) + 0.02 * Math.sin(p.getX(i) * 14) * Math.sin(p.getZ(i) * 9)); g.computeVertexNormals(); K.add('linen', g, c, x, 0.4, z, null, { uv: 3, paint: (X, Y, Z) => (((Z - z) * 5 % 1) + 1) % 1 < 0.16 ? mul(c, 0.45) : c }); F.cushion(K, x, 0.44, z - 0.7, C.linen, 0.5); K.solid(x, z, 0.9, 1.9, 0.48); },
  scrolls: (K, x, y, z, n, r = 0) => { for (let i = 0; i < n; i++) { const q = (i - (n - 1) / 2) * 0.1; K.rod('linen', 0.034, 0.034, 0.3, mul([0.6, 0.45, 0.27], 0.8 + 0.4 * hash(i, 6)), x + Math.sin(r) * 0 + q * Math.cos(r), y + 0.036 + (i % 3 === 2 ? 0.06 : 0), z - q * Math.sin(r), [Math.PI / 2, 0, r], 10); } },
  stoneTable: (K, x, z) => { K.slab('stone', 0.86, 0.07, 0.5, C.chalk, x, 0.72, z); K.lathe('stone', [[0.17, 0], [0.17, 0.05], [0.09, 0.1], [0.08, 0.36], [0.1, 0.6], [0.15, 0.7], [0.15, 0.73]], C.chalk, x, 0, z); K.solid(x, z, 0.86, 0.5, 0.8); K.look(x, z - 0.55, 'שולחן אבן', 'שולחן אבן על רגל אחת. שולחנות כאלה נמצאו ברובע ההרודיאני ובבית השרוף. השוליים מגולפים, ועליו עומדים כלי ההגשה.', 'stonetable'); },
};
// a mosaic floor: a carpet of small stones with a six-petalled rosette, no figures of living things
function mosaic(w, d) {
  const N = phone ? 512 : 1024, c = document.createElement('canvas'); c.width = N; c.height = Math.round(N * d / w); const g = c.getContext('2d'), M = c.height, k = N / 110, col = { w: [222, 210, 186], r: [150, 58, 42], b: [44, 40, 42], y: [190, 140, 74] };
  for (let j = 0; j * k < M; j++) for (let i = 0; i * k < N; i++) {
    const x = (i * k - N / 2) / N * w, y = (j * k - M / 2) / N * w, e = Math.min(w / 2 - Math.abs(x), d / 2 - Math.abs(y)), r = Math.hypot(x, y), a = Math.atan2(y, x), R = Math.min(w, d) * 0.3;
    let q = col.w; if (e > 0.06 && e < 0.1 || e > 0.3 && e < 0.34) q = col.b; else if (e >= 0.1 && e <= 0.3) { const u = Math.abs(x) > Math.abs(y) * w / d ? y : x; q = Math.abs(((u * 5) % 1 + 1) % 1 - 0.5) * 0.4 + 0.1 > e - 0.1 ? col.r : col.w; }
    else if (Math.abs(r - R) < 0.035 || Math.abs(r - R * 1.14) < 0.02) q = col.b; else if (r < R) { const s = Math.PI / 3, b = ((a % s) + s) % s - s / 2, half = 0.42 * Math.sin(Math.PI * r / R); q = Math.abs(Math.sin(b)) * r < half * R * 0.36 ? (r < R * 0.16 ? col.y : col.r) : Math.abs(Math.sin(b)) * r < half * R * 0.44 ? col.b : col.w; }
    const v = 0.86 + 0.24 * Math.random(); g.fillStyle = `rgb(${q.map((t) => Math.min(255, t * v | 0))})`; g.fillRect(i * k + 0.6, j * k + 0.6, k - 1.1, k - 1.1);
  }
  g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#7c7060'; g.fillRect(0, 0, N, M); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = phone ? 2 : 6; return t;
}

// ---------- the homes ----------
// Each returns the people of the house: where they are, what they do, who they are.
const WALL = { lime: () => C.lime, mud: (x, y) => mul(C.mud, 1.15), dado: (x, y) => y < 0.85 ? mul(C.mud, 1.0) : C.lime,
  fresco: () => C.cream };
const homes = {
  weaver(K, S) {
    F.loom(K, -K.W / 2 + 0.36, 3.1, Math.PI / 2 * -1); F.bench(K, 0.4, K.D - 0.25, K.W - 1.2, 0.45); F.cushion(K, 0.9, 0.42, K.D - 0.28, C.red); F.cushion(K, 0.2, 0.42, K.D - 0.28, C.blue); F.niche(K, S, K.W / 2 - 0.12, 1.35, K.D - 1.2, Math.PI / 2);
    F.oven(K, S, K.W / 2 - 0.62, 2.6); F.basket(K, -K.W / 2 + 0.5, 0, 1.7, C.cream, 1.2); F.basket(K, -K.W / 2 + 0.95, 0, 1.35, C.red); F.jar(K, -K.W / 2 + 0.3, 0.55); F.jar(K, -K.W / 2 + 0.68, 0.42, 0.88, C.pale); F.mat(K, 0.1, 3.2, 1.5, 2.1, C.linen, 0.1); F.table(K, 0.1, 3.3, 0.8, 0.55, 0.28); F.loaf(K, 0, 0.28, 3.25); F.loaf(K, 0.2, 0.28, 3.35, 0.9); F.bowl(K, -0.2, 0.28, 3.42); F.jug(K, 0.32, 0.28, 3.1, 0.8); F.strings(K, K.W / 2 - 0.35, 1.5, K.Hh - 0.2); F.shelf(K, K.W / 2 - 0.16, 1.5, 4.2, 1.1, Math.PI / 2); for (let i = 0; i < 4; i++) F.pot(K, K.W / 2 - 0.17, 1.545, 3.8 + i * 0.28, 0.62, i % 2 ? C.clay : C.pale);
    return [{ who: 'woman', x: -K.W / 2 + 1.12, z: 3.1, face: [-9, 3.1], act: 'weave', name: 'חנה האורגת', line: 0 }, { who: 'elder', x: 1.2, z: K.D - 0.5, face: [0.6, 2], sit: 0.42, act: 'rest', name: 'סבא שמעיה', line: 1 }, { who: 'kid', x: 0.1, z: 2.6, face: [0.1, 4], sit: 0, act: 'eat', name: 'יואל', line: 2 }];
  },
  baker(K, S) {
    F.oven(K, S, 0.9, K.D - 0.75); F.quern(K, -0.9, 2.5); F.jar(K, -K.W / 2 + 0.32, 0.6, 1.15); F.jar(K, -K.W / 2 + 0.34, 1.05, 1.1); F.jar(K, -K.W / 2 + 0.3, 1.48, 1.05, C.pale); F.table(K, K.W / 2 - 0.5, 3.1, 0.7, 1.5, 0.62); for (let i = 0; i < 7; i++) F.loaf(K, K.W / 2 - 0.62 + (i % 2) * 0.25, 0.62, 2.55 + (i >> 1) * 0.27, 1); F.basket(K, K.W / 2 - 0.4, 0, 1.75, C.bread, 1.15); F.basket(K, -K.W / 2 + 0.45, 0, K.D - 0.5, C.cream, 1.2);
    F.shelf(K, -1, 1.45, K.D - 0.15, 1.5); for (let i = 0; i < 5; i++) (i % 2 ? F.jug : F.pot)(K, -1.55 + i * 0.28, 1.495, K.D - 0.16, 0.7); F.niche(K, S, -K.W / 2 + 0.12, 1.4, 3.3, -Math.PI / 2); F.strings(K, -K.W / 2 + 0.3, 2.4, K.Hh - 0.2); for (let i = 0; i < 12; i++) K.rod('wood', 0.016, 0.02, 0.9, mul(C.wood, 0.7), K.W / 2 - 0.3 + 0.1 * hash(i), 0.05 + (i >> 2) * 0.04, K.D - 0.3 - (i % 4) * 0.05, [0, 0.2 * hash(i, 2), Math.PI / 2], 6);
    return [{ who: 'woman', x: -0.9, z: 3.12, face: [-0.9, 0], kneel: 1, act: 'grind', name: 'שלומית הטוחנת', line: 3 }, { who: 'man', x: K.W / 2 - 1.12, z: 3.1, face: [9, 3.1], act: 'knead', name: 'מתתיה האופה', line: 4 }, { who: 'kid', x: 0.2, z: K.D - 1.2, face: [0.9, K.D], name: 'רחל', girl: 1, line: 5 }];
  },
  potter(K, S) {
    K.lathe('wood', [[0.04, 0], [0.34, 0.01], [0.34, 0.07], [0.05, 0.08], [0.04, 0.5], [0.05, 0.52], [0.21, 0.53], [0.21, 0.57], [0, 0.57]], C.wood, 0, 0, 3.0); F.pot(K, 0, 0.57, 3.0, 0.95, mul(C.mud, 0.75)); K.solid(0, 3.0, 0.55, 0.55, 0.7); F.stool(K, 0, 3.72); K.look(0, 2.45, 'אובניים', 'אובניים של קדר. הרגל מסובבת את הגלגל הכבד למטה, והכלי עולה בין הידיים. ירמיהו ירד לבית יוצר כזה: "והנהו עושה מלאכה על האובנים" (יח, ג).', 'wheel');
    for (const [y, n] of [[0.5, 6], [1.0, 6], [1.5, 6]]) { F.shelf(K, -K.W / 2 + 0.16, y, 3, 2.6, Math.PI / 2); for (let i = 0; i < n; i++) (i + n) % 3 ? F.pot(K, -K.W / 2 + 0.17, y + 0.045, 1.9 + i * 0.43, 0.85, y > 1.2 ? mul(C.mud, 0.9) : C.clay) : F.jug(K, -K.W / 2 + 0.17, y + 0.045, 1.9 + i * 0.43, 1, C.pale); }
    for (let i = 0; i < 6; i++) F.jar(K, K.W / 2 - 0.35 - (i % 2) * 0.4, K.D - 0.35 - (i >> 1) * 0.42, 0.95 + 0.1 * hash(i), i % 3 ? C.clay : C.pale); { const g = new THREE.SphereGeometry(0.42, 14, 8); g.scale(1, 0.55, 0.9); K.add('earth', g, mul(C.mud, 0.7), K.W / 2 - 0.5, 0.05, 1.8); K.solid(K.W / 2 - 0.5, 1.8, 0.7, 0.7, 0.25); } F.bowl(K, 0.45, 0, 3.4, 1.2); F.niche(K, S, 0.9, 1.35, K.D - 0.12, 0);
    return [{ who: 'man', x: 0, z: 3.66, face: [0, 0], sit: 0.42, act: 'turn', name: 'אלעזר הקדר', line: 6 }, { who: 'man', x: K.W / 2 - 1.2, z: 2.2, face: [K.W / 2, 1.8], kneel: 1, act: 'knead', name: 'שוליית הקדר', young: 1, line: 7 }];
  },
  stonecutter(K, S) {
    F.table(K, 0, 3.0, 1.2, 0.75, 0.5); K.lathe('stone', STONEJAR, C.chalk, 0.1, 0.5, 3.0, 0.9); F.cup(K, -0.35, 0.5, 2.9); F.cup(K, -0.42, 0.5, 3.12); F.stool(K, 0.1, 3.75); for (let i = 0; i < 5; i++) F.stoneJar(K, -K.W / 2 + 0.35 + (i % 2) * 0.1, 1.1 + i * 0.58, 0.8 + 0.3 * hash(i, 3)); F.shelf(K, 0, 1.4, K.D - 0.15, 2.4); for (let i = 0; i < 8; i++) i % 3 ? F.cup(K, -1.05 + i * 0.3, 1.445, K.D - 0.16) : K.lathe('smooth', BOWL, C.chalk, -1.05 + i * 0.3, 1.445, K.D - 0.16, 1.1);
    for (let i = 0; i < 26; i++) K.add('stone', new THREE.DodecahedronGeometry(0.02 + 0.05 * hash(i, 8), 0), C.chalk, -0.9 + 1.9 * hash(i, 1), 0.02, 2.4 + 1.3 * hash(i, 2)); for (let i = 0; i < 3; i++) K.slab('stone', 0.5, 0.42, 0.42, mul(C.chalk, 0.9), K.W / 2 - 0.4, (i === 2 ? 0.42 : 0), 1.7 + (i % 2) * 0.5 + (i === 2 ? 0.25 : 0), [0, 0.1 * i, 0]); K.solid(K.W / 2 - 0.4, 1.95, 0.55, 1.05, 0.84); F.niche(K, S, K.W / 2 - 0.12, 1.4, 3.6, Math.PI / 2);
    K.look(-0.9, 2.2, 'כלי אבן', 'כלי גיר רך. כלי חרס שנטמא יש לשבור, אבל כלי אבן אינם מקבלים טומאה. לכן השתמשו בהם בני כוהנים ומי שהקפידו על טהרה, ובירושלים נמצאו מהם אלפים. גם ביוחנן ב נזכרים שישה כדי אבן בבית יהודי.', 'stone');
    return [{ who: 'man', x: 0.1, z: 3.7, face: [0.1, 0], sit: 0.42, act: 'carve', name: 'יוסף סתת הכלים', line: 8 }, { who: 'elder', x: K.W / 2 - 1.2, z: K.D - 0.9, face: [0, 2], name: 'הסב זכריה', line: 9 }];
  },
  school(K, S) {
    F.bench(K, -K.W / 2 + 0.25, K.D / 2 + 0.4, 0.45, K.D - 1.8, 0.4); F.bench(K, K.W / 2 - 0.25, K.D / 2 + 0.7, 0.45, K.D - 2.2, 0.4); F.mat(K, 0, 3.1, 2, 2.6, C.linen); F.table(K, 0.2, K.D - 1.0, 0.95, 0.45, 0.66); F.scrolls(K, 0.05, 0.66, K.D - 1.0, 3); F.stool(K, 0.2, K.D - 0.42, 0.44); K.slab('wood', 0.9, 1.3, 0.3, C.wood, -1.1, 0.35, K.D - 0.2); K.box('wood', 0.76, 0.5, 0.32, mul(C.dark, 0.5), -1.1, 0.42, K.D - 0.2); K.box('wood', 0.76, 0.5, 0.32, mul(C.dark, 0.5), -1.1, 1.03, K.D - 0.2); F.scrolls(K, -1.1, 0.44, K.D - 0.28, 6); F.scrolls(K, -1.1, 1.05, K.D - 0.28, 5); K.solid(-1.1, K.D - 0.2, 0.9, 0.34, 1.7); F.niche(K, S, 1.5, 1.45, K.D - 0.12, 0); F.jar(K, K.W / 2 - 0.3, 0.6, 0.9);
    K.look(-1.1, K.D - 0.8, 'ארון המגילות', 'מגילות עור ופפירוס, כרוכות בפשתן. כמגילות שנמצאו בקומראן, רובן בעברית ומקצתן בארמית. לפי יוסף בן מתתיהו, היהודים מלמדים את ילדיהם לקרוא ולהכיר את החוקים (נגד אפיון ב, 204).', 'scrolls');
    return [{ who: 'elder', x: 0.2, z: K.D - 0.45, face: [0, 0], sit: 0.44, act: 'study', name: 'שמעון הסופר', line: 10 }, { who: 'kid', x: -0.55, z: 3.5, face: [0, 9], sit: 0, act: 'rest', name: 'נתן', line: 11 }, { who: 'kid', x: 0.55, z: 3.2, face: [0, 9], sit: 0, act: 'study', name: 'אלישע', line: 12 }, { who: 'kid', x: 0, z: 2.6, face: [0, 9], sit: 0, act: 'rest', name: 'יונתן', line: 11 }];
  },
  store(K, S) {
    for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) F.jar(K, -K.W / 2 + 0.35 + j * 0.42, 1.0 + i * 0.62, 1.05 + 0.12 * hash(i, j), hash(i, j + 3) < 0.4 ? C.pale : C.clay); F.table(K, 0.9, 2.6, 1.5, 0.65, 0.8); const goods = [[0.34, 0.12, 0.05], [0.13, 0.15, 0.04], [0.42, 0.07, 0.05], C.cream]; goods.forEach((c, i) => F.basket(K, 0.35 + i * 0.37, 0.8, 2.6, c, 0.78)); // figs, olives, pomegranates, grain
    F.shelf(K, 0.6, 1.5, K.D - 0.15, 2.6); for (let i = 0; i < 9; i++) (i % 3 ? F.jug : F.pot)(K, -0.5 + i * 0.28, 1.545, K.D - 0.16, 0.75, i % 2 ? C.pale : C.clay); F.shelf(K, 0.6, 0.95, K.D - 0.15, 2.6); for (let i = 0; i < 8; i++) F.jug(K, -0.45 + i * 0.3, 0.995, K.D - 0.16, 0.9, i % 2 ? C.clay : C.pale); for (const q of [-0.4, 0.4, 1.1]) F.strings(K, q + 0.4, K.D - 0.6, K.Hh - 0.15); F.niche(K, S, K.W / 2 - 0.12, 1.45, 3.4, Math.PI / 2); F.basket(K, K.W / 2 - 0.45, 0, 1.6, C.cream, 1.4);
    { K.rod('wood', 0.012, 0.012, 0.5, C.dark, 1.35, 1.16, 2.7, [0, 0, Math.PI / 2], 6); for (const q of [-0.22, 0.22]) { K.tube('linen', [[1.35 + q, 1.16, 2.7], [1.35 + q, 1.02, 2.7], [1.35 + q, 0.9, 2.7]], 0.004, C.straw, 3); K.lathe('bronze', [[0, 0], [0.06, 0.006], [0.08, 0.022], [0.072, 0.022]], C.bronze, 1.35 + q, 0.87, 2.7); } K.tube('linen', [[1.35, 1.16, 2.7], [1.35, 1.8, 2.7], [1.35, K.Hh, 2.7]], 0.005, C.straw, 4); }
    K.look(0.9, 2.1, 'המאזניים', 'מאזניים עם כפות ברונזה ומשקולות אבן. בירושלים נמצאו מאות משקולות כאלה, ואחת מהן, בבית השרוף, נושאת את השם "בר קתרס", משפחה של כוהנים גדולים.', 'scales');
    return [{ who: 'man', x: 0.9, z: 3.35, face: [0.9, 0], name: 'חנוך החנווני', line: 13, trade: true }, { who: 'woman', x: K.W / 2 - 0.9, z: 1.75, face: [0.9, 2.6], name: 'קונה', line: 14 }];
  },
  // One workshop in the whole city. Avigad found the refuse of a glass factory in the Upper City (lumps of raw glass, slag, tubes,
  // moulded bowls, blown bottles, twisted sticks, whorls), of the middle of the first century BCE; the factory itself was never found.
  // The furnace, its two openings, the slab, the seated blower and his mate follow the clay lamps with a glass furnace on them
  // (Asseria, the Ferrara area, Spodnje Skofije). Glassmakers had their own kiln, and glass was sold by weight (Kelim 8:9, 29:6). Its size is a guess.
  glass(K, S) {
    const X = -0.35, Z = K.D - 0.95, raw = [0.2, 0.42, 0.34], tints = [raw, [0.16, 0.36, 0.42], [0.36, 0.44, 0.24], [0.1, 0.17, 0.4], [0.4, 0.24, 0.08]], tint = (i) => tints[Math.floor(hash(i, 11) * 5)];
    const chunk = (r, i) => { const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k) / r, y = p.getY(k) / r, z = p.getZ(k) / r, q = 0.6 + 0.75 * hash(Math.round(x * 5) + i * 3, Math.round(y * 5) * 7 + Math.round(z * 5)); p.setXYZ(k, x * r * q * 1.2, y * r * q * 0.8, z * r * q); } g.computeVertexNormals(); return g; }; // broken from a slab: sharp and uneven
    const BOTTLE = [[0.012, 0], [0.034, 0.012], [0.042, 0.04], [0.03, 0.075], [0.012, 0.095], [0.011, 0.135], [0.02, 0.145]], MOULDED = [[0, 0], [0.035, 0.006], [0.06, 0.03], [0.072, 0.065], [0.067, 0.065], [0.052, 0.03], [0, 0.012]];
    const mud = (x, y, z) => mul(C.mud, (y > 1.1 ? 0.55 : 0.95) * (0.85 + 0.3 * hash(Math.round(x * 9), Math.round(y * 9 + z * 5)))), wall = (r, h, y, gap) => { const g = new THREE.CylinderGeometry(r[1], r[0], h, 40, 4, true, Math.PI + gap, Math.PI * 2 - gap * 2); K.add('clay', g, C.mud, X, y + h / 2, Z, null, { paint: mud }); };
    // the furnace: a stoke hole below, the round working port above it, a dome over the pot of melted glass
    wall([0.56, 0.55], 0.4, 0, 0.36); wall([0.55, 0.54], 0.3, 0.4, 0); wall([0.54, 0.5], 0.3, 0.7, 0.3); wall([0.5, 0.45], 0.14, 1.0, 0);
    K.lathe('clay', [[0.45, 0], [0.4, 0.13], [0.26, 0.25], [0.1, 0.3], [0.09, 0.29]], mul(C.mud, 0.62), X, 1.14, Z);
    for (const [w, y, h] of [[0.21, 0, 0.4], [0.165, 0.7, 0.3]]) { const g = new THREE.TorusGeometry(w, 0.035, 8, 20, Math.PI); g.scale(1, h / w * 0.92, 1); K.add('clay', g, mul(C.mud, 0.75), X, y, Z - 0.53);
      const f = new THREE.Shape([[-w - 0.03, 0], [-w - 0.03, h + 0.01], [w + 0.03, h + 0.01], [w + 0.03, 0]].map((q) => new THREE.Vector2(...q))), arch = new THREE.Path(); arch.absellipse(0, 0, w, h * 0.92, 0, Math.PI); f.holes.push(arch); const e = new THREE.ExtrudeGeometry(f, { depth: 0.04, bevelEnabled: false, curveSegments: 20 }), q = e.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, q.getZ(i) - Math.sqrt(0.3 - q.getX(i) ** 2)); e.computeVertexNormals(); K.add('clay', e, C.mud, X, y, Z, null, { paint: mud }); } // the openings are round above, with a lip of clay
    const glow = (r, y, k) => { const g = new THREE.CircleGeometry(r, 24); g.rotateX(-Math.PI / 2); K.add('glow', g, null, X, y, Z, null, { flat: true, paint: (a, b, c) => { const q = k * (0.45 + 1.1 * hash(Math.round(a * 34), Math.round(c * 34))); return [1.7 * q, 0.42 * q, 0.06 * q]; } }); }; glow(0.5, 0.05, 0.8); glow(0.49, 0.72, 1.5);
    { const g = new THREE.CylinderGeometry(0.4, 0.49, 1.08, 24, 6, true); K.add('glow', g, null, X, 0.56, Z, null, { flat: true, paint: (a, b) => mul(b > 0.68 ? [1.5, 0.42, 0.07] : [0.5, 0.09, 0.015], 0.8 + 0.3 * hash(Math.round(a * 20), Math.round(b * 20))) }); }
    S.fires.push([X, 0.9, Z - 0.75]); K.solid(X, Z, 1.14, 1.14, 1.4);
    // the slab on its leg, for rolling the hot glass; the low stool of the blower
    K.slab('stone', 0.62, 0.07, 0.42, mul(C.chalk, 0.8), 1.02, 0.47, 3.12); K.slab('stone', 0.2, 0.47, 0.2, mul(C.chalk, 0.7), 1.02, 0, 3.12); K.solid(1.02, 3.12, 0.62, 0.42, 0.54); F.stool(K, 1.02, 4.2, 0.3); F.bowl(K, 1.22, 0.54, 3.2, 0.8);
    // finished work on the shelves: small blown bottles, and bowls pressed in a mould
    for (const [y, n] of [[1.05, 9], [1.5, 9]]) { F.shelf(K, -K.W / 2 + 0.16, y, 2.5, 2.1, Math.PI / 2); for (let i = 0; i < n; i++) K.lathe('glass', y > 1.2 ? BOTTLE : MOULDED, tint(i + y * 7), -K.W / 2 + 0.17 + 0.03 * hash(i, 4), y + 0.046, 1.6 + i * 0.225, 1.1 + 0.4 * hash(i, y)); }
    // the scales of those who weigh glass, twisted sticks for eye paint and whorls on the bench
    F.table(K, -K.W / 2 + 0.42, 2.5, 0.6, 1.3, 0.62); for (let i = 0; i < 8; i++) K.rod('glass', 0.004, 0.003, 0.15, tint(i), -K.W / 2 + 0.34 + i * 0.022, 0.626, 2.1 + 0.02 * hash(i), [Math.PI / 2, 0, 0.1 * hash(i, 2)], 6); for (let i = 0; i < 6; i++) K.lathe('glass', [[0.004, 0], [0.015, 0.002], [0.011, 0.012], [0.004, 0.014]], tint(i + 3), -K.W / 2 + 0.36 + (i % 3) * 0.05, 0.62, 2.35 + (i >> 1) * 0.05);
    { const x = -K.W / 2 + 0.44, z = 2.8; K.lathe('bronze', [[0.05, 0], [0.012, 0.02], [0.01, 0.3], [0, 0.31]], C.bronze, x, 0.62, z); K.rod('bronze', 0.006, 0.006, 0.34, C.bronze, x, 0.92, z, [Math.PI / 2, 0, 0], 6); for (const q of [-0.16, 0.16]) { K.tube('linen', [[x, 0.92, z + q], [x, 0.84, z + q], [x, 0.76, z + q]], 0.003, C.straw, 3); K.lathe('bronze', [[0, 0], [0.05, 0.005], [0.065, 0.02], [0.058, 0.02]], C.bronze, x, 0.742, z + q); } K.add('glass', chunk(0.035, 3), raw, x, 0.775, z - 0.16); }
    // lumps of raw glass from the coast, a basket of broken vessels to melt again, the waste heap with its tubes and slag
    for (let i = 0; i < 40; i++) { const r = 0.03 + 0.08 * hash(i, 1) ** 2, a = i * 2.4, q = 0.055 * Math.sqrt(i); K.add('glass', chunk(r, i), mul(raw, 0.35 + 0.55 * hash(i, 2)), K.W / 2 - 0.5 + Math.cos(a) * q, r * 0.6 + (0.3 - q) * 0.5, 1.75 + Math.sin(a) * q * 1.3, [i, i * 2, 0]); } K.solid(K.W / 2 - 0.5, 1.75, 0.7, 0.8, 0.25);
    F.basket(K, K.W / 2 - 0.42, 0, 2.6, null, 1.3); for (let i = 0; i < 26; i++) { const a = i * 2.4, q = 0.036 * Math.sqrt(i), g = new THREE.SphereGeometry(0.05, 6, 4, 0, 1.4, 0.8, 0.9); K.add('glass', g, tint(i), K.W / 2 - 0.42 + Math.cos(a) * q, 0.2 + 0.05 * hash(i, 3), 2.6 + Math.sin(a) * q, [i, i * 1.7, i * 0.6]); } K.solid(K.W / 2 - 0.42, 2.6, 0.5, 0.5, 0.3);
    for (let i = 0; i < 34; i++) { const x = K.W / 2 - 0.45 + 0.5 * (hash(i, 6) - 0.5), z = K.D - 0.5 + 0.6 * (hash(i, 7) - 0.5); i % 3 ? K.rod('glass', 0.006, 0.006, 0.07 + 0.09 * hash(i), tint(i), x, 0.03 + 0.05 * hash(i, 8), z, [1.4, i, 0.2], 6) : K.add('clay', new THREE.DodecahedronGeometry(0.03 + 0.04 * hash(i, 9), 0), mul(C.soot, 1.6), x, 0.03, z, [i, i, 0]); }
    for (let i = 0; i < 18; i++) K.rod('wood', 0.02, 0.026, 0.8, mul(C.wood, 0.6 + 0.4 * hash(i)), -K.W / 2 + 0.55, 0.03 + (i / 6 | 0) * 0.05, K.D - 0.3 - (i % 6) * 0.06, [0, 0.12 * hash(i, 2), Math.PI / 2], 6); K.solid(-K.W / 2 + 0.5, K.D - 0.45, 0.85, 0.5, 0.2);
    F.jar(K, K.W / 2 - 0.3, 3.4, 0.95); F.niche(K, S, K.W / 2 - 0.12, 1.4, 3.9, Math.PI / 2);
    { // the pipe at the blower's mouth and the bubble that grows and settles at its end. No pipe on the Sabbath.
      const L = S.live = new THREE.Group(), a = new THREE.Vector3(1.02, 1.01, 3.98), b = new THREE.Vector3(1.02, 0.7, 3.18), d = b.clone().sub(a), pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, d.length(), 8), new THREE.MeshStandardMaterial({ color: 0x4a3a30, roughness: 0.7 })), hot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 18, 12), new THREE.MeshStandardMaterial({ color: 0xd8b070, emissive: 0xff5a14, emissiveIntensity: 1.1, roughness: 0.12, transparent: true, opacity: 0.86 }));
      pipe.position.copy(a).add(b).multiplyScalar(0.5); pipe.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); pipe.castShadow = true; L.add(pipe, hot); S.group.add(L);
      S.tick = (t) => { const k = 0.5 - 0.5 * Math.cos(t * 0.5), r = 0.7 + 0.75 * k; hot.scale.set(r, r, r * 1.2); hot.position.copy(b).addScaledVector(d, 0.045 * r / d.length()); hot.material.emissiveIntensity = 1.5 - 0.9 * k; pipe.rotateY(0.02); }; }
    K.look(X - 0.15, Z - 1.05, 'כבשן הזגגים', 'כבשן קטן מטיט: פתח הסקה למטה, ומעליו פתח עגול שממנו שולים זכוכית מותכת. כך הוא מצויר על נרות חרס רומיים, עם זגג שיושב לצדו ונושף, ועם עוזרו. המשנה מזכירה "כבשן של זגגין" (כלים ח, ט). בירושלים לא נמצא כבשן כזה, ומידותיו כאן משוערות.', 'glassfurnace');
    K.look(K.W / 2 - 1.05, 2.2, 'גושי זכוכית ושברים', 'גושי זכוכית גולמית ושברים להתכה חוזרת. בעיר העליונה נמצאה פסולת של בית מלאכה כזה: גושים, סיגים, צינורות, קערות שעוצבו בתבנית ובקבוקונים מנופחים. היא מאמצע המאה הראשונה לפני הספירה, מן העדויות הקדומות ביותר לניפוח. בית המלאכה עצמו לא נמצא, ומקומו במשחק משוער.', 'glasswaste');
    K.look(-K.W / 2 + 1.0, 2.5, 'כלי זכוכית', 'בקבוקוני בושם מנופחים, קערות מתבנית, מקלות מפותלים לכחול העיניים ופלכות. לפי המשנה כלי זכוכית שיש להם בית קיבול מקבלים טומאה, וכשנשברו טהרו (כלים ל, א). היא מזכירה גם מאזניים של "שוקלי זכוכית" (כט, ו).', 'glasswares');
    return [{ who: 'man', x: 1.02, z: 4.2, face: [1.02, 0], sit: 0.3, act: 'blow', name: 'מנחם הזגג', line: 19 }, { who: 'man', x: X - 1.0, z: Z - 0.85, face: [X, Z - 0.5], kneel: 1, act: 'stoke', name: 'שוליית הזגג', young: 1, line: 20 }];
  },
  priest(K, S) {
    const g = new THREE.PlaneGeometry(K.W - 1.5, K.D - 1.9); g.rotateX(-Math.PI / 2); S.mosaic = new THREE.MeshStandardMaterial({ map: mosaic(K.W - 1.5, K.D - 1.9), roughness: 0.55 }); const m = new THREE.Mesh(g, S.mosaic); m.position.set(0, 0.016, K.D / 2 + 0.1); m.receiveShadow = true; S.group.add(m);
    F.stoneTable(K, -1.3, K.D - 0.6); F.cup(K, -1.5, 0.79, K.D - 0.6); F.cup(K, -1.36, 0.79, K.D - 0.5); F.jug(K, -1.05, 0.79, K.D - 0.6, 1, [0.55, 0.1, 0.05]); F.stoneJar(K, K.W / 2 - 0.4, K.D - 0.45, 1.1); F.stoneJar(K, K.W / 2 - 0.95, K.D - 0.42, 0.95); F.bed(K, -K.W / 2 + 0.62, 2.5, C.red); F.bed(K, K.W / 2 - 0.62, 2.9, C.blue); F.table(K, 0, 3.0, 0.75, 0.75, 0.4); for (const [x, z] of [[-0.18, 2.86], [0.18, 3.12], [0.16, 2.84]]) K.lathe('smooth', BOWL, [0.5, 0.09, 0.05], x, 0.4, z, 0.95); F.jug(K, -0.18, 0.4, 3.14, 0.85, [0.5, 0.09, 0.05]);
    K.lathe('bronze', [[0.16, 0], [0.13, 0.03], [0.025, 0.06], [0.02, 0.9], [0.022, 1.15], [0.08, 1.18], [0.08, 1.2], [0, 1.2]], C.bronze, 0.75, 0, K.D - 0.6); F.lamp(K, S, 0.75, 1.2, K.D - 0.6); F.lamp(K, S, K.W / 2 - 0.62 * 0 - 0.4, 0.72, K.D - 0.5);
    K.look(0, 2.0, 'רצפת הפסיפס', 'פסיפס עם שושנה בת שישה עלים, מסגרת ומשולשים. ברובע ההרודיאני נמצאו רצפות כאלה בבתי עשירים. אין בהן דמויות של אדם או חיה, כי בעלי הבית נמנעו מפסל ותמונה.', 'mosaic'); K.look(K.W / 2 - 0.7, K.D - 1.05, 'כדי אבן למים', 'כדים גדולים שנחרטו במחרטה מגוש גיר אחד. הם שומרים על המים בטהרה. בבתים של כוהנים ברובע ההרודיאני נמצאו כדים כאלה ליד מקוואות.', 'stonejars');
    return [{ who: 'priest', x: 0.1, z: K.D - 1.25, face: [0, 0], name: 'יועזר הכוהן', line: 15 }, { who: 'woman', x: -K.W / 2 + 0.72, z: 2.3, face: [2, 2.6], sit: 0.46, act: 'spin', name: 'מרתא אשתו', line: 16 }];
  },
  farm(K, S) {
    // the family lives on the raised half; the sheep winter behind the manger in the lower one
    F.oven(K, S, K.W / 2 - 0.65, K.D - 0.7); for (let i = 0; i < 4; i++) F.jar(K, -K.W / 2 + 0.33, K.D - 0.4 - i * 0.44, 1.1 + 0.1 * hash(i), i % 2 ? C.pale : C.clay); F.mat(K, 0, 3.3, 1.6, 1.9, C.linen, 0.2); F.table(K, 0, 3.35, 0.8, 0.55, 0.26); F.bowl(K, -0.2, 0.26, 3.3, 1.2, C.clay); F.loaf(K, 0.12, 0.26, 3.4); F.loaf(K, 0.2, 0.26, 3.22, 0.9); F.quern(K, 1.4, 2.1); F.basket(K, -K.W / 2 + 0.45, 0, 1.7, [0.13, 0.15, 0.04], 1.2); F.basket(K, -K.W / 2 + 0.5, 0, 1.15, [0.34, 0.12, 0.05]);
    { const x = K.W / 2 - 0.35; K.slab('stone', 0.5, 0.42, 1.1, mul(C.chalk, 0.75), x, 0, 1.25 + 0.2); K.box('wood', 0.34, 0.03, 0.9, C.straw, x, 0.4, 1.45); for (let i = 0; i < 40; i++) K.rod('linen', 0.004, 0.004, 0.3, C.straw, x - 0.12 + 0.24 * hash(i), 0.45, 1.05 + 0.8 * hash(i, 2), [1.4, 6 * hash(i, 3), 0.3], 4); K.solid(x, 1.45, 0.5, 1.1, 0.45); }
    F.strings(K, -0.9, K.D - 0.35, K.Hh - 0.15); F.strings(K, -0.5, K.D - 0.35, K.Hh - 0.15); F.niche(K, S, 0.3, 1.35, K.D - 0.12, 0); for (const [i, l] of [[0, 1.5], [1, 1.35]]) { K.rod('wood', 0.018, 0.022, l, C.wood, -K.W / 2 + 0.12, l / 2, 2.4 + i * 0.2, [0, 0, 0.09], 7); } { const g = new THREE.TorusGeometry(0.2, 0.012, 5, 14, 2.4); K.add('bronze', g, [0.25, 0.23, 0.2], -K.W / 2 + 0.1, 1.55, 2.45, [0, Math.PI / 2, 0]); }
    K.look(K.W / 2 - 0.95, 1.4, 'האבוס', 'אבוס אבן בתוך הבית. בחורף הצאן נכנס פנימה ומחמם את המשפחה. בתים כאלה, של חדר אחד וחצר, נחפרו בכפרים כמו קרית ספר ועתרי.', 'manger');
    return [{ who: 'woman', x: 1.4, z: 2.72, face: [1.4, 0], kneel: 1, act: 'grind', name: 'בעלת הבית', line: 17 }, { who: 'man', x: -0.85, z: 3.4, face: [1, 3.3], sit: 0, act: 'eat', name: 'בעל הבית', line: 18 }, { who: 'kid', x: 0, z: 2.6, face: [0, 9], sit: 0, act: 'eat', name: 'הבן הקטן', line: 2 }];
  },
};
const TITLE = { weaver: 'בית האורגת', baker: 'בית הלחם', potter: 'בית היוצר', stonecutter: 'סדנת כלי האבן', glass: 'בית הזגג', school: 'בית הספר', store: 'חנות השמן והפירות', priest: 'בית כוהנים בעיר העליונה', farm: 'בית איכרים' };
const LOOK = { weaver: { wall: WALL.dado, floor: C.floor }, baker: { wall: WALL.mud, floor: mul(C.floor, 0.9) }, potter: { wall: WALL.mud, floor: mul(C.floor, 0.85) }, stonecutter: { wall: WALL.lime, floor: mul(C.lime, 0.75) }, glass: { wall: WALL.mud, floor: mul(C.floor, 0.7) }, school: { wall: WALL.lime, floor: C.floor }, store: { wall: WALL.dado, floor: C.floor }, priest: { wall: WALL.fresco, fresco: true, floor: mul(C.chalk, 0.75), paved: true }, farm: { wall: WALL.mud, floor: mul(C.floor, 0.9) } };

// ---------- what they say ----------
// q = the player's question, a = the answer; the first line depends on the hour and on the Sabbath
const TALK = [
  { hi: 'שלום, אורח. סלח לי שאיני קמה, החוט ייקרע. שב.', q: [['מה את אורגת?', 'מעיל לבעלי, לחג. האדום מן הפואה, והכחול מן האיסטיס. תכלת אמיתית יקרה מדי בשבילנו.'], ['איך החיים ברחוב הזה?', 'המים קרובים והשכנים טובים. רק מאז שפלורוס לקח את הכסף מן האוצר, הגברים יושבים עד מאוחר ומדברים בלחש.']], help: ['לעזור לה לסובב את הקורה', 'הנה, עכשיו האריג מתוח. ידיים טובות יש לך.', 'craft'] },
  { hi: 'שלום עליך. שב לידי, הרגליים שלי כבר לא עולות את המדרגות.', q: [['מה אתה זוכר מימים קודמים?', 'הייתי ילד כשעוד בנו בהר הבית. אבא שלי היה סבל אבנים. שמונים שנה בנו, ולפני שנתיים אמרו לפועלים שהמלאכה נגמרה.'], ['מה דעתך על המרד?', 'ראיתי שליטים באים והולכים. רומא לא הולכת. אבל גם אני, כשהנציב שדד את המקדש, בכיתי.']] },
  { hi: 'אתה לוחם? תראה לי את הקלע!', q: [['במה אתה משחק?', 'באגוזים. בונים מגדל מארבעה, וזורקים את החמישי. אתמול ניצחתי את כולם.'], ['אתה לומד לקרוא?', 'אני כבר יודע את כל האותיות. אבא אומר שבשנה הבאה אתחיל לקרוא בספר ויקרא.']] },
  { hi: 'שלום. הזהר מהאבן, היא כבדה. הלחם יהיה מוכן בעוד שעה.', q: [['כמה זמן טוחנים?', 'שלוש שעות ביום, כדי שיהיה לחם לשש נפשות. מתחילים לפני הזריחה. כשהרחוב שקט שומעים את כל הריחיים יחד.'], ['למה האבן שחורה?', 'זו בזלת מן הצפון. היא לא מתפוררת אל תוך הקמח. שילמנו עליה שלושה ימי עבודה.']], help: ['לטחון במקומה מעט', 'תודה. הכתפיים שלי זוכרות כל סלע וסלע.', 'craft'] },
  { hi: 'ברוך הבא. קח כיכר, היא עוד חמה.', q: [['מאיפה החיטה?', 'מן השפלה ומן השומרון. מאז שהדרכים לא בטוחות, המחיר עולה כל שבוע.'], ['מה עושים כאן בפסח?', 'שוברים את החמץ, מלבנים את התנור ואופים מצות. העיר מתמלאת עולי רגל, ואז אני ישן שעתיים בלילה.']], help: ['ללוש את הבצק', 'לא רע. הבצק צריך לחזור אליך כשאתה לוחץ.', 'craft'] },
  { hi: 'אל תתקרב לתנור! אמא אמרה.', q: [['איך קוראים לך?', 'רחל. כמו רחל אמנו. ולאחותי הקטנה לאה, כי אבא אוהב סדר.'], ['מה את עושה כשהלחם מוכן?', 'אני לוקחת כיכר אחת לאלמנה בקצה הסמטה. אמא אומרת שהיא הראשונה.']] },
  { hi: 'שלום. דבר, אני שומע. רק הידיים לא יכולות לעצור.', q: [['מה אתה עושה?', 'סיר בישול. החרס דק, כדי שהאש תיכנס מהר, ולכן הוא גם נשבר מהר. מזה אני חי.'], ['מאיפה החומר?', 'טיט אדום מן ההרים שממערב. ממוצא באים איתו על חמורים. דורכים אותו יום שלם לפני שנוגעים באובניים.']], help: ['לסובב את האובניים', 'לאט יותר... כך. עכשיו הדופן ישרה.', 'craft'] },
  { hi: 'שלום. אני רק דורך את הטיט.', q: [['כמה שנים אתה לומד?', 'שלוש. עד עכשיו נתנו לי לעשות רק נרות. נר אחד בפרוטה.'], ['תצטרף למורדים?', 'חבר שלי כבר הלך לאנשים של אלעזר בן חנניה. אני? אבא יהרוג אותי לפני הרומאים.']] },
  { hi: 'שלום. הזהר, האבק נכנס לעיניים.', q: [['למה דווקא אבן?', 'כלי חרס שנטמא, שוברים. כלי אבן אינו מקבל טומאה לעולם. כוהן שקונה ממני ספל אחד קונה אותו לכל החיים.'], ['איך עושים כד גדול כזה?', 'במחרטה. שני אנשים מושכים בחבל, והגוש מסתובב. חודש עבודה לכד אחד. את הספלים אני חוצב ביד.']], help: ['להחזיק את הגוש בזמן החציבה', 'יפה. יד יציבה. רוב האנשים עוצמים עיניים.', 'craft'] },
  { hi: 'שלום, בני. אתה עומד במקום שבו אבי חצב.', q: [['מאיפה האבן?', 'מן המערות שמצפון־מזרח לעיר. חוצבים בפנים, לאור נרות, כי האבן הרכה קרובה ללב ההר.'], ['מי קונה היום?', 'כולם. פעם רק כוהנים. היום גם רוכל פשוט רוצה לאכול בטהרה.']] },
  { hi: 'שלום עליך. הילדים שמחים בכל אורח, כי אז השיעור נעצר.', q: [['מה הם לומדים?', 'אותיות, ואחר כך תורה. מתחילים בספר ויקרא. ומי שזוכר, מתרגם לארמית בשביל האימהות.'], ['על מה אתה כותב?', 'על עור של צאן, בדיו של פיח ושרף. טעות בשם הקודש, וגונזים את היריעה כולה.'], ['מה דעתך על המרד?', 'שמאי והלל לא הסכימו על הרבה, אבל שניהם לימדו. מי ילמד אם העיר תישרף?']], help: ['להקשיב לילד קורא', 'קרא יפה. הוא התבייש פחות כשהקשבת.', 'speech'] },
  { hi: 'ויקרא אל משה... שכחתי את ההמשך.', q: [['אפשר לעזור?', 'וידבר! וידבר ה׳ אליו. תודה.'], ['קשה ללמוד?', 'קל, רק שהסופר שומע הכול.']] },
  { hi: 'אני קורא בלי לזוז עם האצבע. תראה.', q: [['מה כתוב שם?', 'אדם כי יקריב מכם קרבן. ראיתי את זה במקדש, בפסח, מרחוק.'], ['מה תהיה כשתגדל?', 'סופר. או לוחם. אבא אומר שאי אפשר גם וגם.']] },
  { hi: 'שלום! שמן מפריאה, תאנים מיריחו, יין מן ההר. במה אשרת אותך?', q: [['מה מצב המחירים?', 'השמן עלה ברבע. הסוחרים מקיסריה הפסיקו לבוא אחרי מה שקרה שם. מי שאוגר עכשיו יתעשר, ומי שאוכל עכשיו יחיה.'], ['המשקולות שלך מדויקות?', 'בדוקות אצל השוטרים של השוק. "אבן שלמה וצדק יהיה לך", כתוב. חוץ מזה, הקנס גדול.']], sell: true },
  { hi: 'שלום. אני לא ממהרת, אבל התור שלי.', q: [['מה את קונה?', 'שמן לנר ומעט תאנים. בלי נר אין שבת, ובלי תאנים אין שקט מהילדים.'], ['מה שומעים בעיר?', 'שבעיר העליונה מחביאים כסף בבורות. ושאצלנו אין מה להחביא.']] },
  { hi: 'שלום לך. היכנס, אבל נגב את האבק מן הרגליים. המשמר שלי עולה בשבת הבאה.', q: [['מה עושה כוהן במשמר?', 'שבוע פעמיים בשנה, ובחגים כולנו. מטילים פיס בבוקר: מי ידשן את המזבח, מי ידליק את המנורה, מי יקטיר קטורת. קטורת, רק פעם בחיים.'], ['אתה מפחד מהמורדים?', 'אני מפחד משני הצדדים. בית קתרס ובית חנן שלחו עבדים לקחת מעשרות בכוח. לא פלא ששונאים אותנו.'], ['מאיפה כל העושר הזה?', 'מנחלות, ומחתנים. ויש בינינו כוהנים שאין להם מה לאכול. זה מה שהסיקריים לא טורחים לבדוק.']], rep: 'priests' },
  { hi: 'ברוך הבא לביתנו. שב על המיטה שממול, המזיגה תכף תבוא.', q: [['את טווה גם כשיש משרתות?', 'אפילו הכניסה לו מאה שפחות, אמרו חכמים, כופה אותה לעשות בצמר. הבטלה מביאה לידי שעמום.'], ['מי צייר את הקירות?', 'אומן שלמד באלכסנדריה. ביקשנו צבע ומסגרות, בלי אדם ובלי חיה.']] },
  { hi: 'שלום, עובר דרך. מים יש בכד, ולחם על המחצלת. אצלנו לא שואלים מי אתה לפני שאכלת.', q: [['איך השנה?', 'הגשם בא בזמן. אבל המס נלקח גם כשהגשם לא בא.'], ['מה את מכינה?', 'קמח שעורים. חיטה אנחנו מוכרים, שעורים אנחנו אוכלים.']], help: ['לטחון במקומה מעט', 'יישר כוחך. הלילה הילדים יאכלו מוקדם.', 'craft'] },
  { hi: 'שלום. שב איתנו, טבול פת בחומץ. כאן כל אורח הוא ברכה.', q: [['של מי השדה?', 'של אבי, ושל אביו. חצי ממנו כבר משועבד למלווה מירושלים. השטר שמור בארכיון בעיר. לפעמים אני חולם שהוא נשרף.'], ['הרומאים עברו כאן?', 'עברו. לקחו את החמור ואת הקש, ואמרו שישלמו. אנחנו יודעים מה זה אומר.']], rep: 'people' },
  { hi: 'שלום. עמוד רגע בצד, הזכוכית לא מחכה לאיש.', q: [['איך זה נעשה?', 'שולים גוש רך על קצה הקנה, מגלגלים על האבן ונושפים. סבי עוד יצק קערות בתבנית. היום בקבוקון אחד לוקח לי כמה נשיפות.'], ['מאיפה הזכוכית?', 'מן החוף. ליד עכו יש חול שנעשה זכוכית. קונים גושים במשקל, ומוסיפים שברים שאנשים מביאים.'], ['כלי זכוכית מקבל טומאה?', 'אם יש לו בית קיבול, כן. נשבר, טהור. ואם עשיתי מן השברים כלי חדש, הכול מתחיל מהתחלה.']], help: ['לסובב את הקנה', 'לאט ובלי לעצור. אם תעצור, הזכוכית תיפול.', 'craft'] },
  { hi: 'שלום. אל תתקרב, האש חזקה.', q: [['מה אתה שורף?', 'עצי זית וענפים יבשים. אם האש נחלשת, הזכוכית מתקשה ומנחם צועק.'], ['מתי תנפח בעצמך?', 'בקיץ הבא, אולי. בינתיים אני אוסף שברים מן הרצפה.']] },
];

// ---------- doors ----------
const GLASS = [-235.2, -426.3]; // the one glass workshop: the city door nearest to this spot in the Upper City
let doors = [], doorN = -1, kitN = -1;
function listDoors() {
  const city = window.__doorways || [], kits = window.__villageKit || {}, kn = Object.keys(kits).length; if (city.length === doorN && kn === kitN) return; doorN = city.length; kitN = kn;
  doors = city.map((d) => ({ x: d[0], y: d[1], z: d[2], nx: d[5], nz: d[6], open: true }));
  for (const id in kits) for (const c of kits[id].comps || []) { const cs = Math.cos(c.r), sn = Math.sin(c.r), v = 4.02, u = c.door || 0; doors.push({ x: c.x + u * cs + v * sn, y: c.y + 0.25, z: c.z - u * sn + v * cs, nx: -sn, nz: -cs, farm: true }); } // the broad room across the back of the yard
  for (const id in kits) for (const q of kits[id].doors || []) doors.push({ ...q, farm: id !== 'jerusalem' }); // houses without a yard
  let best = null; for (const d of doors) if (!d.farm && (!best || Math.hypot(d.x - GLASS[0], d.z - GLASS[1]) < Math.hypot(best.x - GLASS[0], best.z - GLASS[1]))) best = d; if (best) best.kind = 'glass';
}
const kindOf = (d) => { if (d.kind) return d.kind; if (d.farm) return 'farm'; const q = hash(Math.round(d.x * 2), Math.round(d.z * 2)); if (d.z < -330) return q < 0.6 ? 'priest' : q < 0.75 ? 'school' : q < 0.88 ? 'store' : 'stonecutter'; return ['weaver', 'baker', 'potter', 'stonecutter', 'school', 'store', 'weaver', 'baker'][Math.floor(q * 8)]; };

// ---------- building one room ----------
function build(d, door) {
  const kind = kindOf(d), seed = hash(Math.round(d.x * 3), Math.round(d.z * 3)), n = Math.hypot(d.nx, d.nz) || 1, nx = d.nx / n, nz = d.nz / n, rich = kind === 'priest';
  const W = (rich ? 6.4 : 5.2) + 0.7 * seed, D = (rich ? 6.4 : 5.6) + 0.5 * hash(seed, 2), Hh = rich ? 3.3 : 2.85, a = Math.atan2(-nx, -nz), group = new THREE.Group();
  const ca = Math.cos(a), sa = Math.sin(a), back = door.rec - LEAF, ox = d.x - nx * back + door.cx * ca, oz = d.z - nz * back - door.cx * sa; group.position.set(ox, d.y + door.b, oz); group.rotation.y = a; // the leaf of the room hangs exactly where the door of the street is
  const S = { kind, seed, group, lamps: [], fires: [], winSide: kind === 'school' || kind === 'store' || kind === 'priest' ? 1 : [0, 1][Math.floor(hash(seed, 5) * 2)], winU: 0.3, W, D, Hh, d, nx, nz, ca, sa, door, y: d.y + door.b, hw: door.w / 2, hh: door.h, people: [] };
  if (kind === 'weaver') S.winSide = 0, S.winU = -1.4; if (kind === 'potter' || kind === 'stonecutter' || kind === 'glass') S.winSide = 1, S.winU = 0.6; if (kind === 'baker') S.winSide = 1, S.winU = -1.2; if (kind === 'farm') S.winSide = 0, S.winU = 1.2; if (kind === 'school') S.winU = -0.6; if (kind === 'priest') S.winU = 1.5; if (kind === 'store') S.winU = -1.2;
  const K = Kit(W, D, Hh); shell(K, S, LOOK[kind]); leaf(S, K); S.folk = homes[kind](K, S); S.solids = K.solids; S.looks = K.looks; K.done(group);
  for (const [x, y, z] of S.lamps) { const g = new THREE.PlaneGeometry(0.03, 0.07), m = new THREE.Mesh(g, flameMat()); m.position.set(x, y + 0.03, z); m.userData.flame = true; group.add(m); }
  S.toWorld = (x, z) => [ox + x * S.ca + z * S.sa, oz - x * S.sa + z * S.ca]; S.toLocal = (X, Z) => { const u = X - ox, v = Z - oz; return [u * S.ca - v * S.sa, u * S.sa + v * S.ca]; };
  return S;
}
let fm = null; const flameMat = () => fm || (fm = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'uniform float uT; varying vec2 v; void main(){ v = uv; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += vec2(position.x * (1.0 + 0.1 * sin(uT * 13.0)) + sin(uT * 7.0) * 0.004 * uv.y, position.y * (1.0 + 0.12 * sin(uT * 9.0))); gl_Position = projectionMatrix * c; }', fragmentShader: 'varying vec2 v; void main(){ float x = abs(v.x - 0.5) * 2.0, w = sqrt(max(0.0, v.y)) * (1.0 - v.y) * 2.3, a = smoothstep(w, w * 0.3, x) * step(0.01, w); gl_FragColor = vec4(mix(vec3(1.0, 0.36, 0.06), vec3(1.0, 0.82, 0.42), a) * a * 5.0, a); }' }));

// the family, as members of the crowd that stay at home
function settle(S) {
  const day = !(typeof times !== 'undefined' && (hour * 60 < times.rise || hour * 60 > times.set)), rest = typeof sabbathNow === 'function' && sabbathNow(); if (S.live) S.live.visible = !rest;
  for (const f of S.folk) {
    const [x, z] = S.toWorld(f.x, f.z), [fx, fz] = S.toWorld(...f.face), app = f.who === 'woman' ? [1, 4, 7, 13][S.seed * 4 | 0] : f.who === 'elder' ? 21 : f.who === 'kid' ? (f.girl ? 1 : 2) : f.young ? 12 : [3, 6, 9, 15][S.seed * 4 | 0];
    const act = rest && ['weave', 'grind', 'knead', 'turn', 'carve', 'spin', 'write', 'blow', 'stoke'].includes(f.act) ? (f.sit != null ? 'rest' : null) : f.act; // on the Sabbath no work is done
    const n = { x, z, y: S.y, visualY: S.y, id: 900 + crowd.length, kind: f.who === 'priest' ? 'priest' : 'local', home: [x, z], path: null, index: 0, phase: 0, angle: Math.atan2(fx - x, z - fz), look: 0, wave: 0, wait: 1e9, vx: 0, vz: 0, gait: 0, grace: 0, s: f.who === 'kid' ? 0.64 : 0.98, pace: 1, cool: 1e9, stuck: 0, color: f.who === 'priest' ? ivory : f.who === 'woman' ? [0x7a3b3a, 0x3d5a78, 0x8a6a3c, 0x5e6b45][S.seed * 4 | 0] : [0xcbb28a, 0x8a5a3a, 0x6f7a52, 0xa88a5c, 0x7c4a3c, 0x5a6478][(S.seed * 11 + S.people.length * 2 | 0) % 6], talk: 0, chat: 0, buddy: null,
      appearance: app, group: f.who === 'kid' ? 'kid' : f.who === 'priest' ? undefined : 'villager', kid: f.who === 'kid' || undefined, combat: 'room', room: true, name: f.name, line: f.line, trade: f.trade };
    Object.defineProperty(n, 'talk', { get: () => (n === speaking ? 36 : 0), set() {} }); n.face0 = n.angle; if (act || f.sit != null || f.kneel) n.house = { act, sit: f.kneel && !act ? 0 : f.sit, kneel: f.kneel && act ? 1 : 0 }; crowd.push(n); S.people.push(n);
  }
}

// ---------- the night's sleep, and the picture of the street for the view out of the room ----------
const veil = document.createElement('div'); veil.id = 'rVeil'; veil.style.cssText = 'position:fixed;inset:0;background:#060403;opacity:0;pointer-events:none;transition:opacity .32s;z-index:35'; document.body.append(veil);
let busy = false, wantShot = null, shotRT = null;
let frames = 0;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// ---------- going in and out: one walk through a real door, without a cut ----------
// While somebody passes, the room stands behind its own door in the street. What is on the other side of the door is drawn from the
// same camera into a picture of its own (the portal), and that picture fills the opening. When the camera itself goes through, the two change places.
// All measures here are in the room's own frame: u to the side, v inwards, and the leaf of the door closes at v = LEAF.
const LEAF = -0.3, clamp1 = (v, a, b) => Math.max(a, Math.min(b, v)), soft1 = (a, b, v) => { const k = clamp1((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const eng = () => window.__threeEng, target = () => { const q = eng().post, c = eng().renderer.domElement; return q && q.enabled ? q.main : { width: c.width, height: c.height, samples: 0 }; };
const P = { rt: null, cam: null, quad: null, plane: null, clip: null, drawn: 0, mix: 0 }; let W = null; // W: the walk that is going on: { S, way: 'in' | 'out' | 'shut', T, u, v }

// ---- the closed door, measured and photographed from the street, so that the leaf that swings open is that very door
async function measure(d) { return !d.open && (await look(d, 0.35) || await look(d, 0.1)) || { rec: d.open ? 0.1 : 0.22, w: d.open ? 1.24 : 1.12, h: 2, b: 0.05, cx: 0, photo: null }; } // the second look is from close up, for when somebody stands before the door
const reader = () =>(P.read ||= new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform highp sampler2D t; varying vec2 v; void main(){ float d = min(texture2D(t, v).r, 0.99999) * 255.0; gl_FragColor = vec4(floor(d) / 255.0, fract(d), 0.0, 1.0); }' }));
async function look(d, OFF) {
  const R = eng().renderer, n = Math.hypot(d.nx, d.nz) || 1, nx = d.nx / n, nz = d.nz / n, X = 1.1, Y0 = -0.1, Y1 = 2.7, FAR = 1.3, NX = 88, NY = 112, c = new THREE.OrthographicCamera(-X, X, Y1, Y0, 0, FAR); c.position.set(d.x + nx * OFF, d.y, d.z + nz * OFF); c.lookAt(d.x, d.y, d.z); c.updateMatrixWorld();
  const photo = new THREE.WebGLRenderTarget(phone ? 384 : 640, phone ? 488 : 814, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(4, 4) }), deep = new THREE.WebGLRenderTarget(NX, NY, { magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter, depthBuffer: false });
  const people = eng().heroRig.root.parent, seen = people.visible, need = R.shadowMap.needsUpdate, old = R.getRenderTarget(); photo.depthTexture.type = THREE.UnsignedIntType; people.visible = false; R.shadowMap.needsUpdate = false; R.setRenderTarget(photo); R.render(window.__scene, c); people.visible = seen;
  reader().uniforms.t.value = photo.depthTexture; const s = new THREE.Scene(), m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), P.read); m.frustumCulled = false; s.add(m); R.setRenderTarget(deep); R.render(s, c); R.setRenderTarget(old); R.shadowMap.needsUpdate = need; m.geometry.dispose();
  const px = new Uint8Array(NX * NY * 4); try { await R.readRenderTargetPixelsAsync(deep, 0, 0, NX, NY, px); } catch { R.readRenderTargetPixels(deep, 0, 0, NX, NY, px); } deep.dispose();
  const z = (i, j) => { const o = (j * NX + i) * 4; return (px[o] + px[o + 1] / 255) / 255 * FAR; }, col = (x) => Math.floor((x + X) / (2 * X) * NX), row = (y) => Math.floor((y - Y0) / (Y1 - Y0) * NY), mid = (a) => a.sort((p, q) => p - q)[a.length >> 1];
  const face = []; for (let j = row(0.7); j < row(1.5); j++) for (let i = col(-0.2); i < col(0.2); i++) face.push(z(i, j)); face.sort((p, q) => p - q); const D = face[Math.floor(face.length * 0.04)], edge = D - 0.035; // the battens stand out a little from the planks
  if (D < OFF - 0.08 || D > OFF + 0.62) { photo.dispose(); return null; }
  const L = [], Q = [], T = [], B = []; for (let j = row(0.55); j < row(1.6); j++) { let i = col(0); while (i > 0 && z(i, j) > edge) i--; L.push((col(0) - i) / NX * 2 * X); i = col(0); while (i < NX - 1 && z(i, j) > edge) i++; Q.push((i - col(0)) / NX * 2 * X); }
  for (let i = col(-0.2); i < col(0.2); i++) { let j = row(1.2); while (j < NY - 1 && z(i, j) > edge) j++; T.push(Y0 + j / NY * (Y1 - Y0)); j = row(1.2); while (j > 0 && z(i, j) > edge) j--; B.push(Y0 + (j + 1) / NY * (Y1 - Y0)); }
  const l = mid(L), r = mid(Q), top = mid(T), low = mid(B); if (l < 0.3 || r < 0.3 || l > 0.95 || r > 0.95 || top < 1.7) { photo.dispose(); return null; }
  const b = clamp1(low, 0, 0.25), h = Math.min(top, 2.5) - b; return { rec: D - OFF - 0.006, w: l + r, h, b, cx: -(r - l) / 2, photo, uv: [(r - l) / 2 / (2 * X), (b - Y0) / (Y1 - Y0), (l + r) / (2 * X), h / (Y1 - Y0)] };
}
// the leaf: planks and battens that turn on the right-hand post. S.open: 0 closed, 1 against the side
function leaf(S, K) {
  const G = S.leaf = new THREE.Group(), w = S.hw * 2 - 0.02, h = S.hh - 0.02, n = 5, L = Kit(9, 9, 9), e = w / n; G.position.set(S.hw, 0, LEAF); S.group.add(G); S.shut = !S.d.open; S.open = S.shut ? 0 : 1;
  for (let i = 0; i < n; i++) L.slab('wood', 0.05, h, e - 0.006, mul(C.wood, 0.75 + 0.35 * hash(i, S.seed + 7)), 0.03, 0.01, (i + 0.5) * e, null, { flat: true }); for (const y of [0.4, h - 0.45]) L.slab('wood', 0.045, 0.11, w - 0.08, mul(C.wood, 0.6), 0.07, y, w / 2, null, { flat: true }); L.done(G);
  if (S.door.photo) { const [u, v, a, b] = S.door.uv, g = new THREE.PlaneGeometry(w + 0.02, h + 0.02), t = g.attributes.uv; for (let i = 0; i < 4; i++) t.setXY(i, u + 0.5 - a / 2 + a * t.getX(i), v + b * t.getY(i)); g.rotateY(-Math.PI / 2); g.translate(-0.002, h / 2, w / 2); const m = S.skin = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: S.door.photo.texture, toneMapped: false, transparent: true, side: THREE.DoubleSide })); m.renderOrder = 2; G.add(m); }
  K.solid(S.hw + 0.05, w / 2 + LEAF, 0.12, w, 2);
}
function swing(S) { const a = S.open; S.leaf.rotation.y = -(1 - a) * Math.PI / 2; if (S.skin) { S.skin.visible = a < 0.995; S.skin.material.opacity = 1 - soft1(0.45, 1, a); S.skin.material.color.setScalar(1 - 0.45 * soft1(0, 0.6, a)); } }

// ---- the ground and the free space on both sides of the door
const facade = (S) => LEAF - S.door.rec, floorIn = (x, z, y) => { const S = W && W.S; if (!S || Math.abs(y - S.y) > 1.6) return null; const [u, v] = S.toLocal(x, z); return v > facade(S) - 0.04 && v < S.D && Math.abs(u) < (v < 0 ? S.hw + 0.3 : S.W / 2 + 0.2) ? S.y : null; };
const eyeRoom = (S, u, v, h) => Math.abs(u) < (v < 0.12 ? Math.min(0.42, S.hw - 0.12) : S.W / 2 - 0.12) && (v > 0.12 || h < S.hh - 0.3) && v < S.D - 0.12 && h < S.Hh - 0.62 && !S.solids.some((s) => u > s[0] && u < s[2] && v > s[1] && v < s[3] && h < s[4] - 0.3);
const eyeFree = (S, u, v, y) => { if (v > facade(S) - 0.12) return eyeRoom(S, u, v, y - S.y - 0.37); if (v > facade(S) - 0.8) return Math.abs(u) < 0.9; /* right before the door it is always free */ const [x, z] = S.toWorld(u, v); return valid0(x, z, y - 0.37, 0.14) && y > height0(x, z, S.y) + 0.16; };

// ---- the walk
const shift = (S, y) => { const k = y - S.y; S.y = S.group.position.y = y; for (const n of S.people) { n.y += k; n.visualY += k; } p.y += k; simPrev = null; window.__flight?.shift?.(k); }; // the room, its people, the player and the view go together, so nothing is seen of it
const hush = () => { clearInput(); p.pace = Math.min(p.pace, 1.3); if (typeof stopTour === 'function') stopTour(); if (first) return; window.__flight?.glide?.(0.9); };
H.measure = measure; H.walk = () => W;
async function enter(d) {
  if (busy || H.on || W) return; if (hour > 22.5 || hour < 4.5) { toast('הבית ישן. חזרו אחרי עלות השחר.'); return; }
  busy = true; hush(); window.__sound?.bolt?.(); let S = null; const at = [p.x, p.z];
  try {
    const door = await measure(d); if (Math.hypot(p.x - at[0], p.z - at[1]) > 4) throw Error('gone');
    S = build(d, door); H.data = S; H.group = S.group; S.group.visible = false; window.__scene.add(S.group); settle(S); S.keep = distance;
    const e = 0.95; H.out = { x: d.x + S.nx * e, y: p.y, z: d.z + S.nz * e, yaw: Math.atan2(S.nx, -S.nz) }; S.home = S.y; portal(S);
    { const g = new THREE.PlaneGeometry(3.4, 3.4), v = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide })); v.position.set(0, 1.5, -1.15); v.scale.x = -1; v.visible = false; S.group.add(v); S.view = v; wantShot = d; }
    const [u, v] = S.toLocal(p.x, p.z); W = { S, way: 'in', T: 0, u, v, boom: 1, dist: 2.1 }; H.pass = true; P.drawn = 0; P.mix = S.skin ? 1 : 0; pressed = 0;
  } catch (q) { if (q.message !== 'gone') console.error('room', q); W = null; drop(); busy = false; }
}
function leave() {
  if (busy || !H.on) return Promise.resolve(); busy = true; const S = H.data; job = null; p.house = null; if (speaking) endChat(); hush(); H.on = false; shift(S, S.home); portal(S); P.drawn = P.mix = 0;
  let far = 0.95; for (let e = 1; e <= 2.31; e += 0.15) { const [x, z] = S.toWorld(0, facade(S) - e); if (!valid0(x, z, height0(x, z, S.y)) || Math.abs(height0(x, z, S.y) - S.y) > 0.8) break; far = e; }
  const [u, v] = S.toLocal(p.x, p.z); W = { S, way: 'out', T: 0, u, v, boom: 1, dist: distance, far: facade(S) - far, done: null }; H.pass = true; pressed = 0; return new Promise((r) => { W.done = r; });
}
function pass(dt) { // one step of the walk, in place of the player's own (core/motion.js)
  const { S, way } = W, [u, v] = S.toLocal(p.x, p.z), inward = Math.atan2(-S.nx, S.nz), go = (a, b, speed) => { const [x, z] = S.toWorld(a, b); const d = Math.hypot(x - p.x, z - p.z), k = Math.min(0.35, d) / (d || 1); W.held = canPass(p.x + (x - p.x) * k, p.z + (z - p.z) * k) ? 0 : (W.held || 0) + dt; return strollTo(x, z, dt, W.held && W.held < 1.4 ? 0 : speed); }; // somebody in the way is given a moment to move
  W.T += dt; const near = facade(S) - 0.72; if (Math.hypot(p.x - S.d.x, p.z - S.d.z) > 9) { stop(); return; }
  if (way === 'in') {
    const ready = P.drawn > 2, wide = S.open > 0.5; if (W.T > 0.2 && ready && P.mix >= 1) S.open = Math.min(1, S.open + dt * (0.35 + 1.3 * Math.sin(Math.PI * clamp1(S.open, 0.06, 0.94)))); if (!S.skin && ready) P.mix = Math.min(1, P.mix + dt * 3);
    p.house = S.shut && S.open < 0.62 && v > near - 0.7 ? { act: 'push' } : null;
    if (v < near - 0.06 || Math.abs(u) > 0.16 && v < near + 0.3) { if (go(0, Math.max(v, near), 1.45) < 0.12 && !wide) p.heading += deltaTurn(p.heading, inward) * Math.min(1, dt * 7); }
    else if (!wide) { strollTo(p.x, p.z, dt, 0); p.heading += deltaTurn(p.heading, inward) * Math.min(1, dt * 7); }
    else if (go(0, 1.72, 1.3) < 0.07 || W.T > 9) { finish(); return; }
  } else if (way === 'out') {
    P.mix = Math.min(1, P.mix + (P.drawn > 2 ? dt * 3.5 : 0)); if (v > 0.45 && Math.abs(u) > 0.12) go(0, 0.4, 1.3); else if (go(0, W.far, 1.35) < 0.08 || W.T > 9) { finish(); return; }
  } else { S.open = Math.max(0, S.open - dt * (0.35 + 1.3 * Math.sin(Math.PI * clamp1(S.open, 0.06, 0.94)))); if (S.open <= 0 || !S.shut) { stop(); return; } move1(dt); return; }
  const y = height(p.x, p.z, p.y); p.y += clamp1((y - p.y) * Math.min(1, dt * 12), -2.4 * dt, 2.4 * dt); p.vy = 0; yaw += clamp1(deltaTurn(yaw, way === 'in' ? inward : inward + Math.PI), -3.4 * dt, 3.4 * dt) * soft1(0, 0.35, W.T); pitch += (0.02 - pitch) * Math.min(1, dt * 3);
  integrateEffects(dt); sounds(false, false, dt);
}
function finish() {
  const { S, way, done } = W; p.house = null; H.pass = false;
  if (way === 'in') { W = null; H.inside = true; shift(S, DEEP); H.on = true; S.view.visible = true; S.open = 1; swing(S); distance = 2.1; camAuto.free = 1; camAuto.tilt = 0; window.__flight?.glide?.(0.8); P.quad.visible = false;
    toast(TITLE[S.kind]); const seen = new Set((localStorage.getItem('house.homes') || '').split('|').filter(Boolean)), key = Math.round(S.d.x) + ',' + Math.round(S.d.z); if (!seen.has(key)) { seen.add(key); try { localStorage.setItem('house.homes', [...seen].join('|')); } catch {} window.__prog?.add('lore', 1); } H.count = seen.size; busy = false; return; }
  H.inside = false; yaw = p.heading; distance = S.keep || distance; H.near = first ? 0 : W.dist * W.boom; if (typeof updatePlace === 'function') updatePlace(); window.__sound?.bolt?.(); W = { S, way: 'shut', T: 0 }; H.pass = true; done?.(); // the door closes by itself behind the player, who is free to go on
}
function stop() { const done = W && W.done; W = null; drop(); busy = false; done?.(); }
function drop() { // take the room apart
  const S = H.data; H.on = H.inside = H.pass = false; job = null; p.house = null; if (P.quad) P.quad.visible = false; if (P.rt) { P.rt.dispose(); P.rt = null; } if (!S) return; if (speaking && speaking.room) endChat();
  for (const n of S.people) { const i = crowd.indexOf(n); if (i >= 0) crowd.splice(i, 1); }
  window.__scene.remove(S.group); S.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); if (S.live) for (const o of S.live.children) o.material.dispose(); S.skyMat.dispose(); if (S.mosaic) { S.mosaic.map.dispose(); S.mosaic.dispose(); } if (S.view) S.view.material.dispose(); if (S.skin) S.skin.material.dispose(); S.door.photo?.dispose();
  if (S.keep && distance === 2.1) distance = S.keep; H.data = H.group = null; say.hidden = true;
}
const move1 = move; move = function (dt) { return W ? pass(dt) : move1(dt); };

// ---- the view: behind the player's back, through the same door
// just outside, the wall of the house is right behind: the view stays low behind the back and draws away with the player, until there is room for the usual one (H.near: how far it is)
const outside = (c, show, aspect) => {
  const now = performance.now(), dt = Math.min(0.1, (now - (H.nt ?? now)) / 1000), sn = Math.sin(yaw), cs = Math.cos(yaw), eye = (d) => Math.max(p.y + 1.7 - pitch * d, height(p.x - sn * d, p.z + cs * d, p.y) + 0.3); H.nt = now; let d = 0.75;
  if (first || p.riding || H.on || window.__flight?.on || cineSaved) { H.near = 0; window.__flight?.glide?.(0.9); return [c, show]; }
  while (d < distance && valid0(p.x - sn * (d + 0.3), p.z + cs * (d + 0.3), eye(d) - 0.37, 0.14)) d += 0.1; H.near += clamp1(d - H.near, -3.5 * dt, 1.6 * dt);
  if (H.near > distance - 0.1) { H.near = 0; window.__flight?.glide?.(1.2); return [c, show]; } const q = camAt(p.x - sn * H.near, eye(H.near), p.z + cs * H.near, yaw, pitch - 0.05, c.fh, aspect); return [q, H.near > 0.72]; };
H.view = (aspect, walk) => {
  const [c, show] = walk(aspect); if (!W || W.way === 'shut') return H.near ? outside(c, show, aspect) : [c, show]; const { S } = W, [pu, pv] = S.toLocal(p.x, p.z), now = performance.now(), dt = Math.min(0.1, (now - (W.t ?? now)) / 1000); W.t = now;
  let q; if (first) q = camAt(p.x, p.y + 1.62, p.z, yaw, pitch, c.fh, aspect); else {
    const long = W.way === 'in' ? 2.1 : pv > -1.4 ? 0.92 + 1.18 * soft1(-1.1, 0.9, pv) : Math.min(2.1, -pv - 0.5); W.dist += (long - W.dist) * Math.min(1, dt * 5);
    const [bu, bv] = S.toLocal(p.x - Math.sin(yaw) * W.dist, p.z + Math.cos(yaw) * W.dist), y0 = p.y + 1.5, y1 = p.y + 1.7 - pitch * W.dist; let f = 1; for (let i = 3; i <= 16; i++) { const t = i / 16; if (!eyeFree(S, pu + (bu - pu) * t, pv + (bv - pv) * t, y0 + (y1 - y0) * t)) { f = (i - 1) / 16; break; } }
    W.boom += (Math.max(0.3, f) - W.boom) * Math.min(1, dt * (f < W.boom ? 12 : 3)); const t = W.boom, [x, z] = S.toWorld(pu + (bu - pu) * t, pv + (bv - pv) * t); q = camAt(x, y0 + (y1 - y0) * t, z, yaw, pitch - 0.05, c.fh, aspect); }
  return [q, !first && Math.hypot(q.x - p.x, q.z - p.z) > 0.72];
};
H.seen = (c) => { // which side of the door the camera is on. Called with the final camera of the frame
  const cam = eng()?.camera; if (!cam) return; cam.near = 0.12; if (!W || !c) return; const { S, way } = W, [, v] = S.toLocal(c.x, c.z); W.cv = v; if (way === 'shut') { H.inside = false; return; } if (Math.abs(c.y - S.y - 1.5) > 6) return;
  H.inside = way === 'in' ? v > LEAF - 0.2 : v > LEAF + 0.14; if (!H.inside && v > LEAF - 0.05) cam.near = v - LEAF + 0.06; // the picture of the street starts on its own side of the door
};

// ---- the picture on the other side
function pane() { // the sheet that fills the opening
  if (!P.quad) { P.cam = new THREE.PerspectiveCamera(); P.plane = new THREE.Plane(); P.clip = new THREE.Vector4();
    const m = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, size: { value: new THREE.Vector2() }, mixed: { value: 0 } }, transparent: true, side: THREE.DoubleSide, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D t; uniform vec2 size; uniform float mixed; void main(){ gl_FragColor = vec4(texture2D(t, gl_FragCoord.xy / size).rgb, mixed);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    P.quad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); P.quad.frustumCulled = false; P.quad.userData.indoor = true; P.quad.visible = false; P.quad.renderOrder = -5; window.__scene.add(P.quad); } return P.quad; }
function portal(S) { pane();
  const [x, z] = S.toWorld(0, LEAF - 0.004); P.quad.position.set(x, S.home + S.hh / 2, z); P.quad.rotation.y = S.group.rotation.y; P.quad.scale.set(S.hw * 2, S.hh, 1); P.quad.updateMatrixWorld(); if (P.rt) { P.rt.dispose(); P.rt = null; }
}
function through(camera, people) { // draw what lies behind the opening, seen from this very camera
  const { S } = W, q = target(), R = eng().renderer, inside = H.inside, away = W.cv - LEAF, open = inside ? away > 0.1 : away < 0; P.quad.visible = false; if (!open) return;
  if (P.rt && (P.rt.width !== q.width || P.rt.height !== q.height)) { P.rt.dispose(); P.rt = null; } P.rt ||= new THREE.WebGLRenderTarget(q.width, q.height, { type: THREE.HalfFloatType, samples: q.samples });
  const c = P.cam, sg = inside ? 1 : -1; c.copy(camera, false); c.matrixWorld.copy(camera.matrixWorld); c.matrixWorldInverse.copy(camera.matrixWorldInverse); c.matrixAutoUpdate = c.matrixWorldAutoUpdate = false;
  P.plane.setFromNormalAndCoplanarPoint(_v.set(S.nx * sg, 0, S.nz * sg), new THREE.Vector3(...((a) => [a[0], S.y, a[1]])(S.toWorld(0, LEAF - 0.008)))).applyMatrix4(c.matrixWorldInverse); // nothing on this side of the door gets into the picture (Lengyel's oblique near plane)
  const k = P.clip.set(P.plane.normal.x, P.plane.normal.y, P.plane.normal.z, P.plane.constant), M = c.projectionMatrix.elements, f = new THREE.Vector4((Math.sign(k.x) + M[8]) / M[0], (Math.sign(k.y) + M[9]) / M[5], -1, (1 + M[10]) / M[14]); k.multiplyScalar(2 / k.dot(f)); M[2] = k.x; M[6] = k.y; M[10] = k.z + 1; M[14] = k.w; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  const need = R.shadowMap.needsUpdate, old = R.getRenderTarget(), back = inside ? null : H.shade(c, people); if (!inside) S.view.visible = false; R.setRenderTarget(P.rt); R.render(window.__scene, c); R.setRenderTarget(old); if (back) back(); R.shadowMap.needsUpdate = inside ? false : need;
  P.drawn++; const m = P.quad.material.uniforms; m.t.value = P.rt.texture; m.size.value.set(q.width, q.height); m.mixed.value = P.drawn > 2 ? P.mix : 0; P.quad.visible = m.mixed.value > 0;
}
H.frame = (camera, people) => { // called once a frame, just before the picture is drawn (engine/frame.js). Gives back what puts the street's light in its place again
  if (!H.on && !W) return null; if (W) { swing(W.S); camera.updateMatrixWorld(); W.S.view.visible = H.inside && W.way === 'out'; through(camera, people); if (W.way === 'out' && H.inside) W.S.view.visible = P.mix < 1; }
  return H.on || H.inside ? H.shade(camera, people) : null;
};
let warm = 0; (window.__areaBusy ||= []).push((x, z, peek) => { if (peek) return warm !== 2 && eng()?.renderer ? 'rooms' : undefined; // the plaster, the wood and the clay of all rooms are ready behind the first curtain
  if (!eng()?.renderer || warm === 2) return; if (!warm) { warm = 1; const G = new THREE.Group(), K = Kit(4, 4, 3); material('plaster'); for (const k in mats) K.box(k, 0.1, 0.1, 0.1, C.lime, 0, 0, 1); K.done(G); const t = new THREE.DataTexture(new Uint8Array(4), 1, 1); t.needsUpdate = true;
    P.kept = [{ map: t, transparent: true }, { map: t }, {}].map((o) => new THREE.MeshBasicMaterial({ ...o, toneMapped: false, side: THREE.DoubleSide })); for (const m of [...P.kept, flameMat(), pane().material]) G.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m)); G.visible = false; warm = { G, t: performance.now() }; }
  if (Object.values(mats).some((m) => m.wants) && performance.now() - warm.t < 15000) return 'rooms'; const R = eng().renderer, old = R.getRenderTarget(), q = target(); R.setRenderTarget(q.texture ? q : null); try { warm.G.visible = true; R.compile(warm.G, eng().camera, window.__scene); const e = new THREE.Scene(); e.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), reader())); R.compile(e, eng().camera); } catch (e) { console.warn('rooms', e); } R.setRenderTarget(old); warm.G.traverse((o) => o.geometry?.dispose()); warm = 2; });

// ---------- the ground, the walls and the crowd inside ----------
const deep = (y) => H.on && y < DEEP + 60, height0 = height, valid0 = valid, active0 = activeWalker, surface0 = surfaceAt;
height = function (x, z, y = 0) { return deep(y) ? DEEP : floorIn(x, z, y) ?? height0(x, z, y); };
valid = function (x, z, y, margin = 0.31, tall = 1.78) {
  if (!deep(y)) return valid0(x, z, y, margin, tall);
  const S = H.data, [u, v] = S.toLocal(x, z), h = y - DEEP, cam = margin === 0.14; // the camera may sink into the wall a little, so a small room still opens up
  if (cam) return v > -0.5 && eyeRoom(S, u, v, h);
  if (v < 0) return Math.abs(u) < Math.max(0.2, S.hw - margin) && v > -0.1; // the doorway
  return Math.abs(u) < S.W / 2 - margin && v < S.D - margin && (v > margin || Math.abs(u) < Math.max(0.2, S.hw - margin * 0.6)) && !S.solids.some((s) => u > s[0] - margin * 0.8 && u < s[2] + margin * 0.8 && v > s[1] - margin * 0.8 && v < s[3] + margin * 0.8 && h + 0.08 < s[4]);
};
activeWalker = function (n) { return H.on ? !!n.room : n.room ? !!W : active0(n); };
surfaceAt = function (x, z) { return H.on ? 'earth' : surface0(x, z); };

// ---------- light: the sky and the sun through the door and the window, lamps and embers ----------
const _v = new THREE.Vector3(), _c = new THREE.Color();
H.shade = function (camera, people) {
  const S = H.data, L = window.__light, day = H.day ?? 1, hide = [], G = S.group, Q = (x, y, z) => { const [a, b] = S.toWorld(x, z); return _v.set(a, S.y + y, b); }, sun = L.sun, R = L.renderer, lv = window.__lv, scene = window.__scene;
  const was = [sun.intensity, L.hemi.intensity, L.fill.intensity, scene.environmentIntensity, L.fog.density, lv?.U[12], sun.shadow, sun.position.clone(), sun.target.position.clone()], lit = L.lamps.map((l) => [l.position.clone(), l.color.getHex(), l.intensity, l.distance]);
  if (!H.shadow) { const s = H.shadow = new THREE.DirectionalLight().shadow, c = s.camera; s.mapSize.set(1024, 1024); s.bias = sun.shadow.bias; s.normalBias = 0.03; c.left = c.bottom = -6.4; c.right = c.top = 6.4; c.near = 70; c.far = 110; c.updateProjectionMatrix(); } // the room has a shadow picture of its own, so the one of the street stays as it is
  sun.shadow = H.shadow; if ((S.lit = (S.lit || 0) + 1) % 4 === 1) R.shadowMap.needsUpdate = true; if (lv) lv.U[12] = 0; G.visible = true;
  for (const o of window.__scene.children) if (o.visible && o !== G && o !== people && !o.isLight && !o.userData.indoor && !(window.__mission && window.__mission.props.includes(o))) { o.visible = false; hide.push(o); }
  const sx = light.sun[0], sy = light.sun[1], sz = light.sun[2], out = sx * S.nx + sz * S.nz, w = S.winSide === 0 ? [-S.nx, -S.nz] : [S.ca, -S.sa], thr = Math.max(out, sx * w[0] + sz * w[1]); // which opening the sun looks into
  L.sun.intensity *= sy > 0.05 && thr > 0.08 ? 1.35 : 0; L.hemi.intensity = 0.62 + 0.16 * day; L.fill.intensity = 0; window.__scene.environmentIntensity = 0.04 + 0.09 * day; L.fog.density = 0;
  { const c = Q(0, 1.4, S.D / 2); L.sun.target.position.copy(c); L.sun.position.set(c.x + sx * 90, c.y + sy * 90, c.z + sz * 90); }
  const ground = L.hemi.groundColor.getHex(); L.hemi.groundColor.setRGB(0.5, 0.36, 0.22); const sky = L.hemi.color.getHex(); L.hemi.color.setRGB(0.95, 0.72 + 0.14 * day, 0.46 + 0.26 * day);
  const dark = 1 - day, t = H.t || 0, fl = 1 + 0.08 * Math.sin(t * 11) + 0.05 * Math.sin(t * 23.7), P = L.lamps, set = (i, x, y, z, c, k, r) => { if (!P[i]) return; P[i].position.copy(Q(x, y, z)); P[i].color.setHex(c); P[i].intensity = k; P[i].distance = r; };
  const lamp = S.lamps[0], fire = S.fires[0];
  set(0, 0, 1.9, -3.2, 0xffeed4, 26 * day, 17); // the bright street: far enough outside that whoever stands in the doorway is not dazzled
  if (lamp) set(1, lamp[0] * 0.92, lamp[1] + 0.14, lamp[2] - 0.12, 0xff9a48, (1.3 + 7 * dark) * fl, 9); else set(1, 0, 2, 3, 0xff9a48, (2 + 5 * dark) * fl, 9);
  const wa = S.winAt, wx = S.winSide === 0 ? wa[0] : wa[0] * 0.78, wz = S.winSide === 0 ? S.D - 0.5 : wa[2]; if (P.length > 3) { set(2, wx, 1.8, wz, 0xcfe0ff, 2.2 * day, 6); if (fire) set(3, fire[0], fire[1] + 0.1, fire[2], 0xff6a22, 1.5 * (1 + 0.15 * Math.sin(t * 7.3)), 4); else if (S.lamps[1]) set(3, S.lamps[1][0], S.lamps[1][1] + 0.12, S.lamps[1][2] - 0.1, 0xff9a48, (0.8 + 2 * dark) * fl, 6); else P[3].intensity = 0; for (let i = 4; i < P.length; i++) P[i].intensity = 0; }
  else if (fire) set(2, fire[0], fire[1] + 0.1, fire[2], 0xff6a22, 1.5, 4); else set(2, wx, 1.8, wz, 0xcfe0ff, 2.2 * day, 6);
  _c.setRGB(0.62, 0.78, 1).multiplyScalar(0.02 + 2.2 * day); S.skyMat.color.copy(_c); S.view.material.color.setScalar(1.25 * Math.max(0.05, day) / Math.max(0.05, S.shotDay ?? day)); flameMat().uniforms.uT.value = t;
  return () => { [sun.intensity, L.hemi.intensity, L.fill.intensity, scene.environmentIntensity, L.fog.density] = was; if (lv) lv.U[12] = was[5]; sun.shadow = was[6]; sun.position.copy(was[7]); sun.target.position.copy(was[8]); L.hemi.groundColor.setHex(ground); L.hemi.color.setHex(sky); G.visible = false; for (const o of hide) o.visible = true; P.forEach((l, i) => { l.position.copy(lit[i][0]); l.color.setHex(lit[i][1]); l.intensity = lit[i][2]; l.distance = lit[i][3]; }); };
};
function shoot(d, day) { // the street as it is seen from the threshold
  const R = window.__light.renderer, n = Math.hypot(d.nx, d.nz) || 1; if (!shotRT) shotRT = new THREE.WebGLRenderTarget(phone ? 384 : 640, phone ? 384 : 640, { type: THREE.HalfFloatType, generateMipmaps: false });
  const c = new THREE.PerspectiveCamera(74, 1, 0.2, 3000); c.position.set(d.x + d.nx / n * 0.2, d.y + 1.55, d.z + d.nz / n * 0.2); c.lookAt(c.position.x + d.nx, c.position.y, c.position.z + d.nz);
  const hero = window.__threeEng && window.__threeEng.heroRig, v = hero && hero.root.visible; if (v) hero.root.visible = false; R.setRenderTarget(shotRT); R.clear(); R.render(window.__scene, c); R.setRenderTarget(null); if (v) hero.root.visible = true;
}

// ---------- talk ----------
function speak(n, text, options) {
  $id('speaker').textContent = n.name; $id('words').textContent = text; const area = $id('responses'); area.replaceChildren(); area.hidden = false; $id('asks').hidden = $id('asks2').hidden = $id('purse').hidden = true; $id('chat').hidden = false; $id('speak').hidden = true;
  for (const [label, fn] of options) { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { if (speaking === n) fn(); }; area.append(b); }
}
function chat(n) {
  const T = TALK[n.line], S = H.data, used = n.used || (n.used = new Set()); clearInput(); p.pace = 0; speaking = n; cineOn(n);
  const root = (text) => { const o = T.q.map(([q, a], i) => [q, () => { if (!used.has(i)) { used.add(i); window.__prog?.add('speech', 2); window.__prog?.rep(T.rep || 'people', 1); } root(a); }]);
    if (T.help && !n.helped) o.push([T.help[0], () => { n.helped = true; endChat(); work(n, T); }]); if (T.sell) o.push(['לקנות חמש תאנים · איסר', () => { if (trip.state.coins < 1) return root('אין לך אפילו איסר. עזור למישהו ברחוב, ותחזור.'); trip.state.coins--; saveBag(); window.hudHP = 1; root('לבריאות. התאנים משיבות את הנפש, כך אומרים.'); }]);
    if (T.sell && window.__gear) o.push(['להראות לי נשק ובגדים', () => { window.__gear.page(true); }]);
    if (T.sell && window.__prog) for (const [g, name, use, price] of __prog.shop()) o.push([name + ' · ' + price + ' איסרים', () => { if (trip.state.coins < price) return root('זה עולה ' + price + ' איסרים. אין לך מספיק.'); __prog.pay(-price); __prog.give(g); root('בחירה טובה. ' + use + '.'); }]);
    if (S.kind === 'farm' && n.line === 18 || S.kind === 'weaver' && n.line === 1) o.push(['אפשר לנוח כאן?', () => { endChat(); sleep(); }]); speak(n, text, o); };
  const night = typeof times !== 'undefined' && hour * 60 > times.set; root(typeof sabbathNow === 'function' && sabbathNow() && !n.kid ? 'שבת שלום. היום אין מלאכה בבית הזה. שב איתנו.' : night && !n.kid ? 'ערב טוב. מאוחר, אבל הנר עוד דולק. היכנס.' : T.hi);
}
async function sleep() { veil.style.opacity = 1; await wait(600); chooseTime(Math.round((typeof times !== 'undefined' ? times.rise : 360) + 40)); window.hudHP = 1; await wait(500); veil.style.opacity = 0; toast('בוקר חדש. קמתם נוחים.'); }
let job = null; // helping with the work of the house: hold the button for a few seconds
function work(n, T) { job = { n, T, k: 0 }; }
const ride0 = toggleRide; toggleRide = function () { if (H.on) { toast('הסוס מחכה בחוץ.'); return; } return ride0(); };
const interact0 = interact;
const nearby = () => { let best = null, bd = 1.9; for (const n of H.data.people) { const q = Math.hypot(n.x - p.x, n.z - p.z); if (q < bd) { bd = q; best = n; } } return best; };
interact = function () { if (H.on && !speaking) { const n = nearby(); if (n) chat(n); return; } return interact0(); };
$id('speak').onclick = () => interact();

// ---------- the button and the captions ----------
const hud = $id('jhud'), btn = document.createElement('button'); btn.id = 'rAct'; btn.innerHTML = '<i></i><b></b><kbd>F</kbd>'; btn.hidden = true; hud.append(btn);
const say = document.createElement('div'); say.id = 'rSay'; say.setAttribute('aria-live', 'polite'); say.hidden = true; hud.append(say); let sayT = 0, sayX = 0, sayZ = 0, what = null, held = false;
const free = () => !speaking && !panel.open && !p.riding && !p.fall && !(window.__battle && window.__battle.on) && !(window.__mission && window.__mission.prompt && window.__mission.prompt.near) && !busy && $id('load')?.hidden && ($id('jPause')?.hidden ?? true);
function use() { if (!what || !free()) return; if (what.run) { const f = what.run; show(null); f(); } else if (what.door) enter(what.door); else if (what.exit) leave(); else if (what.look) { const q = what.look; say.textContent = q.text; say.hidden = false; say.style.opacity = 1; sayT = performance.now() + 3000 + q.text.length * 70; sayX = p.x; sayZ = p.z; const k = 'house.seenThings', s = new Set((localStorage.getItem(k) || '').split('|').filter(Boolean)); if (!s.has(q.key)) { s.add(q.key); try { localStorage.setItem(k, [...s].join('|')); } catch {} window.__prog?.add('lore', 3); } } }
btn.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); held = true; use(); }); for (const ev of ['pointerup', 'pointercancel', 'blur']) addEventListener(ev, () => { held = false; });
addEventListener('keydown', (e) => { if (e.code === 'KeyF' && !e.repeat && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) { if (!what || !free()) return; e.stopImmediatePropagation(); held = true; use(); } }, { capture: true }); addEventListener('keyup', (e) => { if (e.code === 'KeyF') held = false; }, { capture: true });
function show(w, label) { what = w; const on = !!w; if (btn.hidden === on) btn.hidden = !on; if (on && btn._v !== label) btn.querySelector('b').textContent = btn._v = label; }

let last = performance.now(), scan = 0, close = null;
(window.__frameFX || (window.__frameFX = [])).push((t, camera, player, dayness) => {
  const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now; frames++; H.t = t; H.day = dayness;
  if (wantShot) { const d = wantShot; try { shoot(d, dayness); if (H.data?.view) { H.data.view.material.map = shotRT.texture; H.data.view.material.needsUpdate = true; } } catch (e) { console.warn('shot', e); } wantShot = null; }
  if (sayT && (now > sayT || speaking || !H.on || Math.hypot(p.x - sayX, p.z - sayZ) > 1.6)) { say.style.opacity = 0; sayT = 0; }
  if (H.on) {
    const S = H.data; if (S.shotDay == null) S.shotDay = dayness; if (S.tick) S.tick(t); if (!busy && (p.y > DEEP + 60 || Math.hypot(p.x - S.d.x, p.z - S.d.z) > 30)) { drop(); return; } // travelled away from inside
    for (const n of S.people) { const to = n === speaking && !n.house ? Math.atan2(p.x - n.x, n.z - p.z) : n.face0; n.angle += deltaTurn(n.angle, to) * Math.min(1, dt * 4); n.wave = 0; }
    // the nearest person of the house
    if (!speaking) conversationalist = nearby();
    const [u, v] = S.toLocal(p.x, p.z);
    if (free() && v < 0.25 && pressed > 0.15 && Math.sin(p.heading) * S.nx - Math.cos(p.heading) * S.nz > 0.8) { leave(); return; } // and whoever walks out goes out
    if (!free()) show(null); else if (v < 0.62 && Math.abs(u) < 0.8) { job = null; p.house = null; show({ exit: 1 }, 'יציאה לרחוב'); }
    else if (job) { const q = Math.hypot(job.n.x - p.x, job.n.z - p.z); if (q > 2.6) { job = null; p.house = null; show(null); } else { show({ job: 1 }, job.T.help[0]); job.k = Math.max(0, Math.min(1, job.k + (held ? dt / 3 : -dt * 0.4))); p.house = held ? { act: 'knead' } : null; if (job.k >= 1) { const j = job; job = null; p.house = null; held = false; window.__prog?.add(j.T.help[2], 6); window.__prog?.rep(j.T.rep || 'people', 3); trip.state.coins += 2; saveBag(); note(520, 540, 0.2, 0.05); speaking = j.n; cineOn(j.n); speak(j.n, j.T.help[1], [['תודה, שלום', () => endChat()]]); } } }
    else { let l = null, ld = 1.05; for (const q of S.looks) { const e = Math.hypot(q.x - u, q.z - v); if (e < ld) { ld = e; l = q; } } l ? show({ look: l }, 'התבוננות: ' + l.verb) : show(null); }
    btn.querySelector('i').style.transform = `scaleX(${job ? job.k.toFixed(3) : 0})`;
    return;
  }
  if ((scan += dt) < 0.15) return; scan = 0;
  if (!free() || p.pace > 5) { show(null); return; }
  listDoors(); let best = null, bd = 1.75; for (const d of doors) { const u = p.x - d.x; if (u > 2 || u < -2) continue; const v = p.z - d.z; if (v > 2 || v < -2 || Math.abs(p.y - d.y) > 1.4) continue; const q = Math.hypot(u, v); if (q < bd) { bd = q; best = d; } }
  if (best && pressed > 0.3) { const k = Math.hypot(best.nx, best.nz) || 1, x = p.x - best.x, z = p.z - best.z; if (Math.abs(x * best.nz - z * best.nx) / k < 0.45 && -(Math.sin(p.heading) * best.nx - Math.cos(p.heading) * best.nz) / k > 0.86) { enter(best); return; } } // whoever walks up against a door goes in
  if (best) show({ door: best }, 'כניסה: ' + TITLE[kindOf(best)]); else { const e = H.extra && H.extra(); e ? show(e, e.label) : show(null); }
});
document.head.append(Object.assign(document.createElement('style'), { textContent: `
#jhud #rAct{position:absolute;left:50%;bottom:calc(var(--u)*92);transform:translateX(-50%);min-width:calc(var(--u)*150);min-height:44px;padding:calc(var(--u)*8) calc(var(--u)*18);background:linear-gradient(180deg,rgba(38,30,22,.9),rgba(20,16,12,.92));border:1px solid var(--bronze);border-radius:4px;color:var(--fg);font:700 max(14px,calc(var(--u)*13)) Frank,serif;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;white-space:nowrap}
#jhud.land #rAct,#jhud.port #rAct{left:var(--act-l);right:var(--act-r);bottom:var(--act-b);transform:none}#rAct i{position:absolute;inset:0;transform-origin:right;transform:scaleX(0);background:rgba(200,162,82,.42)}#rAct b{position:relative}#jhud #rAct kbd{position:static;display:inline-block;margin-inline-start:10px;transform:none;color:var(--gold);font:700 .85em Heebo,sans-serif}
@media (orientation:portrait){#rSay{bottom:calc(env(safe-area-inset-bottom,0px) + var(--u)*312)!important}}#jhud.port #rAct kbd,#jhud.land #rAct kbd,.cine #rAct,.cine #rSay{display:none!important}
#rSay{position:absolute;left:12%;right:12%;bottom:calc(var(--u)*140);text-align:center;font:400 max(16px,calc(var(--u)*15))/1.4 David,serif;text-shadow:var(--tsh);opacity:0;transition:opacity .4s;background:radial-gradient(closest-side,rgba(10,7,4,.62),rgba(10,7,4,0));padding:14px 30px}#jhud.port #rSay{bottom:calc(var(--u)*318);left:6%;right:6%}` }));
Object.assign(H, { enter, leave, doors: () => { listDoors(); return doors; }, kindOf, use, chat, press: (v) => { held = v; } });
})();

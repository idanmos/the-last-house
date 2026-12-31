// The throng: the hundreds of people who are too far away to need a full body. Each kind of body (man, man in a mantle, woman, child by
// scale) is baked once from the real figures of three_people.js into a small mesh whose walk lives in a texture, and drawn with instancing.
// How many: Jerusalem held about 60,000 people (Levine 2002; Broshi 80,000, Geva 20,000) on some 1.8 sq km, about 33 to every 1000 sq m,
// and about one in seven is out of doors by day. A village house court held about 12 people. One person in four out of doors is a child.
// Those who come near the player become ordinary walkers (street.js crowd) who can be spoken to, and go back when they are left behind.
(() => {
'use strict';
const phone = matchMedia('(pointer: coarse)').matches, fx = window.__frameFX || (window.__frameFX = []), TAU = Math.PI * 2, W = 12, FR = 14;
const wrap = a => { if (a > Math.PI || a < -Math.PI) { a %= TAU; if (a > Math.PI) a -= TAU; else if (a < -Math.PI) a += TAU; } return a; }; // a turn wrapped by arithmetic, not by three trig calls a person a step
const CAP = phone ? 240 : 420, REACH = 170, NEAR = phone ? 11 : 13, UP = () => (window.__flight?.on ? (p.y - height(p.x, p.z)) ** 2 : 0), CELL = [0.048, 0.1];
const T = window.__throng = { list: [], agents: [], rigR2: phone ? 330 : 1050, drawn: 0, want: 0, ready: false };
let kinds = null, U = { uVat: null };

// ---------- baking ----------
const px = {}; function pixels(name) { // a skin texture as pixels, to colour the vertices of faces, arms and legs
  if (px[name]) return px[name]; const im = window.__people.tex(name).image; if (!im || im.complete === false || !im.width) return null;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, 128, 128); return px[name] = g.getImageData(0, 0, 128, 128).data;
}
const lin = v => Math.pow(v / 255, 2.2);
function bake(THREE, rig, spec, cell, seats) { // seats: a list of sitting poses in place of the walk (audience.js)
  const FRS = seats ? seats.length : FR, hem = rig.robe.hem.value;
  // 1. the rest shape: every part, one vertex per small cell
  const verts = [], tri = [], cells = new Map(), B = rig.spec.bones, geo = window.__people.geo;
  const part = (g, slot, o = {}) => {
    const P = g.attributes.position, N = g.attributes.normal, J = g.attributes.skinIndex, Wt = g.attributes.skinWeight, C = g.attributes.color, uv = g.attributes.uv, I = g.index.array, M = g.attributes.aBlink, id = new Int32Array(P.count).fill(-1), data = o.tex && pixels(o.tex);
    for (let k = 0; k < I.length; k += 3) { const t = [];
      if (o.alpha) { let a = 0; for (let j = 0; j < 3; j++) { const i = I[k + j], x = Math.min(127, Math.max(0, uv.getX(i) * 128 | 0)), y = Math.min(127, Math.max(0, (1 - uv.getY(i)) * 128 | 0)); a += data[(y * 128 + x) * 4 + 3]; } if (a < 330) continue; }
      for (let j = 0; j < 3; j++) { const i = I[k + j]; if (id[i] < 0) {
        const robe = seats && !slot && P.getY(i) > hem && P.getY(i) < 1 && Math.abs(P.getX(i)) < 0.32; // seated, the robe lies tight over the legs: they are drawn as robe (skinShader in human.js)
        const beard = o.beard && M && M.getW(i) > 0.3, s = beard ? 3 : robe ? 1 : slot, q = o.fine && P.getY(i) > 1.5 ? cell * 0.62 : cell, key = s + '_' + (o.fine ? 1 : 0) + Math.round(P.getX(i) / q) + '_' + Math.round(P.getY(i) / q) + '_' + Math.round(P.getZ(i) / q);
        let v = cells.get(key); if (v === undefined) { v = verts.length; cells.set(key, v); verts.push({ slot: s, src: [], c: [0, 0, 0] }); }
        let c = [1, 1, 1]; if (robe) c = [0.9, 0.9, 0.9]; else if (beard) c = [0.9, 0.9, 0.9]; else if (data && !o.alpha) { const x = Math.min(127, Math.max(0, uv.getX(i) * 128 | 0)), y = Math.min(127, Math.max(0, (1 - uv.getY(i)) * 128 | 0)), d = (y * 128 + x) * 4; c = [lin(data[d]), lin(data[d + 1]), lin(data[d + 2])]; } else if (C && !o.plain) c = [C.getX(i), C.getY(i), C.getZ(i)];
        const e = verts[v]; e.src.push({ p: [P.getX(i), P.getY(i), P.getZ(i)], n: [N.getX(i), N.getY(i), N.getZ(i)], j: J ? [0, 1, 2, 3].map(k => J.getComponent(i, k)) : [4, 0, 0, 0], w: J ? [0, 1, 2, 3].map(k => Wt.getComponent(i, k)) : [1, 0, 0, 0], hold: slot === 1 ? 0.008 : slot === 2 ? 0.03 : 0, push: beard ? 0.014 : robe ? (spec.mantle ? 0.006 : 0.022) : seats && slot === 2 ? 0.022 : !slot && under(P.getX(i), P.getY(i)) ? -0.02 : 0 });
        for (let q = 0; q < 3; q++) e.c[q] += c[q]; id[i] = v; }
        t.push(id[i]); }
      if (t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2]) tri.push(t[0], t[2], t[1]); } // wound the other way, because the body is mirrored below
  };
  part(geo('body_' + rig.sex, 2), 0, { tex: 'body_' + rig.sex }); part(geo(spec.head, 2), 0, { tex: spec.head, beard: spec.beard, fine: true });
  part(geo(spec.tunic, 2), 1); if (spec.mantle) part(spec.mantle, 2); if (spec.veil) part(geo('veil_f', 2), 2); else if (spec.net) part(window.__people.netGeo(2), 2); else part(geo(rig.hairName, 2), 3, { tex: rig.hairName, alpha: true });
  // 2. every frame of the walk, a standing pose and a talking one
  const n = verts.length, tex = new Uint16Array(n * FRS * 2 * 4), half = THREE.DataUtils.toHalfFloat, Q = B.map(() => new THREE.Quaternion()), J = B.map(() => new THREE.Vector3()), v = new THREE.Vector3(), m = new THREE.Vector3(), a = new THREE.Vector3(), par = rig.spec.parents, legs = rig.cloth.legs.value;
  const cam = window.__threeEng.camera.position; rig.plantFeet = () => {}; rig.lt = 5;
  for (let f = 0; f < FRS; f++) { rig.look = 0;
    if (seats) rig.animate(cam.x, cam.y - 1, cam.z, 0, 0, 0, 1, 5, 3, { house: seats[f] }); else rig.animate(cam.x, cam.y - 1, cam.z, 0, f < W ? f / W * TAU : 0, f < W ? 1 : 0, 1, 5, 3, f === W + 1 ? { talk: 1 } : null);
    rig.bones.forEach((b, i) => { if (par[i] < 0) { Q[i].copy(b.quaternion); J[i].copy(b.position); } else { Q[i].multiplyQuaternions(Q[par[i]], b.quaternion); J[i].copy(b.position).applyQuaternion(Q[par[i]]).add(J[par[i]]); } });
    for (let i = 0; i < n; i++) { let x = 0, y = 0, z = 0, nx = 0, ny = 0, nz = 0; const S = verts[i].src;
      for (const s of S) { v.set(0, 0, 0); m.set(0, 0, 0);
        for (let k = 0; k < 4; k++) { const w = s.w[k]; if (!w) continue; const j = s.j[k], r = B[j]; a.set(s.p[0] - r[0] + s.n[0] * s.push, s.p[1] - r[1] + s.n[1] * s.push, s.p[2] - r[2] + s.n[2] * s.push).applyQuaternion(Q[j]).add(J[j]); v.addScaledVector(a, w); a.set(...s.n).applyQuaternion(Q[j]); m.addScaledVector(a, w); }
        if (s.hold && s.p[1] < 0.95) clear(s, v, m, legs); x += v.x; y += v.y; z += v.z; nx += m.x; ny += m.y; nz += m.z; }
      const c = S.length, L = Math.hypot(nx, ny, nz) || 1, o = (f * 2 * n + i) * 4, o2 = o + n * 4; tex[o] = half(-x / c); tex[o + 1] = half(y / c); tex[o + 2] = half(z / c); tex[o2] = half(-nx / L); tex[o2 + 1] = half(ny / L); tex[o2 + 2] = half(nz / L); }
  }
  delete rig.plantFeet;
  const g = new THREE.InstancedBufferGeometry(), pos = new Float32Array(n * 3), col = new Float32Array(n * 3), vid = new Float32Array(n * 2);
  verts.forEach((e, i) => { for (let q = 0; q < 3; q++) col[i * 3 + q] = e.c[q] / e.src.length; vid[i * 2] = i; vid[i * 2 + 1] = e.slot; });
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(pos.slice(), 3)); g.setAttribute('aCol', new THREE.BufferAttribute(col, 3)); g.setAttribute('aVid', new THREE.BufferAttribute(vid, 2)); g.setIndex(tri);
  const t = new THREE.DataTexture(tex, n, FRS * 2, THREE.RGBAFormat, THREE.HalfFloatType); t.needsUpdate = true; return { g, t, tris: tri.length / 3 };
}
const under = (x, y) => { x = Math.abs(x); return y > 1.17 && y < (x < 0.11 ? 1.31 : 1.5) && x < 0.3; }; // skin well under the tunic keeps back from it, as in skinShader (human.js)
// thighs and shins hold the cloth out: the same rule as the cloth shader in three_people.js
function clear(s, v, m, L) {
  const h = s.hold; if (h > 0.01) v.addScaledVector(m, 0.008); let q = Math.hypot(s.p[0], s.p[2]) + 1e-4, nx = s.n[0] * 0.6 + s.p[0] / q, nz = s.n[2] * 0.6 + s.p[2] / q; q = Math.hypot(nx, nz) || 1; nx /= q; nz /= q;
  const st = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, keep = 1 - st(0.68, 0.95, s.p[1]);
  for (const i of [0, 1, 3, 4]) { const a = L[i], b = L[i + 1], t = Math.max(0, Math.min(1, (a.y - v.y) / Math.max(a.y - b.y, 0.02))), dx = a.x + (b.x - a.x) * t - v.x, dz = a.z + (b.z - a.z) * t - v.z, r = (i % 3 === 0 ? 0.085 - 0.023 * t : 0.084 - 0.028 * t) + h;
    const o = dx * nx + dz * nz + r, side = Math.abs(-dx * nz + dz * nx), k = Math.max(0, Math.min(h > 0.01 ? 0.17 : 0.4, o)) * keep * (1 - st(r * 0.7, r * 2, side)); v.x += nx * k; v.z += nz * k;
    if (i % 3 === 0 && a.y - b.y < 0.28) { // seated: the cloth lies over the level thigh and the knee
      const X = b.x - a.x, Y = b.y - a.y, Z = b.z - a.z, q = Math.max(0, Math.min(1, ((v.x - a.x) * X + (v.y - a.y) * Y + (v.z - a.z) * Z) / (X * X + Y * Y + Z * Z))), need = 0.095 - 0.013 * q + h, ox = v.x - a.x - X * q, oy = v.y - a.y - Y * q, oz = v.z - a.z - Z * q, l = Math.hypot(ox, oy, oz);
      if (l < need) { const w = (1 - st(0.16, 0.28, a.y - b.y)), g = Math.hypot(ox, oy + 0.03, oz) || 1; v.x += (ox / g * need - ox) * w; v.y += ((oy + 0.03) / g * need - oy) * w; v.z += (oz / g * need - oz) * w; } } }
}
const HEAD = `attribute vec4 aP, aS; attribute vec3 aTunic, aMantle, aHair, aSkin, aCol; attribute vec2 aVid; uniform sampler2D uVat;
  vec3 vat(float f, float r) { return texelFetch(uVat, ivec2(int(aVid.x), int(f) * 2 + int(r)), 0).xyz; }
  vec3 pose(float r) { float f = aS.x * ${W}.0, a = floor(f); vec3 w = mix(vat(mod(a, ${W}.0), r), vat(mod(a + 1.0, ${W}.0), r), f - a); return mix(vat(aS.w, r), w, aS.y); }
  vec3 turn(vec3 p) { float c = cos(aP.w), s = sin(aP.w); return vec3(c * p.x - s * p.z, p.y, s * p.x + c * p.z); }\n`;
function material(THREE, vat, depth) {
  const m = depth ? new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ roughness: 0.88, side: THREE.DoubleSide, vertexColors: true });
  m.onBeforeCompile = s => { s.uniforms.uVat = { value: vat }; s.vertexShader = HEAD + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = turn(pose(0.0) * aS.z) + aP.xyz;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal = turn(pose(1.0));')
    .replace('#include <color_vertex>', 'vColor = aCol * (aVid.y < 0.5 ? aSkin : aVid.y < 1.5 ? aTunic : aVid.y < 2.5 ? aMantle : aHair);'); };
  m.customProgramCacheKey = () => 'throng' + !!depth; return m;
}
const INST = [['aP', 4], ['aS', 4], ['aTunic', 3], ['aMantle', 3], ['aHair', 3], ['aSkin', 3]];
function figures() { const R = window.__peopleRigs; // the bodies and clothes they are made from
  const man = R.male[1], cloaked = R.male.find(r => r.mantleMesh), woman = R.female[0], mantle = cloaked.parts.find(q => q[0] === cloaked.mantleMesh)[1](2);
  return [[man, { head: 'm1', beard: true, tunic: man.tunic }], [cloaked, { head: 'm2', beard: true, tunic: cloaked.tunic, mantle }], [woman, { head: 'f0', tunic: woman.tunic, veil: true }], [man, { head: 'f0', tunic: man.tunic }], [woman, { head: 'f0', tunic: woman.tunic, net: true }]]; // the fourth is a child: no beard; the last a woman whose hair is in a net
}
// The shadow of someone near is thrown by the lighter figure: a point of the shadow map is 8 cm wide, and nobody sees the difference
const shades = [];
function shade(THREE, L) { const g = new THREE.InstancedBufferGeometry(), I = {}, cap = L.cap; for (const n in L.g.attributes) if (!L.I[n]) g.setAttribute(n, L.g.attributes[n]); g.setIndex(L.g.index);
  for (const n of ['aP', 'aS']) g.setAttribute(n, I[n] = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = 0;
  const S = { g, I, n: 0, cap }, m = S.m = new THREE.Mesh(g, L.m.material); m.customDepthMaterial = L.m.customDepthMaterial; m.frustumCulled = false; m.castShadow = true; m.visible = false; m.name = 'throng shadows'; m.onBeforeRender = () => { g.instanceCount = 0; }; m.onBeforeShadow = () => { g.instanceCount = S.n; }; window.__scene.add(m); (window.__noDepth ||= []).push(m); return S; }
function build(THREE) {
  const E = window.__threeEng, R = E && window.__peopleRigs; if (!R || !['body_male', 'body_female', 'm1', 'm2', 'f0', 'hair_m', 'hair_f'].every(pixels)) return;
  const specs = figures();
  const k = (kinds || []).length; if (k === specs.length) { T.ready = true; return; } kinds ||= [];
  const [rig, spec] = specs[k], vis = rig.root.visible; kinds.push(CELL.map((c, l) => { const { g, t, tris } = bake(THREE, rig, spec, c), cap = CAP + 60, I = {};
    for (const [n, s] of INST) g.setAttribute(n, I[n] = new THREE.InstancedBufferAttribute(new Float32Array(cap * s), s).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = 0;
    const m = new THREE.Mesh(g, material(THREE, t)); m.customDepthMaterial = material(THREE, t, true); m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true; window.__scene.add(m); (window.__noDepth ||= []).push(m); return { m, g, I, n: 0, cap, tris }; })); rig.root.visible = vis;
  shades.push(shade(THREE, kinds[k][1]));
}

// ---------- dress: the same choices the full figures get in three_engine.js ----------
const SKIN = [0xc98c62, 0xc9966e, 0xad7652, 0xd8a278, 0xa86b47, 0xbf8058], HAIR = [0x35231c, 0x211914, 0x35231c], _c = {};
const rgb = h => _c[h] || (_c[h] = [lin(h >> 16 & 255), lin(h >> 8 & 255), lin(h & 255)]);
function put(n) {
  const app = n.appearance ?? n.id, white = n.color === ivory, g = n.group, female = !n.kid && !white && (!g || g === 'villager') && app % 3 === 1, kid = !!n.kid, net = female && app % 5 === 0, k = kid ? 3 : net ? 4 : female ? 2 : !white && ((g && g !== 'villager') || app % 3 === 0) ? 1 : 0;
  const L = kinds[k][n._d2 > (phone ? 700 : 1600) ? 1 : 0]; if (L.n >= L.cap) return; const i = L.n++, I = L.I;
  I.aP.setXYZW(i, n.x, n.visualY ?? n.y, n.z, n.angle); I.aS.setXYZW(i, (((n.phase / TAU) % 1) + 1) % 1, Math.min(1, n.gait || 0), (n.s || 1) * (female ? 0.95 : 1), n.chat || n.talk ? W + 1 : W);
  dress(I, i, n, net); const S = shades[k]; if (L === kinds[k][0] && S.n < S.cap) { const j = S.n++, A = I.aP.array, B = I.aS.array; for (let q = 0; q < 4; q++) { S.I.aP.array[j * 4 + q] = A[i * 4 + q]; S.I.aS.array[j * 4 + q] = B[i * 4 + q]; } }
}
function dress(I, i, n, net) { const app = n.appearance ?? n.id, wear = npcDress(n);
  I.aTunic.setXYZ(i, ...rgb(wear.tunic)); I.aMantle.setXYZ(i, ...rgb(net ? window.__people.netDye(app) : wear.mantle)); I.aHair.setXYZ(i, ...rgb(app % 8 === 5 ? 0x8a7661 : HAIR[app % 3]));
  const s = rgb(SKIN[app % 6]), t = rgb(0xd8a278); I.aSkin.setXYZ(i, s[0] / t[0], s[1] / t[1], s[2] / t[2]);
}

// ---------- where they walk ----------
let serial = 0; const agents = T.agents, rnd = (a, b) => a + Math.random() * (b - a);
const inner = (x, z) => Math.abs(x) < 46 && z > -62 && z < 104; // the walled courts of the Temple: only the people placed there by hand
const step = (x, z, y) => { if (inner(x, z)) return null; const h = height(x, z, y); return h != null && Math.abs(h - y) < 0.75 && valid(x, z, h, 0.42) ? h : null; };
function free(x, z, y, a, far) { let d = 0; const s = Math.sin(a), c = -Math.cos(a); while (d < far) { const h = step(x + s * (d + 0.7), z + c * (d + 0.7), y); if (h == null) break; y = h; d += 0.7; } return d; }
const girth = n => (n.stuck || n.halt || 0) > 1.2 ? 0.15 : 0.24; // held up in a press, one turns the shoulder and slips by
const go = (n, x, z, d2) => { const ox = n.x, oz = n.z, w = Math.sqrt((x - ox) * (x - ox) + (z - oz) * (z - oz)); if (w < 1e-5) return 0; // far away, half a metre is looked over at a time
  if (d2 > 1600) { if ((n.sure || 0) > 0 && ((x - ox) * n.sx + (z - oz) * n.sz) / w > 0.98) { n.sure -= w; n.x = x; n.z = z; return w; } const X = ox + (x - ox) / w * 0.55, Z = oz + (z - oz) / w * 0.55, h = height(X, Z, n.y); if (h != null && Math.abs(h - n.y) < 0.51 && __way.free(X, Z, h, 0.28, n) && !__way.wall((X + ox) / 2, (Z + oz) / 2, h, 0.28)) { n.sure = 0.5 - w; n.sx = (x - ox) / w; n.sz = (z - oz) / w; n.x = x; n.z = z; return w; } }
  n.sure = 0; return __way.step(n, x, z, girth(n)); };
__way.movers('throng', add => { for (const n of agents) add(n, Math.min(0.22, girth(n))); });
// They think with the shared mind (mind.js): to the well, to a stall, home, to a neighbour, in prayer. Others come out of a door, and neighbours stop to talk
const inView = (x, z) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); return d < 110 && (d < 12 || dx * Math.sin(yaw) - dz * Math.cos(yaw) > d * 0.35); };
const doors = (x, z, r) => typeof __mind === 'undefined' ? [] : __mind.places().filter(s => s.kind === 'door' && Math.hypot(s.x - x, s.z - z) < r);
function errand(n) {
  if (Math.random() < 0.12) { const o = agents.find(o => o !== n && !o.lead && !o.rd && !o.chat && !o.goal && o.kid === n.kid && (o.x - n.x) * (o.x - n.x) + (o.z - n.z) * (o.z - n.z) < 16); if (o) { n.chat = o.chat = n.wait = o.wait = rnd(8, 22); n.angle = Math.atan2(o.x - n.x, n.z - o.z); o.angle = Math.atan2(n.x - o.x, o.z - n.z); o.go = 0; return true; } }
  return __mind.abroad(n);
}
function pursue(n, dt, d2) { // on the way to what he wants, or busy with it
  const g = n.goal, turn = (a) => { const e = wrap(a - n.angle); n.angle += Math.max(-dt * 3, Math.min(dt * 3, e)); };
  if (n.inside) { for (const m of agents) if (m.lead === n) { m.lead = null; __mind.of(m); __mind.go(m, { do: 'home', x: g.x, z: g.z, face: g.face, stay: 0.5 }); } n.dead = 9; return; } // in at the door, and the family after him
  if (n.wait > 0 || n.tx === undefined) { n.wait -= dt; if (n.chat) n.chat = Math.max(0, n.wait); if (g.here && g.face != null) turn(g.face); n.gait *= 1 - Math.min(1, dt * 8); if (n.wait <= 0) { __mind.quit(n); n.tx = undefined; n.go = 0; n.wait = 0; } return; }
  const ox = n.x, oz = n.z, w = __way.aim(n, n.tx, n.tz, 0.26), u = w[0] - ox, v = w[1] - oz, l = Math.sqrt(u * u + v * v); if (l < 0.38 && !n.way) { n.tx = undefined; __mind.arrive(n); if (n.inside) n.goal = g; return; }
  const a = Math.atan2(u, -v); turn(a); const s = Math.min(l, (n.run || n.pace) * dt * Math.max(0.15, Math.cos(Math.min(1.5, Math.abs(wrap(a - n.angle)))))), m = go(n, ox + u / l * s, oz + v / l * s, d2), vain = __way.vain(n, w, l, dt); if (vain > 0.8 && vain < 3) __way.lost(n, n.tx, n.tz, 0.26); else if (vain > 6) { n.lame = 0; __mind.fail(n); n.tx = undefined; n.go = 0; n.wait = 0; }
  n.phase += m * TAU / (1.39 * n.s); n.gait += (Math.min(1, m / Math.max(dt, 1e-3) / 0.57) - n.gait) * Math.min(1, dt * 8);
}
function plan(n) { // go on along the street; at its end or at a corner turn
  if (errand(n)) return;
  let best = 0, ba = 0; for (const o of [0, 0.35, -0.35, 0.8, -0.8, 1.57, -1.57, 2.5, 3.14]) { const a = n.angle + o + rnd(-0.12, 0.12), d = free(n.x, n.z, n.y, a, 20), q = d * (1.3 - 0.24 * Math.abs(o)) * rnd(0.75, 1.1); if (q > best) { best = q; ba = a; n.go = d; } if (!o && d > 17 && Math.random() < 0.8) break; }
  if (best < 1) { n.wait = rnd(3, 9); n.dead = (n.dead || 0) + 1; return; } n.dead = 0; n.dir = ba; n.go *= rnd(0.6, 0.95); if (Math.random() < 0.16) n.wait = rnd(2, 12);
}
function person(x, y, z, a, src, kid) {
  const id = 100000 + ++serial, app = 24 * (Math.random() * 900 | 0) + (Math.random() * 24 | 0); // a mix of the same looks as the walkers
  return { x, y, z, visualY: y, id, kind: kid || src.kind === 'merchant' ? 'local' : src.kind, home: [x, z], path: null, index: 0, phase: rnd(0, TAU), angle: a, look: 0, wave: 0, wait: 0, vx: 0, vz: 0, gait: 1, grace: 0, s: kid ? rnd(0.56, 0.82) : rnd(0.91, 1.05), pace: rnd(0.95, 1.5), cool: 0, stuck: 0,
    color: src.kind === 'priest' ? ivory : npcCloth[Math.random() * npcCloth.length | 0], talk: 0, chat: 0, buddy: null, appearance: kid ? app - app % 7 : app, kid: kid || undefined, group: kid ? 'kid' : src.villager ? 'villager' : undefined, people: src.people, thr: 1, go: 0, dir: a };
}
function spawn(near, quiet) { // beside someone who belongs there, so that every place keeps its own kind of people and its opening hours
  const src = near[Math.random() * near.length | 0]; if (!src) return; const w = onMount(src.x, src.z) && Math.random() < 0.7 ? 45 : 9, from = quiet && Math.random() < 0.5 ? doors(src.x, src.z, 40) : [], at = from[Math.random() * from.length | 0], x = at ? at.x : src.x + rnd(-w, w), z = at ? at.z : src.z + rnd(-w, w), d = Math.hypot(x - p.x, z - p.z); if (quiet && !at && inView(x, z)) return; /* nobody appears in the open */ if (d < (quiet ? 45 : 14) || d > REACH) return;
  const y = height(x, z, src.y); if (inner(x, z) || y == null || Math.abs(y - src.y) > 1.6 || !valid(x, z, y, 0.42)) return; const a = at ? at.face + Math.PI : rnd(0, TAU); if (free(x, z, y, a, 4) < 2.6 && free(x, z, y, a + 2, 4) < 2.6) return;
  const n = person(x, y, z, a, src, false), female = n.appearance % 3 === 1, more = src.kind === 'priest' ? 0 : Math.random() < 0.5 ? 0 : 1 + (Math.random() * 3 | 0); agents.push(n);
  for (let i = 0; i < more; i++) { const m = person(x, y, z, a, src, Math.random() < (female ? 0.75 : 0.35)); m.lead = m.kin = n; m.off = [(i % 2 ? -1 : 1) * rnd(0.6, 0.85), 0.25 + (i >> 1) * 0.9 + rnd(0, 0.3)]; if (m.kid) m.pace = n.pace; agents.push(m); }
}
// travellers on the roads: they keep to the road, some with their families, more of them near Jerusalem
let ways = [];
function onRoads() { ways = []; const S = window.__regions && window.__regions.sites; if (!S || !S.roads) return 0; let len = 0;
  for (const r of S.roads) { const G = r.game; let run = 48; for (let i = 1; i + 1 < G.length; i++) { run += Math.hypot(G[i][0] - G[i - 1][0], G[i][2] - G[i - 1][2]); if (run < 48) continue; run = 0; /* a place every 48 m, however close the points of the road lie */ if (Math.abs(G[i][0] - p.x) < REACH && Math.abs(G[i][2] - p.z) < REACH && !(G[i][0] < 335 && G[i][0] > -945 && G[i][2] < 1555 && G[i][2] > -985)) { ways.push([G, i, r.id]); len += 48; } } }
  return ways.length ? Math.max(3, len / (Math.hypot(p.x, p.z) < 7000 ? 22 : 45)) : 0; }
function traveller(all) { const w = ways[Math.random() * ways.length | 0]; if (!w) return; const [G, i] = w, sg = Math.random() < 0.5 ? 1 : -1, d = Math.hypot(G[i][0] - p.x, G[i][2] - p.z); if (d < (all ? 16 : 70)) return; const y = height(G[i][0], G[i][2]); if (y == null) return;
  const n = person(G[i][0], y, G[i][2], 0, { kind: 'traveler' }, false); n.rd = G; n.k = i; n.sg = sg; n.o = rnd(0.5, 1.6); n.pace = rnd(1.05, 1.5); agents.push(n); const more = Math.random() < 0.45 ? 0 : 1 + (Math.random() * 3 | 0);
  for (let q = 0; q < more; q++) { const m = person(n.x, y, n.z, 0, { kind: 'traveler' }, Math.random() < 0.35); m.lead = m.kin = n; m.off = [(q % 2 ? -1 : 1) * rnd(0.6, 0.9), 0.4 + (q >> 1) * 1.1 + rnd(0, 0.5)]; agents.push(m); } }
function walkRoad(n, dt, d2) { const G = n.rd, j = Math.floor(n.k), g = G[j + 1] && G[j]; const seg = g ? Math.max(0.5, Math.hypot(G[j + 1][0] - g[0], G[j + 1][2] - g[2])) : 24; if ((n.lag || 0) < 1.6) n.k += n.sg * n.pace * dt / seg; const i = Math.floor(n.k), f = n.k - i; if (i < 0 || i + 1 >= G.length) { n.dead = 9; return; }
  const ax = G[i + 1][0] - G[i][0], az = G[i + 1][2] - G[i][2], L = Math.hypot(ax, az) || 1, ox = n.x, oz = n.z, a = Math.atan2(ax * n.sg, -az * n.sg), k = Math.min(1, dt * 2), cx = G[i][0] + ax * f, cz = G[i][2] + az * f; let tx = cx - az / L * n.sg * n.o, tz = cz + ax / L * n.sg * n.o; // on the right
  if ((tick + n.id) % 12 === 0 || n.mid === undefined) n.mid = __way.still(tx, tz, n.y, 0.3); if (n.mid) { tx = cx; tz = cz; } // no room at the side: in the middle of the road
  if (!n.set) { const q = __way.room(tx, tz, height(tx, tz) ?? n.y, 0.24, 4, n); if (!q) { n.dead = 9; return; } [n.x, n.z, n.y] = q; n.set = 1; n.angle = a; }
  else { const w = __way.aim(n, tx, tz, 0.26), u = w[0] - ox, v = w[1] - oz, l = Math.sqrt(u * u + v * v) || 1, s = Math.min(l, n.pace * dt * 1.35, n.way ? 9 : l * k + n.pace * dt * 0.4), m = go(n, ox + u / l * s, oz + v / l * s, d2); n.lag = Math.sqrt((tx - n.x) * (tx - n.x) + (tz - n.z) * (tz - n.z)); n.stuck = m < s * 0.3 ? (n.stuck || 0) + dt : 0; if (n.stuck > 0.7) { if (__way.lost(n, tx, tz, 0.26)) n.stuck = 0; else if (n.stuck > 9) { n.sg = -n.sg; n.stuck = 0; n.lag = 0; n.way = null; } } } let e = a - n.angle; if (n.way) e = Math.atan2(n.x - ox, oz - n.z) - n.angle; e = wrap(e); n.angle += e * k; { const w = Math.sqrt((n.x - ox) * (n.x - ox) + (n.z - oz) * (n.z - oz)); if (w < 2) n.phase += w * TAU / (1.39 * n.s); n.gait += (Math.min(1, w / Math.max(dt, 1e-3) / 0.57) - n.gait) * Math.min(1, dt * 5); } }
function wanted() { // people out of doors within reach
  if (window.__battle && window.__battle.on) return 0; const h = typeof hour === 'number' ? hour : 10, day = h > 6 && h < 17.5 ? 1 : h > 5 && h < 19 ? 0.55 : 0.04, city = p.x > -960 && p.x < 340 && p.z > -1000 && p.z < 1570;
  let N = 0; if (city) N = Math.PI * 150 * 150 * 0.033 / 7 * (typeof feast !== 'undefined' && feast ? 2.2 : window.__marketDay?.() ? 1.3 : 1) * (p.z > 200 ? 0.35 : onMount(p.x, p.z) ? 1.3 : 1); else for (const id in window.__villageKit || {}) { const v = window.__villageKit[id]; if (v.mid && Math.hypot(v.mid[0] - p.x, v.mid[1] - p.z) < 260) N += v.comps.length * 12 * 0.25; if (v.folk && Math.hypot(v.folk.x - p.x, v.folk.z - p.z) < v.folk.r) N += v.folk.n; }
  return Math.min(CAP * (window.__lowFx ? 0.6 : Math.min(1, 0.4 + (window.__detail ?? 0.6))), Math.round(N * day * ((window.__raining || 0) > 0.45 ? 0.3 : 1)));
}
let tick = 0, first = true, lastT = 0, src = [];
function live(t) {
  const step1 = Math.min(0.1, Math.max(0, t - lastT)); lastT = t; tick++; if (tick % 30 === 1) { T.want = wanted(); T.road = !(window.__battle && window.__battle.on) && hour > 5.6 && hour < 18.6 && !(typeof sabbathNow === 'function' && sabbathNow()) ? onRoads() : 0; src = crowd.filter(n => !n.thr && !n.role && !n.combat && n.kind !== 'soldier' && !n.beggar && !n.nabatean && !n.courier && !n.visitor && Math.abs(n.x - p.x) < REACH && Math.abs(n.z - p.z) < REACH && activeWalker(n)); if (agents.length < 5) first = true; }
  let rn = 0; for (const n of agents) if (n.rd || (n.lead && n.lead.rd)) rn++; if (rn < T.road && (first || tick % 20 === 0)) for (let i = 0; i < (first ? 4 : 1); i++) traveller(first);
  for (let i = 0; i < (first ? 14 : 2) && agents.length - rn < T.want; i++) spawn(src, !first); if (agents.length >= T.want * 0.9 || tick % 240 === 0) first = false;
  let plans = phone ? 1 : 2;
  for (let i = agents.length - 1; i >= 0; i--) { const n = agents[i], dx = n.x - p.x, dz = n.z - p.z, d2 = dx * dx + dz * dz + UP(); n._p2 = d2;
    if (d2 > (REACH + 25) ** 2 || n.dead > 3 || (!n.rd && !n.lead && agents.length > T.want + T.road + 12 && d2 > 3600 && !inView(n.x, n.z))) { n.gone = 1; agents.splice(i, 1); continue; }
    if (d2 < NEAR * NEAR) { n.gone = 1; agents.splice(i, 1); n.home = [n.x, n.z]; if (!n.goal) { n.tx = undefined; n.wait = 0.2; } if (n.rd) { const G = n.rd, q = []; for (let j = 1; j < 9; j++) { const i = Math.floor(n.k) + (n.sg > 0 ? j : 1 - j), g = G[i]; if (g) { const e = G[i + n.sg] || g, L = Math.hypot(e[0] - g[0], e[2] - g[2]) || 1; q.push([g[0] - (e[2] - g[2]) / L * n.o, g[2] + (e[0] - g[0]) / L * n.o]); } } n.path = q.length > 1 ? q : null; n.index = 0; n.wait = 0; } crowd.push(n); continue; } // now a full person of the street
    if ((tick + n.id) % 90 === 0 && __way.wall(n.x, n.z, n.y, 0.08)) { n.gone = 1; agents.splice(i, 1); continue; } // a wall has been built where he stood
    // someone 35 metres away takes his steps every second picture, beyond 60 every third: less than a point of the screen each time
    n.due = Math.min(0.2, (n.due || 0) + step1); if (d2 > 1225 && (tick + n.id) % (d2 > 3600 ? 3 : 2)) continue; const dt = n.due; n.due = 0; n.turn = (n.turn || 0) + 1;
    const L = n.lead; if (L && L.gone) n.lead = null;
    if (d2 < 3600) __mind.sense(n, Math.sqrt(d2)); // a galloping horse, a blade, a horn: they see and hear it too
    if (n.goal || n.inside) pursue(n, dt, d2);
    else if (n.lead) { const s = Math.sin(L.angle), c = Math.cos(L.angle), tx = L.x + c * n.off[0] - s * n.off[1], tz = L.z + s * n.off[0] + c * n.off[1], k = Math.min(1, dt * 2.5), ox = n.x, oz = n.z; { const far = Math.hypot(tx - ox, tz - oz), t = far > 1.2 ? __way.aim(n, tx, tz, 0.24) : [tx, tz], u = t[0] - ox, v = t[1] - oz, l = Math.hypot(u, v) || 1, s = Math.min(l * (n.way ? 1 : k), dt * 2.1), m = go(n, ox + u / l * s, oz + v / l * s, d2); n.stuck = far > 1.2 && m < s * 0.3 ? (n.stuck || 0) + dt : 0; if (n.stuck > 0.6 && __way.lost(n, L.x, L.z, 0.24)) n.stuck = 0; if (far > 14) n.lead = null; } const w = Math.hypot(n.x - ox, n.z - oz); n.phase += w * TAU / (1.39 * n.s); n.gait += (Math.min(1, w / Math.max(dt, 1e-3) / 0.57) - n.gait) * Math.min(1, dt * 8); const stands = L.wait > 0 && (!L.goal || L.goal.here); n.angle = L.angle + (stands ? -Math.sign(n.off[0]) * 1.3 : 0); n.chat = stands ? 1 : 0; }
    else if (n.rd) walkRoad(n, dt, d2);
    else if (n.wait > 0) { n.wait -= dt; if (n.chat) n.chat = n.wait > 0 ? n.wait : 0; if (d2 < 3600) __way.aside(n, 0.24, dt * 1.6); n.gait *= 1 - Math.min(1, dt * 8); }
    else if (n.go <= 0.1) { if (plans-- > 0) plan(n); else n.gait *= 0.9; }
    else { let e = wrap(n.dir - n.angle); n.angle += Math.max(-dt * 3, Math.min(dt * 3, e)); const w = n.pace * dt * Math.max(0.1, Math.cos(Math.min(1.5, Math.abs(e)))); const m = go(n, n.x + Math.sin(n.dir) * w, n.z - Math.cos(n.dir) * w, d2); n.go -= w; n.halt = m < w * 0.3 ? (n.halt || 0) + dt : 0; if (n.halt > 0.8) { n.halt = 0; n.go = 0; } n.phase += m * TAU / (1.39 * n.s); n.gait += (1 - n.gait) * Math.min(1, dt * 8); }
    if (n.turn % (d2 > 3600 ? 3 : d2 > 1225 ? 2 : 3) === 0) { const h = height(n.x, n.z, n.y) ?? n.y, a = n.gait > 0.2 ? height(n.x + Math.sin(n.angle) * 0.2, n.z - Math.cos(n.angle) * 0.2, h) ?? h : h; n.y = a > h && a < h + 0.3 ? a : h; } /* the foot in front already stands on the next step */ n.visualY = Math.max(n.y - 0.03, n.visualY + (n.y - n.visualY) * Math.min(1, dt * 6));
  }
  if (tick % 20 === 0) for (let i = crowd.length - 1; i >= 0; i--) { const n = crowd[i]; if (!n.thr || n === speaking || Math.hypot(n.x - p.x, n.z - p.z, Math.sqrt(UP())) < NEAR * 1.7) continue; crowd.splice(i, 1); if (n.inside) continue; if (__mind.keeps(n) && n.tx !== undefined) n.wait = 0; else { __mind.quit(n); n.tx = undefined; n.wait = 0; } n.house = undefined; n.leaving = 0; n.chat = 0; n.buddy = null; n.gone = 0; n.lead = null; n.path = null; if (n.rd) { let b = 1e9, w = n.k; for (let j = Math.max(0, Math.floor(n.k) - 12); j < Math.min(n.rd.length, n.k + 12); j++) { const d = Math.hypot(n.rd[j][0] - n.x, n.rd[j][2] - n.z); if (d < b) { b = d; w = j; } } n.k = w; } n.go = 0; n.dir = n.angle; agents.push(n); }
}
T.live = live;
// audience.js: people who sit and watch, by the hundred (part of throng.js, whose far figures it seats).
//   __audience.open(id, { seats: [{ x, y, z, yaw, who }], open() })   y = where the feet stand, the seat is SIT above it; who: 'notable' | 'man' | 'woman'; open(): is there a show now
//   __audience.close(id)    __audience.mood(id, clap)   clap 0..1: how much of the crowd claps
// Everyone is drawn from a few sitting poses in a texture, in one draw for each kind and distance. Those next to the player become full people of the
// crowd who can be spoken to. Nobody comes or goes in view: a seat fills and empties only when it cannot be seen.
const SIT = 0.4, A_CELL = phone ? [0.045, 0.1, 0.17] : [0.04, 0.09, 0.15], A_FAR = phone ? [6, 19] : [11, 32], A_NEAR = phone ? 4 : 6.5, A_MOST = phone ? 4 : 8;
// the hands from the hips: right x, y, z, left x, y, z, how closed. 0 at rest, 1 bent forward, 2 and 3 the two halves of a clap, 4 an arm thrown up, 5 pointing something out to a neighbour
const SEATED = [{ hands: [0.19, 0.08, -0.36, -0.19, 0.08, -0.36, 0.4] }, { lean: 0.24, chin: 0.2, hands: [0.13, 0.08, -0.42, -0.1, 0.1, -0.42, 0.6] }, { hands: [0.17, 0.36, -0.33, -0.17, 0.34, -0.33, 0.1] }, { hands: [0.02, 0.36, -0.36, -0.02, 0.34, -0.36, 0.1] },
  { hands: [0.3, 0.95, -0.16, -0.19, 0.08, -0.36, 0.2] }, { lean: 0.12, tilt: 0.1, hands: [0.3, 0.3, -0.42, -0.19, 0.08, -0.36, 0.3] }].map((h) => ({ sit: SIT, chin: 0.1, ...h }));
const A_KIND = [0, 1, 2, 4], crowds = new Map(); // which figures of build() sit: a man, a man in a mantle, a woman in a veil, a woman with her hair in a net
const uA = { uT: { value: 0 }, uClap: { value: 0 } }; let sat = null;
const A_HEAD = `attribute vec4 aP; attribute vec2 aS; attribute vec3 aTunic, aMantle, aHair, aSkin, aCol; attribute vec2 aVid; uniform sampler2D uVat; uniform float uT, uClap;
  vec3 vat(int f, int r) { return texelFetch(uVat, ivec2(int(aVid.x), f * 2 + r), 0).xyz; }
  vec3 pose(int r) { float s = aS.x, bend = smoothstep(0.1, 0.8, sin(uT * (0.05 + 0.04 * s) + s * 40.0)), turn = floor(uT / 11.0 + s * 9.0), say = step(0.9, fract(sin(turn * 12.9898 + s * 78.233) * 43758.5453)) * smoothstep(0.0, 0.08, fract(uT / 11.0 + s * 9.0)) * smoothstep(0.5, 0.42, fract(uT / 11.0 + s * 9.0));
    vec3 q = mix(mix(vat(0, r), vat(1, r), bend), vat(5, r), say); float clap = smoothstep(s * 0.8, s * 0.8 + 0.18, uClap); // some begin at once, some late
    if (clap > 0.0) q = mix(q, mix(vat(2, r), vat(3, r), 0.5 + 0.5 * sin(uT * (15.0 + 5.0 * s) + s * 90.0)), clap); float up = clap * step(0.93, fract(s * 7.3)); return up > 0.0 ? mix(q, vat(4, r), up) : q; }
  vec3 turn(vec3 p) { float c = cos(aP.w), s = sin(aP.w); return vec3(c * p.x - s * p.z, p.y, s * p.x + c * p.z); }\n`;
function seatedMaterial(THREE, vat, depth) {
  const m = depth ? new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ roughness: 0.88, side: THREE.DoubleSide, vertexColors: true });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, uA, { uVat: { value: vat } }); s.vertexShader = A_HEAD + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = turn(pose(0) * aS.y) + aP.xyz;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal = turn(pose(1));')
    .replace('#include <color_vertex>', 'vColor = aCol * (aVid.y < 0.5 ? aSkin : aVid.y < 1.5 ? aTunic : aVid.y < 2.5 ? aMantle : aHair);'); };
  m.customProgramCacheKey = () => 'seated' + !!depth; return m;
}
const A_INST = [['aP', 4], ['aS', 2], ['aTunic', 3], ['aMantle', 3], ['aHair', 3], ['aSkin', 3]];
function seatFigures(THREE) { // one kind in a frame, behind the curtain of the arrival
  sat ||= []; const k = sat.length; if (k === A_KIND.length) return true; const [rig, spec] = figures()[A_KIND[k]], vis = rig.root.visible;
  sat.push(A_CELL.map((cell, l) => { const { g, t, tris } = bake(THREE, rig, k === 1 ? { ...spec, beard: false } : spec, cell, SEATED), m = new THREE.Mesh(g, seatedMaterial(THREE, t)); g.instanceCount = 0; m.customDepthMaterial = seatedMaterial(THREE, t, true); m.frustumCulled = false; m.castShadow = !l; m.receiveShadow = true; m.visible = false; window.__scene.add(m); (window.__noDepth ||= []).push(m); return { m, g, I: null, n: 0, tris }; }));
  rig.root.visible = vis; return false;
}
const lookOf = (who, i) => { const r = Math.floor(rndOf(i) * 900) * 15; // the same person on the same seat every time. 3 = a woman, 0 = a man in a mantle, 2 = a man (put)
  return who === 'woman' ? { appearance: r + (rndOf(i + 0.3) < 0.2 ? 10 : 1 + 3 * Math.floor(rndOf(i + 0.4) * 3)), group: '' } : { appearance: r + 3 * Math.floor(rndOf(i + 0.4) * 5) + (who === 'notable' || rndOf(i + 0.2) < 0.4 ? 0 : 2), group: who === 'notable' ? 'greek' : '' }; };
const rndOf = (n) => { const q = Math.sin(n * 91.7 + 3.1) * 43758.5453; return q - Math.floor(q); };
function seatIn(C, q, i) { // the figure and the clothes, worked out once
  const L = lookOf(q.who, i), app = L.appearance, f = app % 3 === 1, net = f && app % 5 === 0, tint = {}; Object.assign(q, { i, id: 400000 + i, kind: 'local', ...L, k: net ? 3 : f ? 2 : L.group || app % 3 === 0 ? 1 : 0, s: (f ? 0.95 : 1) * (0.95 + 0.09 * rndOf(i + 0.6)), net, full: false, woke: null, _wear: q.who === 'notable' ? { key: 'greeklocalfalse', tunic: 0xe6dcc4, mantle: 0xf2ebdb, stripe: 0x5a2540 } : undefined });
  dress({ aTunic: of3(tint, 't'), aMantle: of3(tint, 'm'), aHair: of3(tint, 'h'), aSkin: of3(tint, 's') }, 0, q, net); q.tint = [tint.t, tint.m, tint.h, tint.s]; return q;
}
const of3 = (o, k) => ({ setXYZ: (_, a, b, c) => { o[k] = [a, b, c]; } });
function room(cap) { for (const K of sat) for (const L of K) { if (L.I && L.cap >= cap) continue; L.cap = cap; L.I = {}; for (const [n, s] of A_INST) L.g.setAttribute(n, L.I[n] = new THREE.InstancedBufferAttribute(new Float32Array(cap * s), s).setUsage(THREE.DynamicDrawUsage)); } }
const RAG = window.__audience = {
  open(id, o) { RAG.close(id); o.seats.forEach((q, i) => seatIn(o, q, i)); crowds.set(id, { ...o, first: true, clap: 0, stale: true }); },
  close(id) { const C = crowds.get(id); if (!C) return; for (const q of C.seats) if (q.woke) rise(q); crowds.delete(id); window.__way.things('audience ' + id, null, true); if (!crowds.size && sat) for (const K of sat) for (const L of K) L.m.visible = false; },
  mood(id, clap) { const C = crowds.get(id); if (C) C.clap = clap; },
  state: () => [...crowds].map(([id, C]) => [id, C.seats.length, C.seats.filter((q) => q.full).length, C.seats.filter((q) => q.woke).length, sat && sat.map((K) => K.map((L) => [L.tris, L.n]))]),
};
(window.__areaBusy ||= []).push(() => { for (const C of crowds.values()) if (C.first) return 'the audience'; return null; });
// the few beside the player: full figures with a name and a word to say
const WORDS = { man: ['רקדן אחד משחק את כולם, ובלי לומר מילה. תסתכל על הידיים שלו.', 'היום רוקדים את ארס ואפרודיטה. את הסיפור הזה מכירים כאן כולם.', 'כאן ישב המלך אגריפס בבגד של כסף, לפני עשרים ושתיים שנה. חמישה ימים אחר כך הוא מת.', 'תשב, תשב. לא רואים כלום.', 'בשורות הראשונות יושבים נכבדי העיר. אנחנו יושבים איפה שיש מקום.'],
  notable: ['Χαῖρε. המקום הזה שמור לחברי המועצה. אבל אם כבר באת, תסתכל.', 'את המקהלה הזאת אנחנו מממנים. החלילן, לפחות, שווה את הכסף.', 'היהודים כמעט לא באים לכאן. והשנה, גם בשוק כבר לא מדברים איתנו.'],
  woman: ['אנחנו יושבות למעלה. אבל מכאן רואים גם את הים.', 'כשהוא מכסה את הפנים, המקהלה שרה על הבושה של אפרודיטה.', 'המסכה שלו סגורה. מי ששר זאת המקהלה, לא הוא.'] };
const FOLKS = [['פילון', 'ניקנור', 'דמטריוס', 'תאודורוס', 'אפולוניוס', 'זנון'], ['בריניקי', 'קלאופטרה', 'אירנה']];
const nameOf = (i, f, trade) => { const of = (a, k) => a[Math.floor(rndOf(i + k) * a.length)]; return { name: of(FOLKS[f ? 1 : 0], 0.11), father: of(FOLKS[0], 0.77), f, trade, home: null, met: 0 }; };
function sitter(bearing, d, dt, t) { const n = this, q = n.seat, c = q.crowd.clap > 0.2 + 0.7 * rndOf(q.i), h = n.house.hands, k = Math.min(1, dt * 7), to = SEATED[c ? (Math.sin(t * (15 + 5 * rndOf(q.i))) > 0 ? 2 : 3) : 0].hands; // called by walkers() in crowd.js instead of the usual wandering
  for (let i = 0; i < 7; i++) h[i] += (to[i] - h[i]) * (c ? Math.min(1, dt * 22) : k); n.look += ((n.talk > 0 ? Math.max(-0.9, Math.min(0.9, Math.atan2(Math.sin(bearing - n.angle), Math.cos(bearing - n.angle)))) : 0) - n.look) * Math.min(1, dt * 5); }
function wakeSeat(q) { const f = q.k > 1, n = { ...person(q.x, q.y, q.z, q.yaw, { kind: 'local' }), thr: 0, id: q.id, appearance: q.appearance, group: q.group, gait: 0, s: q.s / (f ? 0.95 : 1), color: 0, _wear: q._wear, seat: q, visitor: true, cv: sitter, wait: 1e9, house: { sit: SIT, chin: 0.1, hands: [...SEATED[0].hands] }, who: q.name ||= nameOf(q.i, f, q.who === 'notable' ? (f ? '' : 'חבר מועצת העיר') : '') };
  const W = WORDS[q.who]; n.says = { who: { man: 'צופה בתיאטרון', woman: 'צופה בתיאטרון', notable: 'מנכבדי קיסריה' }[q.who], text: W[Math.floor(rndOf(q.i + 0.9) * W.length)] }; q.woke = n; crowd.push(n); }
function rise(q) { const i = crowd.indexOf(q.woke); if (i >= 0) crowd.splice(i, 1); q.woke = null; }
let aLast = 0, aLook = 0; const aDir = new THREE.Vector3(), aWas = new THREE.Vector3();
function audience(THREE, t, camera) { // every frame, after the frustum of the throng is known
  if (!crowds.size) return; if (!seatFigures(THREE)) return;
  const dt = Math.min(0.1, Math.max(0, t - aLast)); aLast = t; uA.uT.value = t % 3600; let clap = 0, moved = false;
  const cam = camera.position, seen = (q) => { ball.center.set(q.x, q.y + 0.8, q.z); return Math.hypot(q.x - cam.x, q.z - cam.z) < 160 && fr.intersectsSphere(ball); };
  for (const [id, C] of crowds) { const on = C.open(), hide = C.first || window.__arriving; let block = false; clap = Math.max(clap, C.clap);
    for (const q of C.seats) { q.crowd = C; if (q.full !== on && (hide || !seen(q))) { q.full = on; block = true; if (!on && q.woke && q.woke !== speaking) rise(q); } }
    if (block) { moved = true; C.wait = 0.5; } if (C.first || (C.wait > 0 && (C.wait -= dt) <= 0)) window.__way.things('audience ' + id, C.seats.filter((q) => q.full).map((q) => ({ shape: BODY, x: q.x, y: q.y + SIT, z: q.z, who: q })), true); C.first = false;
    if (t > aLook || aLook - t > 1) { moved = true; const near = C.seats.filter((q) => { q.d = Math.hypot(q.x - p.x, q.z - p.z) + Math.abs(q.y + SIT - p.y) * 2; if (q.woke && q.woke !== speaking && (q.d > A_NEAR * 1.35 || !q.full)) rise(q); return q.full && !q.woke && q.d < A_NEAR; }).sort((a, b) => a.d - b.d); let n = C.seats.filter((q) => q.woke).length; if (!window.__flight?.on) for (const q of near) if (n++ < A_MOST) wakeSeat(q); }
  }
  for (const C of crowds.values()) for (const q of C.seats) if (q.woke || q.shown) { const s = shown(q); if (s !== !!q.shown) { q.shown = s; moved = true; } } // the full figure has just come or gone
  if (t > aLook || aLook - t > 1) aLook = t + 0.25;
  uA.uClap.value += (clap - uA.uClap.value) * Math.min(1, dt * 1.6); camera.getWorldDirection(aDir); if (moved || aDir.dot(aWas) < 0.99) fill(camera);
}
const shown = (q) => { const r = q.woke && q.woke._rig; return !!r && r.who === q.woke && r.root.visible; }; // a full person is drawn in this seat
const BODY = window.__way.disc(0.24, 0.95);
function fill(camera) { // who is drawn, and how finely: looked at four times a second, and when the view has turned by 8 degrees
  const cam = camera.position, wide = Math.cos(Math.min(3, Math.atan(Math.tan(camera.fov * Math.PI / 360) * Math.hypot(1, camera.aspect)) + 0.35)); aWas.copy(aDir); let cap = 0; for (const C of crowds.values()) cap += C.seats.length; room(cap); for (const K of sat) for (const L of K) L.n = 0;
  for (const C of crowds.values()) for (const q of C.seats) { if (!q.full) continue; if (shown(q)) continue;
    const d = Math.hypot(q.x - cam.x, q.y - cam.y, q.z - cam.z); if (d > 420 || d > 6 && (q.x - cam.x) * aDir.x + (q.y + 0.8 - cam.y) * aDir.y + (q.z - cam.z) * aDir.z < wide * d) continue; // behind the view
    const L = sat[q.k][d < A_FAR[0] ? 0 : d < A_FAR[1] ? 1 : 2], i = L.n++, I = L.I; I.aP.setXYZW(i, q.x, q.y, q.z, q.yaw); I.aS.setXY(i, rndOf(q.i + 0.5), q.s); ['aTunic', 'aMantle', 'aHair', 'aSkin'].forEach((n, k) => I[n].setXYZ(i, ...q.tint[k])); }
  for (const K of sat) for (const L of K) { L.g.instanceCount = L.n; L.m.visible = L.n > 0; if (L.n) for (const [n, s] of A_INST) { const a = L.I[n]; a.clearUpdateRanges(); a.addUpdateRange(0, L.n * s); a.needsUpdate = true; } }
}
let ps = null, ball = null, fr = null, seen = 0;
fx.push((t, camera) => {
  const THREE = window.THREE; if (!THREE || !window.__scene || !window.__threeEng || typeof crowd === 'undefined') return;
  if (!T.ready) { if (seen++ > 20) build(THREE); T.list.length = 0; return; }
  if (!T.still) live(t); fr ||= new THREE.Frustum(); ps ||= new THREE.Matrix4(); ball ||= new THREE.Sphere(new THREE.Vector3(), 1.6); camera.updateMatrixWorld(); fr.setFromProjectionMatrix(ps.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  for (const k of kinds) for (const L of k) L.n = 0; for (const S of shades) S.n = 0; const C = camera.position;
  const show = n => { if (n.seat && !n.seat.stage) return; /* audience.js draws whoever sits in a theatre */ const dx = n.x - C.x, dz = n.z - C.z; n._d2 = dx * dx + dz * dz + UP(); if (n._d2 > 48400 || n._d2 < 1) return; ball.center.set(n.x, (n.visualY ?? n.y) + 1, n.z); if (fr.intersectsSphere(ball)) put(n); };
  for (const n of T.list) show(n); for (const n of agents) show(n); for (const n of crowd) { const dx = n.x - C.x, dz = n.z - C.z, r = dx * dx + dz * dz; if (r > 7200 && r < 48400 && n.kind !== 'soldier' && activeWalker(n)) show(n); } T.list.length = 0;
  audience(THREE, t, camera);
  for (const S of shades) { S.m.visible = S.n > 0; S.g.instanceCount = S.n; if (S.n) for (const n in S.I) { const a = S.I[n]; a.clearUpdateRanges(); a.addUpdateRange(0, S.n * 4); a.needsUpdate = true; } }
  T.drawn = 0; for (const k of kinds) for (const L of k) { L.g.instanceCount = L.n; L.m.visible = L.n > 0; T.drawn += L.n; if (L.n) for (const [n, s] of INST) { const a = L.I[n]; a.clearUpdateRanges(); a.addUpdateRange(0, L.n * s); a.needsUpdate = true; } }
});
T.kinds = () => kinds && kinds.map(k => k.map(L => [L.g.attributes.position.count, L.tris, L.n]));
})();
// pantomime.js: a show on the stage of a theatre, as it was in the first century: one masked dancer without a word plays every part, a chorus behind him
// sings the story, a piper blows the double pipe and beats time with a clapper under his foot (the scabellum), and the crowd in the seats answers.
// Told: one dancer for all the parts, the closed mouth of the mask, chorus, pipe and foot clapper (Lucian, On the Dance 27-30, 63, 68, 83). Lucian (63) tells
// of the love of Ares and Aphrodite danced before Nero's people, so that is the piece here. Guessed: that Caesarea saw it in the summer of 66, the
// steps, the tune, how many sang, and the hours of the show.
//   __stage.open(id, { at(a, b), y, a: [back, front], b: half, open() })   at() gives the game's x, z; a runs toward the seats, b along the stage
//   __stage.close(id)   __stage.near() is the player in the theatre while it is open   __stage.plays() is the dance going on
(() => {
'use strict';
const phone = matchMedia('(pointer: coarse)').matches, REACH = 220, HEAR = 60, ROUND = 96, DANCE = 80, BEAT = 0.6, PHRASE = 4 * BEAT;
let S = null, last = 0, mask = null, pipes = null, claps = null;
const inShow = (t) => t % ROUND < DANCE, rnd = (n) => { const q = Math.sin(n * 12.9898) * 43758.5453; return q - Math.floor(q); };
const G = window.__stage = { open(id, o) { G.close(); S = { id, ...o, men: [], on: false }; }, close(id) { if (!S || id && S.id !== id) return; leave(); S = null; if (claps) claps.g.gain.value = 0; }, near: () => !!S && S.on && Math.hypot(p.x - S.mid[0], p.z - S.mid[1]) < HEAR, plays: () => !!S && S.on && !S.halt && inShow(last), get men() { return S ? S.men : []; } };
// what the hands say, from the hips: right x, y, z, left x, y, z, how closed; then how far he leans forward and to the side
const SAY = [[0.6, 0.42, -0.2, -0.6, 0.42, -0.2, 0.05, 0, 0], [0.22, 0.95, -0.15, -0.1, 0.3, -0.32, 0.1, -0.05, 0.12], [0.09, 0.58, -0.27, -0.09, 0.54, -0.27, 0.1, 0.3, 0], [0.16, 0.44, -0.58, -0.22, 0.34, -0.55, 0.05, 0.16, 0], [0.55, 0.46, -0.3, -0.12, 0.46, -0.24, 0.9, 0, -0.1],
  [0.16, 1.0, -0.1, -0.16, 1.0, -0.1, 0.15, -0.08, 0], [0.5, 0.05, 0.12, -0.5, 0.62, -0.25, 0.1, 0.05, 0.16], [0.14, 0.3, -0.3, -0.1, 0.36, -0.28, 0.3, 0.05, -0.14], [-0.02, 0.4, -0.34, -0.55, 0.3, -0.3, 0.2, 0.02, 0.1]], BOW = [0.3, -0.1, -0.35, -0.3, -0.1, -0.35, 0.1, 0.75, 0], REST = [0.2, -0.06, -0.1, -0.2, -0.06, -0.1, 0.4, 0, 0];
const NAME = (name, father, trade) => ({ name, father, f: false, trade, home: null, met: 0 });
function man(i, a, b, job, wear, name) { const [x, z] = S.at(a, b), n = { x, z, y: S.y, visualY: S.y, id: 410000 + i, appearance: 15 * (71 + 7 * i) + (job === 'dance' ? 0 : 3 * (i % 4)), kind: 'local', group: 'greek', visitor: true, home: [x, z], path: null, index: 0, phase: 0, angle: S.face, look: 0, wave: 0, wait: 1e9, vx: 0, vz: 0, gait: 0, grace: 0, s: 1, pace: 1, cool: 1e9, stuck: 0, color: 0, talk: 0, chat: 0, buddy: null,
    hasBeast: true, seat: { stage: true }, cv() {}, a, b, job, _wear: { key: 'greeklocalfalse', stripe: 0, ...wear }, house: { hands: REST.slice(0, 7), lean: 0, tilt: 0 }, who: NAME(...name),
    says: { dance: { who: 'רקדן הפנטומימה', text: '...' }, pipe: { who: 'החלילן', text: 'לא עכשיו. אם אני עוצר, גם הרקדן עוצר.' }, sing: { who: 'זמר במקהלה', text: 'אנחנו שרים, הוא רוקד. את המילים כל העיר יודעת בעל פה.' } }[job] };
  crowd.push(n); S.men.push(n); }
function enter() { hands ||= G.make(); const pale = { tunic: 0xe4d8bc, mantle: 0x9db0a4 };
  man(0, S.a[0] + 1.6, 0, 'dance', { tunic: 0xc8872f, mantle: 0x93302c, stripe: 0x5a2540 }, ['מנסטר', 'אפולוניוס', 'רקדן']); man(1, S.a[0] + 0.7, -4.6, 'pipe', { tunic: 0x6f7f56, mantle: 0xd9c9a0 }, ['זנון', 'דמטריוס', 'חלילן']);
  for (let i = 0; i < (phone ? 3 : 5); i++) man(2 + i, S.a[0] + 0.65 + 0.12 * (i % 2), 3 + 0.85 * i, 'sing', pale, [['ניקנור', 'פילון', 'תאודורוס', 'הראקלידס', 'אפולוניוס'][i], 'זנון', 'זמר']); S.on = true; }
function leave() { if (!S) return; for (const n of S.men) { const i = crowd.indexOf(n); if (i >= 0) crowd.splice(i, 1); } S.men = []; S.on = false; wear(mask, null); wear(pipes, null); window.__audience?.mood(S.id, 0); }
// ---------- the mask and the pipes, held to the head of whoever wears them ----------
const std = (o) => new THREE.MeshStandardMaterial(o), wear = (o, n) => { if (!o) return; const r = n && n._rig && n._rig.who === n ? n._rig : null; if (o.rig !== r) { if (o.parent) o.parent.remove(o); if (r) r.bones[4].add(o); o.rig = r; } };
function makeMask() { // a woman's face of stiffened linen, painted: closed lips, open eyes, a high crown of locks (as on the masks of the reliefs)
  const g = window.__people.geo('f0', 0), P = g.attributes.position, N = g.attributes.normal, eye = window.__THREE_HUMANS__.mesh.f0[0].eyes[0], q = window.__people.cut(g, (A, i) => A.getY(i) > 1.49 && A.getY(i) < eye[1] + 0.075 && N.getZ(i) < 0.25 && A.getZ(i) < -0.02).clone(), A = q.attributes.position, C = new Float32Array(A.count * 3), V = q.attributes.normal, st = (a, b, x) => { const v = Math.max(0, Math.min(1, (x - a) / (b - a))); return v * v * (3 - 2 * v); };
  const pos = new Float32Array(A.count * 3); for (let i = 0; i < A.count; i++) { const x = A.getX(i), y = A.getY(i), z = A.getZ(i), up = y - eye[1], ex = Math.abs(x) - Math.abs(eye[0]); pos.set([x * 1.09, y + (y - 1.6) * 0.06, z * 1.03 - 0.014], i * 3);
    const lid = Math.hypot(ex / 0.017, up / 0.0085), brow = Math.hypot(ex / 0.024, (up - 0.024 - ex * 0.12) / 0.004), lip = Math.hypot(x / 0.024, (up + 0.0665) / 0.0095), cheek = Math.hypot((Math.abs(x) - 0.042) / 0.02, (up + 0.04) / 0.02); let c = [0.86, 0.74, 0.6]; const mix = (d, k) => { c = c.map((v, j) => v + (d[j] - v) * k); };
    mix([0.8, 0.42, 0.32], 0.5 * (1 - st(0.4, 1.3, cheek))); mix([0.02, 0.015, 0.012], 1 - st(0.85, 1.1, lid)); mix([0.1, 0.05, 0.03], 1 - st(0.8, 1.2, brow)); mix([0.5, 0.06, 0.05], 1 - st(0.85, 1.15, lip)); C.set(c, i * 3); }
  const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.BufferAttribute(pos, 3)); f.setAttribute('color', new THREE.BufferAttribute(C, 3)); f.setIndex(q.index); f.computeVertexNormals();
  const o = new THREE.Group(), m = new THREE.Mesh(f, std({ vertexColors: true, roughness: 0.55, side: THREE.DoubleSide })), h = window.__peopleRigs.male[0].spec.bones[4]; m.position.set(-h[0], -h[1], -h[2]); o.add(m);
  const curl = new THREE.SphereGeometry(0.021, 8, 6), hair = std({ color: 0x5a2f18, roughness: 0.7 }), at = new THREE.Object3D(), L = new THREE.InstancedMesh(curl, hair, 100); let k = 0; // five rows of locks, from the brow over the crown, the first ones hanging beside the face
  for (let r = 0; r < 5; r++) for (let i = 0; i < 20; i++) { const w = (i / 19 - 0.5) * Math.PI * (r < 3 ? 1.3 : 1.05), R = 0.088 - (r > 2 ? 0.008 * (r - 2) : 0); at.position.set(Math.sin(w) * R, eye[1] - 0.012 - (r ? 0 : 0.014) + (0.066 + 0.014 * Math.min(r, 3)) * Math.cos(w) - (Math.abs(w) > 1.5 ? (Math.abs(w) - 1.5) * 0.11 : 0), -0.104 + r * 0.027 + 0.028 * (1 - Math.cos(w))); at.updateMatrix(); L.setMatrixAt(k++, at.matrix); } const dark = std({ color: 0x120a07, roughness: 0.4 }); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.0135, 10, 8), dark); e.position.set(s * Math.abs(eye[0]) * 1.09 - h[0], eye[1] + (eye[1] - 1.6) * 0.06 - h[1], eye[2] * 1.03 - 0.0135 - h[2]); o.add(e); } // in the shade of the holes
  L.position.copy(m.position); L.frustumCulled = m.frustumCulled = false; m.castShadow = L.castShadow = true; o.add(L); return o; }
function makePipes() { const o = new THREE.Group(), g = new THREE.CylinderGeometry(0.0095, 0.007, 0.38, 10), m = std({ color: 0xc9a870, roughness: 0.5 }), h = window.__peopleRigs.male[0].spec.bones[4]; g.translate(0, -0.19, 0); // two pipes of bone from the lips, spread a little
  for (const s of [-1, 1]) { const q = new THREE.Mesh(g, m); q.position.set(s * 0.008 - h[0], 1.545 - h[1], -0.115 - h[2]); q.rotation.set(0.95, 0, s * 0.17, 'YXZ'); q.castShadow = true; q.frustumCulled = false; o.add(q); } return o; }
// ---------- the noise of the crowd: hands ----------
const RATE = 24000; let hands = null;
G.make = () => [0, 1].map(() => { const n = RATE * 4, d = new Float32Array(n); for (let k = 0; k < 900; k++) { const at = Math.random() * n | 0, v = 0.12 + 0.3 * Math.random() ** 3, len = RATE * (0.006 + 0.012 * Math.random()) | 0, w = 0.25 + 0.5 * Math.random(); let lp = 0; for (let i = 0; i < len * 5; i++) { lp += (Math.random() * 2 - 1 - lp) * w; d[(at + i) % n] += lp * v * Math.exp(-i / len); } } return d; }); // four seconds of nine hundred claps, made behind the curtain
function noise(clap) { if (typeof audio === 'undefined' || !audio || audio.state !== 'running') return;
  if (!claps) { const A = audio, b = A.createBuffer(2, hands[0].length, RATE), s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); hands.forEach((d, c) => b.getChannelData(c).set(d)); f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 0.5; g.gain.value = 0; s.buffer = b; s.loop = true; s.connect(f); f.connect(g); g.connect(A._amb || volume); s.start(); claps = { g }; }
  const d = Math.hypot(p.x - S.crowd[0], p.z - S.crowd[1]); claps.g.gain.setTargetAtTime(muted ? 0 : clap * 0.9 * Math.min(1, 30 / Math.max(d, 1)), audio.currentTime, 0.35); }
// ---------- the show ----------
const mix = (a, b, k) => a + (b - a) * k, turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
function dance(n, t, dt, on) { const k = Math.floor(t / PHRASE), in_ = (t % PHRASE) / PHRASE, h = n.house, w = on ? SAY[Math.floor(rnd(k) * SAY.length)] : t % ROUND < DANCE + 6 ? BOW : REST, e = Math.min(1, dt * 4.2), sway = on ? Math.sin(t * Math.PI / BEAT) : 0;
  for (let i = 0; i < 7; i++) h.hands[i] = mix(h.hands[i], w[i] + (i % 3 === 1 && i < 6 ? 0.035 * sway : 0), e); h.lean = mix(h.lean, w[7], e); h.tilt = mix(h.tilt, w[8] + 0.05 * sway, e);
  // he crosses the boards in the first half of each phrase and stands, or whirls, in the second
  const tb = on ? (rnd(k + 0.5) - 0.5) * 1.5 * S.b : 0, ta = mix(S.a[0] + 1.5, S.a[1] - 0.9, on ? rnd(k + 0.25) : 0.6), u = ta - n.a, v = tb - n.b, l = Math.hypot(u, v); let to = S.face, m = 0;
  if (l > 0.12 && (in_ < 0.6 || !on) && !S.halt) { const s = Math.min(l, 1.5 * dt), [x, z] = S.at(n.a + u / l * s, n.b + v / l * s); to = Math.atan2(x - n.x, n.z - z); m = __way.step(n, x, z, 0.24); [n.a, n.b] = S.of(n.x, n.z); }
  if (on && in_ >= 0.6 && rnd(k + 0.75) > 0.6) n.angle += dt * Math.PI * 2 / (0.4 * PHRASE); else n.angle += Math.max(-dt * 5, Math.min(dt * 5, turnTo(n.angle, to)));
  n.phase += m * Math.PI * 2 / 1.39; n.gait += (Math.min(1, m / Math.max(dt, 1e-3) / 0.9) - n.gait) * Math.min(1, dt * 8); n.y = n.visualY = S.y; }
function play(t) { const dt = Math.min(0.1, Math.max(0, t - last)); last = t; const on = inShow(t) && !S.halt, D = S.men[0], beat = Math.sin(t * Math.PI / BEAT);
  const d = Math.hypot(p.x - D.x, p.z - D.z), close = Math.abs(p.y - S.y) < 1 && d < 2 && !window.__flight?.on; S.wait = close ? (S.wait || 0) + dt : Math.max(0, (S.wait || 0) - dt); // whoever stands in his way stops the show
  if (S.wait > 3 && !S.halt) { S.halt = true; toast('הקהל קורא לך לפנות את הבמה.'); } else if (S.halt && !close && S.wait < 1.5) S.halt = false;
  dance(D, t, dt, on);
  for (const n of S.men.slice(1)) { const h = n.house.hands, e = Math.min(1, dt * 5), i = n.id % 5, w = n.job === 'pipe' ? (on ? [0.07, 0.37 + 0.012 * beat, -0.3, -0.07, 0.37 - 0.012 * beat, -0.3, 1.1] : REST) : on && Math.floor(t / PHRASE) % 2 ? [0.26, 0.26 + 0.05 * Math.sin(t * 0.9 + i), -0.36, -0.2, 0.0, -0.18, 0.15] : REST; for (let q = 0; q < 7; q++) h[q] = mix(h[q], w[q], e);
    n.house.tilt = on ? 0.03 * beat : 0; n.nod = on && n.job === 'sing' ? 0.05 * Math.sin(t * 3.1 + i) : 0; n.angle += Math.max(-dt * 2, Math.min(dt * 2, turnTo(n.angle, S.face + (n.b > 0 ? -0.25 : 0.25)))); }
  const r = t % ROUND, clap = S.halt || r < DANCE ? 0 : Math.min(1, (r - DANCE) / 1.5) * Math.max(0, Math.min(1, (ROUND - 3 - r) / 3)); window.__audience?.mood(S.id, clap); noise(clap);
  mask ||= makeMask(); pipes ||= makePipes(); wear(mask, D); wear(pipes, on ? S.men[1] : null); }
(window.__frameFX ||= []).push((t, camera) => { if (!S || !window.__peopleRigs || typeof crowd === 'undefined') return; const d = Math.hypot(p.x - S.mid[0], p.z - S.mid[1]), far = d > REACH, on = S.open() && !far;
  if (on !== S.on && (far || window.__arriving || d > 90 || !inView(camera))) on ? enter() : leave(); if (S.on) play(t); });
const inView = (camera) => { const f = camera.getWorldDirection(new THREE.Vector3()), c = camera.position; return [-6, -2, 2, 6].some((b) => { const [x, z] = S.at(S.a[0] + 1.5, b), u = x - c.x, v = z - c.z; return u * f.x + v * f.z > 0.3 * Math.hypot(u, v); }); }; // nobody comes or goes on the boards while one looks at them
})();

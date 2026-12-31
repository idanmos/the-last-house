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
//@include people/audience.js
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
//@include people/pantomime.js

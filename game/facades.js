// Street fronts: every open doorway gets a dressed stone frame, a worn threshold and the things a household keeps outside.
// Four variants, one instanced mesh each, only for the doors near the player. Uses window.__doorways (three_engine.js).
(function () {
'use strict';
const R = 95, phone = matchMedia('(pointer: coarse)').matches; let kits = null, px = 1e9, pz = 1e9, count = 0;
const STONE = [0.46, 0.385, 0.265], DARK = [0.37, 0.305, 0.205], WOOD = [0.20, 0.12, 0.07], CLAY = [0.48, 0.23, 0.12], CREAM = [0.62, 0.50, 0.34], STRAW = [0.50, 0.38, 0.18], LEAF = [0.085, 0.125, 0.04];

function build(THREE) {
  let P, N, C, I;
  const add = (g, c, x = 0, y = 0, z = 0, r = [0, 0, 0]) => {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r)).setPosition(x, y, z); g.applyMatrix4(m); if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    const p = g.attributes.position, n = g.attributes.normal, o = P.length / 3; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(...c); } for (const i of g.index.array) I.push(o + i);
  };
  // a dressed block: slightly bevelled, so the edges catch the light
  const block = (w, h, d, c, x, y, z) => { const b = 0.018, s = new THREE.Shape([[-w / 2 + b, -h / 2 + b], [w / 2 - b, -h / 2 + b], [w / 2 - b, h / 2 - b], [-w / 2 + b, h / 2 - b]].map(q => new THREE.Vector2(...q))); const k = 0.93 + 0.14 * ((x * 7.3 + y * 3.1) % 1 + 1) % 1 * 0.5; add(new THREE.ExtrudeGeometry(s, { depth: d - b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 1 }), c.map(v => v * k), x, y, z); };
  const lathe = (pts, c, x, y, z, n = phone ? 12 : 18) => add(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(...q)), n), c, x, y, z);
  // Judean storage jar, cooking pot, jug, and the lathe-turned stone jar that keeps water pure (John 2:6)
  const storeJar = (x, z, s = 1) => { lathe([[0.02, 0], [0.09, 0.04], [0.15, 0.16], [0.17, 0.34], [0.14, 0.46], [0.06, 0.52], [0.055, 0.58], [0.07, 0.6], [0.05, 0.6], [0.045, 0.5]].map(q => q.map(v => v * s)), CLAY.map(v => v * 1.2), x, 0, z); for (const q of [-1, 1]) add(new THREE.TorusGeometry(0.045 * s, 0.011 * s, 5, 10, Math.PI), CLAY, x + q * 0.135 * s, 0.4 * s, z, [0, 0, q * -1.57]); };
  const jug = (x, z) => lathe([[0.05, 0], [0.1, 0.08], [0.09, 0.17], [0.035, 0.22], [0.045, 0.28], [0.03, 0.28]], CREAM, x, 0, z);
  const stoneJar = (x, z) => lathe([[0.1, 0], [0.12, 0.03], [0.09, 0.08], [0.17, 0.2], [0.2, 0.45], [0.2, 0.56], [0.225, 0.58], [0.225, 0.63], [0.18, 0.63], [0.17, 0.4]], [0.54, 0.49, 0.38], x, 0, z);
  const basket = (x, z) => { lathe([[0.13, 0], [0.18, 0.1], [0.2, 0.2], [0.21, 0.22], [0.18, 0.2], [0.15, 0.1]], STRAW, x, 0, z); for (let i = 0; i < 9; i++) add(new THREE.SphereGeometry(0.045, 6, 5), i % 2 ? [0.34, 0.12, 0.05] : [0.2, 0.22, 0.06], x + Math.cos(i * 2.4) * 0.1 * (i > 1), 0.17 + (i % 3) * 0.02, z + Math.sin(i * 2.4) * 0.1 * (i > 1)); };
  const bench = (x, z) => { block(0.95, 0.09, 0.32, STONE, x, 0.42, z); for (const q of [-0.32, 0.32]) block(0.2, 0.38, 0.27, DARK, x + q, 0.19, z); };
  const vine = x => { const c = new THREE.CatmullRomCurve3([[x, 0, 0.1], [x + 0.05, 0.9, 0.12], [x - 0.04, 1.8, 0.1], [x - 0.3, 2.62, 0.22], [x - 1.1, 2.8, 0.3], [x - 2.0, 2.78, 0.25]].map(q => new THREE.Vector3(...q))); add(new THREE.TubeGeometry(c, 20, 0.022, 5), [0.2, 0.14, 0.09]);
    for (let i = 0; i < (phone ? 60 : 110); i++) { const q = c.getPoint(0.3 + 0.7 * ((i * 0.618) % 1)), a = i * 2.4, s = 0.07 + 0.04 * ((i * 0.37) % 1); const g = new THREE.CircleGeometry(s, 5); add(g, LEAF.map(v => v * (0.8 + 0.9 * ((i * 0.71) % 1))), q.x + Math.cos(a) * 0.12, q.y + Math.sin(a * 1.7) * 0.13, q.z + 0.03 + 0.1 * ((i * 0.29) % 1), [-0.5 + Math.sin(a) * 0.6, Math.cos(a) * 0.7, a]); } };
  const awning = () => { for (const q of [-0.95, 0.95]) add(new THREE.CylinderGeometry(0.03, 0.038, 1.25, 6), WOOD, q, 2.66, 0.55, [1.42, 0, 0]); add(new THREE.CylinderGeometry(0.028, 0.028, 2.1, 6), WOOD, 0, 2.58, 1.12, [0, 0, 1.57]);
    const g = new THREE.PlaneGeometry(2.0, 1.15, 10, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 2 + 0.5, v = p.getY(i) / 1.15 + 0.5; p.setXYZ(i, p.getX(i), 2.6 + v * 0.14 - Math.sin(v * Math.PI) * 0.09 - Math.abs(Math.sin(u * 9.4)) * 0.03, 0.02 + (1 - v) * 1.12); } g.computeVertexNormals(); add(g, [0.52, 0.42, 0.28]); };
  const kit = fn => { P = []; N = []; C = []; I = [];
    for (const q of [-1, 1]) { let y = 0; for (const h of [0.62, 0.44, 0.6, 0.4, 0.38]) { block(h > 0.5 ? 0.34 : 0.24, h - 0.012, 0.075, STONE, q * (0.73 + (h > 0.5 ? 0.17 : 0.12)), y + h / 2, 0); y += h; } } // jambs, long and short work
    block(2.15, 0.36, 0.095, STONE, 0, 2.62, 0); block(2.3, 0.07, 0.15, DARK, 0, 2.84, 0); // lintel and drip course
    block(1.75, 0.07, 0.3, DARK, 0, 0.005, 0); add(new THREE.BoxGeometry(0.022, 0.1, 0.018), WOOD, 0.8, 1.6, 0.095, [0, 0, 0]); // threshold, and a mezuzah on the right post as one enters
    fn(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g; };
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }); mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    { vec3 q = vOccW * 26.0; float g = wN(vec2(q.x + q.z, q.y * 0.7)) * 0.6 + wN(vec2(q.x - q.z, q.y) * 3.1) * 0.4, foot = smoothstep(0.0, 0.5, g); diffuseColor.rgb *= 0.62 + 0.55 * foot * g + 0.12; }`); }; if (window.__weather) window.__weather(mat); if (window.__seeThrough) window.__seeThrough(mat);
  const geos = [kit(() => { bench(1.65, 0.05); storeJar(-1.3, 0.24); jug(-1.62, 0.2); }), kit(() => { awning(); basket(1.3, 0.26); stoneJar(-1.32, 0.26); }), kit(() => { vine(1.2); jug(-1.25, 0.2); }), kit(() => { storeJar(1.28, 0.23); storeJar(1.62, 0.24, 0.85); basket(-1.35, 0.25); })];
  const cap = phone ? 40 : 90;
  return geos.map(g => { const m = new THREE.InstancedMesh(g, mat, cap); m.count = 0; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; window.__scene.add(m); return m; });
}
function place(THREE, list) {
  const M = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3();
  const near = []; for (let i = 0; i < list.length; i++) { const d = (list[i][0] - px) ** 2 + (list[i][2] - pz) ** 2; if (d < R * R) near.push([d, i]); } near.sort((a, b) => a[0] - b[0]);
  for (const k of kits) k.count = 0;
  for (const [, i] of near) { const d = list[i], k = kits[i % 4]; if (k.count >= k.instanceMatrix.count) continue; Z.set(d[5], 0, d[6]).normalize(); X.crossVectors(Y, Z); M.makeBasis(X.multiplyScalar(d[7] / 1.46), new THREE.Vector3(0, d[8] / 2.4, 0), Z.clone()); M.setPosition(d[0] - Z.x * 0.02, d[1], d[2] - Z.z * 0.02); k.setMatrixAt(k.count++, M); }
  for (const k of kits) k.instanceMatrix.needsUpdate = true;
}
(window.__frameFX || (window.__frameFX = [])).push((t, camera, player) => {
  const list = window.__doorways, THREE = window.THREE; if (!list || !list.length && !count || !window.__scene) return;
  if (!kits) kits = build(THREE);
  if (Math.hypot(player.x - px, player.z - pz) < 12 && count === list.length) return;
  px = player.x; pz = player.z; count = list.length; place(THREE, list);
});
window.__facades = () => kits;
})();

// Life on the flat roofs: a parapet round every roof ("make a parapet for thy roof", Deut 22:8) and the things a household keeps up there.
// Reads window.__roofs = [x0, z0, x1, z1, y] (three_engine.js) and draws only what is near the player.
(function () {
'use strict';
const phone = matchMedia('(pointer: coarse)').matches, R = phone ? 110 : 210, NEAR = phone ? 60 : 110;
const CLAY = [0.46, 0.22, 0.12], STONE = [0.50, 0.42, 0.30], WOOD = [0.22, 0.13, 0.075], STRAW = [0.52, 0.40, 0.20], FIG = [0.16, 0.07, 0.06], LINEN = [0.70, 0.63, 0.50], LEAF = [0.10, 0.15, 0.05];
let px = 1e9, pz = 1e9, src = null, wall = null, kits = null;
const rnd = (x, z, k) => { const s = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453; return s - Math.floor(s); };

function build(THREE) {
  let P, N, C, I;
  const add = (g, c, x, y, z, r = [0, 0, 0]) => {
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r)).setPosition(x, y, z));
    const p = g.attributes.position, n = g.attributes.normal, o = P.length / 3, id = g.index ? g.index.array : [...Array(p.count).keys()];
    for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(...c); }
    for (const i of id) I.push(o + i);
  };
  const box = (w, h, d, c, x, y, z, r) => add(new THREE.BoxGeometry(w, h, d), c, x, y, z, r);
  const pole = (r, l, c, x, y, z, rot) => add(new THREE.CylinderGeometry(r, r * 1.1, l, 6), c, x, y, z, rot);
  const jar = (x, z, s) => add(new THREE.LatheGeometry([[0.02, 0], [0.1, 0.05], [0.17, 0.2], [0.17, 0.36], [0.1, 0.5], [0.055, 0.55], [0.07, 0.62], [0.05, 0.62]].map((q) => new THREE.Vector2(q[0] * s, q[1] * s)), phone ? 9 : 14), CLAY.map((v) => v * (0.8 + 0.5 * s)), x, 0, z);
  const cloth = (w, h, c, x, y, z, sag) => { const g = new THREE.PlaneGeometry(w, h, 8, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 7) * sag * (0.6 - p.getY(i) / h)); g.computeVertexNormals(); add(g, c, x, y, z); };
  const kit = (fn) => { P = []; N = []; C = []; I = []; fn(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g; };
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide });
  mat.onBeforeCompile = (sh) => { sh.vertexShader = 'varying vec3 vRp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vRp = position;');
    sh.fragmentShader = 'varying vec3 vRp;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 q = floor(vRp * 60.0); float g = fract(sin(dot(q, vec3(12.9898, 78.233, 37.719))) * 43758.5453), f = clamp(1.4 - length(fwidth(vRp)) * 60.0, 0.0, 1.0); diffuseColor.rgb *= 0.95 + (g - 0.5) * 0.3 * f; diffuseColor.rgb *= 0.72 + 0.28 * smoothstep(0.0, 0.25, vRp.y); }`); };
  if (window.__seeThrough) window.__seeThrough(mat);
  kits = [
    kit(() => { // the stone roller that presses the clay, and the ladder down
      add(new THREE.CylinderGeometry(0.17, 0.17, 0.8, 14), STONE, 0, 0.17, 0, [0, 0, Math.PI / 2]); pole(0.022, 1.3, WOOD, 0.42, 0.42, 0.55, [1.15, 0, 0]); pole(0.022, 1.3, WOOD, -0.42, 0.42, 0.55, [1.15, 0, 0]); pole(0.022, 0.86, WOOD, 0, 0.69, 1.14, [0, 0, Math.PI / 2]);
      jar(1.2, -0.3, 0.8); jar(1.55, 0.05, 1); }),
    kit(() => { // figs and dates drying on reed mats
      for (const [x, c] of [[-0.8, FIG], [0.8, [0.26, 0.11, 0.05]]]) { box(1.35, 0.025, 1.9, STRAW, x, 0.013, 0); for (let i = 0; i < 9; i++) box(1.35, 0.008, 0.02, STRAW.map((v) => v * 0.7), x, 0.03, -0.85 + i * 0.21);
        const n = phone ? 40 : 90; for (let i = 0; i < n; i++) { const a = rnd(i, x, 1), b = rnd(i, x, 2); add(new THREE.IcosahedronGeometry(0.034, 0), c.map((v) => v * (0.7 + 0.8 * rnd(i, x, 3))), x + (a - 0.5) * 1.15, 0.045, (b - 0.5) * 1.65); } } }),
    kit(() => { // washing on a line
      for (const s of [-1.6, 1.6]) pole(0.035, 1.9, WOOD, s, 0.95, 0); pole(0.008, 3.2, STRAW, 0, 1.82, 0, [0, 0, Math.PI / 2]);
      cloth(0.95, 1.15, LINEN, -0.95, 1.24, 0, 0.05); cloth(0.7, 0.8, [0.24, 0.30, 0.36], 0.05, 1.42, 0.01, 0.04); cloth(0.8, 1.05, [0.42, 0.18, 0.10], 0.95, 1.29, 0, 0.05); }),
    kit(() => { // the summer booth where people sleep and pray in the heat (Acts 10:9)
      for (const x of [-1.1, 1.1]) for (const z of [-0.9, 0.9]) pole(0.05, 2, WOOD, x, 1, z);
      for (const z of [-0.9, 0.9]) pole(0.04, 2.5, WOOD, 0, 1.98, z, [0, 0, Math.PI / 2]);
      for (let i = 0; i < 26; i++) pole(0.028, 2.3 + 0.3 * rnd(i, 1, 1), STRAW.map((v) => v * (0.65 + 0.5 * rnd(i, 2, 1))), -1.2 + i * 0.096, 2.04 + 0.03 * rnd(i, 3, 1), 0, [Math.PI / 2, 0, 0.06 * (rnd(i, 4, 1) - 0.5)]);
      box(1.7, 0.07, 0.8, [0.38, 0.16, 0.10], 0, 0.04, -0.3); box(0.35, 0.13, 0.7, LINEN, -0.65, 0.12, -0.3); jar(0.85, 0.5, 0.7); }),
    kit(() => { // firewood, baskets, and flax laid out to dry (Josh 2:6)
      for (let i = 0; i < 18; i++) pole(0.035 + 0.02 * rnd(i, 1, 2), 0.9, WOOD.map((v) => v * (0.8 + 0.7 * rnd(i, 2, 2))), -0.9 + (i % 6) * 0.1, 0.05 + Math.floor(i / 6) * 0.09, 0, [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 9; i++) add(new THREE.ConeGeometry(0.1, 0.85, 6), [0.44, 0.38, 0.19].map((v) => v * (0.8 + 0.4 * rnd(i, 3, 2))), 0.35 + (i % 5) * 0.24, 0.09 + 0.1 * (i > 4), 0.1, [1.5, 0, 0.1 * (rnd(i, 4, 2) - 0.5)]);
      add(new THREE.CylinderGeometry(0.24, 0.17, 0.3, 12, 1, true), STRAW, -0.3, 0.15, 0.85); }),
    kit(() => { // herbs in broken jars
      for (const [x, z, s] of [[-0.6, 0, 1], [0, 0.15, 0.8], [0.55, -0.05, 1.1]]) { add(new THREE.CylinderGeometry(0.19 * s, 0.13 * s, 0.32 * s, 11), CLAY, x, 0.16 * s, z); const n = phone ? 26 : 55; for (let i = 0; i < n; i++) { const a = i * 2.4, r = 0.24 * s * Math.sqrt(rnd(i, x, 5)); add(new THREE.CircleGeometry(0.055 * s, 4), LEAF.map((v) => v * (0.7 + 1.3 * rnd(i, x, 6))), x + Math.cos(a) * r, 0.33 * s + 0.3 * s * rnd(i, x, 7), z + Math.sin(a) * r, [rnd(i, x, 8) * 3, a, 0]); } } }),
  ].map((g) => { const m = new THREE.InstancedMesh(g, mat, phone ? 26 : 70); m.count = 0; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; window.__scene.add(m); return m; });

  // a hand-built wall top: uneven along its length
  const g = new THREE.BoxGeometry(1, 1, 1, phone ? 4 : 8, 1, 1), p = g.attributes.position; g.translate(0, 0.5, 0);
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.9) p.setY(i, 1 - 0.14 * rnd(Math.round(p.getX(i) * 8), 1, 9));
  g.computeVertexNormals(); g.deleteAttribute('uv');
  const wm = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.52, 0.43, 0.30), roughness: 0.93 }); window.__seeThrough(wm); window.__weather(wm, true);
  wall = new THREE.InstancedMesh(g, wm, phone ? 700 : 3200); wall.count = 0; wall.frustumCulled = false; wall.castShadow = wall.receiveShadow = true; window.__scene.add(wall);
}

function place(THREE, roofs) {
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), S = new THREE.Vector3(), V = new THREE.Vector3();
  const near = roofs.map((r) => [Math.max(r[0] - px, px - r[2], 0) ** 2 + Math.max(r[1] - pz, pz - r[3], 0) ** 2, r]).filter((q) => q[0] < R * R).sort((a, b) => a[0] - b[0]);
  let n = 0; for (const k of kits) k.count = 0;
  for (const [d2, [x0, z0, x1, z1, y]] of near) {
    const over = near.filter(([, r]) => r[4] > y + 0.3 && r[0] < x1 && r[2] > x0 && r[1] < z1 && r[3] > z0).map((q) => q[1]); // upper rooms and neighbours standing on this roof
    if (over.some((r) => r[0] < x0 + 0.5 && r[2] > x1 - 0.5 && r[1] < z0 + 0.5 && r[3] > z1 - 0.5)) continue; // a slab under another one
    const w = x1 - x0, d = z1 - z0, h = 0.72 + 0.2 * rnd(x0, z0, 1), t = 0.26;
    if (n + 4 <= wall.instanceMatrix.count) for (const [x, z, l, a] of [[(x0 + x1) / 2, z0 + t / 2 + 0.03, w - 0.06, 0], [(x0 + x1) / 2, z1 - t / 2 - 0.03, w - 0.06, 0], [x0 + t / 2 + 0.03, (z0 + z1) / 2, d - 2 * t - 0.06, Math.PI / 2], [x1 - t / 2 - 0.03, (z0 + z1) / 2, d - 2 * t - 0.06, Math.PI / 2]])
      wall.setMatrixAt(n++, M.compose(V.set(x, y - 0.03, z), Q.setFromAxisAngle(Y, a), S.set(l, h, t)));
    if (d2 > NEAR * NEAR || w < 4.4 || d < 4.4) continue;
    for (let j = 0, want = w * d > 90 ? 3 : 2, put = []; j < 9 && put.length < want; j++) { // free spots, clear of the upper room
      const x = x0 + 2 + (w - 4) * rnd(x0, z0, 10 + j), z = z0 + 2 + (d - 4) * rnd(x0, z0, 30 + j);
      if (over.some((r) => x > r[0] - 1.9 && x < r[2] + 1.9 && z > r[1] - 1.9 && z < r[3] + 1.9) || put.some((q) => Math.hypot(q[0] - x, q[1] - z) < 3.6)) continue;
      const k = kits[Math.floor(rnd(x0, z0, 50 + j) * 6) % 6]; if (k.count >= k.instanceMatrix.count) continue; put.push([x, z]);
      k.setMatrixAt(k.count++, M.compose(V.set(x, y, z), Q.setFromAxisAngle(Y, Math.floor(rnd(x0, z0, 70 + j) * 4) * Math.PI / 2 + 0.2 * (rnd(x0, z0, 90 + j) - 0.5)), S.setScalar(1)));
    }
  }
  wall.count = n; wall.instanceMatrix.needsUpdate = true; for (const k of kits) k.instanceMatrix.needsUpdate = true; window.__ground.many('roof goods', kits);
}

(window.__frameFX || (window.__frameFX = [])).push((t, camera, player) => {
  const roofs = window.__roofs, THREE = window.THREE; if (!roofs || !roofs.length || !window.__scene || !window.__weather) return;
  if (!wall) build(THREE);
  if (roofs === src && Math.hypot(player.x - px, player.z - pz) < 15) return;
  px = player.x; pz = player.z; src = roofs; place(THREE, roofs);
});
window.__roofLife = () => [wall && wall.count, kits && kits.map((k) => k.count)];
})();

// Fire: every lamp, torch and altar flame is one soft card that turns to the camera, with noise-driven tongues.
// street.js burning() pushes x, y, z, scale, phase into window.__flames each frame.
(function () {
'use strict';
const list = [], CAP = 160; let mesh = null;
function make(THREE) {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.attributes.position = q.attributes.position; g.attributes.uv = q.attributes.uv;
  g.setAttribute('aF', new THREE.InstancedBufferAttribute(new Float32Array(CAP * 4), 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(CAP), 1).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = 0;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uWind: { value: 0 }, uDay: { value: 1 } },
    vertexShader: `attribute vec4 aF; attribute float aP; varying vec2 vU; varying float vP; uniform float uT, uWind;
      void main(){ vU = uv; vP = aP; float h = uv.y; vec3 r = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]));
        vec3 w = aF.xyz + r * position.x * aF.w * 0.62 + vec3(0.0, (h - 0.06) * aF.w * 0.98, 0.0); w += r * h * h * aF.w * (0.10 * sin(uT * 5.3 + aP * 9.0) + 0.05 * sin(uT * 11.0 + aP) + uWind * 0.12);
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: `varying vec2 vU; varying float vP; uniform float uT, uDay;
      float h1(vec2 p){ vec3 q = fract(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float n1(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1.0, 0.0)), f.x), mix(h1(i + vec2(0.0, 1.0)), h1(i + 1.0), f.x), f.y); }
      void main(){ float y = vU.y, s = uT * 1.9; vec2 q = vec2(vU.x * 3.2 + vP * 17.0, y * 2.4 - s);
        float n = n1(q) * 0.6 + n1(q * 2.3 + 5.0) * 0.4 - 0.5, x = (vU.x - 0.5) * 2.0 + n * 0.75 * y;
        float w = 0.52 * pow(clamp(y * 5.0, 0.0, 1.0), 0.5) * pow(clamp(1.0 - y * (0.98 + 0.5 * n), 0.0, 1.0), 0.75);
        float d = 1.0 - abs(x) / max(w, 1e-3), body = smoothstep(0.0, 0.5, d); if (body < 0.03) discard;
        float core = smoothstep(0.25, 1.0, d) * (1.0 - smoothstep(0.25, 0.85, y));
        vec3 c = mix(vec3(1.3, 0.16, 0.01), vec3(1.9, 0.56, 0.04), smoothstep(0.05, 0.6, d)); c = mix(c, vec3(2.4, 1.35, 0.3), core); c = mix(c, c * vec3(0.35, 0.5, 1.6), (1.0 - smoothstep(0.03, 0.12, y)) * 0.6);
        gl_FragColor = vec4(c * body * mix(1.0, 0.55, uDay), body * mix(0.55, 0.25, uDay)); }` });
  mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 5; window.__scene.add(mesh); window.__flames = list; // only once the engine runs; the fallback renderer keeps its own flames
}
(window.__frameFX || (window.__frameFX = [])).push((t, camera, player, dayness) => {
  const THREE = window.THREE; if (!THREE || !window.__scene) return; if (!mesh) make(THREE);
  const n = Math.min(CAP, list.length / 5), F = mesh.geometry.attributes.aF, P = mesh.geometry.attributes.aP;
  for (let i = 0; i < n; i++) { F.array[i * 4] = list[i * 5]; F.array[i * 4 + 1] = list[i * 5 + 1]; F.array[i * 4 + 2] = list[i * 5 + 2]; F.array[i * 4 + 3] = list[i * 5 + 3]; P.array[i] = list[i * 5 + 4] % 7; }
  mesh.geometry.instanceCount = n; mesh.visible = n > 0; F.needsUpdate = P.needsUpdate = n > 0; list.length = 0;
  const u = mesh.material.uniforms; u.uT.value = t % 1000; u.uDay.value = dayness; u.uWind.value = Math.min(2, (window.__wind ? window.__wind.speed : 0) * 0.3);
});
})();

// Stone by stone: near the player every block painted in the wall photographs gets a real body, exactly where the
// photograph shows it, so nothing changes at the edge of the circle but the relief. No download: the stones are read
// from the wall quads of the loaded city cells. The circle and the number of stones follow window.__detail.
(function () {
'use strict';
const phone = matchMedia('(pointer: coarse)').matches;
// Stones in the two photographs, in 1536ths of the picture: rows as [top, bottom, cuts...], from the top; the last stone runs on into the first
const HOUSE = [[16, 253, 37, 354, 633, 988, 1310], [253, 490, 457, 1180, 1498], [490, 728, 211, 488, 766, 1033, 1414], [728, 964, 197, 541, 663, 961, 1388], [964, 1146, 22, 302, 626, 884, 1131], [1146, 1321, 187, 528, 637, 1248], [1321, 1552, 265, 771, 1113, 1382]];
const ASHLAR = [[-10, 304, 297, 752, 1205], [304, 614, 65, 524, 975], [614, 921, 265, 412, 870, 1335], [921, 1226, 173, 533, 720, 1110], [1226, 1526, 5, 450, 906]];
const cutUp = rows => rows.flatMap(([t, b, ...x]) => x.map((u, i) => [u / 1536, (i + 1 < x.length ? x[i + 1] : x[0] + 1536) / 1536, 1 - b / 1536, 1 - t / 1536]));
const KIND = { 2: { real: 3, stones: cutUp(HOUSE), rings: 3 }, 3: { real: 5.4, stones: cutUp(ASHLAR), rings: 4 } };
const hash = (a, b, c) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };

// Upright rectangles of one material in a city cell: [x, z of the left end seen from outside, dx, dz, length, bottom, top, nx, nz, lower and upper colour, ground]
function walls(b) {
  if (b.walls) return b.walls;
  const out = b.walls = [], p = b.pos, seen = new Set();
  for (let i = 0; i + 17 < p.length; i += 18) {
    const n = i / 3 * 4; if (Math.abs(b.norm[n + 1]) > 14) continue;
    let y0 = 1e9, y1 = -1e9; for (let k = 1; k < 18; k += 3) { y0 = Math.min(y0, p[i + k]); y1 = Math.max(y1, p[i + k]); }
    if (y1 - y0 < 0.4) continue;
    let nx = b.norm[n] / 127, nz = b.norm[n + 2] / 127; const l = Math.hypot(nx, nz); nx /= l; nz /= l;
    const dx = nz, dz = -nx; let s0 = 1e9, s1 = -1e9, x = 0, z = 0, lo = 0, hi = 0, flat = true;
    for (let k = 0; k < 18; k += 3) { const s = p[i + k] * dx + p[i + k + 2] * dz, y = p[i + k + 1]; if (s < s0) { s0 = s; x = p[i + k]; z = p[i + k + 2]; } s1 = Math.max(s1, s); if (y - y0 > 0.02 && y1 - y > 0.02) flat = false; if (y - y0 < 0.02) lo = i + k; else hi = i + k; }
    if (!flat || s1 - s0 < 0.4) continue;
    const key = [x, z, y0, y1, s1 - s0, nx, nz].map(q => q.toFixed(1)).join(); if (seen.has(key)) continue; seen.add(key);
    const w = s1 - s0, c = [lo, hi].map(k => [0, 1, 2].map(j => b.col[k / 3 * 4 + j])), g = [0.02, 0.5, 0.98].map(t => height(x + dx * w * t + nx * 0.4, z + dz * w * t + nz * 0.4));
    if (Math.max(...g) - 0.5 < y1) out.push([x, z, dx, dz, w, y0, y1, nx, nz, c[0], c[1], g]);
  }
  return out;
}

const VERT = `attribute vec4 aP, aS; uniform float uR;
  float sH(vec2 p){ vec3 q = fract(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float sN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(sH(i), sH(i + vec2(1.0, 0.0)), f.x), mix(sH(i + vec2(0.0, 1.0)), sH(i + 1.0), f.x), f.y); }
  // the same plaster as on the wall itself (weather() in three_engine.js): no stones stand in front of it
  float limed(vec3 q){ vec2 e = vec2(q.x + q.z, q.y); vec2 tb = max(abs(q.xz - vec2(-57.0, -32.0)) - vec2(233.0, 153.0), 0.0); float fresh = (1.0 - smoothstep(0.0, 14.0, length(tb))) * step(-4.0, q.y);
    float lot = sN(q.xz * 0.05 + 21.0), wear = sN(e * 0.55 + 2.0) * 0.6 + sN(e * 2.3) * 0.28 + sN(e * 9.0) * 0.12;
    return smoothstep(0.0, 0.035, lot * 1.25 - 0.3 - wear * 0.85) * (1.0 - fresh) * step(1.0, max(abs(q.x + 115.0) / 60.0, abs(q.z + 320.0) / 85.0)); }
  `;
function make(THREE, id) {
  const K = KIND[id], n = K.rings, P = [], I = [], cap = phone ? 12000 : 24000;
  for (let r = 0; r < n; r++) for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 1]]) P.push(x, y, r);
  for (let r = 0; r + 1 < n; r++) for (let k = 0; k < 4; k++) { const a = r * 4 + k, b = r * 4 + (k + 1) % 4; I.push(a, b, b + 4, a, b + 4, a + 4); }
  const e = (n - 1) * 4; I.push(e, e + 1, e + 2, e, e + 2, e + 3);
  const g = new THREE.InstancedBufferGeometry(); g.setIndex(I); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 8), 2));
  g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4)); g.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4)); g.setAttribute('color', new THREE.InstancedBufferAttribute(new Uint8Array(cap * 4), 4, true));
  for (const k of ['aP', 'aS', 'color']) g.attributes[k].setUsage(THREE.DynamicDrawUsage); g.instanceCount = 0;
  const src = window.__matLib.get(+id), mat = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, roughness: src.roughness }), uR = { value: 20 };
  mat.onBeforeCompile = sh => {
    sh.uniforms.uR = uR;
    sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = clamp(diffuseColor.rgb, 0.0, 1.0);'); // thin edges push colours out of range under multisampling
    sh.vertexShader = VERT + sh.vertexShader
      .replace('#include <uv_vertex>', `float ring = position.z, wide = aS.x, tall = aS.y, seed = aP.w; vec3 N = vec3(aS.z, 0.0, aS.w), X = vec3(aS.w, 0.0, -aS.z);
        vec3 mid = aP.xyz + X * wide * 0.5 + vec3(0.0, tall * 0.5, 0.0); float near = 1.0 - smoothstep(uR * 0.6, uR * 0.95, distance(mid, cameraPosition));
        float s1 = fract(seed * 7.13), s2 = fract(seed * 13.7), s3 = fract(seed * 23.1);
        ${n === 3 ? `float inset = ring < 0.5 ? 0.0 : ring < 1.5 ? 0.02 : 0.02 + 0.2 * min(wide, tall), lift = ring < 0.5 ? 0.0 : (ring < 1.5 ? 0.016 : 0.022 + 0.022 * s2) + 0.02 * s1, side = ring < 0.5 ? 1.3 : ring < 1.5 ? 0.55 : 0.12, dim = ring < 0.5 ? 0.34 : ring < 1.5 ? 0.92 : 1.0;`
          : `float inset = ring < 0.5 ? 0.0 : ring < 1.5 ? 0.007 : ring < 2.5 ? 0.085 : 0.115, lift = ring < 0.5 ? 0.0 : ring < 2.5 ? 0.010 + 0.006 * s1 : 0.032 + 0.016 * s2, side = ring < 0.5 ? 1.6 : ring < 1.5 ? 0.0 : ring < 2.5 ? 0.45 : 0.2, dim = ring < 0.5 ? 0.45 : ring < 2.5 ? 0.95 : 1.0;`}
        vec2 at = position.xy * vec2(wide, tall), out2 = position.xy * 2.0 - 1.0; inset = min(inset, 0.42 * min(wide, tall)); at -= out2 * inset * near; if (ring > 0.5) lift += ((position.x - 0.5) * (s3 - 0.5) + (position.y - 0.5) * (s1 - 0.5)) * 0.012;
        vec3 here = aP.xyz + X * at.x + vec3(0.0, at.y, 0.0) + N * lift * near;
        #ifdef USE_MAP
          vMapUv = vec2(abs(aS.z) > abs(aS.w) ? here.z : here.x, here.y) / ${K.real.toFixed(3)};
        #endif
        #ifdef USE_NORMALMAP
          vNormalMapUv = vMapUv;
        #endif
        #ifdef USE_ROUGHNESSMAP
          vRoughnessMapUv = vMapUv;
        #endif`)
      .replace('#include <color_vertex>', '#include <color_vertex>\n vColor.rgb *= mix(1.0, dim, near) * mix(vec3(1.0), vec3(0.88, 0.87, 0.85) + vec3(0.24, 0.25, 0.28) * s2 + vec3(0.05, 0.0, -0.05) * (s3 - 0.5), near);')
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(N + (X * out2.x + vec3(0.0, out2.y, 0.0)) * side * near + (X * (s1 - 0.5) + vec3(0.0, s2 - 0.5, 0.0)) * 0.1 * near);')
      .replace('#include <begin_vertex>', `vec3 transformed = here;
 if (near < 0.03${id == 2 ? ' || limed(mid) > 0.5' : ''}) transformed = aP.xyz;`);
  };
  mat.customProgramCacheKey = () => 'stones' + id; window.__weather(mat, false); window.__seeThrough(mat);
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.receiveShadow = true; m.matrixAutoUpdate = false; window.__scene.add(m);
  return { id: +id, K, g, m, mat, src, uR, cap };
}
let sets = null, px = 1e9, pz = 1e9, pd = -1, cells = 0, wait = 0;
function lay(s, list, x, y, z, R, max) {
  const A = s.g.attributes, P = A.aP.array, S = A.aS.array, C = A.color.array, T = s.K.real; let n = 0;
  for (const [far, w] of list) {
    if (far > R) break;
    const [wx, wz, dx, dz, len, y0, y1, nx, nz, lo, hi, g] = w, side = Math.abs(nx) > Math.abs(nz), a = side ? wz : wx, k = side ? dz : dx; // the photograph runs along world x or z
    // only the part of a long wall inside the circle
    const m = (x - wx) * dx + (z - wz) * dz, d = Math.hypot((x - wx) * nx + (z - wz) * nz, 0), h = Math.sqrt(Math.max(0, R * R - d * d)), f0 = Math.max(0, m - h), f1 = Math.min(len, m + h); if (f1 <= f0) continue;
    const base = Math.max(y0, Math.min(...g) - 0.3, y - R), top = Math.min(y1, y + R), u0 = Math.min(a + k * f0, a + k * f1) / T, u1 = Math.max(a + k * f0, a + k * f1) / T;
    for (let j = Math.floor(base / T) - 1; j <= top / T; j++) for (let i = Math.floor(u0) - 1; i <= u1; i++) for (const q of s.K.stones) {
      const b = Math.max(base, (j + q[2]) * T), t = Math.min(top, (j + q[3]) * T); if (t - b < 0.05) continue;
      let l = ((i + q[0]) * T - a) / k, r = ((i + q[1]) * T - a) / k; if (l > r) [l, r] = [r, l]; l = Math.max(l, f0); r = Math.min(r, f1); if (r - l < 0.05) continue;
      const v = (l + r) / 2 / len, ground = v < 0.5 ? g[0] + (g[1] - g[0]) * v * 2 : g[1] + (g[2] - g[1]) * (v * 2 - 1); if (t < ground - 0.25) continue;
      if (n >= max) return n;
      const o = n++ * 4, c = Math.min(1, Math.max(0, ((b + t) / 2 - y0) / (y1 - y0)));
      P[o] = wx + dx * l; P[o + 1] = b; P[o + 2] = wz + dz * l; P[o + 3] = 0.01 + 0.98 * hash(i + q[0], j + q[2], wx + wz); S[o] = r - l; S[o + 1] = t - b; S[o + 2] = nx; S[o + 3] = nz;
      for (let e = 0; e < 3; e++) C[o + e] = lo[e] + (hi[e] - lo[e]) * c; C[o + 3] = 255;
    }
  }
  return n;
}
(window.__frameFX || (window.__frameFX = [])).push((t, camera, player) => {
  const THREE = window.THREE, all = window.__cells; if (!all || !all.size || !window.__scene || !window.__matLib) return;
  if (!sets) sets = [2, 3].map(id => make(THREE, id));
  for (const s of sets) for (const k of ['map', 'normalMap', 'roughnessMap']) if (s.src.bumpMap === null && s.mat[k] !== s.src[k] && s.src[k]) { s.mat[k] = s.src[k]; s.mat.roughness = s.src.roughness; s.mat.normalScale.copy(s.src.normalScale); s.mat.needsUpdate = true; }
  const detail = window.__detail ?? 1, on = window.__stones !== false && detail > 0.12 && player.x > -940 && player.x < 326 && player.z > -981 && player.z < 1552;
  for (const s of sets) s.m.visible = on && !!s.mat.map && s.g.instanceCount > 0;
  if (!on || wait-- > 0) return;
  if (Math.hypot(player.x - px, player.z - pz) < 3 && Math.abs(detail - pd) < 0.08 && cells === all.size) return;
  px = player.x; pz = player.z; pd = detail; cells = all.size; wait = 6;
  let far = phone ? 20 + 26 * detail : 60; if (window.__avenue?.on) far = __avenue.reach(px, pz, player.y, far);
  for (const s of sets) {
    const list = [], max = Math.round(s.cap * (phone ? 0.2 + 0.8 * detail : 1)), R = far;
    for (const [cell, e] of all) { if (cell.X < px - R || cell.x > px + R || cell.Z < pz - R || cell.z > pz + R) continue; const b = e.buckets.get(s.id); if (!b) continue;
      for (const w of walls(b)) { const f = (px - w[0]) * w[7] + (pz - w[1]) * w[8]; if (f < -4 || f > R) continue; const m = Math.min(w[4], Math.max(0, (px - w[0]) * w[2] + (pz - w[1]) * w[3])), d = Math.hypot(w[0] + w[2] * m - px, w[1] + w[3] * m - pz); if (d < R) list.push([d, w]); } }
    list.sort((a, b) => a[0] - b[0]);
    let r = R, n = lay(s, list, px, player.y + 2, pz, r, max); while (n >= max && r > 8) n = lay(s, list, px, player.y + 2, pz, r *= 0.85, max); // too many stones here: a smaller circle
    s.uR.value = r; s.g.instanceCount = n;
    for (const k of ['aP', 'aS', 'color']) { const a = s.g.attributes[k]; a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true; }
  }
});
window.__stoneSets = () => sets;
})();

// ---------- the trees of the city and the Mount of Olives ----------
// The same modelled olives, carobs and terebinths as in the open land, on the spots of the old faceted ones (list in three_engine.js).
(function () {
'use strict';
// LOD pools rewrite a contiguous prefix each time. Never transfer the unused
// capacity, and replace pending ranges if a mesh was culled before upload.
function publishInstances(mesh, count, extra) {
  mesh.count = count;
  mesh.visible = count > 0;
  if (!count) return;
  const update = attribute => {
    attribute.clearUpdateRanges();
    attribute.addUpdateRange(0, count * attribute.itemSize);
    attribute.needsUpdate = true;
  };
  update(mesh.instanceMatrix);
  if (mesh.instanceColor) update(mesh.instanceColor);
  if (extra) update(extra);
}
const L = window.__cityTrees, phone = matchMedia('(pointer: coarse)').matches; let grp = null, sets = null, at = [1e9, 0], was = -1, planned = '';
function plan(THREE) {
  const G = window.__trees, size = G.vegGeo.map((v) => v.map((g) => { g.computeBoundingBox(); return g.boundingBox.max.y; })), up = new THREE.Vector3(0, 1, 0), by = new Map(), O = window.__outskirts, trunks = [];
  const put = (x, y, z, kind, v, k, turn) => { const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y - 0.05, z), new THREE.Quaternion().setFromAxisAngle(up, turn), new THREE.Vector3(k, k, k)), key = kind * 3 + v; if (!by.has(key)) by.set(key, []); by.get(key).push({ x, z, m }); };
  for (let i = 0; i < L.length; i += 3) {
    const x = L[i] / 10, z = L[i + 1] / 10, h = L[i + 2] / 10, n = (L[i] * 7 + L[i + 1] * 13 >>> 0), kind = h > 0 ? 0 : n % 2 ? 4 : 5, v = n % 3, k = Math.max(0.7, Math.min(1.5, Math.abs(h) * 1.05 / size[kind][v]));
    if (O && O.open(x, z)) { if (!O.free(x, z) || O.blocked(x, z, 2)) continue; trunks.push([x, z, k]); } // outside the walls: not in a tomb's court, a garden or a road
    put(x, height(x, z), z, kind, v, k, n % 628 / 100); }
  for (const t of O ? O.orchard : []) put(t.x, t.y, t.z, t.kind, t.v, t.s, t.x * 7 % 6.28); // the gardens round the city (land/outskirts.js)
  if (window.__way) __way.things('city trees', trunks.map(([x, z, k]) => ({ shape: __way.disc(0.3 * k), x, y: height(x, z), z })));
  grp = new THREE.Group(); grp.name = 'city trees'; sets = [];
  for (const [key, list] of by) [G.vegGeo, G.vegLow, G.vegFar].forEach((S, lod) => { const im = G.white(new THREE.InstancedMesh(S[key / 3 | 0][key % 3], G.vegMats, list.length)); im.castShadow = lod < 2; im.receiveShadow = true; im.frustumCulled = false; im.count = 0; grp.add(im); sets.push({ im, list, lod }); });
  window.__scene.add(grp);
}
(window.__frameFX ||= []).push(() => {
  const THREE = window.THREE; if (!THREE || !window.__scene || !window.__trees || typeof p === 'undefined') return;
  const O = window.__outskirts, now = O ? O.started + ' ' + O.orchard.length : ''; if (now !== planned) { if (grp) { grp.removeFromParent(); for (const s of sets) s.im.dispose(); grp = null; at = [1e9, 0]; } planned = now; }
  if (!grp) plan(THREE); else if (grp.parent !== window.__scene) window.__scene.add(grp);
  const d = window.__detail ?? 1; if (Math.hypot(p.x - at[0], p.z - at[1]) < 8 && Math.abs(d - was) < 0.15) return; at = [p.x, p.z]; was = d;
  const near = phone ? 25 + 40 * d : 150, mid = phone ? 130 + 150 * d : 700, band = [[0, near], [near, mid], [mid, phone ? 1500 : 2600]];
  for (const s of sets) { let n = 0; for (const t of s.list) { const q = Math.hypot(t.x - p.x, t.z - p.z); if (q >= band[s.lod][0] && q < band[s.lod][1]) s.im.setMatrixAt(n++, t.m); } publishInstances(s.im, n); }
});
})();

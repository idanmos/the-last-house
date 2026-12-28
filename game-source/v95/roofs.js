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
  wall.count = n; wall.instanceMatrix.needsUpdate = true; for (const k of kits) k.instanceMatrix.needsUpdate = true;
}

(window.__frameFX || (window.__frameFX = [])).push((t, camera, player) => {
  const roofs = window.__roofs, THREE = window.THREE; if (!roofs || !roofs.length || !window.__scene || !window.__weather) return;
  if (!wall) build(THREE);
  if (roofs === src && Math.hypot(player.x - px, player.z - pz) < 15) return;
  px = player.x; pz = player.z; src = roofs; place(THREE, roofs);
});
window.__roofLife = () => [wall && wall.count, kits && kits.map((k) => k.count)];
})();

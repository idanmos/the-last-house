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
  const list = window.__doorways, THREE = window.THREE; if (!list || !list.length || !window.__scene) return;
  if (!kits) kits = build(THREE);
  if (Math.hypot(player.x - px, player.z - pz) < 12 && count === list.length) return;
  px = player.x; pz = player.z; count = list.length; place(THREE, list);
});
window.__facades = () => kits;
})();

// The open country and its villages: grass and flowers underfoot by the season, trodden paths between the houses,
// and what a farming household keeps in its yard. Reads window.__regions, __villageKit[id].comps (three_engine.js), cal, crowd.
(function () {
'use strict';
const phone = matchMedia('(pointer: coarse)').matches, fx = window.__frameFX || (window.__frameFX = []);
const hash = (x, z) => { const h = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return h - Math.floor(h); };
const inCityBox = (x, z) => x < 335 && x > -945 && z < 1555 && z > -985;
// how dry the wild grass is, by Hebrew month (0 Nisan): green after the rains, straw from Sivan to the first rain
const DRY = [0.12, 0.5, 0.8, 1, 1, 1, 1, 0.92, 0.55, 0.2, 0.05, 0.03, 0.05], dryness = () => typeof cal !== 'undefined' ? DRY[cal.m] ?? 0.5 : 0.5;
window.__veg = window.__veg || { value: 0.5 }; // the ground shader reads it

// ---------- grass, thistles and spring flowers round the player ----------
const R = phone ? 13 : 24, STEP = phone ? 0.55 : 0.44, CAP = phone ? 1300 : 4600; let grass = null, U = null, at = null;
function buildGrass(THREE) {
  const pos = [], uv = [], idx = [];
  for (let k = 0; k < 11; k++) { const a = k * 2.4, r = 0.015 + 0.10 * ((k * 0.37) % 1), h = 0.55 + 0.45 * ((k * 0.53) % 1), ox = Math.cos(a) * r, oz = Math.sin(a) * r, lx = Math.cos(a) * 0.34 * h, lz = Math.sin(a) * 0.34 * h, sx = -Math.sin(a) * 0.011, sz = Math.cos(a) * 0.011, b = pos.length / 3;
    for (const [t, w] of [[0, 1], [0.55, 0.8]]) for (const s of [-1, 1]) { pos.push(ox + lx * t * t + sx * w * s, h * t, oz + lz * t * t + sz * w * s); uv.push(k / 11, t); }
    pos.push(ox + lx, h * 0.96, oz + lz); uv.push(k / 11, 1); idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2, b + 2, b + 3, b + 4); }
  for (let k = 0; k < 3; k++) { const a = k * 2.1 + 0.5, x = Math.cos(a) * 0.09, z = Math.sin(a) * 0.09, y = 0.85 + 0.1 * k, b = pos.length / 3; for (let j = 0; j < 4; j++) { const q = j * 1.571 + a; pos.push(x + Math.cos(q) * 0.04, y + 0.012 * (j % 2), z + Math.sin(q) * 0.04); uv.push(2 + k, 1); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); } // flower heads
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.setAttribute('inst', new THREE.InstancedBufferAttribute(new Float32Array(CAP * 4), 4).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = 0;
  U = { uT: { value: 0 }, uR: { value: R }, uMe: { value: new THREE.Vector3() }, uWind: { value: new THREE.Vector3(0, 0, 1) }, uDry: { value: 0.5 }, uSun: { value: new THREE.Color() }, uSky: { value: new THREE.Color() } };
  const m = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide,
    vertexShader: `attribute vec4 inst; uniform float uT, uR, uDry; uniform vec3 uMe, uWind, uSun, uSky; varying vec3 vC;
      void main(){ float s = fract(inst.w), kind = floor(inst.w), a = s * 43.0, d = distance(inst.xz, uMe.xz), t = min(uv.y, 1.0), head = step(1.5, uv.x), thistle = step(0.5, kind) * step(kind, 1.5), bloom = step(1.5, kind) * (1.0 - smoothstep(0.35, 0.75, uDry));
        float size = (0.24 + 0.32 * s + 0.26 * thistle) * smoothstep(uR, uR * 0.72, d) * mix(1.0, 0.8, uDry); vec3 p = position; p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz * (1.0 - 0.45 * thistle); p *= size * vec3(1.35, 1.0, 1.35);
        if (head > 0.5 && bloom + thistle < 0.5) p = vec3(0.0); if (head > 0.5) p.xz *= mix(1.0, 0.55, thistle);
        float gust = 0.5 + 0.5 * sin(dot(inst.xz, uWind.xz) * 0.7 - uT * 2.1 + s * 3.0); vec2 away = inst.xz - uMe.xz; float pd = length(away); vec2 off = uWind.xz * uWind.y * gust * 0.05 + (pd > 0.01 ? away / pd : vec2(0.0)) * (1.0 - smoothstep(0.1, 0.65, pd)) * 0.16;
        p.xz += off * t * t; p.y -= dot(off, off) * t;
        vec3 green = mix(vec3(0.10, 0.17, 0.035), vec3(0.20, 0.26, 0.07), s), straw = mix(vec3(0.42, 0.32, 0.13), vec3(0.58, 0.47, 0.24), s); float dry = clamp(uDry + (s - 0.5) * 0.55 + thistle * 0.2, 0.0, 1.0);
        vec3 c = mix(green, straw, dry * (0.55 + 0.45 * t)); if (head > 0.5) c = thistle > 0.5 ? mix(vec3(0.33, 0.17, 0.42), vec3(0.45, 0.36, 0.2), uDry) : s < 0.45 ? vec3(0.62, 0.04, 0.02) : s < 0.75 ? vec3(0.72, 0.55, 0.06) : vec3(0.75, 0.72, 0.66); // anemone, crown daisy, chamomile
        vC = c * (uSun * (0.55 + 0.45 * t) + uSky) * (0.42 + 0.58 * t); gl_Position = projectionMatrix * viewMatrix * vec4(inst.xyz + p, 1.0); }`,
    fragmentShader: 'varying vec3 vC; void main(){ gl_FragColor = vec4(vC, 1.0); }' });
  grass = new THREE.Mesh(g, m); grass.frustumCulled = false; window.__scene.add(grass); (window.__noDepth ||= []).push(grass);
}
let paths = []; // {x, z, R, segs: [x0, z0, x1, z1]} of the villages near the player
const onPath = (x, z) => { for (const v of paths) { if (Math.hypot(x - v.x, z - v.z) > v.R) continue; for (const [a, b, c, d] of v.segs) { const L = (c - a) ** 2 + (d - b) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / L)); if (Math.hypot(x - a - t * (c - a), z - b - t * (d - b)) < 1.1) return true; } } return false; };
function placeGrass(cx, cz) {
  const h = window.__regions.heightAt, I = grass.geometry.attributes.inst, A = I.array, field = window.__life && window.__life.inField; let n = 0;
  const x0 = Math.floor((cx - R) / STEP), x1 = Math.ceil((cx + R) / STEP), z0 = Math.floor((cz - R) / STEP), z1 = Math.ceil((cz + R) / STEP);
  for (let i = x0; i <= x1 && n < CAP; i++) for (let k = z0; k <= z1 && n < CAP; k++) {
    const s = hash(i, k), x = (i + hash(k, i + 9)) * STEP, z = (k + hash(i + 5, k)) * STEP; if ((x - cx) ** 2 + (z - cz) ** 2 > R * R || inCityBox(x, z)) continue;
    const clump = 0.5 + 0.5 * Math.sin(x * 0.31 + 2 * Math.sin(z * 0.17)) * Math.sin(z * 0.27 + 1.7 * Math.sin(x * 0.13)), arid = Math.max(0.1, 1 - Math.max(0, z - 3000) / 8000); // thinner toward the desert
    if (s > (0.16 + 0.6 * clump) * arid * (window.__lowFx ? 0.5 : 1) || (field && field(x, z) >= 0) || onPath(x, z) || (window.__regions.onRoad && window.__regions.onRoad(x, z, 2.4)) || (window.__siteHit && window.__siteHit(x, z, 0.12))) continue; const y = h(x, z); if (y == null || y < window.__seaLevel + 1.5) continue;
    const q = hash(i + 31, k + 17), kind = q < 0.07 ? 1 : q < 0.07 + 0.22 * clump ? 2 : 0; A[n * 4] = x; A[n * 4 + 1] = y - 0.02; A[n * 4 + 2] = z; A[n * 4 + 3] = kind + hash(i + 3, k + 71) * 0.999; n++;
  }
  grass.geometry.instanceCount = n; I.needsUpdate = true; at = [cx, cz];
}

// ---------- the yards ----------
const WOOD = [0.19, 0.12, 0.07], BRUSH = [0.24, 0.19, 0.09], CLAY = [0.46, 0.23, 0.12], STONE = [0.42, 0.34, 0.22], STRAW = [0.52, 0.40, 0.18], WOOL = [0.62, 0.56, 0.45], MADDER = [0.36, 0.08, 0.05], INDIGO = [0.07, 0.11, 0.24], DARK = [0.05, 0.04, 0.03];
let kits = null, hens = null, henU = null;
function buildKits(THREE) {
  let P, N, C, I; const E = (a, b, c) => new THREE.Euler(a, b, c);
  const add = (g, c, x = 0, y = 0, z = 0, r) => { const m = new THREE.Matrix4(); if (r) m.makeRotationFromEuler(E(...r)); m.setPosition(x, y, z); g.applyMatrix4(m); if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); const p = g.attributes.position, n = g.attributes.normal, o = P.length / 3;
    for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(...c); } for (const i of g.index.array) I.push(o + i); };
  const box = (w, h, d, c, x, y, z, r) => add(new THREE.BoxGeometry(w, h, d), c, x, y, z, r), pole = (a, b, r, c, n = 6) => { const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), g = new THREE.CylinderGeometry(r * 0.85, r, v.length(), n), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize()); g.applyQuaternion(q); add(g, c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); };
  const lathe = (pts, c, x, y, z) => add(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(...q)), phone ? 10 : 14), c, x, y, z), rn = (i, k = 0) => hash(i * 3.7, k * 1.9 + 2);
  const jar = (x, z, s = 1, c = CLAY) => lathe([[0.02, 0], [0.09, 0.04], [0.16, 0.18], [0.17, 0.34], [0.13, 0.47], [0.06, 0.53], [0.06, 0.6], [0.045, 0.5]].map(q => q.map(v => v * s)), c, x, 0, z);
  const basket = (x, z, fill) => { lathe([[0.15, 0], [0.21, 0.12], [0.23, 0.24], [0.2, 0.22], [0.17, 0.12]], STRAW, x, 0, z); for (let i = 0; i < 8; i++) add(new THREE.SphereGeometry(0.06, 6, 4), fill, x + 0.1 * Math.cos(i * 2.4), 0.2 + 0.02 * (i % 3), z + 0.1 * Math.sin(i * 2.4)); };
  const cloth = (w, h, c, x, y, z, seed, border) => { const g = new THREE.PlaneGeometry(w, h, 8, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w, v = 0.5 - p.getY(i) / h; p.setZ(i, (Math.sin(u * 13 + seed) * 0.05 + Math.sin(u * 27 + seed * 2) * 0.02) * v + 0.02); p.setX(i, p.getX(i) * (1 - 0.08 * v)); } g.computeVertexNormals(); add(g, c, x, y - h / 2, z); if (border) { const b = new THREE.PlaneGeometry(w * 0.92, 0.06); add(b, border, x, y - h * 0.88, z + 0.075); } };
  const door = () => { // stone jambs, lintel and sill, a plank door, and the clay oven (tabun) every yard had
    for (const q of [-1, 1]) for (let j = 0, y = 0; j < 4; j++) { const h = [0.5, 0.42, 0.56, 0.47][j], w = j % 2 ? 0.22 : 0.34; box(w, h - 0.015, 0.2, STONE.map(v => v * (0.92 + 0.16 * rn(j, q))), q * (0.5 + w / 2), y + h / 2, 3.96); y += h; }
    box(1.85, 0.32, 0.24, STONE, 0, 2.11, 3.95); box(1.3, 0.1, 0.5, STONE, 0, 0.03, 3.85); for (let j = 0; j < 5; j++) box(0.193, 1.87, 0.05, WOOD.map(v => v * (0.8 + 0.5 * rn(j, 7))), -0.4 + j * 0.2, 1.0, 3.92); for (const y of [0.5, 1.5]) box(0.96, 0.11, 0.03, WOOD.map(v => v * 0.8), 0, y, 3.88); box(0.05, 0.12, 0.05, [0.1, 0.09, 0.08], 0.36, 1.02, 3.87);
    lathe([[0.52, 0], [0.5, 0.2], [0.4, 0.42], [0.24, 0.52], [0.2, 0.5], [0.22, 0.3]], CLAY.map(v => v * 0.8), 3.1, 0, 0.6); lathe([[0, 0.44], [0.21, 0.44]], DARK, 3.1, 0, 0.6); box(0.24, 0.18, 0.06, DARK, 3.1, 0.1, 0.11); for (let i = 0; i < 5; i++) pole([2.3 + 0.1 * i, 0.03, -0.3], [2.5 + 0.05 * i, 0.06, 0.25], 0.02, WOOD, 4); };
  const YARD = [
    () => { // a brushwood shade (sukkah) over the grinding place
      for (const [x, z] of [[0.4, -0.9], [4.3, -0.8], [0.5, -3], [4.4, -3]]) pole([x, 0, z], [x + 0.05, 2.15, z], 0.05, WOOD); for (const z of [-0.85, -3]) pole([0.1, 2.15, z], [4.7, 2.2, z], 0.045, WOOD); for (let i = 0; i < 7; i++) pole([0.3 + i * 0.7, 2.23, -0.5], [0.3 + i * 0.7 + 0.1, 2.23, -3.3], 0.03, WOOD, 5);
      for (let i = 0; i < (phone ? 40 : 80); i++) { const x = 0.1 + 4.5 * rn(i), z = -3.3 + 2.8 * rn(i, 1), a = rn(i, 2) * 3; add(new THREE.PlaneGeometry(0.9, 0.22), i % 3 ? BRUSH : [0.16, 0.19, 0.07], x, 2.27 + 0.1 * rn(i, 3), z, [-1.57 + 0.3 * (rn(i, 4) - 0.5), 0.3 * (rn(i, 5) - 0.5), a]); }
      lathe([[0, 0], [0.3, 0], [0.31, 0.16], [0, 0.18]], [0.13, 0.12, 0.12], 2.2, 0, -1.9); lathe([[0, 0.18], [0.27, 0.18], [0.24, 0.3], [0.05, 0.27]], [0.16, 0.15, 0.15], 2.2, 0, -1.9); pole([2.38, 0.28, -1.9], [2.38, 0.46, -1.9], 0.02, WOOD); box(1.5, 0.02, 1.0, STRAW, 3.4, 0.01, -1.9, [0, 0.2, 0]); basket(1.4, -2.2, [0.5, 0.38, 0.16]); jar(1.1, -1.4, 0.8); },
    () => { // washing day: wool on a line
      pole([-3.4, 0, -1.4], [-3.4, 2.1, -1.4], 0.05, WOOD); pole([3.2, 0, -2.3], [3.2, 2.1, -2.3], 0.05, WOOD); pole([-3.4, 2, -1.4], [3.2, 2, -2.3], 0.012, STRAW, 4); [[-2.4, WOOL, INDIGO], [-1, MADDER, null], [0.5, WOOL, MADDER], [2, INDIGO, null]].forEach(([x, c, b], i) => cloth(1.15, 1.25, c, x, 1.99, -1.4 - (x + 3.4) * 0.136, i * 2, b));
      box(1.5, 0.1, 0.4, STONE, 2.6, 0.42, 3.6); for (const x of [2.1, 3.1]) box(0.22, 0.38, 0.32, STONE, x, 0.19, 3.6); basket(-2.6, -0.5, WOOL); jar(1.6, 3.7); },
    () => { // the farmer's side: firewood, straw, a stone manger, plough and ladder
      for (let i = 0; i < 26; i++) { const y = 0.08 + 0.15 * (i / 7 | 0); pole([1.9 + (i % 7) * 0.17, y, -2.9], [1.9 + (i % 7) * 0.17 + 0.05 * rn(i), y + 0.03, -1.9 - 0.3 * rn(i, 1)], 0.06 + 0.02 * rn(i, 2), WOOD.map(v => v * (0.9 + 0.7 * rn(i, 3))), 5); }
{ const g = new THREE.SphereGeometry(1, 18, 9, 0, 6.283, 0, 1.571), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i), k = (1.06 - 0.38 * y) * (0.93 + 0.14 * rn(Math.round(q.getX(i) * 20), Math.round(q.getZ(i) * 20))); q.setXYZ(i, q.getX(i) * 0.95 * k, y * 0.95, q.getZ(i) * 0.85 * k); } g.computeVertexNormals(); add(g, STRAW.map(v => v * 0.8), -3.4, 0, -2.2); }
      for (let i = 0; i < (phone ? 90 : 220); i++) { const a = rn(i) * 6.28, y = i % 4 ? Math.sqrt(rn(i, 1)) : 0, r = i % 4 ? Math.sqrt(1 - y * y) * (1.08 - 0.38 * y) * 0.92 : 0.9 + 0.7 * rn(i, 3); box(0.012, 0.34, 0.012, STRAW.map(v => v * (0.7 + 0.6 * rn(i, 4))), -3.4 + Math.cos(a) * r, 0.03 + y * 0.93, -2.2 + Math.sin(a) * r, i % 4 ? [0.9 * Math.sin(a) + rn(i, 5) - 0.5, a, -0.9 * Math.cos(a) + rn(i, 6) - 0.5] : [1.57, 0, a * 3]); }
      box(1.3, 0.45, 0.6, STONE, -1.2, 0.22, -2.7); box(1.05, 0.04, 0.36, DARK, -1.2, 0.45, -2.7); pole([4.3, 0.1, 1.4], [4.75, 1.5, 2.4], 0.05, WOOD); pole([4.35, 0.5, 1.6], [3.2, 0.15, 1.2], 0.06, WOOD); // ard
      for (const x of [2.1, 2.55]) pole([x, 0, 3.0], [x, 3.6, 3.95], 0.035, WOOD); for (let i = 1; i < 9; i++) pole([2.1, i * 0.4, 3 + i * 0.105], [2.55, i * 0.4, 3 + i * 0.105], 0.022, WOOD, 5); },
    () => { // a warp-weighted loom against the house wall
      for (const x of [-3.4, -1.9]) pole([x, 0, 3.35], [x, 2.0, 3.9], 0.05, WOOD); pole([-3.6, 1.95, 3.85], [-1.7, 1.95, 3.85], 0.05, WOOD); add(new THREE.PlaneGeometry(1.25, 0.95, 1, 1), MADDER, -2.65, 1.45, 3.7, [-0.27 + Math.PI, 0, Math.PI]); for (const y of [1.15, 1.3, 1.62]) add(new THREE.PlaneGeometry(1.25, 0.05), WOOL, -2.65, y, 3.7 - (1.45 - y) * 0.27 - 0.012, [-0.27 + Math.PI, 0, Math.PI]);
      for (let i = 0; i < 14; i++) { const x = -3.25 + i * 0.092; pole([x, 0.35, 3.42], [x, 0.98, 3.58], 0.006, WOOL, 3); lathe([[0, 0], [0.04, 0.02], [0.03, 0.09], [0, 0.1]], CLAY, x, 0.26, 3.41); }
      basket(-1.2, 3.3, WOOL); basket(-3.9, 2.7, MADDER); jar(2.3, 3.6); jar(2.75, 3.55, 0.85); for (let i = 0; i < 5; i++) jar(3.6 + 0.36 * (i % 3), -2.7 + 0.4 * (i / 3 | 0), 0.95, i % 2 ? CLAY : [0.5, 0.36, 0.22]); }];
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, side: THREE.DoubleSide }); mat.onBeforeCompile = sh => { // grain: wood fibre, chisel marks and dust, so nothing is one flat colour
    sh.vertexShader = 'varying vec3 vK;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvK = position;');
    sh.fragmentShader = `varying vec3 vK; float kh(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.55); }
      float kn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(kh(i), kh(i + vec3(1,0,0)), f.x), mix(kh(i + vec3(0,1,0)), kh(i + vec3(1,1,0)), f.x), f.y), mix(mix(kh(i + vec3(0,0,1)), kh(i + vec3(1,0,1)), f.x), mix(kh(i + vec3(0,1,1)), kh(i + vec3(1,1,1)), f.x), f.y), f.z); }\n`
      + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n{ float g = ${phone ? 'kn(vK * vec3(30.0, 8.0, 30.0))' : 'kn(vK * vec3(38.0, 9.0, 38.0)) * 0.6 + kn(vK * 5.0) * 0.4'}; diffuseColor.rgb *= 0.55 + 0.8 * g; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.22, 0.13), 0.35 * smoothstep(0.35, 0.0, vK.y)); }`); };
  if (window.__seeThrough) window.__seeThrough(mat);
  kits = YARD.map(f => { P = []; N = []; C = []; I = []; door(); f(); const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); g.setIndex(I); const m = new THREE.InstancedMesh(g, mat, phone ? 10 : 24); m.count = 0; m.frustumCulled = false; m.castShadow = !phone; m.receiveShadow = true; window.__scene.add(m); return m; });
  // hens: they peck, step and look up (villages only; Jerusalem's sages kept hens out of the city, Mishnah Bava Kamma 7:7)
  P = []; N = []; C = []; I = []; const F = [0.42, 0.2, 0.08], S = (r, x, y, z, sx, sy, sz, c) => add(new THREE.SphereGeometry(r, 9, 7).scale(sx, sy, sz), c, x, y, z);
  S(0.11, 0, 0.2, 0, 0.8, 0.85, 1.25, F); S(0.07, 0, 0.27, 0.13, 0.7, 1.35, 0.7, [0.5, 0.28, 0.12]); S(0.036, 0, 0.375, 0.17, 1, 1, 1.1, [0.5, 0.28, 0.12]); box(0.012, 0.045, 0.05, [0.55, 0.03, 0.02], 0, 0.415, 0.165); add(new THREE.ConeGeometry(0.014, 0.045, 5), [0.55, 0.4, 0.15], 0, 0.37, 0.225, [1.57, 0, 0]);
  for (const a of [-0.35, 0, 0.35]) add(new THREE.ConeGeometry(0.035, 0.2, 5), [0.1, 0.07, 0.05], Math.sin(a) * 0.05, 0.31, -0.17, [-0.7, a, 0]); for (const s of [-1, 1]) { pole([s * 0.035, 0, 0.02], [s * 0.035, 0.13, 0], 0.007, [0.5, 0.36, 0.14], 4); box(0.05, 0.008, 0.06, [0.5, 0.36, 0.14], s * 0.035, 0.006, 0.035); }
  const hg = new THREE.BufferGeometry(); for (const [k, a] of [['position', P], ['normal', N], ['color', C]]) hg.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); hg.setIndex(I); const cap = phone ? 24 : 60, sd = new Float32Array(cap).map((_, i) => hash(i, 3)); hg.setAttribute('seed', new THREE.InstancedBufferAttribute(sd, 1));
  henU = { uT: { value: 0 } }; const hm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }); hm.onBeforeCompile = sh => { sh.uniforms.uT = henU.uT; sh.vertexShader = 'attribute float seed; uniform float uT;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { float k = uT * 0.35 + seed * 20.0, busy = step(0.35, fract(k)), peck = busy * pow(0.5 + 0.5 * sin(uT * 7.0 + seed * 40.0), 3.0) * 1.15, up = smoothstep(0.1, 0.2, position.y); float c = cos(peck * up), s = sin(peck * up); vec2 q = transformed.yz - vec2(0.17, 0.02); transformed.yz = vec2(q.x * c - q.y * s, q.x * s + q.y * c) + vec2(0.17, 0.02);
      float g = seed * 30.0 + floor(k) * 2.1 + smoothstep(0.0, 0.2, fract(k)) * 2.1; transformed.xz = mat2(cos(g), -sin(g), sin(g), cos(g)) * transformed.xz; }`).replace('#include <color_vertex>', '#include <color_vertex>\n vColor.rgb *= seed < 0.3 ? vec3(0.35) : seed < 0.6 ? vec3(1.5, 1.9, 2.4) : vec3(1.0);'); };
  hens = new THREE.InstancedMesh(hg, hm, cap); hens.count = 0; hens.frustumCulled = false; hens.castShadow = !phone; window.__scene.add(hens);
}
// a village's trodden ground: one strip from every gate to the middle, and one worn place there
const trails = new Map(); let trailMat = null;
function buildTrail(THREE, id, v) {
  const c = v.comps, h = window.__regions.heightAt, X = c.reduce((s, q) => s + q.x, 0) / c.length, Z = c.reduce((s, q) => s + q.z, 0) / c.length, segs = [], pos = [], col = [], nor = [], uv = [], idx = []; let RR = 0;
  for (const q of c) { const gx = q.x - 1.4 * Math.cos(q.r) - 4.6 * Math.sin(q.r), gz = q.z + 1.4 * Math.sin(q.r) - 4.6 * Math.cos(q.r); q.gate = [gx, gz]; let to = [X, Z], best = Math.hypot(gx - X, gz - Z); // join the nearest neighbour that lies closer to the middle
    for (const o of c) if (o.gate && o !== q) { const d = Math.hypot(o.gate[0] - gx, o.gate[1] - gz); if (d < best && Math.hypot(o.gate[0] - X, o.gate[1] - Z) < Math.hypot(gx - X, gz - Z)) { best = d; to = o.gate; } } segs.push([gx, gz, ...to]); RR = Math.max(RR, Math.hypot(gx - X, gz - Z)); }
  for (const [a, b, e, f] of segs) { const L = Math.hypot(e - a, f - b), n = Math.max(2, Math.ceil(L / 1.6)), nx = -(f - b) / (L || 1), nz = (e - a) / (L || 1); for (let i = 0; i <= n; i++) { const t = i / n, sway = Math.sin(t * Math.PI) * Math.sin(a * 0.3 + t * 5) * 0.8; for (let k = -2; k <= 2; k++) { const w = k * 0.75 + sway, x = a + (e - a) * t + nx * w, z = b + (f - b) * t + nz * w; pos.push(x, (h(x, z) ?? 0) + 0.025, z); uv.push(x / 4, z / 4); nor.push(0, 1, 0); const al = Math.abs(k) === 2 ? 0 : Math.abs(k) === 1 ? 0.6 + 0.25 * hash(x, z) : 0.85; col.push(0.62, 0.49, 0.34, al * Math.min(1, 0.35 + Math.min(t, 1) * 5)); }
      if (i) { const o = pos.length / 3 - 10; for (let k = 0; k < 4; k++) idx.push(o + k, o + k + 5, o + k + 1, o + k + 1, o + k + 5, o + k + 6); } } }
  for (let i = 0; i < pos.length / 3; i++) { let n = 0; const x = pos[i * 3], z = pos[i * 3 + 2]; // where strips cross they share the darkening
    for (const [a, b, e, f] of segs) { const L = (e - a) ** 2 + (f - b) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - a) * (e - a) + (z - b) * (f - b)) / L)); n += Math.max(0, Math.min(1, 2 - Math.hypot(x - a - t * (e - a), z - b - t * (f - b)) / 1.2)); }
    col[i * 4 + 3] /= Math.max(1, n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  // it only darkens the ground that is already lit, so it costs almost nothing and keeps the shadows and the stones under it
  trailMat ||= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: 'attribute vec4 color; varying float vA; varying vec2 vP; void main(){ vP = position.xz; vec4 q = modelViewMatrix * vec4(position, 1.0); vA = color.a * smoothstep(500.0, 60.0, -q.z); gl_Position = projectionMatrix * q; }',
    fragmentShader: 'varying float vA; varying vec2 vP; void main(){ float n = 0.5 + 0.25 * sin(vP.x * 2.3 + 2.0 * sin(vP.y * 1.7)) + 0.25 * sin(vP.y * 3.1 + 2.0 * sin(vP.x * 2.9)); gl_FragColor = vec4(mix(vec3(1.0), vec3(0.80, 0.77, 0.79), clamp(vA * 1.25 - 0.3 * n * (1.0 - vA), 0.0, 1.0)), 1.0); }' });
  g.computeVertexNormals(); { const n = g.attributes.normal; for (let i = 0; i < n.count; i++) if (n.getY(i) < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); }
  const m = new THREE.Mesh(g, trailMat); m.renderOrder = 1; window.__scene.add(m); trails.set(id, m); v.mid = [X, Z]; v.trail = { x: X, z: Z, R: RR + 4, segs };
}
let kx = 1e9, kz = 1e9, kn = -1;
function placeYards(THREE, px, pz) {
  const V = window.__villageKit || {}, near = []; paths = [];
  for (const id in V) { const v = V[id]; if (!v.comps || !v.comps.length) continue; const live = window.__builtSites && window.__builtSites.has(id), d = Math.hypot(v.comps[0].x - px, v.comps[0].z - pz); if (!live || d > 700) { const m = trails.get(id); if (m) { window.__scene.remove(m); m.geometry.dispose(); trails.delete(id); } continue; }
    if (!trails.has(id)) buildTrail(THREE, id, v); paths.push(v.trail); for (const c of v.comps) { const e = Math.hypot(c.x - px, c.z - pz); if (e < (phone ? 75 : 130)) near.push([e, c]); } }
  near.sort((a, b) => a[0] - b[0]); for (const k of kits) k.count = 0; hens.count = 0; const M = new THREE.Matrix4(), h = window.__regions.heightAt;
  for (const [e, c] of near) { const k = kits[c.i % 4]; if (k.count < k.instanceMatrix.count) k.setMatrixAt(k.count++, M.makeRotationY(c.r).setPosition(c.x, c.y + 0.25, c.z));
    if (e < 55 && c.i % 3 !== 1) for (let j = 0; j < 4 && hens.count < hens.instanceMatrix.count; j++) { const u = -2.6 + 1.7 * j + hash(c.i, j), w = -5.6 - 2.2 * hash(j, c.i), x = c.x + u * Math.cos(c.r) + w * Math.sin(c.r), z = c.z - u * Math.sin(c.r) + w * Math.cos(c.r), y = h(x, z); if (y != null && !window.__siteHit(x, z, 0.2)) hens.setMatrixAt(hens.count++, M.identity().setPosition(x, y, z)); } }
  for (const k of [...kits, hens]) k.instanceMatrix.needsUpdate = true;
}
// ---------- the roads: beaten earth and small stones, a kerb of field stones, and long step stones where the way is steep. Nothing in Judea
// was paved before the legions came to stay (after 70). The lines are least-cost paths over the land between the known places (tools: roads.py).
let roadMesh = null, kerbs = null, rx = 1e9, rz = 1e9; const RR = phone ? 230 : 380, KR = phone ? 55 : 110, HALF = { r_scopus: 1.5, r_bethphage: 1.4, r_engedi: 1.5, r_gophna: 1.7, r_herodium: 2 };
function buildRoads(THREE, px, pz) {
  const reg = window.__regions, h = reg.heightAt, pos = [], al = [], idx = [], K = []; let missing = false;
  for (const r of reg.sites.roads) { const G = r.game, w0 = HALF[r.id] || 2.5; let row = -1, run = 0;
    for (let i = 0; i + 1 < G.length; i++) { const a = G[Math.max(0, i - 1)], b = G[i], c = G[i + 1], d = G[Math.min(G.length - 1, i + 2)];
      if (Math.hypot(b[0] - px, b[2] - pz) > RR + 30 || inCityBox(b[0], b[2]) || inCityBox(c[0], c[2])) { row = -1; continue; }
      for (let k = row < 0 ? 0 : 1; k <= 8; k++) { const t = k / 8, t2 = t * t, t3 = t2 * t, cr = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3), dr = j => 0.5 * (c[j] - a[j] + 2 * (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t + 3 * (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t2);
        const x = cr(0), z = cr(2), ux = dr(0), uz = dr(2), L = Math.hypot(ux, uz) || 1, nx = -uz / L, nz = ux / L, w = w0 * (0.92 + 0.16 * hash(Math.round(x), Math.round(z))), o = pos.length / 3, Y = [];
        for (const e of [-1.35, -0.95, -0.5, 0, 0.5, 0.95, 1.35]) { const X = x + nx * w * e, Z = z + nz * w * e, y = h(X, Z); if (y == null) missing = true; Y.push(y ?? 0); pos.push(X, (y ?? 0) + 0.03, Z); al.push(Math.abs(e) > 1 ? 0 : 1, e); }
        if (row >= 0) for (let q = 0; q < 6; q++) idx.push(row + q, o + q, row + q + 1, row + q + 1, o + q, o + q + 1);
        if (row >= 0 && Math.hypot(x - px, z - pz) < KR) { const g = Math.abs(Y[3] - (pos[row * 3 + 10] - 0.03)) / 3, an = Math.atan2(-uz, ux); // kerb stones, more of them on the falling side; steps on steep ground
          for (const s of [-1, 1]) for (let q = 0; q < 3; q++) { const u = hash(x * 3.1 + q, z * 1.7 + s), fall = (s < 0 ? Y[6] - Y[0] : Y[0] - Y[6]) / w; if (u > 0.42 + 0.8 * Math.max(0, fall)) continue; const v = hash(u * 91, q + s), l = (q - 1) + (v - 0.5) * 0.5, ex = x + ux / L * l + nx * s * w * (1.0 + 0.1 * v), ez = z + uz / L * l + nz * s * w * (1.0 + 0.1 * v), y = h(ex, ez); if (y != null) K.push([ex, y - 0.02, ez, an + (v - 0.5) * 0.7, 0.13 + 0.26 * v * v, 0.1 + 0.2 * u, 0.12 + 0.13 * v]); }
          if (g > 0.115) for (const m of [-0.75, 0.75]) for (let q = -2; q <= 2; q++) { const v = hash(x + q, z + m), ex = x + ux / L * m + nx * q * w * 0.36, ez = z + uz / L * m + nz * q * w * 0.36, y = h(ex, ez); if (y != null) K.push([ex, y - 0.07, ez, an + 1.571 + (v - 0.5) * 0.1, w * 0.21, 0.15 + 0.03 * v, 0.2]); } }
        row = o; } } }
  if (roadMesh) { window.__scene.remove(roadMesh); roadMesh.geometry.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aE', new THREE.Float32BufferAttribute(al, 2)); g.setIndex(idx);
  roadMesh = new THREE.Mesh(g, roadMat ||= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: 'attribute vec2 aE; varying vec3 vE; varying vec2 vP; void main(){ vP = position.xz; vec4 q = modelViewMatrix * vec4(position, 1.0); vE = vec3(aE, -q.z); gl_Position = projectionMatrix * q; }',
    fragmentShader: `varying vec3 vE; varying vec2 vP; float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
      void main(){ float near = smoothstep(45.0, 12.0, vE.z), big = n2(vP * 0.45), mid = n2(vP * 2.1), worn = smoothstep(0.42, 0.0, abs(abs(vE.y) - 0.45)); // two lines trodden by feet and hooves
        float a = clamp(vE.x * 1.7 - 0.75 * mid, 0.0, 1.0) * smoothstep(${RR}.0, ${RR - 90}.0, vE.z); vec2 c = vP * 5.5, i = floor(c); vec2 o = fract(c) - 0.5 - 0.25 * (vec2(h2(i), h2(i + 7.0)) - 0.5); float peb = step(0.55, h2(i + 3.0)) * smoothstep(0.3, 0.2, length(o)) * near;
        vec3 k = vec3(1.10, 1.09, 1.20) * (0.86 + 0.22 * big + 0.16 * worn - 0.12 * mid) * (1.0 + peb * (h2(i + 11.0) - 0.25) * 0.55); gl_FragColor = vec4(mix(vec3(1.0), k, a), 1.0); }` }));
  roadMesh.frustumCulled = false; roadMesh.renderOrder = 1; window.__scene.add(roadMesh); (window.__noDepth ||= []).push(roadMesh); if (window.__noDepth.length > 40) window.__noDepth = window.__noDepth.filter(o => o.parent);
  if (kerbs && !kerbs.userData.scan && window.__wild && window.__wild.kerb) { window.__scene.remove(kerbs); kerbs = null; }
  if (!kerbs) { const b = new THREE.IcosahedronGeometry(1, 1), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 0.85 + 0.3 * hash(Math.round(x * 9), Math.round(y * 9 + z * 31)), f = v => Math.sign(v) * Math.pow(Math.abs(v), 0.55); p.setXYZ(i, f(x) * q, f(y) * q, f(z) * q); } b.computeVertexNormals(); b.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(p.count * 3).fill(1), 3));
    const sk = window.__wild && window.__wild.kerb; kerbs = new THREE.InstancedMesh(sk ? sk.geometry : b, sk ? sk.material : kits[0].material, phone ? 260 : 900); kerbs.userData.scan = !!sk; kerbs.frustumCulled = false; kerbs.castShadow = !phone; kerbs.receiveShadow = true; kerbs.setColorAt(0, new THREE.Color()); window.__scene.add(kerbs); }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), C = new THREE.Color(); K.sort((a, b) => Math.hypot(a[0] - px, a[2] - pz) - Math.hypot(b[0] - px, b[2] - pz)); kerbs.count = Math.min(K.length, kerbs.instanceMatrix.count);
  for (let i = 0; i < kerbs.count; i++) { const [x, y, z, r, a, b, c] = K[i], v = hash(x, z); M.compose(new THREE.Vector3(x, y, z), Q.setFromEuler(E.set(0, r, (v - 0.5) * 0.12)), new THREE.Vector3(a, b, c)); kerbs.setMatrixAt(i, M); kerbs.setColorAt(i, kerbs.userData.scan ? C.setRGB(1.3 + 0.6 * v, 1.17 + 0.5 * v, 0.95 + 0.35 * v) : C.setRGB(0.22 + 0.17 * v, 0.175 + 0.135 * v, 0.085 + 0.07 * v)); }
  kerbs.instanceMatrix.needsUpdate = true; kerbs.instanceColor.needsUpdate = true; rx = px; rz = pz; if (missing) { rx = px + 1e4; roadWait = 60; }
}
let roadMat = null, roadWait = 0;
// ---------- the Dead Sea at its level of the first century, about 396 m below the ocean (it is 30 m lower today), and the mountains of Moab behind it ----------
let sea = null, moab = null; const seaT = { value: 0 }, seaSun = { value: null }, seaDay = { value: 1 };
function buildSea(THREE) {
  const reg = window.__regions, S = reg.sites.sea, sky = window.__sky; if (!S || !sky) return false; const Y = window.__seaLevel, U0 = sky.material.uniforms; seaSun.value = new THREE.Color();
  // depth of the water, one pixel for 60 m, an eighth of a metre a step
  const D = { x: 11700, z: -4500, w: 350 * 60, h: 1068 * 60 }, tex = new THREE.TextureLoader().load((window.__landBase || 'land/') + 'deadsea.png?v=99'); tex.generateMipmaps = false; tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.flipY = false;
  const g = new THREE.PlaneGeometry(1, 1), P = g.attributes.position, [ax, az] = reg.toGame(D.x, D.z), [bx, bz] = reg.toGame(D.x + D.w, D.z + D.h);
  [[ax, az, 0, 0], [ax, bz, 1, 0], [bx, az, 0, 1], [bx, bz, 1, 1]].forEach(([x, z, u, v], i) => { P.setXYZ(i, x, Y, z); g.attributes.uv.setXY(i, u, v); }); g.computeBoundingSphere();
  sea = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { tD: { value: tex }, uT: seaT, uSun: seaSun, uDay: seaDay, uSunDir: U0.uSunDir, uZenith: U0.uZenith, uHorizon: U0.uHorizon },
    vertexShader: 'varying vec2 vUv; varying vec3 vP; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform sampler2D tD; uniform float uT, uDay; uniform vec3 uSun, uSunDir, uZenith, uHorizon; varying vec2 vUv; varying vec3 vP;
      float h2(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      vec3 nd(vec2 p){ vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f), du = 6.0 * f * (1.0 - f); float a = h2(i), b = h2(i + vec2(1, 0)), c = h2(i + vec2(0, 1)), d = h2(i + vec2(1, 1)); return vec3(a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y, du * (vec2(b - a, c - a) + (a - b - c + d) * u.yx)); }
      void main(){
        float depth = texture2D(tD, vUv).r * 31.875; vec3 V = cameraPosition - vP; float dist = length(V); V /= dist;
        if (dist > 2500.0 && depth < 0.3) discard; // far off the ground is not drawn, so the map says where the shore is
        vec2 q = vP.xz, sl = vec2(0.0); float keep = 1.0, amp = 0.0;
        // four sizes of ripple drifting with the wind; the small ones fade out before they become smaller than a pixel
        for (int i = 0; i < 4; i++) { float s = i == 0 ? 0.16 : i == 1 ? 0.45 : i == 2 ? 1.25 : 3.4, k = smoothstep(260.0 / s * 0.55, 20.0 / s * 0.55, dist); vec3 n = nd(mat2(0.8, 0.6, -0.6, 0.8) * q * s + vec2(0.35, 0.9) * uT * (0.35 + 0.25 * s) + float(i) * 17.0); sl += n.yz * k * (i == 0 ? 0.15 : i == 1 ? 0.12 : 0.085); amp += (1.0 - k) * 0.05; }
        vec3 N = normalize(vec3(-sl.x, 1.0, -sl.y)); float nv = max(dot(N, V), 0.02), f = 0.02 + 0.98 * pow(1.0 - nv, 5.0); f = mix(f, 0.55 * f + 0.06, clamp(amp * 4.0, 0.0, 1.0));
        vec3 R = reflect(-V, N); R.y = abs(R.y); vec3 skyc = mix(uHorizon, uZenith, pow(clamp(R.y, 0.0, 1.0), 0.52)) * (0.5 + 0.5 * uDay);
        float t = 1.0 - exp(-depth * 0.32); vec3 body = mix(vec3(0.17, 0.42, 0.40), vec3(0.025, 0.15, 0.22), t) * (0.10 + 0.90 * uDay); // clear salt water: turquoise over the white floor, then deep blue
        float gl = pow(max(dot(R, normalize(uSunDir)), 0.0), mix(420.0, 60.0, clamp(amp * 5.0, 0.0, 1.0))) * mix(2.6, 0.5, clamp(amp * 5.0, 0.0, 1.0));
        float fo = smoothstep(0.75, 0.05, depth + 0.35 * nd(q * 0.9 + uT * 0.12).x + 0.2 * sin(uT * 0.7 + q.x * 0.05)) * smoothstep(0.35, 0.75, nd(q * 2.6 + uT * 0.2).x) * smoothstep(300.0, 60.0, dist);
        vec3 c = mix(body, skyc, f) + uSun * gl; c = mix(c, vec3(0.92, 0.92, 0.88) * (0.12 + 0.88 * uDay), fo * 0.6);
        gl_FragColor = vec4(c, clamp(max(1.0 - exp(-depth * 1.1), f) + 0.18 + fo, 0.0, 1.0)); }` }));
  sea.frustumCulled = false; sea.renderOrder = 2; sea.matrixAutoUpdate = false; window.__scene.add(sea); (window.__noDepth ||= []).push(sea);
  // Moab lies 15 to 30 km away, beyond the haze that hides the land: it is drawn right after the sky, pulled in to the sky's distance, in its own blue of distance
  const M = S.ridge, raw = Uint8Array.from(atob(M.h), c => c.charCodeAt(0)), H = new Int16Array(raw.buffer), pos = [], idx = [];
  for (let r = 0; r < M.rows; r++) for (let c = 0; c < M.cols; c++) { const [x, z] = reg.toGame(M.x0 + c * M.step, M.z0 + r * M.step); pos.push(x, H[r * M.cols + c] + reg.yOff, z); }
  for (let c = M.cols - 2; c >= 0; c--) for (let r = 0; r < M.rows - 1; r++) { const a = r * M.cols + c; idx.push(a, a + M.cols, a + 1, a + 1, a + M.cols, a + M.cols + 1); }
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); mg.setIndex(idx); mg.computeVertexNormals();
  moab = new THREE.Mesh(mg, new THREE.ShaderMaterial({ depthWrite: false, side: THREE.DoubleSide, uniforms: { uDay: seaDay, uSunDir: U0.uSunDir, uZenith: U0.uZenith, uHorizon: U0.uHorizon },
    vertexShader: 'varying vec3 vN; varying float vD; varying vec3 vW; void main(){ vN = normal; vW = position; vec3 d = position - cameraPosition; vD = length(d); gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + d * (1300.0 / max(vD, 1300.0)), 1.0); }',
    fragmentShader: `uniform vec3 uSunDir, uZenith, uHorizon; uniform float uDay; varying vec3 vN, vW; varying float vD; void main(){
      vec3 n = normalize(vN); if (n.y < 0.0) n = -n; float l = max(dot(n, normalize(uSunDir)), 0.0), gully = 0.5 + 0.5 * sin(vW.x * 0.006 + 2.5 * sin(vW.z * 0.0021) + 1.7 * sin(vW.x * 0.0023));
      vec3 rock = vec3(0.50, 0.36, 0.30) * (0.30 + 0.95 * l) * (0.82 + 0.25 * gully) * (0.06 + 0.94 * uDay), haze = mix(uHorizon, uZenith, 0.22);
      gl_FragColor = vec4(mix(rock, haze, 1.0 - exp(-vD / 21000.0)), smoothstep(9000.0, 12500.0, vD)); }`, transparent: true }));
  moab.frustumCulled = false; moab.renderOrder = -999; moab.matrixAutoUpdate = false; window.__scene.add(moab); window.__noDepth.push(moab);
  return true;
}
fx.push((t, camera, player, dayness, light) => {
  const THREE = window.THREE; if (!THREE || !window.__scene || !window.__regions) return;
  { const S = window.__seaLevel, on = S != null && player.z > 9000 && !(window.__room && window.__room.on); if (on && !sea) buildSea(THREE); if (sea) { sea.visible = moab.visible = on; if (on) { seaT.value = t % 3600; seaDay.value = dayness; const d = light.direct; seaSun.value.setRGB(d[0], d[1], d[2]).multiplyScalar(0.25 + 0.75 * dayness); } } }
  const dry = dryness(); window.__veg.value = dry;
  const px = player.x, pz = player.z, out = px < -920 || px > 310 || pz < -960 || pz > 1530; if (grass) grass.visible = out; if (roadMesh && !out) roadMesh.visible = kerbs.visible = false; if (kits) { for (const k of kits) k.visible = out && k.count > 0; hens.visible = out && dayness > 0.08 && hens.count > 0; } if (!out) return;
  if (!grass) buildGrass(THREE); if (!kits) buildKits(THREE);
  const n = Object.keys(window.__villageKit || {}).length; if (Math.hypot(px - kx, pz - kz) > 14 || n !== kn) { kx = px; kz = pz; kn = n; at = null; placeYards(THREE, px, pz); }
  if (Math.hypot(px - rx, pz - rz) > (phone ? 22 : 40) && roadWait-- <= 0) buildRoads(THREE, px, pz); if (roadMesh) { kerbs.visible = true; roadMesh.visible = !(window.__wild && window.__wild.fine.on); } if (window.__wildT) window.__wildT.value = t % 3600;
  if (!at || Math.hypot(px - at[0], pz - at[1]) > 3) placeGrass(px, pz);
  const w = window.__wind || { x: 0, z: 1, speed: 2 }, d = light.direct, a = light.ambient; U.uT.value = t; henU.uT.value = t % 1000; U.uMe.value.set(px, player.y, pz); U.uWind.value.set(w.x, Math.min(1.5, w.speed / 3), w.z); U.uDry.value = dry;
  const hi = Math.max(0.15, Math.min(1, (light.sun[1] + 0.1) * 1.3)) * dayness; U.uSun.value.setRGB(d[0] * 1.5 * hi, d[1] * 1.5 * hi, d[2] * 1.5 * hi); U.uSky.value.setRGB(a[0] * (0.1 + 0.4 * dayness), a[1] * (0.1 + 0.4 * dayness), a[2] * (0.1 + 0.4 * dayness));
});
window.__country = { grass: () => grass && grass.geometry.instanceCount, kits: () => kits && kits.map(k => k.count), hens: () => hens && hens.count, trails, tris: () => kits && kits.map(k => k.geometry.index.count / 3) };
})();

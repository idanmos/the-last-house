// Real terrain around Jerusalem (Copernicus GLO-30), streamed in chunks, for "The Last House".
// Usage:
//   import {createRegions} from './regions/terrain_regions.js';
//   const regions = await createRegions(THREE, scene, {base:'regions/', cityHeight:height});
//   each frame: regions.update(player.x, player.z);   ground: regions.heightAt(x, z)
// Game axes: 1 unit = 1 m, Y up, +X north, +Z east. Data axes: x east, z south, origin = Temple Mount.
window.createRegions = async function createRegions(THREE, scene, o = {}) {
  const base = o.base ?? 'regions/';
  const anchor = o.anchor ?? { x: 6, z: 25 };          // game position of the Temple (data origin)
  const box = o.cityBox ?? { x0: -980, x1: 1550, z0: -980, z1: 1550 }; // game world, terrain hidden under it
  const fade = o.fade ?? 400;                           // metres to blend from city ground to real ground
  const cityH = o.cityHeight;                           // game height(x,z); null = no blending
  const yOff = o.heightOffset ?? (cityH ? cityH(anchor.x, anchor.z) - 743.3 : -743.3); // DEM is 743.3 m at the Temple
  const J = (u) => (window.__soon?.[u] || fetch(base + u)).then((r) => r.json()); // __soon: asked for in the first line of the page
  const meta = await J('meta.json?v=113');
  const T = meta.tile.size_m, S = meta.tile.samples, ST = meta.tile.spacing_m, CH = meta.chunk.tiles_per_side, packOf = (i) => Math.floor((i + meta.chunk.shift) / CH);
  function dec(b) {                     // heights in decimetres: each point is written as its difference from left + up - upleft (build: tools/land.py)
    const h = new Int16Array(S * S); if (b[0] === '=') return h.fill(+b.slice(1)); let j = 0;
    for (let i = 0; i < h.length; i++) { let v = b[j++]; if (v === 128) { v = (b[j] | b[j + 1] << 8) << 16 >> 16; j += 2; } else if (v > 127) v -= 256;
      const q = i % S; h[i] = v + (i < S ? (q ? h[i - 1] : 0) : q ? h[i - 1] + h[i - S] - h[i - S - 1] : h[i - S]); }
    return h; }

  const toGame = (x, z) => [anchor.x - z, anchor.z + x];   // data -> game
  const toData = (gx, gz) => [gz - anchor.z, anchor.x - gx]; // game -> data
  const outside = (gx, gz) => Math.hypot(Math.max(box.x0 - gx, 0, gx - box.x1), Math.max(box.z0 - gz, 0, gz - box.z1));
  function blend(gx, gz, h) {            // real height in game units, faded into the city ground
    h += yOff; if (!cityH) return h;
    const d = outside(gx, gz); if (d >= fade) return h;
    const ex = Math.min(box.x1, Math.max(box.x0, gx)), ez = Math.min(box.z1, Math.max(box.z0, gz));
    const t = d / fade, k = t * t * (3 - 2 * t);
    if (d === 0 && gx > -310 && gx < 260 && gz > -200 && gz < 200) return Math.min(cityH(gx, gz), cityH(gx - 32, gz), cityH(gx + 32, gz), cityH(gx, gz - 32), cityH(gx, gz + 32)) - 3; // the coarse grid must not climb the walls of the Temple Mount
    return d === 0 ? cityH(gx, gz) - 3 : cityH(ex, ez) * (1 - k) + h * k; // under the city: just below its ground
  }

  const grp = new THREE.Group(); scene.add(grp);
  let mat = o.material ?? new THREE.MeshLambertMaterial({ vertexColors: true }), wild = null; // wild.js: finer ground, rocks and plants near the player
  const K = (h) => new THREE.Color(h), RED = K('#a4825f'), SCRUB = K('#7d8257'), CHALK = K('#e2cda2'), MARL = K('#c3a57f'), ROCK = K('#d9d1bf');
  const a = new THREE.Color(), b = new THREE.Color(), sm = THREE.MathUtils.smoothstep;
  const OASIS = K('#7a6a48'), JX = (35.444 - 35.2354) * 94370, JZ = -(31.857 - 31.7781) * 111000;
  // seas: the Dead Sea south of 32.40 N, and in the north the boxes of land/waters.json (the Great Sea, the Sea of Galilee). Water level at a place in game units
  const NORTH = 69120, waters = await J('waters.json?v=1').catch(() => ({}));
  const seaAt = window.__seaAt = (gx, gz) => { const x = gz - anchor.z, z = anchor.x - gx; for (const k in waters) { const w = waters[k]; if (x < w.x + w.w && (x > w.x || k === 'med') && z > w.z && z < w.z + w.h) return w.level + yOff; } return z > -NORTH ? SEA : -1e9; };
  // how far into the dry east a place lies (metres east of the Temple): north of Samaria the rain reaches farther, so the desert fades out
  const east = (x, z) => x < 3000 ? x : x + (3000 - x) * sm(-z, 64000, 78000);
  // ground that a site brings with it: window.__landPatches.push({id, x, z, hw, hd, fade, mesh, h: (gx, gz, base) => metres above the sea}), x and z in game metres
  const patches = window.__landPatches ||= [];
  function patched(gx, gz, h) { for (const p of patches) { const d = Math.min(p.hw - Math.abs(gx - p.x), p.hd - Math.abs(gz - p.z)); if (d <= 0) continue; const v = p.h(gx, gz, h); if (v == null) continue; const t = p.fade ? Math.min(1, d / p.fade) : 1; h += (v - h) * t * t * (3 - 2 * t); } return h; }
  const covered = (x0, z0, x1, z1) => patches.some((p) => p.mesh && x0 >= p.x - p.hw && x1 <= p.x + p.hw && z0 >= p.z - p.hd && z1 <= p.z + p.hd); // the site draws this ground itself
  let SEA = -1e9; const BASALT = K('#574a3f'), SAND = K('#d9c4a0'), SALT = K('#e9e2d2'); // the level of the Dead Sea in game units; a crust of salt dries along its shore
  // where the ground is black basalt: the Golan and the Yarmuk heights, Chorazin and Capernaum, and the hills from Tiberias down to Beth Shean. x: metres east, z: metres south
  const basalt = (x, z) => z > -NORTH ? 0 : Math.max(sm(x, 33000, 37000) * sm(-z, 97000, 101000), sm(x, 27500, 29500) * sm(-z, 121000, 123500), sm(x, 17500, 20500) * (1 - sm(x, 29500, 31500)) * sm(-z, 84000, 88000) * (1 - sm(-z, 113000, 114500)));
  window.__basalt = (gx, gz) => basalt(gz - anchor.z, anchor.x - gx);
  function tint(x, slope, out, z = 0) {        // terra rossa + scrub in the west, chalk desert east of the watershed
    a.copy(RED).lerp(SCRUB, 0.55 * (1 - Math.min(1, slope * 3)));
    b.copy(CHALK).lerp(MARL, Math.min(1, slope * 2.5));
    out.copy(a).lerp(b, sm(east(x, z), 3500, 11000)).lerp(ROCK, sm(slope, 0.25, 0.6) * 0.55);
    if (z < -NORTH) { const g = basalt(x, z); return g > 0 ? out.lerp(BASALT, g * 0.5) : out; } // the black stone of the Golan and of Chorazin
    const dj = Math.hypot(x - JX, z - JZ); return dj < 3500 ? out.lerp(OASIS, 0.7 * (1 - sm(dj, 1500, 3500))) : out;
  }
  let IDX = null;
  function tileMesh(ix, iz, h) {
    const n = S * S, p = new Float32Array(n * 3), c = new Float32Array(n * 3), g = new THREE.BufferGeometry();
    for (let r = 0; r < S; r++) for (let q = 0; q < S; q++) {
      const i = r * S + q, x = ix * T + q * ST, z = iz * T + r * ST, [gx, gz] = toGame(x, z);
      p[i * 3] = gx; p[i * 3 + 1] = blend(gx, gz, h[i] / 10); p[i * 3 + 2] = gz;
    }
    if (!IDX) { const ix2 = new Uint16Array((S - 1) * (S - 1) * 6); let j = 0;
      for (let r = 0; r < S - 1; r++) for (let q = 0; q < S - 1; q++) { const A = r * S + q, B = A + 1, D = A + S, E = D + 1; ix2.set([A, D, B, B, D, E], j); j += 6; }
      IDX = new THREE.BufferAttribute(ix2, 1); }
    g.setIndex(IDX); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.computeVertexNormals();
    const uv = new Float32Array(n * 2); for (let i = 0; i < n; i++) { uv[i * 2] = p[i * 3] / 4; uv[i * 2 + 1] = p[i * 3 + 2] / 4; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const nm = g.attributes.normal.array, col = new THREE.Color();
    for (let i = 0; i < n; i++) { tint(ix * T + (i % S) * ST, 1 - nm[i * 3 + 1], col, iz * T + ((i / S) | 0) * ST); { const s = p[i * 3 + 1] - seaAt(p[i * 3], p[i * 3 + 2]); if (s < 9) col.lerp(iz < -36 ? SAND : SALT, 0.75 * (1 - sm(s, 0.4, 2.2 + 5 * hash(ix * 64 + (i % S), iz * 64 + ((i / S) | 0))))); } c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    if (wild) { const w = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const x = ix * T + (i % S) * ST; w[i * 4] = 255; w[i * 4 + 1] = 235; w[i * 4 + 2] = sm(east(x, iz * T + ((i / S) | 0) * ST), 3500, 11000) * 255; w[i * 4 + 3] = Math.max(0, Math.min(1, (p[i * 3 + 1] - seaAt(p[i * 3], p[i * 3 + 2])) / 12)) * 255; } g.setAttribute('aW', new THREE.BufferAttribute(w, 4, true)); }
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.renderOrder = 0.5; return m;
  }


  // leave out of the 30 m land the square that wild.js covers with finer ground (game x0, x1, z0, z1)
  let hole = null;
  function cutTile(ix, iz, m) {
    const q0 = hole ? (hole[2] - anchor.z - ix * T) / ST : 1e9, q1 = hole ? (hole[3] - anchor.z - ix * T) / ST : 0, r0 = hole ? (anchor.x - hole[1] - iz * T) / ST : 0, r1 = hole ? (anchor.x - hole[0] - iz * T) / ST : 0;
    const own = patches.some((p) => p.mesh); if (!own && (q0 >= S - 1 || q1 <= 0 || r0 >= S - 1 || r1 <= 0)) { m.geometry.setIndex(IDX); return; }
    const I = []; for (let r = 0; r < S - 1; r++) for (let q = 0; q < S - 1; q++) { if (q >= q0 - 0.01 && q < q1 - 0.01 && r >= r0 - 0.01 && r < r1 - 0.01) continue; if (own) { const [x1, z0] = toGame(ix * T + q * ST, iz * T + r * ST); if (covered(x1 - ST, z0, x1, z0 + ST)) continue; } const A = r * S + q, B = A + 1, D = A + S, E = D + 1; I.push(A, D, B, B, D, E); }
    m.geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(I), 1)); }
  const tri = (A, B, D, E, u, v) => u + v <= 1 ? A + u * (B - A) + v * (D - A) : E + (1 - u) * (D - E) + (1 - v) * (B - E); // height on the two flat triangles a cell is drawn with
  function tileY(gx, gz) { const [x, z] = toData(gx, gz), ix = Math.floor(x / T), iz = Math.floor(z / T), t = tiles.get(ix + '_' + iz); if (!t || !t.mesh) return null;
    const c = (x - ix * T) / ST, r = (z - iz * T) / ST, c0 = Math.min(S - 2, c | 0), r0 = Math.min(S - 2, r | 0), u = c - c0, v = r - r0, P = t.mesh.geometry.attributes.position.array, i = (r0 * S + c0) * 3 + 1, d = S * 3; return tri(P[i], P[i + 3], P[i + d], P[i + d + 3], u, v); }

  // Vegetation: real 3D trees built once per species and instanced. Each tree is a trunk with limbs
  // (solid geometry) and a crown of leaf-cluster cards set on the limb ends, their normals bent
  // outward from the crown so light wraps round it. Species by zone: olives and Palestine oaks on the
  // terraced hill country, thorny burnet on the desert fringe, date palms in the Jericho oasis.
  const rand = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  // Leaf atlas: 4 x 2 cells, each a spray of real leaves drawn one by one on a canvas.
  // 0 olive, 1 kermes oak, 2 date frond, 3 thorny burnet, 4 carob, 5 terebinth, 6 sycamore fig, 7 fig
  const ACOLS = 4, AROWS = 2, cellUV = (i) => [(i % ACOLS) / ACOLS, 1 - (((i / ACOLS) | 0) + 1) / AROWS, 1 / ACOLS, 1 / AROWS]; // u0, v0, du, dv
  function leafAtlas() {
    const S = 256, cv = document.createElement('canvas'); cv.width = S * ACOLS; cv.height = S * AROWS; const g = cv.getContext('2d'), R = rand(7);
    const leaf = (x, y, a, l, w, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.beginPath(); g.ellipse(0, -l / 2, w, l / 2, 0, 0, 7); g.fill(); g.restore(); };
    const lobed = (x, y, a, l, col) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; // three-lobed fig leaf
      for (const [dx, dy, rx, ry] of [[0, -0.55, 0.28, 0.45], [-0.3, -0.4, 0.22, 0.3], [0.3, -0.4, 0.22, 0.3]]) { g.beginPath(); g.ellipse(dx * l, dy * l, rx * l, ry * l, dx * 1.6, 0, 7); g.fill(); }
      g.restore(); };
    const cell = (i, f) => { g.save(); g.translate((i % ACOLS) * S, ((i / ACOLS) | 0) * S); g.beginPath(); g.rect(2, 2, S - 4, S - 4); g.clip(); f(S); g.restore(); };
    const twigs = (S, n, len, lw, ll, cols, stem, draw = leaf, step = 0.07) => { for (let t = 0; t < n; t++) {
      let x = S / 2 + (R() - 0.5) * S * 0.3, y = S * 0.95, a = (R() - 0.5) * 1.2; g.strokeStyle = stem; g.lineWidth = 2;
      for (let k = 0; k < len; k++) { const nx = x + Math.sin(a) * S * step, ny = y - Math.cos(a) * S * step; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
        for (const sd of [-1, 1]) draw(nx, ny, a + sd * (0.6 + R() * 0.5), ll * (0.8 + R() * 0.4), lw, cols[(R() * cols.length) | 0]);
        x = nx; y = ny; a += (R() - 0.5) * 0.5; } } };
    cell(0, (S) => twigs(S, 17, 11, 2.8, 24, ['#56603f', '#4c5638', '#6b7552', '#8d9878', '#a3ab90'], '#5a4a36'));     // olive: narrow, silver undersides
    cell(1, (S) => twigs(S, 18, 10, 6.5, 16, ['#34442a', '#3d4f2f', '#2c3a24', '#4a5c37'], '#4a3c2c'));                  // kermes oak: small dark leaves
    cell(2, (S) => { g.strokeStyle = '#6a5a3a'; g.lineWidth = 4; g.beginPath(); g.moveTo(S / 2, S); g.lineTo(S / 2, 0); g.stroke(); // date frond
      for (let y = S; y > 4; y -= 8) for (const sd of [-1, 1]) { const l = S * 0.46 * Math.sin(Math.PI * Math.min(1, (S - y) / S * 1.1 + 0.08));
        g.strokeStyle = ['#5d6b3c', '#677646', '#525f35'][(R() * 3) | 0]; g.lineWidth = 3.5; g.beginPath(); g.moveTo(S / 2, y); g.lineTo(S / 2 + sd * l, y - l * 0.7); g.stroke(); } });
    cell(3, (S) => { g.lineWidth = 2; for (let t = 0; t < 70; t++) { const x = R() * S, y = S * (0.25 + R() * 0.75), a = (R() - 0.5) * 2.4, l = S * (0.1 + R() * 0.2); // burnet
      g.strokeStyle = ['#6e604a', '#7d6f55', '#5c5040'][(R() * 3) | 0]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * l, y - Math.cos(a) * l); g.stroke();
      for (let k = 0; k < 4; k++) leaf(x + Math.sin(a) * l * k / 4, y - Math.cos(a) * l * k / 4, R() * 6, 6, 2.2, ['#7e8a63', '#909a72', '#6d7752', '#a39a6e'][(R() * 4) | 0]); } });
    cell(4, (S) => twigs(S, 14, 8, 9, 20, ['#2b3d22', '#34492a', '#25351d', '#3e5530'], '#4a3a2a', leaf, 0.09));      // carob: round, glossy, dark leaflets
    cell(5, (S) => twigs(S, 18, 9, 5, 19, ['#4c6233', '#577039', '#45592e', '#7a5a3a'], '#5a3e30'));                      // terebinth: pinnate, reddish new growth
    cell(6, (S) => twigs(S, 10, 7, 13, 30, ['#5d7440', '#6a8248', '#526838', '#748a4e'], '#5c4a34', leaf, 0.1));         // sycamore fig: big rounded leaves
    cell(7, (S) => twigs(S, 7, 6, 0, 46, ['#4f6a32', '#5b783a', '#46602c'], '#6a5a44', (x, y, a, l, w, c) => lobed(x, y, a, l, c), 0.12)); // fig: large lobed leaves
    // Own mip chain with the alpha kept up at each level: plain mipmaps fade thin leaves out under the alpha test,
    // which left distant palms and olives as bare trunks.
    const mips = [cv]; let prev = cv;
    for (let w = cv.width / 2, h = cv.height / 2, lvl = 1; w >= 1 || h >= 1; w = w / 2, h = h / 2, lvl++) { const W = Math.max(1, w | 0), H = Math.max(1, h | 0);
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
      x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(prev, 0, 0, W, H);
      const d = x.getImageData(0, 0, W, H), k = Math.min(4, Math.pow(1.45, lvl)); for (let i = 3; i < d.data.length; i += 4) d.data[i] = Math.min(255, d.data[i] * k);
      x.putImageData(d, 0, 0); mips.push(c); prev = c; if (W === 1 && H === 1) break; }
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; tx.mipmaps = mips; tx.generateMipmaps = false;
    tx.minFilter = THREE.LinearMipmapLinearFilter; tx.needsUpdate = true; return tx;
  }
  const leafMat = new THREE.MeshStandardMaterial({ map: leafAtlas(), alphaTest: 0.45, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.9, metalness: 0 }); // soft leaf edges under MSAA
  const barkMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });
  if (window.__foliageFX) { window.__foliageFX.patch(leafMat, true); window.__foliageFX.patch(barkMat, false); }
  // Trees grow from one seed: the trunk and every limb follow the same random sequence at every level of detail,
  // so the near and far copies share their silhouette. Limbs are curved tubes with a parallel-transported frame
  // (no twisting) and bark ridges in the geometry; leaves are bent sprays of the atlas set at the limb tips.
  function treeGeo(kind, seed, lod = false) {
    const R = rand(seed * 977 + kind * 31 + 1), BP = [], BN = [], BC = [], BU = [], LP = [], LN = [], LU = [];
    const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
    const tube = (pts, r0, r1, col, seg, ridge = 0.06) => { // a tapered tube along a polyline, frame carried without twist
      if (lod) { seg = lod > 1 ? 3 : 4; pts = pts.length > 3 ? [pts[0], pts[pts.length >> 1], pts[pts.length - 1]] : [pts[0], pts[pts.length - 1]]; } // far copy: straight, few sides
      let ax = pts[1].clone().sub(pts[0]).normalize(); let u = (Math.abs(ax.y) < 0.9 ? v3(0, 1, 0) : v3(1, 0, 0)).cross(ax).normalize();
      const rings = []; let run = 0; // metres along the limb, for the bark
      for (let i = 0; i < pts.length; i++) { if (i) run += pts[i].distanceTo(pts[i - 1]);
        const nx = (i < pts.length - 1 ? pts[i + 1].clone().sub(pts[i]) : pts[i].clone().sub(pts[i - 1])).normalize();
        u.sub(nx.clone().multiplyScalar(u.dot(nx))).normalize(); const w = nx.clone().cross(u), t = i / (pts.length - 1), r = r0 + (r1 - r0) * t, ring = [];
        for (let k = 0; k <= seg; k++) { const a = k / seg * 6.2832, n = u.clone().multiplyScalar(Math.cos(a)).add(w.clone().multiplyScalar(Math.sin(a)));
          const rr = r * (1 + ridge * Math.sin(a * 7 + t * 2.5) + ridge * 0.5 * Math.sin(a * 3 - t * 4)); ring.push([pts[i].clone().add(n.clone().multiplyScalar(rr)), n, k / seg * 6.28 * r0 + 0.01, run]); }
        rings.push(ring); }
      for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < seg; k++) {
        const q = [rings[i][k], rings[i + 1][k], rings[i][k + 1], rings[i][k + 1], rings[i + 1][k], rings[i + 1][k + 1]];
        for (const [p, n, bu, bv] of q) { BU.push(bu, bv); BP.push(p.x, p.y, p.z); BN.push(n.x, n.y, n.z); const s = 0.82 + 0.3 * ((p.x * 7.1 + p.y * 3.3 + p.z * 5.7) % 1 + 1) % 1; BC.push(col[0] * s, col[1] * s, col[2] * s); } } };
    const bend = (p0, dir, len, gnarl, n, Rb) => { // a curved path: the direction wanders a little each step and droops slightly
      const pts = [p0.clone()], d = dir.clone().normalize(); let p = p0.clone();
      for (let i = 0; i < n; i++) { d.x += (Rb() - 0.5) * gnarl; d.z += (Rb() - 0.5) * gnarl; d.y += (Rb() - 0.5) * gnarl * 0.5 - 0.04; d.normalize();
        p = p.clone().add(d.clone().multiplyScalar(len / n)); pts.push(p); }
      return [pts, d]; };
    const spray = (c, ctr, size, cellI, Rs) => { // one bent leaf spray: a 3 x 3 grid cupped away from the crown centre
      const out = c.clone().sub(ctr); out.y += 0.35; out.normalize(); const t = v3(Rs() - 0.5, Rs() - 0.5, Rs() - 0.5).cross(out).normalize(), b = out.clone().cross(t);
      const [u0, v0, du, dv] = cellUV(cellI), h = size / 2, cup = size * (0.12 + Rs() * 0.12), G = lod ? 1 : 2, V = [];
      for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) { const x = i / G * 2 - 1, y = j / G * 2 - 1;
        V.push([c.clone().add(t.clone().multiplyScalar(x * h)).add(b.clone().multiplyScalar(y * h)).add(out.clone().multiplyScalar(-cup * (x * x + y * y * 0.6))), [u0 + (x + 1) / 2 * du, v0 + (y + 1) / 2 * dv]]); }
      for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const a0 = j * (G + 1) + i, q = [a0, a0 + 1, a0 + G + 2, a0, a0 + G + 2, a0 + G + 1];
        for (const k of q) { const [p, uv] = V[k], n = p.clone().sub(ctr).normalize(); n.y = n.y * 0.7 + 0.3; n.normalize(); LP.push(p.x, p.y, p.z); LN.push(n.x, n.y, n.z); LU.push(uv[0], uv[1]); } } };
    let skip = 0; const cluster = (ctr, rx, ry, n, size, cellI, Rs) => { if (lod) { n = Math.max(1, Math.round(n / (lod > 1 ? 12 : 6))); size *= lod > 1 ? 2.9 : 2.1; if (lod > 1 && skip++ % 2) return; }
      for (let i = 0; i < n; i++) { const th = Rs() * 6.283, ph = Math.acos(1 - 2 * Rs() * 0.92), rr = 0.55 + 0.45 * Math.cbrt(Rs());
        spray(v3(ctr.x + Math.cos(th) * Math.sin(ph) * rx * rr, ctr.y + Math.cos(ph) * ry * rr, ctr.z + Math.sin(th) * Math.sin(ph) * rx * rr), ctr, size * (0.8 + Rs() * 0.4), cellI, Rs); } };
    // A broadleaf: trunk (optionally split into several stems), limbs that fork, leaf clusters at the tips.
    const broad = (o) => {
      const BARK = o.bark, stems = o.stems || 1, base = v3(0, -0.3, 0);
      for (let s = 0; s < stems; s++) {
        const a = s / stems * 6.283 + R() * 0.6, sp = stems > 1 ? 0.35 : 0, dir = v3(Math.cos(a) * sp + (R() - 0.5) * o.lean, 1, Math.sin(a) * sp + (R() - 0.5) * o.lean);
        const [tp, td] = bend(base.clone().add(v3(Math.cos(a) * sp * 0.3, 0, Math.sin(a) * sp * 0.3)), dir, o.trunkH, o.gnarl, 4, R);
        tube(tp, o.trunkR / Math.sqrt(stems) * 1.15, o.trunkR / Math.sqrt(stems) * 0.75, BARK, 9, o.ridge);
        const top = tp[tp.length - 1], nL = o.limbs[0] + ((R() * (o.limbs[1] - o.limbs[0] + 1)) | 0);
        for (let i = 0; i < nL; i++) {
          const ang = (i + s * 0.5) / nL * 6.283 + R() * 0.7, d = v3(Math.cos(ang) * o.splay, 1 - o.splay * 0.4, Math.sin(ang) * o.splay).add(td.clone().multiplyScalar(0.3));
          grow(top, d, o.limbL * (0.8 + R() * 0.4), o.trunkR / Math.sqrt(stems) * 0.62, o.depth, o); } }
      if (o.core) cluster(v3(0, o.trunkH + o.limbL * 0.7, 0), o.limbL * o.splay * 1.2, o.crownRY, o.core, o.size, o.cell, rand((R() * 1e9) | 0));
    };
    const grow = (p, dir, len, r, depth, o) => {
      const [pts, d] = bend(p, dir, len, o.gnarl, 3, R), end = pts[pts.length - 1];
      const Rs = rand((R() * 1e9) | 0);               // leaves get their own sequence, so the branch layout never shifts
      if (!lod || (lod === 1 && depth === o.depth)) tube(pts, r, r * 0.62, o.bark, depth > 0 ? 7 : 5, o.ridge * 0.6);
      if (depth > 0) { const kids = 2 + (R() < o.fork3 ? 1 : 0);
        for (let k = 0; k < kids; k++) { const a = k / kids * 6.283 + R() * 1.2, spread = o.forkA * (0.7 + R() * 0.6);
          const side = v3(Math.cos(a), 0, Math.sin(a)), nd = d.clone().add(side.multiplyScalar(spread)); nd.y += o.rise; grow(end, nd, len * 0.66, r * 0.62, depth - 1, o); } }
      else cluster(end, o.crownR, o.crownRY, o.cards, o.size, o.cell, Rs);
    };
    if (kind === 0) broad({ bark: [0.17, 0.155, 0.13], stems: 1 + (R() < 0.5 ? 1 : 0) + (R() < 0.25 ? 1 : 0), trunkH: 1.5 + R() * 0.5, trunkR: 0.45, lean: 0.5, gnarl: 0.55, ridge: 0.16,
      limbs: [3, 4], splay: 0.75, limbL: 1.6, depth: 2, fork3: 0.3, forkA: 0.7, rise: 0.15, crownR: 1.0, crownRY: 0.7, cards: 7, size: 1.5, cell: 0, core: 10 });         // olive: gnarled, hollowed, often split
    else if (kind === 1) broad({ bark: [0.12, 0.095, 0.07], trunkH: 2.2 + R() * 0.6, trunkR: 0.38, lean: 0.3, gnarl: 0.35, ridge: 0.08,
      limbs: [3, 5], splay: 0.6, limbL: 2.0, depth: 2, fork3: 0.4, forkA: 0.6, rise: 0.25, crownR: 1.2, crownRY: 0.9, cards: 8, size: 1.6, cell: 1, core: 14 });         // Palestine oak: denser, taller
    else if (kind === 4) broad({ bark: [0.2, 0.17, 0.14], trunkH: 1.6 + R() * 0.4, trunkR: 0.42, lean: 0.25, gnarl: 0.3, ridge: 0.05,
      limbs: [4, 5], splay: 0.7, limbL: 1.8, depth: 2, fork3: 0.5, forkA: 0.6, rise: 0.2, crownR: 1.3, crownRY: 1.0, cards: 9, size: 1.6, cell: 4, core: 18 });         // carob: round, dense, dark dome
    else if (kind === 5) broad({ bark: [0.22, 0.2, 0.17], trunkH: 2.0 + R() * 0.8, trunkR: 0.4, lean: 0.35, gnarl: 0.4, ridge: 0.07,
      limbs: [3, 4], splay: 0.85, limbL: 2.4, depth: 2, fork3: 0.3, forkA: 0.75, rise: 0.1, crownR: 1.3, crownRY: 0.75, cards: 7, size: 1.7, cell: 5, core: 8 });          // terebinth: broad, open, spreading
    else if (kind === 6) broad({ bark: [0.3, 0.27, 0.2], stems: 2 + (R() < 0.5 ? 1 : 0), trunkH: 2.2 + R() * 0.6, trunkR: 0.9, lean: 0.4, gnarl: 0.3, ridge: 0.1,
      limbs: [3, 4], splay: 1.0, limbL: 3.4, depth: 2, fork3: 0.4, forkA: 0.8, rise: 0.05, crownR: 1.6, crownRY: 1.0, cards: 9, size: 2.0, cell: 6, core: 14 });        // sycamore fig: massive, low and very wide
    else if (kind === 7) broad({ bark: [0.36, 0.34, 0.3], stems: 3 + (R() * 2 | 0), trunkH: 0.8 + R() * 0.4, trunkR: 0.35, lean: 0.9, gnarl: 0.45, ridge: 0.02,
      limbs: [2, 3], splay: 0.7, limbL: 1.4, depth: 1, fork3: 0.5, forkA: 0.7, rise: 0.2, crownR: 0.9, crownRY: 0.7, cards: 6, size: 1.5, cell: 7, core: 6 });           // fig: low, many smooth grey stems
    else if (kind === 2) { // date palm: tall ringed trunk, crown of arching fronds
      const BARK = [0.2, 0.16, 0.11], H = 10 + R() * 4, bnd = v3((R() - 0.5) * 1.6, 0, (R() - 0.5) * 1.6), TS = 8, tp = [];
      for (let i = 0; i <= TS; i++) { const t = i / TS; tp.push(v3(bnd.x * t * t, -0.3 + H * t, bnd.z * t * t)); }
      tube(tp, 0.34, 0.25, BARK, 8, 0.03);
      const FN = lod ? 8 : 18, FS = lod ? 2 : 4, [fu0, fv0, fdu, fdv] = cellUV(2), top = tp[TS];
      for (let f = 0; f < 18; f++) { const a = f / 18 * 6.283 + R() * 0.3, lift = 0.9 - (f % 3) * 0.35, L = 4 + R() * 1.2; if (lod && f % 2) continue; let p = top.clone(), dir = v3(Math.cos(a), lift, Math.sin(a)).normalize();
        const side = v3(-Math.sin(a), 0, Math.cos(a));
        for (let s = 0; s < FS; s++) { const q = p.clone().add(dir.clone().multiplyScalar(L / FS)); dir.y -= 0.32 * 4 / FS; dir.normalize();
          const w0 = 0.6 * (1 - 0.35 * s / FS), va = fv0 + fdv * s / FS, vb = fv0 + fdv * (s + 1) / FS, lift2 = v3(0, 0.22, 0), um = fu0 + fdu / 2; // leaflets rise in a V from the midrib
          for (const sd of [-1, 1]) { const P = [p, p.clone().add(side.clone().multiplyScalar(sd * w0)).add(lift2), q.clone().add(side.clone().multiplyScalar(sd * w0 * 0.85)).add(lift2), q];
            const UV = [[um, va], [um + sd * fdu / 2, va], [um + sd * fdu / 2, vb], [um, vb]], nn = side.clone().multiplyScalar(-sd * 0.5).add(v3(0, 1, 0)).normalize();
            for (const i of [0, 1, 2, 0, 2, 3]) { const pp = P[i]; LP.push(pp.x, pp.y, pp.z); LN.push(nn.x, nn.y, nn.z); LU.push(UV[i][0], UV[i][1]); } }
          p = q; } }
      if (!lod) for (let d = 0; d < 4; d++) { const a = d * 1.57 + R(); tube([top.clone().add(v3(Math.cos(a) * 0.3, -0.2, Math.sin(a) * 0.3)), top.clone().add(v3(Math.cos(a) * 0.55, -1.3, Math.sin(a) * 0.55))], 0.16, 0.08, [0.55, 0.32, 0.13], 5, 0.2); } // date clusters
    } else { // burnet: a low thorny dome of twig clusters
      cluster(v3(0, 0.45, 0), 0.75, 0.5, 24, 1.0, 3, R);
    }
    const g = new THREE.BufferGeometry(), nb = BP.length / 3;
    g.setAttribute('position', new THREE.Float32BufferAttribute([...BP, ...LP], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([...BN, ...LN], 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([...BU, ...new Array(nb * 2 - BU.length).fill(0), ...LU], 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute([...BC, ...new Array(LP.length).fill(1)], 3));
    g.addGroup(0, nb, 0); g.addGroup(nb, LP.length / 3, 1); g.computeBoundingSphere(); return window.__weld ? window.__weld(g) : g;
  }
  // per species: scale range. 0 olive, 1 oak, 2 date palm, 3 burnet, 4 carob, 5 terebinth, 6 sycamore fig, 7 fig
  const kinds = [[0.9, 1.25], [0.85, 1.2], [0.85, 1.15], [0.8, 1.3], [0.85, 1.2], [0.85, 1.25], [0.9, 1.3], [0.8, 1.15]];
  const VAR = 3, vegGeo = kinds.map((_, k) => Array.from({ length: VAR }, (_, v) => treeGeo(k, v + 1))),
    vegLow = kinds.map((_, k) => Array.from({ length: VAR }, (_, v) => treeGeo(k, v + 1, 1))),
    vegFar = kinds.map((_, k) => Array.from({ length: VAR }, (_, v) => treeGeo(k, v + 1, 2)));
  const PH = matchMedia('(pointer: coarse)').matches; let NEAR = PH ? 120 : 320, MID = PH ? 360 : 800; // full-detail trees within NEAR, light ones up to MID, the lightest beyond; burnet only near
  const vegMats = [barkMat, leafMat];
  // every wood has a tint for each tree, if only white: with and without one are two shaders, and going to and fro between them costs a look-up each time
  const white = (im) => { im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(im.instanceMatrix.count * 3).fill(1), 3); return im; };
  window.__trees = { vegGeo, vegLow, vegFar, vegMats, white };
  const jericho = [(35.444 - 35.2354) * 94370 * 1 + 0, -(31.857 - 31.7781) * 111000]; // data x east, z south
  const hash = (a, b) => { let h = Math.imul(a * 73856093 ^ b * 19349663, 2654435761); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  let vegEx = null; // settlements from sites.json: no wild trees inside them
  function vegBlocked(gx, gz) {
    if (!vegEx) { vegEx = [];
      for (const st of sites.sites) { if (st.outside_terrain) continue; const r = st.r || (st.houses ? 14 * Math.sqrt(Math.min(st.houses, 320)) + 45 : 130); vegEx.push([st.gx, st.gz, r]);
        if (st.id === 'herodium') vegEx.push([st.gx + 420, st.gz + 30, 70], [st.gx + 300, st.gz + 40, 85]);
        if (st.id === 'jericho_hippo') for (let k = 0; k < 5; k++) vegEx.push([st.gx - 40 - k * 70, st.gz, 75]);
        if (st.id === 'balsam') vegEx.push([st.gx, st.gz, 110]); }
      for (const [, la, lo, n] of sites.hamlets) vegEx.push([6 + (la - 31.7781) * 111000, 25 + (lo - 35.2354) * 94370, 8.5 * Math.sqrt(n) + 26]); }
    for (const [x, z, r] of vegEx) if ((gx - x) ** 2 + (gz - z) ** 2 < r * r) return true;
    return onRoad(gx, gz, 8);
  }
  function vegFor(ix, iz, h, nm) {
    const lists = Array.from({ length: kinds.length * VAR }, () => []), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    for (let r = 1; r < S - 1; r++) for (let c = 1; c < S - 1; c++) {
      const i = r * S + c, x = ix * T + c * ST, z = iz * T + r * ST, [gx, gz] = toGame(x, z);
      const O = window.__outskirts, city = outside(gx, gz) === 0; if (city ? !(O && O.open(gx, gz) && O.edge(gx, gz) > 14) : outside(gx, gz) < 30) continue; if (O && (!O.free(gx, gz) || city && (O.houseNear(gx, gz, 9) || Math.abs(gz - 333) < 14))) continue; // the city has its own planting; none by the walls (War 5.6.2; Bava Batra 2:7), in the gardens, over the tombs
      if (vegBlocked(gx, gz)) continue;                         // no trees inside walls, houses or courts
      if (blend(gx, gz, h[i] / 10) < seaAt(gx, gz) + 3) continue;
      const slope = 1 - nm[i * 3 + 1], dem = h[i] / 10, k = hash(ix * 4096 + c, iz * 4096 + r);
      const dj = Math.hypot(x - jericho[0], z - jericho[1]);
      let kind = -1;
      const de = Math.hypot(x - 14441, (z - 35154) * 1.4); // the springs of En Gedi: "palms of En Gedi", with the balsam gardens below
      if (de < 420 && dem < -200) { if (k < 0.42 * (1 - de / 420) + 0.06) kind = 2; else if (k > 0.9 && k < 0.95) kind = 4; }
      else if (dj < 2600 && dem < -150) { if (k < 0.55 * (1 - dj / 2600) + 0.08) kind = 2; else if (k > 0.9 && k < 0.93) kind = 6; }   // Jericho: palms, a few sycamores
      else if (z < -NORTH) {                                     // Galilee, Carmel, Golan: oak woods on the slopes, terraces of olives, palms and sycamores by the Sea of Galilee, open valley fields
        const warm = dem < -120 && x > 20000;
        if (warm) { if (k < 0.012) kind = 2; else if (k < 0.022) kind = 6; else if (slope < 0.2 && k < 0.05) kind = 0; else if (k > 0.97) kind = 3; }
        else if (dem < 60 && x < 0) { if (k < 0.02) kind = 6; else if (k < 0.04) kind = 4; else if (k > 0.985) kind = 1; }
        else if (slope < 0.02) { if (k < 0.012) kind = 0; }        // ploughed land
        else if (slope < 0.12 && k < 0.16) kind = 0; else if (k > (x > 33000 ? 0.95 : 0.86)) kind = 1; else if (k > 0.6 && k < 0.7) kind = 3; else if (k > 0.2 && k < 0.23) kind = 5; else if (k > 0.23 && k < 0.25) kind = 4; else if (k > 0.25 && k < 0.262) kind = 7;
      }
      else if (x < 3500 && dem > 350) {                          // hill country: terraces of olives, oaks, terebinths, carobs, figs
        if (slope < 0.3 && k < 0.2) kind = 0; else if (k > 0.97 - (x < -4000 ? 0.06 : 0.02)) kind = 1; else if (k > 0.6 && k < 0.75) kind = 3;
        else if (k > 0.2 && k < 0.225) kind = 5; else if (k > 0.225 && k < 0.245 && dem < 800) kind = 4; else if (slope < 0.2 && k > 0.245 && k < 0.26) kind = 7;
      } else if (x < 0 && dem > 0 && dem <= 350) {               // the Shephelah lowland: sycamores, carobs and olives
        if (k < 0.04) kind = 6; else if (k < 0.07) kind = 4; else if (slope < 0.3 && k < 0.15) kind = 0;
      } else if (x < 7000) { if (k < 0.05) kind = 3; }           // desert fringe: a few burnet bushes
      if (kind < 0) continue;
      const [s0, s1] = kinds[kind], s = s0 + (s1 - s0) * hash(c * 7 + 3, r * 13 + ix);
      const ox = (hash(c, r * 3 + iz) - 0.5) * ST * 0.8, oz = (hash(r, c * 5 + ix) - 0.5) * ST * 0.8;
      const [px, pz] = toGame(x + ox, z + oz); if (onRoad(px, pz, 8) || O && (city && O.edge(px, pz) < 8 || O.blocked(px, pz, 2) || !O.free(px, pz) || O.houseNear(px, pz, 5)) || dem + yOff < seaAt(px, pz) + 0.5) continue; // not on the road, not in the water
      q.setFromAxisAngle(up, hash(c * 11, r * 17) * Math.PI * 2);
      const fc = c + ox / ST, fr = r + oz / ST, c0 = fc | 0, r0 = fr | 0, a1 = fc - c0, b1 = fr - r0, j = r0 * S + c0;
      const hh = ((h[j] * (1 - a1) + h[j + 1] * a1) * (1 - b1) + (h[j + S] * (1 - a1) + h[j + S + 1] * a1) * b1) / 10;
      m.compose(new THREE.Vector3(px, (wild && wild.height(px, pz) || blend(px, pz, hh)) - 0.1, pz), q, new THREE.Vector3(s, s, s));
      lists[kind * VAR + ((hash(c * 5 + 1, r * 9 + iz) * VAR) | 0)].push(m.clone());
    }
    const g = new THREE.Group();
    const col = new THREE.Color(); g.userData.lists = [];
    lists.forEach((L, li) => { if (!L.length) return; const kind = (li / VAR) | 0, n = L.length;
      const M = new Float32Array(n * 16), Cc = new Float32Array(n * 3), P = new Float32Array(n * 2);
      L.forEach((mm, j) => { mm.toArray(M, j * 16); P[j * 2] = M[j * 16 + 12]; P[j * 2 + 1] = M[j * 16 + 14];
        const v = hash(j * 3 + li, ix * 7 + iz); col.setRGB(0.88 + v * 0.22, 0.9 + v * 0.18, 0.86 + (1 - v) * 0.2); col.toArray(Cc, j * 3); });
      const e = { li, kind, n, M, C: Cc, P, mesh: null };
      if (kind !== 3) { const im = new THREE.InstancedMesh(vegFar[kind][li % VAR], vegMats, n); im.instanceMatrix.array.set(M);
        im.instanceColor = new THREE.InstancedBufferAttribute(Cc.slice(), 3); im.computeBoundingSphere(); im.receiveShadow = true; e.mesh = im; g.add(im); }
      g.userData.lists.push(e); });
    return g;
  }
  const TRUNK = [0.34, 0.3, 0.2, 0, 0.3, 0.26, 0.42, 0.22]; // metres from the middle of the trunk; one walks through the low bushes
  const trunks = (k, veg) => { if (!window.__way) return; const L = []; if (veg) for (const e of veg.userData.lists) if (TRUNK[e.kind]) for (let j = 0; j < e.n; j++) L.push({ shape: SHAPES[e.kind] ||= __way.disc(TRUNK[e.kind]), x: e.P[j * 2], y: e.M[j * 16 + 13], z: e.P[j * 2 + 1], m: [e.M[j * 16 + 5], 0, 0, e.M[j * 16 + 5]] }); __way.things('trees ' + k, L, true); }, SHAPES = [];
  window.__trunk = TRUNK; const chunks = new Map(), tiles = new Map();
// Decode directly into bytes. Older phones only need a small temporary
// binary string, even for the multi-megabyte landscape pack.
function packBytes(text) {
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(text);
  const data = text.replace(/[\t\n\f\r ]+/g, '');
  const size = 65536; // whole groups of four base64 characters
  const out = new Uint8Array(Math.floor(data.replace(/=+$/, '').length * 3 / 4));
  let offset = 0;
  for (let start = 0; start < data.length; start += size) {
    const part = data.slice(start, start + size);
    if (start + size < data.length && part.includes('=')) throw Error('Invalid pack padding');
    const bytes = atob(part);
    for (let i = 0; i < bytes.length; i++) out[offset++] = bytes.charCodeAt(i);
  }
  return out;
}
  async function unpack({ list, z }) { // a pack as build.mjs writes it: all its tiles in one compressed run, a flat tile as "=height"
    const b = packBytes(z), all = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()), out = {}; let at = 0;
    for (const [k, n] of list) out[k] = typeof n === 'string' ? n : all.subarray(at, at += n);
    return out; }
  const chunk = (cx, cz) => { const k = cx + '_' + cz; if (!chunks.has(k)) chunks.set(k, J(`packs/${k}.json?v=113`).then(unpack).catch(() => { chunks.delete(k); return {}; })); return chunks.get(k); };
  function load(ix, iz) {
    const k = ix + '_' + iz; if (tiles.has(k) || ix < meta.ix[0] || ix > meta.ix[1] || iz < meta.iz[0] || iz > meta.iz[1] || (iz > -37 && ix > 16)) return;
    const t = {}; tiles.set(k, t);
    chunk(packOf(ix), packOf(iz)).then((c) => {
      if (tiles.get(k) !== t) return; if (!c[k]) { tiles.delete(k); return; }
      t.h = t.raw = dec(c[k]); if (wild) t.sl = wild.slopes(t.h);
      if (patches.length) { const [gx, gz] = toGame(ix * T, iz * T); if (patches.some((p) => p.x + p.hw > gx - T && p.x - p.hw < gx && p.z + p.hd > gz && p.z - p.hd < gz + T)) t.h = t.raw.map((h, i) => Math.round(patched(gx - ((i / S) | 0) * ST, gz + (i % S) * ST, h / 10) * 10)); } t.mesh = tileMesh(ix, iz, t.h); if (hole) cutTile(ix, iz, t.mesh); grp.add(t.mesh);
      t.veg = vegFor(ix, iz, t.h, t.mesh.geometry.attributes.normal.array); grp.add(t.veg); trunks(k, t.veg); nearDirty = true; last = '';
    }).catch((e) => console.warn('terrain tile', k, e)); // the tile stays marked, so a broken pack is not retried every frame
  }
  let last = '';
  const nearGrp = new THREE.Group(); grp.add(nearGrp); let nearAt = [1e9, 1e9], touched = new Set(), nearDirty = false;
  function updateNear(gx, gz) { // full-detail trees round the player; their light copies are hidden meanwhile
    if (!nearDirty && Math.hypot(gx - nearAt[0], gz - nearAt[1]) < 60) return; nearAt = [gx, gz]; nearDirty = false; if (PH) { const d = window.__detail ?? 0.6; NEAR = 60 + 100 * d; MID = 180 + 300 * d; }
    const acc = new Map(), now = new Set(), zero = new Float32Array(16);
    for (const t of tiles.values()) { if (!t.veg) continue; for (const e of t.veg.userData.lists) {
      let hit = false; const A = e.mesh && e.mesh.instanceMatrix.array;
      for (let j = 0; j < e.n; j++) { const d = Math.hypot(e.P[j * 2] - gx, e.P[j * 2 + 1] - gz), near = d < (e.kind === 3 ? 180 : MID);
        if (near) { hit = true; const id = e.li + (e.kind !== 3 && d > NEAR ? 1000 : 0); let a = acc.get(id); if (!a) acc.set(id, a = { M: [], C: [] }); a.M.push(e.M.subarray(j * 16, j * 16 + 16)); a.C.push(e.C.subarray(j * 3, j * 3 + 3)); }
        if (A) A.set(near ? zero : e.M.subarray(j * 16, j * 16 + 16), j * 16); }
      if (A && (hit || touched.has(e))) e.mesh.instanceMatrix.needsUpdate = true; if (hit) now.add(e); } }
    touched = now;
    for (const m of [...nearGrp.children]) { nearGrp.remove(m); m.dispose(); }
    for (const [id, a] of acc) { const li = id % 1000, mid = id >= 1000, kind = (li / VAR) | 0, im = new THREE.InstancedMesh((mid ? vegLow : vegGeo)[kind][li % VAR], vegMats, a.M.length);
      a.M.forEach((m, j) => im.instanceMatrix.array.set(m, j * 16)); const cc = new Float32Array(a.C.length * 3); a.C.forEach((c, j) => cc.set(c, j * 3));
      im.instanceColor = new THREE.InstancedBufferAttribute(cc, 3); im.computeBoundingSphere(); im.castShadow = kind !== 3 && !mid; im.receiveShadow = true; nearGrp.add(im); }
  }

  // Limestone rocks: each a rough convex block cut by a few planes, with bedding layers stepped into it,
  // the way Judean limestone weathers into ledges. Placed only in a window around the player, more on steep ground.
  function rockGeo(seed) {
    const R = rand(seed * 7919 + 13), planes = [];
    const nf = 5 + (R() * 4 | 0), tilt = (R() - 0.5) * 0.5;
    for (let j = 0; j < nf; j++) { const a = (j + (R() - 0.5) * 0.5) / nf * 6.2832; planes.push([Math.cos(a), (R() - 0.5) * 0.5, Math.sin(a), 0.8 + R() * 0.3]); }
    planes.push([0, 1, 0, 0.55 + R() * 0.25], [tilt, -1, 0, 0.45]);                  // flat-ish top, buried base
    for (let j = 0; j < 4; j++) { const a = R() * 6.2832; planes.push([Math.cos(a), 0.9 + R(), Math.sin(a), 0.95 + R() * 0.2]); } // worn shoulders
    const layer = 0.16 + R() * 0.12, dip = (R() - 0.5) * 0.25, ph = R();
    const g = new THREE.IcosahedronGeometry(1, 3), P = g.attributes.position, C = [], d = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) {
      d.fromBufferAttribute(P, i).normalize();
      let r = 9; for (const [x, y, z, w] of planes) { const k = (d.x * x + d.y * y + d.z * z) / Math.hypot(x, y, z); if (k > 0.01) r = Math.min(r, w / k); }
      r = Math.min(r, 1.4);
      const y = d.y * r + d.x * r * dip, f = ((y / layer + ph) % 1 + 1) % 1;            // position inside its bedding layer
      const notch = Math.max(0, 1 - Math.abs(f - 0.08) / 0.08);                         // a recessed seam at each layer's base
      const n = Math.sin(d.x * 9.1 + d.z * 7.3) * Math.sin(d.y * 8.3 + d.x * 5.1);
      r *= 1 - 0.07 * notch * (1 - Math.abs(d.y)) + 0.025 * n;
      P.setXYZ(i, d.x * r * 1.15, d.y * r, d.z * r);
      const lich = Math.max(0, Math.sin(d.x * 13 + d.z * 11) * Math.sin(d.y * 12 + 1.3) - 0.55) * 1.6; // grey-orange lichen patches
      const v = 0.86 + 0.1 * n - 0.22 * notch - 0.12 * Math.max(0, -d.y);
      C.push(v * (0.93 + 0.05 * lich), v * (0.9 - 0.02 * lich), v * (0.84 - 0.12 * lich));
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
  }
  const rockMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.93, metalness: 0, color: 0xa59b89 });
  const RV = 4, RCAP = 700, rockGeos = Array.from({ length: RV }, (_, i) => rockGeo(i + 1));
  const rockMeshes = rockGeos.map((g) => { const im = new THREE.InstancedMesh(g, rockMat, RCAP); im.count = 0; im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; grp.add(im); return im; });
  let rockAt = [1e9, 1e9], rockWait = 0;
  function updateRocks(gx, gz) {
    if (Math.hypot(gx - rockAt[0], gz - rockAt[1]) < 35 || rockWait-- > 0) return;
    const STEP = 5, RAD = 210, m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), cnt = new Array(RV).fill(0);
    let missing = false;
    const x0 = Math.floor((gx - RAD) / STEP), x1 = Math.ceil((gx + RAD) / STEP), z0 = Math.floor((gz - RAD) / STEP), z1 = Math.ceil((gz + RAD) / STEP);
    for (let a = x0; a <= x1; a++) for (let b = z0; b <= z1; b++) {
      const k = hash(a * 31 + 7, b * 17 + 3); if (k > 0.16) continue;
      const px = (a + hash(a, b * 3)) * STEP, pz = (b + hash(b, a * 5)) * STEP;
      if ((px - gx) ** 2 + (pz - gz) ** 2 > RAD * RAD || outside(px, pz) < 40 || vegBlocked(px, pz)) continue;
      const h0 = heightAt(px, pz); if (h0 == null) { missing = true; continue; }
      const hx = heightAt(px + 3, pz), hz = heightAt(px, pz + 3); if (hx == null || hz == null) continue;
      const slope = Math.hypot(hx - h0, hz - h0) / 3, [dx] = toData(px, pz);
      const want = 0.025 + 0.35 * Math.min(1, slope * 1.6) + (dx > 3500 ? 0.06 : 0);   // bare slopes and the desert carry more stone
      if (k > want * 0.16) continue;
      const vi = (hash(a * 3, b * 7) * RV) | 0; if (cnt[vi] >= RCAP) continue;
      const big = hash(a * 13, b * 11), sc = big > 0.94 ? 1.8 + (big - 0.94) * 25 : 0.35 + big * big * 1.4;
      e.set((hash(a, b) - 0.5) * 0.25 + Math.atan2(hz - h0, 3) * 0.6, hash(b * 7, a) * 6.2832, (hash(b, a) - 0.5) * 0.25 - Math.atan2(hx - h0, 3) * 0.6);
      q.setFromEuler(e);
      m.compose(new THREE.Vector3(px, h0 - sc * 0.14, pz), q, new THREE.Vector3(sc, sc * (0.8 + hash(a * 5, b) * 0.5), sc));
      rockMeshes[vi].setMatrixAt(cnt[vi]++, m);
    }
    rockMeshes.forEach((im, i) => { im.count = cnt[i]; im.instanceMatrix.needsUpdate = true; });
    if (!missing) rockAt = [gx, gz]; else rockWait = 30;   // tiles still streaming: try again shortly
  }
  function update(gx, gz, radius = o.radius ?? 2) {   // call every frame; work only when the player crosses a tile
    updateNear(gx, gz); if (wild) wild.update(gx, gz); else updateRocks(gx, gz);
    const [x, z] = toData(gx, gz), ix = Math.floor(x / T), iz = Math.floor(z / T), key = ix + '_' + iz + '_' + radius;
    if (key === last) return; last = key;
    for (let a2 = -radius; a2 <= radius; a2++) for (let b2 = -radius; b2 <= radius; b2++) load(ix + a2, iz + b2);
    for (const [k, t] of tiles) if (t.veg) { const [tx, tz] = k.split('_').map(Number); t.veg.visible = Math.max(Math.abs(tx - ix), Math.abs(tz - iz)) <= 1; }
    for (const [k, t] of tiles) { const [tx, tz] = k.split('_').map(Number);
      if (Math.max(Math.abs(tx - ix), Math.abs(tz - iz)) > radius + 1) {
        // Drop pending requests too. Their completion checks tile identity
        // before building meshes at a location the player has already left.
        tiles.delete(k);
        if (!t.mesh) continue;
        grp.remove(t.mesh); t.mesh.geometry.dispose(); if (t.veg) { grp.remove(t.veg); t.veg.children.forEach((im) => im.dispose()); trunks(k); nearDirty = true; } } }
    for (const [k] of chunks) { const [cx, cz] = k.split('_').map(Number);   // drop chunk text far away
      if (Math.max(Math.abs(cx - packOf(ix)), Math.abs(cz - packOf(iz))) > 1) chunks.delete(k); }
  }
  function heightAt(gx, gz) { if (wild) return wild.heightAt(gx, gz);           // game ground height from loaded tiles (null if not loaded)
    const [x, z] = toData(gx, gz), ix = Math.floor(x / T), iz = Math.floor(z / T), t = tiles.get(ix + '_' + iz);
    if (!t || !t.h) return null;
    const c = (x - ix * T) / ST, r = (z - iz * T) / ST, c0 = Math.min(S - 2, c | 0), r0 = Math.min(S - 2, r | 0), fc = c - c0, fr = r - r0, h = t.h, i = r0 * S + c0;
    return blend(gx, gz, tri(h[i], h[i + 1], h[i + S], h[i + S + 1], fc, fr) / 10);
  }
  const sites = await J('sites.json?v=157'); if (sites.sea) window.__seaLevel = SEA = sites.sea.level + yOff; sites.hamlets = await J('hamlets.json?v=121').catch(() => []); // [id, lat, lon, houses, people, name]
  for (const s of sites.sites) { [s.gx, s.gz] = toGame(s.x, s.z); s.gy = blend(s.gx, s.gz, s.y); }
  // the shore path stops at the foot of Masada's western ascent: no caravan goes up to the fortress, which has its own paths
  const toMasada = sites.roads.find((r) => r.id === 'r_engedi').xyz; if (toMasada.length === 2706) toMasada.splice(2682, 24, [10974.6, -38.4, 51195.9]);
  for (const r of sites.roads) r.game = r.xyz.map(([x, y, z]) => { const [gx, gz] = toGame(x, z); return [gx, blend(gx, gz, y), gz]; });
  // the roads by squares of 32 m, to ask quickly whether a point lies on one
  const roadAt = new Map(); for (const r of sites.roads) for (let i = 0; i + 1 < r.game.length; i++) { const a = r.game[i], b = r.game[i + 1], q = (v) => Math.floor(v / 32);
    for (let u = q(Math.min(a[0], b[0]) - 9); u <= q(Math.max(a[0], b[0]) + 9); u++) for (let w = q(Math.min(a[2], b[2]) - 9); w <= q(Math.max(a[2], b[2]) + 9); w++) { const k = u * 8192 + w; if (!roadAt.has(k)) roadAt.set(k, []); roadAt.get(k).push(a[0], a[2], b[0], b[2]); } }
  function onRoad(x, z, m = 2.6) { // m up to 9 metres from the middle of the road
    const L = roadAt.get(Math.floor(x / 32) * 8192 + Math.floor(z / 32)); if (!L) return false;
    for (let i = 0; i < L.length; i += 4) { const ux = L[i + 2] - L[i], uz = L[i + 3] - L[i + 1], t = Math.max(0, Math.min(1, ((x - L[i]) * ux + (z - L[i + 1]) * uz) / (ux * ux + uz * uz || 1))); if ((x - L[i] - t * ux) ** 2 + (z - L[i + 1] - t * uz) ** 2 < m * m) return true; }
    return false; }
  if (window.createWild) { vegBlocked(0, 0); const eg = toGame(14441, 35154);
    wild = window.createWild(THREE, grp, { box, T, S, ST, tiles, blend, outside, toData, toGame, tint, sites, SEA, yOff, anchor, tileY, tri, vegCircles: () => vegEx, seaAt, east, patched, covered, time: window.__wildT = { value: 0 },
      oasis: (x, z) => 1 - sm(Math.hypot(x - eg[0], (z - eg[1]) * 1.4), 140, 420), // the springs of En Gedi
      cutTiles(h) { hole = h; for (const [k, t] of tiles) if (t.mesh) { const [ix, iz] = k.split('_').map(Number); cutTile(ix, iz, t.mesh); } } });
    mat = wild.groundMat; }
  (window.__areaBusy ||= []).push(() => { for (const t of tiles.values()) if (!t.mesh) return 'ground'; return nearDirty && 'trees'; });
  function dispose() { for (const t of tiles.values()) if (t.mesh) t.mesh.geometry.dispose(); tiles.clear(); chunks.clear(); scene.remove(grp); }
  function repatch() { for (const [k, t] of [...tiles]) if (t.mesh) { grp.remove(t.mesh); t.mesh.geometry.dispose(); if (t.veg) { grp.remove(t.veg); t.veg.children.forEach((im) => im.dispose()); trunks(k); } tiles.delete(k); } nearDirty = true; last = ''; if (wild) { wild.fine.drop(); wild.wide.drop(); wild.redo(); wild.holes(); } } // after a site added its own ground
  return { group: grp, wild, seaAt, waters, repatch, update, heightAt, onRoad, sites, toGame, toData, dispose, meta, yOff };
}

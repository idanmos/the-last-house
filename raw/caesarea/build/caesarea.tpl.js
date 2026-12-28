// Caesarea in the summer of 66 CE: Herod's harbour, the temple of Rome and Augustus, the governor's palace, the hippodrome, the theatre,
// about 790 houses, and the synagogue with the narrow passage where the quarrel began (Josephus, War 2.284-292).
// The stones come from baked/caesarea*.txt, drawn by baked.js. Here: the ground under the town, the places, and the water of the palace pool.
// Site metres: e = east, n = north of 32.5005 N, 34.8925 E. Game: X = GX + n, Z = GZ + e.
(() => {
  const GX = 80192, GZ = -32335, W = @W@, H = @H@, E0 = -760, N0 = -760, S = 8, KIT = @KIT@, WATER = @WATER@, FIRES = @FIRES@; // FIRES: the fire of the great tower and the lamps of the synagogue
  let g = null;
  (async () => { // the ground, a height every 8 m
    const a = Uint8Array.from(atob('@GRID@'), (c) => c.charCodeAt(0)), z = new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()), n = W * H, o = new Int16Array(n);
    for (let j = 0; j < H; j++) for (let i = 0, p = 0; i < W; i++) { const k = j * W + i; p = (p + (z[k] | z[n + k] << 8)) << 16 >> 16; o[k] = p; }
    g = o; if (window.__regions && window.__regions.repatch) window.__regions.repatch();
  })();
  const c = Math.cos(0.20246), s = Math.sin(0.20246); // the streets are turned 11.6 degrees
  function ground(X, Z, base) {
    if (!g) return base; const n = X - GX, e = Z - GZ, u = (e - E0) / S, v = (n - N0) / S, i = Math.max(0, Math.min(W - 2, u | 0)), j = Math.max(0, Math.min(H - 2, v | 0)), a = u - i, b = v - j, k = j * W + i;
    const y = ((g[k] * (1 - a) + g[k + 1] * a) * (1 - b) + (g[k + W] * (1 - a) + g[k + W + 1] * a) * b) / 50;
    for (const w of WATER) { const [x, z] = w.poly[0], [x2, z2] = w.poly[2]; if (Math.hypot(e - (x + x2) / 2, -n - (z + z2) / 2) < 75) return Math.min(y - 1.3, w.y - 1.5); } // deep enough under the palace pool
    const p = (e + 130) * c - (n + 12) * s, q = (e + 130) * s + (n + 12) * c; // inside the walls our own stones are the ground: the land stays a little under them
    return p < 390.5 && q < 699.5 && q > -560.5 && y > -1 ? y - 1.3 : y;
  }
  (window.__landPatches ||= []).push({ id: 'caesarea', x: GX + 50, z: GZ - 120, hw: 800, hd: 630, rot: 0, fade: 120, h: ground });
  // people who go about: some alone, some two together, on closed walks through the streets
  const rnd = (n) => { const q = Math.sin(n * 91.7 + 3.1) * 43758.5453; return q - Math.floor(q); };
  function walkers(site) { const out = [], tours = (site.extra.tours || []).map((T) => T.map(([x, y, z]) => [GX - z, y + site.yOff, GZ + x]));
    tours.forEach((T, i) => { const n = Math.min(14, Math.max(3, T.length / 3 | 0)), greek = tours[i][0][0] < GX + 370 ? 'greek' : ''; for (let k = 0; k < n; k++) { const id = i * 20 + k, leg = Math.floor(k / n * T.length), pace = 0.95 + rnd(id) * 0.4, side = 0.15 + rnd(id + 0.5) * 0.35, P = T[leg], add = (s) => out.push({ x: P[0], y: P[1], z: P[2], yaw: 0, tour: T, leg, pace, side: s, job: '', group: rnd(id + 0.2) < 0.6 ? greek : '' }); add(side); if (rnd(id + 0.7) < 0.3) add(side - 0.75); } });
    return out; }
  let pool = null, stands = null; const fires = [];
  if (window.__baked) window.__baked.add('caesarea', { gx: GX, gz: GZ, v: '@V@', reach: 3500, sea: 1500, ahead: 280,
    group: (e, z) => (Math.hypot(e + 57, z + 480) > 110 && Math.abs(Math.sin(e * 12.99 + z * 78.2)) < 0.6 ? 'greek' : ''), // a mixed town: Greeks and Syrians the greater part, Jews round the synagogue (the shares are a guess)
    ready(site) { const T = window.THREE; pool = new T.Group(); for (const w of WATER) { const sh = new T.Shape(w.poly.map(([x, z]) => new T.Vector2(x, z))), q = new T.ShapeGeometry(sh), P = q.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, -P.getY(i), 0, P.getX(i)); q.computeVertexNormals(); if (q.attributes.normal.getY(0) < 0) { q.index.array.reverse(); q.computeVertexNormals(); }
      const m = new T.Mesh(q, window.__matLib.get(7)); m.position.set(GX, w.y + site.yOff, GZ); m.renderOrder = 2; m.name = 'caesarea pool'; pool.add(m); } window.__scene.add(pool);
      const T3 = window.THREE, L = site.extra.lamps, at = new T3.Object3D(), g = new T3.LatheGeometry([[0.17, 0], [0.18, 0.04], [0.04, 0.1], [0.03, 1.3], [0.13, 1.37], [0.14, 1.43], [0, 1.4]].map(([x, y]) => new T3.Vector2(x, y)), 12); // lamps on bronze stands round the main places
      stands = new T3.InstancedMesh(g, new T3.MeshStandardMaterial({ color: 0x5b4426, roughness: 0.5, metalness: 0.6 }), L.length); stands.castShadow = stands.receiveShadow = true;
      const fire = (e, y, z, size) => { const q = { x: GX - z, y: y + site.yOff, z: GZ + e, size, phase: e * 0.7 + z, kind: 2 }; fires.push(q); lamps.push(q); };
      L.forEach(([e, y, z], i) => { at.position.set(GX - z, y + site.yOff, GZ + e); at.updateMatrix(); stands.setMatrixAt(i, at.matrix); fire(e, y + 1.42, z, 0.5); }); FIRES.forEach((q) => fire(...q)); stands.computeBoundingSphere(); window.__scene.add(stands);
      if (window.__avenue && __avenue.guests) __avenue.guests('caesarea walks', walkers(site)); },
    gone() { if (window.__avenue && __avenue.guests) __avenue.guests('caesarea walks', null); if (pool) { window.__scene.remove(pool); pool.children.forEach((m) => m.geometry.dispose()); pool = null; } if (stands) { window.__scene.remove(stands); stands.geometry.dispose(); stands.material.dispose(); stands = null; } for (const q of fires.splice(0)) { const i = lamps.indexOf(q); if (i >= 0) lamps.splice(i, 1); } } });
  (window.__villageKit ||= {}).caesarea = KIT;
  (window.__siteBuild ||= {}).caesarea = () => null; // everything is drawn by baked.js
})();

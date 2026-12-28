// Real terrain around Jerusalem (Copernicus GLO-30), streamed in chunks, for "The Last House".
// Usage:
//   import {createRegions} from './regions/terrain_regions.js';
//   const regions = await createRegions(THREE, scene, {base:'regions/', cityHeight:height});
//   each frame: regions.update(player.x, player.z);   ground: regions.heightAt(x, z)
// Game axes: 1 unit = 1 m, Y up, +X north, +Z east. Data axes: x east, z south, origin = Temple Mount.
export async function createRegions(THREE, scene, o = {}) {
  const base = o.base ?? 'regions/';
  const anchor = o.anchor ?? { x: 6, z: 25 };          // game position of the Temple (data origin)
  const box = o.cityBox ?? { x0: -980, x1: 1550, z0: -980, z1: 1550 }; // game world, terrain hidden under it
  const fade = o.fade ?? 400;                           // metres to blend from city ground to real ground
  const cityH = o.cityHeight;                           // game height(x,z); null = no blending
  const yOff = o.heightOffset ?? (cityH ? cityH(anchor.x, anchor.z) - 743.3 : -743.3); // DEM is 743.3 m at the Temple
  const J = (u) => fetch(base + u).then((r) => r.json());
  const meta = await J('meta.json');
  const T = meta.tile.size_m, S = meta.tile.samples, ST = meta.tile.spacing_m, CH = meta.chunk.tiles_per_side;
  const dec = (b) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Int16Array(u.buffer); };

  const toGame = (x, z) => [anchor.x - z, anchor.z + x];   // data -> game
  const toData = (gx, gz) => [gz - anchor.z, anchor.x - gx]; // game -> data
  const outside = (gx, gz) => Math.hypot(Math.max(box.x0 - gx, 0, gx - box.x1), Math.max(box.z0 - gz, 0, gz - box.z1));
  function blend(gx, gz, h) {            // real height in game units, faded into the city ground
    h += yOff; if (!cityH) return h;
    const d = outside(gx, gz); if (d >= fade) return h;
    const ex = Math.min(box.x1, Math.max(box.x0, gx)), ez = Math.min(box.z1, Math.max(box.z0, gz));
    const t = d / fade, k = t * t * (3 - 2 * t);
    return d === 0 ? cityH(gx, gz) - 3 : cityH(ex, ez) * (1 - k) + h * k; // under the city: just below its ground
  }

  const grp = new THREE.Group(); scene.add(grp);
  const mat = o.material ?? new THREE.MeshLambertMaterial({ vertexColors: true });
  const K = (h) => new THREE.Color(h), RED = K('#a4825f'), SCRUB = K('#7d8257'), CHALK = K('#e2cda2'), MARL = K('#c3a57f'), ROCK = K('#d9d1bf');
  const a = new THREE.Color(), b = new THREE.Color(), sm = THREE.MathUtils.smoothstep;
  function tint(x, slope, out) {        // terra rossa + scrub in the west, chalk desert east of the watershed
    a.copy(RED).lerp(SCRUB, 0.55 * (1 - Math.min(1, slope * 3)));
    b.copy(CHALK).lerp(MARL, Math.min(1, slope * 2.5));
    return out.copy(a).lerp(b, sm(x, 3500, 11000)).lerp(ROCK, sm(slope, 0.25, 0.6) * 0.55);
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
    const nm = g.attributes.normal.array, col = new THREE.Color();
    for (let i = 0; i < n; i++) { tint(ix * T + (i % S) * ST, 1 - nm[i * 3 + 1], col); c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; return m;
  }

  const chunks = new Map(), tiles = new Map();
  const chunk = (cx, cz) => { const k = cx + '_' + cz; if (!chunks.has(k)) chunks.set(k, J(`chunks/${k}.json`).catch(() => { chunks.delete(k); return {}; })); return chunks.get(k); };
  function load(ix, iz) {
    const k = ix + '_' + iz; if (tiles.has(k) || ix < meta.ix[0] || ix > meta.ix[1] || iz < meta.iz[0] || iz > meta.iz[1]) return;
    const t = {}; tiles.set(k, t);
    chunk(Math.floor(ix / CH), Math.floor(iz / CH)).then((c) => {
      if (tiles.get(k) !== t) return; if (!c[k]) { tiles.delete(k); return; }
      t.h = dec(c[k]); t.mesh = tileMesh(ix, iz, t.h); grp.add(t.mesh);
    });
  }
  let last = '';
  function update(gx, gz, radius = o.radius ?? 2) {   // call every frame; work only when the player crosses a tile
    const [x, z] = toData(gx, gz), ix = Math.floor(x / T), iz = Math.floor(z / T), key = ix + '_' + iz + '_' + radius;
    if (key === last) return; last = key;
    for (let a2 = -radius; a2 <= radius; a2++) for (let b2 = -radius; b2 <= radius; b2++) load(ix + a2, iz + b2);
    for (const [k, t] of tiles) { const [tx, tz] = k.split('_').map(Number);
      if (Math.max(Math.abs(tx - ix), Math.abs(tz - iz)) > radius + 1 && t.mesh) { grp.remove(t.mesh); t.mesh.geometry.dispose(); tiles.delete(k); } }
    for (const [k] of chunks) { const [cx, cz] = k.split('_').map(Number);   // drop chunk text far away
      if (Math.max(Math.abs(cx - Math.floor(ix / CH)), Math.abs(cz - Math.floor(iz / CH))) > 1) chunks.delete(k); }
  }
  function heightAt(gx, gz) {           // game ground height from loaded tiles (null if not loaded)
    const [x, z] = toData(gx, gz), ix = Math.floor(x / T), iz = Math.floor(z / T), t = tiles.get(ix + '_' + iz);
    if (!t || !t.h) return null;
    const c = (x - ix * T) / ST, r = (z - iz * T) / ST, c0 = Math.min(S - 2, c | 0), r0 = Math.min(S - 2, r | 0), fc = c - c0, fr = r - r0, h = t.h, i = r0 * S + c0;
    return blend(gx, gz, ((h[i] * (1 - fc) + h[i + 1] * fc) * (1 - fr) + (h[i + S] * (1 - fc) + h[i + S + 1] * fc) * fr) / 10);
  }
  const sites = await J('sites.json');
  for (const s of sites.sites) { [s.gx, s.gz] = toGame(s.x, s.z); s.gy = blend(s.gx, s.gz, s.y); }
  for (const r of sites.roads) r.game = r.xyz.map(([x, y, z]) => { const [gx, gz] = toGame(x, z); return [gx, blend(gx, gz, y), gz]; });
  function dispose() { for (const t of tiles.values()) if (t.mesh) t.mesh.geometry.dispose(); tiles.clear(); chunks.clear(); scene.remove(grp); }
  return { group: grp, update, heightAt, sites, toGame, toData, dispose, meta };
}

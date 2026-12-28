  const cityRoot = new THREE.Group();
  scene.add(cityRoot);
  // Static city. Each cell is parsed once and kept. Cells are merged per material, and the heavy materials also per
  // square of the city, so each pass (view, sun shadow, far shadow) draws only the squares it sees. Only squares
  // whose cells changed are merged again.
  const cityMeshes = new Map(); // key -> merged mesh
  const cellCache = new Map();  // cell -> { n, buckets, last, sq }
  window.__cells = cellCache; window.__matLib = matLib; // read by the stones in facades.js
  const soil = () => (window.__wild && window.__wild.farMat) || matLib.get(8), HEAVY = new Set([1, 2, 3, 4, 8, 108, 9, 18, 24, 26, 28]), SQ = 260, dirtySq = new Set();
  let frameNo = 0, cityDirty = false, lastBuild = -1e9;
  const cityGround = new Map(), NOT = new Set([7, 12, 16, 18, 24, 25, 28, 108]); // cell -> its skin; never leaves, water, windows, nor the coarse open land that the finer land covers
  function groundCells(x, z) { for (const [key, m] of cityMeshes) if (key.startsWith('108@') && m.material !== soil()) m.material = soil(); // the land's soil may be ready after the city
    for (const [cell, e] of cellCache) { const d = Math.max(cell.x - x, x - cell.X, cell.z - z, z - cell.Z, 0); let s = cityGround.get(cell);
      if (s && (d > 100 || s.e !== e)) { window.__ground.remove(s.id); cityGround.delete(cell); s = null; } if (s || d > 60) continue;
      s = window.__ground.skin('city ' + cell.x + ' ' + cell.z + ' ' + (cell.page || '') + cityGround.size, { keep: (a, b, y) => y < height(a, b) + 3 }); s.e = e; cityGround.set(cell, s); for (const [texId, b] of e.buckets) if (!NOT.has(texId)) s.add(b.pos); }
    for (const [cell, s] of cityGround) if (!cellCache.has(cell)) { window.__ground.remove(s.id); cityGround.delete(cell); } }
  function rebuildCity() {
    window.__roofs = [...cellCache.values()].flatMap((e) => e.buckets.roofs);
    const lists = new Map(); // key -> [texId, verts, buckets]
    for (const e of cellCache.values()) for (const [texId, b] of e.buckets) {
      const key = HEAVY.has(texId) ? texId + '@' + e.sq : '' + texId; let l = lists.get(key); if (!l) lists.set(key, l = [texId, 0, [], e.sq]); l[1] += b.verts; l[2].push(b);
    }
    for (const [key, mesh] of cityMeshes) if (!lists.has(key)) { cityRoot.remove(mesh); mesh.geometry.dispose(); cityMeshes.delete(key); }
    for (const [key, [texId, verts, list, sq]] of lists) {
      let mesh = cityMeshes.get(key);
      if (mesh && mesh.userData.verts === verts && !(HEAVY.has(texId) && dirtySq.has(sq))) continue;
      const pos = new Float32Array(verts * 3), norm = new Int8Array(verts * 4), uv = new Float32Array(verts * 2), col = new Uint8Array(verts * 4);
      let o = 0;
      for (const b of list) { pos.set(b.pos, o * 3); norm.set(b.norm, o * 4); uv.set(b.uv, o * 2); col.set(b.col, o * 4); o += b.verts; }
      const geo = new THREE.BufferGeometry(), nb = new THREE.InterleavedBuffer(norm, 4), cb = new THREE.InterleavedBuffer(col, 4);
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      geo.setAttribute('normal', new THREE.InterleavedBufferAttribute(nb, 3, 0, true));
      if (texId === 2 || texId === 4 || texId === 10) geo.setAttribute('aRoof', new THREE.InterleavedBufferAttribute(nb, 1, 3, true));
      geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      geo.setAttribute('color', new THREE.InterleavedBufferAttribute(cb, 3, 0, true));
      if (texId === 108) { const w = new Uint8Array(verts * 4); for (let i = 0; i < w.length; i += 4) { w[i] = w[i + 3] = 255; w[i + 1] = 235; } geo.setAttribute('aW', new THREE.BufferAttribute(w, 4, true)); } // far from a road, open to the sky, not desert, above water
      geo.computeBoundingSphere();
      for (const k in geo.attributes) (geo.attributes[k].data || geo.attributes[k]).onUpload(dropArray); // the cells keep their own copy
      if (mesh) { mesh.geometry.dispose(); mesh.geometry = geo; }
      else {
        mesh = new THREE.Mesh(geo, texId === 108 ? soil() : matLib.get(texId));
        mesh.castShadow = texId !== 7 && texId !== 8 && texId !== 108 && texId !== 19 && texId !== 0 && texId !== 5;
        mesh.receiveShadow = true; if (texId === 19) mesh.renderOrder = -1; // the earth road goes under the winter stream
        mesh.matrixAutoUpdate = false;
        cityRoot.add(mesh);
        cityMeshes.set(key, mesh);
      }
      mesh.userData.verts = verts;
    }
    renderer.shadowMap.needsUpdate = true;
    cityDirty = false; dirtySq.clear();
    lastBuild = frameNo;
  }

  // Phones hold only the packs near the player. Everything else is drawn from the light far version, so the Temple Mount stands whole from the Mount of Olives.
  let farCity = null, farKey = '', farGone = false, mountGone = null;
  window.__recut = () => { cityDirty = true; for (const c of cityMeshes.keys()) if (c.includes('@')) dirtySq.add(c.split('@')[1]); }; // avenue.js has taken its street out
  function updateFarCity() {
    if (farCity) farCity.visible = Math.hypot(camera.position.x, camera.position.z) < 12000; // beyond what the camera can see
    const F = lightVolume.far; if (!F || !packedWorld) return;
    if (!farCity) {
      const g = new THREE.BufferGeometry(), nor = new Int8Array(F.V * 4), P = F.pos, a = new THREE.Vector3(), b = new THREE.Vector3(), S = [0.04, 0.01, 0.05];
      for (let i = 0; i < F.V * 4; i += 12) { a.set((P[i + 4] - P[i]) * S[0], (P[i + 5] - P[i + 1]) * S[1], (P[i + 6] - P[i + 2]) * S[2]); b.set((P[i + 8] - P[i]) * S[0], (P[i + 9] - P[i + 1]) * S[1], (P[i + 10] - P[i + 2]) * S[2]);
        a.cross(b).normalize(); for (let k = 0; k < 12; k += 4) { nor[i + k] = a.x * 127; nor[i + k + 1] = a.y * 127; nor[i + k + 2] = a.z * 127; } }
      const at = (arr, n) => new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(arr, 4), 3, 0, n);
      g.setAttribute('position', at(P, false)); g.setAttribute('normal', at(nor, true)); g.setAttribute('color', at(F.col, true));
      g.setIndex(new THREE.BufferAttribute(new Uint32Array(F.V), 1).setUsage(THREE.DynamicDrawUsage));
      const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 });
      m.onBeforeCompile = (sh) => { sh.uniforms.uRing = window.__wild ? window.__wild.uniforms.uRing : { value: new THREE.Vector4(1e9, 1e9, 1e9, 1e9) }; sh.fragmentShader = 'varying vec2 vXZ; ' + window.__outskirts.GLSL + '\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n if (openLand(vXZ) && vXZ.x > uRing.x && vXZ.y > uRing.y && vXZ.x < uRing.z && vXZ.y < uRing.w) discard;'); /* the finer land is drawn there */ sh.vertexShader = 'varying vec2 vXZ;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vXZ = (modelMatrix * vec4(position, 1.0)).xz;').replace('#include <color_vertex>', '#include <color_vertex>\n vColor.rgb *= vColor.rgb;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normal * vec3(0.04, 0.01, 0.05);'); }; // undoes the scale of the mesh
      m.customProgramCacheKey = () => 'far';
      farCity = new THREE.Mesh(g, m); farCity.scale.set(...S); farCity.updateMatrix(); farCity.matrixAutoUpdate = false; farCity.frustumCulled = false; farCity.castShadow = false; farCity.receiveShadow = false; farCity.name = 'far city'; window.__farCity = farCity; scene.add(farCity);
    }
    const near = new Set(); for (const c of cellCache.keys()) if (c.page) near.add(c.page);
    const key = [...near].sort().join(); if (key === farKey && farGone === !!(window.__avenue && window.__avenue.on)) return; farKey = key; farGone = !!(window.__avenue && window.__avenue.on);
    const street = farGone && window.__avenue.farGone(F, [0.04, 0.01, 0.05]);
    if (!mountGone) { mountGone = new Uint8Array(F.V / 3); const P = F.pos; for (let t = 0; t < mountGone.length; t++) { const o = t * 12; if (porticoes().gone((P[o] + P[o + 4] + P[o + 8]) / 75, (P[o + 1] + P[o + 5] + P[o + 9]) / 300, (P[o + 2] + P[o + 6] + P[o + 10]) / 60) || houses.gone((P[o] + P[o + 4] + P[o + 8]) / 75, (P[o + 1] + P[o + 5] + P[o + 9]) / 300, (P[o + 2] + P[o + 6] + P[o + 10]) / 60) || window.__outskirts && __outskirts.gone(-1, (P[o] + P[o + 4] + P[o + 8]) / 75, (P[o + 1] + P[o + 5] + P[o + 9]) / 300, (P[o + 2] + P[o + 6] + P[o + 10]) / 60)) mountGone[t] = 1; } }
    const ix = farCity.geometry.index; let v = 0, k = 0; F.ids.forEach((id, i) => { const e = v + F.n[i] * 3; if (!near.has(id)) while (v < e) { if (mountGone[v / 3 | 0] || street && street[v / 3 | 0]) { v++; continue; } ix.array[k++] = v++; } v = e; });
    farCity.geometry.setDrawRange(0, k); ix.clearUpdateRanges(); ix.addUpdateRange(0, k); ix.needsUpdate = true;
  }

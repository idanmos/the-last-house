  function mergeGroup(grp, mat, water = false, soil = false, cloth = false, paint = false, lib = 0) { // one draw call per site, colours baked per vertex
    const P = [], N = [], U = [], K = [], R = [], us = soil ? 4 : lib === 1 ? 4.5 : lib === 2 ? 5 : 8; // lib: pieces that ask for a material of the library by number
    grp.updateMatrixWorld(true);
    grp.children.forEach((m) => { if ((m.userData.c === C.water) !== water || !!m.userData.soil !== soil || !!m.userData.cloth !== cloth || !!m.userData.paint !== paint || (m.userData.mat || 0) !== lib) return;
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g.applyMatrix4(m.matrixWorld);
      const p = g.attributes.position.array, nn = g.attributes.normal.array, c = m.userData.c, gc = g.attributes.color, gt = g.attributes.aTop, rf = m.userData.roof, bare = m.userData.bare || Math.max(...c) < 0.5 ? -127 : 0; // bare: dark stone and wood never take plaster
      P.push(...p); N.push(...nn); if (gc) { for (let i = 0; i < gc.count; i++) { const q = [gc.getX(i), gc.getY(i), gc.getZ(i)]; K.push(...q); R.push(gt.getX(i) ? 127 : Math.max(...q) < 0.5 ? -127 : 0, 0, 0, 0); } }
      if (m.geometry.userData.box) U.push(...g.attributes.uv.array);
      else for (let i = 0; i < p.length; i += 3) { // world-space UVs so stone keeps its real size on curved walls
        const ax = Math.abs(nn[i]), ay = Math.abs(nn[i + 1]), az = Math.abs(nn[i + 2]);
        if (ay > 0.7) U.push(p[i] / us, p[i + 2] / us); else if (ax > az) U.push(p[i + 2] / us, p[i + 1] / us); else U.push(p[i] / us, p[i + 1] / us);
      }
      if (!gc) for (let i = 0; i < p.length; i += 3) { const top = rf && nn[i + 1] > 0.7; K.push(...(top ? rf : c)); R.push(top ? 127 : bare, 0, 0, 0); }
      g.dispose(); m.geometry.dispose();
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); if (!water && !soil && !cloth && !paint) g.setAttribute('aRoof', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int8Array(R), 4), 1, 0, true));
    const mesh = new THREE.Mesh(g, mat); mesh.castShadow = mesh.receiveShadow = true; return mesh;
  }
  const builtSites = new Map(); window.__builtSites = builtSites;
  // a site whose state has changed (window.__siteState[id]) is taken down, its ground is shaped again, and updateSites builds it anew
  window.__siteRebuild = (id) => { const m = builtSites.get(id); if (m && m.geometry) { scene.remove(m); m.geometry.dispose(); m.children.forEach((c) => c.userData.shared || c.geometry.dispose()); } builtSites.delete(id); builtSites.delete('x' + id); siteCols.delete(id); if ((window.__landPatches || []).some((q) => q.id === id)) regions.repatch(); };
  function updateSites(px, pz) { // build at most one site per call so a frame never stalls
    if (!regions) return;
    for (const site of landSites) if (site.file && !site.asked) { const [x, z] = toGameLL(site.lat, site.lon); if (Math.hypot(x - px, z - pz) > 9000) continue; site.asked = true; // sites with a file of their own: fetched on the way there
      const e = document.createElement('script'); e.src = site.file; e.onload = () => { site.file = null; if ((window.__landPatches || []).some((q) => q.id === site.id)) regions.repatch(); }; e.onerror = () => { e.remove(); setTimeout(() => { site.asked = false; }, 20000); }; // no line: try again a little later
      document.head.append(e); }
    // the nearest unbuilt site goes first, so the place the player stands in appears before far ones
    let next = null, nd = 3500;
    for (const site of landSites) { if (site.file || builtSites.has(site.id) || builtSites.has('x' + site.id)) continue; const [x, z] = toGameLL(site.lat, site.lon), d = Math.hypot(x - px, z - pz); if (d < nd && (!window.__siteActive || window.__siteActive(site)) && (site.in_city || regions.heightAt(x, z) != null)) { nd = d; next = site; } }
    let built = false;
    for (const site of landSites) {
      const [cx, cz] = toGameLL(site.lat, site.lon), d = Math.hypot(cx - px, cz - pz), have = builtSites.get(site.id);
      const live = !window.__siteActive || window.__siteActive(site);
      if (have && !live) { scene.remove(have); have.geometry.dispose(); have.children.forEach((c) => c.userData.shared || c.geometry.dispose()); builtSites.delete(site.id); siteCols.delete(site.id); continue; }
      if (!built && site === next && live && d < 3500 && !have && !builtSites.has('x' + site.id) && (site.in_city || regions.heightAt(cx, cz) != null)) {
        built = true; const g = buildSite(site);
        if (g && g.children.length) {
          const cols = g.userData.cols, floors = g.userData.floors; let R = 40;
          for (const k of cols) R = Math.max(R, Math.hypot(k.x - cx, k.z - cz) + (k.r1 || k.r || Math.max(k.hw || 0, k.hd || 0)) + 5); R += 10;
          for (const f of floors) R = Math.max(R, f.t === 'r' ? Math.hypot(f.x1 - cx, f.z1 - cz) + 5 : f.t === 'k' ? Math.hypot(f.x - cx, f.z - cz) + f.r1 + 5 : f.t === 'q' ? Math.hypot(f.x - cx, f.z - cz) + Math.max(f.hw, f.hd) + 5 : Math.hypot(f.x - cx, f.z - cz) + f.r + 5);
          siteCols.set(site.id, { x: cx, z: cz, R, cols, floors });
          const m = mergeGroup(g, matLib.get(g.userData.stone ?? (site.houses && site.type !== 'fortress' && site.id !== 'herodium' ? (site.people === 'greek' ? 2 : 100) : 2)));
          for (const k of new Set(g.children.map((c) => c.userData.mat).filter(Boolean))) m.add(mergeGroup(g, matLib.get(k), false, false, false, false, k));
          if (g.children.some((c) => c.userData.soil)) { const sm = mergeGroup(g, matLib.get(8), false, true); m.add(sm); }
          if (g.children.some((c) => c.userData.cloth)) { if (!window.__leather) { window.__leather = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, map: makeClothMap(), side: THREE.DoubleSide }); window.__leather.map.repeat.set(1, 1); } const cm = mergeGroup(g, window.__leather, false, false, true); m.add(cm); }
          if (g.children.some((c) => c.userData.paint)) m.add(mergeGroup(g, window.__plain ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, side: THREE.DoubleSide }), false, false, false, true)); // paint, wood, pots: colour without the stone's grain
          if (g.children.some((c) => c.userData.c === C.water)) { const w = mergeGroup(g, matLib.get(7), true); w.castShadow = false; w.geometry.translate(0, 0.25, 0); m.add(w); }
          if (g.userData.plants && window.__trees) { const T = window.__trees, by = new Map(), mm = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
            for (const p of g.userData.plants) { const k = p[0] * 3 + p[1] + (p[7] ? 100 : 0); if (!by.has(k)) by.set(k, []); by.get(k).push(p); }
            for (const [k, list] of by) { const im = new THREE.InstancedMesh((k >= 100 ? T.vegLow : T.vegGeo)[Math.floor(k % 100 / 3)][k % 100 % 3], T.vegMats, list.length); im.userData.shared = true; im.castShadow = true; im.receiveShadow = true;
              list.forEach((p, i) => { q.setFromAxisAngle(up, p[6]); mm.compose(new THREE.Vector3(p[2], p[3] - 0.05, p[4]), q, new THREE.Vector3(p[5], p[5], p[5])); im.setMatrixAt(i, mm); }); im.computeBoundingSphere(); m.add(im); } }
          // measured from the middle of the site: tens of kilometres from the city the screen card rounds to 4 mm, and walls would tremble as one looks round
          { const at = new THREE.Vector3(Math.round(cx), 0, Math.round(cz)); for (const o of [m, ...m.children]) if (o.isInstancedMesh) o.position.sub(at); else o.geometry.translate(-at.x, 0, -at.z); m.position.copy(at); }
          // phone memory (after Vesper): once a site's merged meshes are on the GPU, drop their CPU copies
          for (const o of [m, ...m.children]) if (o.geometry && !o.userData.shared && !o.isInstancedMesh) { const geo = o.geometry; geo.computeBoundingSphere(); geo.computeBoundingBox(); for (const k in geo.attributes) (geo.attributes[k].data || geo.attributes[k]).onUpload(dropArray); if (geo.index) geo.index.onUpload(dropArray); }
          scene.add(m); builtSites.set(site.id, m); window.__builtSites = builtSites; if (g.userData.work) (window.__villageWork ||= {})[site.id] = g.userData.work; if (g.userData.kit) (window.__villageKit ||= {})[site.id] = g.userData.kit;
        } else builtSites.set('x' + site.id, true);
      } else if (d > 6000 && have) {
        scene.remove(have); have.geometry.dispose(); have.children.forEach((c) => c.userData.shared || c.geometry.dispose()); builtSites.delete(site.id); siteCols.delete(site.id);
      }
    }
  }

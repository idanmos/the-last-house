  const run = (it) => { let r; while (!(r = it.next()).done); return r.value; }, mergeGroup = (...a) => run(mergeSteps(...a));
  function* mergeSteps(grp, mat, water = false, soil = false, cloth = false, paint = false, lib = 0) { // one draw call per site, colours baked per vertex
    const P = [], N = [], U = [], K = [], R = [], us = soil ? 4 : lib === 1 ? 4.5 : lib === 2 ? 5 : 8; // lib: pieces that ask for a material of the library by number
    grp.updateMatrixWorld(true);
    let sum = 0; for (const m of grp.children) { if ((m.userData.c === C.water) !== water || !!m.userData.soil !== soil || !!m.userData.cloth !== cloth || !!m.userData.paint !== paint || (m.userData.mat || 0) !== lib) continue;
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g.applyMatrix4(m.matrixWorld);
      const p = g.attributes.position.array, nn = g.attributes.normal.array, c = m.userData.c, gc = g.attributes.color, gt = g.attributes.aTop, rf = m.userData.roof, bare = m.userData.bare || Math.max(...c) < 0.5 ? -127 : 0; // bare: dark stone and wood never take plaster
      P.push(...p); N.push(...nn); if (gc) { for (let i = 0; i < gc.count; i++) { const q = [gc.getX(i), gc.getY(i), gc.getZ(i)]; K.push(...q); R.push(gt.getX(i) ? 127 : Math.max(...q) < 0.5 ? -127 : 0, 0, 0, 0); } }
      if (m.geometry.userData.box) U.push(...g.attributes.uv.array);
      else for (let i = 0; i < p.length; i += 3) { // world-space UVs so stone keeps its real size on curved walls
        const ax = Math.abs(nn[i]), ay = Math.abs(nn[i + 1]), az = Math.abs(nn[i + 2]);
        if (ay > 0.7) U.push(p[i] / us, p[i + 2] / us); else if (ax > az) U.push(p[i + 2] / us, p[i + 1] / us); else U.push(p[i] / us, p[i + 1] / us);
      }
      if (!gc) for (let i = 0; i < p.length; i += 3) { const top = rf && nn[i + 1] > 0.7; K.push(...(top ? rf : c)); R.push(top ? 127 : bare, 0, 0, 0); }
      if ((sum += p.length) > 9000) { sum = 0; yield; } g.dispose(); m.geometry.dispose();
    } yield;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); yield; g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    yield; g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); yield; g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); if (!water && !soil && !cloth && !paint) g.setAttribute('aRoof', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int8Array(R), 4), 1, 0, true));
    const mesh = new THREE.Mesh(g, mat); mesh.castShadow = mesh.receiveShadow = true; return mesh;
  }
  // trodden earth of yards and floors: the soil of the hills without the wild grass that grows on it there
  let earthMat = null; const earthFloor = () => { const s = matLib.get(8); earthMat ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 }); if (earthMat.map !== s.map || earthMat.normalMap !== s.normalMap) { earthMat.map = s.map; earthMat.normalMap = s.normalMap; earthMat.normalScale.copy(s.normalScale); earthMat.needsUpdate = true; } return earthMat; };
  const low = (x, z, y) => { const h = window.height(x, z); return h == null || y < h + 3; }; // roofs are nobody's ground
  const builtSites = new Map(); window.__builtSites = builtSites;
  // behind the curtain of an arrival one place after the other is built without waiting; in play one in sixteen frames
  (window.__areaBusy ||= []).push((px, pz, peek) => { if (!regions) return; if (!landSites.length) return 'places'; if (!peek) updateSites(px, pz); for (const site of landSites) { if (window.__siteActive && !window.__siteActive(site)) continue; const [x, z] = toGameLL(site.lat, site.lon), d = Math.hypot(x - px, z - pz);
    if (d < 3500 && !site.lost && (site.in_city || regions.heightAt(x, z) != null) && !builtSites.has(site.id) && !builtSites.has('x' + site.id)) return (site.file ? 'file of ' : 'building ') + site.id; } });
  // a site whose state has changed (window.__siteState[id]) is taken down, its ground is shaped again, and updateSites builds it anew
  window.__siteRebuild = (id) => { if (work && work.id === id) work = null; const m = builtSites.get(id); if (m && m.geometry) { scene.remove(m); m.geometry.dispose(); m.children.forEach((c) => c.userData.shared || c.geometry.dispose()); } builtSites.delete(id); builtSites.delete('x' + id); siteCols.delete(id); window.__ground.remove('site ' + id); if ((window.__landPatches || []).some((q) => q.id === id)) regions.repatch(); };
  // One place at a time is raised: behind the curtain in one go, in play about 4 ms of work in a frame.
  let work = null;
  function step() { if (!work) return; const t0 = performance.now(), w = work, end = t0 + (window.__arriving ? 200 : 4); let r; try { do r = w.it.next(); while (!r.done && performance.now() < end); } catch (e) { console.warn('site', w.id, e); builtSites.set('x' + w.id, true); r = { done: true }; }
    const ms = performance.now() - t0; w.ms = (w.ms || 0) + ms; w.most = Math.max(w.most || 0, ms); if (r.done) { work = null; window.__did?.('built ' + w.id + ' (longest step ' + Math.round(w.most) + ' of)', w.ms); } }
  function* raise(site, cx, cz) {
        const g = buildSite(site); if (g && g.userData.job) yield* g.userData.job;
        if (g && g.children.length) {
          const cols = g.userData.cols, floors = g.userData.floors; let R = 40;
          for (const k of cols) R = Math.max(R, Math.hypot(k.x - cx, k.z - cz) + (k.r1 || k.r || Math.max(k.hw || 0, k.hd || 0)) + 5); R += 10;
          for (const f of floors) R = Math.max(R, f.t === 'r' ? Math.hypot(f.x1 - cx, f.z1 - cz) + 5 : f.t === 'k' ? Math.hypot(f.x - cx, f.z - cz) + f.r1 + 5 : f.t === 'q' ? Math.hypot(f.x - cx, f.z - cz) + Math.max(f.hw, f.hd) + 5 : Math.hypot(f.x - cx, f.z - cz) + f.r + 5);
          const colliders = { x: cx, z: cz, R, cols, floors };
          const m = yield* mergeSteps(g, matLib.get(g.userData.stone ?? (site.houses && site.type !== 'fortress' && site.id !== 'herodium' ? (site.people === 'greek' ? 2 : 100) : 2)));
          for (const k of new Set(g.children.map((c) => c.userData.mat).filter(Boolean))) m.add(yield* mergeSteps(g, matLib.get(k), false, false, false, false, k));
          if (g.children.some((c) => c.userData.soil)) { const sm = yield* mergeSteps(g, earthFloor(), false, true); m.add(sm); }
          if (g.children.some((c) => c.userData.cloth)) { if (!window.__leather) { window.__leather = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, map: makeClothMap(), side: THREE.DoubleSide }); window.__leather.map.repeat.set(1, 1); } const cm = yield* mergeSteps(g, window.__leather, false, false, true); m.add(cm); }
          if (g.children.some((c) => c.userData.paint)) m.add(yield* mergeSteps(g, window.__plain ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, side: THREE.DoubleSide }), false, false, false, true)); // paint, wood, pots: colour without the stone's grain
          if (g.children.some((c) => c.userData.c === C.water)) { const w = yield* mergeSteps(g, matLib.get(7), true); w.castShadow = false; w.geometry.translate(0, 0.25, 0); m.add(w); }
          if (g.userData.plants && window.__trees) { const T = window.__trees, by = new Map(), mm = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
            for (const p of g.userData.plants) { const k = p[0] * 3 + p[1] + (p[7] ? 100 : 0); if (!by.has(k)) by.set(k, []); by.get(k).push(p); }
            for (const [k, list] of by) { const M = new Float32Array(list.length * 16), kind = Math.floor(k % 100 / 3), v = k % 100 % 3; let ball = null;
              list.forEach((p, i) => { q.setFromAxisAngle(up, p[6]); const foot = window.__root(p[2], p[4]); mm.compose(new THREE.Vector3(p[2], (foot !== null && Math.abs(foot - p[3]) < 1.2 ? foot : p[3]) - 0.05, p[4]), q, new THREE.Vector3(p[5], p[5], p[5])).toArray(M, i * 16); });
              const lods = [T.vegGeo, T.vegLow, T.vegFar].map((S, l) => { const geo = S[kind] && S[kind][v]; if (!geo) return null; const im = T.white(new THREE.InstancedMesh(geo, T.vegMats, list.length)); im.instanceMatrix.array.set(M); if (!ball) { im.computeBoundingSphere(); ball = im.boundingSphere; } im.boundingSphere = ball; im.count = 0; im.userData.shared = true; im.castShadow = l < 2; im.receiveShadow = true; m.add(im); return im; });
              (m.userData.trees ||= []).push({ M, lods, least: k >= 100 ? 1 : 0 }); }
            sortTrees(m, cx, cz, true); }
          // measured from the middle of the site: tens of kilometres from the city the screen card rounds to 4 mm, and walls would tremble as one looks round
          { const at = new THREE.Vector3(Math.round(cx), 0, Math.round(cz)); for (const o of [m, ...m.children]) { if (o.isInstancedMesh) o.position.sub(at); else o.geometry.translate(-at.x, 0, -at.z); yield; } m.position.copy(at);
            const skin = window.__ground.skin('site ' + site.id, { x: at.x, z: at.z, keep: low }); for (const o of [m, ...m.children]) if (!o.isInstancedMesh && o.material !== matLib.get(7)) { skin.add(window.__ground.up(o.geometry.attributes.position.array, null, 3, 1e9, 0, o.material.side === THREE.DoubleSide)); yield; } } // what is drawn here is what one stands on
          // phone memory (after Vesper): once a site's merged meshes are on the GPU, drop their CPU copies
          for (const o of [m, ...m.children]) if (o.geometry && !o.userData.shared && !o.isInstancedMesh) { yield; const geo = o.geometry; geo.computeBoundingSphere(); geo.computeBoundingBox(); for (const k in geo.attributes) (geo.attributes[k].data || geo.attributes[k]).onUpload(dropArray); if (geo.index) geo.index.onUpload(dropArray); }
          siteCols.set(site.id, colliders); if (window.__way) __way.things('plants ' + site.id, (g.userData.plants || []).filter((q) => (window.__trunk || [])[q[0]] && q[5] > 0.3).map((q) => ({ shape: __way.disc(__trunk[q[0]]), x: q[2], y: q[3], z: q[4], m: [q[5], 0, 0, q[5]] }))); scene.add(m); builtSites.set(site.id, m); window.__builtSites = builtSites; if (g.userData.work) (window.__villageWork ||= {})[site.id] = g.userData.work; if (g.userData.kit) (window.__villageKit ||= {})[site.id] = g.userData.kit;
        } else builtSites.set('x' + site.id, true);
  }
  // The trees of a site, like those of the land: every leaf near the player, light ones further off, the lightest far away
  function sortTrees(m, x, z, now) {
    const t = m.userData; if (!t.trees || !now && Math.hypot(x - t.tx, z - t.tz) < 15) return; t.tx = x; t.tz = z;
    for (const { M, lods, least } of t.trees) { const n = [0, 0, 0]; let near = null; if (M.length < 480) { near = 1e9; for (let i = 0; i < M.length; i += 16) near = Math.min(near, Math.hypot(M[i + 12] - x, M[i + 14] - z)); } // fewer than thirty: all as the nearest one, in one drawing
      for (let i = 0; i < M.length; i += 16) { const d = near ?? Math.hypot(M[i + 12] - x, M[i + 14] - z); let l = Math.max(least, d < 120 ? 0 : d < 320 ? 1 : 2); while (l && !lods[l]) l--; lods[l].instanceMatrix.array.set(M.subarray(i, i + 16), n[l]++ * 16); }
      lods.forEach((im, l) => { if (im) { im.count = n[l]; im.visible = n[l] > 0; im.instanceMatrix.needsUpdate = true; } }); }
  }
  function updateSites(px, pz) {
    if (!regions) return; for (const m of builtSites.values()) if (m.userData) sortTrees(m, px, pz);
    if (work && Math.hypot(work.x - px, work.z - pz) > 5000) work = null; if (work) return step();
    for (const site of landSites) if (site.file && !site.asked) { const [x, z] = toGameLL(site.lat, site.lon); if (Math.hypot(x - px, z - pz) > 9000) continue; site.asked = true; // sites with a file of their own: fetched on the way there
      const e = document.createElement('script'); e.src = site.file; e.onload = () => { site.file = null; site.lost = false; if ((window.__landPatches || []).some((q) => q.id === site.id)) regions.repatch(); }; e.onerror = () => { e.remove(); site.lost = true; setTimeout(() => { site.asked = false; }, 20000); }; // no line: try again a little later
      document.head.append(e); }
    // the nearest unbuilt site goes first, so the place the player stands in appears before far ones
    let next = null, nd = 3500;
    for (const site of landSites) { if (site.file || builtSites.has(site.id) || builtSites.has('x' + site.id)) continue; const [x, z] = toGameLL(site.lat, site.lon), d = Math.hypot(x - px, z - pz); if (d < nd && (!window.__siteActive || window.__siteActive(site)) && (site.in_city || regions.heightAt(x, z) != null)) { nd = d; next = site; } }
    let built = false;
    for (const site of landSites) {
      const [cx, cz] = toGameLL(site.lat, site.lon), d = Math.hypot(cx - px, cz - pz), have = builtSites.get(site.id);
      const live = !window.__siteActive || window.__siteActive(site);
      if (have && !live) { scene.remove(have); have.geometry.dispose(); have.children.forEach((c) => c.userData.shared || c.geometry.dispose()); builtSites.delete(site.id); siteCols.delete(site.id); window.__ground.remove('site ' + site.id); window.__way && __way.things('plants ' + site.id); continue; }
      if (!built && site === next && live && d < 3500 && !have && !builtSites.has('x' + site.id) && (site.in_city || regions.heightAt(cx, cz) != null)) {
        built = true; work = { id: site.id, x: cx, z: cz, it: raise(site, cx, cz) }; step();
      } else if (d > 6000 && have) {
        scene.remove(have); have.geometry.dispose(); have.children.forEach((c) => c.userData.shared || c.geometry.dispose()); builtSites.delete(site.id); siteCols.delete(site.id); window.__ground.remove('site ' + site.id); window.__way && __way.things('plants ' + site.id);
      }
    }
  }

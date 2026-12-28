  function buildSite(site) {
    siteNoFound = site.in_city ? -1e9 : null; // inside the city the ground is the city's own: no foundations from the land model
    const [cx, cz] = toGameLL(site.lat, site.lon), grp = new THREE.Group();
    curCols = []; curFloors = []; grp.userData.cols = curCols; grp.userData.floors = curFloors; grp.userData.x = cx; grp.userData.z = cz;
    const H = site.in_city ? (x, z) => (typeof window.height === 'function' ? window.height(x, z) : null) : (x, z) => regions.heightAt(x, z);
    const add = (geo, x, y, z, c, rot = 0, roof = null) => { const m = new THREE.Mesh(geo); m.position.set(x, y, z); m.rotation.y = rot; m.userData.c = c; m.userData.roof = roof; grp.add(m);
      const bx = geo.userData.box; if (bx && bx[1] > 1.2) curCols.push({ t: 'b', x, z, hw: bx[0] / 2, hd: bx[2] / 2, c: Math.cos(rot), s: Math.sin(rot) });
      if (bx) { // solid masonry never floats: carry it down to the lowest ground under its footprint
        const cs = Math.cos(rot), sn = Math.sin(rot); let g = 1e9;
        for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) { const lx = u * bx[0] / 2, lz = v * bx[2] / 2, gy = regions.heightAt(x + lx * cs + lz * sn, z - lx * sn + lz * cs); if (gy != null) g = Math.min(g, gy); }
        const bottom = y - bx[1] / 2;
        if (g < 1e8 && bottom > g - 0.1 && !(siteNoFound != null && bottom >= siteNoFound)) { const hh = bottom - g + 0.6, f = stoneBox(Math.max(0.04, bx[0] - 0.06), hh, Math.max(0.04, bx[2] - 0.06)); f.userData.box = null; /* a little narrower: in the very plane of the wall under it (a parapet on a house) the two flicker */ const fm = new THREE.Mesh(f); fm.position.set(x, bottom - hh / 2 + 0.02, z); fm.rotation.y = rot; fm.userData.c = c; grp.add(fm); }
      }
      return m; };
    const ring = (r0, r1, a0, a1, y0, h, c, solid = true) => { // closed ring wall segment (angles: 0 = north, +pi/2 = east)
      const sh = new THREE.Shape(), n = Math.max(8, Math.ceil((a1 - a0) * r1 / 2.5));
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; const px = Math.cos(a) * r1, pz = Math.sin(a) * r1; i ? sh.lineTo(px, -pz) : sh.moveTo(px, -pz); }
      for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; sh.lineTo(Math.cos(a) * r0, -Math.sin(a) * r0); }
      const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 1 }); g.rotateX(-Math.PI / 2);
      add(g, cx, y0, cz, c); if (solid) curCols.push({ t: 'a', x: cx, z: cz, r0, r1, a0, a1 });
    };
    const tower = (x, z, r, y0, h, c) => { add(new THREE.CylinderGeometry(r, r * 1.04, h, Math.max(16, Math.round(r * 5))), x, y0 + h / 2, z, c); curCols.push({ t: 'c', x, z, r }); };
    const low = (x, z, r) => { let lo = 1e9; for (let a = 0; a < 8; a++) { const y = H(x + Math.cos(a * 0.785) * r, z + Math.sin(a * 0.785) * r); if (y == null) return null; lo = Math.min(lo, y); } return lo; };
    const peak = (r) => { let top = -1e9; for (let i = 0; i < 24; i++) { const a = i * 0.26, rr = r * (i % 3) / 2; const y = H(cx + Math.cos(a) * rr, cz + Math.sin(a) * rr); if (y != null && y > top) top = y; } return top; };
    const wallRect = (x, z, w, d, h, c, base) => { // four walls on a rectangle, sunk to the lowest ground
      for (const [u, v, ww, dd] of [[0, -d / 2, w, 2], [0, d / 2, w, 2], [-w / 2, 0, 2, d], [w / 2, 0, 2, d]]) add(stoneBox(ww, h, dd), x + u, base + h / 2, z + v, c);
    };
    const t = site.type, who = site.people;
    if (window.__siteBuild?.[site.id]) return window.__siteBuild[site.id]({ THREE, site, grp, add, ring, tower, H, cx, cz, C, stoneBox, rnd, floors: curFloors, cols: curCols }); // a site in its own file
    if (site.id === 'herodium') return buildHerodium(grp, add, ring, tower, H);
    if (site.id === 'masada') return buildMasada(grp, add, H, cx, cz);
    if (site.id === 'jericho_pal') return buildJericho(grp, add, H, cx, cz);
    if (site.id === 'qumran') return buildQumran(grp, add, H, cx, cz);
    if (site.id === 'jericho_hippo') return buildHippodrome(grp, add, ring, H, cx, cz);
    if (t === 'garden') return buildBalsam(grp, add, H, cx, cz);
    if (t === 'cityplace') return CITY[site.id](grp, add, (x, z) => window.height ? window.height(x, z) : H(x, z), cx, cz);
    if (t === 'aqueduct') { // a channel of rubble masonry, plastered inside, covered with flat slabs; under ridges a tunnel with shafts
      const P = site.path.map(([la, lo, tn]) => [...toGameLL(la, lo), tn]);
      for (let j = 0; j + 1 < P.length; j++) { const [x0, z0, tn] = P[j], [x1, z1] = P[j + 1], L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(L / 4)), rot = Math.atan2(-(z1 - z0), x1 - x0);
        for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f, y = H(x, z); if (y == null) continue;
          if (tn) { if (k === (n >> 1)) add(stoneBox(1.7, 1.1, 1.7), x, y + 0.35, z, C.field, rot); continue; }
          const sl = L / n; add(stoneBox(sl + 0.3, 1.0, 1.3), x, y + 0.05, z, [0.52, 0.47, 0.39], rot);
          const c = stoneBox(sl + 0.1, 0.14, 1.0); c.userData.box = null; add(c, x, y + 0.6, z, [0.6, 0.56, 0.48], rot); } }
      return grp;
    }
    if (t === 'fortress') return buildHillFort(grp, add, H, cx, cz, site.id);
    if (t === 'palace') { // Hasmonean/Herodian winter palace: four wings round a peristyle court with a pool
      const y0 = low(cx, cz, 45); if (y0 == null) return null;
      for (const [u, v, w, d] of [[0, -24, 80, 12], [0, 24, 80, 12], [-34, 0, 12, 36], [34, 0, 12, 36]]) add(stoneBox(w, 9, d), cx + u, y0 + 4, cz + v, C.ashlar, 0, C.earth);
      for (let i = -3; i <= 3; i++) for (const v of [-15, 15]) add(new THREE.CylinderGeometry(0.45, 0.5, 6, 8), cx + i * 8, y0 + 3, cz + v, C.lime);
      add(stoneBox(30, 0.4, 14), cx, y0 + 0.1, cz, C.water);
      return grp;
    }
    if (t === 'camp') return buildCamp(grp, add, H, cx, cz);
    if (t === 'monument') {
      const y0 = low(cx, cz, 30); if (y0 == null) return null;
      if (TOMBS[site.id]) return TOMBS[site.id](grp, add, H, cx, cz, y0);
      if (site.id === 'augusteum') { // Herod's temple of Augustus on a podium
        add(stoneBox(24, 4, 34), cx, y0 + 2, cz, C.lime);
        add(stoneBox(14, 12, 22), cx, y0 + 10, cz, C.lime, 0, C.tile);
        for (let i = 0; i < 6; i++) add(new THREE.CylinderGeometry(0.7, 0.8, 12, 10), cx - 9, y0 + 10, cz - 7.5 + i * 3, C.lime);
        const roof = new THREE.CylinderGeometry(13.5, 13.5, 24, 3); roof.rotateX(Math.PI / 2); roof.rotateZ(Math.PI / 2); roof.scale(0.42, 1, 1); add(roof, cx, y0 + 18.5, cz, C.tile);
      } else if (site.id === 'machpelah' || site.id === 'mamre') { // Herodian enclosure of drafted ashlars
        const big = site.id === 'machpelah', W = big ? 59 : 65, D = big ? 34 : 50, Hh = big ? 12 : 4; wallRect(cx, cz, W, D, Hh, C.ashlar, y0 - 0.5);
        if (big) { // the upper course with flat pilasters, 16 on each long side and 8 on each short side, as on the standing walls
          for (let k = 0; k < 16; k++) for (const sd of [-1, 1]) add(stoneBox(1.1, 4.4, 0.35), cx - W / 2 + 2 + k * (W - 4) / 15, y0 + 9.3, cz + sd * (D / 2 + 1.15), C.ashlar);
          for (let k = 0; k < 8; k++) for (const sd of [-1, 1]) add(stoneBox(0.35, 4.4, 1.1), cx + sd * (W / 2 + 1.15), y0 + 9.3, cz - D / 2 + 2 + k * (D - 4) / 7, C.ashlar);
          for (const sd of [-1, 1]) { add(stoneBox(W + 2.8, 0.5, 0.6), cx, y0 + 11.8, cz + sd * (D / 2 + 1.1), C.ashlar); add(stoneBox(0.6, 0.5, D + 2.8), cx + sd * (W / 2 + 1.1), y0 + 11.8, cz, C.ashlar); } }
      } else { // Jacob's well below Mount Gerizim: a deep shaft with a stone curb and its cover stone, troughs, a paved apron
        const g = H(cx, cz) ?? y0, pv = stoneBox(9, 1.2, 9); pv.userData.box = null; add(pv, cx, g - 0.55, cz, [0.7, 0.65, 0.56]);
        add(new THREE.CylinderGeometry(1.25, 1.3, 0.75, 22, 1, true), cx, g + 0.37, cz, C.field); curCols.push({ t: 'c', x: cx, z: cz, r: 1.25 });
        { const rim = new THREE.RingGeometry(0.75, 1.25, 22); rim.rotateX(-Math.PI / 2); add(rim, cx, g + 0.75, cz, C.field).userData.box = null; }
        add(new THREE.CylinderGeometry(0.75, 0.75, 0.02, 18), cx, g + 0.1, cz, [0.08, 0.07, 0.06]);
        { const cv = new THREE.CylinderGeometry(0.85, 0.85, 0.18, 18); add(cv, cx + 1.6, g + 0.09, cz + 0.6, C.field); }
        for (const [u, v, r] of [[3, 0, 0], [0, 3.2, Math.PI / 2]]) { add(stoneBox(2.6, 0.55, 0.7), cx + u, g + 0.27, cz + v, C.field, r); add(stoneBox(2.3, 0.02, 0.45), cx + u, g + 0.52, cz + v, C.water, r).userData.box = null; }
        grp.userData.plants = []; for (let k = 0; k < 9; k++) { const a = k * 2.3, r = 14 + (k % 3) * 7, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, gy = H(x, z); if (gy != null) grp.userData.plants.push([k % 4 ? 0 : 1, k % 3, x, gy, z, 0.9, a]); }
        grp.userData.kit = { court: [cx + 4, cz + 4] }; }
      return grp;
    }
    if (t === 'water') { // Solomon's Pools: three stepped reservoirs
      for (let i = 0; i < 3; i++) { const x = cx - 10 + i * 6, z = cz - 120 + i * 120, g = low(x, z, 40); if (g == null) continue;
        wallRect(x, z, 70, 120, 3, C.ashlar, g - 1); add(stoneBox(66, 0.3, 116), x, g + 0.8, z, C.water); }
      return grp;
    }
    if (t === 'ruin') { // ruins standing in 66: low broken walls, fallen blocks
      const g0 = H(cx, cz); if (g0 == null) return null;
      const RU = [0.7, 0.66, 0.58];
      const seg = (x0, z0, x1, z1, k) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 4)), r = Math.atan2(-(z1 - z0), x1 - x0);
        for (let i = 0; i < n; i++) { if (rnd(k * 31 + i, 9) < 0.28) continue; const t0 = (i + 0.5) / n, x = x0 + (x1 - x0) * t0, z = z0 + (z1 - z0) * t0, gy = H(x, z); if (gy == null) continue;
          const h = 0.5 + rnd(k + i, 7) * 2.2; add(stoneBox(L / n + 0.1, h + 0.6, 2), x, gy - 0.6 + (h + 0.6) / 2, z, RU, r); } };
      const rect = (x, z, w, d, k) => { seg(x - w / 2, z - d / 2, x + w / 2, z - d / 2, k); seg(x + w / 2, z - d / 2, x + w / 2, z + d / 2, k + 1); seg(x + w / 2, z + d / 2, x - w / 2, z + d / 2, k + 2); seg(x - w / 2, z + d / 2, x - w / 2, z - d / 2, k + 3); };
      if (site.id === 'gerizim') { // the Samaritan sacred precinct (Magen), destroyed by John Hyrcanus about 111 BCE: walls, gate stubs, the altar base
        rect(cx, cz, 96, 136, 1);
        for (const sd of [-1, 1]) { const gy = H(cx + 48, cz + sd * 8) ?? g0; add(stoneBox(9, 3.5, 7), cx + 50, gy + 1.2, cz + sd * 8, RU); }
        add(stoneBox(20, 1.6, 20), cx, g0 + 0.3, cz, RU);
        for (let k = 0; k < 18; k++) { const a = k * 2.1, r = 6 + (k % 5) * 3, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, gy = H(x, z); if (gy != null) add(stoneBox(1.1, 0.6, 0.7), x, gy + 0.2, z, RU, a); }
      } else { // a tell: a broken town wall round the top, house foundations, fallen stones
        for (let i = 0; i < 18; i++) { const a0 = i / 18 * Math.PI * 2, a1 = (i + 1) / 18 * Math.PI * 2; seg(cx + Math.cos(a0) * 38, cz + Math.sin(a0) * 38, cx + Math.cos(a1) * 38, cz + Math.sin(a1) * 38, i * 7); }
        for (let i = 0; i < 8; i++) { const a = i * 2.4, r = 8 + (i % 4) * 6; const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; for (const [u, v, w, d] of [[0, -3, 7, 0.6], [0, 3, 7, 0.6], [-3.5, 0, 0.6, 6], [3.5, 0, 0.6, 6]]) { const gy = H(x + u, z + v); if (gy != null && rnd(i * 5 + u, 3) > 0.25) add(stoneBox(w, 0.9, d), x + u, gy - 0.1, z + v, RU); } }
      }
      return grp;
    }
    if (!site.houses) return null;
    // Villages and towns. Greek cities: limestone, red tile gables and a colonnaded street.
    const greek = who === 'greek', wallC = greek ? C.lime : who === 'idumean' ? C.idum : C.field;
    const n = Math.min(site.houses, 320), R = 14 * Math.sqrt(n) + 30;
    return buildVillage(site, grp, add, H, cx, cz, n, wallC, greek);
    for (let i = 0; i < n; i++) {
      const ang = rnd(i, 1) * Math.PI * 2, rr = R * Math.sqrt(rnd(i, 2));
      const x = cx + Math.cos(ang) * rr, z = cz + Math.sin(ang) * rr;
      const w = 6 + rnd(i, 3) * 5, d = 6 + rnd(i, 4) * 5, rot = (rnd(i, 5) - 0.5) * 0.5;
      const ys = [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].map(([u, v]) => H(x + u, z + v));
      if (ys.some((y) => y == null)) continue;
      const lo = Math.min(...ys), hi = Math.max(...ys); if (hi - lo > 4) continue; // too steep for a house
      const tall = (rnd(i, 6) < 0.2 ? 5.6 : 3.2) + (hi - lo);
      add(stoneBox(w, tall, d), x, lo - 0.3 + tall / 2, z, wallC, rot, greek ? null : C.earth);
      if (greek) { const g = new THREE.CylinderGeometry(1, 1, d, 3); g.rotateX(Math.PI / 2); g.rotateZ(Math.PI / 2); g.scale(w * 0.55, 0.9, 1); add(g, x, lo - 0.3 + tall + 0.4, z, C.tile, rot); }
      if (rnd(i, 7) < 0.6) { // a walled courtyard in front of the house
        const cd = 5 + rnd(i, 8) * 4, wall = 1.7 + (hi - lo);
        for (const [u, v, ww, dd] of [[0, d / 2 + cd, w, 0.6], [-w / 2, d / 2 + cd / 2, 0.6, cd], [w / 2, d / 2 + cd / 2, 0.6, cd]]) {
          const px = x + Math.cos(rot) * u + Math.sin(rot) * v, pz = z - Math.sin(rot) * u + Math.cos(rot) * v;
          add(stoneBox(ww, wall, dd), px, lo - 0.3 + wall / 2, pz, wallC, rot);
        }
      }
    }
    if (greek) for (let i = -12; i <= 12; i++) for (const v of [-4, 4]) { const x = cx + v, z = cz + i * 6, g = H(x, z); if (g != null) add(new THREE.CylinderGeometry(0.35, 0.4, 5, 8), x, g + 2.5, z, C.lime); }
    return grp;
  }

  // Khirbet Qumran in 66 CE, after de Vaux's plan as re-read by Magness: the square main building (about 37 x 37 m) round
  // a courtyard, its two-storey tower in the north-west corner with a stone glacis; the west building; the long assembly
  // hall (L77, 22 x 4.5 m) with its pantry of stacked dishes; large stepped pools (L48-49, L71) fed by an aqueduct that
  // brings flood water from Wadi Qumran in the west; the potters' kilns in the south-east; and east of the site
  // the cemetery of about 1,100 graves, low stone heaps in north-south rows.
  function buildQumran(grp, add, H, cx, cz) {
    const g0 = H(cx, cz); if (g0 == null) return null;
    const ST = [0.78, 0.71, 0.6], MUD = [0.72, 0.64, 0.52], DARK = [0.14, 0.11, 0.08];
    const gr = (x, z) => H(x, z) ?? g0;
    const box = (x, z, w, h, d, c = ST, roof = C.earth) => add(stoneBox(w, h, d), x, gr(x, z) + h / 2, z, c, 0, roof);
    // main building (enterable): outer walls with a gate on the north side, rooms with doorways round the courtyard,
    // the hollow tower, the west building, the assembly hall L77 with its pantry L86 of stacked dishes.
    const mx = cx + 8, mz = cz;
    let py = -1e9; for (let u = -20; u <= 20; u += 5) for (let v = -46; v <= 20; v += 5) py = Math.max(py, gr(mx + u, mz + v));
    py += 0.15;
    { let lo = 1e9; for (let u = -20; u <= 20; u += 5) for (let v = -46; v <= 20; v += 5) lo = Math.min(lo, gr(mx + u, mz + v));
      const fl = stoneBox(40, py - lo + 0.3, 40); fl.userData.box = null; add(fl, mx, (py + lo) / 2 - 0.15, mz, [0.74, 0.68, 0.56]);
      const wb = stoneBox(26, py - lo + 0.3, 24); wb.userData.box = null; add(wb, mx - 4, (py + lo) / 2 - 0.15, mz - 34, [0.74, 0.68, 0.56]);
      const hb = stoneBox(6, py - lo + 0.3, 28); hb.userData.box = null; add(hb, mx - 23, (py + lo) / 2 - 0.15, mz + 7, [0.74, 0.68, 0.56]);
      curFloors.push({ t: 'q', x: mx, z: mz, hw: 20, hd: 20, c: 1, s: 0, y: py }, { t: 'q', x: mx - 4, z: mz - 34, hw: 13, hd: 12, c: 1, s: 0, y: py }, { t: 'q', x: mx - 23, z: mz + 7, hw: 3, hd: 14, c: 1, s: 0, y: py }); }
    const roomAt = (x, z, w, d, door, h = 3.4, c = MUD) => { const sides = { s: [-w / 2, 0, 0.6, d, 1], n: [w / 2, 0, 0.6, d, 1], w: [0, -d / 2, w, 0.6, 0], e: [0, d / 2, w, 0.6, 0] };
      for (const k in sides) { const [u, v, ww, dd, ax] = sides[k];
        if (k === door) { const L = ax ? dd : ww, dw = Math.min(1.6, L * 0.3), half = (L - dw) / 2;
          for (const sg of [-1, 1]) add(stoneBox(ax ? 0.6 : half, h, ax ? half : 0.6), x + u + (ax ? 0 : sg * (dw + half) / 2), py + h / 2, z + v + (ax ? sg * (dw + half) / 2 : 0), c);
          add(stoneBox(ax ? 0.6 : dw, h - 2.2, ax ? dw : 0.6), x + u, py + 2.2 + (h - 2.2) / 2, z + v, c).userData.box = null; }
        else add(stoneBox(ww, h, dd), x + u, py + h / 2, z + v, c); }
      const r = stoneBox(w + 0.2, 0.25, d + 0.2); r.userData.box = null; add(r, x, py + h + 0.12, z, C.earth); };
    for (const [u, v, w, d] of [[18.5, -10, 1.1, 17], [18.5, 12, 1.1, 13], [-18.5, 0, 1.1, 37], [0, -18.5, 37, 1.1], [0, 18.5, 37, 1.1]]) add(stoneBox(w, 3.6, d), mx + u, py + 1.8, mz + v, ST);
    roomAt(mx - 12, mz - 12, 12, 12, 'n'); roomAt(mx - 12, mz + 10, 12, 16, 'n'); roomAt(mx + 12, mz + 12, 12, 12, 's'); roomAt(mx, mz - 13, 10, 10, 'e');
    // the tower: two storeys, thick walls, a stone glacis round its foot; a timber ceiling inside
    roomAt(mx + 13, mz - 13, 11, 10, 's', 8.5, ST);
    { const c = stoneBox(10, 0.2, 9); c.userData.box = null; add(c, mx + 13, py + 4.2, mz - 13, [0.42, 0.32, 0.22]); }
    for (const [u, v, w, d] of [[13, -18.8, 12, 1.6], [19.2, -13, 1.4, 11]]) add(stoneBox(w, 2.2, d), mx + u, py + 1.1, mz + v, ST);
    roomAt(mx - 10, mz - 34, 12, 22, 'e'); roomAt(mx + 2, mz - 34, 12, 22, 'e');
    roomAt(mx - 23, mz + 4, 4.6, 22, 'n', 4.2, ST);
    roomAt(mx - 23, mz + 17, 4.6, 4, 'n', 3.6);
    for (let k = 0; k < 30; k++) add(new THREE.CylinderGeometry(0.12, 0.08, 0.06, 10), mx - 24.6 + (k % 3) * 0.35, py + 0.05 + Math.floor(k / 15) * 0.07, mz + 15.6 + Math.floor(k / 3) % 5 * 0.4, [0.66, 0.42, 0.3]);
    // stepped pools: the great pool L71 in the south-east and L48-49 by the courtyard, with their steps
    const pool = (x, z, w, d, n) => { const g = gr(x, z);
      for (const [u, v, ww, dd] of [[0, -d / 2, w, 0.4], [0, d / 2, w, 0.4], [-w / 2, 0, 0.4, d], [w / 2, 0, 0.4, d]]) add(stoneBox(ww, 1.3, dd), x + u, g + 0.65, z + v, ST);
      for (let k = 0; k < n; k++) add(stoneBox(w - 0.8, 0.25, d / n), x, g + 1.0 - k * 0.26, z - d / 2 + d / n * (k + 0.5), [0.84, 0.8, 0.7]).userData.box = null;
      add(stoneBox(w - 0.8, 0.1, d * 0.35), x, g - 0.2, z + d * 0.3, C.water); };
    pool(mx - 30, mz + 26, 5.5, 18, 14);
    pool(mx - 2, mz + 25, 4, 9, 9);
    pool(mx + 26, mz - 6, 4, 8, 8);
    // aqueduct from the west and its channels through the site
    let ax = mx + 30, az = mz - 160;
    for (let k = 0; k < 26; k++) { const nx = mx + 30 - k * 1.3 + Math.sin(k * 0.5) * 4, nz = mz - 160 + k * 6.2, L = Math.hypot(nx - ax, nz - az), r = Math.atan2(-(nz - az), nx - ax);
      if (L > 0.1) for (const s of [-0.45, 0.45]) { const px = (ax + nx) / 2 + Math.sin(r) * s, pz = (az + nz) / 2 + Math.cos(r) * s; add(stoneBox(L + 0.2, 0.6, 0.3), px, gr(px, pz) + 0.3, pz, ST, r); }
      ax = nx; az = nz; }
    grp.userData.kit = { court: [mx, mz], hall: [mx - 23, mz + 4], tower: [mx + 13, mz - 13], west: [mx - 4, mz - 34] };
    // potters' kilns
    for (const [u, v] of [[-26, 30], [-21, 34]]) { const x = mx + u, z = mz + v; add(new THREE.CylinderGeometry(1.4, 1.7, 1.6, 16), x, gr(x, z) + 0.8, z, MUD); add(new THREE.CylinderGeometry(0.7, 0.7, 0.1, 12), x, gr(x, z) + 1.62, z, DARK); }
    // the cemetery: rows of north-south stone heaps east of the buildings
    for (let i = 0; i < 18; i++) for (let j = 0; j < 12; j++) { if (rnd(i * 31 + j, 3) < 0.15) continue;
      const x = mx - 40 + j * 5.5 + rnd(i, j) * 1.2, z = mz + 60 + i * 3.4 + rnd(j, i) * 0.6, g = gr(x, z); if (g == null) continue;
      const h = new THREE.SphereGeometry(1, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2); h.scale(1.0, 0.35, 0.45); add(h, x, g - 0.05, z, [0.66, 0.6, 0.52]); }
    return grp;
  }

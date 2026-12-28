  // Herod's Third Palace at Jericho (Tulul Abu el-Alayiq), after Netzer: it straddles Wadi Qelt. North bank: the main wing
  // (86 x 40 m) with a peristyle court, the great reception hall (29 x 19 m) and a Roman bath with a round domed room;
  // a bridge over the wadi; south bank: the sunken garden (110 x 40 m) whose south wall is a row of niches round a central
  // semicircular exedra, the great pool (90 x 42 m) to its east, and an artificial mound crowned by a round hall.
  // West of it, the Hasmonean palace's twin swimming pools in their garden.
  function buildJericho(grp, add, H, cx, cz) {
    let xw = cx, lowY = 1e9; for (let x = cx - 100; x < cx + 400; x += 4) { const y = H(x, cz); if (y != null && y < lowY) { lowY = y; xw = x; } }
    const PL = [0.86, 0.79, 0.66], REt = [0.78, 0.7, 0.58], LIME = C.lime, GREEN = [0.36, 0.44, 0.24], DARK = [0.14, 0.11, 0.08];
    const gr = (x, z) => H(x, z) ?? lowY;
    const box = (x, z, w, h, d, c, y = null, roof = C.earth) => add(stoneBox(w, h, d), x, (y ?? gr(x, z)) + h / 2, z, c, 0, roof);
    const col = (x, z, h, y = null) => add(new THREE.CylinderGeometry(0.38, 0.44, h, 12), x, (y ?? gr(x, z)) + h / 2, z, LIME);
    // the wadi itself, a winter stream along its bed
    for (let z = cz - 260; z < cz + 260; z += 20) { let bx = xw, by = 1e9; for (let x = xw - 40; x < xw + 40; x += 3) { const y = H(x, z); if (y != null && y < by) { by = y; bx = x; } }
      if (by < 1e8) add(stoneBox(4, 0.06, 21), bx, by + 0.12, z + 10, C.water); }
    // North wing on the north bank (Netzer's Third Palace): rooms that open on a peristyle court, the great reception
    // hall (29 x 19 m) with an inner colonnade on three sides, and the bath wing with its round cold room. All enterable.
    const nX = xw + 32, nY = Math.max(gr(nX, cz), lowY + 6), wh = 6;
    { const fl = stoneBox(42, 0.4, 124); fl.userData.box = null; add(fl, nX, nY + 0.05, cz - 5, [0.8, 0.75, 0.64]);
      for (const [u, v, w, d] of [[0, -5, 42, 124]]) { const g = Math.min(gr(nX - 20, cz + v), gr(nX + 20, cz + v)); if (nY - g > 0.5) add(stoneBox(w, nY - g, d), nX + u, g + (nY - g) / 2, cz + v, PL).userData.box = null; }
      curFloors.push({ t: 'q', x: nX, z: cz - 5, hw: 21, hd: 62, c: 1, s: 0, y: nY + 0.25 }); }
    const roomAt = (x, z, w, d, door) => { const sides = { s: [-w / 2, 0, 0.7, d, 1], n: [w / 2, 0, 0.7, d, 1], w: [0, -d / 2, w, 0.7, 0], e: [0, d / 2, w, 0.7, 0] };
      for (const k in sides) { const [u, v, ww, dd, ax] = sides[k];
        if (k === door) { const L = ax ? dd : ww, dw = Math.min(2.2, L * 0.3), half = (L - dw) / 2;
          for (const sg of [-1, 1]) add(stoneBox(ax ? 0.7 : half, wh, ax ? half : 0.7), x + u + (ax ? 0 : sg * (dw + half) / 2), nY + wh / 2, z + v + (ax ? sg * (dw + half) / 2 : 0), PL);
          add(stoneBox(ax ? 0.7 : dw, 1.4, ax ? dw : 0.7), x + u, nY + wh - 0.7, z + v, PL).userData.box = null; }
        else add(stoneBox(ww, wh, dd), x + u, nY + wh / 2, z + v, PL); }
      const r = stoneBox(w + 0.2, 0.3, d + 0.2); r.userData.box = null; add(r, x, nY + wh + 0.15, z, C.earth); };
    for (let k = 0; k < 5; k++) for (const sd of [-1, 1]) roomAt(nX + sd * 15, cz - 33 + k * 10, 10, 10, sd > 0 ? 's' : 'n');
    for (const u of [-13, 0, 13]) roomAt(nX + u, cz - 43, 13, 10, u === 0 ? 'e' : (u < 0 ? 'n' : 's'));
    for (let k = -3; k <= 3; k++) for (const u of [-8, 8]) col(nX + u, cz - 18 + k * 5, 5.5, nY);
    for (const u of [-4, 0, 4]) col(nX + u, cz - 33, 5.5, nY);
    roomAt(nX, cz + 41, 19, 29, 'w'); // the reception hall
    for (let k = 0; k < 5; k++) { col(nX - 6, cz + 31 + k * 5, 5.5, nY); col(nX + 6, cz + 31 + k * 5, 5.5, nY); }
    for (const u of [-3, 3]) col(nX + u, cz + 51, 5.5, nY);
    { const dado = stoneBox(17.4, 1.2, 0.1); dado.userData.box = null; add(dado, nX, nY + 0.85, cz + 55.1, [0.62, 0.36, 0.26]);
      for (const sd of [-1, 1]) { const d2 = stoneBox(0.1, 1.2, 27.4); d2.userData.box = null; add(d2, nX + sd * 8.75, nY + 0.85, cz + 41, [0.62, 0.36, 0.26]); } }
    // bath wing north of the rooms: a vestibule, the round frigidarium (gap to the north), warm and hot rooms
    { const bz = cz - 60, r = 5.5;
      add(new THREE.CylinderGeometry(r, r, wh, 28, 1, true, 0.4 - 1.5 * Math.PI, 2 * Math.PI - 0.8), nX - 8, nY + wh / 2, bz, PL);
      curCols.push({ t: 'a', x: nX - 8, z: bz, r0: r - 0.4, r1: r + 0.4, a0: 0.4, a1: Math.PI * 2 - 0.4 });
      add(new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), nX - 8, nY + wh, bz, PL);
      for (let k = 0; k < 4; k++) { const n = new THREE.CylinderGeometry(0.9, 0.9, 2.4, 10, 1, true, 0, Math.PI); add(n, nX - 8 + Math.cos(k * 1.57 + 0.78) * (r - 0.5), nY + 1.6, bz + Math.sin(k * 1.57 + 0.78) * (r - 0.5), DARK); }
      roomAt(nX + 6, bz - 1, 10, 9, 's'); roomAt(nX + 6, bz + 8, 10, 8, 'w');
      const fl = stoneBox(9, 0.2, 7); fl.userData.box = null; add(fl, nX + 6, nY + 0.85, bz - 1, [0.82, 0.78, 0.7]);
      for (let k = 0; k < 12; k++) add(new THREE.CylinderGeometry(0.18, 0.18, 0.75, 8), nX + 3 + (k % 4) * 2, nY + 0.4, bz - 3.5 + Math.floor(k / 4) * 2.4, [0.66, 0.4, 0.3]);
      curFloors.push({ t: 'q', x: nX + 6, z: bz - 1, hw: 4.5, hd: 3.5, c: 1, s: 0, y: nY + 0.95 }); }
    grp.userData.kit = { north: [nX, cz - 18], hall: [nX, cz + 41], bath: [nX - 8, cz - 60] };
    // bridge across the wadi
    const bY = Math.max(nY, gr(xw - 22, cz)) + 0.2;
    add(stoneBox(44, 1.2, 7), xw, bY - 0.6, cz, PL); curFloors.push({ t: 'q', x: xw, z: cz, hw: 22, hd: 3.4, c: 1, s: 0, y: bY });
    for (const u of [-14, 0, 14]) { const g = gr(xw + u, cz); add(stoneBox(3, bY - g, 7), xw + u, g + (bY - g) / 2 - 0.6, cz, PL); }
    for (const s of [-1, 1]) add(stoneBox(44, 1, 0.5), xw, bY + 0.5, cz + s * 3.3, PL);
    // Sunken garden on the south bank: niche facade with the central exedra
    const gX = xw - 46, gY = gr(gX, cz);
    for (const [u, v, w, d, h] of [[-20, 0, 1.2, 110, 4], [20, 0, 1, 110, 1.4], [0, -55, 40, 1, 1.4], [0, 55, 40, 1, 1.4]]) box(gX + u, cz + v, w, h, d, PL, gY - 1, null);
    for (let k = -5; k <= 5; k++) { if (Math.abs(k) < 2) continue; const g = new THREE.CylinderGeometry(1.2, 1.2, 2.6, 12, 1, true, 0, Math.PI); add(g, gX - 19.2, gY + 1.3, cz + k * 8.5, DARK); }
    { const g = new THREE.CylinderGeometry(9, 9, 4, 28, 1, true, -Math.PI / 2, Math.PI); add(g, gX - 20, gY + 1, cz, PL); // the exedra, a little theatre of steps
      for (let k = 0; k < 4; k++) { const st = new THREE.CylinderGeometry(8.5 - k * 1.4, 8.5 - k * 1.4, 0.45, 26, 1, false, -Math.PI / 2, Math.PI); add(st, gX - 20, gY - 0.8 + k * 0.45, cz, PL); } }
    for (let i = -5; i <= 5; i++) for (const u of [-10, 0, 10]) { if (Math.abs(i) < 1 && u === -10) continue; // flower beds and potted plants in rows
      add(stoneBox(3, 0.4, 6), gX + u, gY - 0.6, cz + i * 9, GREEN).userData.box = null;
      add(new THREE.CylinderGeometry(0.35, 0.28, 0.7, 8), gX + u + 1.8, gY - 0.45, cz + i * 9, [0.6, 0.36, 0.24]); }
    // Great pool east of the garden
    { const px = gX, pz = cz + 120, g = gr(px, pz) - 1;
      for (const [u, v, w, d] of [[0, -45, 44, 1.5], [0, 45, 44, 1.5], [-21.5, 0, 1.5, 90], [21.5, 0, 1.5, 90]]) add(stoneBox(w, 2.2, d), px + u, g + 1.1, pz + v, PL);
      add(stoneBox(42, 0.3, 88), px, g + 0.9, pz, C.water); }
    // Artificial mound with the round hall
    { const mx = gX - 52, mz = cz - 45, g = gr(mx, mz), mh = 8;
      const cone = new THREE.CylinderGeometry(15, 26, mh, 28); add(cone, mx, g + mh / 2 - 0.5, mz, REt).userData.soil = true;
      curFloors.push({ t: 'd', x: mx, z: mz, r: 15, y: g + mh - 0.5 });
      add(new THREE.CylinderGeometry(8, 8, 6, 28), mx, g + mh + 2.5, mz, PL); curCols.push({ t: 'c', x: mx, z: mz, r: 8 });
      add(new THREE.SphereGeometry(8, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mx, g + mh + 5.5, mz, PL); }
    // Hasmonean palace garden with twin swimming pools and a pavilion
    { const hx = xw + 40, hz = cz - 160, g = gr(hx, hz) - 0.8;
      for (const s of [-1, 1]) { const pz = hz + s * 12;
        for (const [u, v, w, d] of [[0, -7, 19, 1], [0, 7, 19, 1], [-9.5, 0, 1, 15], [9.5, 0, 1, 15]]) add(stoneBox(w, 1.6, d), hx + u, g + 0.8, pz + v, PL);
        add(stoneBox(18, 0.3, 13), hx, g + 0.5, pz, C.water); }
      box(hx + 18, hz, 8, 5, 10, PL, null);
      for (const v of [-3, 0, 3]) col(hx + 13.5, hz + v, 4.5); }
    return grp;
  }

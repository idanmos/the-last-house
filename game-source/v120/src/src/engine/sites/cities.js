  const CITY = {
    // Gat Shemanim ("oil press") at the foot of the Mount of Olives: a crushing basin with its upright stone wheel, and a
    // lever-and-weights press of the Second Temple type (like the presses at Gamla and Qedumim): a pressing bed with
    // stacked rope baskets, a long beam anchored in a niche in the wall, stone weights hung from its free end, a vat.
    gatshemanim(grp, add, H, cx, cz) { const y = H(cx, cz); if (y == null) return null;
      const ST = [0.7, 0.64, 0.55], WOOD = [0.38, 0.28, 0.19], DARK = [0.12, 0.09, 0.07];
      const fl = stoneBox(12, 1.4, 9); fl.userData.box = null; add(fl, cx, y - 0.65, cz, [0.66, 0.6, 0.5]);
      for (const [u, v, w, d] of [[-6, 0, 0.8, 9], [0, 4.5, 12, 0.8], [-4.5, -4.5, 3, 0.8]]) add(stoneBox(w, 1.6, d), cx + u, y + 0.8, cz + v, ST);
      // crushing basin and wheel
      const bx = cx + 2.5, bz = cz - 1.5;
      add(new THREE.CylinderGeometry(1.3, 1.4, 0.75, 24), bx, y + 0.37, bz, ST);
      add(new THREE.CylinderGeometry(1.0, 1.0, 0.06, 20), bx, y + 0.76, bz, [0.3, 0.26, 0.16]);
      add(new THREE.CylinderGeometry(0.12, 0.12, 1.4, 8), bx, y + 1.1, bz, WOOD);
      { const w = new THREE.CylinderGeometry(0.65, 0.65, 0.34, 20); w.rotateX(Math.PI / 2); add(w, bx + 0.55, y + 1.42, bz, ST);
        const ax = new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6); ax.rotateZ(Math.PI / 2); add(ax, bx + 0.4, y + 1.42, bz, WOOD); }
      // pressing bed, baskets, collecting vat
      const px = cx - 2, pz = cz + 0.5;
      add(stoneBox(1.8, 0.5, 1.8), px, y + 0.25, pz, ST);
      for (let k = 0; k < 4; k++) add(new THREE.CylinderGeometry(0.6, 0.62, 0.16, 16), px, y + 0.58 + k * 0.17, pz, [0.5, 0.4, 0.24]);
      add(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 16), px + 1.6, y + 0.02, pz, DARK);
      add(stoneBox(0.6, 0.12, 0.25), px + 1.1, y + 0.3, pz, ST);
      // lever beam from a niche in the west wall over the baskets to the weights
      { const L = 7.5, b = new THREE.BoxGeometry(L, 0.32, 0.32); add(b, cx - 5.4 + L / 2, y + 1.45, pz, WOOD).userData.box = null;
        add(stoneBox(0.9, 0.6, 1.0), cx - 5.6, y + 1.65, pz, DARK).userData.box = null;
        const ex = cx - 5.4 + L - 0.3;
        for (const s2 of [-0.35, 0.35]) { add(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 4), ex, y + 0.95, pz + s2, [0.6, 0.52, 0.36]);
          add(new THREE.CylinderGeometry(0.32, 0.36, 0.5, 14), ex, y + 0.3, pz + s2, ST); } }
      for (let k = 0; k < 5; k++) add(new THREE.CylinderGeometry(0.2, 0.14, 0.7, 10), cx - 4.8 + k * 0.5, y + 0.35, cz - 3.6, [0.66, 0.42, 0.28]);
      grp.userData.plants = [];
      for (let k = 0; k < 14; k++) { const a = k * 2.4, r = 11 + (k % 4) * 6, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, g = H(x, z); if (g != null) grp.userData.plants.push([0, k % 3, x, g, z, 0.8 + (k % 3) * 0.15, a]); }
      grp.userData.kit = { court: [cx - 6, cz] };
      return grp; },
    // En Rogel, where the Kidron meets the Hinnom: the spring of Joab's well, its shaft with a stone curb and a wooden
    // frame for the rope, a watering trough and a small paved apron.
    enrogel(grp, add, H, cx, cz) { const y = H(cx, cz); if (y == null) return null;
      const ST = [0.74, 0.68, 0.58], WOOD = [0.38, 0.28, 0.19];
      const pv = stoneBox(8, 1.4, 8); pv.userData.box = null; add(pv, cx, y - 0.65, cz, [0.72, 0.67, 0.58]);
      add(new THREE.CylinderGeometry(1.3, 1.35, 0.8, 24, 1, true), cx, y + 0.4, cz, ST); curCols.push({ t: 'c', x: cx, z: cz, r: 1.3 });
      { const rim = new THREE.RingGeometry(0.9, 1.3, 24); rim.rotateX(-Math.PI / 2); add(rim, cx, y + 0.8, cz, ST).userData.box = null; }
      add(new THREE.CylinderGeometry(0.9, 0.9, 0.7, 20, 1, true), cx, y + 0.45, cz, [0.4, 0.36, 0.3]);
      add(new THREE.CylinderGeometry(0.88, 0.88, 0.02, 20), cx, y - 0.3, cz, C.water);
      for (const s2 of [-1, 1]) add(new THREE.CylinderGeometry(0.08, 0.1, 2.2, 6), cx, y + 1.1, cz + s2 * 1.5, WOOD);
      { const bm = new THREE.CylinderGeometry(0.07, 0.07, 3.3, 6); bm.rotateX(Math.PI / 2); add(bm, cx, y + 2.15, cz, WOOD);
        add(new THREE.CylinderGeometry(0.012, 0.012, 2.4, 4), cx, y + 0.95, cz, [0.6, 0.52, 0.36]); }
      add(stoneBox(3.2, 0.6, 0.8), cx + 2.6, y + 0.3, cz, ST);
      add(stoneBox(2.9, 0.02, 0.5), cx + 2.6, y + 0.56, cz, C.water).userData.box = null;
      for (let k = 0; k < 3; k++) add(new THREE.CylinderGeometry(0.2, 0.14, 0.7, 10), cx - 2.2, y + 0.35, cz - 1 + k * 0.6, [0.66, 0.42, 0.28]);
      grp.userData.kit = { court: [cx + 3, cz + 2.5] };
      return grp; },
    // The Xystus: a paved square with porticoes in the upper city, facing the bridge to the Temple Mount; Agrippa II
    // spoke to the people from here in 66 (War 2.344). Estimated placement.
    xystus(grp, add, H, cx, cz) { const y = H(cx, cz); if (y == null) return null;
      const pv = stoneBox(30, 0.4, 30); pv.userData.box = null; add(pv, cx, y - 0.12, cz, [0.82, 0.78, 0.68]);
      for (const [u, v, w, d, cu, cv] of [[13, 0, 4, 30, 11, 0], [0, -13, 30, 4, 0, -11], [-13, 0, 4, 30, -11, 0]]) {
        add(stoneBox(u ? 0.8 : w, 6, u ? d : 0.8), cx + u + Math.sign(u) * 1.6, y + 3, cz + v + Math.sign(v) * 1.6, C.ashlar); // back wall
        const rf = stoneBox(u ? 4.6 : w, 0.35, u ? d : 4.6); rf.userData.box = null; add(rf, cx + u, y + 5.6, cz + v, C.earth);
        for (let k = -4; k <= 4; k++) add(new THREE.CylinderGeometry(0.32, 0.36, 5.4, 12), cx + (u ? cu : k * 3.2), y + 2.7, cz + (u ? k * 3.2 : cv), C.lime);
      }
      return grp; },
    // The public archive and council house: a closed hall that held the debt bonds, burnt in Av 66 (War 2.427).
    archive(grp, add, H, cx, cz) { const y = H(cx, cz); if (y == null) return null;
      for (const [u, v, w, d] of [[0, -7, 20, 0.9], [0, 7, 20, 0.9], [9.6, 0, 0.9, 13.1], [-9.6, -4.4, 0.9, 4.3], [-9.6, 4.4, 0.9, 4.3]]) add(stoneBox(w, 7, d), cx + u, y + 3.5, cz + v, C.ashlar, 0, C.earth);
      const rf = stoneBox(20.4, 0.4, 14.6); rf.userData.box = null; add(rf, cx, y + 7, cz, C.earth);
      for (let k = -2; k <= 2; k++) add(new THREE.CylinderGeometry(0.35, 0.4, 7, 12), cx + k * 3.6, y + 3.5, cz, C.lime);
      for (let k = 0; k < 5; k++) { const sh = stoneBox(0.5, 2.6, 2.2); sh.userData.box = null; add(sh, cx + 8.9, y + 1.3, cz - 5.2 + k * 2.6, [0.4, 0.3, 0.2]); } // shelves of documents
      for (let k = 0; k < 3; k++) { const st = stoneBox(1.2, 0.3, 4); st.userData.box = null; add(st, cx - 10.6 - k * 1.2, y - 0.1 - k * 0.3, cz, C.ashlar); }
      return grp; },
    // The Theodotos synagogue in the City of David: "for reading the Law and teaching the commandments, and the
    // guest-house and rooms and water installations for those who need them from abroad". Building not found; plan
    // follows first-century halls (benches, columns) with a hostel wing, a stepped bath and a cistern.
    theodotos(grp, add, H, cx, cz) { const y = H(cx, cz); if (y == null) return null;
      for (const [u, v, w, d] of [[0, -6, 13, 0.8], [0, 6, 13, 0.8], [-6.1, 0, 0.8, 11.2], [6.1, -3.6, 0.8, 4], [6.1, 3.6, 0.8, 4]]) add(stoneBox(w, 5, d), cx + u, y + 2.5, cz + v, C.field, 0, C.earth);
      for (let k = 0; k < 2; k++) for (const sd of [-1, 1]) { const b = stoneBox(11, 0.45, 0.5); b.userData.box = null; add(b, cx - 0.3, y + 0.2 + k * 0.45, cz + sd * (5.1 - k * 0.5), C.ashlar); }
      for (const sd of [-1, 1]) for (const u of [-3, 0, 3]) add(new THREE.CylinderGeometry(0.3, 0.34, 5, 10), cx + u, y + 2.5, cz + sd * 2.6, C.ashlar);
      const rf = stoneBox(13.4, 0.35, 12.6); rf.userData.box = null; add(rf, cx, y + 5, cz, C.earth);
      for (let k = 0; k < 4; k++) add(stoneBox(3.6, 3, 3.6), cx - 4.5 + k * 3.8, y + 1.5, cz - 9.4, C.field, 0, C.earth); // guest rooms
      for (let k = 0; k < 4; k++) add(stoneBox(0.9, 1.9, 0.08), cx - 4.5 + k * 3.8, y + 0.95, cz - 7.56, HOLE);
      const mx = cx + 9, mz = cz + 4; for (const [u, v, w, d] of [[0, -1.6, 3.4, 0.4], [0, 1.6, 3.4, 0.4], [1.5, 0, 0.4, 3.2]]) { const g = stoneBox(w, 0.7, d); g.userData.box = null; add(g, mx + u, y + 0.3, mz + v, [0.86, 0.8, 0.68]); }
      add(stoneBox(2.6, 0.05, 2.8), mx - 0.2, y + 0.02, mz, HOLE); add(new THREE.CylinderGeometry(0.55, 0.6, 0.6, 14), cx + 9, y + 0.3, cz - 3, C.ashlar);
      const pl = stoneBox(0.15, 0.7, 1.1); pl.userData.box = null; add(pl, cx + 6.6, y + 2.2, cz - 2.4, [0.9, 0.88, 0.82]); // the Greek dedication stone
      return grp; },
    // The Hasmonean palace, Agrippa II and Berenice's residence above the Xystus, looking over to the Temple (Ant. 20.189-190);
    // burnt in Av 66 (War 2.426). Estimated: a two-storey block round a colonnaded court, a dining room raised as a tower.
    hasmonean(grp, add, H, cx, cz) { const y = H(cx, cz); if (y == null) return null;
      for (const [u, v, w, d] of [[0, -13, 34, 1.2], [0, 13, 34, 1.2], [-16.4, 0, 1.2, 24.8], [16.4, -8, 1.2, 9], [16.4, 8, 1.2, 9]]) add(stoneBox(w, 9, d), cx + u, y + 4.5, cz + v, C.ashlar, 0, C.earth);
      for (const [u, v, w, d] of [[0, -9, 26, 0.8], [0, 9, 26, 0.8], [-12.6, 0, 0.8, 17], [12.6, -5, 0.8, 7], [12.6, 5, 0.8, 7]]) add(stoneBox(w, 9, d), cx + u, y + 4.5, cz + v, C.lime);
      for (const [u, v, w, d] of [[0, -11, 33, 4.8], [0, 11, 33, 4.8], [-14.5, 0, 4.4, 17.4]]) { const r = stoneBox(w, 0.35, d); r.userData.box = null; add(r, cx + u, y + 9, cz + v, C.earth); const f = stoneBox(w, 0.3, d); f.userData.box = null; add(f, cx + u, y + 4.5, cz + v, C.earth); }
      for (let k = -2; k <= 2; k++) for (const sd of [-1, 1]) add(new THREE.CylinderGeometry(0.35, 0.4, 4.4, 12), cx + k * 4.4, y + 2.2, cz + sd * 6.4, C.lime);
      add(stoneBox(9, 5, 9), cx - 11, y + 11.5, cz - 7, C.ashlar, 0, C.earth); // the raised dining room that overlooked the Temple courts
      const pv = stoneBox(24, 0.3, 16); pv.userData.box = null; add(pv, cx, y - 0.1, cz, [0.82, 0.78, 0.68]);
      return grp; },
    upmarket(grp, add, H, cx, cz) { // the upper market, where Florus' troops killed the crowd in Iyar 66 (War 2.305). Estimated.
      for (let k = 0; k < 8; k++) { const x = cx + (k % 4 - 1.5) * 5.5, z = cz + (k < 4 ? -4 : 4), y = H(x, z); if (y != null) stall(add, x, y, z, k < 4 ? 0 : Math.PI, 'jars'); } return grp; },
    woodmarket(grp, add, H, cx, cz) { // the timber market in Bezetha, burnt by Cestius in Tishrei 66 (War 2.530). Estimated.
      for (let k = 0; k < 6; k++) { const x = cx + (k % 3 - 1) * 6, z = cz + (k < 3 ? -4 : 4), y = H(x, z); if (y != null) stall(add, x, y, z, k < 3 ? 0 : Math.PI, 'wood'); }
      for (let j = 0; j < 3; j++) { const y = H(cx + 12, cz + j * 3 - 3); if (y == null) continue; const g = new THREE.CylinderGeometry(0.15, 0.15, 5, 8); g.rotateX(Math.PI / 2);
        for (let r = 0; r < 4; r++) for (let c = 0; c < 5 - r; c++) add(g, cx + 12 + (c - 2 + r / 2) * 0.32, y + 0.15 + r * 0.28, cz + j * 3 - 3, [0.45, 0.32, 0.2]); }
      return grp; },
    woolmarket(grp, add, H, cx, cz) { // the wool market of the new city (War 5.331). Estimated.
      for (let k = 0; k < 6; k++) { const x = cx + (k % 3 - 1) * 6, z = cz + (k < 3 ? -4 : 4), y = H(x, z); if (y != null) stall(add, x, y, z, k < 3 ? 0 : Math.PI, 'wool'); } return grp; },
  };

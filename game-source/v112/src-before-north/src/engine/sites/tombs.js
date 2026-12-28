  const TOMBS = {

    // The Kidron monuments (Avigad 1954), cut from the east bank facing the Temple Mount, north to south:
    // Absalom's Pillar: a rock cube 6.8 m square with engaged Ionic columns, a Doric frieze and an Egyptian cornice, then a
    // built square attic, a round drum and a concave cone ending in a lotus, about 20 m in all; the Bene Hezir tomb: a porch
    // of two Doric columns between antae under a Doric frieze, cut in the cliff; Zechariah's tomb: a monolith cube 5.2 m
    // square with Ionic columns and a cavetto cornice under a pyramid. All three stand free in courts cut round them.
    kidron_tombs(grp, add, H, cx, cz) { const BX = (w, h, d, x, y, z, c, soil) => { const m = add(stoneBox(w, h, d), x, y + h / 2, z, c); if (soil) m.userData.soil = true; return m; };
      const col = (x, y, z, r, h) => add(new THREE.CylinderGeometry(r * 0.92, r, h, 12), x, y + h / 2, z, DRESS);
      const cornice = (x, y, z, w) => { const g = new THREE.CylinderGeometry(w * 0.76, w * 0.62, 0.9, 4, 1); g.rotateY(Math.PI / 4); add(g, x, y + 0.45, z, DRESS); };
      const g0 = (x, z) => H(x, z) ?? -60;
      const cube = (x, z, w, h, y) => { // a monolith cube with two Ionic half-columns on each face and quarter columns at the corners
        BX(w - 0.5, h, w - 0.5, x, y, z, DRESS);
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const f of [-0.2, 0.2]) col(x + a * (w / 2 - 0.3) + b * f * w, y, z + b * (w / 2 - 0.3) + a * f * w, 0.32, h);
        for (const a of [-1, 1]) for (const b of [-1, 1]) BX(0.7, h, 0.7, x + a * (w / 2 - 0.35), y, z + b * (w / 2 - 0.35), DRESS);
        BX(w, 0.85, w, x, y + h, z, [0.76, 0.71, 0.6]); cornice(x, y + h + 0.85, z, w); return y + h + 1.75; };
      // Absalom's Pillar
      { const x = cx + 42, z = cz - 2, y = g0(x, z) - 0.5; let t = cube(x, z, 6.8, 5.4, y);
        BX(5.6, 2.2, 5.6, x, t, z, C.ashlar); t += 2.2;
        add(new THREE.CylinderGeometry(2.45, 2.45, 1.2, 24), x, t + 0.6, z, C.ashlar); add(new THREE.TorusGeometry(2.45, 0.16, 6, 24).rotateX(Math.PI / 2), x, t + 1.2, z, DRESS); t += 1.2;
        const prof = []; for (let i = 0; i <= 10; i++) { const k = i / 10; prof.push(new THREE.Vector2(0.25 + 2.2 * Math.pow(1 - k, 1.8), k * 6.6)); }
        add(new THREE.LatheGeometry(prof, 20), x, t, z, C.ashlar); add(new THREE.SphereGeometry(0.45, 10, 6), x, t + 6.9, z, DRESS);
        add(new THREE.ConeGeometry(0.3, 1.1, 8), x, t + 7.7, z, DRESS);
        // the court cut round it: rock left standing behind (east) and at both sides
        BX(16, 8, 4, x, g0(x, z + 7) - 1, z + 7, BED, true); for (const s of [-1, 1]) BX(4, 7, 10, x + s * 7, g0(x + s * 7, z + 2) - 1, z + 2, BED, true); }
      // Bene Hezir: the porch cut into the cliff
      { const x = cx, z = cz, y = g0(x, z - 2);
        BX(20, 11, 10, x, g0(x, z + 6) - 1.5, z + 6, BED, true);
        BX(10.4, 6.6, 0.4, x, y, z + 0.8, HOLE); // the dark porch behind the columns
        for (const s of [-1, 1]) BX(1.3, 6, 2, x + s * 4.5, y, z, DRESS); // antae
        for (const s of [-1, 1]) col(x + s * 1.45, y, z, 0.45, 5.0);
        BX(10.6, 0.8, 2.2, x, y + 5.0, z, DRESS); BX(10.6, 0.8, 2.1, x, y + 5.8, z, [0.76, 0.71, 0.6]);
        for (let i = -6; i <= 6; i++) BX(0.38, 0.62, 0.12, x + i * 0.8, y + 5.88, z - 1.06, DRESS); // triglyphs
        BX(11, 0.35, 2.5, x, y + 6.6, z, DRESS); }
      // Zechariah's tomb
      { const x = cx - 19, z = cz - 1, y = g0(x, z) - 0.4; const t = cube(x, z, 5.2, 4.9, y);
        add(new THREE.ConeGeometry(5.2 * 0.7071, 4.3, 4).rotateY(Math.PI / 4), x, t + 2.15, z, DRESS);
        BX(14, 9, 4, x, g0(x, z + 6) - 1, z + 6, BED, true); for (const s of [-1, 1]) BX(3, 8, 9, x + s * 5.6, g0(x + s * 5.6, z + 2) - 1, z + 2, BED, true); }
      return grp; },
    // Tomb of Queen Helena of Adiabene (Tombs of the Kings): a broad stair, a court 27 x 26 m cut 8.5 m into the rock,
    // a vestibule 27.5 m wide behind two columns under a frieze of grapes, a rolling stone; three pyramids above (Ant. 20.95).
    helena_tomb(grp, add, H, cx, cz, y0) { const rot = 0, W = rotXZ(cx, cz, rot);
      rockCourt(add, W, 27, 26, 8.5, y0, rot, 's');
      for (let k = 0; k < 10; k++) { const [x, z] = W(-13.5 - 2 - k * 1.2, 0); const g = stoneBox(1.2, 0.35, 9); g.userData.box = null; add(g, x, y0 - 0.1, z, DRESS, rot); } // the stair
      facade(add, W, rot, 13.5 - 0.3, 0, 27, 7.5, y0, 2); // the vestibule on the far (north) side faces south into the court
      const [vx, vz] = W(13.5 + 5, 0); add(stoneBox(10, 9, 31), vx, y0 + 4, vz, BED, rot).userData.soil = true;
      for (const v of [-9, 0, 9]) { const [px, pz] = W(13.5 + 8, v); pyramid(add, px, y0 + 8, pz, 7, 8, DRESS, rot); }
      return grp; },
    // Jason's Tomb (Rehavia, 1st c. BCE): an outer and an inner court, a porch with one Doric column, a pyramid on top.
    jason_tomb(grp, add, H, cx, cz, y0) { const rot = Math.PI / 2, W = rotXZ(cx, cz, rot);
      rockCourt(add, W, 10, 7, 4.5, y0, rot, 's');
      const [ox, oz] = W(-11, 0); for (const sd of [-1, 1]) { const [x, z] = W(-11, sd * 4.5); add(stoneBox(12, 2.2, 1.2), x, y0 + 0.6, z, BED, rot).userData.soil = true; }
      facade(add, W, rot, 5 - 0.3, 0, 7, 4, y0, 1, false);
      const [px, pz] = W(9.5, 0); add(stoneBox(9, 4.6, 9), px, y0 + 2.1, pz, BED, rot).userData.soil = true; pyramid(add, px, y0 + 4.4, pz, 6, 4.6, DRESS, rot);
      return grp; },
    // Nicanor's tomb on Mount Scopus: a court with a dressed facade, a family vault (the ossuary of the gate-donor).
    nicanor_tomb(grp, add, H, cx, cz, y0) { const rot = -Math.PI / 2, W = rotXZ(cx, cz, rot);
      rockCourt(add, W, 12, 9, 5, y0, rot, 's'); facade(add, W, rot, 6 - 0.3, 0, 9, 4.5, y0, 2); return grp; },
    // Sanhedria: a gabled facade with an acanthus pediment over a two-storey vault.
    sanhedria(grp, add, H, cx, cz, y0) { const rot = 0, W = rotXZ(cx, cz, rot);
      rockCourt(add, W, 13, 10, 6, y0, rot, 's'); facade(add, W, rot, 6.5 - 0.3, 0, 10, 5.4, y0, 0);
      const g = new THREE.CylinderGeometry(1, 1, 0.5, 3); g.rotateX(Math.PI / 2); g.rotateY(Math.PI / 2); g.scale(1, 1.2, 4.6); const [x, z] = W(6.1, 0); add(g, x, y0 + 5.6, z, DRESS, rot);
      return grp; },
    // Akeldama (Hinnom): burial caves with carved facades along the scarp of the southern slope.
    akeldama(grp, add, H, cx, cz, y0) {
      for (let k = 0; k < 4; k++) { const x = cx + (k - 1.5) * 4, z = cz - 24 + k * 15, y = H(x, z); if (y == null) continue;
        const W = rotXZ(x, z, 0); add(stoneBox(7, 6, 10), x + 3, y + 2.2, z, BED).userData.soil = true; facade(add, W, 0, -0.5, 0, 4.2, 3.4, y - 0.3, 0); }
      return grp; },
    // Psephinus tower: octagonal, 70 cubits high, at the north-west corner of the third wall, whose foundations
    // Agrippa I laid and left (War 5.147-155). Placement estimated.
    psephinus(grp, add, H, cx, cz, y0) {
      add(new THREE.CylinderGeometry(9.5, 10.2, 33, 8), cx, y0 + 16, cz, C.ashlar);
      add(new THREE.CylinderGeometry(10.4, 10.4, 1.2, 8), cx, y0 + 33, cz, C.ashlar);
      for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; add(stoneBox(1.2, 1.4, 1.2), cx + Math.sin(a) * 9.9, y0 + 34.3, cz + Math.cos(a) * 9.9, C.ashlar, a); }
      for (const [dx, dz, len, r] of [[0, 60, 100, 0], [-55, 0, 90, Math.PI / 2]]) { const x = cx + dx, z = cz + dz, y = H(x, z) ?? y0;
        add(stoneBox(dx ? 6 : len, 2.4, dx ? len : 6), x, y + 0.8, z, [0.74, 0.68, 0.56]); } // Agrippa's great foundation blocks
      return grp; },
  };

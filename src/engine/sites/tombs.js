  const TOMBS = {

    // The great tombs of the Kidron stand with the land round the walls (land/outskirts.js), and so do Helena's tomb, Akeldama and Psephinus; here are only their names on the map
    kidron_tombs: (grp) => grp, helena_tomb: (grp) => grp, akeldama: (grp) => grp, psephinus: (grp) => grp,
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
  };

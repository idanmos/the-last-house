  let siteNoFound = null; // boxes whose base is at or above this height stand on a built floor and need no foundation
  // Roman marching camp of Cestius Gallus (War 2.515-528): a ditch and an earth
  // rampart topped with stakes, four gates, the two main streets, the commander's
  // tent with the standards, and rows of eight-man leather tents (contubernia).
  function buildCamp(grp, add, H, cx, cz) {
    const L = 300, W = 220, soil = (m) => { m.userData.soil = true; return m; };
    const cloth = (geo, x, y, z, c, rot = 0) => { add(geo, x, y, z, c, rot); grp.children[grp.children.length - 1].userData.cloth = true; };
    const bank = new THREE.Shape(); bank.moveTo(-2.2, 0); bank.lineTo(2.2, 0); bank.lineTo(0.8, 1.9); bank.lineTo(-0.8, 1.9); bank.closePath();
    const side = (x0, z0, x1, z1) => { // rampart, ditch and palisade along one side, with a gate gap in the middle
      const len = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / len, uz = (z1 - z0) / len, rot = Math.atan2(-uz, ux);
      for (let s0 = 0; s0 < len; s0 += 8) {
        const mid = s0 + 4; if (Math.abs(mid - len / 2) < 8) continue;
        const x = x0 + ux * mid, z = z0 + uz * mid, g = H(x, z); if (g == null) continue;
        const geo = new THREE.ExtrudeGeometry(bank, { depth: 8.4, bevelEnabled: false }); geo.translate(0, 0, -4.2); geo.rotateY(Math.PI / 2);
        add(geo, x, g - 0.3, z, [0.4, 0.31, 0.22], rot); soil(grp.children[grp.children.length - 1]);
        curCols.push({ t: 'b', x, z, hw: 4.2, hd: 2.2, c: Math.cos(rot), s: Math.sin(rot) });
        const ox = uz * 5, oz = -ux * 5, gd = H(x + ox, z + oz); // ditch: a dark trench just outside
        if (gd != null) { const d = new THREE.BoxGeometry(8.2, 0.2, 2.6); d.rotateY(rot); add(d, x + ox, gd - 0.02, z + oz, [0.3, 0.25, 0.2]); soil(grp.children[grp.children.length - 1]); }
        for (let k = -3.6; k <= 3.6; k += 0.6) add(new THREE.CylinderGeometry(0.06, 0.07, 1.5, 5), x + ux * k, g + 2.25, z + uz * k, [0.42, 0.31, 0.2]);
      }
      const gx = x0 + ux * len / 2, gz = z0 + uz * len / 2, ox = uz * 14, oz = -ux * 14, gt = H(gx + ox, gz + oz); // titulum: short bank before the gate
      if (gt != null) { const geo = new THREE.ExtrudeGeometry(bank, { depth: 14, bevelEnabled: false }); geo.translate(0, 0, -7); geo.rotateY(Math.PI / 2); add(geo, gx + ox, gt - 0.3, gz + oz, [0.4, 0.31, 0.22], rot); soil(grp.children[grp.children.length - 1]); }
    };
    const a = [cx - L / 2, cz - W / 2], b = [cx + L / 2, cz - W / 2], c2 = [cx + L / 2, cz + W / 2], d = [cx - L / 2, cz + W / 2];
    side(...a, ...b); side(...b, ...c2); side(...c2, ...d); side(...d, ...a);
    // Leather ridge tent: 3 x 3 m, low side walls, ridge at 2 m.
    const tent = new THREE.Shape(); tent.moveTo(-1.5, 0); tent.lineTo(1.5, 0); tent.lineTo(1.5, 0.6); tent.lineTo(0, 2.0); tent.lineTo(-1.5, 0.6); tent.closePath();
    const tentGeo = () => { const g = new THREE.ExtrudeGeometry(tent, { depth: 3, bevelEnabled: false }); g.translate(0, 0, -1.5); return g; };
    const roadX = cx + 40, roads = (x, z) => Math.abs(x - roadX) < 9 || Math.abs(z - cz) < 7 || (Math.abs(x - roadX) < 28 && Math.abs(z - cz) < 26);
    let n = 0;
    for (let x = cx - L / 2 + 22; x < cx + L / 2 - 20; x += 5.2) for (let z = cz - W / 2 + 22; z < cz + W / 2 - 20; z += 10) {
      if (roads(x, z) || Math.floor((x - cx) / 34) % 4 === 3) continue; // gaps between the cohort blocks
      const g = H(x, z), g2 = H(x + 1.5, z + 1.5); if (g == null || g2 == null || Math.abs(g - g2) > 0.8) continue;
      const tc = 0.2 + ((n * 37) % 7) * 0.012; cloth(tentGeo(), x, g - 0.05, z, [tc + 0.07, tc, tc - 0.08], Math.PI / 2);
      curCols.push({ t: 'b', x, z, hw: 1.5, hd: 1.5, c: 1, s: 0 }); n++;
      if (n % 5 === 0) { const sx = x + 2.1, sz = z + 3.3, gs = H(sx, sz); if (gs != null) { // shields and spears stacked at the tent door
        add(new THREE.CylinderGeometry(0.02, 0.02, 2.1, 5), sx, gs + 1.0, sz, [0.45, 0.33, 0.22]);
        const sh = new THREE.CylinderGeometry(0.5, 0.5, 0.04, 16); sh.rotateX(Math.PI / 2 - 0.25); sh.scale(0.6, 1.1, 1); add(sh, sx + 0.4, gs + 0.55, sz, [0.55, 0.28, 0.17]); } }
    }
    const pg = H(roadX, cz); // praetorium: the commander's large tent, the altar and the standards before it
    if (pg != null) {
      const big = new THREE.Shape(); big.moveTo(-6, 0); big.lineTo(6, 0); big.lineTo(6, 2.2); big.lineTo(0, 5); big.lineTo(-6, 2.2); big.closePath();
      const g = new THREE.ExtrudeGeometry(big, { depth: 16, bevelEnabled: false }); g.translate(0, 0, -8); cloth(g, roadX + 14, pg - 0.05, cz, [0.42, 0.33, 0.22], 0);
      curCols.push({ t: 'b', x: roadX + 14, z: cz, hw: 8, hd: 6, c: 1, s: 0 });
      add(stoneBox(1.2, 1.1, 1.2), roadX + 2, pg + 0.5, cz, [0.72, 0.68, 0.6]);
      for (const v of [-4, -2, 2, 4]) { add(new THREE.CylinderGeometry(0.04, 0.04, 3.6, 6), roadX + 4, pg + 1.8, cz + v, [0.45, 0.33, 0.22]);
        add(stoneBox(0.5, 0.65, 0.04), roadX + 4, pg + 3.1, cz + v, [0.62, 0.15, 0.1]); add(new THREE.SphereGeometry(0.12, 8, 6), roadX + 4, pg + 3.7, cz + v, [0.75, 0.6, 0.3]); }
    }
    for (let i = 0; i < 14; i++) { const x = cx + Math.sin(i * 7.3) * L * 0.4, z = cz + Math.cos(i * 4.1) * W * 0.4, g = H(x, z); if (g == null || roads(x, z)) continue; // cooking fires
      for (let k = 0; k < 7; k++) add(new THREE.SphereGeometry(0.18, 6, 4), x + Math.cos(k * 0.9) * 0.6, g + 0.05, z + Math.sin(k * 0.9) * 0.6, [0.55, 0.52, 0.47]); }
    return grp;
  }

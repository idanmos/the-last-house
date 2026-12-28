  // The ring of rock-cut tombs round Jerusalem and the north-west tower. A court cut down into bedrock is shown as rock
  // mass standing round a court at ground level, which reads the same from inside it.
  const BED = [0.66, 0.6, 0.5], DRESS = [0.82, 0.77, 0.66], HOLE = [0.12, 0.1, 0.08];
  const rotXZ = (cx, cz, r) => { const cs = Math.cos(r), sn = Math.sin(r); return (u, v) => [cx + u * cs + v * sn, cz - u * sn + v * cs]; };
  function rockCourt(add, W, w, d, h, y0, rot, open) { // four rock masses round a w x d court; open: which side has the way in ('s' / 'e')
    const t = 8;
    for (const [u, v, ww, dd, side] of [[0, -d / 2 - t / 2, w + 2 * t, t, 'w'], [0, d / 2 + t / 2, w + 2 * t, t, 'e'], [-w / 2 - t / 2, 0, t, d, 's'], [w / 2 + t / 2, 0, t, d, 'n']]) {
      if (side === open) { const half = (side === 'e' || side === 'w' ? ww : dd) / 2 - 2.5;
        for (const sg of [-1, 1]) { const [x, z] = side === 'e' || side === 'w' ? W(u + sg * (half / 2 + 2.5), v) : W(u, v + sg * (half / 2 + 2.5));
          add(stoneBox(side === 'e' || side === 'w' ? half : ww, h, side === 'e' || side === 'w' ? dd : half), x, y0 + h / 2 - 0.5, z, BED, rot).userData.soil = true; }
        continue; }
      const [x, z] = W(u, v); add(stoneBox(ww, h, dd), x, y0 + h / 2 - 0.5, z, BED, rot).userData.soil = true;
    }
  }
  function pyramid(add, x, y, z, b, h, c, rot = 0) { const g = new THREE.ConeGeometry(b * 0.7071, h, 4); g.rotateY(Math.PI / 4); add(g, x, y + h / 2, z, c, rot); }
  function facade(add, W, rot, u, v, w, h, y0, cols, frieze = true) { // a dressed porch face on the rock, with columns in antis and a low door
    const [x, z] = W(u, v); add(stoneBox(0.6, h, w), x, y0 + h / 2, z, DRESS, rot);
    if (frieze) { const [fx, fz] = W(u - 0.35, v); const f = stoneBox(0.3, 1.1, w); f.userData.box = null; add(f, fx, y0 + h - 0.9, fz, [0.74, 0.69, 0.58], rot); }
    for (let k = 0; k < cols; k++) { const [px, pz] = W(u - 1.2, v - w / 2 + (k + 1) * w / (cols + 1)); add(new THREE.CylinderGeometry(0.45, 0.5, h - 1.6, 14), px, y0 + (h - 1.6) / 2, pz, DRESS); }
    const [dx, dz] = W(u - 0.32, v); add(stoneBox(0.1, 1.1, 0.95), dx, y0 + 0.55, dz, HOLE, rot);
    const disc = new THREE.CylinderGeometry(0.75, 0.75, 0.3, 22); disc.rotateZ(Math.PI / 2); const [rx, rz] = W(u - 0.5, v + 1.3); add(disc, rx, y0 + 0.75, rz, DRESS, rot);
  }
  const stall = (add, x, y, z, rot, goods) => { // a market stall: posts, a cloth awning, a stone counter and its wares
    const W = rotXZ(x, z, rot);
    for (const [u, v] of [[-1.3, -1.6], [-1.3, 1.6], [1.3, -1.6], [1.3, 1.6]]) { const [px, pz] = W(u, v); add(new THREE.CylinderGeometry(0.07, 0.08, 2.5, 6), px, y + 1.25, pz, [0.36, 0.27, 0.19]); }
    const aw = new THREE.BoxGeometry(3.0, 0.04, 3.6); const m = add(aw, x, y + 2.5, z, [[0.62, 0.5, 0.33], [0.55, 0.36, 0.26], [0.7, 0.64, 0.5]][Math.abs(Math.round(x + z)) % 3], rot); m.userData.cloth = true;
    const [tx, tz] = W(-0.6, 0); const t = stoneBox(1.0, 0.85, 3.0); t.userData.box = null; add(t, tx, y + 0.42, tz, [0.76, 0.71, 0.6], rot);
    for (let k = 0; k < 5; k++) { const [gx, gz] = W(0.5 + (k % 2) * 0.55, -1.2 + k * 0.6);
      if (goods === 'jars') add(new THREE.CylinderGeometry(0.18, 0.12, 0.6, 10), gx, y + 0.3, gz, [0.66, 0.42, 0.28]);
      else if (goods === 'wood') { const g = new THREE.CylinderGeometry(0.1, 0.1, 2.2, 6); g.rotateZ(Math.PI / 2); for (let j = 0; j < 3; j++) add(g, gx, y + 0.12 + j * 0.2, gz + j * 0.05, [0.42, 0.3, 0.2], rot); }
      else { const g = new THREE.SphereGeometry(0.35, 10, 7); g.scale(1, 0.75, 1); add(g, gx, y + 0.27, gz, [[0.9, 0.86, 0.78], [0.42, 0.3, 0.45], [0.7, 0.2, 0.15]][k % 3]); } }
  };

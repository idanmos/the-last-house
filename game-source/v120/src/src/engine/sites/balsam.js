  // The royal balsam (opobalsamum) groves of Jericho: low shrubs in straight rows watered by stone channels, a fenced
  // estate with a guard's hut (Josephus War 4.469, Pliny NH 12.111).
  function buildBalsam(grp, add, H, cx, cz) {
    const plants = grp.userData.plants = [], CH = [0.66, 0.6, 0.5];
    const L = 150, Wd = 90;
    for (let r = -Wd / 2; r <= Wd / 2; r += 3.2) {
      if (Math.round((r + Wd / 2) / 3.2) % 4 === 0) { // a feeding channel between bands of rows
        for (let u = -L / 2; u < L / 2; u += 10) { const y = H(cx + u + 5, cz + r - 1.6); if (y == null) continue; const g = stoneBox(10.1, 0.5, 0.7); g.userData.box = null; add(g, cx + u + 5, y - 0.05, cz + r - 1.6, CH); }
      }
      for (let u = -L / 2; u <= L / 2; u += 2.3) { const x = cx + u, z = cz + r, y = H(x, z); if (y == null) continue;
        plants.push([3, (Math.abs(Math.round(u * 7 + r * 3)) % 3), x, y, z, 0.75 + rnd(Math.round(u * 10), Math.round(r * 10)) * 0.3, rnd(Math.round(r), Math.round(u)) * 6.28]); }
    }
    for (const [u, v, w, d] of [[0, -Wd / 2 - 3, L + 8, 0.7], [0, Wd / 2 + 3, L + 8, 0.7], [-L / 2 - 4, 0, 0.7, Wd + 6], [L / 2 + 4, -Wd / 4 - 6, 0.7, Wd / 2 - 3], [L / 2 + 4, Wd / 4 + 6, 0.7, Wd / 2 - 3]]) {
      const y = H(cx + u, cz + v); if (y == null) continue; add(stoneBox(w, 1.5, d), cx + u, y + 0.55, cz + v, C.field); }
    const hy = H(cx + L / 2 + 9, cz); if (hy != null) { add(stoneBox(4, 2.8, 4), cx + L / 2 + 9, hy + 1.3, cz, C.field, 0, C.earth); add(stoneBox(0.08, 1.8, 0.9), cx + L / 2 + 6.96, hy + 0.9, cz, [0.14, 0.11, 0.08]); }
    return grp;
  }

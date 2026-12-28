  // Hasmonean-Herodian desert forts (Cypros, Hyrcania, Alexandrium, Dok): a wall with square towers that follows the
  // brow of the summit, a small palace block round a court with its bath, a cistern, and a path up to the gate.
  function buildHillFort(grp, add, H, cx, cz, id) {
    let top = -1e9, tx = cx, tz = cz;
    for (let i = 0; i < 60; i++) { const a = i * 2.4, r = 6 * Math.sqrt(i); const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, y = H(x, z); if (y != null && y > top) { top = y; tx = x; tz = z; } }
    if (top < -1e8) return null;
    const PL = [0.82, 0.76, 0.64], DARK = [0.14, 0.11, 0.08], N = 40, R = [];
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; let r = 10; for (; r < 70; r += 2) { const y = H(tx + Math.cos(a) * r, tz + Math.sin(a) * r); if (y == null || y < top - 7) break; } R.push(Math.max(14, r - 2)); }
    const Rs = R.map((r, i) => (R[(i + N - 1) % N] + 2 * r + R[(i + 1) % N]) / 4), pt = (i) => { const a = i / N * Math.PI * 2; return [tx + Math.cos(a) * Rs[i % N], tz + Math.sin(a) * Rs[i % N]]; };
    const gate = Math.floor(rnd(id.length, 5) * N); let since = 0;
    for (let i = 0; i < N; i++) { if (i === gate) continue;
      const [x0, z0] = pt(i), [x1, z1] = pt(i + 1), L = Math.hypot(x1 - x0, z1 - z0), rot = Math.atan2(-(z1 - z0), x1 - x0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, g = H(mx, mz) ?? top;
      add(stoneBox(L + 0.8, 4.5, 1.6), mx, g + 2.1, mz, PL, rot);
      since += L; if (since > 22) { since = 0; add(stoneBox(6, 7, 6), x0, (H(x0, z0) ?? g) + 3.3, z0, PL, rot); } }
    { const [gx, gz] = pt(gate); for (const s of [-1, 1]) { const a = gate / N * Math.PI * 2 + Math.PI / 2; add(stoneBox(5, 6, 5), gx + Math.cos(a) * 4 * s, (H(gx, gz) ?? top) + 2.8, gz + Math.sin(a) * 4 * s, PL); }
    }
    // the palace on the summit (enterable): rooms with doorways round a colonnaded court, a bath of three rooms with a
    // domed hot room on hypocaust piers, a cistern mouth. Sizes follow each excavated plan (Machaerus: Vörös; Cypros,
    // Alexandrium, Hyrcania: Netzer, Tsafrir & Hirschfeld; Dok: a small tower fort).
    const S = { machaerus: [30, 22, 4], cypros: [22, 16, 2], alexandrium: [24, 18, 2], hyrcania: [24, 20, 4], doq: [12, 10, 2] }[id] || [20, 16, 2];
    const [A, B, towers] = S, h = 5;
    let py = -1e9; for (let u = -1; u <= 1; u += 0.25) for (let v = -1; v <= 1; v += 0.25) { const y = H(tx + u * (A + 10), tz + v * (B + 4)); if (y != null) py = Math.max(py, y); } // levelled on its highest rock
    if (py < -1e8) py = top;
    { const fl = stoneBox(2 * A + 2, 0.3, 2 * B + 2); fl.userData.box = null; add(fl, tx, py + 0.02, tz, [0.8, 0.74, 0.62]); }
    curFloors.push({ t: 'q', x: tx, z: tz, hw: A + 1, hd: B + 1, c: 1, s: 0, y: py + 0.17 });
    const roomAt = (x, z, w, d, door) => { const sides = { s: [-w / 2, 0, 0.7, d, 1], n: [w / 2, 0, 0.7, d, 1], w: [0, -d / 2, w, 0.7, 0], e: [0, d / 2, w, 0.7, 0] };
      for (const k in sides) { const [u, v, ww, dd, ax] = sides[k];
        if (k === door) { const L = ax ? dd : ww, half = (L - 1.4) / 2; for (const sg of [-1, 1]) add(stoneBox(ax ? 0.7 : half, h, ax ? half : 0.7), x + u + (ax ? 0 : sg * (0.7 + half / 2)), py + h / 2, z + v + (ax ? sg * (0.7 + half / 2) : 0), PL); }
        else add(stoneBox(ww, h, dd), x + u, py + h / 2, z + v, PL); }
      const r = stoneBox(w + 0.2, 0.3, d + 0.2); r.userData.box = null; add(r, x, py + h + 0.15, z, C.earth); };
    const rw = 2 * A / 4; // a row of rooms along each long side, opening on the court
    for (let k = 0; k < 4; k++) for (const sd of [-1, 1]) roomAt(tx - A + rw * (k + 0.5), tz + sd * (B - 3), rw, 6, sd < 0 ? 'e' : 'w');
    roomAt(tx + A - 3.5, tz, 7, 2 * B - 12, 's'); // the reception hall (triclinium) across the court's north end
    const cA = A - 8, cB = B - 7;
    for (let k = 0; k <= 4; k++) for (const sd of [-1, 1]) add(new THREE.CylinderGeometry(0.3, 0.34, 4.2, 12), tx - cA + k * cA / 2, py + 2.1, tz + sd * cB, C.lime);
    { const bx = tx - A - 4.5, bz = tz; roomAt(bx, bz - 4, 6, 6, 'n'); roomAt(bx, bz + 4, 6, 6, 'n'); // the bath: changing and warm rooms, then the domed hot room
      add(new THREE.CylinderGeometry(3.2, 3.2, h, 20, 1, true, 0.4 - 1.5 * Math.PI, 2 * Math.PI - 0.8), bx - 6, py + h / 2, bz, PL); curCols.push({ t: 'a', x: bx - 6, z: bz, r0: 2.9, r1: 3.5, a0: 0.4, a1: Math.PI * 2 - 0.4 });
      add(new THREE.SphereGeometry(3.3, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), bx - 6, py + h, bz, PL);
      for (let k = 0; k < 9; k++) add(new THREE.CylinderGeometry(0.18, 0.18, 0.7, 8), bx - 7.6 + (k % 3) * 1.6, py + 0.35, bz - 1.6 + Math.floor(k / 3) * 1.6, [0.66, 0.4, 0.3]);
      const fl = stoneBox(5.2, 0.2, 5.2); fl.userData.box = null; add(fl, bx - 6, py + 0.8, bz, [0.82, 0.78, 0.7]); curFloors.push({ t: 'q', x: bx - 6, z: bz, hw: 2.6, hd: 2.6, c: 1, s: 0, y: py + 0.9 }); }
    for (let k = 0; k < towers; k++) { const sx = k & 1 ? 1 : -1, sz = k & 2 ? 1 : -1; add(stoneBox(7, h + 4, 7), tx + sx * (A + 2), py + (h + 4) / 2, tz + sz * (B + 2), PL, 0, C.earth); }
    if (id === 'machaerus') { add(new THREE.CylinderGeometry(7, 7.4, h + 6, 24), tx, py + (h + 6) / 2, tz + B + 12, PL); curCols.push({ t: 'c', x: tx, z: tz + B + 12, r: 7 }); } // the round east tower
    add(new THREE.CylinderGeometry(0.8, 0.8, 0.4, 14), tx - 3, py + 0.2, tz + 2, C.ashlar); add(new THREE.CylinderGeometry(0.5, 0.5, 0.42, 12), tx - 3, py + 0.21, tz + 2, DARK);
    return grp;
  }

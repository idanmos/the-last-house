  // Herodium after Ehud Netzer's excavations (1972-2010), as it stood in 66 CE.
  // Upper Herodium: a round fortress-palace, two concentric walls (outer diameter ~63 m) with a 3.5 m
  // corridor between them, the great round east tower (18 m across) and three semicircular towers.
  // The whole was set in an artificial cone of fill reaching the court level, climbed by a straight
  // stair on the north-east. Inside: the east half a peristyle garden with an exedra at each end; the
  // west half a cross-shaped court with the triclinium to the south and the bathhouse to the north
  // (domed round apodyterium, caldarium, frigidarium), rooms to the west, cistern mouths in the court.
  // On the north-east slope Herod's tomb (found 2007): a square podium, a round tholos and a conical roof.
  // At the foot to the north, Lower Herodium: the great pool (70 x 46 m) with a round pavilion on its
  // island, porticoes round it, and the Large Palace on its terrace.
  function buildHerodium(grp, add, _r, _t, H) {
    const [cx, cz] = toGameLL(31.66583, 35.24139); // summit of the mound
    let top = -1e9;
    for (let i = 0; i < 36; i++) { const a = i * 0.524, rr = 4 + (i % 3) * 5; const y = H(cx + Math.cos(a) * rr, cz + Math.sin(a) * rr); if (y != null && y > top) top = y; }
    if (top < -1e8) return null;
    const lowR = (x, z, r) => { let lo = 1e9; for (let a = 0; a < 12; a++) { const y = H(x + Math.cos(a * 0.524) * r, z + Math.sin(a * 0.524) * r); if (y != null) lo = Math.min(lo, y); } return lo < 1e8 ? lo : null; };
    const hiR = (x, z, r) => { let hi = -1e9; for (let a = 0; a < 12; a++) for (const f of [0.5, 1]) { const y = H(x + Math.cos(a * 0.524) * r * f, z + Math.sin(a * 0.524) * r * f); if (y != null) hi = Math.max(hi, y); } return hi > -1e8 ? hi : null; };
    const fl = top + 0.6, lo = (lowR(cx, cz, 40) ?? top - 12) - 4, K = 0.58; // court floor; foundations; slope of the fill
    const PAVE = [0.95, 0.86, 0.7], PLASTER = [0.86, 0.79, 0.66], FILL = [0.7, 0.63, 0.5];
    const box = (w, h, d, x, y, z, c, rot = 0, roof = null, solid = true) => { const g = stoneBox(w, h, d); if (!solid) g.userData.box = null; return add(g, x, y, z, c, rot, roof); };
    const ringAt = (x0, z0, r0, r1, a0, a1, y0, h, c, solid = true) => {
      const sh = new THREE.Shape(), n = Math.max(6, Math.ceil((a1 - a0) * r1 / 2.2));
      for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; const px = Math.cos(a) * r1, pz = Math.sin(a) * r1; i ? sh.lineTo(px, -pz) : sh.moveTo(px, -pz); }
      for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; sh.lineTo(Math.cos(a) * r0, -Math.sin(a) * r0); }
      const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 1 }); g.rotateX(-Math.PI / 2);
      add(g, x0, y0, z0, c); if (solid) curCols.push({ t: 'a', x: x0, z: z0, r0, r1, a0, a1 });
    };
    const towerAt = (x, z, r, y0, h, c) => { add(new THREE.CylinderGeometry(r, r * 1.03, h, Math.max(18, Math.round(r * 5))), x, y0 + h / 2, z, c); curCols.push({ t: 'c', x, z, r }); };
    const column = (x, z, y, h, r = 0.38) => {
      add(new THREE.CylinderGeometry(r * 0.9, r, h - 0.7, 12), x, y + 0.3 + (h - 0.7) / 2, z, PLASTER);
      box(r * 2.6, 0.3, r * 2.6, x, y + 0.15, z, PAVE, 0, null, false); box(r * 2.8, 0.4, r * 2.8, x, y + h - 0.2, z, PAVE, 0, null, false);
      curCols.push({ t: 'c', x, z, r });
    };
    // A room with walls 0.7 m thick, doorways (side n/s/e/w, offset along the wall) and a flat roof.
    const room = (u, v, w, d, h, roofC, doors = []) => {
      const x = cx + u, z = cz + v, T = 0.7, DW = 1.7, DH = 2.7;
      const sides = { n: [x + w / 2, z, d, true], s: [x - w / 2, z, d, true], e: [x, z + d / 2, w, false], w: [x, z - d / 2, w, false] };
      for (const [k, [sx, sz, len, alongZ]] of Object.entries(sides)) {
        const ds = doors.filter((q) => q[0] === k).map((q) => q[1]).sort((a, b) => a - b); let at = -len / 2;
        const seg = (a, b, y0, hh, solid) => { if (b - a < 0.05) return; const m = (a + b) / 2, L = b - a;
          if (alongZ) box(T, hh, L, sx, y0 + hh / 2, sz + m, PLASTER, 0, null, solid); else box(L, hh, T, sx + m, y0 + hh / 2, sz, PLASTER, 0, null, solid); };
        for (const o of ds) { seg(at, o - DW / 2, fl, h, true); seg(o - DW / 2, o + DW / 2, fl + DH, h - DH, false); at = o + DW / 2; }
        seg(at, len / 2, fl, h, true);
      }
      box(w + 0.6, 0.45, d + 0.6, x, fl + h + 0.22, z, PLASTER, 0, roofC, false);
      box(w - 0.2, 0.12, d - 0.2, x, fl + 0.06, z, PAVE, 0, null, false);
    };

    // ---- the fill cone, hugging the real ground where it dips below ----
    const coneY = (d) => fl - K * (d - 33);
    let r1 = 33; while (r1 < 180 && coneY(r1) > (lowR(cx, cz, r1) ?? -1e9) - 2) r1 += 4;
    { const NA = 72, radii = []; for (let r = 33; r <= r1 + 0.1; r += 3) radii.push(r);
      const P = [], I = [];
      for (const r of radii) for (let a = 0; a < NA; a++) { const an = a / NA * 6.2832, x = cx + Math.cos(an) * r, z = cz + Math.sin(an) * r, g = H(x, z);
        P.push(x - cx, Math.max(coneY(r), g != null ? g - 0.6 : coneY(r)) - fl, z - cz); }
      for (let i = 0; i < radii.length - 1; i++) for (let a = 0; a < NA; a++) { const A = i * NA + a, B = i * NA + (a + 1) % NA, Cc = A + NA, D = B + NA; I.push(A, Cc, B, B, Cc, D); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
      g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(P.length / 3 * 2).fill(0), 2));
      add(g, cx, fl, cz, FILL); }
    curFloors.push({ t: 'd', x: cx, z: cz, r: 33, y: fl }, { t: 'k', x: cx, z: cz, r0: 33, r1, y0: fl, k: K });

    // ---- walls, gate, towers ----
    const ga = Math.PI / 4; // the gate faces the stair on the north-east
    for (const [r0, rr1, h] of [[29.2, 31.5, 15], [23.4, 25.7, 17]]) {
      const gap = 1.6 / rr1;
      ringAt(cx, cz, r0, rr1, ga + gap, ga - gap + Math.PI * 2, lo, fl - lo + h, PLASTER);
      ringAt(cx, cz, r0, rr1, ga - gap, ga + gap, lo, fl - lo, PLASTER, false); // threshold under the gate
      ringAt(cx, cz, r0 - 0.15, rr1 + 0.2, ga - gap - 0.01, ga + gap + 0.01, fl + 3.6, h - 3.6, PLASTER, false); // lintel and wall above it
      ringAt(cx, cz, rr1, rr1 + 0.18, ga + gap, ga - gap + Math.PI * 2, fl + h - 1.6, 0.35, PAVE, false); // cornice
    }
    for (let a = 0; a < Math.PI * 2; a += 0.085) { if (Math.abs(((a - ga + 9.4248) % 6.2832) - 3.1416) < 0.08) continue; // merlons
      box(1.0, 1.1, 0.7, cx + Math.cos(a) * 31.1, fl + 15.55, cz + Math.sin(a) * 31.1, PLASTER, -a, null, false); }
    towerAt(cx, cz + 31.5, 9, lo, fl - lo + 31, PLASTER);                     // great east tower, solid to 16 m, rooms above
    for (const y of [fl + 16, fl + 24]) add(new THREE.CylinderGeometry(9.25, 9.25, 0.5, 40), cx, y, cz + 31.5, PAVE);
    for (let a = 0; a < 6.28; a += 0.4) box(1, 1.1, 0.7, cx + Math.cos(a) * 8.6, fl + 31.5, cz + 31.5 + Math.sin(a) * 8.6, PLASTER, -a, null, false);
    for (const a of [0, -Math.PI / 2, Math.PI]) { const x = cx + Math.cos(a) * 31.5, z = cz + Math.sin(a) * 31.5; towerAt(x, z, 8, lo, fl - lo + 20, PLASTER);
      add(new THREE.CylinderGeometry(8.2, 8.2, 0.45, 32), x, fl + 15, z, PAVE);
      for (let b = 0; b < 6.28; b += 0.45) box(1, 1.1, 0.7, x + Math.cos(b) * 7.6, fl + 20.5, z + Math.sin(b) * 7.6, PLASTER, -b, null, false); }

    // ---- the court floor ----
    add(new THREE.CylinderGeometry(31.4, 31.4, 0.8, 72), cx, fl - 0.4, cz, PAVE);

    // ---- east half: peristyle garden with exedrae ----
    box(29, 0.3, 12, cx, fl + 0.15, cz + 8.6, C.earth, 0, null, false);
    for (let i = -6; i <= 6; i++) column(cx + i * 2.5, cz + 2, fl, 5.2);
    for (let j = 1; j <= 5; j++) for (const u of [-15, 15]) column(cx + u, cz + 2 + j * 2.6, fl, 5.2);
    box(32, 0.4, 3.2, cx, fl + 5.4, cz + 1.6, PLASTER, 0, C.tile, false);
    for (const u of [-15.9, 15.9]) box(3.2, 0.4, 13, cx + u, fl + 5.4, cz + 8.6, PLASTER, 0, C.tile, false);
    ringAt(cx + 18.6, cz + 8.6, 3.4, 4.1, -Math.PI / 2, Math.PI / 2, fl, 6, PLASTER);          // north exedra
    ringAt(cx - 18.6, cz + 8.6, 3.4, 4.1, Math.PI / 2, Math.PI * 1.5, fl, 6, PLASTER);         // south exedra
    for (const [u, v] of [[-9, 6], [-3, 12], [3, 6], [9, 12], [0, 9]]) add(new THREE.CylinderGeometry(0.5, 0.42, 0.7, 12), cx + u, fl + 0.6, cz + v, C.tile); // planting pots

    // ---- west half: cross-shaped court, triclinium, bathhouse, rooms ----
    room(-9, -10, 10, 14, 7.5, C.tile, [['n', -1.5], ['n', 2.5]]);      // triclinium, south of the court
    for (const v of [-13, -7]) column(cx - 4.9, cz + v, fl, 6.5, 0.45); // its porch columns
    room(9, -14, 10, 7, 6.5, C.earth, [['s', 0], ['e', 0]]);              // caldarium and tepidarium
    ringAt(cx + 8.5, cz - 5, 3, 3.7, Math.PI + 0.32, Math.PI * 3 - 0.32, fl, 5.5, PLASTER); // round apodyterium, door to the court
    add(new THREE.SphereGeometry(3.7, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), cx + 8.5, fl + 5.5, cz - 5, PLASTER);
    box(5, 1.4, 4, cx + 13, fl + 0.3, cz - 4.5, PAVE, 0, null, true);                       // frigidarium basin
    room(0, -19, 8, 4, 6, C.earth, [['e', 0]]);                                              // rooms by the west wall
    for (const v of [-9, -14]) { add(new THREE.CylinderGeometry(0.75, 0.8, 0.8, 16), cx, fl + 0.4, cz + v, PAVE); curCols.push({ t: 'c', x: cx, z: cz + v, r: 0.8 }); } // cistern mouths

    // ---- the stair up the cone ----
    const ux = Math.cos(ga), uz = Math.sin(ga), rise = 0.3, run = rise / K;
    box(4.8, 1.2, 3, cx + ux * 32.2, fl - 0.6, cz + uz * 32.2, PAVE, ga, null, false); // landing at the gate
    // The stair runs straight down the slope to the foot of the hill: over the fill where it stands
    // proud, then on the hillside, each tread a 30 cm rise; flat stretches become landings.
    const pathY = (r) => { const x = cx + ux * r, z = cz + uz * r, g = H(x, z); return g == null ? null : Math.max(r < r1 ? coneY(r) : -1e9, g + 0.05); };
    let yPrev = fl, r = 33, rEnd = 33, seg0 = 33, segTop = fl;
    const parapet = (ra, rb, ya, yb) => { if (rb - ra < 0.5) return; const m = (ra + rb) / 2, L = rb - ra, hy = Math.abs(ya - yb);
      for (const sd of [-2.6, 2.6]) box(0.5, hy + 1.2, L + 0.05, cx + ux * m - uz * sd, (ya + yb) / 2 + 0.25, cz + uz * m + ux * sd, PLASTER, ga); };
    for (let k = 0; k < 900 && r < 330; k++) {
      const y = pathY(r); if (y == null) break;
      const t = Math.min(yPrev, Math.ceil(y / rise) * rise), x = cx + ux * r, z = cz + uz * r, g = H(x, z);
      const hh = Math.max(0.5, t - g + 0.4); box(4.6, hh, 0.62, x + ux * 0.3, t - hh / 2, z + uz * 0.3, PAVE, ga, null, false);
      if (r - seg0 > 2.9) { parapet(seg0, r, segTop, t); seg0 = r; segTop = t; }
      yPrev = t; rEnd = r; r += 0.6;
      if (r > 60 && H(cx + ux * (r + 8), cz + uz * (r + 8)) > g - 0.3) break; // the foot of the hill
    }
    parapet(seg0, rEnd, segTop, yPrev);
    // ---- Herod's tomb on the north-east slope ----
    { const ta = ga + 0.34, tr = 95, tx = cx + Math.cos(ta) * tr, tz = cz + Math.sin(ta) * tr, gy = H(tx, tz) ?? coneY(tr), yb = Math.max(coneY(tr), gy) - 1;
      box(10, 7.5, 10, tx, yb + 3.75, tz, C.lime, -ta);
      box(10.6, 0.5, 10.6, tx, yb + 7.5, tz, PAVE, -ta, null, false);
      for (let i = 0; i < 18; i++) { const a = i / 18 * 6.2832; add(new THREE.CylinderGeometry(0.28, 0.32, 4.6, 10), tx + Math.cos(a) * 3.7, yb + 10.05, tz + Math.sin(a) * 3.7, C.lime); }
      add(new THREE.CylinderGeometry(2.7, 2.7, 4.6, 24), tx, yb + 10.05, tz, C.lime);
      add(new THREE.CylinderGeometry(4.15, 4.15, 0.9, 32), tx, yb + 12.8, tz, PAVE);
      add(new THREE.CylinderGeometry(0.25, 4.1, 5.5, 32), tx, yb + 16, tz, C.lime);
      add(new THREE.SphereGeometry(0.6, 12, 8), tx, yb + 19, tz, C.lime); }

    // ---- Lower Herodium at the foot, to the north ----
    { const px = cx + 420, pz = cz + 30, yP = hiR(px, pz, 40), yp0 = lowR(px, pz, 40); if (yP != null && yp0 != null) {
      box(76, yP - yp0 + 1.5, 52, px, (yP + 0.45 + yp0 - 1.05) / 2, pz, PAVE, 0, null, false);                                // pool deck
      curFloors.push({ t: 'q', x: px, z: pz, hw: 38, hd: 26, c: 1, s: 0, y: yP + 0.45 });
      for (const [u, v, w, d] of [[0, -24, 72, 2], [0, 24, 72, 2], [-36, 0, 2, 50], [36, 0, 2, 50]]) box(w, 4.2, d, px + u, yP - 1.6, pz + v, PLASTER); // pool walls
      box(70, 0.5, 46, px, yP - 3.4, pz, PLASTER, 0, null, false);
      box(69, 0.3, 45, px, yP - 0.85, pz, C.water, 0, null, false);
      towerAt(px, pz, 6.2, yP - 3.5, 4.2, PLASTER);                                            // the island
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; add(new THREE.CylinderGeometry(0.3, 0.34, 4, 10), px + Math.cos(a) * 5.2, yP + 2.7, pz + Math.sin(a) * 5.2, C.lime); }
      add(new THREE.CylinderGeometry(0.3, 6, 3, 28), px, yP + 6.2, pz, C.tile);               // the round pavilion's roof
      for (let k = -9; k <= 9; k++) for (const v of [-31, 31]) column(px + k * 4, pz + v, yP + 0.45, 4.6);
      for (let k = -6; k <= 6; k++) for (const u of [-43, 43]) column(px + u, pz + k * 4, yP + 0.45, 4.6);
      for (const v of [-32.6, 32.6]) box(80, 0.4, 3.6, px, yP + 5.2, pz + v, PLASTER, 0, C.tile, false);
      for (const u of [-44.6, 44.6]) box(3.6, 0.4, 56, px + u, yP + 5.2, pz, PLASTER, 0, C.tile, false);
      // the Large Palace on its terrace, south of the pool
      const qx = px - 120, qz = pz + 10, yQ = hiR(qx, qz, 50), yq0 = lowR(qx, qz, 50); if (yQ != null && yq0 != null) {
        box(60, yQ - yq0 + 2, 134, qx, (yQ + 0.5 + yq0 - 1.5) / 2, qz, PAVE, 0, null, false); curFloors.push({ t: 'q', x: qx, z: qz, hw: 30, hd: 67, c: 1, s: 0, y: yQ + 0.5 });
        for (const [u, v, w, d] of [[0, -64, 55, 1.4], [0, 64, 55, 1.4], [-27, 0, 1.4, 128]]) box(w, 9, d, qx + u, yQ + 5, qz + v, PLASTER, 0, null, true);
        for (let k = -5; k <= 5; k++) { if (k === 0) continue; box(14, 8, 10, qx - 19, yQ + 4.5, qz + k * 11.5, PLASTER, 0, C.earth); }
        box(24, 11, 30, qx + 4, yQ + 6, qz, PLASTER, 0, C.tile);                               // the hall
        for (let k = -7; k <= 7; k++) column(qx + 20, qz + k * 8, yQ + 0.5, 6, 0.45);           // the north portico facing the pool
        box(6, 0.5, 120, qx + 20, yQ + 6.7, qz, PLASTER, 0, C.tile, false);
      } } }
    return grp;
  }

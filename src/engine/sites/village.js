  function buildVillage(site, grp, add, H, cx, cz, n, wallC, greek = false) {
    const ground = H; H = (x, z) => { const y = ground(x, z); return y != null && y < window.__seaAt(x, z) + 0.8 ? null : y; }; // nothing is built in the lake
    const DARK = [0.14, 0.11, 0.08], CLAY = [0.6, 0.45, 0.33], WOOD = [0.36, 0.27, 0.19], ROOF = C.earth; if (greek) wallC = [0.88, 0.85, 0.78]; else if (window.__basalt?.(cx, cz) > 0.5) wallC = [0.36, 0.335, 0.31]; // houses are built of the rock at hand
    const gx = (H(cx + 6, cz) ?? 0) - (H(cx - 6, cz) ?? 0), gz = (H(cx, cz + 6) ?? 0) - (H(cx, cz - 6) ?? 0), up = Math.atan2(gx, gz);
    const comps_ = [], plants = grp.userData.plants = grp.userData.plants || [], dry = (H(cx, cz) ?? 0) < -900; grp.userData.comps = comps_;
    const comps = Math.max(site.hamlet ? 1 : 3, Math.round(n / 3)), Rv = 11 * Math.sqrt(comps) + 14, placed = [], parts = [], low = ((y) => y != null && y < window.__seaAt(cx, cz) + 45)(ground(cx, cz)); // the kit's four ways of building: basalt, sun-dried brick in the plains and the Jordan valley, field stone in the hills, tiled houses of the Greek towns
    const fam = greek ? 'city' : window.__basalt?.(cx, cz) > 0.5 ? 'bas' : dry || low ? 'mud' : 'lime', mono = fam === 'bas' ? [0.22, 0.21, 0.2] : null, piece = (k, x, z, y, r = 0, a = 1, b = a, h = 1) => parts.push({ k: 'm_' + k, x, y, z, r, a, b, h, tilt: 0, c: mono });
    for (let i = 0, tries = 0; placed.length < comps && tries < comps * 16; tries++, i++) { const late = Math.max(0, tries / (comps * 8) - 1); // on steep ground the village spreads out to find level places
      const ang = rnd(i, 11) * Math.PI * 2, rr = Rv * (1 + late) * Math.sqrt(rnd(i, 12));
      const ox = cx + Math.cos(ang) * rr, oz = cz + Math.sin(ang) * rr;
      if (placed.some(([px, pz]) => Math.hypot(px - ox, pz - oz) < 21)) continue;
      const rot = up + (rnd(i, 13) - 0.5) * 0.35, cs = Math.cos(rot), sn = Math.sin(rot);
      const W = (u, v) => [ox + u * cs + v * sn, oz - u * sn + v * cs];
      const ys = [[-9, -6], [9, -6], [-9, 10], [9, 10], [0, 2]].map(([u, v]) => H(...W(u, v)));
      if (ys.some((y) => y == null)) continue;
      const lo = Math.min(...ys), hi = Math.max(...ys); if (hi - lo > (late ? 5.6 : 4.5) || (regions.onRoad && [[0, 0], [-7, -4], [7, -4], [-7, 7], [7, 7]].some(([u, v]) => regions.onRoad(...W(u, v), 5)))) continue;
      placed.push([ox, oz]);
      const g0 = lo - 0.2, yard = ys[4]; comps_.push({ x: ox, z: oz, r: rot, y: yard, i: comps_.length }); // country.js furnishes the yard
      if (!greek && rnd(i, 18) < 0.6) { const [tx, tz] = W(rnd(i, 19) < 0.5 ? -8.5 : 8.8, -5.6), ty = H(tx, tz); if (ty != null) plants.push([dry ? 2 : [7, 0, 7, 0, 5][i % 5], i % 3, tx, ty, tz, 0.75 + 0.35 * rnd(i, 20), i * 1.7]); } // the household's fig, olive or palm
      const box = (u, v, w, h, d, y, c, roof = null) => { const [x, z] = W(u, v); return add(stoneBox(w, h, d), x, y + h / 2, z, c, rot, roof); };
      const cyl = (u, v, r, h, y, c, seg = 10) => { const [x, z] = W(u, v); add(new THREE.CylinderGeometry(r, r * 1.05, h, seg), x, y + h / 2, z, c); };
      // rooms: a broad room across the back, a side wing, sometimes a second wing or an upper room (aliyah). Parts of the town kit (town-kit.js), all facing the yard
      const at = yard + 0.25, bw = 10 + rnd(i, 14) * 2, two = rnd(i, 15) < 0.65, k = rnd(i, 47) < 0.5 ? 0 : 1, v = 0.92 + 0.14 * rnd(i, 42), tint = [v, v * (0.985 + 0.02 * rnd(i, 43)), v * (0.95 + 0.05 * rnd(i, 44))];
      const put = (nm, u, v, turn, a = 1, b = 1, y = at) => { const [x, z] = W(u, v); parts.push({ k: fam + '_' + nm, x, y, z, r: rot + turn * Math.PI / 2, a, b, tilt: 0, c: tint }); };
      const solid = (u, v, w, d) => { const [x, z] = W(u, v); curCols.push({ t: 'b', x, z, hw: w / 2, hd: d / 2, c: cs, s: sn }); };
      put('b' + k, 0, 4.1, 0, bw / 10, 1.05); solid(0, 6.4, bw, 4.6); comps_[comps_.length - 1].door = (k ? 1.8 : -1) * bw / 10;
      const wing = 'w' + (rnd(i, 48) < 0.5 ? 0 : 1); put(wing, -5.1, 0.6, 3, 7.2 / 5.4, 1.29); solid(-7.3, 0.6, 4.4, 7.2);
      if (two) { put('w' + (rnd(i, 49) < 0.5 ? 0 : 1), 5.1, 0.6, 1, 7.2 / 5.4, 1.29); solid(7.3, 0.6, 4.4, 7.2); }
      if (rnd(i, 16) < 0.3) put('u0', -2, 4.9, 0, 1, 1, at + window.__townKit.info(fam + '_b' + k).top);
      if (at - lo > 3) for (const [u, v, w, d] of [[0, 6.4, bw - 0.3, 4.3], [-7.3, 0.6, 4.1, 6.9]]) box(u, v, w, at - lo - 2.8, d, lo - 0.4, wallC); // on a steep slope the houses stand on a footing
      // outside stair up the side wing to the roof: it starts beside the door of the wing and ends in the corner of the broad room
      if (!greek) { const w = window.__townKit.info(fam + '_' + wing), v0 = 0.6 + w.door * 7.2 / 5.4 + 0.92, n = 12, run = (4.05 - v0) / n, foot = at - g0; for (let s = 0; s < n; s++) { const m = box(-4.62, v0 + run * (s + 0.5), 0.92, foot + (w.top + 0.2) * (s + 1) / n, run + 0.01, g0, fam === 'lime' ? C.ashlar : wallC), t = m.geometry.attributes.uv; for (let q = 0; q < t.count; q++) t.setX(q, t.getX(q) - s * run / 8); } } // one wall of stones, not twelve
      // yard wall with a gate on the downhill side
      put('y0', -5.6, -3.65, 0, 3.6 / 5.4, 1.2); solid(-5.6, -3.4, 3.6, 0.55); put('y0', 4.9, -3.65, 0, 5 / 5.4, 1.2); solid(4.9, -3.4, 5, 0.55);
      if (!two) { put('y0', 7.05, 0.6, 1, 7 / 5.4, 1.2); solid(7.3, 0.6, 0.55, 7); const w = 7.7 - bw / 2; put('y0', bw / 2 + w / 2, 4.1, 0, w / 5.4, 1.2); solid(bw / 2 + w / 2, 4.4, w, 0.55); }
      // tabun oven, cistern mouth, storage jars
      if (greek) cyl(2.6 + rnd(i, 17), 0.5, 0.5, 0.65, yard, CLAY, 10);
      cyl(-1.5, 1.2, 0.55, 0.28, yard, C.ashlar, 12); cyl(-1.5, 1.2, 0.32, 0.3, yard + 0.01, DARK, 10);
      if (greek) for (let j = 0; j < 3; j++) cyl(4.4 + j * 0.55, 3.4, 0.22, 0.75, yard, CLAY, 8);
      // a yard floor of beaten earth so the courtyard reads as level
      { const flat = (u, v, w, h, d, y, c) => { const g = stoneBox(w, h, d), [x, z] = W(u, v); g.userData.box = null; return add(g, x, y + h / 2, z, c, rot); }; // no collider: it is walked on
        flat(0, 0.8, 9.6, 0.25 + (yard - g0), 7.8, g0, [0.5, 0.4, 0.29]).userData.soil = true;
        const top = yard + 0.25, [fx0, fz0] = W(0, 0.8), cu = Math.cos(rot), su = Math.sin(rot); curFloors.push({ t: 'q', x: fx0, z: fz0, hw: 4.8, hd: 3.9, c: cu, s: su, y: top });
        let k = 4, gx, gz, gy; for (let q = 0; q < 4; q++) { [gx, gz] = W(-0.7, -3.1 - k * 0.32); gy = H(gx, gz); if (gy != null) k = Math.max(1, Math.min(18, Math.ceil((top - gy) / 0.2))); }
        if (gy != null && top - gy > 0.2) { const run = 0.32, v0 = -3.1 - k * run, [ex, ez] = W(-0.7, -3.05); [gx, gz] = W(-0.7, v0); gy = Math.min(H(gx, gz) ?? gy, top - 0.1); // steps up to the gate
          curFloors.push({ t: 'r', x0: gx, z0: gz, y0: gy, x1: ex, z1: ez, y1: top, w: 2.6 });
          for (let j = 0; j < k; j++) { const y1 = gy + (top - gy) * (j + 1) / k; flat(-0.7 + 0.08 * (rnd(j, i) - 0.5), v0 + run * (j + 0.5), 2.5 + 0.2 * rnd(i, j), y1 - g0 + 0.6, run + 0.04, g0 - 0.6, wallC); } } }
    }
    if (greek) { // market square with a stoa along one side
      let ay = null, alo = 1e9; for (let u = -17; u <= 17; u += 8.5) for (let v = -13; v <= 13; v += 6.5) { const g = H(cx + u, cz + v); if (g != null) { ay = Math.max(ay ?? -1e9, g); alo = Math.min(alo, g); } }
      if (ay != null) { const th = ay - alo + 0.6; add(stoneBox(34, th, 26), cx, ay + 0.2 - th / 2, cz, [0.86, 0.82, 0.72]).userData.box = null; // levelled square on a stepped base
        curFloors.push({ t: 'q', x: cx, z: cz, hw: 17, hd: 13, c: 1, s: 0, y: ay + 0.2 });
        for (let k = -7; k <= 7; k++) add(new THREE.CylinderGeometry(0.32, 0.36, 5, 10), cx + 9, ay + 2.6, cz + k * 1.8, C.lime);
        add(stoneBox(6, 6, 28), cx + 13, ay + 3, cz, C.lime, 0, null); const rf = new THREE.CylinderGeometry(1, 1, 28.5, 3); rf.rotateZ(Math.PI / 2); rf.rotateX(-Math.PI / 2); rf.rotateY(Math.PI / 2); rf.scale(5.6, 1.9, 1); add(rf, cx + 11.5, ay + 6.95, cz, C.tile); }
    }
    const done = () => { window.__townKit.place(site.id, parts); return grp; };
    if (greek) return done();
    // threshing floor and olive press at the edge of the village
    const ea = up + Math.PI, tx = cx + Math.sin(ea) * (Rv + 22), tz = cz + Math.cos(ea) * (Rv + 22), ty = H(tx, tz);
    if (ty != null) { // a round floor of packed earth edged with a low curb, sunk into the slope
      let tlo = ty, thi = ty; for (let a = 0; a < 8; a++) { const y = H(tx + Math.cos(a * 0.785) * 7, tz + Math.sin(a * 0.785) * 7); if (y != null) { tlo = Math.min(tlo, y); thi = Math.max(thi, y); } }
      if (thi - tlo < 2.5) { add(new THREE.CylinderGeometry(7, 7, thi - tlo + 0.6, 28), tx, (thi + tlo) / 2 - 0.1, tz, [0.74, 0.66, 0.5]);
        add(new THREE.CylinderGeometry(7.35, 7.35, thi - tlo + 0.75, 28, 1, true), tx, (thi + tlo) / 2 - 0.05, tz, wallC); } }
    const ox2 = cx + Math.sin(up + 1.6) * (Rv + 10), oz2 = cz + Math.cos(up + 1.6) * (Rv + 10), oy = H(ox2, oz2);
    if (oy != null) { // crushing basin (yam) with an upright crushing stone (memel)
      add(new THREE.CylinderGeometry(1.25, 1.35, 0.7, 20), ox2, oy + 0.3, oz2, C.ashlar);
      const ml = new THREE.CylinderGeometry(0.62, 0.62, 0.35, 18); ml.rotateZ(Math.PI / 2); add(ml, ox2, oy + 1.25, oz2, C.ashlar);
      add(new THREE.CylinderGeometry(0.09, 0.09, 2.6, 6), ox2, oy + 1.25, oz2, WOOD).rotation.z = Math.PI / 2;
    }
    // The village kit. Positions are polar round the village, so every village differs with its slope.
    const P = (ang, r) => { const x = cx + Math.sin(ang) * r, z = cz + Math.cos(ang) * r; return [x, z, H(x, z)]; };
    const ROCK = [0.7, 0.66, 0.58], FIELD = [0.42, 0.38, 0.31], who = site.people, kit = { comps: comps_ }; grp.userData.kit = kit;
    const flat = (x, z, r, top = false) => { let lo = 1e9, hi = -1e9; for (let a = 0; a < 6; a++) { const y = H(x + Math.cos(a) * r, z + Math.sin(a) * r); if (y == null) return null; lo = Math.min(lo, y); hi = Math.max(hi, y); } return hi - lo < 2.2 ? (top ? hi : lo) : null; };
    // Terraces: dry-stone retaining walls, each piece turned along the local contour of the real slope.
    const grad = (x, z) => { const a = H(x + 2, z), b = H(x - 2, z), c = H(x, z + 2), d = H(x, z - 2); return a == null || b == null || c == null || d == null ? null : [(a - b) / 4, (c - d) / 4]; };
    for (const r of [Rv + 30, Rv + 40, Rv + 50, Rv + 61, Rv + 73]) for (let k = -14; k <= 14; k++) {
      const a = ea + k * 0.075 + (r % 7) * 0.01, [x, z, y] = P(a, r); if (y == null) continue;
      const gr = grad(x, z); if (!gr) continue; const sl = Math.hypot(gr[0], gr[1]); if (sl < 0.07 || sl > 0.5) continue;
      const th = Math.atan2(-gr[0], -gr[1]); // local x runs along the contour
      const g = stoneBox(r * 0.075 + 0.6, 1.3, 0.7); g.userData.box = null; add(g, x, y - 0.3 + sl * 0.35, z, FIELD, th);
    }
    // The village olive grove, in loose rows on the slope above the houses (palms down in the Jordan valley).
    for (let a = -3; a <= 3; a++) for (let b = 0; b < (portable ? 3 : 5); b++) { const [x0, z0] = P(up, Rv + 18 + b * 8.5), x = x0 + Math.cos(up) * a * 8.5 + rnd(a * 7 + b, 31) * 2.4, z = z0 - Math.sin(up) * a * 8.5 + rnd(a * 5 + b, 32) * 2.4, y = H(x, z);
      if (y != null && rnd(a * 11 + b, 33) < 0.85) plants.push([dry ? 2 : 0, (a + b + 9) % 3, x, y, z, 0.7 + 0.4 * rnd(a + b * 9, 34), a * 2.1 + b, 1]); }
    // Field towers (shomerot) of dry stone among the plots.
    for (const [da, r] of [[0.7, Rv + 85], [-0.9, Rv + 70], [2.2, Rv + 95]]) { const [x, z] = P(ea + da, r), y = flat(x, z, 2.2); if (y == null || y < window.__seaAt(x, z) + 2) continue;
      piece('k2', x, z, y, da, 0.52, 0.52, 0.38); curCols.push({ t: 'c', x, z, r: 2.1 }); }
    // Wine press: a square treading floor draining by a channel into a collecting vat.
    { const [x, z] = P(ea - 1.25, Rv + 38), y = flat(x, z, 3.5, true); if (y != null) { kit.press = [x, z];
      add(stoneBox(4.6, 2.4, 4.6), x, y - 0.93, z, ROCK); add(stoneBox(4.0, 0.06, 4.0), x, y + 0.29, z, [0.4, 0.3, 0.26]);
      add(stoneBox(0.3, 0.3, 1.6), x + 3.0, y + 0.05, z, ROCK); add(new THREE.CylinderGeometry(1.0, 1.0, 0.4, 18), x + 4.3, y + 0.05, z, ROCK); add(new THREE.CylinderGeometry(0.85, 0.85, 0.06, 18), x + 4.3, y + 0.26, z, DARK); } }
    // Rock-cut family tomb with loculi (kokhim): a dressed facade cut into a scarp, low doorway, rolling stone.
    { let best = null; for (let k = 0; k < 60; k++) { const a = ea + 0.6 + k * 0.105, [x, z, y] = P(a, Rv + 35 + (k % 6) * 14); if (y == null) continue; const gr = grad(x, z); if (gr && (!best || Math.hypot(...gr) > best[3])) best = [x, z, y, Math.hypot(...gr), gr]; }
      if (best && best[3] > 0.2) { const [x, z, y, sl, gr] = best, rt = Math.atan2(-gr[0], -gr[1]); kit.tomb = [x, z]; // facade faces downhill
        const dn = [-gr[0] / sl, -gr[1] / sl], yUp = H(x - dn[0] * 3, z - dn[1] * 3) ?? y, yDn = H(x + dn[0] * 2, z + dn[1] * 2) ?? y;
        const hgt = Math.max(2.6, yUp - yDn + 2.2), rockC = [0.62, 0.57, 0.48];
        add(stoneBox(7, hgt, 4), x - dn[0] * 1.6, yDn - 0.6 + hgt / 2, z - dn[1] * 1.6, rockC, rt); // the scarp block
        add(stoneBox(3.2, 2.3, 0.3), x + dn[0] * 0.45, yDn + 0.55, z + dn[1] * 0.45, [0.78, 0.73, 0.63], rt); // dressed facade
        add(stoneBox(0.62, 0.72, 0.1), x + dn[0] * 0.62, yDn + 0.36, z + dn[1] * 0.62, DARK, rt);
        const disc = new THREE.CylinderGeometry(0.6, 0.6, 0.26, 20); disc.rotateX(Math.PI / 2); add(disc, x + dn[0] * 0.8 + dn[1] * 0.95, yDn + 0.6, z + dn[1] * 0.8 - dn[0] * 0.95, rockC, rt);
        add(stoneBox(4.5, 0.25, 2.4), x + dn[0] * 1.6, yDn - 0.05, z + dn[1] * 1.6, ROCK, rt); } } // forecourt
    // Kiln and tannery vats downwind, east of the houses.
    { const [x, z] = P(Math.PI / 2 + 0.25, Rv + 40), y = flat(x, z, 2.5); if (y != null) { kit.kiln = [x, z];
      const dome = new THREE.SphereGeometry(1.6, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2); add(dome, x, y, z, CLAY); add(stoneBox(0.6, 0.7, 0.1), x, y + 0.35, z - 1.58, DARK);
      for (let k = 0; k < 4; k++) { add(new THREE.CylinderGeometry(0.55, 0.6, 0.8, 12), x + 4 + (k % 2) * 1.4, y + 0.3, z - 1 + (k >> 1) * 1.4, CLAY); add(new THREE.CylinderGeometry(0.47, 0.47, 0.05, 12), x + 4 + (k % 2) * 1.4, y + 0.72, z - 1 + (k >> 1) * 1.4, [0.32, 0.26, 0.18]); } } }
    if (who === 'judean' || who === 'herodian') { // stepped ritual bath (mikveh) cut into the rock, a low wall round its mouth
      let x, z, y = null; for (let k = 0; k < 8 && y == null; k++) { [x, z] = P(up + 0.8 + (k % 2 ? -1 : 1) * k * 0.12, Rv + 8 + k * 2); y = flat(x, z, 5); }
      if (y != null) { kit.mikveh = [x, z]; const r = up, c = Math.cos(r), s = Math.sin(r), at = (u, v) => [x + u * c + v * s, z - u * s + v * c]; piece('m0', x, z, y + 0.1, r);
        for (const [a0, a1, b0, b1] of [[0.3, 5, -5, 5.4], [-5, 0.4, 5, 5.45], [-5, -4.55, -5, 5], [-4.55, -2.95, -5, -4.55], [-1.25, 0.4, -5, -4.55], [-4.3, -0.2, -2.4, 4]]) { const [qx, qz] = at((a0 + a1) / 2, (b0 + b1) / 2); curCols.push({ t: 'b', x: qx, z: qz, hw: (a1 - a0) / 2, hd: (b1 - b0) / 2, c, s }); }
        const w = stoneBox(3.3, 0.02, 5.1), [wx, wz] = at(-2.25, 1.05); w.userData.box = null; add(w, wx, y + 0.53, wz, C.water, r); } }
    if (who === 'idumean') { // a dovecote tower with rows of nesting holes, as in the Shephelah
      let x, z, y = null; for (let k = 0; k < 10 && y == null; k++) { [x, z] = P(up - 0.6 - k * 0.4, Rv + 10 + (k % 3) * 8); y = flat(x, z, 2.5); } if (y != null) { kit.dove = [x, z]; add(new THREE.CylinderGeometry(2.2, 2.4, 6, 18), x, y + 2.9, z, wallC);
        for (let r = 0; r < 4; r++) for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + r * 0.3; add(stoneBox(0.16, 0.18, 0.08), x + Math.sin(a) * 2.21, y + 3.4 + r * 0.6, z + Math.cos(a) * 2.21, DARK, a); } } }
    if (n >= 40 && (who === 'judean' || who === 'samaritan')) { // assembly hall (synagogue): benches round the walls, columns inside.
      // Small villages follow Kiryat Sefer (9.6 x 9.6 m, four columns); big ones Gamla's plan (about 15 x 14 m, two rows of five).
      const big = n >= 100, A = big ? 7.5 : 4.8, B = big ? 7 : 4.8, wh = big ? 4.2 : 3.6;
      let x, z, y = null; for (let k = 0; k < 10 && y == null; k++) { [x, z] = P(up + 2.4 + k * 0.45, Rv + 12 + (k % 3) * 6); y = flat(x, z, A, true); }
      if (y != null) { kit.syn = [x, z]; const rt = up + 2.4, cs = Math.cos(rt), sn = Math.sin(rt), Wd = (u, v) => [x + u * cs + v * sn, z - u * sn + v * cs];
        const [fx, fz] = Wd(A, 0); add(stoneBox(2 * A + 1.5, 3.4, 2 * B + 1.5), x, y - 1.65, z, mono ? wallC : ROCK, rt).geometry.userData.box = null; // levelled podium; the hall itself is the kit's, its front to the village
        piece('q0', fx, fz, y + 0.05, rt - Math.PI / 2, 2 * B / 14.8, 2 * A / 13.4, wh / 4.6); curCols.push({ t: 'b', x, z, hw: A, hd: B, c: cs, s: sn }); kit.doors = [{ x: fx + 0.1 * cs, y: y + 0.05, z: fz - 0.1 * sn, nx: cs, nz: -sn }]; } }
    grp.userData.work = { thresh: ty != null ? [tx, tz] : null, press: oy != null ? [ox2, oz2] : null };
    return done();
  }

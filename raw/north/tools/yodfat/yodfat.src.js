// Yodfat (Iotapata) in 66-67 CE, on its real hill. After the digs of Adan-Bayewitz and Aviam, 1992-2000, and Josephus, War 3.141-408.
// Found: the wall of about a kilometre, part solid and part casemate, built in a hurry over a potter's kiln; the double line in the
// north; the terraced quarter in the east with a painted house; two ritual baths; cisterns only, no spring; a hiding place in the
// west; the Roman bank on the northern slope. Guessed: the wall's height, its towers and gates, and most of the houses and lanes.
// window.__siteState.yodfat: nothing (the town before the siege), 'siege' (bank, raised wall, hides), 'breach' (and the gap in the north wall)
(() => {
  const PLAN = /*PLAN*/0, N0 = 6 + (32.83227 - 31.7781) * 111000, E0 = 25 + (35.27762 - 35.2354) * 94370, GAP = 2;
  const state = () => (window.__siteState || {}).yodfat, war = () => state() === 'siege' || state() === 'breach';
  // ---------- ground: a level place for every house, the baths cut down, the Roman bank ----------
  const pads = window.__sitePads(), pad = pads.add;
  for (const [q, n, e, r, w, d, y] of PLAN.houses) q ? pad(n, e, r, -8.4, 6, -4.4, 7.2, y) : pad(n, e, r, -w / 2 + 1, w / 2 - 1, -d / 2 - 1, d / 2 - 1.6, y);
  const FX = PLAN.fix, BANK = { e: 4, n0: 103.4, n1: 190, w: 8 };
  pad(FX.fresco[0], FX.fresco[1], 1.45, -4, 4, -4.4, 3.4, FX.fresco[2] - 0.6); for (const k of ['bath1', 'bath2']) pad(FX[k][0], FX[k][1], 0, -4.5, 4.5, -4, 4, FX[k][2]);
  (window.__landPatches ||= []).push({ id: 'yodfat', x: N0 - 90, z: E0, hw: 310, hd: 130, rot: 0, fade: 12, h(gx, gz, base) {
    const n = gx - N0, e = gz - E0;
    if (war()) { const s = Math.abs(e - BANK.e); if (n > BANK.n0 && n < BANK.n1 && s < 24) { const t = (n - BANK.n0) / (BANK.n1 - BANK.n0), top = 397.6 + (388.6 - 397.6) * t - Math.max(0, s - BANK.w) * 0.9; if (top > base) return top; } }
    return pads.at(n, e); },
    bare(gx, gz) { // metres to the nearest lane or doorstep: there the ground is trodden bare
      const n = gx - N0, e = gz - E0; let m = war() && n > BANK.n0 - 4 && n < BANK.n1 + 14 ? Math.abs(e - BANK.e) - 13 : 40; for (const L of PLAN.lanes) for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], [c, d] = L[i], t = Math.max(0, Math.min(1, ((n - a) * (c - a) + (e - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); m = Math.min(m, Math.hypot(n - a - t * (c - a), e - b - t * (d - b)) - 2.4); }
      return Math.min(m, pads.near(n, e)); } });

  (window.__siteBuild ||= {}).yodfat = (q0) => { const { THREE, grp, H, cx, cz, C, stoneBox, rnd, floors, cols } = q0;
    if (H(cx, cz) == null) return null;
    const { add, kit, plants, at, sb, quad, solid, frame, run, house, yardHouse, bath, well, painted, DARK, WOOD, CLAY, PLAST } = window.__siteKit(q0);
    const yo = window.__regions.yOff, W = C.field, MUD = [0.72, 0.62, 0.48], ROCK = [0.74, 0.7, 0.62], siege = war(), breach = state() === 'breach', gy = (n, e) => H(cx + n, cz + e) ?? 0;
    // ---------- the wall ----------
    const V = PLAN.wall, pts = []; V.forEach((a, i) => { const b = V[(i + 1) % V.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / 5.5)); for (let j = 0; j < k; j++) pts.push({ n: a[0] + (b[0] - a[0]) * j / k, e: a[1] + (b[1] - a[1]) * j / k, corner: j ? -1 : i }); });
    const m = pts.length; pts.forEach((q) => { q.p = at(q.n, q.e); q.g = H(...q.p) ?? 0; });
    const HW = 5.2, near = (q, n, e) => Math.hypot(q.n - n, q.e - e), gates = [[-142, 53], [-14, -87]].map(([n, e]) => pts.reduce((k, q, i) => near(q, n, e) < near(pts[k], n, e) ? i : k, 0));
    const north = (q) => q.n > 72, top = (i) => { const q = pts[(i + m) % m], a = pts[(i + m - 1) % m], b = pts[(i + 1) % m]; return Math.max(q.g + HW * 0.85, (a.g + q.g * 2 + b.g) / 4 + HW) + (siege && north(q) ? 3 : 0); };
    const stairs = new Set([[88, -46], [80, 38], [20, 88], [-170, 48], [-120, -73], [-262, -60]].map(([n, e]) => pts.reduce((k, q, i) => near(q, n, e) < near(pts[k], n, e) ? i : k, 0)));
    pts.forEach((q, i) => { const w = pts[(i + 1) % m], a = q.p, b = w.p, ta = top(i), tb = top(i + 1), bot = Math.min(q.g, w.g) - 1.6, mn = (q.n + w.n) / 2, me = (q.e + w.e) / 2, tone = 0.93 + 0.12 * rnd(i, 3), c = W.map((k) => k * tone), N = north(q) && north(w);
      const hole = breach && N && Math.abs(me - BANK.e) < 9, gate = gates.includes(i), L = Math.hypot(b[0] - a[0], b[1] - a[1]), r = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), P = (u, v) => [(a[0] + b[0]) / 2 + u * Math.cos(r) + v * Math.sin(r), (a[1] + b[1]) / 2 - u * Math.sin(r) + v * Math.cos(r)];
      if (hole) { kit.breach = P(0, 1.5); for (let k = 0; k < 110; k++) { // the fallen wall: field stones in a low heap, the big ones underneath
        const v = -6 + 11 * (rnd(k, i + 5) + rnd(k, i + 6)) / 2, [x, z] = P((rnd(i, k) - 0.5) * L, v), s = 0.16 + 0.5 * rnd(i + k, 7) ** 3, up = 0.7 * Math.max(0, 1 - Math.abs(v + 0.5) / 4) * rnd(k, i + 8);
        const g = new THREE.IcosahedronGeometry(s, 1), p = g.attributes.position, d = (a) => Math.round(a * 40); for (let m = 0; m < p.count; m++) { const f = 0.74 + 0.5 * rnd(d(p.getX(m)) + 7 * d(p.getY(m)), d(p.getZ(m)) + k); p.setXYZ(m, p.getX(m) * f * 1.2, p.getY(m) * f * 0.75, p.getZ(m) * f); } g.computeVertexNormals();
        add(g, x, (H(x, z) ?? q.g) + up + s * 0.15, z, c.map((t, m) => t * [0.52, 0.47, 0.4][m] * (0.8 + 0.4 * rnd(k, 11))), k).userData.paint = true; } return; }
      if (gate) { const [gx, gz] = P(0, 0), f = H(gx, gz) ?? q.g; kit[me > 0 ? 'gateE' : 'gateW'] = P(0, 5); // an opening with a beam over it and its two leaves standing open
        for (const s of [-1, 1]) { const w2 = L / 2 - 1.35, [x, z] = P(s * (1.35 + w2 / 2), 0), g = sb(w2, Math.max(ta, tb) - bot, 2); add(g, x, (Math.max(ta, tb) + bot) / 2, z, c, r); solid(x, z, r, w2 / 2, 1); const [dx, dz] = P(s * 1.28, 2); add(sb(0.12, 2.7, 1.3), dx, f + 1.35, dz, WOOD, r); }
        add(sb(3.2, 0.35, 1.9), gx, f + 3.05, gz, WOOD, r); { const y1 = Math.max(ta, tb); add(sb(2.8, y1 - f - 3.2, 1.8), gx, (y1 + f + 3.2) / 2, gz, c, r); } return; }
      const jog = !N && i % 3 === 0 ? -0.55 : 0; run(a, b, jog, 2 + (jog ? 0.3 : 0), ta, tb, bot, c); // the short offsets the diggers called saw teeth
      run(a, b, -0.78 + jog, 0.42, ta + 0.75 + 0.3 * rnd(i, 9), tb + 0.75 + 0.3 * rnd(i + 1, 9), Math.min(ta, tb) - 0.3, c);
      floors.push({ t: 'r', x0: a[0], z0: a[1], y0: ta, x1: b[0], z1: b[1], y1: tb, w: 2 });
      { const [x, z] = P(0, -0.95 + jog); solid(x, z, r, L / 2 + 0.2, 0.18); }
      if (stairs.has(i)) { // steps against the inner face, up to the walk
        const run_ = Math.max(6, HW * 1.45), y0 = H(...P(-L / 2 - run_ + 1, 1.75)) ?? q.g, y1 = ta, k = Math.ceil((y1 - y0) / 0.27), [x0, z0] = P(-L / 2 - run_ + 1, 1.75), [x1, z1] = P(-L / 2 + 1, 1.75);
        for (let j = 0; j < k; j++) { const t = (j + 0.5) / k, y = y0 + (y1 - y0) * (j + 1) / k, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; add(sb(run_ / k + 0.03, y - y0 + 0.8, 1.5), x, (y + y0 - 0.8) / 2, z, c, r); }
        floors.push({ t: 'r', x0, z0, y0, x1, z1, y1, w: 1.5 }); { const [x, z] = P(-L / 2 + 2, 1.75); add(sb(2.1, y1 - bot, 1.5), x, (y1 + bot) / 2, z, c, r); quad(x, z, r, 1.05, 0.75, y1); }
        { const [x, z] = P(-L / 2 - run_ * 0.32 + 1, 2.6); solid(x, z, r, run_ * 0.32, 0.1); } q.open = true; kit.stair ||= [x0, z0]; (kit.walk ||= []).push([...P(0, 0), (ta + tb) / 2]); }
      const past = pts[(i + m - 1) % m]; if (!q.open && !stairs.has((i + 1) % m)) { const [x, z] = P(0, 0.98); solid(x, z, r, L / 2 + 0.1, 0.12); } else if (!q.open) { const [x, z] = P(-0.9, 0.98); solid(x, z, r, L / 2 - 0.9, 0.12); } else { const [x, z] = P(1.6, 0.98); solid(x, z, r, L / 2 - 1.6, 0.12); }
      if (N) { // the outer line of the north: chambers between two walls, filled with stones for the siege
        const t2 = Math.min(ta, tb) - 1.1 - (siege ? 3 : 0); run(a, b, -4.7, 1, t2, t2, bot - 1, c, 0.9); const [x, z] = P(-L / 2, -3); add(sb(0.7, t2 - bot + 1, 3), x, (t2 + bot - 1) / 2, z, c, r); run(a, b, -2.7, 3, t2 - 1.4, t2 - 1.4, bot - 1, ROCK);
        for (let k = 0; k < 5; k++) { const [x, z] = P((rnd(i, k + 40) - 0.5) * L, -3.6 + 1.8 * rnd(k, i + 41)), s = 0.45 + 0.4 * rnd(i, k + 60); add(sb(s, s * 0.7, s * 0.9), x, t2 - 1.3, z, ROCK, k); } if (!siege || Math.abs(me - BANK.e) > BANK.w) { const [x, z] = P(0, -3.1); solid(x, z, r, L / 2 + 0.4, 2.1); } // the bank lies over the outer line
        if (Math.abs(me - BANK.e) < (kit.ramD ?? 9)) { kit.ramD = Math.abs(me - BANK.e); kit.ramWall = [...P(0, 0), (ta + tb) / 2]; } // where the ram strikes, on the walk
        if (siege) for (let k = 0; k < 2; k++) { const u = (k - 0.5) * L / 2, [x, z] = P(u, -0.95), g = new THREE.PlaneGeometry(L / 2 - 0.1, 2.3, 4, 3), Q = g.attributes.position; for (let j = 0; j < Q.count; j++) Q.setZ(j, 0.12 * Math.sin(Q.getX(j) * 3 + i) * (1 - Q.getY(j) / 2.3)); g.computeVertexNormals(); const y = (ta + tb) / 2 + 2; add(g, x, y, z, [0.42 + 0.12 * rnd(i, k), 0.3, 0.2], r).userData.cloth = true; for (const s of [-1, 1]) { const [sx, sz] = P(u + s * L / 4, -0.8); add(new THREE.CylinderGeometry(0.05, 0.06, 3, 6), sx, y - 0.2, sz, WOOD); } } }
      if ([0, 3, 9, 13, 16].includes(q.corner)) { const y1 = ta + 2.6, g = sb(6, y1 - bot + 1, 6); add(g, a[0], (y1 + bot - 1) / 2, a[1], c, r); solid(a[0], a[1], r, 3, 3); for (const [u, v, w_, d] of [[0, -2.8, 6, 0.4], [0, 2.8, 6, 0.4], [-2.8, 0, 0.4, 6], [2.8, 0, 0.4, 6]]) { const F = [Math.cos(r), Math.sin(r)]; add(sb(w_, 0.9, d), a[0] + u * F[0] + v * F[1], y1 + 0.45, a[1] - u * F[1] + v * F[0], c, r); } } });
    // ---------- houses ----------
    PLAN.houses.forEach(([q, n, e, r, w, d, y], i) => { const tone = 0.92 + 0.16 * rnd(i, 21), c = (rnd(i, 22) < 0.3 ? MUD : W).map((k) => k * tone); q ? yardHouse(n, e, r, y + yo, i, c) : house(n, e, r, w, d, y + yo, i, c); });
    // ---------- the painted house: plaster in panels of red and yellow, framed in black and white ----------
    { const [n, e, g] = FX.fresco, r = 1.45, F = frame(n, e, r), y = g - 0.6 + yo, w = 7.6, d = 6.4, h = 3.3, put = (u, v, p, hh, s, yy, c) => { const [x, z] = F(u, v); return add(sb(p, hh, s), x, yy, z, c, r); };
      for (const [u, v, p, s] of [[0, d / 2, w, 0.6], [-w / 2, 0, 0.6, d], [w / 2, 0, 0.6, d], [-2.4, -d / 2, 2.8, 0.6], [2.4, -d / 2, 2.8, 0.6]]) { const [x, z] = F(u, v); add(stoneBox(p, h + 0.5, s), x, y + h / 2 - 0.25, z, W, r); }
      put(0, -d / 2, 2, h - 2.3, 0.6, y + h / 2 + 1.15, W); put(0, 0, w + 0.3, 0.3, d + 0.3, y + h + 0.15, C.earth); put(0, 0, w - 0.6, 0.12, d - 0.6, y, PLAST); { const [x, z] = F(0, 0); quad(x, z, r, w / 2 + 0.2, d / 2 + 0.3, y + 0.06); }
      painted(w - 0.6, (t, s, hh, yy, o, c) => put(t, d / 2 - 0.3 - o, s, hh, 0.02, y + yy, c)); for (const q of [-1, 1]) painted(d - 0.6, (t, s, hh, yy, o, c) => put(q * (w / 2 - 0.3 - o), t, 0.02, hh, s, y + yy, c));
      kit.fresco = F(0, -d / 2 - 1.6); }
    // ---------- ritual baths: plastered, entered by steps, filled from the roofs ----------
    for (const k of ['bath1', 'bath2']) kit[k] = bath(FX[k][0], FX[k][1], FX[k][2] + yo, W, PLAST);
    // ---------- cisterns: a stone ring over a shaft in the rock, with its cover beside it ----------
    for (const [n, e] of [[66, -44], [30, -46], [-40, -36], [-52, 40], [-104, -22], [-141, 30], [-190, -12], [-262, -10]]) well(n, e + 2.6);
    // ---------- the potter by the east wall: the old kiln the wall was built over, the small new one beside it, spoiled pots ----------
    { const [n, e] = FX.kiln, i = pts.reduce((k, q, j) => near(q, n, e) < near(pts[k], n, e) ? j : k, 0), q = pts[i], [x, z] = at(q.n, q.e - 1.7), y = H(x, z) ?? q.g; add(new THREE.CylinderGeometry(1.9, 2, 0.9, 20, 1, true), x, y + 0.3, z, [0.52, 0.27, 0.17]); add(new THREE.CylinderGeometry(1.8, 1.8, 0.05, 20), x, y + 0.16, z, DARK);
      const [x2, z2] = at(n - 3, e - 3), y2 = H(x2, z2) ?? q.g; add(new THREE.CylinderGeometry(0.75, 1.15, 1.5, 18), x2, y2 + 0.7, z2, CLAY); add(new THREE.CylinderGeometry(0.45, 0.45, 0.04, 14), x2, y2 + 1.47, z2, DARK); add(sb(0.5, 0.55, 0.2), x2, y2 + 0.28, z2 - 1.08, DARK); cols.push({ t: 'c', x: x2, z: z2, r: 1.15 });
      for (let k = 0; k < 34; k++) { const a = k * 2.4, s = 0.4 + 1.5 * Math.sqrt(rnd(k, 71)), px = x2 + 3 + Math.cos(a) * s, pz = z2 + Math.sin(a) * s, g = new THREE.CylinderGeometry(0.13 + 0.06 * rnd(k, 72), 0.08, 0.2 + 0.18 * rnd(k, 73), 9); g.rotateZ(rnd(k, 74) * 2.4); add(g, px, (H(px, pz) ?? y2) + 0.1, pz, [0.62 - 0.2 * rnd(k, 75), 0.36, 0.24]); } kit.kiln = [x2 - 2.5, z2 - 2]; }
    // ---------- the chamber in the west wall with the shaft to the rooms cut in the rock ----------
    { const [n, e, g] = FX.hide, y = gy(n, e), F = frame(n, e, 0); for (const [u, v, p, s] of [[-2.2, 0, 0.5, 4], [2.2, 0, 0.5, 4], [0, -2, 4.9, 0.5], [-1.5, 2, 1.9, 0.5], [1.5, 2, 1.9, 0.5]]) { const [x, z] = F(u, v); add(stoneBox(p, 3, s), x, y + 1.3, z, W); }
      const [x, z] = F(0, 0); add(sb(5, 0.25, 4.6), x, y + 2.9, z, C.earth); add(new THREE.CylinderGeometry(0.62, 0.66, 0.22, 14), ...((q) => [q[0], y + 0.1, q[1]])(F(0.9, -0.8)), ROCK); add(new THREE.CylinderGeometry(0.45, 0.45, 0.02, 14), ...((q) => [q[0], y + 0.22, q[1]])(F(0.9, -0.8)), DARK); kit.hide = F(-0.4, 0.2); kit.hideDoor = F(0, 4); }
    // ---------- the summit: bare rock, with what stands of the older Hasmonean wall round it ----------
    for (let k = 0; k < 44; k++) { if (k % 11 === 4 || rnd(k, 81) < 0.12) continue; const a = (k + 0.5) / 44 * Math.PI * 2, b = a + Math.PI / 22, P = (t) => at(8 + Math.cos(t) * 40, 4 + Math.sin(t) * 17.5), p = P(a), q = P(b), ya = H(...p) ?? 0, yb = H(...q) ?? 0, h = 0.8 + 1.5 * rnd(k, 82), s = run(p, q, 0, 1.3, ya + h, yb + h, Math.min(ya, yb) - 0.8, W); solid(s.x, s.z, s.r, s.L / 2, 0.65); }
    for (let k = 0; k < 60; k++) { const a = k * 2.4, s = Math.sqrt(rnd(k, 85)), [x, z] = at(8 + Math.cos(a) * 34 * s, 4 + Math.sin(a) * 13 * s), w = 1.2 + 2.6 * rnd(k, 86); add(sb(w, 0.5, w * 0.7), x, (H(x, z) ?? 0) - 0.08, z, ROCK, a); }
    kit.top = at(8, 4);
    // ---------- olives and vines on the slopes outside, and the marks of the siege ----------
    for (let k = 0; k < 90; k++) { const a = rnd(k, 91) * Math.PI * 2, s = 1.18 + 0.5 * rnd(k, 92), n = -98 + Math.cos(a) * 205 * s, e = Math.sin(a) * 85 * s; if (siege && n > 60) continue; const [x, z] = at(n, e), y = H(x, z); if (y != null) plants.push([0, k % 3, x, y, z, 0.75 + 0.4 * rnd(k, 93), k, 1]); }
    if (siege) { for (let k = 0; k < 120; k++) { const [x, z] = at(60 + 55 * rnd(k, 95), -45 + 95 * rnd(k, 96)), s = 0.05 + 0.03 * rnd(k, 97); add(new THREE.IcosahedronGeometry(s, 1), x, (H(x, z) ?? 0) + s * 0.6, z, [0.8, 0.77, 0.7]); } // ballista balls of one to two kilos, 10-15 cm
      for (const s of [-1, 1]) for (let k = 0; k < 14; k++) { const [x, z] = at(BANK.n0 + 6 + k * 5.4, BANK.e + s * (BANK.w - 0.4)), y = H(x, z); if (y != null) { add(new THREE.CylinderGeometry(0.07, 0.09, 2.6, 6), x, y + 1, z, WOOD); const g = new THREE.PlaneGeometry(5.3, 2.1, 8, 3), Q = g.attributes.position; for (let j = 0; j < Q.count; j++) Q.setXYZ(j, Q.getX(j), Q.getY(j) - Q.getX(j) * 0.1, 0.05 * Math.sin(Q.getX(j) * 5 + k)); g.computeVertexNormals(); add(g, x, y + 0.95, z, [0.42, 0.33 + 0.04 * rnd(k, 98), 0.2]).userData.cloth = true; } } // wattle screens along the bank
      kit.bank = at(BANK.n1 - 6, BANK.e); kit.bankTop = at(BANK.n0 + 4.6, BANK.e); }
    kit.mid = at(-100, -8); kit.court = at(-62, -34); kit.north = at(150, -30); kit.ravine = at(-60, -135); kit.south = at(-262, -11); return grp; };
})();

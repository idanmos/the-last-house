  // Parts shared by the sites that have a file of their own (yodfat.js, magdala.js).
  // Level places for houses: pads.add(n, e, turn, u0, u1, v0, v1, height); at() gives the height at a place, near() the distance to the nearest doorstep.
  window.__sitePads = () => { const M = new Map(), of = (n, e) => M.get(Math.floor(n / 16) + ',' + Math.floor(e / 16)) || []; return {
    add(n, e, r, u0, u1, v0, v1, y) { const q = { n, e, c: Math.cos(r), s: Math.sin(r), u0, u1, v0, v1, y }, R = Math.hypot(Math.max(-u0, u1), Math.max(-v0, v1)) + 3; for (let i = Math.floor((n - R) / 16); i <= (n + R) / 16; i++) for (let j = Math.floor((e - R) / 16); j <= (e + R) / 16; j++) { const k = i + ',' + j; M.has(k) || M.set(k, []); M.get(k).push(q); } },
    at(n, e) { for (const q of of(n, e)) { const a = n - q.n, b = e - q.e, u = a * q.c - b * q.s, v = a * q.s + b * q.c; if (u > q.u0 && u < q.u1 && v > q.v0 && v < q.v1) return q.y; } return null; },
    near(n, e) { let m = 40; for (const q of of(n, e)) { const a = n - q.n, b = e - q.e, u = a * q.c - b * q.s, v = a * q.s + b * q.c; m = Math.min(m, Math.hypot(Math.max(0, q.u0 - 1 - u, u - q.u1 - 1), Math.max(0, q.v0 - v, v - q.v1 - 1.6)) - 2); } return m; } }; };
  window.__siteKit = ({ THREE, grp, add, H, cx, cz, C, stoneBox, rnd, floors, cols }) => {
    const DARK = [0.14, 0.11, 0.08], WOOD = [0.36, 0.27, 0.19], CLAY = [0.6, 0.42, 0.3], PLAST = [0.86, 0.82, 0.73], kit = { comps: [], doors: [], wells: [] }, plants = grp.userData.plants = []; grp.userData.kit = kit; grp.userData.stone = 100;
    const put0 = add, plain = new Set([DARK, WOOD, CLAY, PLAST]); add = (g, x, y, z, c, r = 0, roof = null) => { const m = put0(g, x, y, z, c, r, roof); if (plain.has(c)) m.userData.paint = true; return m; }; // wood, pots and paint take the plain material
    const at = (n, e) => [cx + n, cz + e], sb = (w, h, d) => { const g = stoneBox(w, h, d); g.userData.box = null; return g; }; // sb: to look at only, no collider and no foundation
    const quad = (x, z, r, hw, hd, y) => floors.push({ t: 'q', x, z, hw, hd, c: Math.cos(r), s: Math.sin(r), y });
    const solid = (x, z, r, hw, hd) => cols.push({ t: 'b', x, z, hw, hd, c: Math.cos(r), s: Math.sin(r) });
    const frame = (n, e, r) => { const c = Math.cos(r), s = Math.sin(r); return (u, v) => [cx + n + u * c + v * s, cz + e - u * s + v * c]; };
    // a length of masonry with a sloping top, v metres to the right of the line a-b
    const run = (a, b, v, th, ta, tb, bot, c, extra = 0.1) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), r = Math.atan2(-dz, dx), g = sb(L + extra, 1, th), P = g.attributes.position;
      for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) < 0 ? bot : ta + (tb - ta) * (P.getX(i) / (L + extra) + 0.5)); g.computeVertexNormals();
      const x = (a[0] + b[0]) / 2 + Math.sin(r) * v, z = (a[1] + b[1]) / 2 + Math.cos(r) * v; add(g, x, 0, z, c, r); return { x, z, r, L }; };
    const door = (F, u, v, y, r) => { const [x, z] = F(u, v - 0.03); add(sb(1.05, 1.9, 0.1), x, y + 0.95, z, DARK, r); const [lx, lz] = F(u, v - 0.06); add(sb(1.6, 0.2, 0.2), lx, y + 2, lz, WOOD, r); return [x, z]; };
    const parapet = (F, u, v, w, d, y, r, c) => { for (const [a, b, p, q] of [[0, d / 2 - 0.14, w, 0.28], [0, -d / 2 + 0.14, w, 0.28], [-w / 2 + 0.14, 0, 0.28, d], [w / 2 - 0.14, 0, 0.28, d]]) { const [x, z] = F(u + a, v + b); add(sb(p, 0.42, q), x, y + 0.2, z, c, r); } };
    const block = (F, r, u, v, w, h, d, y, c) => { const [x, z] = F(u, v); add(stoneBox(w, h + 0.6, d), x, y + h / 2 - 0.3, z, c, r, C.earth); parapet(F, u, v, w, d, y + h, r, c); };
    // a house of one block: door to the lane, small high windows, beam ends, jars
    const house = (n, e, r, w, d, y, i, c) => { const F = frame(n, e, r), two = rnd(i, 24) < 0.12, h = two ? 5.3 : 3 + 0.3 * rnd(i, 25); block(F, r, 0, 0, w, h, d, y, c); const u = (rnd(i, 26) - 0.5) * (w - 3), [dx, dz] = door(F, u, -d / 2, y, r); kit.doors.push({ x: dx, y, z: dz, nx: -Math.sin(r), nz: -Math.cos(r) });
      for (const s of [-1, 1]) if (rnd(i, 27 + s) < 0.6 && Math.abs(s * w * 0.33 - u) > 1) { const [x, z] = F(s * w * 0.33, -d / 2 - 0.02); add(sb(0.4, 0.5, 0.08), x, y + (two ? 4 : 2.1), z, DARK, r); }
      for (let k = -w / 2 + 0.7; k < w / 2 - 0.4; k += 1.2) { const [x, z] = F(k, -d / 2 - 0.12), g = new THREE.CylinderGeometry(0.07, 0.07, 0.34, 5); g.rotateX(Math.PI / 2); add(g, x, y + h - 0.28, z, WOOD, r); }
      if (rnd(i, 30) < 0.35) for (let k = 0; k < 3; k++) { const [x, z] = F(-w / 2 + 0.6 + k * 0.45, -d / 2 - 0.4); add(new THREE.CylinderGeometry(0.17, 0.1, 0.62, 8), x, y + 0.31, z, CLAY); } };
    // a house round a walled yard; country.js furnishes the yard and rooms.js opens the door at its back
    const yardHouse = (n, e, r, y, i, c) => { const F = frame(n, e, r); block(F, r, 0, 6.4, 11, 3.2, 4.6, y, c); block(F, r, -7.3, 0.6, 4.4, 2.9, 7.2, y, c);
      for (const [u, v, p, s] of [[-5.6, -3.4, 3.6, 0.5], [4.2, -3.4, 5.4, 0.5], [6.8, 0.6, 0.5, 7.5]]) { const [x, z] = F(u, v); add(stoneBox(p, 1.9, s), x, y + 0.9, z, c, r); }
      const [x, z] = F(0.8, 0.8); add(sb(11.6, 0.5, 7.8), x, y, z, [0.72, 0.62, 0.48], r, [0.5, 0.42, 0.31]); quad(x, z, r, 5.8, 3.9, y + 0.25); door(F, 0, 4.1, y + 0.25, r); door(F, -4.95, 1.2, y + 0.25, r + 0.0001);
      kit.comps.push({ x: cx + n, z: cz + e, r, y, i: kit.comps.length, gate: F(-1.4, -4.6) }); if (rnd(i, 23) < 0.6) { const [tx, tz] = F(4.6, -1.6); plants.push([7, i % 3, tx, y + 0.2, tz, 0.55, i]); } };
    // a ritual bath in a walled court: over the rim by steps, and down into the water
    const bath = (n, e, y, c, lining) => { const F = frame(n, e, 0), box = (u, v, p, h, s, yy, col) => { const [x, z] = F(u, v); return add(sb(p, h, s), x, yy, z, col); };
      for (const [u, v, p, s] of [[0, -4, 9, 0.5], [0, 4, 9, 0.5], [4.4, 0, 0.5, 8], [-4.4, -2.6, 0.5, 2.8], [-4.4, 2.6, 0.5, 2.8]]) { const [x, z] = F(u, v); add(stoneBox(p, 2.6, s), x, y + 1.1, z, c); }
      for (const s of [-1, 1]) { box(0.6, s * 1.75, 5.4, 1.3, 0.4, y + 0.6, lining); solid(...F(0.6, s * 1.75), 0, 2.7, 0.2); } box(3.2, 0, 0.4, 1.3, 3.1, y + 0.6, lining);
      for (let j = 0; j < 4; j++) box(-2.7 + j * 0.42, 0, 0.44, 0.3 * (j + 1), 3.1, y + 0.15 * (j + 1), lining); for (let j = 0; j < 3; j++) box(-0.9 + j * 0.45, 0, 0.46, 1.1 - j * 0.3, 3.1, y + 0.55 - j * 0.15, lining);
      add(sb(2.7, 0.06, 3.1), ...((q) => [q[0], y + 0.62, q[1]])(F(1.7, 0)), C.water); floors.push({ t: 'r', x0: cx + n - 2.9, z0: cz + e, y0: y, x1: cx + n - 1.1, z1: cz + e, y1: y + 1.2, w: 3 }, { t: 'r', x0: cx + n - 1.1, z0: cz + e, y0: y + 1.2, x1: cx + n + 0.5, z1: cz + e, y1: y + 0.1, w: 3 }); return F(-5.6, 0); };
    const well = (n, e) => { const [x, z] = at(n, e), y = H(x, z); if (y == null) return; kit.wells.push([x + 1.6, z]); cols.push({ t: 'c', x, z, r: 0.75 }); add(new THREE.CylinderGeometry(0.7, 0.78, 0.7, 14), x, y + 0.3, z, C.ashlar); add(new THREE.CylinderGeometry(0.42, 0.42, 0.03, 12), x, y + 0.66, z, DARK); add(new THREE.CylinderGeometry(0.6, 0.6, 0.14, 12), x + 1, y + 0.08, z + 0.9, [0.74, 0.7, 0.62]); };
    // painted plaster: panels of red and yellow in black and white frames over a low band. put(t, width, height, middle, out, colour) sets one piece along a wall
    const painted = (len, put) => { put = ((f) => (...a) => { const m = f(...a); m.userData.paint = true; return m; })(put); const RED = [0.5, 0.1, 0.07], OCH = [0.74, 0.5, 0.13], BLK = [0.07, 0.06, 0.06], WHT = [0.9, 0.87, 0.8], k = Math.round(len / 1.4), s = len / k; // each layer stands a little proud of the last, so that no two share a plane
      for (let j = 0; j < k; j++) { const t = -len / 2 + s * (j + 0.5); put(t, s, 2.9, 1.5, 0.02, PLAST); put(t, s - 0.12, 1.7, 1.75, 0.035, BLK); put(t, s - 0.2, 1.62, 1.75, 0.045, WHT); put(t, s - 0.28, 1.54, 1.75, 0.055, j % 2 ? OCH : RED); put(t, s, 0.62, 0.4, 0.035, j % 2 ? RED : OCH); } };
    return { add, paint: (m) => { m.userData.paint = true; return m; }, kit, plants, at, sb, quad, solid, frame, run, door, parapet, block, house, yardHouse, bath, well, painted, DARK, WOOD, CLAY, PLAST }; };
//@include shared/boat.js
//@include shared/plant.js

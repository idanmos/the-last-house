  // Masada, summer 66 CE. The mountain, the wall, the palaces and the rest are traced from the excavation plan and stand in
  // baked/masada*.txt (baked.js draws them). Here: the land under them, the water, and who holds the rock on the day.
  // If those files do not load, buildMasada() below builds the older, simpler Masada.
  function masadaBaked() {
    const GX = -51420.3, GZ = 11179.534, B = window.__baked; if (!B || B.off) return;
    const HINT = 'הדרך החוצה: בגב לים, שמאלה סביב פינת הארמון ודרך הפתח בקיר הלבן.';
    let water = null, land = false, holder = null; let told = 0; // below: job 'sailor' means always a man; about one in eight is a woman
    const people = (site) => { const h = window.__siteHolder ? window.__siteHolder('masada').people : 'judean'; if (h === holder) return; holder = h; const roman = h === 'roman', E = site.extra;
      (window.__posts ||= {}).masada = E.posts.map(([x, z]) => [GX - z, GZ + x]); // the guard: soldiers of the crowd (districts.js)
      if (window.__avenue && __avenue.guests) __avenue.guests('masada', (roman ? E.romans : E.rebels).map(([x, y, z, yaw, a], i) => ({ x: GX - z, y: y + site.yOff, z: GZ + x, yaw: yaw + Math.PI / 2, a: a ? 'talk' : 'idle', job: i % 4 ? 'sailor' : '' }))); };
    // The pleasure garden in the half round terrace of the Northern Palace (Stiebel and Gross 2018: wood, charcoal, pollen, a vine). Its place in the terrace, the two beds and the other plants are guesses.
    let garden = null;
    const plantGarden = (y) => { const cx = 68, cz = -380.4, back = -1.68, P = [], N = [], K = [], up = [0, 1, 0]; let s = 66; const R = () => (s = s * 16807 % 2147483647) / 2147483647; // back: the way the terrace looks out
      const at = (r, a, h = 0) => [cx + r * Math.cos(back + a), h, cz + r * Math.sin(back + a)], w = ([x, h, z]) => [-z, h, x]; // the plan's metres to the game's axes
      const tri = (a, b, c, col, n) => { const q = [w(a), w(b), w(c)], u = new THREE.Vector3(...q[1]).sub(new THREE.Vector3(...q[0])), v = new THREE.Vector3(...q[2]).sub(new THREE.Vector3(...q[0])), f = u.cross(v).normalize(), m = n ? new THREE.Vector3(...n) : f; if (f.dot(m) < 0) q.reverse(); for (const t of q) { P.push(...t); N.push(m.x, m.y, m.z); K.push(...col); } };
      const quad = (a, b, c, d, col, n) => { tri(a, b, c, col, n); tri(a, c, d, col, n); };
      const stick = (a, b, r, col) => { for (let k = 0; k < 5; k++) { const f = k * 1.2566, g = f + 1.2566, o = (q, t) => [q[0] + r * Math.cos(t), q[1], q[2] + r * Math.sin(t)], m = [-Math.sin(f + 0.63), 0.1, Math.cos(f + 0.63)]; quad(o(a, f), o(a, g), o(b, g), o(b, f), col, m); } };
      const shade = (c, k = 0.3) => { const f = 1 - k / 2 + k * R(); return c.map((v) => v * f); }, BARK = [0.13, 0.085, 0.055], solid = [], bushes = [];
      const leaf = (o, size, col, f = R() * 6.28) => { const e = 0.5 + 0.9 * R(), n = [Math.cos(f) * Math.sin(e), Math.cos(e), Math.sin(f) * Math.sin(e)], u = [-Math.sin(f), 0, Math.cos(f)], v = [Math.cos(f) * Math.cos(e), -Math.sin(e), Math.sin(f) * Math.cos(e)], L = [], m = w([n[0], n[1] + 0.5, n[2]]), t = R(); // hangs out from its stem, five lobes
        for (let i = 0; i < 15; i++) { const a = i * 0.4189 + t, r = size * (i % 3 ? 0.95 : 0.68), x = Math.cos(a) * r, z = Math.sin(a) * r, d = -0.2 * r; L.push([0, 1, 2].map((k) => o[k] + u[k] * x + v[k] * z + n[k] * d)); } for (let i = 0; i < 15; i++) tri(o, L[i], L[(i + 1) % 15], col, m); };
      const grape = (o, r, col) => { const e = [[1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1]], q = (d, k = r) => [o[0] + d[0] * k, o[1] + d[1] * k, o[2] + d[2] * k]; for (let i = 0; i < 4; i++) for (const h of [-1, 1]) { const a = e[i], b = e[(i + 1) % 4]; tri(q(a), q(b), q([0, h, 0]), col, w([a[0] + b[0], h, a[2] + b[2]])); } };
      for (const e of [-1, 1]) { const a0 = 0.24, a1 = 1.2, r0 = 2.3, r1 = 6.5, n = 12, da = (a1 - a0) / n, A = (i) => e * (a0 + da * i);
        for (let i = 0; i < n; i++) for (let j = 0; j < 7; j++) { const r = (k) => r0 + (r1 - r0) * k / 7, h = (a, k) => k % 7 && a % n ? 0.1 + 0.04 * Math.sin(a * 2.3 + k * 1.7) : 0.08; quad(at(r(j), A(i), h(i, j)), at(r(j + 1), A(i), h(i, j + 1)), at(r(j + 1), A(i + 1), h(i + 1, j + 1)), at(r(j), A(i + 1), h(i + 1, j)), shade([0.2, 0.14, 0.09]), up); }
        const kerb = (p, q) => { const d = [q[0] - p[0], q[2] - p[2]], l = Math.hypot(...d), u = [-d[1] / l * 0.08, d[0] / l * 0.08], o = (t, g, h) => [t[0] + u[0] * g, h, t[2] + u[1] * g], c = shade([0.62, 0.56, 0.45], 0.16); quad(o(p, -1, 0.16), o(q, -1, 0.16), o(q, 1, 0.16), o(p, 1, 0.16), c, up); for (const g of [-1, 1]) quad(o(p, g, 0), o(q, g, 0), o(q, g, 0.16), o(p, g, 0.16), c, [-u[1] * g * 12.5, 0, u[0] * g * 12.5]); };
        for (let i = 0; i < n; i++) for (const r of [r0, r1]) kerb(at(r, A(i)), at(r, A(i + 1))); for (const a of [a0, a1]) for (let k = 0; k < 6; k++) kerb(at(r0 + 0.7 * k, e * a), at(r0 + 0.7 * k + 0.7, e * a));
        for (let i = 0; i < 4; i++) { const a = e * (0.36 + 0.225 * i), o = at(5.8, a, 0.08), top = [o[0], 1.55, o[2]]; stick(o, top, 0.028, [0.3, 0.22, 0.14]); let p = [o[0] + 0.09, 0.05, o[2]]; // a vine on its stake
          for (let k = 1; k <= 6; k++) { const q = [o[0] + 0.1 * Math.cos(k * 1.7), 0.05 + k * 0.24, o[2] + 0.1 * Math.sin(k * 1.7)]; stick(p, q, 0.04 - k * 0.004, BARK); p = q; }
          for (let k = 0; k < 120; k++) { const h = 0.5 + 1.15 * Math.sqrt(R()), f = R() * 6.28, d = 0.12 + 0.42 * R() * (h > 1 ? 1 : 0.7); leaf([o[0] + d * Math.cos(f), h, o[2] + d * Math.sin(f)], 0.07 + 0.045 * R(), shade([0.13, 0.22, 0.05], 0.7), f); }
          for (let k = 0; k < 5; k++) { const f = R() * 6.28, b = [o[0] + 0.25 * Math.cos(f), 0.8 + 0.4 * R(), o[2] + 0.25 * Math.sin(f)]; for (let g = 0; g < 16; g++) { const c = 0.034 * (1 - g / 22); grape([b[0] + c * Math.cos(g * 2.4), b[1] - 0.011 * g, b[2] + c * Math.sin(g * 2.4)], 0.013, shade([0.1, 0.04, 0.09])); } }
          solid.push([o, 0.45]); }
        for (const [r, a, k] of [[3, 0.55, 0.13], [3.1, 0.98, 0.15], [4.3, 0.42, 0.17], [4.2, 0.74, 0.14], [4.5, 1.05, 0.18]]) { const o = at(r, e * a, 0.06); bushes.push([o, k]); solid.push([o, 0.55]); } } // clipped evergreen shrubs
      const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', P], ['normal', N], ['color', K]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3));
      garden = new THREE.Group(); garden.name = 'masada garden'; garden.position.set(GX, y, GZ); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; garden.add(m);
      const T = window.__trees; if (T) bushes.forEach(([o, k], i) => { const b = new THREE.Mesh((matchMedia('(pointer: coarse)').matches ? T.vegLow : T.vegGeo)[4][i % 3], T.vegMats); b.position.set(...w(o)); b.scale.setScalar(k); b.rotation.y = i * 1.9; b.castShadow = b.receiveShadow = true; garden.add(b); });
      scene.add(garden); if (window.__way) __way.things('garden masada', solid.map(([o, r]) => ({ shape: __way.disc(r, 1.4), x: GX - o[2], y, z: GZ + o[0] }))); };
    B.add('masada', { gx: GX, gz: GZ, reach: 4200, v: 3, laid: true,
      early(site) { // the land, the places and the people; behind the curtain this runs before the stones are in
        const L = site.extra.land;
        if (!land) { land = true; const R = (L.n - 1) * 15, n = L.n; // the true heights every 30 m, pressed down under the mountain
          (window.__landPatches ||= []).push({ id: 'masada', x: GX - L.z0 - R, z: GZ + L.x0 + R, hw: R, hd: R, rot: 0, fade: 90,
            under: (X, Z) => L.c[Math.round((GX - X - L.z0) / 30) * n + Math.round((Z - GZ - L.x0) / 30)] === '1', // nothing grows under the mountain
            h(X, Z) { const x = (Z - GZ - L.x0) / 30, z = (GX - X - L.z0) / 30, i = Math.max(0, Math.min(n - 2, x | 0)), j = Math.max(0, Math.min(n - 2, z | 0)), a = x - i, b = z - j, k = j * n + i, h = L.h; return ((h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + n] * (1 - a) + h[k + n + 1] * a) * b) / 2; } });
          window.__regions.repatch(); }
        const at = (x, z) => [GX - z, GZ + x];
        (window.__villageKit ||= {}).masada = { court: at(73.1, -241.9), snake: at(128.1, -213.2), stores: at(67.5, -314.7), palace: at(68, -380), tholos: at(77.6, -412.2), lower: at(67.3, -423.8), west: at(-27.2, -97.5), syn: at(-19.1, -293.2), bath: at(60.7, -337.2), pool: at(-17.9, 144.3), barracks: at(42.2, -206.7), westgate: at(-55.3, -156.2), cistern: at(-26.0, -201.5), north: at(68, -390) };
        holder = null; people(site); site.set = true;
      },
      ready(site) {
        if (!site.set) this.early(site); const W = site.extra.water;
        water = new THREE.Group(); water.name = 'masada water';
        for (const w of W) { const g = new THREE.ShapeGeometry(new THREE.Shape(w.p.map(([x, z]) => new THREE.Vector2(x, z)))), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setXYZ(i, -P.getY(i), 0, P.getX(i)); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) { g.index.array.reverse(); g.computeVertexNormals(); }
          const m = new THREE.Mesh(g, matLib.get(7)); m.position.set(GX, w.y + site.yOff, GZ); m.renderOrder = 2; water.add(m); }
        plantGarden(60 + site.yOff); scene.add(water); const t1 = performance.now() + 5000; site.clock = setInterval(() => { people(site); // the rebels take the rock on a day of the calendar
          const f = window.__siteFloor(p.x, p.z); if (told < 4 && !window.__arriving && Math.hypot(GX - p.x + 384, p.z - GZ - 68) < 14 && p.y > site.yOff + 58 && performance.now() > (site.say || 0)) { told++; site.say = performance.now() + 1700; toast(HINT); } // the way out of the terrace is behind the corner of the palace
          if (f != null && (p.y < f - 2.5 || p.y > f + 2.5 && performance.now() < t1)) p.y = f; }, 250); // someone who arrived before the walking grid did is put on it
      },
      gone(site) { site.set = false; clearInterval(site.clock); if (window.__posts) delete window.__posts.masada; if (garden) { scene.remove(garden); garden.children[0].geometry.dispose(); garden = null; if (window.__way) __way.things('garden masada', null); } if (water) { scene.remove(water); water.children.forEach((m) => m.geometry.dispose()); water = null; } } });
    (window.__siteBuild ||= {}).masada = (q) => (B.has('masada') ? null : buildMasada(q.grp, q.add, q.H, q.cx, q.cz));
  }
  if (window.__baked) masadaBaked(); else addEventListener('DOMContentLoaded', masadaBaked); // baked.js comes after this file
  // The older, simpler Masada, kept for when the files above fail. As it stood in 66 CE, after Yadin's and Netzer's excavation plans: a 600 x 300 m rhomboid plateau ringed by a
  // casemate wall (1,290 m, outer wall 1.4 m, inner 1 m, rooms 4 m deep, about 27 towers, four gates); the three-terrace
  // Northern Palace hanging off the north tip; the storeroom block and the large bathhouse behind it; the Western Palace,
  // the synagogue in the north-west casemates, the columbarium tower and the open pool in the south. No siege ramp yet (73 CE).
  function buildMasada(grp, add, H, cx, cz) {
    const top0 = H(cx, cz); if (top0 == null) return null;
    const ROCK = [0.56, 0.47, 0.37], LIME = C.lime, ASH = C.ashlar, PLAST = [0.86, 0.8, 0.68], DARK = [0.14, 0.11, 0.08];
    // the cliff edge, read from the terrain and sharpened: the 30 m terrain grid rounds the real cliffs off
    const N = 96, R = [];
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; let r = 30;
      for (; r < 420; r += 4) { const y = H(cx + Math.cos(a) * r, cz + Math.sin(a) * r); if (y == null || y < top0 - 9) break; }
      R.push(r * 1.2); }
    const Rs = R.map((r, i) => (R[(i + N - 1) % N] + 2 * r + R[(i + 1) % N]) / 4);
    let topMax = top0; // the cap is laid level over the highest rock inside the rim, so no terrain shows through it
    for (let i = 0; i < N; i += 2) for (const k of [0.2, 0.4, 0.6, 0.75, 0.88]) { const a = i / N * Math.PI * 2, y = H(cx + Math.cos(a) * Rs[i] * k, cz + Math.sin(a) * Rs[i] * k); if (y != null) topMax = Math.max(topMax, y); }
    const yTop = topMax + 0.3; siteNoFound = yTop - 0.5; const pt = (i, k = 1) => { const a = i / N * Math.PI * 2; return [cx + Math.cos(a) * Rs[i % N] * k, cz + Math.sin(a) * Rs[i % N] * k]; };
    const ang = (a) => ((a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2), rAt = (a) => Rs[Math.round(ang(a) / (Math.PI * 2) * N) % N];
    // plateau cap and cliff skirt as one mesh: rings from the centre to the edge, then down the cliff
    const rings = [0, 0.35, 0.65, 0.88, 1, 1.03, 1.12], P = [], K = [];
    const vy = (x, z, k) => k <= 1 ? yTop + 0.18 : k < 1.05 ? Math.min(yTop - 1, (H(x, z) ?? yTop - 3) + 0.5) : (H(x, z) ?? yTop - 60) - 1;
    for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < N; i++) {
      const q = [[i, rings[j]], [i + 1, rings[j]], [i + 1, rings[j + 1]], [i, rings[j + 1]]].map(([ii, k]) => { const [x, z] = pt(ii, k); return [x - cx, vy(x, z, k), z - cz]; });
      const col = j === rings.length - 2 ? [0.7, 0.6, 0.48] : [0.86, 0.76, 0.62];
      for (const t of [[0, 2, 1], [0, 3, 2]]) for (const v of t) { P.push(...q[v]); K.push(col); }
    }
    { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
      const nn = g.attributes.normal; for (let i = 0; i < nn.count; i++) if (nn.getY(i) < 0) { nn.setXYZ(i, -nn.getX(i), -nn.getY(i), -nn.getZ(i)); }
      const m = add(g, cx, 0, cz, [0.7, 0.6, 0.47]); m.userData.soil = true; }
    const poly = []; for (let i = 0; i < N; i++) poly.push(pt(i, 1.0));
    curFloors.push({ t: 'p', x: cx, z: cz, r: Math.max(...Rs) + 5, pts: poly, y: yTop + 0.05 });
    const ground = (x, z) => Math.max(H(x, z) ?? yTop, yTop);
    const box = (x, z, w, h, d, c, rot = 0, y = null, roof = null) => { const b = y ?? ground(x, z); return add(stoneBox(w, h, d), x, b + h / 2, z, c, rot, roof); };
    // A room you can walk into: four walls with a doorway (side 'n' | 's' | 'e' | 'w' in the room's own axes, u = north),
    // an optional flat roof of beams and mud that has no collider, and plaster on the walls.
    const room = (x, z, w, d, h, rot, door, c = PLAST, roof = true, t = 0.7, dw = 1.4) => { const y0 = ground(x, z), W = rotXZ(x, z, rot);
      const sides = { s: [-w / 2, 0, t, d, 'v'], n: [w / 2, 0, t, d, 'v'], w: [0, -d / 2, w, t, 'u'], e: [0, d / 2, w, t, 'u'] };
      for (const k in sides) { const [u, v, ww, dd, ax] = sides[k];
        if ((Array.isArray(door) ? door.includes(k) : door === k)) { const L = ax === 'v' ? dd : ww, half = (L - dw) / 2;
          for (const sg of [-1, 1]) { const [px, pz] = ax === 'v' ? W(u, sg * (dw / 2 + half / 2)) : W(sg * (dw / 2 + half / 2), v); add(stoneBox(ax === 'v' ? t : half, h, ax === 'v' ? half : t), px, y0 + h / 2, pz, c, rot); }
          const [lx, lz] = W(u, v); const li = stoneBox(ax === 'v' ? t : dw, h - 2.2, ax === 'v' ? dw : t); li.userData.box = null; add(li, lx, y0 + 2.2 + (h - 2.2) / 2, lz, c, rot); }
        else { const [px, pz] = W(u, v); add(stoneBox(ww, h, dd), px, y0 + h / 2, pz, c, rot); } }
      if (roof) { const r = stoneBox(w + 0.2, 0.3, d + 0.2); r.userData.box = null; add(r, x, y0 + h + 0.15, z, C.earth, rot); }
      return y0; };
    // casemate wall: an outer and an inner wall with cross walls; every casemate has its doorway in the inner wall and a
    // roof; towers every 35-40 m; four gates (Snake Path in the east, West, Water Gate in the north-west, South)
    const gates = [1.38, -1.62, -0.62, 3.2].map(ang), WH = 5.5;
    let since = 0;
    for (let i = 0; i < N; i++) {
      const am = ang((i + 0.5) / N * Math.PI * 2); if (gates.some((g) => Math.min(Math.abs(g - am), Math.PI * 2 - Math.abs(g - am)) < 0.035)) { since = 0; continue; }
      if (am < 0.16 || am > Math.PI * 2 - 0.16) continue; // the Northern Palace closes the north tip
      { const [x0, z0] = pt(i, 0.985), [x1, z1] = pt(i + 1, 0.985), L = Math.hypot(x1 - x0, z1 - z0), rot = Math.atan2(-(z1 - z0), x1 - x0);
        box((x0 + x1) / 2, (z0 + z1) / 2, L + 1.2, WH, 1.4, PLAST, rot); }
      { const [x0, z0] = pt(i, 0.955), [x1, z1] = pt(i + 1, 0.955), L = Math.hypot(x1 - x0, z1 - z0), rot = Math.atan2(-(z1 - z0), x1 - x0), half = (L - 1.2) / 2 + 0.3;
        for (const f of [0.25, 0.75]) { const fx = x0 + (x1 - x0) * (f === 0.25 ? half / 2 / L : 1 - half / 2 / L), fz = z0 + (z1 - z0) * (f === 0.25 ? half / 2 / L : 1 - half / 2 / L); box(fx, fz, half, WH, 1.0, PLAST, rot); }
        const [ax, az] = pt(i, 0.985), mx = (x0 + x1 + ax * 2) / 4, mz = (z0 + z1 + az * 2) / 4, Lr = Math.hypot(ax - x0, az - z0);
        const rf = stoneBox(L + 1, 0.3, Lr + 1.4); rf.userData.box = null; add(rf, mx, ground(mx, mz) + WH, mz, C.earth, rot); }
      const [ax, az] = pt(i, 0.985), [bx, bz] = pt(i, 0.955), Lc = Math.hypot(ax - bx, az - bz), rc = Math.atan2(-(az - bz), ax - bx);
      box((ax + bx) / 2, (az + bz) / 2, Lc, WH, 0.8, PLAST, rc);
      since += Math.hypot(...[0, 1].map((t) => pt(i + 1)[t] - pt(i)[t]));
      if (since > 38) { since = 0; const [tx, tz] = pt(i, 0.975), a = (i / N) * Math.PI * 2; box(tx, tz, 7, WH + 2.5, 7, PLAST, -a); }
    }
    for (const g of gates) { const r = rAt(g), x = cx + Math.cos(g) * r * 0.95, z = cz + Math.sin(g) * r * 0.95; // gatehouses: a square room with benches
      for (const s of [-1, 1]) box(x + Math.cos(g + Math.PI / 2) * 3.4 * s, z + Math.sin(g + Math.PI / 2) * 3.4 * s, 6, WH + 1, 1.2, PLAST, -g);
      for (const s of [-1, 1]) { const b = stoneBox(5, 0.45, 0.5); b.userData.box = null; add(b, x + Math.cos(g + Math.PI / 2) * 2.5 * s, ground(x, z) + 0.22, z + Math.sin(g + Math.PI / 2) * 2.5 * s, ASH, -g); } }
    // Northern Palace (Netzer): upper terrace with four rooms round a court and a semicircular porch; middle terrace
    // with a round pavilion of two concentric colonnades; lower terrace a square hall ringed by columns, its walls
    // painted to imitate marble panels; a small bath beside it. A stair down the west side of the prow joins them.
    const rn = rAt(0), nx = cx + rn, nz = cz, kit = grp.userData.kit = { north: [nx - 18, nz], store: [nx - 70, nz], bath: [nx - 50, nz - 34] };
    for (let k = 0; k < 4; k++) room(nx - 24 + (k % 2) * 12, nz - 9 + (k >> 1) * 18, 7, 7, 4.2, 0, k % 2 ? 's' : 'n');
    { const pv = stoneBox(14, 0.25, 12); pv.userData.box = null; add(pv, nx - 18, yTop + 0.1, nz, [0.84, 0.82, 0.76]); }
    { const g = new THREE.CylinderGeometry(8, 8, 1.2, 24, 1, false, 0, Math.PI); g.rotateY(-Math.PI / 2); add(g, nx - 6, yTop + 0.6, nz, PLAST); // semicircular porch
      for (let k = 0; k <= 8; k++) { const a = -Math.PI / 2 + k * Math.PI / 8; add(new THREE.CylinderGeometry(0.32, 0.36, 4, 10), nx - 6 + Math.cos(a) * 7.4, yTop + 3.2, nz + Math.sin(a) * 7.4, LIME); } }
    const xMid = nx + 10, yMid = Math.min(yTop - 12, Math.max(yTop - 20, (H(xMid, nz) ?? yTop - 20) + 2)); // terraces step down the prow
    kit.low = [nx + 28, nz]; const xLow = nx + 28, yLow = Math.min(yMid - 10, Math.max(yTop - 35, (H(xLow, nz) ?? yTop - 35) + 2));
    add(stoneBox(20, 3, 22), xMid, yMid - 1.5, nz, [0.74, 0.65, 0.52]); curFloors.push({ t: 'q', x: xMid, z: nz, hw: 10, hd: 11, c: 1, s: 0, y: yMid });
    for (const r of [7.5, 4.2]) { for (let k = 0; k < (r > 5 ? 16 : 10); k++) { const a = k * Math.PI * 2 / (r > 5 ? 16 : 10); add(new THREE.CylinderGeometry(0.3, 0.34, 4.5, 10), xMid + Math.cos(a) * r, yMid + 2.25, nz + Math.sin(a) * r, LIME); } }
    { const g = new THREE.CylinderGeometry(8.2, 8.2, 0.4, 32); add(g, xMid, yMid + 4.6, nz, C.earth); }
    add(stoneBox(20, 3, 20), xLow, yLow - 1.5, nz, [0.74, 0.65, 0.52]); curFloors.push({ t: 'q', x: xLow, z: nz, hw: 10, hd: 10, c: 1, s: 0, y: yLow });
    for (let u = -2; u <= 2; u++) for (const v of [-2, 2]) for (const sw of [0, 1]) { const px = sw ? xLow + v * 3.6 : xLow + u * 3.6, pz = sw ? nz + u * 3.6 : nz + v * 3.6;
      add(new THREE.CylinderGeometry(0.33, 0.38, 5, 12), px, yLow + 2.5, pz, LIME); }
    for (const [u, v, w, d] of [[-9.6, 0, 0.6, 19], [0, -9.6, 19, 0.6], [0, 9.6, 19, 0.6]]) { add(stoneBox(w, 5, d), xLow + u, yLow + 2.5, nz + v, PLAST); // the painted walls: a dado of imitation marble
      const dd = stoneBox(w + 0.06, 1.4, d + 0.06); dd.userData.box = null; add(dd, xLow + u, yLow + 0.75, nz + v, [0.62, 0.36, 0.26]); }
    for (const [u, v, w, d] of [[0, -6.3, 17, 5], [0, 6.3, 17, 5], [-6.3, 0, 5, 8]]) { const r = stoneBox(w, 0.4, d); r.userData.box = null; add(r, xLow + u, yLow + 5.2, nz + v, C.earth); } // roofed porticoes, open court
    { const bx = xLow - 2, bz = nz + 15; add(stoneBox(8, 3, 7), bx, yLow - 1.5, bz, [0.74, 0.65, 0.52]); curFloors.push({ t: 'q', x: bx, z: bz, hw: 4, hd: 3.5, c: 1, s: 0, y: yLow });
      for (const [u, v, w, d] of [[0, 3.3, 8, 0.5], [3.8, 0, 0.5, 7], [-3.8, 0, 0.5, 7]]) add(stoneBox(w, 3.2, d), bx + u, yLow + 1.6, bz + v, PLAST); }
    // the stair: two flights down the west side of the prow
    { const z0 = nz - 13; const f1 = { t: 'r', x0: nx - 1, z0, x1: nx + 6, z1: z0 - 5, w: 2.2, y0: yTop, y1: (yTop + yMid) / 2 }, f2 = { t: 'r', x0: nx + 6, z0: z0 - 5, x1: xMid - 2, z1: nz - 11, w: 2.2, y0: (yTop + yMid) / 2, y1: yMid };
      const f3 = { t: 'r', x0: xMid + 8, z0: nz - 11, x1: xMid + 14, z1: nz - 16, w: 2.2, y0: yMid, y1: (yMid + yLow) / 2 }, f4 = { t: 'r', x0: xMid + 14, z0: nz - 16, x1: xLow - 8, z1: nz - 10, w: 2.2, y0: (yMid + yLow) / 2, y1: yLow };
      for (const f of [f1, f2, f3, f4]) { curFloors.push(f); const L = Math.hypot(f.x1 - f.x0, f.z1 - f.z0), n = Math.ceil(L / 0.6), rot = Math.atan2(-(f.z1 - f.z0), f.x1 - f.x0);
        for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, y = f.y0 + (f.y1 - f.y0) * t; const s = stoneBox(L / n + 0.05, 0.5, 2.2); s.userData.box = null; add(s, f.x0 + (f.x1 - f.x0) * t, y - 0.25, f.z0 + (f.z1 - f.z0) * t, ASH, rot); } } }
    // storerooms: two blocks of long rooms either side of a corridor, each room with its doorway onto it
    for (let k = 0; k < 9; k++) for (const side of [-1, 1]) room(nx - 48 - k * 5.4, nz + side * 15, 4.6, 22, 4.2, 0, side < 0 ? 'e' : 'w');
    for (let k = 0; k < 4; k++) { const x = nx - 48 - k * 10.8, y = ground(x, nz + 15); for (let j = 0; j < 6; j++) add(new THREE.CylinderGeometry(0.28, 0.18, 0.8, 10), x + (j % 2) * 0.7 - 0.35, y + 0.4, nz + 6 + j * 2.2, [0.66, 0.42, 0.28]); } // storage jars
    // the large bathhouse (Netzer): a colonnaded court, changing room, warm, cold and hot rooms; the hot room on piers
    { const bx = nx - 50, bz = nz - 34;
      room(bx + 7, bz, 9, 8, 4.6, 0, 's'); room(bx, bz - 7, 6, 6, 4.6, 0, 'n'); room(bx, bz + 7, 6, 6, 4.6, 0, 'n'); room(bx - 9, bz, 11, 9, 5.2, 0, 'n');
      for (let k = 0; k < 12; k++) { const y = ground(bx - 9, bz); add(new THREE.CylinderGeometry(0.22, 0.22, 0.8, 8), bx - 13 + (k % 4) * 2.6, y + 0.4, bz - 2.5 + Math.floor(k / 4) * 2.5, [0.66, 0.4, 0.3]); } // hypocaust piers
      { const y = ground(bx - 9, bz), fl = stoneBox(10.2, 0.25, 8.2); fl.userData.box = null; add(fl, bx - 9, y + 0.92, bz, [0.82, 0.78, 0.7]); curFloors.push({ t: 'q', x: bx - 9, z: bz, hw: 5.1, hd: 4.1, c: 1, s: 0, y: y + 1.05 }); } // the floor carried on the piers
      for (let k = 0; k < 5; k++) add(new THREE.CylinderGeometry(0.3, 0.34, 4, 10), bx + 14, ground(bx + 14, bz) + 2, bz - 8 + k * 4, LIME); }
    // Western Palace: the core round a courtyard (throne room, the mosaic rooms), service wing and storerooms
    const wa = -1.62, rw = rAt(wa), wx = cx + Math.cos(wa) * (rw - 45), wz = cz + Math.sin(wa) * (rw - 45);
    kit.west = [wx, wz];
    for (const [u, v, w, d, door] of [[0, -11, 24, 7, 'e'], [0, 11, 24, 7, 'w'], [-11, 0, 7, 12, 'n'], [11, 0, 7, 12, 's'], [-11, -11, 7, 7, 'e'], [11, 11, 7, 7, 'w'], [-11, 11, 7, 7, 'w'], [11, -11, 7, 7, 'e']]) room(wx + u, wz + v, w, d, 5.2, 0, door);
    { const pv = stoneBox(14, 0.2, 14); pv.userData.box = null; add(pv, wx, ground(wx, wz) + 0.05, wz, [0.76, 0.55, 0.42]); } // the court
    for (let k = 0; k < 6; k++) room(wx + 28, wz - 15 + k * 6, 10, 5.4, 4.4, 0, 's'); // service rooms
    for (let k = 0; k < 5; k++) room(wx - 26, wz - 12 + k * 6, 9, 5.4, 4.4, 0, 'n'); // storerooms
    // synagogue in the north-west casemates (Yadin): a hall with benches along its walls and two rows of columns
    { const sa = -0.85, rs = rAt(sa), sx = cx + Math.cos(sa) * (rs - 14), sz = cz + Math.sin(sa) * (rs - 14), rot = -sa + Math.PI / 2;
      kit.syn = [sx, sz]; const y0 = room(sx, sz, 15, 12, 5, rot, 's', PLAST, true); const W = rotXZ(sx, sz, rot);
      for (let k = 0; k < 4; k++) for (const [u, v, w, d] of [[7.5 - 0.6 - k * 0.5, 0, 0.5, 11], [0, -6 + 0.6 + k * 0.5, 13, 0.5], [0, 6 - 0.6 - k * 0.5, 13, 0.5]]) { const [bx, bz] = W(u, v); const b = stoneBox(w, 0.45, d); b.userData.box = null; add(b, bx, y0 + 0.22 + k * 0.45, bz, ASH, rot); }
      for (const [u, v] of [[-3, -2.6], [1, -2.6], [-3, 2.6], [1, 2.6], [4, 0]]) { const [px, pz] = W(u, v); add(new THREE.CylinderGeometry(0.32, 0.36, 5, 12), px, y0 + 2.5, pz, PLAST); } }
    // columbarium (round tower with niches), the open swimming pool in the south, three small palaces in the east,
    // and a stepped ritual bath by the southern casemates
    const ca = 2.9, rc2 = rAt(ca), qx = cx + Math.cos(ca) * (rc2 - 55), qz = cz + Math.sin(ca) * (rc2 - 55);
    add(new THREE.CylinderGeometry(6, 6, 7, 28, 1, true), qx, ground(qx, qz) + 3.5, qz, PLAST); curCols.push({ t: 'a', x: qx, z: qz, r0: 5.6, r1: 6.4, a0: 0.3, a1: Math.PI * 2 });
    for (let r = 0; r < 4; r++) for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; add(stoneBox(0.25, 0.28, 0.3), qx + Math.cos(a) * 5.92, ground(qx, qz) + 1.2 + r * 1.2, qz + Math.sin(a) * 5.92, DARK, -a); }
    { const px = cx - 0.45 * rAt(Math.PI), pz = cz + 25, g = ground(px, pz); for (const [u, v, w, d] of [[0, -6, 20, 1], [0, 6, 20, 1], [-10, 0, 1, 13], [10, 0, 1, 13]]) add(stoneBox(w, 1.2, d), px + u, g + 0.3, pz + v, PLAST);
      add(stoneBox(19, 0.3, 11), px, g - 0.2, pz, C.water);
      for (let k = 0; k < 4; k++) { const s = stoneBox(0.5, 0.2, 3); s.userData.box = null; add(s, px - 9.2 + k * 0.5, g + 0.6 - k * 0.15, pz, PLAST); } }
    for (let k = 0; k < 3; k++) { const ea = 1.05 + k * 0.42, re = rAt(ea), ex = cx + Math.cos(ea) * (re - 32), ez = cz + Math.sin(ea) * (re - 32);
      room(ex, ez - 8, 18, 6, 4.4, 0, 'e'); room(ex, ez + 8, 18, 6, 4.4, 0, 'w'); room(ex - 8, ez, 5, 10, 4.4, 0, 'n'); }
    { const ma = 2.6, rm = rAt(ma), mx = cx + Math.cos(ma) * (rm - 12), mz = cz + Math.sin(ma) * (rm - 12), g = ground(mx, mz);
      for (const [u, v, w, d] of [[0, -1.8, 4, 0.4], [0, 1.8, 4, 0.4], [-1.8, 0, 0.4, 3.6]]) { const b = stoneBox(w, 0.8, d); b.userData.box = null; add(b, mx + u, g + 0.3, mz + v, PLAST); }
      add(stoneBox(3, 0.05, 3.2), mx + 0.2, g + 0.03, mz, DARK); for (let k = 0; k < 4; k++) { const s = stoneBox(0.5, 0.06, 3); s.userData.box = null; add(s, mx - 1 + k * 0.5, g + 0.25 - k * 0.05, mz, [0.82, 0.78, 0.7]); } }
    return grp;
  }

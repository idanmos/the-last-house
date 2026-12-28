  // Jerusalem's ordinary houses. The old city is made of plain blocks (city.js, block and house). Their record in `mapped` stays, and so do their
  // colliders, but each block is drawn as households round their courts, from the town kit. Used by city-cells.js (cut) and city-mesh.js (gone).
  const houses = (() => {
    const phone = matchMedia('(pointer: coarse)').matches, PAD = 0.4, OUT = 1, SQ = 300, OLD = new Set([0, 2, 4, 5, 16]); let list = null, seen = -1, placed = 0;
    const frac = (x, z, k) => { const s = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453; return s - Math.floor(s); }, lone = (q) => q[2] >= 9 && q[2] <= 12 && (q[3] === 8 || q[3] === 9) && Math.abs(q[0] + 55) > 20, lane = (q) => Math.abs(Math.abs(q[0] + 55) - 13.4) < 0.1; // lone: farmsteads outside the walls; lane: the houses along the upper street, which face it
    function blocks() { if (list && seen === mapped.length) return list; seen = mapped.length; list = mapped.filter((q) => q[4] === 'house' && (lane(q) || lone(q) || q[2] > 10.8 && q[3] > 16.9) && !(window.__avenue && __avenue.inHole && __avenue.inHole(q[0], q[1]))).map((q) => [q[0] - q[2] / 2, q[1] - q[3] / 2, q[0] + q[2] / 2, q[1] + q[3] / 2, height(q[0], q[1]), q]); return list; }
    const near = (x0, z0, x1, z1) => blocks().filter((b) => b[0] - OUT < x1 && b[2] + OUT > x0 && b[1] - OUT < z1 && b[3] + OUT > z0), others = () => { if (rest && restN === mapped.length) return rest; restN = mapped.length; const mine = new Set(blocks().map((b) => b[5])); return rest = mapped.filter((q) => !mine.has(q)); };
    let rest = null, restN = -1; // upper floors of the old blocks stood out over the lane by up to 0.9 m; only a neighbour's own wall stays there
    const box = (b, x, z, m) => x > b[0] - m && x < b[2] + m && z > b[1] - m && z < b[3] + m, foreign = (x, z) => others().some((q) => Math.abs(x - q[0]) < q[2] / 2 + 0.05 && Math.abs(z - q[1]) < q[3] / 2 + 0.05);
    const within = (L, x, y, z) => L.some((b) => y > b[4] - 6 && (box(b, x, z, PAD) || y > b[4] + 2.4 && box(b, x, z, OUT) && !foreign(x, z)));
    const great = (x, y, z) => y > greatHouse.H + 0.005 && greatHouse.holds(x, z, y); // the great house of the upper city (quarter.js)
    const thin = (b, keep) => { if (keep.length * 9 === b.pos.length) return; for (const [k, n] of [['pos', 9], ['norm', 9], ['uv', 6], ['col', 9]]) { const from = b[k], to = []; for (const t of keep) for (let j = 0; j < n; j++) to.push(from[t * n + j]); b[k] = to; } };
    function cut(buckets, cell) { // takes the old blocks out of a part of the city
      if (cell.x == null || cell.x < greatHouse.X + 21 && cell.X > greatHouse.X - 1 && cell.z < greatHouse.Z + 11 && cell.Z > greatHouse.Z - 11) for (const b of buckets.values()) { const P = b.pos, keep = []; for (let i = 0; i < P.length; i += 9) if (!great((P[i] + P[i + 3] + P[i + 6]) / 3, (P[i + 1] + P[i + 4] + P[i + 7]) / 3, (P[i + 2] + P[i + 5] + P[i + 8]) / 3)) keep.push(i / 9); thin(b, keep); }
      const L = cell.x == null ? blocks() : near(cell.x, cell.z, cell.X, cell.Z); if (!L.length) return;
      for (const [id, b] of buckets) { if (!OLD.has(id)) continue; const P = b.pos, keep = []; for (let i = 0; i < P.length; i += 9) if (!within(L, (P[i] + P[i + 3] + P[i + 6]) / 3, (P[i + 1] + P[i + 4] + P[i + 7]) / 3, (P[i + 2] + P[i + 5] + P[i + 8]) / 3)) keep.push(i / 9);
        thin(b, keep); }
    }
    const grid = new Map(); let gridN = -1;
    function gone(x, y, z) { if (great(x, y, z)) return true; const L = blocks(); if (gridN !== L.length) { gridN = L.length; grid.clear(); for (const b of L) for (let i = Math.floor((b[0] - 1) / 32); i <= (b[2] + 1) / 32; i++) for (let j = Math.floor((b[1] - 1) / 32); j <= (b[3] + 1) / 32; j++) { const k = i * 4096 + j; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(b); } } const g = grid.get(Math.floor(x / 32) * 4096 + Math.floor(z / 32)); return !!g && within(g, x, y, z); }
    function build() { // every block becomes one to four lots, two rows back to back between the lanes
      const K = window.__townKit; if (!K || !K.lot || !blocks().length || placed === list.length) return; placed = list.length;
      const sq = new Map(), doors = [];
      for (const b of list) { const q = b[5], [cx, cz, w, d] = q, face = lane(q), one = lone(q), run = face ? d : w, dp = face ? w : one ? d : d / 2 - 0.05, n = Math.max(1, Math.round(run / 11)), lw = run / n;
        for (let i = 0; i < n; i++) for (const s of face ? [cx < -55 ? 1 : -1] : one ? [1] : [-1, 1]) { const a0 = (i + 0.5) * lw - run / 2, r = face ? (s > 0 ? -Math.PI / 2 : Math.PI / 2) : s < 0 ? 0 : Math.PI, c = Math.round(Math.cos(r)), n0 = Math.round(Math.sin(r)), ox = face ? cx + s * w / 2 : cx + a0, oz = face ? cz + a0 : cz + s * d / 2;
          const rnd = (k) => frac(Math.round(ox * 4), Math.round(oz * 4), k + 0.5), at = (a, o) => [ox + a * c + o * n0, oz - a * n0 + o * c], { parts, door } = K.lot(at, r, lw, dp, (x, z) => cityFloor(x, z), rnd, { fam: 'lime', shop: face ? 0.55 : 0.14, high: face ? 0.7 : 0.45 });
          const key = Math.floor(cx / SQ) + '_' + Math.floor(cz / SQ); if (!sq.has(key)) sq.set(key, []); sq.get(key).push(...parts); if (door && rnd(20) < 0.45 && valid(door.x + door.nx * 0.95, door.z + door.nz * 0.95) && Math.abs(height(door.x + door.nx * 0.95, door.z + door.nz * 0.95) - door.y) < 0.5) doors.push(door); } }
      for (const [k, L] of sq) K.place('jerusalem ' + k, L); K.place('jerusalem great house', [{ k: 'mt9_q0', x: greatHouse.X, y: greatHouse.H, z: greatHouse.Z, r: Math.PI / 2 }]); (window.__villageKit ||= {}).jerusalem = { comps: [], doors };
    }
    const cityFloor = (x, z) => height(x, z, -1e4);
    (window.__frameFX || (window.__frameFX = [])).push((t, cam) => { if (placed !== (list ? list.length : -1) && window.__cells && window.__cells.size && Math.hypot(cam.position.x + 300, cam.position.z + 400) < 6000) build();
      const D = window.__doorways; if (D && D !== clean && list) { clean = window.__doorways = D.filter((d) => !gone(d[0], d[1] + 1, d[2]) && !gone(d[0] - d[5] * 0.3, d[1] + 1, d[2] - d[6] * 0.3)); } }); let clean = null;
    return { cut, gone, blocks };
  })();

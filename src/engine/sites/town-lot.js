// A household's lot, built of town kit parts: rooms on the street, a court with a wing on one side and a wall on the other, rooms at the back.
// lot(at, r, w, dp, ground, rnd, { fam, shop, tint, front }): at(a, b) gives game x and z, a along the street and b back from it; r is the turn, w the width, dp the depth.
// Where the lot is too shallow for back rooms the court stays open, and is shared with the lot behind it. Returns { parts, door }.
(() => {
  if (typeof document === 'undefined' || !window.__townKit || window.__townKit.lot) return;
  window.__townKit.lot = (at, r, w, dp, ground, rnd, { fam, shop = 0, high = 0.4, tint = null, front = '' }) => {
    const parts = [], W = w / 2, F = 5.6, B = 4.4, back = dp >= F + B + 1.6, cl = dp - F - (back ? B : 0), side = rnd(1) < 0.5 ? -1 : 1, v = 0.93 + 0.13 * rnd(2), c = tint || [v, v * (0.985 + 0.02 * rnd(3)), v * (0.95 + 0.05 * rnd(4))];
    const y = (a, b) => ground(...at(a, b)), put = (nm, a, b, q, h, ka = 1, rise = 0, f = fam, col = c) => { const [x, z] = at(a, b); parts.push({ k: f + '_' + nm, x, y: h, z, r: r + q * Math.PI / 2, a: ka, b: 1, tilt: rise, c: col }); };
    const yc = y(0, -0.9), rise = Math.max(-0.07, Math.min(0.07, (y(W, -0.9) - y(-W, -0.9)) / w)), two = rnd(5) < high;
    const nm = front || (rnd(6) < shop ? (two ? ['f0', 'f3'] : ['f1', 'f2'])[rnd(7) < 0.5 ? 0 : 1] : two ? 'f5' : ['f4', 'f6', 'f7'][Math.floor(rnd(7) * 3)]), info = window.__townKit.info(fam + '_' + nm);
    put(nm, 0, 0, 0, yc + 0.02, w / 10, rise);
    if (info.top && rnd(8) < 0.36) { const a = (rnd(9) < 0.5 ? -1 : 1) * (W - 2.7); put('u0', a, 1.9, 0, yc + 0.02 + info.top + rise * a, 1, rise); }
    if (cl > 1.5) { const m = F + cl / 2, yw = (yc + y(0, F + cl)) / 2; put('w' + (rnd(10) < 0.5 ? 0 : 1), side * (W - 3.4), m, side > 0 ? 1 : 3, yw, cl / 5.4); put('y0', -side * (W - 0.45), m, side > 0 ? 3 : 1, yw, cl / 5.4);
      const q = rnd(11), a = -side * W * 0.38; if (q < 0.6) put(q < 0.3 ? 'oven' : q < 0.45 ? (fam === 'city' && shop && /f[0-3]/.test(nm) ? 'donkey' : 'mill') : 'trough', a, m, Math.floor(rnd(12) * 4), y(a, m), 1, 0, 'p', null); }
    if (back) put('b' + (rnd(13) < 0.3 ? 2 : rnd(14) < 0.5 ? 0 : 1), 0, dp - B, 0, y(0, dp - B), w / 10);
    let door = null; if (info.door != null) { const [x, z] = at(info.door * w / 10, -0.05); door = { x, y: yc + rise * info.door * w / 10, z, nx: -Math.sin(r), nz: -Math.cos(r) }; }
    return { parts, door };
  };
})();

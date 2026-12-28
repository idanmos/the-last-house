// How long laying out the grass and the shrubs takes: node laycost.js 200:400 -781:2495. Middle of nine
(async () => { const B = await require('./bench.js')({ phone: !!process.env.PHONE });
  for (const a of process.argv.slice(2)) { const [x, z] = a.split(':').map(Number); p.x = x; p.z = z; p.y = height(x, z, 1e4); await B.go(400); await B.go(45000, () => !window.__arriving); await B.go(1500); const T = {}, f = __frameFX; Object.defineProperty(window, '__detail', { get: () => 1, set() {}, configurable: true });
    for (let i = 0; i < 9; i++) { __wild.redo(); let q = 0; const im = { big: __wild.kit.big.flat()[0], shrub: __wild.kit.shrub, grass: __wild.kit.grass }; for (let k = 0; k < 12; k++) { const t = performance.now(); __wild.update(p.x + i * 5, p.z); (T[k] ||= []).push(performance.now() - t); } }
    console.log(a, 'ms a step', Object.values(T).map((v) => v.sort((a, b) => a - b)[4].toFixed(1) + '/' + v.at(-1).toFixed(0)).join(' ')); }
  process.exit(); })();

// How long the longest single frame of each per-frame job is while the player walks or gallops: a job that is quick on average but slow every 3 metres makes uneven frames.
// node bench/spikes.js '#at-helena_tomb' [metres a second]     PORT=8769 PHONE=1      (nothing is drawn meanwhile, only the script counts)
const { chromium, devices } = require('playwright');
(async () => {
  const [, , at = '#at-helena_tomb', speed = '6'] = process.argv, b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const g = await (await b.newContext(process.env.PHONE ? { ...devices['iPhone 13'], viewport: { width: 200, height: 360 }, deviceScaleFactor: 1 } : { viewport: { width: 320, height: 180 }, deviceScaleFactor: 1 })).newPage(); g.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await g.goto(`http://localhost:${process.env.PORT || 8769}/index.html?notitle&packs=0${at}`);
  await g.waitForFunction(() => document.getElementById('load').hidden && !window.__arriving, null, { timeout: 900000, polling: 100 });
  const r = await g.evaluate(async (speed) => {
    const J = {}, F = window.__frameFX, R = __threeEng.renderer; R.render = () => {};
    F.forEach((f, i) => { const k = i + ' ' + f.toString().replace(/\s+/g, ' ').slice(0, 90); J[k] = []; F[i] = function (...a) { const t = performance.now(), r = f.apply(this, a); J[k].push(performance.now() - t); return r; }; });
    const x0 = p.x, z0 = p.z; for (let n = 0; n < 420; n++) { const a = n / 420 * 6.283, d = speed / 60 * 420 / 6.283; p.x = x0 + Math.sin(a) * d; p.z = z0 + (1 - Math.cos(a)) * d; const f = framesShown; while (framesShown === f) await new Promise((r) => setTimeout(r, 1)); }
    return Object.entries(J).map(([k, v]) => { const s = [...v].sort((a, b) => b - a); return [s[0], s[Math.floor(s.length * .05)], v.reduce((a, b) => a + b, 0) / v.length, v.filter((q) => q > 4).length, k]; }).sort((a, b) => b[2] - a[2]).slice(0, 14).map((q) => 'worst ' + q[0].toFixed(1) + '  worst 5% ' + q[1].toFixed(1) + '  mean ' + q[2].toFixed(2) + '  over 4 ms: ' + q[3] + '  ' + q[4]);
  }, +speed);
  console.log(r.join('\n')); await b.close();
})().catch((e) => { console.log(String(e).slice(0, 400)); process.exit(1); });

// What the game still does in the first seconds after the curtain opens: per second of play, frames, script, uploads to the graphics chip, shaders, draws, triangles.
// node bench/after.js '#at-helena_tomb' [seconds] [turn: 1 = the view turns, 2 = and the player goes round the tomb]     PORT=8769
const { chromium } = require('playwright');
(async () => {
  const [, , at = '#at-helena_tomb', secs = '40', turn = '1'] = process.argv, b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const g = await (await b.newContext({ viewport: { width: 320, height: 180 }, deviceScaleFactor: 1 })).newPage(); g.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await g.addInitScript(() => {
    const U = window.__up = { buf: 0, tex: 0, n: 0, prog: 0, sync: 0, big: [] }, P = WebGL2RenderingContext.prototype, wrap = (n, f) => { const o = P[n]; P[n] = function (...a) { f(a); return o.apply(this, a); }; };
    const size = (v) => typeof v === 'number' ? v : v && v.byteLength || 0;
    wrap('bufferData', (a) => { const s = size(a[1]); U.buf += s; U.n++; if (s > 5e5) U.big.push('buffer ' + (s / 1e6).toFixed(1)); });
    wrap('bufferSubData', (a) => { const s = a[4] ? a[4] * a[2].BYTES_PER_ELEMENT : size(a[2]); U.buf += s; U.n++; if (s > 5e5) U.big.push('sub ' + (s / 1e6).toFixed(1)); });
    for (const n of ['texImage2D', 'texSubImage2D', 'texImage3D', 'texSubImage3D', 'compressedTexSubImage2D', 'compressedTexImage2D']) wrap(n, (a) => { const l = a[a.length - 1], w = l && (l.width || l.videoWidth), s = w ? w * l.height * 4 : size(l); if (s) { U.tex += s; if (s > 5e5) U.big.push(n + ' ' + (s / 1e6).toFixed(1)); } });
    wrap('linkProgram', () => U.prog++); for (const n of ['readPixels', 'finish', 'getBufferSubData', 'clientWaitSync']) wrap(n, () => U.sync++);
  });
  await g.goto(`http://localhost:${process.env.PORT || 8769}/index.html?notitle&packs=0${at}`);
  await g.waitForFunction(() => document.getElementById('load').hidden && !window.__arriving, null, { timeout: 900000, polling: 100 });
  const cdp = process.env.PROF && await g.context().newCDPSession(g); if (cdp) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.start'); }
  const rows = await g.evaluate(async ([secs, turn]) => {
    const U = window.__up, R = [], t0 = performance.now(); let last = { ...U, f: framesShown, t: t0 }; U.big.length = 0;
    const seen = {}, long = new PerformanceObserver((l) => l.getEntries().forEach((e) => { seen.long = (seen.long || 0) + e.duration; })); long.observe({ entryTypes: ['longtask'] });
    while (performance.now() - t0 < secs * 1000) {
      const until = performance.now() + 2000; while (performance.now() < until) { if (turn) yaw += .03; if (turn > 1) { const k = (performance.now() - t0) / (secs * 1000) * 3, W = [[1181, -506], [1151, -498], [1182, -572], [1192, -515]], i = Math.min(2, k | 0), f = Math.min(1, k - i); p.x = W[i][0] + (W[i + 1][0] - W[i][0]) * f; p.z = W[i][1] + (W[i + 1][1] - W[i][1]) * f; } await new Promise((r) => setTimeout(r, 30)); }
      const n = performance.now(); R.push([((n - t0) / 1000).toFixed(0) + ' s', 'frames ' + (framesShown - last.f), 'js ' + (window.__perf.js || 0).toFixed(1), 'buffers ' + ((U.buf - last.buf) / 1e6).toFixed(1) + ' MB in ' + (U.n - last.n), 'textures ' + ((U.tex - last.tex) / 1e6).toFixed(1) + ' MB', 'shaders ' + (U.prog - last.prog), 'waits ' + (U.sync - last.sync), window.__drawn, 'scale ' + resPace.scale.toFixed(2) + ' d ' + window.__detail, U.big.splice(0).slice(0, 8).join(' ')].join('  ')); last = { ...U, f: framesShown, t: n };
    } R.push(window.__report().split('\n').slice(0, 24).join('\n')); return R;
  }, [+secs, +turn]);
  if (cdp) { // PROF=1: where the script time goes, by function
    const { profile: q } = await cdp.send('Profiler.stop'), by = {}, dt = q.timeDeltas, own = {}; q.samples.forEach((id, i) => own[id] = (own[id] || 0) + dt[i]);
    for (const n of q.nodes) { const c = n.callFrame, k = (c.functionName || '-') + ' ' + c.url.split('/').pop().split('?')[0] + ':' + (c.lineNumber + 1); by[k] = (by[k] || 0) + (own[n.id] || 0) / 1000; }
    console.log(Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 28).map(([k, v]) => v.toFixed(0) + ' ms ' + k).join('\n'));
  }
  console.log(rows.join('\n')); await b.close();
})().catch((e) => { console.log(String(e).slice(0, 400)); process.exit(1); });

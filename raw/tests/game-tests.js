// Automated checks for The Last House (wave 6, after CityMaker and Vesper).
// Run against a local copy of the game: cd <game folder> && python3 -m http.server 8766
// then: node game-tests.js   (needs: npm i playwright; npx playwright install chromium)
// Uses SwiftShader, so no graphics card is needed. Each check prints PASS or FAIL.
const { chromium, devices } = require('playwright');
const URL = process.env.URL || 'http://localhost:8766/index.html';
const results = [];
const ok = (name, pass, info = '') => { results.push(pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (info ? '  ' + info : '')); };
const ready = (p) => p.waitForFunction(() => document.getElementById('load')?.hidden, null, { timeout: 240000 });
function watch(p) {
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => { if ((m.type() === 'error' || /program not valid/.test(m.text())) && !/GPU stall|KHR_parallel|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  return errs;
}
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

  // 1. phone, portrait, right to left, no console errors
  {
    const ctx = await b.newContext({ ...devices['iPhone 13'] }); const p = await ctx.newPage(); const errs = watch(p);
    await p.goto(URL + '?notitle'); await ready(p); await p.waitForTimeout(8000);
    ok('phone loads', true);
    ok('page is right to left', await p.evaluate(() => getComputedStyle(document.body).direction === 'rtl' || document.documentElement.dir === 'rtl'));
    ok('no console errors on phone', errs.length === 0, errs.slice(0, 3).join(' | '));
    const cdp = await ctx.newCDPSession(p); await cdp.send('HeapProfiler.collectGarbage'); await cdp.send('HeapProfiler.collectGarbage'); // what is really held: performance.memory also counts what waits to be thrown away, 391 to 631 MB for one and the same build
    const mem = await cdp.send('Runtime.getHeapUsage'), heap = (mem.usedSize + (mem.backingStorageSize || 0)) >> 20;
    ok('phone memory under 400 MB', heap < 400, heap + ' MB');
    await ctx.close();
  }

  // 2. save and load: the spot you stopped at comes back with "continue"
  {
    const ctx = await b.newContext({ viewport: { width: 900, height: 560 } }); const p = await ctx.newPage(); const errs = watch(p);
    await p.goto(URL + '?notitle'); await ready(p); await p.waitForTimeout(3000);
    await p.evaluate(() => { p.x = -140; p.z = -315; yaw = 1.1; freeSpot(); window.__play.save(); });
    await p.waitForFunction(() => window.__play.saved?.pos?.x === -140, null, { timeout: 15000 }).catch(() => {}); // a slow machine can take over a second to write
    await p.goto(URL); await ready(p);
    await p.waitForFunction(() => /מהמקום/.test(document.getElementById('jProg')?.textContent || ''), null, { timeout: 30000 }).catch(() => {});
    await p.evaluate(() => document.querySelector('#jPause .panel button')?.click()); await p.waitForTimeout(2500);
    const pos = await p.evaluate(() => [p.x, p.z]);
    ok('continue returns to the saved spot', Math.hypot(pos[0] + 140, pos[1] + 315) < 8, pos.map(Math.round).join(','));
    ok('no console errors on desktop', errs.length === 0, errs.slice(0, 3).join(' | '));

    // 3. a still pose draws the same picture twice (nothing flickers)
    const shot = async () => 'data:image/jpeg;base64,' + (await p.screenshot({ type: 'jpeg', quality: 70 })).toString('base64');
    await p.evaluate(() => { crowd.length = 0; if (window.__throng) { __throng.agents.length = 0; __throng.still = true; } }); // the passers-by move, so they leave the picture
    await p.waitForTimeout(20000); /* the city round the saved spot has finished arriving */ const a = await shot(); await p.waitForTimeout(400); const c = await shot();
    const diff = await p.evaluate(async ([a, c]) => {
      const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = s; });
      const [ia, ic] = await Promise.all([load(a), load(c)]); const w = 160, h = 100;
      const g = (i) => { const k = document.createElement('canvas'); k.width = w; k.height = h; const x = k.getContext('2d'); x.drawImage(i, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; };
      const da = g(ia), dc = g(ic); let s = 0; for (let i = 0; i < da.length; i += 4) s += Math.abs(da[i] - dc[i]) + Math.abs(da[i + 1] - dc[i + 1]) + Math.abs(da[i + 2] - dc[i + 2]);
      return s / (w * h * 3);
    }, [a, c]);
    ok('still pose is stable', diff < 6, 'mean diff ' + diff.toFixed(2));

    // 4. draw calls stay in budget
    // counted for every frame by ui/access.js. The middle of 40 looks: a frame that redraws the shadows or builds something counts up to three times more
    const seen = []; for (let i = 0; i < 40; i++) { seen.push(await p.evaluate(() => parseInt(window.__drawn))); await p.waitForTimeout(250); }
    const calls = seen.sort((a, b) => a - b)[20];
    ok('draw calls per frame under 900', calls > 0 && calls < 900, `middle ${calls}, most ${seen[39]}`);

    // 5. synthesized sound: the shofar is audible and does not clip
    await p.mouse.click(450, 280); await p.waitForTimeout(2000);
    const lvl = await p.evaluate(async () => {
      if (!window.__sound || !window.__sound.node()) return null;
      const an = audio.createAnalyser(); an.fftSize = 8192; window.__sound.node().connect(an);
      p.x = 6; p.z = 60; window.__sound.shofar();
      const d = new Float32Array(an.fftSize); let rms = 0, peak = 0;
      for (let k = 0; k < 8; k++) { // the loudest of several reads during the first blast
        await new Promise((r) => setTimeout(r, 300)); an.getFloatTimeDomainData(d); let s = 0;
        for (const v of d) { s += v * v; peak = Math.max(peak, Math.abs(v)); } rms = Math.max(rms, Math.sqrt(s / d.length));
      }
      return [rms, peak];
    });
    ok('shofar audible without clipping', lvl && lvl[0] > 0.005 && lvl[1] < 1, lvl ? lvl.map((v) => v.toFixed(3)).join(' / ') : 'no audio');
    await ctx.close();
  }

  // 6. launch links open where they say
  {
    const ctx = await b.newContext({ viewport: { width: 900, height: 560 } }); const p = await ctx.newPage();
    await p.goto(URL + '?at=herodium'); await ready(p); await p.waitForTimeout(20000);
    const d = await p.evaluate(() => { const [x, z] = landGame(31.6658, 35.2414); return Math.hypot(p.x - x, p.z - z); });
    ok('?at=herodium starts at Herodium', d < 400, Math.round(d) + ' m');
    await ctx.close();
  }
  await b.close();
  const failed = results.filter((r) => !r).length;
  console.log(failed ? `${failed} of ${results.length} checks failed` : `all ${results.length} checks passed`);
  process.exit(failed ? 1 : 0);
})();

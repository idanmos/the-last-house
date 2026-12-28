// node hold.js port desk|mobile : keeps one loaded game open; drive it with go.js
const { chromium, devices } = require('playwright'); const [, , port, mode] = process.argv;
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--remote-debugging-port=' + port] });
  const ctx = await b.newContext(mode === 'mobile' ? { ...devices['iPhone 13'], deviceScaleFactor: 1 } : { viewport: mode === 'small' ? { width: 400, height: 240 } : { width: 1000, height: 560 } }); const p = await ctx.newPage();
  (await ctx.newCDPSession(p)).send('Network.setCacheDisabled', { cacheDisabled: true }); p.on('pageerror', (e) => console.log('ERR', e.message, (e.stack || '').split('\n')[1])); p.on('console', (m) => { if (m.type() === 'error' || /regions/.test(m.text())) console.log('LOG', m.text().slice(0, 300)); });
  p.on('response', (r) => { if (r.status() >= 400) console.log('HTTP', r.status(), r.url()); });
  await p.goto('http://localhost:8767/index.html?'+(process.env.Q||'notitle')); await p.waitForFunction(() => document.getElementById('load')?.hidden && window.__regions, null, { timeout: 300000 }); console.log('ready');
  const http = require('http'); http.createServer(async (q, s) => { let t = ''; for await (const c of q) t += c; const j = JSON.parse(t); try { const r = j.shot ? (await p.screenshot({ path: j.shot, timeout: 60000 }), 'ok') : await p.evaluate(j.js); s.end(JSON.stringify(r) ?? 'null'); } catch (e) { s.end('FAIL ' + e.message); } }).listen(+port + 1000); })();

// Checks the loading-fault fixes: what the report calls still loading, and that asking starts nothing.
//   node tools/test-loading-faults.mjs
// No packages, no game/ needed: the built files are syntax-checked the way make.mjs joins them,
// arrival.js and stream.js run in a vm with stubs, and the report's fetch counting is lifted
// verbatim from src/ui/access.js and exercised. The rest are regression guards on the source.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = path.join(import.meta.dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let fails = 0;
const ok = (name, cond, extra = '') => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? '  ' + extra : '')); if (!cond) fails++; };

// --- every built script parses, includes and all (as make.mjs joins them) ---
const { files } = JSON.parse(read('files.json'));
const join = (f, chain = []) => {
  if (chain.includes(f)) throw new Error('include cycle ' + f);
  return read('src/' + f).replace(/^\/\/@include (\S+)$/gm, (_, g) => join(g, [...chain, f]).replace(/\n$/, ''));
};
let parsed = 0;
for (const [name, f] of Object.entries(files)) {
  if (!name.endsWith('.js')) continue;
  try { new vm.Script(f.endsWith('.json') ? 'window.__EN=' + JSON.stringify(JSON.parse(read('src/' + f))) + ';' : join(f), { filename: name }); parsed++; } catch (e) { ok('syntax ' + name, false, e.message); }
}
ok('all built scripts parse', parsed > 30, parsed + ' files');

// --- arrival.js: the curtain asks without peek, settles, and a throwing check is noted ---
{
  const faults = [], peeks = [];
  let calls = 0;
  const ctx = {
    console: { ...console, warn: () => {} }, setTimeout, clearTimeout, performance,
    window: { __faults: { note: (m) => faults.push(m) } },
    document: { hidden: false, getElementById: () => null, createElement: () => ({}) },
    p: { x: 0, z: 0, y: 0, heading: 0, riding: false },
    framesShown: 10, height: () => 0, valid: () => true, freeSpot: () => {}, faceOpen: () => {}, yaw: 0,
    addEventListener: () => {},
  };
  ctx.window.__regions = {};
  vm.createContext(ctx);
  vm.runInContext(read('src/game/arrival.js'), ctx);
  ctx.window.__areaBusy.push((x, z, peek) => { peeks.push(peek); return ++calls <= 2 ? 'city test-pack' : ''; });
  ctx.window.__areaBusy.push(() => { throw Error('boom'); });
  const tick = setInterval(() => ctx.framesShown++, 25);
  await ctx.window.__areaReady(() => {}, true);
  clearInterval(tick);
  ok('arrival settles when the word clears', calls > 2 && ctx.window.__arrivals.length === 1);
  ok('arrival asks without peek (it may start work)', peeks.length > 0 && peeks.every((v) => v === undefined));
  ok('a throwing still-loading check reaches the faults list', faults.some((m) => /boom/.test(m)), faults.join('; '));
  ok('arrival parts name the pack waited for', Object.keys(ctx.window.__arrivals[0].parts).some((k) => k === 'city test-pack'));
}

// --- stream.js: asking (peek) fetches nothing and calls nothing loading while inactive ---
{
  let fetches = 0;
  const ctx = {
    console, setTimeout, clearTimeout, performance,
    window: { __areaBusy: [], __detail: 0.5 },
    document: { hidden: false, addEventListener: () => {}, getElementById: () => null },
    basicOnly: false, safeView: false, portable: true,
    sessionStorage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    addEventListener: () => {},
    fetch: () => { fetches++; return Promise.reject(Error('no')); },
  };
  vm.createContext(ctx);
  vm.runInContext(read('src/render/stream.js') + '\n;globalThis.__ds = districtStream;', ctx);
  const busy = ctx.window.__areaBusy[0];
  ok('stream registers one area-busy check', typeof busy === 'function');
  ok('peek while inactive: nothing loading, nothing fetched', busy(0, 0, true) === undefined && fetches === 0);
  const st = ctx.__ds.stats();
  ok('stats say running/early/want/locked', 'running' in st && Array.isArray(st.early) && 'want' in st && 'lockedFor' in st, JSON.stringify(st));
}

// --- access.js fetch counting, lifted verbatim: the same file twice counts twice and ages ---
{
  const src = read('src/ui/access.js');
  const a = src.indexOf('{ const f0 = window.fetch');
  const b = src.indexOf('const onWay =', a);
  const end = src.indexOf('\n', b);
  ok('report fetch counter found in access.js', a >= 0 && b > a);
  const pending = [];
  const ctx = {
    console, performance,
    window: { fetch: () => new Promise((resolve, reject) => pending.push({ resolve, reject })) },
    files: { asked: 0, now: new Map(), bad: [] },
  };
  vm.createContext(ctx);
  vm.runInContext(src.slice(a, end) + '\n;globalThis.__onWay = onWay;', ctx);
  const p1 = ctx.window.fetch('regions/1_0_0_0.bin?v=30');
  const p2 = ctx.window.fetch('regions/1_0_0_0.bin?v=30');
  ok('same file twice counts twice', ctx.__onWay().length === 1 && /x2/.test(ctx.__onWay()[0]), ctx.__onWay().join(','));
  pending[0].resolve({ ok: true });
  await p1;
  ok('first copy landing does not clear the second', ctx.__onWay().length === 1 && !/x2/.test(ctx.__onWay()[0]), ctx.__onWay().join(','));
  const abort = Error('aborted'); abort.name = 'AbortError';
  pending[1].reject(abort);
  await p2.catch(() => {});
  ok('count returns to zero', ctx.__onWay().length === 0);
  ok('an aborted fetch is recorded, with its age', ctx.files.bad.length === 1 && /aborted after/.test(ctx.files.bad[0]), ctx.files.bad.join(','));
}

// --- regression guards on the source ---
const stream = read('src/render/stream.js'), access = read('src/ui/access.js'), arrival = read('src/game/arrival.js');
ok('city pack read has a whole-read limit and a 30 s warning', /whole=setTimeout/.test(stream) && /city pack slow/.test(stream));
ok('no pack is banned for the whole run (no until=Infinity)', !/until=[^;\n]*Infinity/.test(stream) && /lockedUntil=now\(\)\+60000/.test(stream));
ok('a stale load cannot clear a newer load', /if\(controller===ctl\)/.test(stream));
ok('extra bytes counted once per pack', /if\(!known\.has\(page\.id\)\)extra\+=page\.raw/.test(stream));
ok('reset clears extra/busy/pending/early', /busy=false;pending=null;running='';extra=0/.test(stream) && /dropAhead\(\)/.test(stream));
ok('report asks with peek', /f\(p\.x, p\.z, true\)/.test(access));
ok('slowest files split queued/waiting/coming', /'queued '/.test(access) && /'waiting '/.test(access) && /'coming '/.test(access));
ok('arrival does not warm/look round after the limit', /if \(rec\.late\)/.test(arrival) && /if \(!rec\.late\) await lookRound/.test(arrival));
for (const f of ['src/animals/gait.js', 'src/city/passage.js', 'src/city/avenue.js', 'src/engine/sites/baked.js',
  'src/engine/sites/stream.js', 'src/engine/sites/town-kit.js', 'src/game/flight.js', 'src/land/outskirts.js', 'src/land/roadways.js'])
  ok('peek honoured in ' + f, /peek/.test(read(f)));
for (const f of ['src/engine/materials.js', 'src/people/human.js', 'src/engine/porticoes.js', 'src/engine/moving.js',
  'src/game/bird.js', 'src/land/country.js', 'src/ui/ui2.js', 'src/ui/map.js', 'src/game/gear.js'])
  ok('picture failure is reported in ' + f, /picture not loaded/.test(read(f)));
ok('places retry instead of a silent catch', /loadPlaces\(tries \+ 1\)/.test(read('src/engine/main.js')));
ok('three stays r170 (no version bump of the library)', /r170/.test(read('AGENTS.md')));

console.log(fails ? fails + ' FAILURES' : 'all loading-fault checks passed');
process.exit(fails ? 1 : 0);

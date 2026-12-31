// Checks the build and the local server against the faults they used to die on:
//   node tools/test-build-serve.mjs
// No packages needed. Everything happens in a temporary folder; the real game/ is not touched.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';

const root = path.join(import.meta.dirname, '..');
let fails = 0;
const ok = (name, cond, extra = '') => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? '  ' + extra : '')); if (!cond) fails++; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'last-house-tools-'));
const put = (rel, text) => { const f = path.join(tmp, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };

// --- serve.mjs ---
put('game/index.html', 'hello game');
put('game/a.txt', 'a file');
put('game-old/secret.txt', 'must not be served');
fs.copyFileSync(path.join(root, 'serve.mjs'), path.join(tmp, 'serve.mjs'));
const port = 18765 + Math.floor(Math.random() * 500);
const server = spawn(process.execPath, [path.join(tmp, 'serve.mjs'), String(port)], { stdio: ['ignore', 'pipe', 'pipe'] });
try {
  await new Promise((resolve, reject) => { server.stdout.on('data', resolve); server.on('exit', () => reject(new Error('server exited early'))); setTimeout(reject, 5000); });
  const get = async (p) => { const r = await fetch(`http://127.0.0.1:${port}${p}`); return { status: r.status, body: await r.text() }; };
  ok('serve / is index.html', (await get('/')).body === 'hello game');
  ok('serve a plain file', (await get('/a.txt')).body === 'a file');
  ok('serve a malformed % escape is 400, not a crash', (await get('/%E0%A4%A')).status === 400);
  ok('serve still alive after the malformed request', (await get('/a.txt')).status === 200);
  ok('serve ../ to a sibling folder is refused', (await get('/../game-old/secret.txt')).status === 404);
  ok('serve encoded ../ to a sibling folder is refused', (await get('/%2e%2e%2fgame-old/secret.txt')).status === 404);
  ok('serve a missing file is 404', (await get('/nope.txt')).status === 404);
} finally { server.kill(); }

// --- make.mjs ---
const build = (files, srcs, extra = {}) => {
  const dir = fs.mkdtempSync(path.join(tmp, 'build-'));
  const w = (rel, text) => { const f = path.join(dir, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
  fs.copyFileSync(path.join(root, 'make.mjs'), path.join(dir, 'make.mjs'));
  w('files.json', JSON.stringify({ files }));
  w('store.json', '{}');
  for (const [rel, text] of Object.entries(srcs)) w('src/' + rel, text);
  for (const [rel, text] of Object.entries(extra)) w(rel, text);
  const r = spawnSync(process.execPath, [path.join(dir, 'make.mjs')], { encoding: 'utf8' });
  return { dir, status: r.status, out: (r.stdout || '') + (r.stderr || '') };
};
const page = (inner) => `<meta charset="utf-8"><html data-version="1">${inner}</html>`;

let r = build({ 'index.html': 'index.html', 'a.js': 'a.js' }, { 'index.html': page('<script src="a.js?v=1"></script>'), 'a.js': 'var a = 1;\n' });
ok('make a plain build works', r.status === 0 && fs.existsSync(path.join(r.dir, 'game/index.html')), r.out.trim().split('\n').pop());
ok('make stamps a hash on a.js', /a\.js\?v=[0-9a-f]{8}/.test(fs.readFileSync(path.join(r.dir, 'game/index.html'), 'utf8')));

r = build({ 'index.html': 'index.html', 'a.js': 'a.js' }, { 'index.html': page(''), 'a.js': '//@include b.js\n', 'b.js': '//@include a.js\n' });
ok('make an //@include cycle fails with its chain, not a stack overflow', r.status !== 0 && /@include cycle: a\.js -> b\.js -> a\.js/.test(r.out), r.out.trim().split('\n').filter(Boolean).pop());

r = build({ 'index.html': 'index.html', 'a.js': 'a.js' }, { 'index.html': page(''), 'a.js': '//@include missing.js\n' });
ok('make a missing //@include names the file and who included it', r.status !== 0 && /cannot read src\/missing\.js \(included from a\.js\)/.test(r.out));

r = build({ 'index.html': 'index.html' }, { 'index.html': page('<script src="three.min.js?v=1"></script>') });
ok('make a missing game/ file says the clone is incomplete', r.status !== 0 && /game\/three\.min\.js is missing/.test(r.out) && /incomplete/.test(r.out));

fs.rmSync(tmp, { recursive: true, force: true });
console.log(fails ? `${fails} FAILURES` : 'all build/serve checks passed');
process.exit(fails ? 1 : 0);

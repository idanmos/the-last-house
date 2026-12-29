// node make.mjs <source folder> <out folder>: the scripts and page of the game exactly as build.mjs makes them, without copying the assets. Compares with the live hashes.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import vm from 'node:vm';
const [root, out] = process.argv.slice(2).map((p) => path.resolve(p)), live = '/root/lh/live', src = (f) => fs.readFileSync(path.join(root, 'src', f), 'utf8');
const { files } = JSON.parse(fs.readFileSync(path.join(root, 'files.json'), 'utf8'));
const join = (f) => src(f).replace(/^\/\/@include (\S+)$/gm, (_, g) => join(g).replace(/\n$/, '')), made = {};
for (const [name, f] of Object.entries(files)) made[name] = f.endsWith('.json') ? '// Hebrew to English, used by lang.js\nwindow.__EN=' + JSON.stringify(JSON.parse(src(f))) + ';\n' : join(f);
for (const [name, s] of Object.entries(made)) if (name.endsWith('.js')) new vm.Script(s, { filename: name });
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex'), hash = (f) => sha(made[f] ?? fs.readFileSync(path.join(live, f))).slice(0, 8);
made['index.html'] = made['index.html'].replace(/((?:src|href)=["'])([\w./-]+\.(?:js|css))\?v=[\w.]+/g, (_, a, f) => `${a}${f}?v=${hash(f)}`);
const ids = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(path.join(root, 'store.json'), 'utf8'))).map(([f, v]) => [f, v.id]));
made['index.html'] = made['index.html'].replace('<meta charset="utf-8">', () => `<meta charset="utf-8"><script>window.__store=${JSON.stringify(ids)}</script>`);
let L = JSON.parse(fs.readFileSync('/root/lh/live-files.json', 'utf8')); L = Object.fromEntries((L.files || L).map((f) => [f.path, f.sha256]));
fs.rmSync(out, { recursive: true, force: true }); const changed = [];
for (const [n, s] of Object.entries(made)) { const p = path.join(out, n); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); if (L[n] !== sha(s)) changed.push(n); }
console.log('different from live:', changed.join(', ') || 'none');

// node make.mjs: builds the scripts and the page from src/ into game/. The pictures, models and sounds in game/ stay as they are.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import vm from 'node:vm';
const root = import.meta.dirname, out = path.join(root, 'game'), read = (f) => fs.readFileSync(path.join(root, f), 'utf8'), src = (f) => read('src/' + f);
const { files } = JSON.parse(read('files.json')), made = {}; // published name -> file in src/
const join = (f) => src(f).replace(/^\/\/@include (\S+)$/gm, (_, g) => join(g).replace(/\n$/, ''));
for (const [name, f] of Object.entries(files)) made[name] = f.endsWith('.json') ? '// Hebrew to English, used by lang.js\nwindow.__EN=' + JSON.stringify(JSON.parse(src(f))) + ';\n' : join(f);
for (const [name, s] of Object.entries(made)) if (name.endsWith('.js')) new vm.Script(s, { filename: name }); // a syntax error stops here
const hash = (f) => crypto.createHash('sha256').update(made[f] ?? fs.readFileSync(path.join(out, f))).digest('hex').slice(0, 8);
const ids = Object.fromEntries(Object.entries(JSON.parse(read('store.json'))).map(([f, v]) => [f, v.id])); // big data kept beside the published game
made['index.html'] = made['index.html'].replace(/((?:src|href)=["'])([\w./-]+\.(?:js|css))\?v=[\w.]+/g, (_, a, f) => `${a}${f}?v=${hash(f)}`)
  .replace('<meta charset="utf-8">', () => `<meta charset="utf-8"><script>window.__store=${JSON.stringify(ids)}</script>`);
for (const [name, s] of Object.entries(made)) { const to = path.join(out, name); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, s); }
console.log(`${Object.keys(made).length} files built into game/`);

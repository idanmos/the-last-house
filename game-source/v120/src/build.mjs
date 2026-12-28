// Builds the published game from src/ and assets/:   node build.mjs [output folder]      (default: dist)
//   src/     code by subject. A line "//@include x/y.js" is replaced by that file.
//   assets/  copied as it is.
// Script and style links in index.html get ?v=<hash of the file>, so a phone loads a new copy exactly when a file changed.
// --keep-versions leaves the links alone. --without=caesarea,masada leaves out baked sites, to stay within the host's 256 MiB.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import vm from 'node:vm'; import zlib from 'node:zlib';
const root = import.meta.dirname, args = process.argv.slice(2), out = path.resolve(args.find((a) => !a.startsWith('--')) || path.join(root, 'dist'));
const src = (f) => fs.readFileSync(path.join(root, 'src', f), 'utf8');
const { files } = JSON.parse(fs.readFileSync(path.join(root, 'files.json'), 'utf8')); // published name -> file in src/

const join = (f) => src(f).replace(/^\/\/@include (\S+)$/gm, (_, g) => join(g).replace(/\n$/, ''));
const made = {};
for (const [name, f] of Object.entries(files)) made[name] = f.endsWith('.json') ? '// Hebrew to English, used by lang.js\nwindow.__EN=' + JSON.stringify(JSON.parse(src(f))) + ';\n' : join(f);
for (const [name, s] of Object.entries(made)) if (name.endsWith('.js')) new vm.Script(s, { filename: name }); // a syntax error stops the build here

if (!args.includes('--keep-versions')) {
  const hash = (f) => crypto.createHash('sha256').update(made[f] ?? fs.readFileSync(path.join(root, 'assets', f))).digest('hex').slice(0, 8);
  made['index.html'] = made['index.html'].replace(/((?:src|href)=["'])([\w./-]+\.(?:js|css))\?v=[\w.]+/g, (_, a, f) => `${a}${f}?v=${hash(f)}`);
}
const assets = fs.realpathSync(path.join(root, 'assets')); // a linked assets folder is copied, never written through
if ((fs.existsSync(out) ? fs.realpathSync(out) : out).startsWith(assets)) { console.error('The output folder is inside assets'); process.exit(1); }
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(assets, out, { recursive: true, dereference: true });
for (const [name, s] of Object.entries(made)) { const to = path.join(out, name); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, s); }
// Big data lives in the artifact's asset store (1 GiB, beside the 256 MiB of a version). store.json: path -> { id, sha256 }.
// Those files stay out of the build, and the page gets the list as window.__store. --all-files keeps them in, for a local copy.
const store = JSON.parse(fs.readFileSync(path.join(root, 'store.json'), 'utf8')), ids = {};
if (!args.includes('--all-files')) {
  for (const [f, { id, sha256 }] of Object.entries(store)) {
    const at = path.join(out, f); if (!fs.existsSync(at)) continue;
    if (crypto.createHash('sha256').update(fs.readFileSync(at)).digest('hex') !== sha256) { console.error(`${f} changed since it was stored: upload it again and put the new id in store.json`); process.exit(1); }
    fs.rmSync(at); ids[f] = id;
  }
  const page = path.join(out, 'index.html'); fs.writeFileSync(page, fs.readFileSync(page, 'utf8').replace('<meta charset="utf-8">', () => `<meta charset="utf-8"><script>window.__store=${JSON.stringify(ids)}</script>`));
}
const without = (args.find((a) => a.startsWith('--without=')) || '').slice(10).split(',').filter(Boolean);
if (without.length) {
  for (const f of fs.readdirSync(path.join(out, 'baked'))) if (without.some((id) => f.startsWith(id))) fs.rmSync(path.join(out, 'baked', f));
  const list = path.join(out, 'land/sites.json'), d = JSON.parse(fs.readFileSync(list, 'utf8'));
  for (const s of d.sites) if (without.includes(s.id)) delete s.file;
  fs.writeFileSync(list, JSON.stringify(d));
  const page = path.join(out, 'index.html'); fs.writeFileSync(page, fs.readFileSync(page, 'utf8').replace('<html ', `<html data-later="${without}" `));
}
// the land: the tiles of a pack go into one compressed run (unpack() in land/terrain.js opens it)
const packs = path.join(out, 'land/packs');
for (const f of fs.readdirSync(packs)) {
  const t = Object.entries(JSON.parse(fs.readFileSync(path.join(packs, f), 'utf8'))), raw = t.filter(([, v]) => v[0] !== '=').map(([, v]) => Buffer.from(v, 'base64')); let i = 0;
  fs.writeFileSync(path.join(packs, f), JSON.stringify({ list: t.map(([k, v]) => [k, v[0] === '=' ? v : raw[i++].length]), z: zlib.deflateRawSync(Buffer.concat(raw), { level: 9, memLevel: 9 }).toString('base64') }));
}
const n = fs.readdirSync(out, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).length;
console.log(`${n} files in ${out}`); if (n > 512) { console.error('The host takes at most 512 files'); process.exit(1); }
const mb = fs.readdirSync(out, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).reduce((s, e) => s + fs.statSync(path.join(e.parentPath, e.name)).size, 0) / 1048576;
console.log(`${mb.toFixed(1)} MiB${mb > 256 ? ': the host takes at most 256' : ''}`);

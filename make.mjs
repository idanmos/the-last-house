// Builds the game:   node make.mjs              src/ -> game/, a plain folder that any web server can serve
//                    node make.mjs --artifact   the same, and dist-artifact/index.html: the page for the published claude.ai artifact, where big files come from its asset store
// Pictures, models and sounds live in game/ itself and are edited there. Only the files named in files.json are made from src/.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import vm from 'node:vm';
const root = import.meta.dirname, out = path.join(root, 'game'), read = (f) => fs.readFileSync(path.join(root, f), 'utf8'), src = (f) => read('src/' + f);
const { files } = JSON.parse(read('files.json')), store = JSON.parse(read('store.json')), made = {}; // published name -> file in src/; big file -> its id in the asset store
const join = (f, chain = []) => { // a line "//@include x/y.js" is replaced by that file
  if (chain.includes(f)) throw new Error(`//@include cycle: ${[...chain, f].join(' -> ')}`);
  let text;
  try { text = src(f); } catch (e) { throw new Error(`cannot read src/${f}` + (chain.length ? ` (included from ${chain[chain.length - 1]})` : '') + `: ${e.code || e.message}`); }
  return text.replace(/^\/\/@include (\S+)$/gm, (_, g) => join(g, [...chain, f]).replace(/\n$/, ''));
};
for (const [name, f] of Object.entries(files)) made[name] = f.endsWith('.json') ? '// Hebrew to English, used by lang.js\nwindow.__EN=' + JSON.stringify(JSON.parse(src(f))) + ';\n' : join(f);
for (const [name, s] of Object.entries(made)) if (name.endsWith('.js')) new vm.Script(s, { filename: name }); // a syntax error stops here
const hash = (f) => { // a file the build does not make (three.min.js, stars.js...) is hashed from game/; say so plainly when it is not there
  let data = made[f];
  if (data === undefined) {
    try { data = fs.readFileSync(path.join(out, f)); }
    catch { throw new Error(`game/${f} is missing, and the build does not make it. This clone is probably incomplete (sparse or partial): fetch game/ and build again.`); }
  }
  return crypto.createHash('sha256').update(data).digest('hex').slice(0, 8);
};
const page = made['index.html'].replace(/((?:src|href)=["'])([\w./-]+\.(?:js|css))\?v=[\w.]+/g, (_, a, f) => `${a}${f}?v=${hash(f)}`); // a phone fetches a new copy exactly when a file changed
// Optional recordings are absent from public checkouts. The hosted artifact
// supplies its own files, so only filter the local static build.
const beds = ['wind','birds','night','cicadas','water'].filter(name => fs.existsSync(path.join(out, 'amb_' + name + '.mp3')));
const withStore = (ids, available = null) => page.replace('<meta charset="utf-8">', () => `<meta charset="utf-8"><script>window.__ambientBeds=${JSON.stringify(available)};window.__store=${JSON.stringify(ids)}</script>`);
made['index.html'] = withStore({}, beds);
const write = (to, s) => { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, s); };
for (const [name, s] of Object.entries(made)) write(path.join(out, name), s);
if (process.argv.includes('--artifact')) write(path.join(root, 'dist-artifact/index.html'), withStore(Object.fromEntries(Object.entries(store).map(([f, v]) => [f, v.id]))));
const lost = Object.keys(store).filter((f) => !fs.existsSync(path.join(out, f)));
console.log(`version ${/data-version="(\d+)"/.exec(page)[1]}: ${Object.keys(made).length} files built into game/. Big data files here ${Object.keys(store).length - lost.length} of ${Object.keys(store).length}` + (lost.length ? '; missing: ' + lost.join(', ') : ''));

// Builds the published game from src/ and assets/:   node build.mjs [output folder]      (default: dist)
//   src/     code by subject. A line "//@include x/y.js" is replaced by that file.
//   assets/  copied as it is.
// Script and style links in index.html get ?v=<hash of the file>, so a phone loads a new copy exactly when a file changed.
// --keep-versions leaves the links alone.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import vm from 'node:vm';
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
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'assets'), out, { recursive: true });
for (const [name, s] of Object.entries(made)) { const to = path.join(out, name); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, s); }
const n = fs.readdirSync(out, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).length;
console.log(`${n} files in ${out}`); if (n > 512) { console.error('The host takes at most 512 files'); process.exit(1); }

// One-time move: takes the flat published game and splits it into the source tree. Kept so that a newer
// published version can be taken in again:  node tools/import.cjs <flat game folder>
// Every cut falls between whole statements, and the order never changes, so the build gives back the same bytes.
const fs = require('fs'), path = require('path'), ts = require(process.env.TS || '/opt/node22/lib/node_modules/typescript');
const from = path.resolve(process.argv[2]), root = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(from, f), 'utf8');
const write = (f, s) => { f = path.join(root, f); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const plan = JSON.parse(fs.readFileSync(path.join(__dirname, 'import-plan.json'), 'utf8'));

// the line (0-based) where a statement begins, with the comment lines that sit right above it
function startLine(L, src, n) {
  let a = src.getLineAndCharacterOfPosition(n.getStart()).line;
  while (a > 0 && /^\s*(\/\/|\/\*|\*)/.test(L[a - 1])) a--;
  return a;
}
const names = (n) => n.name ? [n.name.getText()] : n.declarationList ? n.declarationList.declarations.map((d) => d.name.getText()) : [n.getText().split('\n')[0]];
function find(list, key) {
  const hit = list.filter((n) => names(n).some((x) => x === key || (/\W/.test(key) && x.startsWith(key))));
  if (hit.length !== 1) throw Error(`"${key}" found ${hit.length} times`);
  return hit[0];
}
const check = (f, s) => { const d = ts.createSourceFile(f, s, 99, true, ts.ScriptKind.JS).parseDiagnostics; if (d.length) throw Error(f + ': ' + d[0].messageText); };

// 1. street.js: modules already marked by "// name.js" lines; the long ones are cut again at named declarations
function street() {
  const text = read('street.js'), L = text.split('\n'), src = ts.createSourceFile('s.js', text, 99, true, ts.ScriptKind.JS);
  const cuts = []; // [line, target file]
  L.forEach((l, i) => { const m = /^\/\/ ([\w-]+)\.js$/.exec(l); if (m) { const t = plan.street[m[1]]; if (!t) throw Error('no place for ' + m[1]); cuts.push([i, t]); } });
  for (const [key, t] of Object.entries(plan.streetCuts)) cuts.push([startLine(L, src, find(src.statements, key)), t]);
  cuts.sort((a, b) => a[0] - b[0]);
  const main = L.slice(0, cuts[0][0]);
  cuts.forEach(([a, t], i) => { const s = L.slice(a, cuts[i + 1]?.[0]).join('\n'); check(t, s); write('src/' + t, s + '\n'); main.push('//@include ' + t); });
  write('src/street.js', main.join('\n')); // the last file brings the last line end
}

// 2. three_engine.js: runs of whole statements move out of the two nested scopes; the main file keeps the order
function engine() {
  const text = read('three_engine.js'), L = text.split('\n'), src = ts.createSourceFile('e.js', text, 99, true, ts.ScriptKind.JS);
  const body = (n) => { let b; ts.forEachChild(n, function v(c) { if (!b) { if (ts.isBlock(c)) b = c; else ts.forEachChild(c, v); } }); return b.statements; };
  const outer = body(src.statements[0]), inner = body(find(outer, 'window.createThreeRenderer = '));
  const out = []; // [first line, line after, target]
  for (const [t, a, b, deep] of plan.engine) { const list = deep ? inner : outer; out.push([startLine(L, src, find(list, a)), startLine(L, src, find(list, b)), t]); }
  out.sort((x, y) => x[0] - y[0]);
  const main = []; let at = 0;
  for (const [a, b, t] of out) { if (a < at) throw Error('overlap at ' + t);
    let e = b; while (!L[e - 1].trim()) e--;                       // blank lines stay in the main file
    const s = L.slice(a, e).join('\n'); check(t, s); write('src/' + t, s + '\n');
    main.push(...L.slice(at, a), '//@include ' + t); at = e; }
  main.push(...L.slice(at)); write('src/engine/main.js', main.join('\n'));
}

// 3. the two longest functions: their steps move to files of their own, the function keeps the order.
//    A step shares the function's variables. "key#2" is the second match; no end key means the end of the function.
function steps() {
  for (const [file, name, ...parts] of plan.steps) {
    const f = path.join(root, 'src', file), text = fs.readFileSync(f, 'utf8'), L = text.split('\n'), src = ts.createSourceFile(f, text, 99, true, ts.ScriptKind.JS);
    const fn = find(src.statements, name), list = [...fn.body.statements], end = src.getLineAndCharacterOfPosition(fn.end).line;
    const line = (key) => { const [k, n] = key.split('#'); return startLine(L, src, n ? list.filter((x) => names(x).includes(k))[n - 1] : find(list, k)); };
    const main = []; let at = 0;
    parts.forEach(([t, key], i) => {
      const a = line(key); let e = parts[i + 1] ? line(parts[i + 1][1]) : end; if (a < at) throw Error('overlap at ' + t);
      while (!L[e - 1].trim()) e--;                     // blank lines stay in the main file
      const s = L.slice(a, e).join('\n'); check(t, s); write('src/' + t, s + '\n');
      main.push(...L.slice(at, a), '//@include ' + t); at = e; });
    fs.writeFileSync(f, main.concat(L.slice(at)).join('\n'));
  }
}

// 4. English texts: one line per text
function english() {
  const m = /^(\/\/.*\n)window\.__EN=(\{.*\});\n$/s.exec(read('lang_en.js'));
  write('src/content/english.json', JSON.stringify(JSON.parse(m[2]), null, 1) + '\n');
}

fs.rmSync(path.join(root, 'src'), { recursive: true, force: true }); fs.rmSync(path.join(root, 'assets'), { recursive: true, force: true });
street(); engine(); steps(); english();
const special = new Set(['street.js', 'three_engine.js', 'lang_en.js']);
const all = fs.readdirSync(from, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.relative(from, path.join(e.parentPath, e.name)));
const packed = fs.existsSync(path.join(from, 'land/packs')); // once the land is in packs, left-over chunks are not taken in
for (const f of all) { if (special.has(f) || f.endsWith('.orig') || (packed && f.startsWith('land/chunks'))) continue;
  const t = plan.files[f]; const to = path.join(root, t ? 'src/' + t : 'assets/' + f);
  if (/\.(js|css|html)$/.test(f) && !t && !plan.data.includes(f)) throw Error('no place in the plan for ' + f);
  fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(from, f), to); }
const files = Object.fromEntries(Object.entries({ ...plan.files, 'street.js': 'street.js', 'three_engine.js': 'engine/main.js', 'lang_en.js': 'content/english.json' })
  .filter(([, t]) => fs.existsSync(path.join(root, 'src', t))).sort());
fs.writeFileSync(path.join(root, 'files.json'), JSON.stringify({ files }, null, 1) + '\n');
console.log(all.length + ' files taken in');

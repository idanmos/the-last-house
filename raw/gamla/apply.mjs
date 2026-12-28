// Puts this Gamla into a game tree (made for v116 or later):   node apply.mjs <game folder>     Running it twice does no harm.
import fs from 'node:fs'; import path from 'node:path';
const here = import.meta.dirname, game = path.resolve(process.argv[2]);
function edit(file, pairs) { const f = path.join(game, file); let s = fs.readFileSync(f, 'utf8'); for (const [a, b] of pairs) { if (s.includes(b)) continue; if (s.split(a).length !== 2) throw new Error(`${file}: the place to change was not found once: ${a.slice(0, 60)}`); s = s.replace(a, () => b); } fs.writeFileSync(f, s); }
// the street's textures are loaded once and shared with towns that lay their own stones
edit('src/city/avenue.js', [['  async function textures() {', "  let surf = null; const textures = () => surf ||= loadTextures().catch((e) => { surf = null; throw e; }); // once, also for towns that lay their own stones (stone-town-page.js)\n  A.surfaces = () => { THREE = window.THREE; return textures().then(() => U); };\n  async function loadTextures() {"]]);
// far terrace lines on the Golan are dark like basalt
edit('src/land/wild.js', [['{ float yy = (P.y +', '{ float gol = smoothstep(36000.0, 38500.0, P.z) * smoothstep(101500.0, 103500.0, P.x), yy = (P.y +'], ['base = mix(base, vec3(0.40, 0.355, 0.27) * (0.75 + 0.5 * sm), k * 0.75 *', 'base = mix(base, mix(vec3(0.40, 0.355, 0.27), vec3(0.15, 0.135, 0.118), gol) * (0.75 + 0.5 * sm), k * mix(0.75, 0.55, gol) *']]);
const list = 'assets/land/sites.json', sites = path.join(game, list); fs.writeFileSync(sites, fs.readFileSync(sites, 'utf8').replace(/"gamla\.js\?v=\d+"/, '"gamla.js?v=2"'));
for (const f of ['gamla.js', 'stone-town-worker.js', 'stone-town-page.js']) fs.copyFileSync(path.join(here, 'files/src/engine/sites', f), path.join(game, 'src/engine/sites', f));
fs.copyFileSync(path.join(here, 'files/assets/gamla.txt'), path.join(game, 'assets/gamla.txt'));
fs.rmSync(path.join(game, 'src/engine/sites/gamla-page.js'), { force: true }); // now stone-town-page.js
console.log('Gamla is in. Raise sites.json?v= in src/land/terrain.js together with the release number.');

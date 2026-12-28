// One-time move, after import.cjs: joins the 170 small land files into 6x6-tile packs, shifted by 3 tiles
// so that everything round Jerusalem sits in one pack (one download at the start instead of four).
import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..'), land = path.join(root, 'assets/land'), SIDE = 6, SHIFT = 3, packs = {};
for (const f of fs.readdirSync(land + '/chunks')) for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(`${land}/chunks/${f}`, 'utf8')))) {
  const [x, z] = k.split('_').map((n) => Math.floor((+n + SHIFT) / SIDE)); (packs[x + '_' + z] ??= {})[k] = v; }
fs.rmSync(land + '/chunks', { recursive: true }); fs.mkdirSync(land + '/packs');
for (const [k, p] of Object.entries(packs)) fs.writeFileSync(`${land}/packs/${k}.json`, JSON.stringify(p));
const meta = JSON.parse(fs.readFileSync(land + '/meta.json', 'utf8'));
meta.chunk = { tiles_per_side: SIDE, shift: SHIFT, file: 'packs/{cx}_{cz}.json', key: 'cx=floor((ix+3)/6), cz=floor((iz+3)/6); JSON object "ix_iz" -> tile base64' };
fs.writeFileSync(land + '/meta.json', JSON.stringify(meta, null, 1));
const file = root + '/src/land/terrain.js'; let s = fs.readFileSync(file, 'utf8');
const swap = (a, b) => { if (s.split(a).length !== 2) throw Error('expected once: ' + a); s = s.replace(a, () => b); };
swap('CH = meta.chunk.tiles_per_side;', 'CH = meta.chunk.tiles_per_side, packOf = (i) => Math.floor((i + meta.chunk.shift) / CH);');
swap("J('meta.json')", "J('meta.json?v=2')"); // a phone must not mix the old list with the new packs
swap('J(`chunks/${k}.json`)', 'J(`packs/${k}.json`)');
swap('chunk(Math.floor(ix / CH), Math.floor(iz / CH))', 'chunk(packOf(ix), packOf(iz))');
swap('Math.abs(cx - Math.floor(ix / CH)), Math.abs(cz - Math.floor(iz / CH))', 'Math.abs(cx - packOf(ix)), Math.abs(cz - packOf(iz))');
fs.writeFileSync(file, s); console.log(Object.keys(packs).length + ' land packs');

// What to publish:   node tools/changed.mjs <live-sha256.json> [built folder]
// Compares the built game with the hashes of the live files ({"path": "sha256"}) and prints the files that differ.
// The shared folder adds a label to pictures and sounds, so those always look changed. They are listed apart: publish one only if you replaced it.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const [live, out = path.join(import.meta.dirname, '../dist')] = process.argv.slice(2), was = JSON.parse(fs.readFileSync(live, 'utf8'));
const now = fs.readdirSync(out, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.relative(out, path.join(e.parentPath, e.name))).sort();
const diff = now.filter((f) => crypto.createHash('sha256').update(fs.readFileSync(path.join(out, f))).digest('hex') !== was[f]);
const media = (f) => /\.(png|jpe?g|webp|svg|mp3|wav|ttf|woff2)$/.test(f);
console.log('Publish:\n  ' + (diff.filter((f) => !media(f)).join('\n  ') || 'nothing'));
console.log('Media that differ, check by hand: ' + diff.filter(media).length + (diff.filter((f) => media(f) && !was[f]).map((f) => '\n  new: ' + f).join('')));
console.log('Live but not in the build: ' + (Object.keys(was).filter((f) => !now.includes(f)).join(', ') || 'none'));

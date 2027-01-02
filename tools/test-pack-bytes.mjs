import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
let largest = 0;
const decode = runInNewContext('Uint8Array.fromBase64 = undefined;\n' +
  read('src/shared/pack-bytes.js') + '\npackBytes', {
  atob(s) { largest = Math.max(largest, s.length); return atob(s); }
});
function check(s) {
  assert.deepEqual(Buffer.from(decode(s)), Buffer.from(s, 'base64'));
}
for (const n of [0, 1, 2, 3, 49151, 49152, 49153, 98307]) {
  const s = Buffer.alloc(n, 253).toString('base64');
  check(s);
  check(s.replace(/=+$/, '').replace(/.{77}/g, '$&\r\n'));
}
for (const bad of ['a', 'AA=A', 'AA=='.repeat(16385), '??']) assert.throws(() => decode(bad));
const wild = read('game/wild.pack.txt');
check(wild.slice(wild.indexOf('\n') + 1));
const files = readdirSync(new URL('../game/land/packs/', import.meta.url)).filter(f => f.endsWith('.json'));
for (const file of files) check(JSON.parse(read('game/land/packs/' + file)).z);
assert.ok(largest <= 65536);
console.log('PASS landscape and', files.length, 'terrain packs. Largest atob input:', largest);

// A delayed terrain response after fast travel must not build a distant tile.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const src = readFileSync(new URL('../src/land/terrain.js', import.meta.url), 'utf8');
const section = (start, end) => src.slice(src.indexOf(start), src.indexOf(end, src.indexOf(start)));
const pending = [], built = [], tiles = new Map();
const update = runInNewContext(section('  function load(ix, iz)', '  let last =') +
  section('  function update(gx, gz, radius', '  function heightAt(gx, gz)') + '\nupdate', {
  meta: { ix: [-10, 10], iz: [-10, 10] }, tiles, chunks: new Map(), T: 1,
  updateNear() {}, updateRocks() {}, wild: null, last: '', toData: (x,z) => [x,z],
  packOf: x => x, chunk: () => new Promise(resolve => pending.push(resolve)),
  patches: [], dec: h => h, hole: false, grp: { add() {} }, nearDirty: false,
  tileMesh(x,z) { built.push([x,z]); return { geometry: { attributes: { normal: { array: [] } } } }; },
  vegFor: () => ({}), trunks() {}, console
});
update(0, 0, 0);
update(5, 0, 0);
assert.equal(tiles.has('0_0'), false);
pending[0]({ '0_0': [1] });
await new Promise(setImmediate);
assert.deepEqual(built, []);
pending[1]({ '5_0': [2] });
await new Promise(setImmediate);
assert.deepEqual(built, [[5,0]]);
assert.ok(tiles.get('5_0').veg);
console.log('PASS only the current terrain was built after fast travel');

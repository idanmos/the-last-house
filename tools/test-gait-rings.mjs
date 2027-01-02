// Check both interpolation endpoints, including the reversal and wrap to zero.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source = readFileSync(new URL('../src/animals/gait.js', import.meta.url), 'utf8');
const {N, LOOKS, SAVED, logicalFrame, ringBase} = new Function(
  source.slice(source.indexOf('const N ='), source.indexOf('const kinds =')) +
  'return {N, LOOKS, SAVED, logicalFrame, ringBase};')();
assert.equal(N % 2, 0);
let checked = 0;
for (const {states} of Object.values(LOOKS)) {
  assert.equal(states[0][1], 0);
  const packed = Array.from({length: states.length * N - SAVED}, (_, i) => logicalFrame(i));
  for (let s = 0; s < states.length; s++) {
    for (let i = 0; i < N; i++) {
      for (const k of [i, (i + 1) % N]) {
        const base = ringBase(s);
        const frame = packed[base + (base ? k : Math.min(k, N - k))];
        assert.equal(Math.floor(frame / N), s);
        if (s) assert.equal(frame % N, k);
        else assert.ok(Math.abs(Math.cos(2*Math.PI*k/N) - Math.cos(2*Math.PI*frame/N)) < 1e-14);
        checked++;
      }
    }
  }
}
console.log('PASS', checked, 'pose samples across standing, riding and cargo rings');

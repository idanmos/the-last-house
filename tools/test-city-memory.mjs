// Exercise the real gzip reader and city decoder with the shipping start pack.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
const file = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const stream = file('src/render/stream.js');
const source = stream.slice(stream.indexOf(' async function read('),stream.indexOf(' function mips('));
const compressed = Buffer.from(file('game/regions/start.bin.txt'),'base64');
const raw = gunzipSync(compressed);
for(const legacy of [false,true]){
  const {read,decode} = runInNewContext((legacy?'ArrayBuffer.prototype.transferToFixedLength=undefined;':'')+
    'const MiB=1048576; function check(ok){if(!ok)throw Error("bad pack")}'+source+';({read,decode})',{
      fetch: async()=>new Response(compressed), now: Date.now, clearTimeout,setTimeout,DecompressionStream,
      min:Math.min,max:Math.max,hypot:Math.hypot,TextDecoder,spatialRuns(){}
    });
  const entry = await read('start',new AbortController(),16*1048576,true);
  assert.deepEqual(Buffer.from(entry),raw);
  // A nonzero offset forces the ordinary separate-allocation decoder.
  const reference = new Uint8Array(raw.length+1).subarray(1);
  reference.set(raw);
  const expected = decode(reference,'start');
  const actual = decode(entry,'start');
  assert.equal(actual.parts[0].bytes.buffer,entry.buffer);
  assert.notEqual(expected.parts[0].bytes.buffer,reference.buffer);
  assert.equal(actual.parts.length,expected.parts.length);
  for(const [i,part] of actual.parts.entries())assert.deepEqual(part.bytes,expected.parts[i].bytes);
  console.log('PASS',legacy?'legacy':'current',actual.parts.length,'city cells, avoided',expected.size,'bytes');
}

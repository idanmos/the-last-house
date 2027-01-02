import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {gunzipSync} from 'node:zlib';

const boot=readFileSync('game/boot.js','utf8');
for(const streaming of [false,true]){
  const requests=[];
  const window={fetch:async url=>{
    requests.push(url);
    if(url.startsWith('regions/b')) return new Response('1_0_0_0\tAQIDBA==\n');
    if(url.startsWith('regions/start.bin')) return new Response(readFileSync('game/regions/start.bin.txt'));
    return new Response(null,{status:404});
  }};
  runInNewContext(boot,{
    window,document:{getElementById:()=>({})},location:{search:'?safe=1',hash:''},
    navigator:{userAgent:'Android'},addEventListener(){},setTimeout(){},
    URLSearchParams,Response,DecompressionStream,AbortController,atob,DOMException,
    ReadableStream:streaming?ReadableStream:undefined
  });
  const r=await window.fetch('regions/start.bin?v=30');
  assert.equal(r.ok,true);
  const expected=gunzipSync(Buffer.from(readFileSync('game/regions/start.bin.txt','utf8'),'base64'));
  const unzipped=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  assert.ok(expected.equals(Buffer.from(unzipped)));
  assert.equal(requests.filter(u=>u.includes('start.bin')).length,1);
  const piece=await window.fetch('regions/1_0_0_0.bin');
  assert.deepEqual([...new Uint8Array(await piece.arrayBuffer())],[1,2,3,4]);
  assert.equal((await window.fetch('regions/1_0_0_1.bin')).status,404);
  const ctl=new AbortController();
  ctl.abort();
  await assert.rejects(window.fetch('regions/1_0_0_0.bin',{signal:ctl.signal}),{name:'AbortError'});
}
console.log('PASS city pack decompression, prefetch reuse, bundled reads, missing and aborted requests');

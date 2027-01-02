// Check the built boot script with different devices, without fetching assets.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
const boot = readFileSync(new URL('../game/boot.js',import.meta.url),'utf8');
for (const [renderer,ua,search,compat,stream] of [
  ['Apple GPU','iPhone','',false,true],
  ['Adreno','Android','',false,true],
  ['Intel','Desktop','',false,false],
  ['','Desktop','',false,false],
  ['SwiftShader','Desktop','',true,true],
  ['llvmpipe','Desktop','?gpu=1',false,false],
  ['Intel','Desktop','?packs=1',false,true],
  ['Intel','Desktop','?safe=1',true,true],
  ['Intel','Desktop','?lite=1',true,true]
]) {
  const calls = [];
  const gl = {getExtension:()=>({loseContext(){}}),getParameter:()=>renderer};
  const window = {fetch:url=>{calls.push(url);return new Promise(()=>{})}};
  runInNewContext(boot,{
    window,document:{getElementById:()=>({}),createElement:()=>({getContext:()=>gl})},
    location:{search,hash:''},navigator:{userAgent:ua},addEventListener(){},setTimeout(){},
    URLSearchParams,Response,DecompressionStream,AbortController
  });
  assert.equal(window.houseLaunch.compatibility,compat);
  assert.equal(window.houseLaunch.stream,stream);
  assert.equal(calls.length,stream?2:0);
}
console.log('PASS launch modes and prefetch policy');

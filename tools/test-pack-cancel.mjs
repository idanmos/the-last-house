import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
const boot=readFileSync('game/boot.js','utf8');
const pending=[];
const window={fetch:(url,{signal})=>new Promise((resolve,reject)=>{
  pending.push({url,signal,resolve});
  signal.addEventListener('abort',()=>reject(signal.reason));
})};
runInNewContext(boot,{
  window,document:{getElementById:()=>({})},location:{search:'?safe=1',hash:''},
  navigator:{userAgent:'Android'},addEventListener(){},setTimeout(){},
  URLSearchParams,Response,DecompressionStream,AbortController,atob,DOMException,ReadableStream
});
function get(id){
 const ctl=new AbortController();
 const promise=window.fetch('regions/'+id+'.bin',{signal:ctl.signal});
 return {promise,async abort(){
   ctl.abort();
   await assert.rejects(promise,{name:'AbortError'});
 }};
}
assert.equal(pending.length,2);
await get('start').abort();
assert.equal(pending[0].signal.aborted,true);
assert.equal(pending.length,2);
const a=get('1_0_0_0'),b=get('1_0_0_1');
assert.equal(pending.length,3);
await a.abort();
assert.equal(pending[2].signal.aborted,false);
pending[2].resolve(new Response('1_0_0_1\tAQI='));
assert.deepEqual([...new Uint8Array(await (await b.promise).arrayBuffer())],[1,2]);
const c=get('1_3_0_0');
const stop=c.abort();
const retry=get('1_3_0_0');
await stop;
assert.equal(pending[3].signal.aborted,true);
assert.equal(pending.length,5);
pending[4].resolve(new Response('1_3_0_0\tAg=='));
assert.equal((await retry.promise).ok,true);
assert.equal((await get('1_3_0_0').promise).ok,true);
assert.equal(pending.length,5);
console.log('PASS prefetch abort, shared readers and immediate retry after last cancellation');

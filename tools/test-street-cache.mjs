import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const source=readFileSync(new URL('../src/city/avenue.js',import.meta.url),'utf8');
const calls=[], timers=[];
let reads=0, fail=false;
const fetch=async url=>{
  calls.push(url);
  if(fail) return new Response(null,{status:503});
  const response=new Response('first\nsecond');
  const text=response.text.bind(response);
  response.text=()=>{reads++;return text()};
  return response;
};
const {get,readStreet,texts}=new Function('fetch','setTimeout','clearTimeout',
  source.slice(source.indexOf('  const texts ='),source.indexOf('  const jobs ='))+
  'return {get,readStreet,texts}')(fetch,(fn,ms)=>{if(ms===15000)timers.push(fn)},()=>{});
const url='street/half1.txt?v=1';
await readStreet(url,true);
assert.equal(reads,0);
assert.equal(texts.size,0);
assert.equal(await get('street/base.txt'),'first\nsecond');
assert.equal(texts.size,0);
const a=get(url);
assert.equal(a,get(url));
assert.equal(await a,'first\nsecond');
assert.equal(calls.length,3);
timers.shift()();
assert.equal(texts.size,0);
fail=true;
await assert.rejects(get(url),/503/);
assert.equal(texts.size,0);
fail=false;
assert.equal(await get(url),'first\nsecond');
console.log('PASS street prefetch, single use files, sharing, expiry and retry');

import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync('src/game/mounts.js','utf8');
const make=new Function('p','toast',`const R={loose:[]};let plan;
${src.slice(src.indexOf('R.approaching ='),src.indexOf('R.call ='))}
${src.slice(src.indexOf('const leave ='),src.indexOf('function on()'))}
return {R,start(a){plan={a};R.loose.push(a)}}`);
for(const mount of ['horse','camel','donkey']){
  const p={x:0,z:0,riding:false},messages=[];
  const {R,start}=make(p,s=>messages.push(s));
  const animal={x:3,z:2,mount};
  start(animal);
  assert.equal(R.approaching(),animal);
  assert.equal(R.cancelCall({...animal}),false);
  p.riding=true;
  assert.equal(R.cancelCall(animal),false);
  p.riding=false;
  assert.equal(R.cancelCall(animal),true);
  assert.equal(R.cancelCall(animal),false);
  assert.equal(R.approaching(),null);
  assert.equal(R.loose.length,1);
  assert.ok(animal.off>0);
  assert.equal(messages.length,1);
}
console.log('PASS cancel calls once, animal departure and stale selections');

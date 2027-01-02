// Compare identical paths through a repeatable market fixture with a full scan.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const source=readFileSync(new URL('../src/shared/way.js',import.meta.url),'utf8');
function world(full) {
  const window={};
  const code=full?source.replace('const list = localLayers(x, z, r);','const list = layerList || (layerList = [...layers.values()]);'):source;
  if(full) assert.notEqual(code,source);
  new Function('window','time',code)(window,0);
  const w=window.__way;
  for(let i=-10;i<=10;i++) for(let j=-8;j<=8;j++){
    w.things(i+':'+j,Array.from({length:8},(_,n)=>({
      shape:w.disc(.4), x:i*16+n, y:0, z:j*16+n%3
    })));
  }
  return w;
}
const full=world(true), local=world(false);
const path=Array.from({length:60000},(_,i)=>[(i%200)*.18-33,Math.floor(i/200)%16-1,0,.35]);
function replay(w){
  const out=new Float64Array(path.length);
  for(let i=0;i<path.length;i++){
    const [x,z,y,r]=path[i];
    out[i]=w.depth(x,z,y,r);
  }
  return out;
}
const expected=replay(full);
assert.ok(expected.some(v=>v>0)&&expected.some(v=>v===0));
assert.deepEqual(replay(local),expected);
for(const w of [local,full]){
  assert.equal(w.thing(31.99,8,0,.4),false);
  w.things('edge',[{shape:w.disc(.3),x:32.2,y:0,z:8}],true);
  assert.equal(w.thing(31.99,8,0,.4),true);
  assert.ok(w.depth(29,8,0,3.1)>0);
  const person={x:-32.1,z:8,y:0};
  w.people('standing',[person]);
  assert.ok(w.thing(-31.99,8,0,.3));
  person.woke=true;
  assert.equal(w.thing(-31.99,8,0,.3),false);
  w.people('standing',null);
  w.things('edge',null,true);
  assert.equal(w.thing(31.99,8,0,.4),false);
}
for(const w of [full,local]){
  const samples=[];
  for(let i=0;i<7;i++){
    const t=performance.now(), out=replay(w);
    samples.push(performance.now()-t);
    assert.deepEqual(out,expected);
  }
  console.log(w===full?'Full scan':'Indexed',samples.sort((a,b)=>a-b)[3].toFixed(1),'ms for 60000 checks');
}

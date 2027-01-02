import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const code=readFileSync(process.argv[2]||'src/game/pace.js','utf8');
const version=Number(/V:(\d+)/.exec(code)[1]);
function setup(saved, renderer=''){
  const w={houseLaunch:{renderer}};
  const storage={getItem:()=>JSON.stringify({v:version,...saved}),setItem(){}};
  const doc={querySelector:()=>null};
  const pace=new Function('window','document','localStorage','portable','clamp','min','max',code+';return resPace')(
    w,doc,storage,true,(v,a,b)=>Math.min(b,Math.max(a,v)),Math.min,Math.max);
  return {w,pace};
}
for(const saved of [{s:null,d:.4},{s:1,d:'bad'},{d:.5},{s:1,d:.4,cap:['bad',null]}]){
  const {pace,w}=setup(saved);
  assert.ok([pace.scale,w.__detail,pace.top,pace.dTop].every(Number.isFinite));
}
for(const [trial,expected] of [[30,.84],[22,.64]]){
  const {pace}=setup({},'Adreno (TM) 640');
  for(let i=0;i<45;i++)pace.add(30);
  assert.equal(pace.trying,true);
  for(let i=0;i<65;i++)pace.add(trial);
  assert.equal(pace.scale,expected);
}
for(const saved of [{},{s:1.2,d:.5,aim:30}]){
  const {pace,w}=setup(saved);
  const cost=()=>20+14*pace.scale**2+10*w.__detail;
  for(let t=0;t<90000;){const ms=cost();pace.add(ms);t+=ms;}
  assert.equal(pace.held,true);
  assert.ok(cost()<=34.5,'weak simulated phone still above budget '+cost());
}
console.log('PASS corrupt settings, resolution probe and weak phone pacing');

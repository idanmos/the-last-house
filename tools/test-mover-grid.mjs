// Replay a repeatable crowd with riders, elevation changes and fast travel.
// Optional argument: an older way.js to compare against the current results.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const src=readFileSync(new URL('../src/shared/way.js',import.meta.url),'utf8');
function run(code){
  const w={};
  const tick=new Function('window','let time=0;'+code+'\nreturn t=>time=t')(w);
  const way=w.__way;
  const actors=Array.from({length:600},(_,id)=>({id,x:0,y:id%7===1?3:0,z:0}));
  const contacts=[],records=new Set();
  let step=0;
  way.movers('crowd',add=>{
    for(const a of actors) add(a,a.id%10===0 && step%4===1?.48:.23,a.id%31===0?[-.7,0,.7]:null,step*.2);
  });
  let ms=0;
  for(;step<240;step++){
    tick(step);
    const shift=step%40===0?step*500:0;
    for(const a of actors){
      a.x=shift+a.id%30+step*.02;
      a.z=Math.floor(a.id/30)-10;
    }
    const start=performance.now();
    way.gather();
    ms+=performance.now()-start;
    for(let j=0;j<30;j++){
      const x=shift+j+step*.02;
      way.near(x,0,0,.75,null,(v,d)=>{
        assert.ok(Math.abs(v.o.x+v.dx-x)<1.24 && v.o.y===0);
        contacts.push([step,j,v.o.id,d]);
        records.add(v);
      });
    }
  }
  way.movers('crowd',null);
  tick(step);
  assert.equal(way.bodies(10,0,0,1,null),0);
  console.log(contacts.length,'contacts,',records.size,'unique records,',ms.toFixed(1),'ms gathering');
  assert.ok(contacts.length>5000);
  return {contacts,count:records.size};
}
const current=run(src);
assert.ok(current.count<current.contacts.length/2);
if(process.argv[2]) assert.deepEqual(current.contacts,run(readFileSync(process.argv[2],'utf8')).contacts);

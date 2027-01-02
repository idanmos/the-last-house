import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=f=>readFileSync(f,'utf8');
const stories=read('src/story/stories.js');
const episode=stories.slice(stories.indexOf("{ id: 'net'"),stories.indexOf("{ id: 'flock'")).trim().slice(0,-1);
const missions=read('src/story/missions.js');
const w={};
new Function('window',read('game/three.min.js'))(w);
const T=w.THREE;
const mesh=missions.slice(missions.indexOf('let mats ='),missions.indexOf('  function prop('));
const build=new Function('THREE',mesh+';return build.fishnet;')(T);
for(const choice of [0,1,2]){
  const actions=[],changes=[],done={};
  const rack=new T.Group();build(rack);
  const patch=rack.getObjectByName('repair');
  assert.equal(patch.visible,false);
  const env={
    done,spot:()=>({at:[0,1,2,3].map(x=>({x,z:0}))}),npc:(_,role,data)=>data,
    prop:()=>rack,meet:async(n,l,f)=>f(n),tell:()=>true,
    doAt:async(l,verb)=>actions.push(verb),choose:()=>choice,
    P:{pay:n=>changes.push(['coins',n]),add:(k,n)=>changes.push([k,n]),rep:(k,n)=>changes.push([k,n])}
  };
  const story=new Function(...Object.keys(env),'return ('+episode+');')(...Object.values(env));
  done.net=await story.play();
  assert.ok(patch.visible);
  assert.deepEqual(actions,['בדיקה','קשירה']);
  assert.match(done.net,[/לבדו/,/לבעליה/,/יחד/][choice]);
  assert.ok(changes.some(([k,n])=>k==='people'&&n===[-2,4,7][choice]));
  assert.equal(changes.some(([k])=>k==='coins'),choice===0);
  const before=changes.length;
  await story.play();
  assert.equal(changes.length,before);
}
console.log('PASS real net geometry, all three outcomes and no repeat item rewards');

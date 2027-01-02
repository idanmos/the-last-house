// Run in bench/ with a fresh save. Walk straight to the quest markers
// and operate the real dialogue and hold-to-repair controls.
const assert=require('node:assert/strict');
(async()=>{
  const B=await require('./bench.js')({phone:true,fake:true,hash:'',search:'?story=net'});
  const M=window.__mission;
  await B.go(150000,()=>M?.story?.id==='net'&&!window.__arriving);
  B.say('arrival',M?.story?.id,p.x,p.z,M?.label,B.errs.slice(0,2));
  assert.equal(M?.story?.id,'net');
  let patch,held=false,last='',previous=null;
  const button=B.d.getElementById('mAct');
  const release=()=>{if(held)window.dispatchEvent(new window.Event('pointerup'));held=false};
  for(let frame=0;frame<1000&&M.on;frame++){
    if(M.prompt!==previous){release();previous=M.prompt;}
    if(M.label!==last){last=M.label;B.say(last)}
    patch ||= M.props.map(o=>o.getObjectByName('repair')).find(Boolean);
    if(M.mark&&!speaking){
      p.x=M.mark.x;p.z=M.mark.z;p.y=height(p.x,p.z,p.y);p.pace=0;
    }
    if(speaking){
      release();
      const buttons=B.d.querySelectorAll('#responses button');
      if(buttons.length)buttons[buttons.length-1].click();
    }else if(!button.hidden){
      if(!held)button.dispatchEvent(new window.Event('pointerdown'));
      held=true;
    }else release();
    await B.frame();
  }
  release();
  await B.frame();
  assert.equal(M.on,false);
  assert.ok(patch?.visible);
  assert.match(window.__stories.done().net,/יחד/);
  assert.equal(JSON.parse(localStorage.getItem('house.stories')).net,window.__stories.done().net);
  assert.equal(M.props.length,0);
  assert.deepEqual(B.errs,[]);
  B.say('PASS net repair, joint fishing, journal, save and cleanup');
  process.exit(0);
})().catch(e=>{process.stderr.write(String(e.stack));process.exit(1)});

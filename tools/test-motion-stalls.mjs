import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const code=readFileSync(process.argv[2]||'src/game/loop.js','utf8');
const section=code.slice(code.indexOf('function advanceSimulation'),code.indexOf("document.addEventListener('visibilitychange'"));
function scenario(portable) {
  let clock=1000;
  const doc={hidden:false};
  const step=new Function('portable','performance','document',`
    const SIM_H=portable?1/30:1/60;
    let simMark=1000, simAcc=0, gliding=[], time=0, garrisonFrame=0, steps=0, interpolations=0;
    const p={}, panel={}, window={}, clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
    function rememberStep(){interpolations++}
    function move(){steps++}
    const noop=()=>{},backToStep=noop,fordCheck=noop,walkers=noop,ghostStep=noop,beastsStep=noop,
      flockStep=noop,animalCalls=noop,updateTour=noop,garrisonTick=noop,flockTick=noop,banditTick=noop,
      villageFolk=noop,villageLife=noop,tickSeal=noop,updateJourney=noop,showBetween=noop;
    ${section}
    return ()=>{steps=interpolations=0;advanceSimulation();return {steps,interpolations,time,simAcc}};
  `)(portable,{now:()=>clock},doc);
  return (dt,hidden=false)=>{clock+=dt;doc.hidden=hidden;return step()};
}
for(const mobile of [true,false]){
  const period=mobile?1/30:1/60;
  for(const hz of [15,30,60,90,120]){
    const advance=scenario(mobile);
    let sample;
    for(let i=0;i<3*hz;i++)sample=advance(1000/hz);
    assert.ok(Math.abs(sample.time-3)<period+1e-6);
  }
  const advance=scenario(mobile);
  advance(12);
  const stall=advance(800);
  assert.equal(stall.steps,mobile?3:6);
  assert.equal(stall.interpolations,1);
  assert.ok(Math.abs(stall.simAcc-.012)<1e-6);
  assert.equal(advance(60000,true).steps,0);
  assert.equal(advance(1).steps,0);
}
console.log('PASS 15–120Hz movement, bounded stall recovery, preserved interpolation and background pause');

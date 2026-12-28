const fs=require('node:fs'),assert=require('node:assert/strict');
const get=k=>fs.readFileSync('dist/'+k+'.js','utf8');
const html=fs.readFileSync('dist/index.html','utf8');
assert.equal((html.match(/id="cameraSwitch"/g)||[]).length,1);
assert.doesNotMatch(html,/id="(view|autoLook|eyeIcon)"/);
assert.match(html,/id="cameraSelect"[^>]*><option value="follow"/);
new Function('assert',[get('engine'),get('motion'),get('people').split('function available')[0],get('light').split('function smooth')[1].split('function phaseName')[0].replace(/^/,'function smooth'),`
let time=0,yaw=0,pitch=-.05,first=false,p={heading:0,grade:0,riding:false};
const btn={setAttribute(k,v){this[k]=v},classList:{toggle() {}}},$=()=>btn,toast=()=>{};
assert(autoLook);toggleLook();assert(!autoLook);followMovement(.05,true,false);assert.equal(yaw,0);
toggleLook();assert.equal(lens,'follow');assert(autoLook);
for(const next of ['wide','high','first','manual','follow']){
 cycleCamera();assert.equal(lens,next);assert.equal(first,next==='first');
 assert.equal(autoLook,next!=='manual');assert.equal(btn.value,next);
 assert.equal(btn.href,'#cam-'+next);time+=.4;
 assert.deepEqual(cameraShape(),lenses[next].shape)
}
userCamera('wide');time+=.12;
const transition=cameraShape();
assert(transition[0]>1&&transition[0]<1.51);
cycleCamera();assert.deepEqual(cameraShape(),transition);
time+=.33;assert.deepEqual(cameraShape(),lenses.high.shape);
toggleLook();assert(!first&&!autoLook);toggleLook();assert.equal(lens,'high');
userCamera('follow');time+=.4;
for(let fps of [15,30,60,120]){
 const dt=1/fps;
 assert.equal(keyTurnGain(0,dt),1);assert(keyTurnGain(-1,dt)<.83);
 for(let k=0;k<fps;k++)keyTurnGain(-1,dt);
 assert(Math.abs(keyTurnGain(-1,dt)-.94)<1e-6);assert(keyTurnGain(1,dt)<.83);
 assert.equal(keyTurnGain(0,dt),1)
}
for(let fps of [15,30,60,120])for(p.riding of [false,true])for(first of [true,false]){
 yaw=0;stickBasis=null;
 for(let i=0;i<fps*3;i++){
  p.heading=aimFromStick(1,0,true);followMovement(1/fps,true,false);
  assert(Math.abs(p.heading-PI/2)<1e-6)
 }
 assert(Math.abs(yaw-PI/2)<.001);
 yaw=2.7;followMovement(.05,true,true);assert.equal(yaw,2.7);
 for(let i=0;i<fps*4;i++)followMovement(1/fps,true,false);
 assert(Math.abs(yaw-PI/2)<.001);
 aimFromStick(0,0,false);assert(Math.abs(aimFromStick(0,1,true)-yaw)<.001);
 yaw=-PI+.03;p.heading=PI-.03;followMovement(.05,true,false);assert(yaw< -PI+.03)
}
toggleLook();assert(!autoLook);assert.equal(lens,'manual');
console.log("Five cameras, smooth transitions, left/right steering response, manual override, heading lock, wrap, both perspectives, free look and recovery verified at four time steps");
`].join('\n'))(assert)

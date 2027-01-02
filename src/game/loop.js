let meterCount=0,meterStart=0,meterActors=0,meterRender=0;
let lastClock=0,last=0,simMark=0,prev='',sleep=0,frameCost=0;
// Clock the physical simulation independently from the rasterizer. Never repay
// background time as motion. Use short substeps for low refresh rate devices.
// Fixed step (after Vesper): the world moves in equal steps of SIM_H whatever the screen's refresh rate, and everything
// is drawn between the last two steps: the player, the look, the people, the animals and the clock `time` itself.
// A phone steps 30 times a second and draws 60: whatever is left out of this stands for one picture and jumps in the next.
const SIM_H=portable?1/30:1/60;let simAcc=0,simPrev=null; // simPrev=null: the player was put somewhere else, do not glide there
const SLIDE=['x','y','z','visualY','phase','gait','pace','bank','grade','heading','angle'],TURNS=9; // from TURNS on: angles, which go the short way round
const glides=new WeakMap(),shift={time:0,yaw:0,pitch:0,yaw0:0,pitch0:0};let gliding=[];
function rememberStep(){ // where everything stands before the last step of this picture
 gliding=[];simPrev=1;shift.yaw0=yaw;shift.pitch0=pitch;
 const add=o=>{let g=glides.get(o);if(!g)glides.set(o,g={o,was:[],real:[],shown:[]});for(let i=0;i<SLIDE.length;i++)g.was[i]=o[SLIDE[i]];gliding.push(g)};
 const near=o=>abs(o.x-p.x)<110&&abs(o.z-p.z)<110;
 add(p);if(restingHorse)add(restingHorse);
 for(const list of [crowd,beasts,flock,particles,window.__mounts?.loose||[]])for(const o of list)if(near(o))add(o)
}
function showBetween(a){ // a: 0 at the step before the last, 1 at the last
 const far=o=>o===p?window.__flight?.on?7:3:1.5;
 for(const g of gliding){
  const {o,was,real,shown}=g;g.on=(o!==p||simPrev)&&hypot(o.x-was[0],o.z-was[2])<far(o);
  if(g.on)for(let i=0;i<SLIDE.length;i++){
   const k=SLIDE[i],v=real[i]=o[k],d=i<TURNS?v-was[i]:deltaTurn(was[i],v);
   shown[i]=v;if(d&&abs(d)<3)o[k]=shown[i]=v-d*(1-a)
  }
 }
 const turn=(v,v0)=>{const d=deltaTurn(v0,v);return abs(d)<.5?d*(a-1):0};
 shift.time=(a-1)*SIM_H;shift.yaw=turn(yaw,shift.yaw0);shift.pitch=turn(pitch,shift.pitch0);
 time+=shift.time;yaw+=shift.yaw;pitch+=shift.pitch
}
function backToStep(){ // the true values again, except where someone else has moved a thing since it was drawn
 for(const {o,on,real,shown} of gliding)if(on)for(let i=0;i<SLIDE.length;i++)if(o[SLIDE[i]]===shown[i]&&real[i]!==shown[i])o[SLIDE[i]]=real[i];
 time-=shift.time;yaw-=shift.yaw;pitch-=shift.pitch;shift.time=shift.yaw=shift.pitch=0
}
function advanceSimulation(){
 backToStep();
 const now=performance.now();
 if(!simMark||document.hidden||panel.open||window.__arriving){simMark=now;simAcc=0;gliding=[];return}
 // After a stall, replay at most 100 ms of input. Preserve the fractional
 // step so the interpolation phase does not reset on a slow frame.
 simAcc+=clamp(.001*(now-simMark),0,.1);
 simMark=now;
 let n=0;
 while(simAcc>=SIM_H){
  if(simAcc<2*SIM_H)rememberStep();
  time+=SIM_H;move(SIM_H);fordCheck();walkers(p,SIM_H,time);ghostStep(SIM_H);beastsStep(SIM_H);flockStep(SIM_H);animalCalls(SIM_H);updateTour();if((++garrisonFrame&63)===0){garrisonTick();flockTick();banditTick();villageFolk();villageLife()}
  simAcc-=SIM_H;n++
 }
 if(n){tickSeal();updateJourney()}
 if(gliding.length)showBetween(simAcc/SIM_H)
}
document.addEventListener('visibilitychange',()=>simMark=performance.now());
panel.addEventListener('close',()=>{const mc=$('cityMap');if(mc){mc.width=1;mc.height=1}simMark=meterStart=performance.now();meterCount=meterActors=meterRender=0});
$('showFPS').onchange=()=>{$('fps').hidden=!$('showFPS').checked;meterStart=performance.now();meterCount=meterActors=meterRender=0};
let graphics=null,framesShown=0;

function rememberBoot(active){
 try{if(active)sessionStorage.setItem(bootKey,String(Date.now()));else sessionStorage.removeItem(bootKey)}catch{}
}
function changeRenderer(){
 // On mobile the compact source stays resident. The simulation, clock,
 // quests and input survive GPU failure without reloading the document.
 const old=canvas;
 if(!cells.values().next().value?.v){
   houseLaunch.error('התצוגה נעצרה. אפשר להמשיך במצב תאימות.');return false
 }
 const copy=old.cloneNode();copy.width=1;copy.height=1;
 for(let key of ['onpointerdown','onpointermove','onlostpointercapture','onwheel','oncontextmenu'])copy[key]=old[key];
 old.replaceWith(copy);canvas=copy;old.width=old.height=1;
 const gl=graphics;graphics=null;gpu=false;uploadMaterials=null;districtStream.recover();splitBatches=true;liveShadows=false;
 try{if(gl&&!gl.isContextLost())gl.getExtension('WEBGL_lose_context')?.loseContext()}catch{}
 clearInput();prev='';sleep=0;
 gpuGlobalShadow=false;
 if(!lampMap){lampMap=new Uint8Array(1024*1024*4);for(const l of lamps)bakeLamp(l.x,l.z,l.y,l.size,l.phase,l.kind)}
 if(!field){shadowKey='';illuminate(hour,true)}
 if(districtStream.ensureCpuMips)districtStream.ensureCpuMips();render=software(canvas);return true
}
function setupView(){
 if(!safeView&&typeof window.createThreeRenderer==='function'&&window.THREE&&window.__THREE_HUMANS__){
   try{
     const threeEng=window.createThreeRenderer(canvas,{portable,packedWorld,textures,waresRGB});
    graphics=threeEng.gl;window.__threeEng=threeEng;
     window.__THREE_ACTIVE__=true;
     gpu=true;liveShadows=true;
     uploadMaterials=ids=>threeEng.uploadMaterials(ids);if(portable)lampMap=null; // only the old renderers read it; they make it again
     render=(c,parts,figs,t)=>threeEng.renderFrame(c,parts,figs,t,{
       light,player:p,showHero:window.__flight&&(__flight.on||__flight.mix)?__flight.seen:!first&&hypot(c.x-p.x,c.y-p.y-(p.riding?2.3:1.5),c.z-p.z)>.75,visibleCrowd,onMount,npcDress,ivory,persona
     });
     return;
   }catch(err){console.warn('Three.js init fallback:',err);window.__THREE_ACTIVE__=false}
 }
 if(!safeView){
   try{
     graphics=canvas.getContext('webgl2',{alpha:false,stencil:false,preserveDrawingBuffer:false,antialias:!portable,powerPreference:portable?'default':'high-performance'});
     if(graphics){
       const target=canvas;
       target.addEventListener('webglcontextlost',event=>{
         event.preventDefault();
         if(target===canvas&&gpu&&changeRenderer())toast('מצב תאימות פעיל')
       });
       render=hardware(graphics);gpu=true;
       if(graphics.isContextLost())throw Error('Lost during init');
       return
     }
   }catch(err){console.warn('Graphics recovery',err);if(!changeRenderer())throw err;return}
 }
 gpuGlobalShadow=false;
 if(!lampMap){lampMap=new Uint8Array(1024*1024*4);for(const l of lamps)bakeLamp(l.x,l.z,l.y,l.size,l.phase,l.kind)}
 if(!field){shadowKey='';illuminate(hour,true)}
 if(districtStream.ensureCpuMips)districtStream.ensureCpuMips();render=software(canvas)
}
// Shaders and the horse's poses are made behind the loading screen, so that the first steps in the city are smooth.
async function warmUp(){
 if(!window.__threeEng)return;
 const show=k=>$('loadProgress').style.setProperty('--amount',.7+.29*k),sleepMs=ms=>new Promise(r=>setTimeout(r,ms)),end=performance.now()+20000;
 show(0);$('loadPhase').textContent='אוכפים את הסוס';
 while(framesShown<4&&performance.now()<end)await sleepMs(30);
 while(window.__gait&&!__gait.ready('horse')&&performance.now()<end){__gait.warm(250);await sleepMs(0)}
 if(window.__gait)__gait.prepare();
 $('loadPhase').textContent='בונים את כל האזור';
 await window.__areaReady(show,!!__at())
}
function revealWorld(){
 if(houseLaunch.failed)return;
 if(typeof performance.mark==='function')performance.mark('house-playable');
 const splash=$('load');
 splash.classList.add('done');
 if(districtStream.active)districtStream.begin();
 if(!portable&&!explicitSilence&&!document.hidden)unlockAudio();
 setTimeout(()=>{
   if(!houseLaunch.failed){
     splash.hidden=true;
     toast('ברוכים הבאים לירושלים · שנת 66 לספירה');
   }
 },340);
}
function loop(now){
 if(houseLaunch.failed)return;
 try{frame(now)}catch(err){
   console.error(err);
   if(districtStream.undo()){requestAnimationFrame(loop);return}
   if(gpu&&changeRenderer()){requestAnimationFrame(loop);return}
   houseLaunch.error('הצגת העיר נקטעה. אפשר לנסות שוב.')
 }
}
let _fW=0,_fH=0,_fQ='',_fL=0,_fF=null,_fD=0,_fY=0,_fP=0,_fX=0,_fZ=0,_elShowFps=null,_elFoley=null;
function frame(now){
 let dt=clamp((now-last)*.001,.001,.23);last=now;
 if(stable.open&&framesShown){studioFrame(now);requestAnimationFrame(loop);return}
 if(!document.hidden){readPad();if(!window.__arriving)turnLook(dt)}
 if(!document.hidden&&(!panel.open||!framesShown)){
  illuminate(flow?liveTime():hour);clockFace();
  advanceSimulation();
  let moving=drag||keys.size||joy!==null||p.gait>.025;
  const changed=innerWidth!==_fW||innerHeight!==_fH||quality!==_fQ||lens!==_fL||first!==_fF||distance!==_fD||yaw!==_fY||pitch!==_fP||p.x!==_fX||p.z!==_fZ||!!blendFrom;
  if(changed||moving||now>=sleep){
   _fW=innerWidth;_fH=innerHeight;_fQ=quality;_fL=lens;_fF=first;_fD=distance;_fY=yaw;_fP=pitch;_fX=p.x;_fZ=p.z;sleep=now+(gpu?0:120);
   let w=innerWidth,h=innerHeight;
   let maxpx=gpu?(quality==='low'?720000:quality==='high'?3200000:1750000*level):(quality==='low'?225000:quality==='high'?1450000:moving?414000:1130000);
   if(portable)maxpx=gpu?(quality==='high'?1150000:quality==='low'?440000:(iosLiteWorld?720000:isIOS?880000:960000)*level):min(maxpx,moving?168000:370000);
   if(safeView)maxpx=min(maxpx,moving?123000:268000);
   let scale=min(min(devicePixelRatio,2),sqrt(maxpx/(w*h)))*(quality==='auto'?resPace.scale:1),W=round(w*scale),H=round(h*scale);
   if(abs(canvas.width-W)>2||abs(canvas.height-H)>2){canvas.width=W;canvas.height=H}
   const started=performance.now();
   const [cam,show]=camera(w/h),parts=visible(cam),a=performance.now(),figures=actors(p,time,cam,show),b=performance.now();
   render(cam,parts,figures,time);
   if(gpu&&framesShown<3){
     graphics.flush();
     if(graphics.isContextLost()||graphics.getError()!==graphics.NO_ERROR)throw Error('No first frame')
   }
   window.__recordFrame?.(); // both renderers, once per completed frame
   if(++framesShown===1){
     rememberBoot(false);
     warmUp().catch(e=>console.warn('warm up',e)).then(()=>{
      $('loadProgress').style.setProperty('--amount',1);$('loadProgress').setAttribute('aria-valuenow','100');
      $('loadPhase').textContent='ברוכים הבאים לירושלים';
      requestAnimationFrame(()=>requestAnimationFrame(revealWorld))
     })
   }
   if(!_elShowFps)_elShowFps=$('showFPS');
   if(_elShowFps.checked){
    meterCount++;meterActors+=b-a;meterRender+=performance.now()-b;
    if(now-meterStart>=1000){
      $('fps').textContent=(gpu?'WebGL 2':'CPU')+' · '+round(meterCount*1000/(now-meterStart))+' FPS · '+W+'×'+H+'\nActors '+(meterActors/meterCount).toFixed(1)+' ms · Draw JS '+(meterRender/meterCount).toFixed(1)+' ms';
      if(gpu){
        const triangles=parts.reduce((sum,o)=>sum+o.count,0)/3;
        $('fps').textContent+='\nCity '+(staticMeshBytes/1e6).toFixed(1)+' MB · '+round(triangles/1000)+'k tris'
      }
      meterStart=now;meterCount=meterActors=meterRender=0
    }
   }
   paintHUD();
   if(districtStream.active)districtStream.tick(performance.now()-started,moving,dt);
   if(gpu&&quality==='auto'&&framesShown>=150&&!window.__arriving)resPace.add(now-lastClock);
   if(gpu&&quality==='auto'&&framesShown>=24){
     const drawMs=performance.now()-started;{const q=window.__perf||(window.__perf={js:0});q.js+=(performance.now()-now-q.js)*.02}
     const sampleMs=moving?max(drawMs,dt*1000):drawMs;frameCost=frameCost?mix(frameCost,sampleMs,.18):sampleMs;
   }
  }
 }
 lastClock=now;requestAnimationFrame(loop)
}

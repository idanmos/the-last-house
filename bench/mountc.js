// mountc.js city|story: the animals in the streets, in the houses, on the Sabbath, before and after a flight, and in a saved game (no picture)
(async()=>{const mode=process.argv[2],B=await require('./bench.js')({hash:mode==='story'?'#ride':'',phone:true,fake:true});const real=performance.now.bind(performance);let bad=0;const ok=(n,q,i='')=>{if(!q)bad++;B.say(q?'PASS':'FAIL',n,i)};
await B.go(4000);let clock=real();performance.now=()=>clock;const step=async(k=1)=>{for(let i=0;i<k;i++){clock+=1000/30;await B.frame(clock)}},until=async(f,n=420)=>{let i=0;while(!f()&&i++<n)await step();return i};
const nan=()=>[p.x,p.y,p.z,p.heading,p.pace].some(v=>!(v===v));
if(mode==='city'){
 for(const [n,x,z] of [['at the start',p.x,p.z],['upper city',-420,300],['lower city',-60,560],['by the pool',-150,820],['north',-300,-520]]){if(p.riding){__mounts.off();await until(()=>!p.riding)}p.x=x;p.z=z;freeSpot();p.y=height(p.x,p.z,1e4);await step(6);
  // A teleport raises the map curtain and pauses the simulation. Verify
  // arrival separately before timing the unchanged 500-frame mount limit.
  await until(()=>!window.__arriving,3000);
  ok(n+' arrival completed',!window.__arriving);
  const foot=footOnly(p.x,p.z);
  for(const k of ['donkey','camel','horse']){const w=__mounts.why(k);if(w){ok(n+' '+k+' refused',!!foot,w);continue}const X=p.x,Z=p.z;__mounts.call(k);const t=await until(()=>p.riding&&p.mount===k,500);const on=p.riding&&p.mount===k;if(!on){ok(n+' '+k,!__mounts.loose.some(a=>!a.off&&a.mount===k),'nobody came: '+(document.getElementById('toast')?.textContent||''));continue}
   await step(60);const x1=p.x,z1=p.z;dz=1;await step(120);dz=0;const went=Math.hypot(p.x-x1,p.z-z1);await step(30);__mounts.off();const u=await until(()=>!p.riding,200);ok(n+' '+k,on&&!p.riding&&valid(p.x,p.z,p.y)&&!nan(),`on ${(t/30).toFixed(1)} s, rode ${went.toFixed(1)} m, off ${(u/30).toFixed(1)} s`);await step(10)}}
 const q=[...B.d.querySelectorAll('#jMount')].length;ok('one button',q===1&&!B.d.getElementById('jEagle')&&!B.d.getElementById('jDis'));
}else{
 ok('#ride starts on the horse',p.riding&&p.mount==='horse',String(p.mount));toggleRide();await step(5);ok('the story can take the player off',!p.riding);toggleRide();await step(3);ok('and on again',p.riding&&p.mount==='horse');toggleRide();await step(5);
 __mounts.call('camel');await until(()=>p.riding&&p.mount==='camel');ok('camel',p.mount==='camel');await step(90);__mounts.call('eagle');await step(30);ok('from the camel into the air',__flight.on&&!p.riding);await step(120);__mounts.call('eagle');let t=await until(()=>!__flight.on,1500);await step(10);ok('back from the air',!__flight.on&&!nan(),`${(t/30).toFixed(0)} s, riding ${p.riding} ${p.mount}`);
 if(!p.riding){__mounts.call('donkey');await until(()=>p.riding)}else{__mounts.call('donkey');await until(()=>p.riding&&p.mount==='donkey')}ok('donkey',p.mount==='donkey');changeView(true);await step(20);dz=1;await step(40);dz=0;ok('first person',!nan());changeView(false);
 __play.save();await step(5);ok('saved',!!__play.saved?.pos,JSON.stringify(__play.saved).slice(0,160));
 toggleRide();await step(5);ok('story off the donkey',!p.riding);__mounts.call('camel');await step(20);__mounts.call('horse');await until(()=>p.riding);ok('changed my mind: the horse',p.mount==='horse');await step(60);const left=__mounts.loose.map(a=>a.mount);await step(1300);ok('the others went away',__mounts.loose.length===0,left.join()+' -> '+__mounts.loose.length);
}
ok('no errors',!B.errs.length,B.errs.slice(0,2).join('|').slice(0,300));B.say('bad',bad);process.exit(0)})().catch(e=>{console.log(e.stack);process.exit(1)});

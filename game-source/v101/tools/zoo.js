const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await b.newPage({viewport:{width:900,height:560}});pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.goto(`http://localhost:8767/index.html?notitle&packs=0`,{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:280000});
await pg.addStyleTag({content:'#jhud,.hud,#jHint,#toast{opacity:0!important}'});
const S=[['first',{ride:1,pace:4,ph:1,side:0,first:1}],['ash',{ride:1,pace:4,ph:1,side:1.3}]];
for(const [n,o] of S){if(n==='ash')await pg.evaluate(()=>{livery='ash'});await pg.evaluate(async o=>{__gait.rate=40;chooseTime(540);p.x=-560;p.z=pilgrimZ(-560);p.y=height(p.x,p.z);yaw=1.57+o.side;p.heading=1.57;pitch=.08;distance=o.ride?4.6:5.5;p.riding=!!o.ride;first=!!o.first;restingHorse=null;window._b&&beasts.splice(beasts.indexOf(_b),1);window._b=null;
 if(o.rest)restingHorse={x:p.x+1.6,y:height(p.x+1.6,p.z+1,p.y),z:p.z+1,heading:1.57,phase:0,gait:0,pace:0,idle:true,bank:0,grade:0};
 if(o.kind){const L={x:p.x+1,y:p.y,z:p.z,angle:1.57,kind:'traveler',gait:0,phase:0};window._b={leader:crowd.find(n=>activeWalker(n)),beast:o.kind,x:p.x+1.8,z:p.z+1.2,y:p.y,heading:1.57,phase:1,gait:1,pace:1.2,load:0,coat:o.kind==='camel'?undefined:0x75655a,idle:false,grade:0,bank:0,turn:0};beasts.push(_b)}
 window._o=o;if(!window._h){window._h=1;const a=window.actors;window.actors=(q,...r)=>{const o=_o;if(o.ride){p.pace=o.pace;p.gait=o.pace?1:0;p.phase=o.ph;p.idle=false}if(window._b){_b.x=p.x+1.8;_b.z=p.z+1.2;_b.y=height(_b.x,_b.z,p.y);_b.heading=1.57;_b.gait=1;_b.phase=1}return a(q,...r)}}
 const t=performance.now();do await new Promise(r=>setTimeout(r,1500));while(performance.now()-t<60000&&([...__gait.kinds.values()].some(k=>!k.ready)||performance.now()-t<6000))},o);await pg.waitForTimeout(3000);await pg.screenshot({path:'zoo_'+n+'.png'})}
await b.close()})();

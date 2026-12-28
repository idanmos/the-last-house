// node rq.js kind hour out js : enter one room, run js, photograph
const {chromium}=require('playwright');const [,,k,hr,out,js,w=960,h=540,ph=0]=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:+w,height:+h},...(+ph?{hasTouch:true,isMobile:true}:{})});
pg.on('pageerror',e=>console.log('ERR',e.message));pg.on('console',m=>/room|frameFX|shot|Error/.test(m.text())&&!/404/.test(m.text())&&console.log('CON',m.text().slice(0,400)));
await pg.goto('http://localhost:8767/index.html?notitle&packs=0',{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:100000});await pg.waitForTimeout(1500);
await pg.evaluate(async([k,h])=>{gameClock={ms:Date.now(),h:+h,day:0};flow=true;hour=+h;skyStamp=-1;const W=t=>new Promise(r=>setTimeout(r,t));const D=__room.doors().filter(d=>__room.kindOf(d)===k);const d=D[Math.floor(D.length/3)];p.x=d.x+d.nx*1.1;p.z=d.z+d.nz*1.1;p.y=height(p.x,p.z,d.y);await W(1500);__room.enter(d);for(let i=0;i<200&&!__room.on;i++)await W(100);await W(1200)},[k,hr]);
console.log(await pg.evaluate(js));await pg.waitForTimeout(1500);await pg.screenshot({path:out,type:'jpeg',quality:88,timeout:90000});await b.close()})()

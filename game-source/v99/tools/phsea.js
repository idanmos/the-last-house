// iPhone with packs: the pool from three sides, then the Dead Sea at Qumran and En Gedi road
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const cx=await b.newContext({...devices['iPhone 14 landscape'],deviceScaleFactor:1});const pg=await cx.newPage();pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.goto('http://localhost:8767/index.html?notitle',{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:200000});await pg.waitForFunction(()=>window.__regions,null,{timeout:90000});
const shot=async(n)=>pg.screenshot({path:__dirname+`/pp${n}.jpg`,type:'jpeg',quality:85});let i=0;
for(const [x,z,y,pt] of [[-884,-180,-1.57,.3],[-930,-164,1.57,.3],[-907,-128,3.14,.3]]){console.log(JSON.stringify(await pg.evaluate(async([x,z,y,pt])=>{chooseTime(600);p.x=x;p.z=z;p.y=height(x,z);yaw=p.heading=y;pitch=pt;distance=5;await new Promise(r=>setTimeout(r,6000));yaw=p.heading=y;pitch=pt;await new Promise(r=>setTimeout(r,2000));return [p.x,p.z,p.y,valid(p.x,p.z)]},[x,z,y,pt])));await shot(i++)}
for(const u of ['qumran',.6]){await pg.evaluate(async u=>{const w=ms=>new Promise(r=>setTimeout(r,ms));let q;if(typeof u==='string'){const s=__regions.sites.sites.find(s=>s.id===u);q=[s.gx,0,s.gz]}else{const G=__regions.sites.roads.find(r=>r.id==='r_engedi').game;q=G[Math.floor(u*(G.length-1))]}
p.x=q[0];p.z=q[2];for(let k=0;k<60&&__regions.heightAt(p.x,p.z)==null;k++)await w(500);p.y=height(p.x,p.z);yaw=p.heading=1.57;await w(9000);yaw=p.heading=1.57;await w(2500)},u);await shot(i++)}
await b.close()})();

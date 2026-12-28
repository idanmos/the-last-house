const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await b.newPage({viewport:{width:440,height:840},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',hasTouch:true,isMobile:true});pg.on('pageerror',e=>console.log('ERR',e.message));pg.on('console',m=>m.type()=='error'&&console.log(m.text().slice(0,200)));
await pg.goto('http://localhost:8767/index.html?notitle',{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:280000});
const at=async(x,z,y,n)=>{await pg.evaluate(([x,z,y])=>{chooseTime(560);p.riding=false;p.x=x;p.z=z;p.y=height(x,z);freeSpot();yaw=p.heading=y;pitch=.05},[x,z,y]);await pg.waitForTimeout(18000);await pg.screenshot({path:`vol/l_${n}.png`})};
await at(-640,-164,1.57,0);await at(-160,433,-.35,1);
await pg.evaluate(()=>{p.x=-160;p.z=2600;p.y=height(p.x,p.z)});await pg.waitForTimeout(6000);await pg.evaluate(()=>document.getElementById('mapBtn')?.click());await pg.waitForTimeout(5000);await pg.screenshot({path:'vol/l_2.png'});
console.log(await pg.evaluate(()=>JSON.stringify({detail:window.__detail,far:!!window.__farCity,rep:window.__report?.()?.slice?.(0,400)})));await b.close()})();

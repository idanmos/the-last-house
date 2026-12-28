// node v.js out port w h phone hour "road,frac,yaw(rad rel to road | =abs),pitch,dist" ...   several land views in one page
const {chromium}=require('playwright');const [,,out,port,w,h,ph,hr,...V]=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await b.newPage({viewport:{width:+w,height:+h},...(+ph?{hasTouch:true,isMobile:true}:{})});const T0=Date.now(),lg=(...a)=>console.log(((Date.now()-T0)/1000|0)+'s',...a);
pg.on('pageerror',e=>lg('ERR',e.message,(e.stack||'').split('\n')[1]));pg.on('console',m=>/rror|warn|wild|regions/i.test(m.type()+m.text())&&!/KHR_par|GL Driver|404/.test(m.text())&&(lg(m.text().slice(0,1500)),/^postfx|TypeError|Shader Error/.test(m.text())&&process.exit(2)));
await pg.goto(`http://localhost:${port}/index.html?notitle&packs=0`);await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:120000});lg('loaded');
await pg.waitForFunction(()=>window.__regions,null,{timeout:60000});
await pg.evaluate(h=>{gameClock={ms:Date.now(),h,day:0};flow=true;hour=h;skyStamp=-1},+hr);let n=0;
for(const v of V){const a=v.split(',');await pg.evaluate(([id,f])=>{let x,z;if(id==='xz'){[x,z]=f.split(':').map(Number)}else{const G=__regions.sites.roads.find(r=>r.id===id).game,i=Math.round((G.length-1)*f);[x,,z]=G[i]}window.__at=[x,z];if(id!=='xz'||x>325||x<-937)travelLand('x',31.7781+(x-6)/111000,35.2354+(z-25)/94370)},a);
await pg.evaluate(()=>{if(__at[0]>-937&&__at[0]<325&&__at[1]<1550){p.x=__at[0];p.z=__at[1];p.y=height(p.x,p.z)}});await pg.waitForFunction(()=>Math.hypot(p.x-__at[0],p.z-__at[1])<400&&(!window.__wild||((__wild.fine.on||__at[0]>-937)&&__wild.kit)),null,{timeout:100000}).catch(e=>lg('wait',e.message.slice(0,80)));
const r=await pg.evaluate(async([id,f,y,pt,d])=>{const [x,z]=__at;p.x=x;p.z=z;p.y=height(x,z);let base=0;if(id!=='xz'){const G=__regions.sites.roads.find(r=>r.id===id).game,i=Math.min(G.length-4,Math.round((G.length-1)*f));base=Math.atan2(G[i+3][0]-x,-(G[i+3][2]-z))}yaw=p.heading=y[0]==='='?+y.slice(1):base+ +y;pitch=+pt;distance=+d;return [x,p.y,z].map(Math.round)+' '+(window.__seaLevel|0)},a);
await pg.waitForTimeout(+(process.env.W||14000));await pg.evaluate(()=>{p.x=__at[0];p.z=__at[1];p.y=height(p.x,p.z)});await pg.waitForTimeout(3000);
await pg.evaluate(()=>{if(window.__hid)return;window.__hid=1;const c=[...document.querySelectorAll('canvas')].filter(c=>c.getBoundingClientRect().width>=innerWidth*.9);document.head.insertAdjacentHTML('beforeend','<style>body *{visibility:hidden!important}.shotc{visibility:visible!important}</style>');c.forEach(e=>e.classList.add('shotc'))});
await pg.screenshot({path:__dirname+`/${out}_${n++}.jpg`,type:'jpeg',quality:85,timeout:60000});lg(v,r)}
if(process.env.JS)lg(JSON.stringify(await pg.evaluate(process.env.JS)));await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,400));process.exit(1)})

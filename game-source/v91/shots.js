// node shots.js prefix "name|w|h|phone|hour|x,z,yaw,pitch,dist|extra js" ...   several views in one page per size
const {chromium}=require('playwright');const [,,pre,...L]=process.argv;const PORT=process.env.PORT||8767;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const V=L.map(s=>{const a=s.split('|');return{n:a[0],w:+a[1],h:+a[2],ph:+a[3],hr:+a[4],c:a[5],js:a[6]}});const G={};for(const v of V)(G[v.w+'x'+v.h+v.ph]??=[]).push(v);
await Promise.all(Object.values(G).map(async vs=>{const v0=vs[0],pg=await b.newPage({viewport:{width:v0.w,height:v0.h},...(v0.ph?{hasTouch:true,isMobile:true}:{})});pg.on('pageerror',e=>console.log('ERR',e.message));pg.on('console',m=>/THREE.*rror|shader/i.test(m.text())&&!/KHR_par/.test(m.text())&&console.log(m.text().slice(0,900)));
await pg.goto(`http://localhost:${PORT}/index.html?notitle&packs=0`);await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:80000});
for(const v of vs){const r=await pg.evaluate(async v=>{gameClock={ms:Date.now(),h:v.hr,day:0};flow=true;hour=v.hr;skyStamp=-1;if(v.c){const[x,z,y,pt,d]=v.c.split(',').map(Number);p.x=x;p.z=z;p.y=height(x,z);freeSpot();yaw=y;p.heading=y;pitch=pt||0;if(d)distance=d}let o='';if(v.js&&v.reload!==0)o=await eval(v.js);await new Promise(r=>setTimeout(r,v.js&&/travel/.test(v.js)?9000:2500));return o+' '+[p.x,p.y,p.z].map(Math.round)},v);
await pg.screenshot({path:__dirname+`/${pre}_${v.n}.jpg`,type:'jpeg',quality:85,timeout:60000});console.log(v.n,r)}}));await b.close()})()

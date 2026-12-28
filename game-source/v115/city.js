// node vol/city.js id [walk|air|both]: a picture from the air and three from the street
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const id=process.argv[2],pg=await b.newPage({viewport:{width:1100,height:620}});pg.on('pageerror',e=>console.log('ERR',e.message));pg.on('console',m=>m.type()==='error'&&console.log('CON',m.text().slice(0,300)));
await pg.goto('http://localhost:8767/index.html?notitle&packs=0&at='+id,{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:400000});
await pg.waitForFunction((id)=>window.__villageKit?.[id],id,{timeout:200000}).catch(()=>console.log('NOT BUILT'));await pg.waitForTimeout(15000);
console.log(id,await pg.evaluate((id)=>{const m=__builtSites.get(id),k=__villageKit[id];let t=0;m&&m.geometry&&[m,...m.children].forEach(o=>t+=(o.geometry.attributes.position?.count||0)/3);return JSON.stringify({houses:k?.houses,tris:Math.round(t),agents:document.title,folk:k?.folk?.n,p:[p.x,p.y,p.z].map(Math.round)})},id));
await pg.addStyleTag({content:'body>*:not(canvas):not(:has(canvas)){opacity:0!important}'});
const P=await pg.evaluate((id)=>{const c=__cityPlans[id],s=__landSites.find(s=>s.id===id),X=6+(s.lat-31.7781)*111000,Z=25+(s.lon-35.2354)*94370;window.TO=(u,v)=>{const q=c.to(u,v);return[X+q[0],Z+q[1]]};const cam=__threeEng.camera,f=cam.updateMatrixWorld;cam.updateMatrixWorld=function(q){if(window.FLY){this.position.set(...FLY[0]);this.lookAt(...FLY[1])}return f.call(this,q)};return{hu:c.hu,hv:c.hv,m:c.m}},id);
let i=0;const shot=async(js,w)=>{await pg.evaluate(js);await pg.waitForTimeout(w);await pg.screenshot({path:`vol/c_${id}_${i++}.png`});console.log(await pg.evaluate(()=>'near '+crowd.filter(n=>Math.hypot(n.x-p.x,n.z-p.z)<100).length+' y '+(p.y-height(p.x,p.z)).toFixed(2)))};
await pg.screenshot({path:`vol/s_${id}.png`});
if(process.env.S){await b.close();return}
await shot(`{const a=TO(-${P.hu}*0.9,-${P.hv}*1.7),c=TO(0,0),y=height(c[0],c[1]);p.x=c[0];p.z=c[1];FLY=[[a[0],y+${P.hu}*0.75,a[1]],[c[0],y,c[1]]]}`,25000);
const m=P.m.find(m=>m[0]==='agora')||P.m[0];
for(const js of (process.argv[3]||`-${P.hu*.35},0,0,0;${m[1]},${m[2]<0?1:-1},${m[1]},${m[2]};${P.hu*.3},0,${P.hu},0`).split(';')){const [u,v,a,c]=js.split(',').map(Number);await shot(`{window.FLY=null;const a=TO(${u},${v}),b=TO(${a},${c});p.x=a[0];p.z=a[1];p.y=height(a[0],a[1],1e4);yaw=p.heading=Math.atan2(b[0]-a[0],a[1]-b[1])}`,45000)}
await b.close()})()

// arrival test: URL hash or at=, phone or desktop; prints arrivals, report, pictures
const {chromium,devices}=require('playwright');(async()=>{const [,,at,kind='phone',then='']=process.argv;const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext(kind==='phone'?{...devices['iPhone 13'],deviceScaleFactor:1}:{viewport:{width:1000,height:560}});const g=await c.newPage();const t0=Date.now(),T=()=>((Date.now()-t0)/1000).toFixed(0);
g.on('pageerror',e=>console.log('PAGEERR',T(),e.message));g.on('console',m=>{if(/warn|error/.test(m.type())&&!/GL Driver|GPU stall/.test(m.text()))console.log('CON',T(),m.text().slice(0,200))});
await g.goto('http://localhost:8767/index.html?notitle'+(kind==='phone'?'':'&packs=0')+(at&&at!=='-'?'&at='+at:''));
const wait=async n=>{for(let i=0;i<n;i++){await g.waitForTimeout(5000);const r=await g.evaluate(()=>({l:document.getElementById('load').hidden,a:!!window.__arriving,n:(window.__arrivals||[]).length,w:(window.__areaBusy||[]).map(f=>{try{return f(p.x,p.z)}catch(e){return 'E '+e}}).filter(Boolean),ph:document.getElementById('loadPhase').textContent})).catch(e=>({e:String(e)}));if(i%4==0||r.l&&!r.a)console.log(T(),JSON.stringify(r));if(r.l&&!r.a)return}};
await wait(100);await g.screenshot({path:`vol/arr_${at}_${kind}.png`});
if(then){await g.evaluate(id=>{const s=__landSites.find(s=>s.id===id);travelLand(s.he,s.lat,s.lon)},then);await g.waitForTimeout(3000);await g.screenshot({path:`vol/arr_${at}_${kind}_veil.png`});await wait(100);await g.screenshot({path:`vol/arr_${at}_${kind}_${then}.png`})}
await g.waitForTimeout(15000);console.log(await g.evaluate(()=>__report()));await b.close()})()

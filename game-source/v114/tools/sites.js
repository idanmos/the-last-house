// node vol/sites.js PHONE out query...   one picture per link, 60 s after loading
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const [ph,out,...q]=process.argv.slice(2);let i=0;for(const u of q){const c=await b.newContext(ph==='1'?{...devices['iPhone 13'],deviceScaleFactor:1}:{viewport:{width:1100,height:620}});const g=await c.newPage();const er=[],bad=[];g.on('pageerror',e=>er.push(e.message));g.on('response',r=>r.status()>=400&&bad.push(r.url()));
try{await g.goto('http://localhost:8767/index.html?notitle'+u,{waitUntil:'commit'});await g.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:300000});await g.waitForTimeout(+process.env.W||60000);
console.log(u,await g.evaluate(()=>JSON.stringify({p:[p.x,p.y,p.z].map(Math.round),heap:performance.memory.usedJSHeapSize>>20,ver:document.documentElement.dataset.version})),'ERR',er.slice(0,3),'404',bad.slice(0,5));await g.screenshot({path:`vol/${out}_${i++}.png`})}catch(e){console.log(u,'FAILED',e.message.slice(0,200),er.slice(0,3));i++}await c.close()}
await b.close()})()

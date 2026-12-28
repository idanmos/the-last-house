// functional checks by real input. node f.js desk|phone|en
const {chromium}=require('playwright');const K=process.argv[2];
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const D=K=='desk',p=await (await b.newContext({viewport:D?{width:1512,height:720}:{width:844,height:390},hasTouch:!D})).newPage();const T=Date.now(),L=(...a)=>console.log(K,((Date.now()-T)/1000).toFixed(0)+'s',...a);
p.on('pageerror',e=>L('ERR',e.message.slice(0,200),(e.stack||'').split('\n')[1]));const shot=n=>p.screenshot({path:`t/f${K}_${n}.jpg`,type:'jpeg',quality:80,timeout:60000}).catch(()=>L('noshot'));
await p.goto('http://127.0.0.1:8126/index.html'+(K=='en'?'?lang=en':''),{waitUntil:'commit'});await p.waitForTimeout(K=='en'?6000:1);if(K=='en')await shot('load');
await p.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:150000,polling:500});L('loaded');
const V=()=>p.evaluate(()=>{const v=jWorldMap.view;return JSON.stringify({k:+v.k.toFixed(4),city:v.city,cx:Math.round(v.cx),cz:Math.round(v.cz),open:panel.open,card:document.querySelector('#jCard b').textContent,go:document.querySelector('#jCard .go').hidden?'-':document.querySelector('#jCard .go').textContent,tgt:window.jTarget&&jTarget.name})});
const C=async(sel,n)=>{const e=p.locator(sel).first();await (D?e.click({timeout:20000}):e.tap({timeout:20000})).catch(x=>L('click fail',sel,x.message.split('\n').slice(0,4).join(' ').slice(0,300)));await p.waitForTimeout(1500);L(n||sel,await V())};
L('title',await p.evaluate(()=>[jPause.className,jPause.hidden]));if(K=='en')await shot('title');
if(D){await C('#jPause .panel button.first','continue');await p.waitForTimeout(500);L(await p.evaluate(()=>jPause.hidden+' reveal='+!!document.getElementById('jReveal')));await p.keyboard.press('m')}else await p.evaluate(()=>{document.querySelectorAll('#jPause .panel button')[2].click()});
await p.waitForTimeout(2500);L('open',await V());if(K=='en')await shot('city');
await C('#jWorld .rb.city >> nth='+(K=='phone'?6:7),'ribbon');
if(D){await p.mouse.move(800,350);await p.mouse.wheel(0,120);await p.waitForTimeout(150);await p.mouse.wheel(0,120);await p.waitForTimeout(2500);L('wheel out',await V());
 await p.mouse.move(700,350);await p.mouse.down();await p.mouse.move(600,300,{steps:4});await p.mouse.up();await p.waitForTimeout(800);L('drag',await V());
 for(let i=0;i<5;i++){await p.mouse.wheel(0,-300);await p.waitForTimeout(150)}await p.waitForTimeout(2000);L('wheel in',await V());
 await C('#jMapTools [data-k=land]','toggle');await C('#jMapTools [data-k=center]','center');}
else {await C('#jMapTools [data-k=land]','toggle');if(K=='en')await shot('land')}
await C('#jMapTools [data-k=index]','index');await p.fill('#mapSearch',K=='en'?'Heb':'חבר');await p.waitForTimeout(300);L('found',await p.evaluate(()=>[...document.querySelectorAll('#jPlaces button:not([hidden])')].map(b=>b.textContent)));if(K!='desk')await shot('list');
await C('#jPlaces button:not([hidden])','pick');await p.waitForTimeout(1500);await shot('hebron');await C('#jCard .route','route');
await p.evaluate(()=>openPanel('chart'));await p.waitForTimeout(1500);L('reopen',await V(),await p.evaluate(()=>document.querySelector('#jCard p').textContent));
if(K=='en')L('miss',await p.evaluate(()=>JSON.stringify([...__langMiss].slice(0,12))));
await C('#jTabs [data-k=quests]','quests');await C('#jTabs [data-k=gear]','gear');await shot('gear');await C('#jTabs .close','close');
await b.close()})();

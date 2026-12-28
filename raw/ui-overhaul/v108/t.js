// node t.js W H tag [touch] [query]: title screen, then map states
const {chromium}=require('playwright');const [,,w,h,tag,touch,q='']=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:+w,height:+h},hasTouch:!!+touch})).newPage();const T=Date.now(),L=(...a)=>console.log(tag,((Date.now()-T)/1000).toFixed(0)+'s',...a);
p.on('pageerror',e=>L('ERR',e.message.slice(0,200),(e.stack||'').split('\n').slice(1,3).join('|').slice(0,200)));
const shot=n=>p.screenshot({path:`t/${tag}_${n}.jpg`,type:'jpeg',quality:80,timeout:60000}).catch(e=>L('shot',n,e.message.slice(0,60)));
await p.goto('http://127.0.0.1:8126/index.html'+q,{waitUntil:'commit'});await p.waitForTimeout(3500);await shot('0load');
await p.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:200000,polling:500}).catch(()=>L('wait fail'));L('loaded');await p.waitForTimeout(1200);await shot('1title');
const ev=async(n,f,ms=1500)=>{const r=await p.evaluate(f).catch(e=>e.message.slice(0,300));if(r)L(n,JSON.stringify(r));await p.waitForTimeout(ms);await shot(n)};
await ev('2city',()=>{document.querySelectorAll('#jPause .panel button')[2].click();return document.getElementById('panel').className+' '+[p.x,p.z].map(Math.round)},2500);
await ev('3sel',()=>{[...document.querySelectorAll('.rb.city')][0].click()});
await ev('4land',()=>{document.querySelector('#jMapTools [data-k=land]').click()},4000);
await ev('5jericho',()=>{const b=[...document.querySelectorAll('.rb.land')].find(b=>b.textContent=='יריחו');b.click();return [jWorldMap.view,b.style.display]});
await ev('6list',()=>{document.querySelector('#jMapTools [data-k=index]').click()});
await ev('7jump',()=>{const b=[...document.querySelectorAll('#jPlaces button')].find(b=>b.textContent=='ארמון הורדוס');b.click();document.getElementById('destinations').hidden=true},3500);
await ev('8out',()=>{panel.close();p.x=-100;p.z=1900;openPanel('chart');return current},3500);
await ev('9quests',()=>openPanel('quests'),1500);
await b.close()})();

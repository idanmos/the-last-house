const {chromium}=require('playwright');const [port,W,H,n,q,...ids]=process.argv.slice(2);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext({viewport:{width:+W,height:+H},hasTouch:+W<900,isMobile:+W<900})).newPage();p.on('pageerror',e=>console.log(n,'ERR',e.message.slice(0,200)));
await p.goto(`http://127.0.0.1:${port}/test.html${q}`,{waitUntil:'commit'});await p.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:90000,polling:500}).catch(async()=>{console.log(n,'stuck',await p.evaluate(()=>document.getElementById('load')?.innerText))});
await p.evaluate(()=>{document.querySelector('#jPause .first').click()});await p.waitForTimeout(800);
for(const i of ids.map(Number)){const u=250+(i*389)%1400,v=140+(i*233)%860;const a=await p.evaluate(([u,v])=>window.__testPlace(u,v),[u,v]);await p.waitForTimeout(3500);
console.log(n,i,a&&a.slice(0,2).join(),await p.evaluate(()=>[p.x,p.z,p.y.toFixed(1),valid(p.x,p.z,p.y),collisionGrid.size].join()));await p.screenshot({path:`t/s${n}_${i}.jpg`,type:'jpeg',quality:75}).catch(()=>console.log('noshot'))}
await b.close()})();

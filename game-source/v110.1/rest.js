const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const c=await b.newContext({viewport:{width:440,height:840},hasTouch:true,isMobile:true});
const go=async(pre)=>{const pg=await c.newPage();pg.on('pageerror',e=>console.log('ERR',e.message));if(pre)await pg.addInitScript(pre);await pg.goto('http://localhost:8767/index.html',{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:280000});await pg.waitForTimeout(2500);return pg};
// a phone whose database refuses every write
const bad=()=>{IDBDatabase.prototype.transaction=function(){throw new DOMException('x','InvalidStateError')}};
let pg=await go(bad);console.log('title',await pg.evaluate(()=>document.querySelector('#jPause .first').innerText));await pg.evaluate(()=>document.querySelector('#jPause .first').click());await pg.waitForTimeout(2000);
await pg.evaluate(()=>{p.x=-528;p.z=-145;p.y=height(p.x,p.z)});await pg.waitForTimeout(26000);console.log('mark hidden',await pg.evaluate(()=>[document.getElementById('jUnsaved').hidden,__saving()]));
await pg.close({runBeforeUnload:false});
pg=await go(bad);console.log('again',await pg.evaluate(()=>document.querySelector('#jPause .first').innerText));await pg.evaluate(()=>document.querySelector('#jPause .first').click());await pg.waitForTimeout(3000);console.log(await pg.evaluate(()=>[p.x|0,p.z|0]));console.log(await pg.evaluate(()=>__report()));await b.close()})();

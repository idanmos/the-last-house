const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await b.newPage({viewport:{width:900,height:600}});pg.on('pageerror',e=>console.log('ERR',e.message.slice(0,300)));
await pg.addInitScript(()=>{localStorage.setItem('house.revolt.66','{"step":6}');localStorage.setItem('house.gear','{"melee":"spear","range":"bow","shield":"round","head":"cloth","headDye":"madder","tunic":"cream","clavi":"madder","mantle":"brown","feet":"double"}')});
await pg.goto('http://localhost:8767/index.html?packs=0&notitle',{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:200000});
const ev=(f,a)=>pg.evaluate(f,a),W=s=>pg.waitForTimeout(s*1000);await W(2);await pg.screenshot({path:'x0.png'});
console.log(await ev(()=>{const r=__threeEng.heroRig,m=__gear.mesh();return JSON.stringify([m.visible,m.geometry.index.count/3,r.bareNow,__prog.k])}));
await ev(()=>{const h=[...document.querySelectorAll('[data-role]')].length;p.riding=true});await W(3);await pg.screenshot({path:'x1.png'});await ev(()=>{p.riding=false});
await ev(()=>visit(1));await W(5);await pg.screenshot({path:'x2.png'});console.log(await ev(()=>JSON.stringify([__threeEng.heroRig.bareNow,[p.x,p.z]])));
await ev(()=>{[...document.querySelectorAll('#jTabs button,#jTabs a,#jTabs [role]')].find(e=>/ציוד/.test(e.textContent))?.click()||__prog.page()});await W(3);await pg.screenshot({path:'x3.png'});await b.close()})();

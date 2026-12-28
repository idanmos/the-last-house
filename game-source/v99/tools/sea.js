// node sea.js : views of the Dead Sea
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await b.newPage({viewport:{width:960,height:540}});pg.on('console',m=>/error|warn/.test(m.type())&&console.log(m.text().slice(0,600)));pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.goto('http://localhost:8767/index.html?notitle&packs=0',{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:200000});let i=0;await pg.waitForFunction(()=>window.__regions,null,{timeout:90000}).catch(()=>console.log('no regions'));
for(const [u,dir,hr,up] of JSON.parse(process.argv[2])){await pg.evaluate(async([u,dir,hr])=>{const w=ms=>new Promise(r=>setTimeout(r,ms));chooseTime(hr*60);let q;if(typeof u==='string'){const s=__regions.sites.sites.find(s=>s.id===u);q=[s.gx,0,s.gz]}else{const G=__regions.sites.roads.find(r=>r.id==='r_engedi').game;q=G[Math.floor(u*(G.length-1))]}
 p.x=q[0];p.z=q[2];for(let k=0;k<60&&__regions.heightAt(p.x,p.z)==null;k++)await w(500);p.y=height(p.x,p.z);p.heading=yaw=dir;window._s=[p.x,p.z,p.y-__seaLevel];},[u,dir,hr]);await pg.waitForTimeout(9000);
 await pg.evaluate(([dir,up])=>{p.heading=yaw=dir;if(up!=null)pitch=up},[dir,up]);await pg.waitForTimeout(2500);console.log(JSON.stringify(await pg.evaluate(()=>[_s,yaw,typeof pitch!=='undefined'&&pitch])));await pg.screenshot({path:__dirname+`/sea${i++}.jpg`,type:'jpeg',quality:85,timeout:90000})}
await b.close()})();

const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await b.newPage({viewport:{width:440,height:840},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',hasTouch:true,isMobile:true});pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.goto('http://localhost:8767/index.html?notitle',{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:280000});
await pg.evaluate(()=>{chooseTime(600);p.x=-640;p.z=-164;p.y=height(p.x,p.z);yaw=p.heading=1.57;
 const F=window.__frameFX,i=F.findIndex(f=>/__stones/.test(f.toString())),o=F[i];window.__T=[];F[i]=(...a)=>{const t=performance.now();o(...a);window.__T.push(performance.now()-t)};
 window.__fr=[];let l=performance.now();(function t(){const n=performance.now();window.__fr.push(n-l);l=n;requestAnimationFrame(t)})()});await pg.waitForTimeout(15000);
const med=a=>a.sort((x,y)=>x-y)[a.length>>1];
for(let k=0;k<3;k++)for(const on of [1,0]){await pg.evaluate(on=>{window.__stones=!!on;window.__fr=[]},on);await pg.waitForTimeout(11000);const f=await pg.evaluate(()=>window.__fr.slice(2));console.log(on?'stones':'none',med(f).toFixed(0),'ms min',Math.min(...f).toFixed(0),f.length)}
console.log(await pg.evaluate(()=>{window.__stones=true;window.__T=[];return ''}));for(let k=0;k<5;k++){await pg.evaluate(k=>{p.x+=5;p.y=height(p.x,p.z)},k);await pg.waitForTimeout(5000)}
console.log('script when moving, ms',await pg.evaluate(()=>window.__T.sort((a,b)=>b-a).slice(0,8).map(x=>x.toFixed(1)).join(' ')),await pg.evaluate(()=>JSON.stringify([__stoneSets().map(s=>[s.g.instanceCount,s.uR.value|0]),window.__detail])));await b.close()})();

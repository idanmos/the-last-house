// which shaders are built after the curtain opened, and why
const {chromium,devices}=require('playwright');(async()=>{const [,,at,kind='pc',port='8767',secs='60']=process.argv;const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext(kind==='phone'?{...devices['iPhone 13'],viewport:{width:200,height:360},deviceScaleFactor:1}:{viewport:{width:320,height:180}});const g=await c.newPage();g.on('pageerror',e=>console.log('PAGEERR',e.message));
await g.addInitScript(()=>{window.__T=()=>performance.now()|0});
await g.goto(`http://localhost:${port}/index.html?notitle`+(kind==='phone'?'':'&packs=0')+(at==='-'?'':'&at='+at));await g.waitForFunction(()=>document.getElementById('load').hidden&&!window.__arriving,null,{timeout:900000,polling:300});
const r=await g.evaluate(async([secs])=>{const R=__threeEng.renderer,P=R.info.programs,had=new Set(P),old=new Map(P.map(q=>[q.cacheKey,q.name])),out=[];const t0=performance.now();let i=0;const y0=yaw;
 const orig=R.renderBufferDirect;let cur=null;R.renderBufferDirect=function(cam,sc,geo,mat,obj,grp){cur=[obj.name||obj.type+' in '+(obj.parent&&obj.parent.name),mat.type,mat.name,mat.customProgramCacheKey?mat.customProgramCacheKey().slice(-60):'',cam===__threeEng.camera?'main':cam.type+' far '+cam.far];orig.apply(this,arguments);for(const p of P)if(!had.has(p)){had.add(p);
   const k=p.cacheKey.split(','),best=[...old.keys()].filter(q=>q.split(',').length===k.length).map(q=>{const w=q.split(',');return[k.map((v,i)=>v!==w[i]?i+':'+w[i].slice(0,24)+'>'+v.slice(0,24):'').filter(Boolean),old.get(q)]}).sort((a,b)=>a[0].length-b[0].length)[0];
   out.push([(performance.now()-t0)/1000|0,Math.round((yaw-y0)*57),p.name,cur.join(' | '),'nearest differs: '+(best?best[0].slice(0,6).join('  '):'none')])}};
 while(performance.now()-t0<secs*1000){yaw+=.12;if(++i%60===30)pitch=.3;if(i%60===0)pitch=-.4;await new Promise(r=>{const f=framesShown,t=setInterval(()=>{if(framesShown>f){clearInterval(t);r()}},5)})}
 R.renderBufferDirect=orig;return{had:old.size,out,turn:(yaw-y0)/6.28}},[+secs]);
console.log(at,kind,'programs at opening',r.had,'later',r.out.length,'turns',r.turn.toFixed(1));for(const o of r.out)console.log(o.join(' || '));await b.close()})().catch(e=>{console.log(e);process.exit(1)})

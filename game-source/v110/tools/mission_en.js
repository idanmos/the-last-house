// plays chapters by autopilot. node mission.js <w> <h> <chapters> <phone?>
const {chromium,devices}=require('playwright');
const [,,w,h,list,phone]=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
await Promise.all(list.split(',').map(async c=>{
const pg=await b.newPage({viewport:{width:+w,height:+h},...(phone?{hasTouch:true,isMobile:true}:{})});const errs=[];
pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error'&&/mission/.test(m.text()))errs.push(m.text())});
await pg.goto('http://localhost:8767/index.html?notitle&packs=0&lang=en');
await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:200000}).catch(()=>errs.push('load'));
await pg.evaluate(c=>{__mission.rate=4;window._fl=[];const F=__mission;revolt={step:+c};revoltGo();},c);
const seen=[];let last='',t0=Date.now(),done=false,shot=0;
while(Date.now()-t0<+(process.env.T||240)*1000){
 const s=await pg.evaluate(()=>{const M=__mission,q=M.mark||(()=>{const st=revoltSteps[revolt.step];if(!st)return null;const [x,z]=revoltTarget(st);return{x,z}})();
  if(panel.open&&!M.on&&window._was){return{end:revolt.step,f:revolt.flags}} if(panel.open)panel.close();
  if(M.on)window._was=1;
  if(speaking){const bs=[...document.querySelectorAll('#responses button')];const o=speaking.d?speaking.d.ok:0;(bs.length>1?bs[o]||bs[0]:bs[0])?.click();}
  else if(__battle.on){if(!window._bt)window._bt=performance.now();if(performance.now()-window._bt>4000){window._bt=0;__combat.end(true)}}
  else if(q){window._bt=0;const d=Math.hypot(q.x-p.x,q.z-p.z);if(d>2){const k=Math.min(1,40/d,(d-1.2)/d);p.x+=(q.x-p.x)*k;p.z+=(q.z-p.z)*k;p.y=height(p.x,p.z,p.y)}if(M.prompt?.near)M.press();else M.release()}
  return{on:M.on,l:M.label,pr:M.prompt?.verb,near:M.prompt?.near,say:document.getElementById('mSay').textContent.slice(0,40),npc:M.npcs.length,b:__battle.on?__battle.foes.length:0,ok:M.mark?valid(M.mark.x,M.mark.z,height(M.mark.x,M.mark.z)):0}});
 if(s.end!=null){seen.push('DONE step '+s.end+' '+JSON.stringify(s.f));done=true;break}
 const k=s.l+'|'+(s.pr||'')+'|b'+s.b+'|n'+s.npc; if(k!==last){last=k;seen.push(k+(s.say?' «'+s.say:''));if(process.env.SHOT&&shot<+process.env.SHOT){await pg.waitForTimeout(1200);await pg.screenshot({path:__dirname+`/m${c}_${shot++}.jpg`,type:'jpeg',quality:80,timeout:60000}).catch(()=>{})}}
 await pg.waitForTimeout(250);
}
console.log('== '+c,done?'OK':'STUCK',Math.round((Date.now()-t0)/1000)+'s','\n  '+seen.join('\n  '),'\n  ERR',[...new Set(errs)].join('|'));
await pg.close()}));await b.close()})();

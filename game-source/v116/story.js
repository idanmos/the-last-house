// plays stories by autopilot: node story.js w h ids phone lang ; SHOT=n pictures
const {chromium}=require('playwright');const [,,w,h,list,phone,lang='he']=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
await Promise.all(list.split(',').map(async c=>{const pg=await b.newPage({viewport:{width:+w,height:+h},...(+phone?{hasTouch:true,isMobile:true}:{})});const errs=[];
pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(/mission|story|room|frameFX/i.test(m.text())&&/error|warn/.test(m.type()))errs.push(m.text().slice(0,300))});
await pg.goto('http://localhost:8767/index.html?notitle&packs=0&lang='+lang,{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:400000}).catch(()=>errs.push('load'));
await pg.evaluate(c=>{const s=__stories.list.find(s=>s.id===c),q=__landSites.find(q=>q.id===s.site);__stories.track(c);travelLand(q.he,q.lat,q.lon);__mission.rate=4},c);
const seen=[];let last='',t0=Date.now(),done=false,shot=0,off=0;
while(Date.now()-t0<+(process.env.T||260)*1000){
 const s=await pg.evaluate(()=>{const M=__mission;if(window.__arriving)return{off:1};if(panel.open&&window._was&&!M.on)return{end:__stories.done(),txt:document.getElementById('quests').innerText.slice(0,200)};
  if(!M.on){const a=document.getElementById('rAct');if(!a.hidden&&/סיפור/.test(__src(a)))__room.use();return{off:1,l:__src(a),goal:document.getElementById('goalLabel').textContent}}
  window._was=1;let q=M.mark;
  if(speaking){const bs=[...document.querySelectorAll('#responses button')],k=document.getElementById('words').textContent;window._q=window._q||{};if(bs.length>1&&window._lastq===k&&performance.now()-window._lt<1200)return{on:1,l:M.label,npc:M.npcs.length,b:0};window._lastq=k;window._lt=performance.now();const i=bs.length>1?(window._q[k]=(window._q[k]??-1)+1)%bs.length:0;bs[i]?.click()}
  else if(__battle.on){if(!window._bt)window._bt=performance.now();if(performance.now()-window._bt>5000){window._bt=0;__combat.end(true)}}
  else{window._bt=0;if(!q){const f=flock.filter(b=>b.leader.kind==='stray'&&b.leader.id>=7&&!b.dog&&!b.led);if(f[0]&&/פעי/.test(M.label))q=f[0]}
   if(q){const keep=/מרחוק/.test(M.label)?18:1.2,d=Math.hypot(q.x-p.x,q.z-p.z);if(d>keep+.8){const k=Math.min(1,14/d,(d-keep)/d);p.x+=(q.x-p.x)*k;p.z+=(q.z-p.z)*k;p.y=height(p.x,p.z,p.y)}
   const P=M.prompt;if(P?.near&&(!P.band||P.k<P.band[0]+.05))M.press();else M.release()}}
  return{on:1,l:M.label,pr:M.prompt?.verb,say:document.getElementById('mSay').textContent.slice(0,40),npc:M.npcs.length,b:__battle.on?__battle.foes.length:0,w:speaking&&document.getElementById('words').textContent.slice(0,60)}});
 if(s.end){seen.push('DONE '+JSON.stringify(s.end)+s.txt);done=true;break}
 const k=(s.off?'off ':'')+s.l+'|'+(s.pr||'')+'|b'+s.b+'|n'+s.npc+(s.w?' "'+s.w:'')+(s.goal?' goal '+s.goal:'');if(k!==last){last=k;seen.push(k+(s.say?' «'+s.say:''));if(process.env.SHOT&&s.on&&shot<+process.env.SHOT){await pg.waitForTimeout(900);await pg.screenshot({path:__dirname+`/st_${c}_${shot++}.jpg`,type:'jpeg',quality:80,timeout:60000}).catch(()=>{})}}
 await pg.waitForTimeout(200)}
console.log('== '+c,done?'OK':'STUCK',Math.round((Date.now()-t0)/1000)+'s','\n  '+seen.join('\n  '),'\n  ERR',[...new Set(errs)].join('|'));
if(lang==='en')console.log('miss',await pg.evaluate(()=>[...__langMiss].slice(0,20).join('\n')));await pg.close()}));await b.close()})();

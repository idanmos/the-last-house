(()=>{ // the autopilot of story.js, inside the page: window.__auto(id) plays one mission; window.__alog tells how it went
window.__alog=[];let last='',was=0;const note=(s)=>{if(s!==last){last=s;__alog.push(Math.round((performance.now()-t0)/1000)+' '+s)}};let t0=performance.now();const Q={};let lk='',lt=0,bt=0;
const tick=()=>{const M=__mission;if(!window.__arun)return;
 if(!M.on){if(was&&panel.open){note('DONE '+JSON.stringify(__stories.done()[window.__arun]));window.__arun=null;return}if(was&&performance.now()-was>9000){note('LEFT');window.__arun=null}return}
 was=performance.now();let q=M.mark;
 if(speaking){const bs=[...document.querySelectorAll('#responses button')],k=document.getElementById('words').textContent;if(bs.length>1&&lk===k&&performance.now()-lt<700)return;lk=k;lt=performance.now();note('"'+speaking.name+': '+k.slice(0,50));const i=bs.length>1?(Q[k]=(Q[k]??-1)+1)%bs.length:0;bs[i]?.click();return}
 if(__battle.on){bt=bt||performance.now();note('battle '+__battle.foes.length+'/'+__battle.allies.length);if(performance.now()-bt>3000){bt=0;__combat.end(true)}return}bt=0;
 note((M.label||'-')+' | '+(M.prompt?.verb||'')+' | n'+M.npcs.length+(q&&!valid(q.x,q.z,q.y??height(q.x,q.z))?' MARK INVALID':''));
 if(q){const d=Math.hypot(q.x-p.x,q.z-p.z);if(d>2){const k=Math.min(1,14/d,(d-1.2)/d);p.x+=(q.x-p.x)*k;p.z+=(q.z-p.z)*k;p.y=q.y!=null&&d<16?height(q.x,q.z,q.y):height(p.x,p.z,1e4)}const P=M.prompt;M.rate=P?.band?1:12;if(P?.near&&(!P.band||P.k<P.band[0]+.05))M.press();else M.release()}};
clearInterval(window.__atick);window.__atick=setInterval(()=>{try{tick()}catch(e){note('ERR '+e.message)}},200);
window.__auto=(id)=>{__alog.length=0;last='';was=0;t0=performance.now();__mission.rate=12;for(const k in Q)delete Q[k];const s=__stories.list.find(s=>s.id===id);window.__arun=id;__stories.begin(s);return id};return 'ok'})()

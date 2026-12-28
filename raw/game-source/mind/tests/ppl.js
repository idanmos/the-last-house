const out=[];const show=t=>{const m=mixx();const c={};for(const k in m.c){const q=k.split(':')[1].replace(/[>*]/,'');c[q]=(c[q]||0)+m.c[k]}out.push(t+' near '+m.near+' in '+m.inside+' out '+m.out+' bad '+m.bad+' '+JSON.stringify(c))};
const pops=(sec)=>{let bad=0,ways={};const was=new Map(crowd.map(n=>[n,!n.inside&&n.out!==1]));for(let i=0;i<sec*2;i++){ff(.5,2000);for(const n of crowd){const v=!n.inside&&n.out!==1,w=was.get(n);if(w!==undefined&&v!==w&&Math.hypot(n.x-p.x,n.z-p.z)<75&&!__mind.gone({x:n.x,z:n.z})){const at=__mind.places().some(s=>s.kind==='door'&&Math.hypot(s.x-n.x,s.z-n.z)<1.5);const k=(v?'in':'out')+(at?' door':' POP '+n.kind+' '+(n.gather||''));ways[k]=(ways[k]||0)+1}was.set(n,v)}}return JSON.stringify(ways)};
chooseTime(600);ff(5);const T=TT;
if(T==='day'){for(const m of [times.rise-15,times.rise+40,times.noon,times.set-60]){chooseTime(m);__mind.log=[];ff(30,8000);const w=pops(60);show(Math.round(m)+' '+w);out.push(JSON.stringify(sum()))}}
if(T==='eve'){chooseTime(times.set-5);ff(20);const a=pops(80);show('set '+a);chooseTime(times.set+50);const b=pops(80);show('night '+b);
 chooseTime(720);window.__raining=.9;const c=pops(60);show('rain '+c);window.__raining=0;}
return out

const fr=()=>{const q=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;try{loop(performance.now())}finally{window.requestAnimationFrame=q}};const o=[];
const cnt=()=>crowd.filter(n=>n.villager).length+' villagers, out of doors '+crowd.filter(n=>n.villager&&!n.inside&&n.out!==1).length;
for(const m of [times.set+15,times.set+50]){chooseTime(m);fr();fr();const v=crowd.filter(n=>n.villager&&!n.inside&&n.out!==1&&!__mind.gone(n)).length;const a=ff(70,14000);o.push([Math.round(m),+solar.alt.toFixed(1),'seen '+v,cnt(),a.sim])}
chooseTime(times.rise+40);fr();fr();ff(60,14000);o.push(['morning',+solar.alt.toFixed(1),cnt()]);return o

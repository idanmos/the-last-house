const out=[];chooseTime(600);ff(40);const near=()=>crowd.filter(n=>!n.inside&&n.out!==1&&Math.hypot(n.x-p.x,n.z-p.z)<14&&!n.role&&!n.gather&&n.kind!=='merchant');
const S=[p.x,p.z,p.y];const d0=new Map(near().map(n=>[n,Math.hypot(n.x-p.x,n.z-p.z)]));__mind.log=[];__mind.alarm(p.x,p.z,14,'blade');ff(5);
out.push('blade',d0.size,[...d0].map(([n,d])=>d.toFixed(1)+'>'+Math.hypot(n.x-p.x,n.z-p.z).toFixed(1)).join(' '),JSON.stringify(sum()));
ff(40);__mind.log=[];__mind.alarm(p.x,p.z,200,'horn');ff(3);out.push('horn',JSON.stringify(sum()));
// a gallop down the street
ff(40);__mind.log=[];const v=crowd.filter(n=>_walkerList.includes(n)&&!n.role&&!n.gather&&Math.hypot(n.x-p.x,n.z-p.z)<50).sort((a,b)=>Math.hypot(b.x-p.x,b.z-p.z)-Math.hypot(a.x-p.x,a.z-p.z))[0];
if(v){const a=Math.atan2(v.x-p.x,-(v.z-p.z)),D=Math.hypot(v.x-p.x,v.z-p.z);const R0=p.riding;p.riding=true;p.heading=a;let hits=0,least=9;for(let i=0;i<D/8/SIM_H;i++){p.pace=8;p.heading=a;const k=i*SIM_H*8;p.x=S[0]+Math.sin(a)*k;p.z=S[1]-Math.cos(a)*k;time+=SIM_H;walkers(p,SIM_H,time);for(const n of _walkerList){const d=Math.hypot(n.x-p.x,n.z-p.z);least=Math.min(least,d);if(d<.8&&!n.hitT){n.hitT=1;hits++}}}
p.riding=R0;p.pace=0;for(const n of crowd)n.hitT=0;[p.x,p.z,p.y]=S;out.push('gallop '+D.toFixed(0)+'m hits '+hits+' least '+least.toFixed(2),JSON.stringify(sum()))}
const sv=[cal.m,cal.d];for(let k=0;k<8&&!sabbathNow();k++)setDate(cal.m,cal.d+1);chooseTime(620);__mind.W=0;ff(60);__mind.log=[];ff(60);out.push('sabbath '+sabbathNow(),JSON.stringify(mixx().c),JSON.stringify(sum()));return out

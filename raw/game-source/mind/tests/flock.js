const out=[];chooseTime(600);ff(3);const L=[...new Set(flock.filter(b=>!b.roam).map(b=>b.leader))].sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];if(!L)return 'no flock';
const put=(x,z)=>{p.x=x;p.z=z;p.y=height(x,z,1e4)};put(L.x+22,L.z);const H=()=>flock.filter(b=>b.leader===L);
const st=()=>{const c={};let m=9;const h=H();for(const b of h){c[b.st+(b.dog?'(dog)':'')]=(c[b.st+(b.dog?'(dog)':'')]||0)+1;for(const o of h)if(o!==b)m=Math.min(m,Math.hypot(o.x-b.x,o.z-b.z))}return {t:+time.toFixed(0),L:L.goal&&L.goal.do,Lpos:[L.x|0,L.z|0],c,minGap:+m.toFixed(2),spread:+Math.max(...h.map(b=>Math.hypot(b.x-L.x,b.z-L.z))).toFixed(1),bad:h.filter(b=>!valid(b.x,b.z,height(b.x,b.z,b.y),.15)).length}};
for(let i=0;i<5;i++){ff(40,6000);out.push(st())}
chooseTime(760);ff(90,8000);out.push('noon',st());
// a rider comes at them
const M0=p.pace,R0=p.riding;const h=H()[0];put(h.x+6,h.z);p.heading=-Math.PI/2;const mv=move;for(let i=0;i<60;i++){p.pace=7;p.heading=-Math.PI/2;time+=SIM_H;__mind.me.fast=true;walkers(p,SIM_H,time);beastsStep(SIM_H);flockStep(SIM_H)}out.push('rider',st());p.pace=0;ff(6);out.push(st());chooseTime(times.set+10);ff(150,9000);out.push('dusk',st());return out

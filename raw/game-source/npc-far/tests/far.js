// the far crowd alone, with the walkers: SEC seconds without pictures
const SEC=__SEC__,T=__throng,H=1/30;T.still=1;let tb=0,tw=0,moved=new Map(),n=0;
const seen=new Map(),why={};
for(let i=0;i<SEC*30;i++){time+=H;let a=performance.now();walkers(p,H,time);tw+=performance.now()-a;beastsStep(H);flockStep(H);a=performance.now();T.live(T._t=(T._t||time)+H);const e=performance.now()-a;tb+=e;n++;(T._m||=[]).push(e);
 if(i%30===0)for(const q of T.agents){const s=seen.get(q)||{do:new Set(),d:0,x:q.x,z:q.z,t:0};s.d+=Math.hypot(q.x-s.x,q.z-s.z);s.x=q.x;s.z=q.z;s.t++;if(q.goal)s.do.add(q.goal.do);if(q.lead)s.do.add('family');if(q.rd)s.do.add('road');if(q.door)s.do.add('door');if(q.chat&&!q.goal)s.do.add('chat');seen.set(q,s)}}
const now={};for(const q of T.agents){const k=q.lead?'family':q.rd?'road':q.goal?q.goal.do+(q.goal.here?'*':'>'):q.door?'door>':q.chat?'chat':q.wait>0?'idle':'wander';now[k]=(now[k]||0)+1}
let none=0;for(const s of seen.values())if(!s.do.size)none++;let wall=0;for(const q of T.agents)if(!valid(q.x,q.z,q.y,.12))wall++;
T._m.sort((a,b)=>a-b);const r={agents:T.agents.length,want:T.want,now,seen:seen.size,none,wall,ms:+(tb/n).toFixed(2),p99:+T._m[T._m.length*.99|0].toFixed(1),max:+T._m[T._m.length-1].toFixed(1),walkers:+(tw/n).toFixed(2)};T._m=[];return r

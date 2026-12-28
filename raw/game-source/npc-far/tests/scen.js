// what a far crowd does at an hour, in rain, before a galloping horse, and as the player walks up to them
const T=__throng,H=1/30;T.still=1;T._t??=time;const run=(sec,each)=>{for(let i=0;i<sec*30;i++){time+=H;walkers(p,H,time);ghostStep(H);beastsStep(H);flockStep(H);T.live(T._t+=H);if(i%64===0){garrisonTick();flockTick();banditTick();villageFolk();villageLife()}each&&each(i)}};
const now=()=>{const c={};for(const q of T.agents){const k=q.goal?q.goal.do+(q.goal.here?'*':'>'):q.lead?'family':q.rd?'road':q.chat?'chat':q.wait>0?'idle':'wander';c[k]=(c[k]||0)+1}return c};
const out={at:[p.x|0,p.z|0]};
for(const h of HOURS){hour=h;await B.go(1500);run(1);__mind.world.at=-9;run(50);out['h'+h]=[T.agents.length,now()]}
hour=10;await B.go(1500);run(1);__mind.world.at=-9;run(40);
// continuity: people who come near keep their errand
{let up=0,kept=0,down=0,kd=0;const inA=new Set(T.agents);const was=new Map();const x0=p.x,z0=p.z;
 run(90,i=>{for(const n of T.agents)was.set(n,n.goal);});
 const seen=new Set();run(60,i=>{for(const n of crowd)if(n.thr&&!seen.has(n)&&was.has(n)){seen.add(n);const g=was.get(n);if(!g||g.do==='aside'||g.do==='flee')continue;up++;if(g===n.goal)kept++;else (out.lostTo||=[]).push(g.do+(g.here?'*':'')+'/'+(n.goal?n.goal.do:'-')+'/'+n.wait.toFixed(1));}for(const n of T.agents)was.set(n,n.goal)});out.near={up,kept}}
// a gallop: everybody within its path steps aside
{const m=T.agents.filter(n=>{const d=Math.hypot(n.x-p.x,n.z-p.z);return d>13&&d<24}).slice(0,1)[0];if(m){const a=Math.atan2(m.x-p.x,p.z-m.z);p.heading=a;p.riding=true;p.pace=9;const b=[m.x,m.z],L=T.agents.length;let c=0;const w=__mind.log=[];run(1.5);p.riding=false;p.pace=0;out.gallop={target:m.goal&&m.goal.do,aside:w.filter(l=>l[3]==='aside').length};__mind.log=null}}
{let w=__mind.log=[];__mind.alarm(p.x,p.z,40,'blade');run(1.5);out.blade={flee:w.filter(l=>l[3]==='flee').length,far:T.agents.filter(n=>n.goal&&n.goal.do==='flee').length};w.length=0;run(8);__mind.alarm(p.x,p.z,700,'horn');run(1.5);out.horn={listen:w.filter(l=>l[3]==='listen').length};__mind.log=null}
let wall=0;for(const q of T.agents)if(!valid(q.x,q.z,q.y,.12))wall++;out.wall=wall;out.nan=T.agents.filter(q=>!(q.x+q.z+q.y+q.angle+q.gait+q.phase<1e9)).length;
out.ghosts=ghosts.map(g=>[+(g.go??9).toFixed(1),!!g.idle]);out.places=__mind.places().reduce((c,s)=>(c[s.kind]=(c[s.kind]||0)+1,c.no=(c.no||0)+(s.no>1),c),{});
return out

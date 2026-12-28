// how errands end: arrived, given up; and who hovers
const T=__throng,H=1/30;T.still=1;T._t??=time;__mind.log=[];let hov=0,cnt=0;const pos=new Map();
for(const h of [10,23]){hour=h;await B.go(2000);__mind.world.at=-9;for(let i=0;i<30*60;i++){time+=H;walkers(p,H,time);T.live(T._t+=H);if(i%150===0){for(const n of [...T.agents,...crowd.filter(n=>n.tx!==undefined&&Math.hypot(n.x-p.x,n.z-p.z)<60)]){if(!n.goal||n.tx===undefined||n.wait>0||n.chat||n.talk)continue;const q=pos.get(n);cnt++;if(q&&q[2]===n.goal&&Math.hypot(q[0]-n.x,q[1]-n.z)<.5)hov++;pos.set(n,[n.x,n.z,n.goal])}}}}
const c={};for(const l of __mind.log){c[l[3]]=(c[l[3]]||0)+1}return {hov,cnt,c,want:T.want,agents:T.agents.length}

// Sabbath, saving on the water, horse, open sail, first person, leaving by the map. arg: id of a berth where the player stands
const id=arg,S=__sail,b=S.boats.get(id),o={},wait=ms=>new Promise(r=>setTimeout(r,ms)),st=(k,f)=>{for(let i=0;i<k*60&&S.aboard;i++){time+=1/60;f&&f();S.move(1/60)}};
const s0=window.sabbathNow,was=b.sabbath;window.sabbathNow=()=>true;b.sabbath=1;S.board(b);o.sabbath=S.aboard?'BOARDED':'refused';window.sabbathNow=s0;b.sabbath=was;
S.board(b);st(9);o.shore=S.shore.map(v=>+v.toFixed(1));toggleRide();o.riding=p.riding;
const w=__wind;o.wind=[w.x,w.z,w.speed].map(v=>+v.toFixed(2));const Y=Math.atan2(w.x,-w.z);keys.add('KeyW');let mv=0;st(45,()=>{yaw=Y;mv=Math.max(mv,b.v)});keys.clear();o.sail=+b.up.toFixed(2);o.fill=+b.fill.toFixed(2);o.v=+mv.toFixed(2);o.h=[+b.h.toFixed(2),+Y.toFixed(2)];
o.far=+Math.hypot(p.x-S.shore[0],p.z-S.shore[2]).toFixed(1);__play.save();await wait(1500);
const L=Object.keys(localStorage).map(k=>[k,localStorage[k]]).filter(([k,v])=>/"pos"/.test(v)).map(([k,v])=>[k,JSON.parse(v).pos]);o.saved=L;return JSON.stringify(o)

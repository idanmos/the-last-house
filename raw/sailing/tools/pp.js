const fr=(n)=>new Promise(r=>{const f=()=>n--?requestAnimationFrame(f):r();f()});const h=[p.x,p.y,p.z],Y=yaw;
for(const d of [30,80,140,200,260,200,140,80,30,0]){p.x=h[0]-d*.86;p.z=h[2]+d*.5;p.y=height(p.x,p.z,p.y);await fr(3)}p.y=h[1];yaw=Y;await fr(25);return crowd.filter(n=>n.combat==='boat').length

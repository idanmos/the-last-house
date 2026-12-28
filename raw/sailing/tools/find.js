// arg: JSON {near:[x,z], R} : the nearest berths to a place, with a spot to stand beside
if(!window.__sail){await new Promise((r,j)=>{const s=document.createElement('script');s.src='sail.js?x='+Math.random();s.onload=r;s.onerror=j;document.head.append(s)})}
const q=JSON.parse(arg||'{}'),me=[p.x,p.y,p.z],[cx,cz]=q.near||[p.x,p.z],R=q.R||60,T=q.T||0;const S=__sail;
if(q.ships)S.ships=q.ships; if(q.boats){window.__boat.placed=__villageKit[q.boats].boats.map(([x,z,t])=>[x,z,t,8.4,2.3])}
const out=[];const step=q.step||1.5;for(let x=cx-R;x<=cx+R;x+=step)for(let z=cz-R;z<=cz+R;z+=step){if(Math.hypot(x-cx,z-cz)>R||__sail.dry(x,z))continue;for(let k=0;k<(q.only?1:12);k++){const b={x,z,h:q.only??k*Math.PI/12};if(!S.free(b))continue;out.push([Math.hypot(x-cx,z-cz),b])}}
out.sort((a,b)=>a[0]-b[0]);const res=[];let n=0;for(const [d,b] of out){if(res.length>=(q.n||4)||n++>4000)break;if(res.some(r=>Math.hypot(r.x-b.x,r.z-b.z)<(q.gap??6)))continue;const s=S.standBy(b);if(!s)continue;const w=__seaAt(b.x,b.z);if(T&&s[1]-w<T)continue;res.push({x:+b.x.toFixed(1),z:+b.z.toFixed(1),h:+b.h.toFixed(3),d:+d.toFixed(1),stand:[+s[0].toFixed(1),+(s[1]-w).toFixed(2),+s[2].toFixed(1)],off:+Math.hypot(s[0]-b.x,s[2]-b.z).toFixed(1)})}
return {tested:out.length,res}

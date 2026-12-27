globalThis.FLOOD=(R=45,G=.6)=>{pressed=3;const X0=p.x,Z0=p.z,keep=[p.x,p.z,p.y],V=new Map(),back=new Map(),key=(i,j,y)=>i+','+j+','+Math.round(y/1.2),Q=[[0,0,p.y]],k0=key(0,0,p.y);V.set(k0,Q[0]);const out=new Set();let drops=0;
 const go=(a,dx,dz)=>{p.x=X0+a[0]*G;p.z=Z0+a[1]*G;p.y=a[2];for(let s=0;s<4;s++){const x=p.x+dx*G/4,z=p.z+dz*G/4;if(!canWalk(x,z))return null;const h=height(x,z,p.y);p.x=x;p.z=z;p.y=h}return p.y};
 for(let q=0;q<Q.length&&Q.length<40000;q++){const a=Q[q],ka=key(...a);if(Math.hypot(a[0],a[1])*G>R){out.add(ka);continue}
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const y=go(a,dx,dz);if(y==null)continue;const n=[a[0]+dx,a[1]+dz,y],k=key(...n);if(!V.has(k)){V.set(k,n);Q.push(n)}if(!back.has(k))back.set(k,[]);back.get(k).push(ka)}}
 const ok=new Set([k0,...out]),S=[...ok];while(S.length)for(const k of back.get(S.pop())||[])if(!ok.has(k)){ok.add(k);S.push(k)}
 const bad=[...V].filter(([k])=>!ok.has(k)).map(([,n])=>n),seen=new Set(),pits=[],at=new Map(bad.map(n=>[n[0]+','+n[1],n]));
 for(const n of bad){const s=n[0]+','+n[1];if(seen.has(s))continue;const T=[n];seen.add(s);let c=0;while(T.length){const m=T.pop();c++;for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=(m[0]+dx)+','+(m[1]+dz);if(at.has(k)&&!seen.has(k)){seen.add(k);T.push(at.get(k))}}}pits.push([c,+(X0+n[0]*G).toFixed(1),+(Z0+n[1]*G).toFixed(1),+n[2].toFixed(1)])}
 [p.x,p.z,p.y]=keep;pressed=0;globalThis.VIS=V;globalThis.VO=[X0,Z0,G];return {cells:V.size,out:out.size,pits:pits.sort((a,b)=>b[0]-a[0]).slice(0,12)}};

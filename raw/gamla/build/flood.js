(async()=>{ const H=await (await fetch('_houses.json')).json(), K=__villageKit.gamla, X0=K.breach[0]-62.37, Z0=K.breach[1]-35.95, R=__regions, S=.4, t0=performance.now();
 const sv={x:p.x,y:p.y,z:p.z}; window.__flooding=1;
 const start=K.gateInside, seen=new Map(), Q=[]; const put=(i,j,y,b)=>{const k=i+','+j+','+Math.round(y/1.6); if(!seen.has(k)){seen.set(k,b);Q.push([i,j,y]);}};
 const gy=(x,z,y)=>{ p.x=x;p.z=z;p.y=y; const a=R.heightAt(x,z)??-1e9,b=__siteFloor(x,z)??-1e9; return Math.max(a,b); };
 put(Math.round((start[0]-X0)/S),Math.round((start[1]-Z0)/S),R.heightAt(...start),0); let h=0,blk=0,drop=0; const cells=new Map();
 while(h<Q.length&&performance.now()-t0<50000&&h<2e6){ const [i,j,y]=Q[h++]; const c=i+','+j; if(!cells.has(c))cells.set(c,[]); cells.get(c).push(y);
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){ const x=X0+(i+a)*S,z=Z0+(j+b)*S; if(j+b>540/S*1||Math.abs(i+a)*S>260||(j+b)*S<-440||(j+b)*S>215)continue; p.x=X0+i*S;p.z=Z0+j*S;p.y=y; if(!valid(x,z,y)){blk++;continue;} const n=gy(x,z,y); if(n>y+.75){blk++;continue;} if(n<y-1.2){drop++;} put(i+a,j+b,n,1); } }
 const at=(x,z,r,y)=>{ const ci=Math.round((x-X0)/S),cj=Math.round((z-Z0)/S),q=Math.ceil(r/S); for(let a=-q;a<=q;a++)for(let b=-q;b<=q;b++){const v=cells.get((ci+a)+','+(cj+b)); if(v&&(y===undefined||v.some(u=>Math.abs(u-y)<1.2)))return true;} return false; };
 const yo=R.yOff; const kit={}; for(const k in K) if(Array.isArray(K[k])&&K[k].length===2) kit[k]=at(K[k][0],K[k][1],1);
 let inn={},no=[]; for(const [E,N,f,kd,P] of H){ const ok=at(X0+N,Z0+E,1,f+yo); inn[kd]=inn[kd]||[0,0]; inn[kd][ok?0:1]++; if(!ok&&no.length<400)no.push([E,N,f,kd]); }
 Object.assign(p,sv); window.__fl={cells,no,X0,Z0,S}; return JSON.stringify({ms:performance.now()-t0|0,visited:h,left:Q.length-h,blk,drop,kit,inn,no:no.slice(0,12)}); })()

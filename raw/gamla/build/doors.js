(async()=>{const L=await (await fetch('_doors.json')).json(),K=__villageKit.gamla,X0=K.breach[0]-62.37,Z0=K.breach[1]-35.95,R=__regions,yo=R.yOff,S=.12,sv={x:p.x,y:p.y,z:p.z},bad=[],t0=performance.now();let ok=0,done=0;
for(const [oe,on,ie,inn,f] of L){ if(performance.now()-t0>55000)break; done++; const seen=new Set(),Q=[[0,0,f+yo]],a0=X0+on,b0=Z0+oe,ta=X0+inn,tb=Z0+ie;let hit=false,h=0;
 // start: the outside point, or the nearest free one
 p.x=a0;p.z=b0;p.y=f+yo; if(!valid(a0,b0,f+yo)){let g=false;for(let r=.2;r<.9&&!g;r+=.2)for(let q=0;q<8&&!g;q++){const x=Math.round(r*Math.cos(q*.785)/S),z=Math.round(r*Math.sin(q*.785)/S);if(valid(a0+x*S,b0+z*S,f+yo)){Q[0]=[x,z,f+yo];g=true;}}}
 while(h<Q.length&&h<4000){const [i,j,y]=Q[h++];if(Math.hypot(a0+i*S-ta,b0+j*S-tb)<.35){hit=true;break;}for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=(i+u)*1000+j+v;if(seen.has(k)||Math.hypot(i+u,j+v)*S>4)continue;const x=a0+(i+u)*S,z=b0+(j+v)*S;p.x=a0+i*S;p.z=b0+j*S;p.y=y;if(!valid(x,z,y))continue;p.x=x;p.z=z;const n=Math.max(R.heightAt(x,z)??-1e9,__siteFloor(x,z)??-1e9);if(n>y+.75)continue;seen.add(k);Q.push([i+u,j+v,n]);}}
 if(hit)ok++;else bad.push([oe,on,f,Q.length]);}
Object.assign(p,sv);return JSON.stringify({ok,done,all:L.length,n:bad.length,bad:bad.slice(0,30)});})()

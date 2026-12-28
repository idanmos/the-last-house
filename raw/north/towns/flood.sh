#!/bin/bash
# flood.sh port town "startE,startN" : how far one can walk; which places and rooms are reached
cd "$(dirname "$0")"; python3 - "$@" <<'P'
import sys,json,pickle,urllib.request
port,t,s=int(sys.argv[1])+1000,sys.argv[2],[float(v) for v in sys.argv[3].split(',')]; d=pickle.load(open(t+'/town.pkl','rb')); E0,N0,g=d['grid']; nj,ni=d['H'].shape
H=[]
for h in d['houses']:
    P0,P1,Q0,Q1=h[5:9]; pm,qm=[[(a[k]+b[k])/2 for k in(0,1)] for a,b in((P0,P1),(Q0,Q1))]
    for z in(.25,.8): H.append([pm[0]+(qm[0]-pm[0])*z,pm[1]+(qm[1]-pm[1])*z,float(h[2]),str(h[3])+('1' if z<.5 else '2')])
json.dump(H,open('/tmp/dist10/_h.json','w'))
js="""(async()=>{ const H=await (await fetch('_h.json?'+Date.now())).json(), G=__%s, K=G.kit, [X0,Z0]=G.toGame(0,0), R=__regions, S=(window.__fs||.4), t0=performance.now(), sv={x:p.x,y:p.y,z:p.z};
 let F=window.__fl; if(!F||%d){ F=window.__fl={seen:new Map(),Q:[],h:0,cells:new Map()}; const y=R.heightAt(X0+%f,Z0+%f); F.Q.push([Math.round(%f/S),Math.round(%f/S),y]); }
 const {seen,Q,cells}=F, gy=(x,z,y)=>{p.x=x;p.z=z;p.y=y;return Math.max(R.heightAt(x,z)??-1e9,__siteFloor(x,z)??-1e9);};
 while(F.h<Q.length&&performance.now()-t0<45000){ const [i,j,y]=Q[F.h++],c=i+','+j; if(!cells.has(c))cells.set(c,[]); cells.get(c).push(y);
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){ const x=X0+(i+a)*S,z=Z0+(j+b)*S; if((i+a)*S<%f||(i+a)*S>%f||(j+b)*S<%f||(j+b)*S>%f)continue; p.x=X0+i*S;p.z=Z0+j*S;p.y=y; if(!valid(x,z,y))continue; const n=gy(x,z,y); if(n>y+.75)continue; const k=(i+a)+','+(j+b)+','+Math.round(n/1.6); if(!seen.has(k)){seen.set(k,1);Q.push([i+a,j+b,n]);} } }
 const at=(x,z,r,y)=>{const ci=Math.round((x-X0)/S),cj=Math.round((z-Z0)/S),q=Math.ceil(r/S);for(let a=-q;a<=q;a++)for(let b=-q;b<=q;b++){const v=cells.get((ci+a)+','+(cj+b));if(v&&(y===undefined||v.some(u=>Math.abs(u-y)<1.3)))return true;}return false;};
 const kit={},one=(v)=>Array.isArray(v[0])?v.map(one):at(v[0],v[1],1,v[2]>-1e4&&v.length>2?v[2]:undefined); for(const k in K) if(Array.isArray(K[k])&&K[k].length&&k!=='boats'&&(typeof K[k][0]==='number'||Array.isArray(K[k][0]))) kit[k]=one(K[k]);
 const inn={},no=[]; for(const [E,N,f,kd] of H){const ok=at(X0+N,Z0+E,1,f+R.yOff);inn[kd]=inn[kd]||[0,0];inn[kd][ok?0:1]++;if(!ok)no.push([E.toFixed(1),N.toFixed(1),kd]);}
 Object.assign(p,sv); return JSON.stringify({left:Q.length-F.h,visited:F.h,kit,inn,no:no.slice(0,25)}); })()"""
A=(t,1,s[1],s[0],s[1],s[0],N0+1,N0+nj*g-1,E0+1,E0+ni*g-1)
for k in range(12):
    r=urllib.request.urlopen(urllib.request.Request('http://localhost:%d'%port,json.dumps(dict(js=js%A)).encode()),timeout=170).read().decode(); A=(t,0)+A[2:]
    try: q=json.loads(json.loads(r))
    except Exception: print(r[:600]); break
    if not q['left']: break
print(json.dumps(q)[:3000])
P

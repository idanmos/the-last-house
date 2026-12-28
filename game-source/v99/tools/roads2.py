# Least-cost ancient roads over the elevation model: python3 roads.py sites_in.json out.json land/
# Cost of a step = length * (1 + (grade/0.10)^2 ...), a walker or a loaded beast avoids steep ground; the way must pass each known place.
import json,sys,base64,glob,math,numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
S,ST=65,30.0; land=sys.argv[3]; T=S-1
ix0,ix1,iz0,iz1=-19,16,-36,30; W=(ix1-ix0+1)*T+1; H=(iz1-iz0+1)*T+1; D=np.full((H,W),np.nan,np.float32)
for f in glob.glob(land+'/chunks/*'):
    for k,b in json.load(open(f)).items():
        ix,iz=map(int,k.split('_')); a=np.frombuffer(base64.b64decode(b),'<i2').reshape(S,S)/10
        r,c=(iz-iz0)*T,(ix-ix0)*T; D[r:r+S,c:c+S]=a
X0,Z0=ix0*1920.0,iz0*1920.0
d=json.load(open(sys.argv[1])); sites=[(s['x'],s['z'],s['id']) for s in d['sites'] if 'x' in s and s.get('type') in ('village','city','town') or 'x' in s and s.get('houses')]
MOV=[(0,1),(1,0),(1,1),(1,-1),(1,2),(2,1),(1,-2),(2,-1),(1,3),(3,1),(1,-3),(3,-1)]
def h(x,z):
    c=(x-X0)/ST;r=(z-Z0)/ST;c0,r0=int(c),int(r);a,b=c-c0,r-r0
    return float((D[r0,c0]*(1-a)+D[r0,c0+1]*a)*(1-b)+(D[r0+1,c0]*(1-a)+D[r0+1,c0+1]*a)*b)
def route(P):
    xs=[p[0] for p in P];zs=[p[1] for p in P];M=5000
    c0=max(0,int((min(xs)-M-X0)/ST));c1=min(W-1,int((max(xs)+M-X0)/ST));r0=max(0,int((min(zs)-M-Z0)/ST));r1=min(H-1,int((max(zs)+M-Z0)/ST))
    E=D[r0:r1+1,c0:c1+1];h_,w=E.shape;N=h_*w;I,J,C=[],[],[];idx=np.arange(N).reshape(h_,w)
    for dr,dc in MOV:
        a=(slice(0,h_-dr),slice(max(0,-dc),w-max(0,dc)));b=(slice(dr,h_),slice(max(0,dc),w-max(0,-dc)))
        L=math.hypot(dr,dc)*ST;g=np.abs(E[b]-E[a])/L;c=L*(1+(g/0.09)**2+(g/0.16)**6)*np.where(np.minimum(E[a],E[b])<-393.5,20000,1);ok=np.isfinite(c)
        I.append(idx[a][ok]);J.append(idx[b][ok]);C.append(np.minimum(c[ok],1e7))
    I,J,C=map(np.concatenate,(I,J,C)); xg=X0+(c0+np.arange(w))*ST;zg=Z0+(r0+np.arange(h_))*ST;XX,ZZ=np.meshgrid(xg,zg)
    cost=None;prev=[]
    for i,(x,z,rad) in enumerate(P):
        near=np.flatnonzero((np.hypot(XX-x,ZZ-z)<=max(rad,ST)).ravel())
        if i==0: near=near[[np.argmin(np.hypot(XX-x,ZZ-z).ravel()[near])]];cost={int(n):0.0 for n in near};continue
        src=np.array(list(cost));sc=np.array([cost[n] for n in src]); G=coo_matrix((np.r_[C,C,sc+1e-6],(np.r_[I,J,np.full(len(src),N)],np.r_[J,I,src])),shape=(N+1,N+1)).tocsr()
        dist,pr=dijkstra(G,indices=N,return_predecessors=True);prev.append(pr)
        if i==len(P)-1: near=near[[np.argmin(np.hypot(XX-x,ZZ-z).ravel()[near])]]
        cost={int(n):float(dist[n]) for n in near if np.isfinite(dist[n])}
    n=min(cost,key=cost.get);out=[n]
    for pr in reversed(prev):
        while pr[n]!=N: n=int(pr[n]);out.append(n)
    out=out[::-1];pts=[(X0+(c0+n%w)*ST,Z0+(r0+n//w)*ST) for n in out]
    q=[pts[0]]; 
    for p in pts[1:]:
        if p!=q[-1]: q.append(p)
    q[0]=P[0][:2];q[-1]=P[-1][:2]
    for _ in range(3): q=[q[0]]+[tuple((q[i-1][k]+2*q[i][k]+q[i+1][k])/4 for k in (0,1)) for i in range(1,len(q)-1)]+[q[-1]]
    res=[q[0]];acc=0 # even points about 24 m apart
    for a,b in zip(q,q[1:]):
        L=math.hypot(b[0]-a[0],b[1]-a[1]);t=24-acc
        while t<=L: res.append((a[0]+(b[0]-a[0])*t/L,a[1]+(b[1]-a[1])*t/L));t+=24
        acc=(acc+L)%24
    res.append(q[-1]);return res
la0,lo0=31.7781,35.2354; old={r['id']:r for r in d['roads']}
def ll(la,lo): # fitted from the sites themselves
    return A@np.array([lo,la,1]),B@np.array([lo,la,1])
Q=np.array([[s['lon'],s['lat'],1] for s in d['sites'] if 'x' in s]);A=np.linalg.lstsq(Q,np.array([s['x'] for s in d['sites'] if 'x' in s]),rcond=None)[0];B=np.linalg.lstsq(Q,np.array([s['z'] for s in d['sites'] if 'x' in s]),rcond=None)[0]
for r in d['roads']:
    if r['id']!='r_engedi':continue
    P=[]
    r['path']=[q for q in r['path'] if tuple(q)!=(31.6,35.44)]
    for k,(la,lo) in enumerate(r['path']):
        x,z=map(float,ll(la,lo));s=min(sites,key=lambda s:math.hypot(s[0]-x,s[1]-z));at=math.hypot(s[0]-x,s[1]-z)<250
        P.append((x,z,60 if at or k in(0,len(r['path'])-1) else 1200))
    if any(not np.isfinite(h(p[0],p[1])) for p in P): print('skip',r['id']);continue
    q=route(P);xyz=[[round(x,1),round(h(x,z),1),round(z,1)] for x,z in q]
    g=[abs(b[1]-a[1])/max(1,math.hypot(b[0]-a[0],b[2]-a[2])) for a,b in zip(xyz,xyz[1:])];o=r['xyz'];go=[abs(b[1]-a[1])/max(1,math.hypot(b[0]-a[0],b[2]-a[2])) for a,b in zip(o,o[1:])]
    print(r['id'],len(xyz),'km',round(len(xyz)*.024,1),'was',round(len(o)*.06,1),'max',round(max(g),2),'was',round(max(go),2),'>15%:',round(np.mean(np.array(g)>.15),3),'was',round(np.mean(np.array(go)>.15),3));r['xyz']=xyz
json.dump(d,open(sys.argv[2],'w'),ensure_ascii=False,separators=(',',':'))

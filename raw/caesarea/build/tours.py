# closed walks through the town for the people who go about -> adds "tours" to ../v2/extra.json. A walk goes through three to five points of the streets and squares and back to its start.
import json,numpy as np
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import dijkstra; from scipy.ndimage import distance_transform_edt
w=np.load('../v2/walk.npz'); a=w['a'].astype(int); x0,z0,z=[float(w[k]) for k in('x0','z0','z')]; H,W=a.shape; R=np.random.default_rng(11); kit=json.load(open('scene2.json'))['kit']
free=(a<32767)&(a>-32768); room=distance_transform_edt(free)*z; ok=room>.8; idx=np.arange(H*W).reshape(H,W); r,c,v=[],[],[]          # keep 0.8 m from every wall and stall
for A,B,HA,HB,l in((idx[:,:-1],idx[:,1:],a[:,:-1],a[:,1:],1),(idx[:-1],idx[1:],a[:-1],a[1:],1),(idx[:-1,:-1],idx[1:,1:],a[:-1,:-1],a[1:,1:],1.42),(idx[1:,:-1],idx[:-1,1:],a[1:,:-1],a[:-1,1:],1.42)):
    q=ok.ravel()[A]&ok.ravel()[B]&(abs(HA-HB)<=14*l); r.append(A[q]);c.append(B[q]);v.append(l*(1+1.2*(room.ravel()[B[q]]<1.6)))
r,c,v=map(np.concatenate,(r,c,v)); g=coo_matrix((v,(r,c)),shape=(H*W,)*2).tocsr(); at=lambda p:(int((p[1]-z0)/z),int((p[0]-x0)/z))
def spot(p,rad):      # a free place near p
    j,i=at(p); n=int(rad/z); J,I=np.mgrid[max(0,j-n):min(H,j+n),max(0,i-n):min(W,i+n)]; J,I=J[ok[J,I]],I[ok[J,I]]
    if not len(J): return None
    k=R.integers(len(J)); return J[k]*W+I[k]
MAIN='quay market passage plot synagogue_door gate_n gate_e gate_s bema birds temple theatre hippodrome harbour'.split(); hubs=[kit[k] for k in MAIN if k in kit]; d0=dijkstra(g,directed=False,indices=spot(kit['quay'],6)); print('reached from the quay: %d%%'%(100*np.isfinite(d0).sum()/ok.sum()))
def clear(p,q):       # straight, free and level all the way
    n=int(np.hypot(*(np.subtract(q,p)))*2)+1; t=np.linspace(0,1,n+1); J=np.round(p[0]+(q[0]-p[0])*t).astype(int); I=np.round(p[1]+(q[1]-p[1])*t).astype(int); h=a[J,I]; return ok[J,I].all() and abs(h-(h[0]+(h[-1]-h[0])*t)).max()<=5 and n<120
tours=[]; tot=0
while len(tours)<70:
    h=hubs[len(tours)%len(hubs)]; pts=[]
    for _ in range(R.integers(3,6)):
        for _ in range(20):
            s=spot(h,R.choice([25,60,110]))
            if s is not None and np.isfinite(d0[s]): pts.append(s); break
    if len(pts)<3: hubs.remove(h); print('no way at',h); continue
    path=[]
    for s,t in zip(pts,pts[1:]+pts[:1]):
        _,pr=dijkstra(g,directed=False,indices=s,return_predecessors=True,limit=900); L=[]
        while t!=s and t>=0: L.append(divmod(t,W)); t=pr[t]
        path+=[divmod(s,W)]+L[::-1]
    out=[path[0]]; i=0
    while i<len(path)-1:
        j=i+1
        while j<len(path)-1 and clear(path[i],path[j+1]): j+=1
        out.append(path[j]); i=j
    if out[0]==out[-1]: out.pop()
    if len(out)<4: continue
    T=[[round(x0+(i+.5)*z,2),round(a[j,i]/50,2),round(z0+(j+.5)*z,2)] for j,i in out]; tot+=sum(np.hypot(p[0]-q[0],p[2]-q[2]) for p,q in zip(T,T[1:])); tours.append(T)
e=json.load(open('../v2/extra.json')); e['tours']=tours; json.dump(e,open('../v2/extra.json','w'),separators=(',',':')); print(len(tours),'walks, %.1f km, points %d'%(tot/1000,sum(map(len,tours))))

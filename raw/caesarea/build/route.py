# shortest walks from the quay to every place of the story, on the walking grid -> route.json (for walk.js)
import numpy as np,json
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import dijkstra
w=np.load('../v2/walk.npz'); a=w['a'].astype(int); x0,z0,z,b=[float(w[k]) for k in('x0','z0','z','base')]; k=json.load(open('scene2.json'))['kit']; H,W=a.shape
f=(a<32767)&(a>-32768); f2=f.copy(); f2[1:-1,1:-1]&=f[:-2,1:-1]&f[2:,1:-1]&f[1:-1,:-2]&f[1:-1,2:]; idx=np.arange(H*W).reshape(H,W); r,c=[],[]
for A,B,HA,HB in((idx[:,:-1],idx[:,1:],a[:,:-1],a[:,1:]),(idx[:-1],idx[1:],a[:-1],a[1:])): q=f.ravel()[A]&f.ravel()[B]&(abs(HA-HB)<=22); r.append(A[q]);c.append(B[q])
r,c=np.concatenate(r),np.concatenate(c); cost=1+4*(~f2.ravel()[c]); g=coo_matrix((cost,(r,c)),shape=(H*W,)*2).tocsr(); at=lambda p:int((p[1]-z0)/z)*W+int((p[0]-x0)/z)
s=at(k['quay']); d,pr=dijkstra(g,directed=False,indices=s,return_predecessors=True); out={}
def tgt(p):
    j,i=int((p[1]-z0)/z),int((p[0]-x0)/z); J,I=np.mgrid[max(0,j-24):j+25,max(0,i-24):i+25]; ok=(J<H)&(I<W); J,I=J[ok],I[ok]; q=J*W+I; e=np.hypot(J-j,I-i)+1e9*~np.isfinite(d[q]); return q[e.argmin()],e.min()*z
for n,p in k.items():
    t,e=tgt(p); L=[]
    if e>1e6: print(n,'NOT REACHED'); continue
    while t!=s: L.append([round(x0+(t%W+.5)*z,2),round(z0+(t//W+.5)*z,2)]); t=pr[t]
    out[n]=L[::-1]; print(n,'off by %.1f m, walk %d m'%(e,len(L)*z))
json.dump(out,open('route.json','w'))

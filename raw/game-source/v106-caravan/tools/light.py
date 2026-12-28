# ---- light: how much open sky every point sees past the animal, its load and the ground, with one bounce, traced once here
import trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector
K1=np.random.default_rng(3);nr=128;gu=(np.arange(nr)+.5)/nr;gv=(np.arange(nr)*.61803398875)%1;HEM=np.stack([np.sqrt(gu)*np.cos(6.2832*gv),np.sqrt(gu)*np.sin(6.2832*gv),np.sqrt(1-gu)],1)
def soup(parts): # parts: (v, i, colour)
    k=0;v=[];f=[];c=[]
    for a,i,q in parts: v.append(a);f.append(i+k);c.append(q);k+=len(a)
    return trimesh.Trimesh(np.vstack(v),np.vstack(f),process=False),np.vstack(c)
def gsoup(g): return np.vstack(g.v),np.vstack(g.i),np.vstack(g.c)
def seen(v,n,scene):
    m,col=scene;R=RayMeshIntersector(m);n=norm(n);t=norm(np.cross(n,np.where(np.abs(n[:,1:2])<.9,[[0,1.,0]],[[1.,0,0]])));b=np.cross(n,t);E=np.zeros(len(v));E0=np.zeros(len(v));lum=col.mean(1);fc=lum[m.faces].mean(1);sky=lambda d:np.where(d[:,1]>0,.75+.25*d[:,1],0.)
    for s in range(0,nr,16):
        h=HEM[s:s+16];d=(t[:,None]*h[None,:,0:1]+b[:,None]*h[None,:,1:2]+n[:,None]*h[None,:,2:3]).reshape(-1,3);o=np.repeat(v+n*.004,16,0);tri=R.intersects_first(o,d);hit=tri>=0
        gd=(~hit)&(d[:,1]<-1e-3);x=o+d*(-(o[:,1])/np.minimum(d[:,1],-1e-3))[:,None];under=1-.55*np.exp(-(x[:,0]/.55)**2-((x[:,2]-.05)/1.1)**2)*GROUND;L=np.where(hit,.55*fc[np.maximum(tri,0)],np.where(gd,.36*under,sky(d)))
        E+=L.reshape(-1,16).sum(1);E0+=np.where(d[:,1]<0,.36,sky(d)).reshape(-1,16).sum(1)
    return np.clip(E/np.maximum(E0,1e-6),0,1)
GROUND=1.
body=(BODS[1][0],BODS[1][4],BODS[1][2]);fine=(BODS[0][0],BODS[0][4],BODS[0][2]);sad=gsoup(SAD)
aoS=0
full=[soup([fine,sad,gsoup(l)]) for l in loads];bare=soup([fine])
for k,l in enumerate(loads): l.ao=seen(np.vstack(l.v),np.vstack(l.n),full[k]);print('load light',k,l.ao.mean().round(2))
SAD.ao=np.mean([seen(np.vstack(SAD.v),np.vstack(SAD.n),full[k]) for k in(0,1,4)],0)
for v,n,c,w,I,g in BODS: # free skin, and the skin of a loaded camel, side by side
    a=seen(v,n,bare);b=np.mean([seen(v,n,full[k]) for k in(0,1)],0);eye=g>.5;out['body'].append(pack(v,n,c,w,I,gloss=np.where(eye,1.,.8*b),ao=np.where(eye,1.,a)))
hg.ao=np.ones(hg.k);GROUND=0.
camp_=soup([gsoup(K),(np.array([(-9,0,-9),(9,0,-9),(9,0,9),(-9,0,9.)]),np.array([(0,2,1),(0,3,2)]),np.full((4,3),.36))]);K.ao=seen(np.vstack(K.v),np.vstack(K.n),camp_);print('camp light',K.ao.mean().round(2))
full_=lambda g:pack(np.vstack(g.v),np.vstack(g.n),np.vstack(g.c),np.vstack(g.w),np.vstack(g.i),np.vstack(g.u),np.concatenate(g.m),g.ao)
out['hair']=full_(hg);out['saddle']=full_(SAD);out['loads']=[full_(l) for l in loads];S.ao=np.full(S.k,.6);out['saddleMid']=lighter(SAD,1800,1,SAD.ao)
out['loadsFar']=[lighter(l,t,1,l.ao) for l,t in zip(loads,(900,1000,1200,1100,500))];out['camp']=lighter(K,17000,2,K.ao);out['campFar']=lighter(K,3400,2,K.ao)

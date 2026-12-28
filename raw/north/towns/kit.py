# Mesh kit: collects stones, sheets, lathes and beams, then turns them into flat vertex arrays.
# Street space: x = across (east +), y = up (metres above sea), z = -s, where s runs north along the street.
import numpy as np
R=np.random.default_rng(66)
PAVE,ASHLAR,RUBBLE,PLASTER,WOOD,CLOTH,EARTH,CLAY,THATCH,LEAF=range(10)
SC=np.array([1.6,1.8,1.5,2.2,1.0,.45,1.6,.8,1.6,1.])   # metres covered by one texture tile
def c(*rgb): return np.array(rgb)/255
def norm(a): return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
class Mesh:
    def __init__(s): s.b=[]; s.q=[]          # finished parts, queued stones
    def add(s,P,N,UV,L,T,F,far=1):          # far: 1 = also drawn far away
        n=len(P); s.b.append((np.asarray(P,'f4'),np.asarray(N,'f4'),np.asarray(UV,'f4'),np.broadcast_to(L,(n,)).astype('u1'),np.broadcast_to(T,(n,3)).astype('f4'),np.asarray(F,'i4'),far))
    # ---- stone: a block seen from the front. o = lower left corner, u,v = edge directions, n = outward
    def stone(s,o,u,v,n,w,h,d,layer,tint,bev=.012,joint=.03,grid=(1,1),worn=0,rough=0,far=1): s.q.append((o,u,v,n,w,h,d,layer,tint,bev,joint,grid,worn,rough,far))
    def flush(s):
        Q=s.q; s.q=[]; by={}
        for q in Q: by.setdefault((q[11],q[14]),[]).append(q)
        for (g,far),L in by.items():
            o,u,v,n=[np.array([q[i] for q in L],float) for i in range(4)]; w,h,d,lay,bev,jo,worn,rough=[np.array([q[i] for q in L],float) for i in (4,5,6,7,9,10,12,13)]; T=np.array([q[8] for q in L],float); K=len(L)
            gu,gv=g; a=np.linspace(0,1,gu+1); b=np.linspace(0,1,gv+1); A,B=np.meshgrid(a,b); A,B=A.ravel(),B.ravel(); m=len(A)     # front grid
            ring=[(i,0) for i in range(gu+1)]+[(gu,j) for j in range(1,gv+1)]+[(i,gv) for i in range(gu-1,-1,-1)]+[(0,j) for j in range(gv-1,0,-1)]; r=np.array([j*(gu+1)+i for i,j in ring]); k=len(r)
            bu=np.minimum(bev,w*.3)[:,None]; bv=np.minimum(bev,h*.3)[:,None]
            x=bu+A*(w[:,None]-2*bu); y=bv+B*(h[:,None]-2*bv); cx=(R.random((K,m))-.5)*rough[:,None]; edge=np.minimum(np.minimum(A,1-A),np.minimum(B,1-B))
            z=d[:,None]+cx-worn[:,None]*4*A*(1-A)*(.5+2*B*(1-B)); x=x+(R.random((K,m))-.5)*rough[:,None]*.8*(edge<=0); y=y+(R.random((K,m))-.5)*rough[:,None]*.8*(edge<=0)
            tl=(R.random((K,2))-.5)*.012*(rough+.35)[:,None]; z=z+(A-.5)*tl[:,:1]*w[:,None]*4+(B-.5)*tl[:,1:]*h[:,None]*4
            ox=np.where(A[r]<=0,0,np.where(A[r]>=1,1,A[r])); oy=B[r]; X=np.concatenate([x,ox*w[:,None]],1); Y=np.concatenate([y,oy*h[:,None]],1); Z=np.concatenate([z,np.repeat((d-jo)[:,None],k,1)],1)
            P=o[:,None]+X[...,None]*u[:,None]+Y[...,None]*v[:,None]+Z[...,None]*n[:,None]
            sx=np.sign(A-.5)*(np.abs(A-.5)>.49); sy=np.sign(B-.5)*(np.abs(B-.5)>.49); NX=np.concatenate([sx*.28,sx[r]*.9]); NY=np.concatenate([sy*.28,sy[r]*.9]); NZ=np.concatenate([np.ones(m),np.full(k,.45)])
            N=NX[None,:,None]*u[:,None]+NY[None,:,None]*v[:,None]+NZ[None,:,None]*n[:,None]
            if gu>1 or rough.max()>.02:
                e=(x[:,:]-x.mean(1,keepdims=True)); N[:,:m]+=((R.random((K,m,2))-.5)*np.minimum(rough,.05)[:,None,None]*5*np.array([1,1]))@np.stack([u,v],1)
            N=norm(N); off=R.random((K,1,2))*7; sc=SC[lay.astype(int)][:,None,None]; UV=np.stack([X,Y],-1)/sc+off; sw=R.random(K)<.5; UV[sw]=UV[sw][...,::-1]*[1,-1]
            if (lay==WOOD).any(): i=lay==WOOD; UV[i]=np.stack([np.where((w>h)[i][:,None],Y[i],X[i]),np.where((w>h)[i][:,None],X[i],Y[i])],-1)/sc[i]+off[i]
            t=np.repeat(T[:,None],m+k,1); t[:,m:]*=[.62,.56,.5]; t[:,:m]*=1+(R.random((K,m,1))-.5)*.07
            F=[]
            for j in range(gv):
                for i in range(gu): p=j*(gu+1)+i; F+=[(p,p+1,p+gu+2),(p,p+gu+2,p+gu+1)]
            for i in range(k): i2=(i+1)%k; F+=[(m+i,m+i2,r[i2]),(m+i,r[i2],r[i])]
            F=np.array(F); fl=np.einsum('ij,ij->i',np.cross(u,v),n)<0; FF=np.where(fl[:,None,None],F[None,:,::-1],F[None])+np.arange(K)[:,None,None]*(m+k)
            s.add(P.reshape(-1,3),N.reshape(-1,3),UV.reshape(-1,2),np.repeat(lay,m+k),t.reshape(-1,3),FF.reshape(-1,3),far)
    # ---- a sheet from a grid of points (rows, cols, 3)
    def sheet(s,G,layer,tint,uv=None,flip=False,two=False,far=1):
        G=np.asarray(G,float); a,b=G.shape[:2]; du=np.gradient(G,axis=1); dv=np.gradient(G,axis=0); N=norm(np.cross(du,dv)); N=-N if flip else N
        if uv is None: uv=np.stack([np.cumsum(np.linalg.norm(np.diff(G,axis=1,prepend=G[:,:1]),axis=-1),1),np.cumsum(np.linalg.norm(np.diff(G,axis=0,prepend=G[:1]),axis=-1),0)],-1)/SC[layer]+R.random(2)*5
        i=np.arange(a*b).reshape(a,b); p,q,r_,t=i[:-1,:-1].ravel(),i[:-1,1:].ravel(),i[1:,:-1].ravel(),i[1:,1:].ravel(); F=np.concatenate([np.stack([p,q,t],1),np.stack([p,t,r_],1)]); F=F[:,::-1] if flip else F
        T=np.broadcast_to(tint,(a,b,3)).reshape(-1,3); s.add(G.reshape(-1,3),N.reshape(-1,3),uv.reshape(-1,2),layer,T,F,far)
        if two: s.add(G.reshape(-1,3)-N.reshape(-1,3)*.004,-N.reshape(-1,3),uv.reshape(-1,2),layer,T,F[:,::-1],far)
    def quad(s,o,u,v,layer,tint,nu=1,nv=1,flip=False,noise=0,far=1):    # flat rectangle o + a*u + b*v; normal = u x v
        a,b=np.meshgrid(np.linspace(0,1,nu+1),np.linspace(0,1,nv+1)); u,v=np.asarray(u,float),np.asarray(v,float); G=np.asarray(o,float)+a[...,None]*u+b[...,None]*v
        if noise: G=G+norm(np.cross(u,v))*((R.random(a.shape)-.5)*noise)[...,None]
        s.sheet(G,layer,tint,flip=flip,far=far)
    # ---- turned shape: profile = [(radius, height)...]
    def lathe(s,at,prof,layer,tint,seg=12,tilt=None,scale=1,far=0,squash=1):
        p=np.array(prof,float)*scale; a=np.linspace(0,2*np.pi,seg+1); G=np.stack([p[:,:1]*np.cos(a)*squash,np.repeat(p[:,1:],seg+1,1),p[:,:1]*np.sin(a)],-1)
        if tilt is not None: G=G@tilt.T
        L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]); uv=np.stack(np.broadcast_arrays(a[None]*max(p[:,0].max(),.05),L[:,None]),-1)/SC[layer]+R.random(2)*5
        s.sheet(G+at,layer,tint,uv=uv,flip=True,far=far)
    def beam(s,a,b,r,layer=WOOD,tint=c(120,92,66),sides=6,taper=1,wob=0,far=0):   # round pole from a to b
        a,b=np.asarray(a,float),np.asarray(b,float); d=b-a; L=np.linalg.norm(d); d/=L; e=norm(np.cross(d,[.3,1,.2] if abs(d[1])<.9 else [1,0,.1])); f=np.cross(d,e); n=2+int(wob>0)*3; t=np.linspace(0,1,n); th=np.linspace(0,2*np.pi,sides+1)
        cen=a+t[:,None]*(b-a)+((R.random((n,3))-.5)*wob if wob else 0); rr=r*(1+(taper-1)*t); G=cen[:,None]+rr[:,None,None]*(np.cos(th)[None,:,None]*e+np.sin(th)[None,:,None]*f)
        uv=np.stack(np.broadcast_arrays(th[None]*r,t[:,None]*L),-1)/SC[layer]+R.random(2)*5; s.sheet(G,layer,tint,uv=uv,flip=False,far=far)
        for k,sg in((0,-1),(-1,1)): i=len(G[k])-1; s.add(np.concatenate([G[k][:-1],[cen[k]]]),np.repeat((d*sg)[None],i+1,0),np.concatenate([G[k][:-1]-cen[k],[[0,0,0]]])[:,:2]/SC[layer],layer,np.asarray(tint)*.8,[(j,(j+1)%i,i)[::sg] for j in range(i)],far)
    def box(s,o,u,v,n,layer,tint,bev=.008,far=0):       # full box: o corner, three edge vectors, right-handed (u x v = n)
        u,v,n=[np.asarray(q,float) for q in(u,v,n)]; o=np.asarray(o,float); lu,lv,ln=[np.linalg.norm(q) for q in(u,v,n)]; U,V,N=u/lu,v/lv,n/ln
        for p,a,b,k,w,h in((o+n,U,V,N,lu,lv),(o+u,V,N,U,lv,ln),(o+v,N,U,V,ln,lu),(o,V,U,-N,lv,lu),(o,N,V,-U,ln,lv),(o,U,N,-V,lu,ln)): s.stone(p,a,b,k,w,h,0,layer,tint,bev,bev,far=far)
    def done(s):
        s.flush(); o=0; F=[]
        for b in s.b: F.append(b[5]+o); o+=len(b[0])
        P,N,F_=np.concatenate([b[0] for b in s.b]),np.concatenate([b[1] for b in s.b]),np.concatenate(F); z=np.where(np.linalg.norm(N,axis=1)<.5)[0]
        if len(z):          # the tips of turned shapes, where a whole row is one point: the mean of the faces that meet there, or they are drawn black
            fn=np.cross(P[F_[:,1]]-P[F_[:,0]],P[F_[:,2]]-P[F_[:,0]]); A=np.zeros((len(P),3)); [np.add.at(A,F_[:,k],fn) for k in range(3)]; part=np.repeat(np.arange(len(s.b)),[len(b[0]) for b in s.b])
            _,g=np.unique(np.column_stack([part[z],np.round(P[z]*2000)]),axis=0,return_inverse=True); g=g.ravel(); M=np.zeros((g.max()+1,3)); np.add.at(M,g,A[z]); N[z]=norm(M[g])
        return dict(P=P,N=N,UV=np.concatenate([b[2] for b in s.b]),L=np.concatenate([b[3] for b in s.b]),T=np.concatenate([b[4] for b in s.b]).clip(0,1),F=np.concatenate(F),far=np.concatenate([np.full(len(b[5]),b[6],'u1') for b in s.b]))

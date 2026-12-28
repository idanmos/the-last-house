# quick ray-traced look at a mesh:  view.py mesh.npz out.png  e,n,y  e,n,y  [fov] [w] [h]   (from, to)   several views: add more groups split by "--"
import numpy as np,sys
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
from PIL import Image
from kit import norm
m=np.load(sys.argv[1]); P,N,F,T=m['P'].astype('f4'),m['N'],m['F'][m['far']!=4],m['T']; print(len(P),len(F)); sc=rs.EmbreeScene(); TriangleMesh(sc,P[F]); SUN=norm(np.array([[-.55,.62,.45]]))[0]; rng=np.random.default_rng(1)
def go(out,a,b,fov=60,w=1100,h=650):
    w,h=int(w),int(h); a,b=[np.array([q[0],q[2],-q[1]]) for q in([float(x) for x in s.split(',')] for s in(a,b))]; f=norm((b-a)[None])[0]; s=norm(np.cross(f,[0,1,0])[None])[0]; u=np.cross(s,f); k=np.tan(np.radians(float(fov)/2)); S=2; X,Y=np.meshgrid((np.arange(w*S)+.5)/(w*S)*2-1,1-(np.arange(h*S)+.5)/(h*S)*2); d=norm((f+X[...,None]*k*s+Y[...,None]*k*h/w*u).reshape(-1,3)); n=len(d); o=np.repeat(a[None],n,0)
    H=sc.run(o.astype('f4'),d.astype('f4'),query='INTERSECT',output=True); p=H['primID']; t=H['tfar']; hit=p>=0; tw=np.where(np.abs(d[:,1])>1e-6,-a[1]/d[:,1],-1); sea=(tw>0)&((tw<t)|~hit)&(tw<4000); hit&=~sea; g=np.clip(d[:,1:2],0,1)**.5; C=np.array([.78,.86,.95])*(1-g)+np.array([.3,.5,.85])*g; C[sea]=[.08,.27,.33]; C[sea]=C[sea]*.75+.25*np.array([.6,.75,.9])*(1-np.abs(d[sea,1:2]))**3
    q=p[hit]; W=np.stack([1-H['u'][hit]-H['v'][hit],H['u'][hit],H['v'][hit]],1); al=(T[F[q]]*W[...,None]).sum(1)**2.2; nn=norm((N[F[q]]*W[...,None]).sum(1)); back=(nn*d[hit]).sum(1)>0.15; x=o[hit]+d[hit]*t[hit][:,None]; x0=(x+nn*np.where(back,-1,1)[:,None]*.02).astype('f4'); nn=np.where(back[:,None],-nn,nn)
    sh=sc.run(x0,np.repeat(SUN[None].astype('f4'),len(x0),0),query='OCCLUDED')<0; L=np.maximum(nn@SUN,0)*sh; E=L[:,None]*np.array([3.,2.75,2.3]); K=6
    for i in range(K): r=norm(nn+norm(rng.normal(size=nn.shape))*.98); oc=sc.run(x0,r.astype('f4'),query='OCCLUDED')<0; E+=np.where((oc&(r[:,1]>-.05))[:,None],np.array([.62,.78,1.05]),np.array([.3,.25,.18]))/K*.85
    c=al*E/1.6; c=c/(1+c*.55)*1.25; z=np.clip(t[hit]/5000,0,1)[:,None]; c=c*(1-z)+z*np.array([.7,.78,.88]); C[hit]=np.where(back[:,None]&False,[1,0,1],c); C=C.reshape(h*S,w*S,3).reshape(h,S,w,S,3).mean((1,3)); Image.fromarray((np.clip(C,0,1)**(1/2.2)*255).astype('u1')).save(out)
if __name__=='__main__':
    for g in ' '.join(sys.argv[2:]).split(' -- '): go(*g.split())

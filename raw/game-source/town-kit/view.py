# Quick look at mesh.npz without the game:  python3 view.py out.jpg ex,ey,ez tx,ty,tz [fov] [w] [h] [sunalt,sunaz] ...  (several views: separate with /)
import sys, numpy as np, cv2
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
from kit import norm
def shot(sc,m,e,t,fov=55,w=1100,h=700,sun=(35,130)):
    P,N,F,T=m['P'],m['N'],m['F'],m['T']; e,t=np.array(e,float),np.array(t,float); f=norm(t-e); r=norm(np.cross(f,[0,1,0])); u=np.cross(r,f); k=np.tan(np.radians(fov/2)); X,Y=np.meshgrid((np.arange(w)+.5)/w*2-1,1-(np.arange(h)+.5)/h*2); d=norm(f+r*(X*k)[...,None]+u*(Y*k*h/w)[...,None]).reshape(-1,3).astype('f4')
    H=sc.run(np.repeat(e[None].astype('f4'),len(d),0),d,query='INTERSECT',output=True); p=H['primID']; ok=p>=0; im=np.ones((len(d),3))*[.62,.74,.88]; q=p[ok]; W=np.stack([1-H['u'][ok]-H['v'][ok],H['u'][ok],H['v'][ok]],1)[...,None]; n=norm((N[F[q]]*W).sum(1)); col=(T[F[q]]*W).sum(1)**2.2; g=np.cross(P[F[q,1]]-P[F[q,0]],P[F[q,2]]-P[F[q,0]]); back=(g*d[ok]).sum(1)>0
    a,z=np.radians(sun); S=np.array([np.cos(a)*np.sin(z),np.sin(a),-np.cos(a)*np.cos(z)]); o=(e+d[ok]*H['tfar'][ok][:,None]+n*.03).astype('f4'); sh=sc.run(o,np.repeat(S[None].astype('f4'),len(o),0),query='INTERSECT',output=True)['primID']<0; c=col*((np.maximum(n@S,0)*sh)[:,None]*np.array([2.3,2.1,1.8])+(.35+.3*n[:,1:2])*np.array([.75,.85,1.])); fog=np.exp(-H['tfar'][ok]/4000)[:,None]; c=np.where(back[:,None],[1.,0,1.],c); im[ok]=(np.clip(c,0,1)**(1/2.2))*fog+im[ok]*(1-fog); return (im.reshape(h,w,3).clip(0,1)*255).astype('u1')[...,::-1]
if __name__=='__main__':
    m=np.load(__import__('os').environ.get('MESH','mesh.npz')); m={k:m[k] for k in m.files}; sc=rs.EmbreeScene(); TriangleMesh(sc,m['P'][m['F']].astype('f4')); A=' '.join(sys.argv[2:]).split('/'); V=[]
    for a in A:
        a=a.split(); v=[tuple(map(float,q.split(','))) for q in a]; V.append(shot(sc,m,v[0],v[1],*[x[0] for x in v[2:3]],sun=v[3] if len(v)>3 else (35,130),w=1000,h=640))
    n=len(V); 
    if n>1: V+= [V[0]*0]*(n%2); V=[np.hstack(V[i:i+2]) for i in range(0,len(V),2)]
    cv2.imwrite(sys.argv[1],np.vstack(V),[1,86])

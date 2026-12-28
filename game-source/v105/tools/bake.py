# Light volume of the city. Around the streets, every 3 m and at 8 heights above the ground:
#   A.xyz / A.w : how much sky is seen, as a + b.n (n = the way a surface faces; first-order spherical harmonics), sky light bounced once included
#   B.xyzw      : sunlight thrown back by the stones around, for four places of the sun (E low, E high, W high, W low), in parts of the open sunlight
import numpy as np, json, time, sys
from multiprocessing import Pool
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
T0=time.time(); C=np.fromfile('city.bin','f4').reshape(-1,7); n=len(C)//3*3; C=C[:n]
P=C[:,:3].reshape(-1,3,3); tex=C[::3,6].round().astype(int)
keep=~np.isin(tex,(8,12,13,14,15,16,17)) & np.isfinite(P).all((1,2))     # no painted horizon, old shadow decals, flames
P=P[keep]; tex=tex[keep]; col=np.minimum(C[:,3:6].reshape(-1,3,3)[keep].mean(1),1)**2                # the game squares the stored colour
alb=np.clip(.1+(col@[.3,.6,.1])*1.55,.08,.62).astype('f4'); water=tex==7; alb[water]=.05
N=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; N=N.astype('f4')
scene=rs.EmbreeScene(); TriangleMesh(scene,P.astype('f4')); print('triangles',len(P),'albedo',alb.mean(),time.time()-T0)
g=json.load(open('ground.json')); nx=g['nx']; G=np.array(g['o'],'f4').reshape(-1,nx)/20; nz=len(G); K=8; H=np.array([.4+k+.38*k*k for k in range(K)],'f4')
def s(alt,az): a,z=np.radians(alt),np.radians(az); return np.array([np.cos(a)*np.cos(z),np.sin(a),np.cos(a)*np.sin(z)],'f4')   # +x is north, +z is east
SUN=[s(18,84),s(50,108),s(50,252),s(18,276)]
NR=320; i=np.arange(NR)+.5; y=1-2*i/NR; r=np.sqrt(1-y*y); ph=i*2.399963; D0=np.stack([r*np.cos(ph),y,r*np.sin(ph)],1).astype('f4')
V=None
def pos(ix): k=ix//(nz*nx); r=ix%(nz*nx); j,i=r//nx,r%nx; return np.stack([g['x0']+3*i,G[j,i]+H[k],g['z0']+3*j],1).astype('f4')
def look(p,nn):                                                            # light already in the volume, at a hit point
    x=np.clip((p[:,0]-g['x0'])/3,0,nx-1.001); z=np.clip((p[:,2]-g['z0'])/3,0,nz-1.001); i,j=x.round().astype(int),z.round().astype(int); h=np.maximum(p[:,1]-G[j,i]-.4,0); k=np.clip(np.round((-1+np.sqrt(1+1.52*h))/.76),0,K-1).astype(int)
    v=V[k,j,i]; return np.clip(v[:,3]+(v[:,:3]*nn).sum(1),0,1),v[:,4:8]
def work(ix):
    p=pos(ix); m=len(ix); rng=np.random.default_rng(ix[0]); out=np.zeros((m,9),'f4'); a=rng.random(m)*6.2832; ca,sa=np.cos(a).astype('f4'),np.sin(a).astype('f4')
    for d0 in D0:
        d=np.stack([d0[0]*ca-d0[2]*sa,np.full(m,d0[1],'f4'),d0[0]*sa+d0[2]*ca],1); h=scene.run(p,d,query='INTERSECT',output=True); q=h['primID']; hit=q>=0; up=(~hit)&(d[:,1]>0)
        out[up,:3]+=d[up]*2; out[up,3]+=1
        f=np.where(hit)[0]; 
        if not len(f): continue
        q=q[f]; c=(N[q]*d[f]).sum(1); out[f[c>0],8]+=1; nn=np.where(c[:,None]>0,-N[q],N[q]); at=p[f]+d[f]*h['tfar'][f][:,None]+nn*.03
        if V is None:
            for u,S in enumerate(SUN):
                k=(nn@S); l=np.where(k>.02)[0]
                if len(l): o=scene.run(at[l].astype('f4'),np.repeat(S[None],len(l),0),query='OCCLUDED'); free=np.asarray(o)<0 if np.asarray(o).dtype.kind=='i' else ~np.asarray(o); w=l[free]; out[f[w],4+u]+=alb[q[w]]*k[w]
        else:
            sk,b=look(at,nn); out[f,3]+=alb[q]*sk; out[f,4:8]+=alb[q][:,None]*b
    return out/NR
def run():
    n=nx*nz*K; 
    with Pool(4) as p: r=p.map(work,np.array_split(np.arange(n),n//20000),chunksize=1)
    return np.concatenate(r).reshape(K,nz,nx,9)
def fill(A,bad):                                                          # points inside houses and rock take the light of their free neighbours
    A=A.copy(); ok=~bad
    for _ in range(12):
        if ok.all(): break
        s=np.zeros_like(A); w=np.zeros(ok.shape,'f4')
        for ax,o,g_ in ((1,1,1),(1,-1,1),(2,1,1),(2,-1,1),(0,-1,.25),(0,1,.1)):
            a=np.roll(A*ok[...,None],o,ax); b=np.roll(ok,o,ax).astype('f4'); e=[slice(None)]*3; e[ax]=0 if o>0 else -1; a[tuple(e)]=0; b[tuple(e)]=0; s+=a*g_; w+=b*g_
        new=(~ok)&(w>0); A[new]=s[new]/w[new][:,None]; ok|=new
    return A
if __name__=='__main__' and len(sys.argv)>1:
    import time as t_; a=t_.time(); o=work(np.arange(1500000,1520000)); print('20k points',t_.time()-a,o.mean(0)); sys.exit()
if __name__=='__main__':
    print('grid',nx,nz,K,nx*nz*K); R=run(); print('first',time.time()-T0); bad=R[...,8]>.22; print('inside',bad.mean(),[round(float(b.mean()),2) for b in bad]); V=fill(R[...,:8],bad); np.save('v1.npy',V)
    R2=run(); add=fill(R2[...,3:8],bad); add[...,0]-=fill(R[...,3:4],bad)[...,0]; print('second',time.time()-T0,'sky bounce',add[...,0].mean(),'sun bounce',add[...,1:].mean((0,1,2)),'first',V[...,4:].mean((0,1,2)))
    V=V.copy(); V[...,3]+=add[...,0]*1.25; V[...,4:8]+=add[...,1:]*1.3; np.save('v2.npy',V); print('done',time.time()-T0)

# From how close can each triangle be seen by someone who walks here?  python3 see.py   (mesh.npz + walk.npz -> see.npy, metres; 999 = never)
# Tries places on the walking grid at growing distance, with the eye 1.6 to 5.5 m up (the camera behind a walker or a rider).
import numpy as np, time
from kit import PAVE,EARTH,GRAVEL,ROCK
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
from multiprocessing import Pool
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
RING=[(1,6,40),(6,14,40),(14,30,40),(30,60,40),(60,110,40),(110,250,30),(250,700,20)]
OUT=None      # height of the game's own land round the site, f(x, z), where it is walked too: outland.py
try: from outland import OUT
except ImportError: pass
def go(ix):
    rng=np.random.default_rng(int(ix[0])); out=np.full(len(ix),999.,'f4'); c,n,V=C[ix],Nn[ix],P[F[ix]].astype('f8')
    for a,b,k in RING:
        for _ in range(k):
            q=np.where(out>b)[0]
            if not len(q): break
            r,t=rng.uniform(a,b,len(q)),rng.uniform(0,6.2832,len(q)); X,Z=c[q,0]+r*np.cos(t),c[q,2]+r*np.sin(t); i,j=((X-x0)/z).astype(int),((Z-z0)/z).astype(int); ok=(i>=0)&(j>=0)&(i<A.shape[1])&(j<A.shape[0]); h=np.where(ok,A[j.clip(0,A.shape[0]-1),i.clip(0,A.shape[1]-1)],-32768).astype(int); out_=h==-32768; h=h/50+base; h[out_]=np.maximum(OUT(X[out_],Z[out_]),0) if OUT else 0; ok=(np.abs(h-base)<600)&(~out_|(OUT is not None)); q,X,Z,h=q[ok],X[ok],Z[ok],h[ok]
            e=np.stack([X,h+rng.uniform(1.6,5.5,len(q)),Z],1); w=rng.dirichlet([1,1,1],len(q)); o=(V[q]*w[...,None]).sum(1)+n[q]*.012; d=e-o; ok=(d*n[q]).sum(1)>0; q,d,o=q[ok],d[ok],o[ok]; l=np.linalg.norm(d,axis=1)
            if not len(q): continue
            r=scene.run(o.astype('f4'),(d/l[:,None]).astype('f4'),query='INTERSECT',output=True); s=(r['primID']<0)|(r['tfar']>=l); out[q[s]]=np.minimum(out[q[s]],l[s])
    return out
if __name__=='__main__':
    t=time.time(); m=np.load('mesh0.npz'); P,F,far=m['P'],m['F'],m['far']; w=np.load('walk.npz'); A,x0,z0,z,base=w['a'],float(w['x0']),float(w['z0']),float(w['z']),float(w['base'])
    Nn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]).astype('f8'); ar=np.linalg.norm(Nn,axis=1); Nn/=ar[:,None]+1e-12; C=P[F].mean(1).astype('f8'); scene=rs.EmbreeScene(); TriangleMesh(scene,P[F[~np.isin(far,(4,5,6))]].astype('f4'))
    ix=np.arange(len(F))
    with Pool(4) as p: S=np.concatenate(p.map(go,np.array_split(ix,120),chunksize=1))
    print('seen',round(time.time()-t),(S<999).mean())
    # a stone counts as a whole, and so does each metre of a wall facing one way: single rays miss narrow views
    _,co=connected_components(coo_matrix((np.ones(len(F)*2,'u1'),(F[:,[0,1]].ravel(),F[:,[1,2]].ravel())),shape=(len(P),)*2),directed=False); co=co[F[:,0]]; B=np.bincount(co,ar/2); small=B[co]<4
    lo=np.full(len(B),999.,'f4'); np.minimum.at(lo,co,S); S=np.where(small,np.minimum(S,lo[co]),S)
    ax=np.abs(Nn).argmax(1); sg=np.take_along_axis(Nn,ax[:,None],1)[:,0]>0
    for off in(0,): g=np.floor(C+off).astype(np.int64); g-=g.min(0); k=((g[:,0]*8192+g[:,1])*8192+g[:,2])*6+ax*2+sg; _,i=np.unique(k,return_inverse=True); lo=np.full(i.max()+1,999.,'f4'); np.minimum.at(lo,i,S); S=np.minimum(S,lo[i])
    np.save('see.npy',S); f2=far.copy(); f2[(S>=999)&(far!=2)&(far<5)]=2; g=(S>=999)&(far<5)&np.isin(m['L'][F[:,0]],(PAVE,EARTH,GRAVEL,ROCK))&(Nn[:,1]>.7); f2[g]=far[g]; S[g]=100      # floors stay whole
    f2[(S>=999)&np.isin(far,(1,4))&(Nn[:,1]>.3)]=4      # what nobody can see only casts its shade from now on; roofs stay for views from far away
    m=dict(m); m['far']=f2; np.savez('mesh.npz',**m); print('faces by kind',np.bincount(far),'->',np.bincount(f2)); print('done',round(time.time()-t),[(b,round(float((S[far!=4]<b).mean()),3)) for b in(6,14,30,60,110,250,999)])

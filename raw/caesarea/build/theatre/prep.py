# Light of the three scenes back into one mesh:  python3 prep.py   -> local/light.npz and the final far codes; only the theatre's pieces stay in the mesh, with a rim for the averages
import numpy as np
m=dict(np.load('local/mesh.npz')); n=len(m['L']); K=np.zeros((n,5),'f4'); G=np.zeros((n,3),'f4'); W=np.zeros((n,2),'f4')
own={v:np.unique(m['F'][m['far']==v]) for v in(5,6,7)}
for v in(7,5,6):
    l=np.load(f'bake/{v}/light.npz'); u=np.load(f'bake/{v}/ids.npy'); g=np.ones(len(u),bool) if v==7 else np.isin(u,own[v]); i=u[g]; K[i]=l['K'][g]; G[i]=l['G'][g]; W[i]=l['W'][g]
    if v!=7: print(v,'sky',K[own[v],0].mean().round(3),'near',K[own[7],0].mean().round(3))
# A point inside another stone (the corner of a wall behind a pillar or under the ground) got no light, and the dark ran far over the wall: it takes the light of the nearest free point that faces the same way
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
from scipy.spatial import cKDTree
P,N,L=m['P'],m['N'],m['L']; O=np.load('local/off.npy'); k0=int(np.load('local/k0.npy')); rng=np.random.default_rng(3); inside=np.zeros(n,bool); free=np.zeros(n,bool)
for v in(7,5,6):
    F=m['F'][~np.isin(m['far'],[x for x in(4,5,6,7) if x!=v])]; S=rs.EmbreeScene(); TriangleMesh(S,P[F].astype('f4')); C=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); i=own[v] if v!=7 else np.setdiff1d(np.arange(k0,n),np.r_[own[5],own[6]]); bad=np.zeros(len(i))
    for _ in range(48): d=rng.normal(size=(len(i),3)); d/=np.linalg.norm(d,axis=1)[:,None]; d+=N[i]*1.02; d/=np.linalg.norm(d,axis=1)[:,None]; h=S.run((P[i]+O[i]+N[i]*.012).astype('f4'),d.astype('f4'),query='INTERSECT',output=True)['primID']; bad+=(h>=0)&((C[h]*d).sum(1)>0)
    b=bad>7.5; g=~b; q=np.c_[P,N*3,L*50.]; j=cKDTree(q[i[g]]).query(q[i[b]])[1]; t,f=i[b],i[g][j]; K[t],G[t],W[t]=K[f],G[f],W[f]; print(v,'points inside stones',b.mean().round(3))
c=np.load('contact.npz')
for v in own: k=c[str(v)]; K[own[v][:len(k)]]*=k[:,None]
np.savez('local/light.npz',K=K,G=G,W=W)

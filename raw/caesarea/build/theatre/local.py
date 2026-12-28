# The theatre's part of the finished mesh with the new theatre in it:  python3 local.py <v2 folder> <build folder>   -> local/mesh.npz, local/see.npy, and bake/7|5|6/mesh.npz (one scene for each version)
import numpy as np, os, sys
from scipy.spatial import cKDTree
V2,B=sys.argv[1:3]; PARTS='land harbour temple palace circus theatre synagogue agora store city0 city1 city2 city3 walls aqueduct greens'.split(); C0=np.array([-134,489.]); CELL=40
n=[len(np.load(f'{B}/p_{p}.npz')['L']) for p in PARTS]; o=np.cumsum([0]+n); a,b=o[5],o[6]
m=np.load(V2+'/mesh.npz'); assert o[-1]==len(m['L']); F=m['F']; far=m['far']; see=np.load(V2+'/see.npy'); P=m['P']; old=(F[:,0]>=a)&(F[:,0]<b); c=P[F].mean(1)
near=(np.hypot(c[:,0]-C0[0],c[:,2]-C0[1])<150)&~old; keep=near.nonzero()[0]
q=dict(np.load('p_theatre.npz')); Fq=q['F']; cq=q['P'][Fq].mean(1); nf=lambda P,F:(lambda x:x/(np.linalg.norm(x,axis=1,keepdims=True)+1e-9))(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]))
io=old.nonzero()[0]; own=np.isin(q['far'],(5,6,7)); d,j=cKDTree(np.c_[c[io],nf(P,F[io])]).query(np.c_[cq,nf(q['P'],Fq)]); hit=(d<.12)&~own; sq=np.where(hit,see[io[j]],10.); fq=np.where(hit&(q['far']!=2),far[io[j]],q['far']).astype('u1'); print('theatre faces',len(Fq),'own',own.sum(),'known from before',hit.sum())
u,inv=np.unique(F[keep],return_inverse=True); k=len(u); M={x:np.concatenate([m[x][u],q[x]]) for x in('P','N','UV','L','T')}; M['F']=np.concatenate([inv.reshape(-1,3),Fq+k]).astype('i4'); M['far']=np.concatenate([far[keep],fq]).astype('u1'); S=np.concatenate([see[keep],sq]).astype('f4'); os.makedirs('local',exist_ok=True); np.savez('local/mesh.npz',**M); np.save('local/see.npy',S); np.save('local/k0.npy',k)
cell=lambda c:np.floor(c[:,[0,2]]/CELL).astype(int); ce=np.unique(np.r_[cell(cq[own]),cell(cq),cell(c[io])],axis=0); np.save('local/cells.npy',ce); np.save('local/pmin.npy',P[np.unique(F[far!=2])].min(0)); print(len(ce),'pieces',ce.min(0),ce.max(0),k,'points round it',len(M['F']))
CM=M['P'][M['F']].mean(1)
O=np.zeros_like(M['P'])      # where the light is measured: 3 cm in from the corners of a face, or half of them would lie just behind the next stone
for v in(5,6,7): i=np.unique(M['F'][M['far']==v]).reshape(-1,4); d=M['P'][i].mean(1,keepdims=True)-M['P'][i]; O[i]=d*np.minimum(.4,.03/(np.linalg.norm(d,axis=2,keepdims=True)+1e-9))
np.save('local/off.npy',O)
for v,R in((7,150),(5,95),(6,95)):
    g=(np.hypot(CM[:,0]-C0[0],CM[:,2]-C0[1])<R)&~np.isin(M['far'],[x for x in(5,6,7) if x!=v]); f=M['F'][g]; u,inv=np.unique(f,return_inverse=True); os.makedirs(f'bake/{v}',exist_ok=True); fr=M['far'][g].copy(); fr[fr==v]=0; np.savez(f'bake/{v}/mesh.npz',F=inv.reshape(-1,3).astype('i4'),far=fr,**{x:M[x][u] for x in('P','N','T','L')}); np.save(f'bake/{v}/ids.npy',u); np.save(f'bake/{v}/off.npy',O[u]); print(v,len(u),'points',g.sum())

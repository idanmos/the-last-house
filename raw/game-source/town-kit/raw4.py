import os; os.makedirs('raw',exist_ok=True)
import numpy as np
from kit import *
m=np.load('mesh.npz');LL=[dict(np.load(f'light{k}.npz')) for k in range(4)]; l=dict(K=np.concatenate([sum(q['K'][:,:1] for q in LL)/4]+[q['K'][:,1:] for q in LL],1),G=sum(q['G'] for q in LL)/4,W=np.concatenate([q['W'] for q in LL],1)); keep=m['far']!=2; F=m['F'][keep]; u,inv=np.unique(F,return_inverse=True); F=inv.reshape(-1,3); P,N,UV,T,L,K,G,W=[a[u] for a in (m['P'],m['N'],m['UV'],m['T'],m['L'],l['K'],l['G'],l['W'])]; T0=T.copy(); T=np.where(T>.75,.75+(T-.75)*.55,T); print(len(P),len(F))      # limewash in full sun is bright, not burnt out
for k,a in dict(P=P,N=N,UV=UV,T=T,K=K,G=G,W=W).items(): a.astype('<f4').tofile(f'raw/{k}.bin')
L.tofile('raw/L.bin'); F.astype('<u4').tofile('raw/F.bin'); m['far'][keep].tofile('raw/far.bin')
# far away versions carry the average colour and light of the stones around each point, so nothing darkens or flickers with distance
ar=np.linalg.norm(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]),axis=1); w=sum(np.bincount(F[:,k],ar,len(P)) for k in range(3))+1e-7
E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); E=np.concatenate([E,E[:,::-1]]); V=np.concatenate([T,K,G,W,N],1); V[:,:3]**=2.2; sw=w*4+np.bincount(E[:,0],w[E[:,1]],len(P))      # the dark chamfer of a stone takes the look of its face, or it smears over the whole stone once simplified
V=np.stack([(V[:,c]*w*4+np.bincount(E[:,0],V[E[:,1],c]*w[E[:,1]],len(P)))/sw for c in range(V.shape[1])],1); N=V[:,-3:]/(np.linalg.norm(V[:,-3:],axis=1,keepdims=True)+1e-9); V=V[:,:-3]; N.astype('<f4').tofile('raw/N1.bin'); N.astype('<f4').tofile('raw/N2.bin')
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
# the mortar behind the stones: from afar some stones are simplified away, and what is seen in their place must look like the stones around, not like a dark patch
from scipy.spatial import cKDTree; bk=(L==EARTH)&np.any([np.abs(T0-np.array(q)/255).max(1)<.004 for q in((178,158,128),(92,85,75))],0); ok=(L==ASHLAR)|(L==RUBBLE)|(L==PLASTER); print('mortar points',bk.sum()); st=np.where(ok&(w>1e-4))[0]; d,j=cKDTree(P[st]).query(P[bk]+N[bk]*.04,k=40,workers=4); near=d[:,-1]<1.2; b=np.where(bk)[0][near]; print(len(b),'have stones near'); V[b]=V[st][j[near]].mean(1)
_,co=connected_components(coo_matrix((np.ones(len(F)*2,'u1'),(F[:,[0,1]].ravel(),F[:,[1,2]].ravel())),shape=(len(P),)*2),directed=False); co=np.where(np.bincount(co,w)[co]>2.,co+1,0).astype(np.int64)      # a wall or a painted panel keeps its own colour; only small stones are averaged with their neighbours (w sums each area three times)
ax=np.abs(N).argmax(1); sg=np.take_along_axis(N,ax[:,None],1)[:,0]>0
for q,cell in((1,.3),(2,.9)):
    g=(np.floor((P-P.min(0))/cell)).astype(np.int64); k=((g[:,0]*4096+g[:,1])*8192+g[:,2])*160+(L.astype(np.int64)*8+ax*2+sg); k=(k%(1<<62))*1; o=np.lexsort((co,k)); ch=np.r_[False,(np.diff(k[o])!=0)|(np.diff(co[o])!=0)]; i=np.empty(len(P),np.int64); i[o]=np.cumsum(ch); B=np.bincount(i,w); A=np.stack([np.bincount(i,V[:,c]*w)/B for c in range(V.shape[1])],1)[i]; A[:,:3]=A[:,:3].clip(0)**(1/2.2)
    for n,a in(('T',A[:,:3]),('K',A[:,3:20]),('G',A[:,20:23]),('W',A[:,23:])): a.astype('<f4').tofile(f'raw/{n}{q}.bin')

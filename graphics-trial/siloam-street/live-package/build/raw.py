import numpy as np
m=np.load('mesh.npz');l=np.load('light.npz'); keep=m['far']<2; F=m['F'][keep]; u,inv=np.unique(F,return_inverse=True); F=inv.reshape(-1,3); P,N,UV,T,L,K,G,W=[a[u] for a in (m['P'],m['N'],m['UV'],m['T'],m['L'],l['K'],l['G'],l['W'])]; print(len(P),len(F))
for k,a in dict(P=P,N=N,UV=UV,T=T,K=K,G=G,W=W).items(): a.astype('<f4').tofile(f'raw/{k}.bin')
L.tofile('raw/L.bin'); F.astype('<u4').tofile('raw/F.bin'); m['far'][keep].tofile('raw/far.bin')
# far away versions carry the average colour and light of the stones around each point, so nothing darkens or flickers with distance
ar=np.linalg.norm(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]),axis=1); w=sum(np.bincount(F[:,k],ar,len(P)) for k in range(3))+1e-7
ax=np.abs(N).argmax(1); sg=np.take_along_axis(N,ax[:,None],1)[:,0]>0; V=np.concatenate([T,K,G,W],1); V[:,:3]**=2.2
for q,cell in((1,.3),(2,.9)):
    g=(np.floor((P-P.min(0))/cell)).astype(np.int64); k=((g[:,0]*4096+g[:,1])*8192+g[:,2])*160+(L.astype(np.int64)*8+ax*2+sg); _,i=np.unique(k,return_inverse=True); B=np.bincount(i,w); A=np.stack([np.bincount(i,V[:,c]*w)/B for c in range(V.shape[1])],1)[i]; A[:,:3]=A[:,:3].clip(0)**(1/2.2)
    for n,a in(('T',A[:,:3]),('K',A[:,3:8]),('G',A[:,8:11]),('W',A[:,11:])): a.astype('<f4').tofile(f'raw/{n}{q}.bin')

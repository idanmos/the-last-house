import numpy as np,sys
m=np.load('mesh.npz');l=np.load('light.npz'); 
for k,a in dict(P=m['P'],N=m['N'],UV=m['UV'],T=m['T'],E=l['E'],G=l['G'],S=l['S']).items(): a.astype('<f4').tofile(f'raw/{k}.bin')
m['L'].tofile('raw/L.bin'); m['F'].astype('<u4').tofile('raw/F.bin'); m['far'].tofile('raw/far.bin')
# far away versions carry the average colour and light of the stones around each point, so nothing darkens or flickers with distance
P,N,F=m['P'],m['N'],m['F']; ar=np.linalg.norm(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]),axis=1); w=sum(np.bincount(F[:,k],ar,len(P)) for k in range(3))+1e-7
ax=np.abs(N).argmax(1); sg=np.take_along_axis(N,ax[:,None],1)[:,0]>0; V=np.concatenate([m['T'],l['E'],l['G'],l['S'][:,None]],1); V[:,:3]**=2.2
for q,cell in((1,.3),(2,.9)):
    g=(np.floor((P-P.min(0))/cell)).astype(np.int64); k=((g[:,0]*4096+g[:,1])*8192+g[:,2])*160+(m['L'].astype(np.int64)*8+ax*2+sg); _,i=np.unique(k,return_inverse=True); W=np.bincount(i,w); A=np.stack([np.bincount(i,V[:,c]*w)/W for c in range(V.shape[1])],1)[i]; A[:,:3]=A[:,:3].clip(0)**(1/2.2)
    for n,a in(('T',A[:,:3]),('E',A[:,3:6]),('G',A[:,6:9]),('S',A[:,9])): a.astype('<f4').tofile(f'raw/{n}{q}.bin')

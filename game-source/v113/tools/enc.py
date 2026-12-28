import numpy as np, zlib, gzip, json, sys
from scipy.ndimage import gaussian_filter
V=np.load('v2.npy'); g=json.load(open('ground.json')); G=np.array(g['o'],'i2').reshape(-1,g['nx']); K,nz,nx,_=V.shape
for c in range(8):
    for k in range(K): V[k,:,:,c]=gaussian_filter(V[k,:,:,c],.35+.12*k)      # the rays leave a little noise, more visible high up where light changes slowly
def Q(x,lo,hi,n): return (np.clip((x-lo)/(hi-lo),0,1)*n).round().astype('u1')
q=np.stack([Q(V[...,i],-.3,.3,42) for i in(0,)]+[Q(V[...,1],0,.55,42),Q(V[...,2],-.3,.3,42),Q(V[...,3],0,1,85)]+[Q(np.sqrt(np.clip(V[...,i],0,1)),0,.8,51) for i in range(4,8)])   # channels first
r=q.astype('i2'); d=r.copy(); d[...,1:]-=r[...,:-1]; d[...,1:,1:]-=(r[...,1:,1:]*0+r[...,:-1,1:]-r[...,:-1,:-1])   # a-b-c predictor
d=(d&255).astype('u1'); gd=np.diff(G,axis=1,prepend=0).astype('<i2'); hd=np.array([nx,nz,K,0],'<i4').tobytes()
raw=hd+gd.tobytes()+d.tobytes(); z=gzip.compress(raw,9); open('base.gz','wb').write(z); print('raw MB',len(raw)/1e6,'gz',len(z)/1e6)

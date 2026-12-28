# can one walk from the city out through each gate? edge cells of our own ground beside the game's ground, near the gate
import numpy as np,json
from geo import ground
w=np.load('../v2/walk.npz'); a=w['a']; x0,z0,z,b=[float(w[k]) for k in('x0','z0','z','base')]; k=json.load(open('scene2.json'))['kit']
for g in('gate_n','gate_e','gate_s'):
    x,y=k[g]; i=int((x-x0)/z); j=int((y-z0)/z); R=80; oj,oi=max(0,j-R),max(0,i-R); q=a[oj:j+R,oi:i+R]; ok=(np.abs(q.astype(int))<32767); no=q==-32768; e=np.zeros_like(ok)
    e[1:]|=no[:-1]; e[:-1]|=no[1:]; e[:,1:]|=no[:,:-1]; e[:,:-1]|=no[:,1:]; J,I=np.nonzero(ok&e); print(g,k[g],'open',ok.sum(),'edge cells',len(J),'nearest open',end=' ')
    J2,I2=np.nonzero(ok); d=np.hypot(J2-(j-oj),I2-(i-oi)); print(round(d.min()*z,1) if len(d) else None)
    for J_,I_ in list(zip(J,I))[::max(1,len(J)//6)]: X=x0+(oi+I_+.5)*z; Z_=z0+(oj+J_+.5)*z; print('  ',round(X,1),round(Z_,1),'mesh',q[J_,I_]/50+b,'land',round(float(ground(X,-Z_)),2))

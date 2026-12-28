import json,numpy as np
b=json.load(open('bones.json'))
for n in ('m0','m1','m2','f1'):
    for c,T in (('idle',14),('talk',10)):
        if not b[n][c]: continue
        M=np.array(b[n][c]).reshape(-1,23,4,4); P=lambda k,q:np.array([m[k].T@np.r_[np.array(b[n]['bones'])[q],1] for m in M])[:,:3]; p=P(7,7); v=np.linalg.norm(np.roll(p,-1,0)-p,axis=1)*len(M)/T; an=P(13,13); print(n,c,len(M),'wrist y',p[:,1].min().round(2),p[:,1].max().round(2),'max m/s',v.max().round(2),'ankle drift cm',(np.ptp(an,0)*100).round(1))

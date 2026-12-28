import pickle,numpy as np
from collections import defaultdict,Counter
D=pickle.load(open('town.pkl','rb')); B=defaultdict(list)
for i,r in enumerate(D['rects']):
    if abs(r['v'][1])<.5: continue
    u=np.array(r['u']); n=np.cross(u,r['v']); d=n@r['o']; a=np.arctan2(n[2],n[0]); s=u@r['o']
    m=np.array(r['o'])+u*r['w']/2
    B[(round(a/.03),round(d/.05),round(s/12))].append((s,s+r['w'],r['o'][1],r['o'][1]+r['h'],i,r['state'],r['style'],a,d))
tot=0;C=Counter();ex=[]
for L in B.values():
    for x in range(len(L)):
        for y in range(x):
            p,q=L[x],L[y]
            if p[5] and q[5] and not p[5]&q[5] or abs(p[7]-q[7])>.01 or abs(p[8]-q[8])>.02: continue
            A=max(0,min(p[1],q[1])-max(p[0],q[0]))*max(0,min(p[3],q[3])-max(p[2],q[2]))
            if A>.3 and not(D['rects'][p[4]]['open'] or D['rects'][q[4]]['open']): tot+=A; C[(p[6],q[6])]+=1; ex.append((A,np.round(D['rects'][p[4]]['o'],1).tolist(),p[6],q[6]))
print('doubled faces',len(ex),'m2',round(tot),C.most_common(8)); [print(e) for e in sorted(ex,key=lambda e:-e[0])[:12]]

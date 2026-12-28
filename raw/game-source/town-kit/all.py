# Every part on its own plot, 90 m apart, with stand-in neighbours that only stop and return light -> mesh.npz, parts.json
import json, numpy as np, town as T; from kit import *
T.monuments()
X,Y,Z=np.eye(3); NO=-Z; V=T.V; P={}; out=[]; i=0
def block(m,x0,x1,s0,s1,h,t):
    for o,u,v in((V(x0,s0,0),X*(x1-x0),Y*h),(V(x1,s0,0),NO*(s1-s0),Y*h),(V(x1,s1,0),-X*(x1-x0),Y*h),(V(x0,s1,0),-NO*(s1-s0),Y*h),(V(x0,s0,h),X*(x1-x0),NO*(s1-s0))): m.quad(o,u,v,PLASTER,t,4,2,far=2)
import sys; ONLY=sys.argv[1:]      # python3 all.py m : only the sets that are named
for nm,f in T.LIST.items():
    if ONLY and nm.split('_')[0] not in ONLY: continue
    T.new(); f(); m=T.M(); meta=dict(T.META); fam,k=nm.split('_'); fam='m' if fam[:2]=='mt' else fam; wall=dict(lime=c(214,198,166),bas=c(112,106,100),mud=c(196,166,124),city=c(226,212,184),p=c(214,198,166),m=c(214,198,166))[fam]; ea=c(190,164,124) if fam!='bas' else c(160,138,108)
    q=m.done(); q['far']=np.where((q['far']==0)&~((q['L'][q['F'][:,0]]==EARTH)&(fam=='mud')),3,q['far']); lo=q['P'].min(0); hi=q['P'].max(0); T.new(); m=T.M(); big=nm in('mt1_t','mt2_t','mt4_t','mt5_t')
    D=dict(f=5.6,b=4.4,w=3.4,y=.45,u=3.2).get(k[0],0) if fam not in 'pm' else 0; w=10. if k[0] in 'fb' else 4.6 if k[0]=='u' else 5.4
    hole=getattr(T,'HOLE',{}).get(nm)
    if hole: x0,x1,s0,s1=hole; [m.quad(V(a,b,-.05),X*(p-a),NO*(q_-b),EARTH,ea,13,13,far=2) for a,b,p,q_ in((-26,-26,x0,26),(x1,-26,26,26),(x0,-26,x1,s0),(x0,s1,x1,26))]
    else: m.quad(V(-18 if big else -26,-44 if big else -26 if fam in 'pm' else w/2-26,-.02),X*(62 if big else 52),NO*(88 if big else 52),EARTH,ea,26,26,far=2)
    if fam not in 'pm' and k[0]!='u':
        if k[0]=='f': block(m,-11.5,-6.2,-14,w+14,4.2,wall); block(m,11,15.4,-10,w+10,3.2,wall)
        elif k[0]=='b': block(m,-11,-5.4,-10,w+10,3.6,wall); block(m,4.5,8.9,-10,w+10,3.2,wall)
        elif k[0]=='w': block(m,-1,4.4,-5.8,-.06,3.5,wall); block(m,-1,4.4,w+.06,w+4.4,3.2,wall)
        else: block(m,-4,4,-5.8,-.06,3.5,wall); block(m,-4,4,w+.06,w+4.4,3.2,wall)
    c0=m.done(); at=np.array([(i%9)*90.+(33 if nm[:2]=='mt' else 45),0,(i//9)*90.+45]); mid=np.array([0,0,0 if fam in 'pm' else w/2])
    for a in(q,c0): a['P']=(a['P']+at+mid).astype('f4'); out.append(a)
    ar=np.linalg.norm(np.cross(q['P'][q['F'][:,1]]-q['P'][q['F'][:,0]],q['P'][q['F'][:,2]]-q['P'][q['F'][:,0]]),axis=1)*(q['far']==1)*(np.abs(q['N'][q['F'][:,0],0])>.5); av=((q['T'][q['F'][:,0]]**2.2)*ar[:,None]).sum(0)/max(ar.sum(),1e-6); P[nm]=dict(meta=dict(meta,c=av.round(3).tolist()),cell=[i%9,i//9],at=at.tolist(),box=[(lo+mid).round(2).tolist(),(hi+mid).round(2).tolist()]); i+=1
o=0; F=[]
for a in out: F.append(a['F']+o); o+=len(a['P'])
np.savez('mesh.npz',**{k:np.concatenate([a[k] for a in out]) for k in out[0] if k!='F'},F=np.concatenate(F)); json.dump(P,open('parts.json','w')); print(len(P),'parts',o,'points',sum(len(f) for f in F),'triangles')

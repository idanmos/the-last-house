# camel body (3 detail levels), hair, saddle, harness and loads -> camel.json (base64 blocks)
import numpy as np,json,base64,subprocess,sys
from scipy.sparse import coo_matrix,diags
from scipy.ndimage import map_coordinates
rng=np.random.default_rng(7)
Q=np.load('sculpt.npz');V,F,N0,AO,D,LO,H=Q['v'],Q['f'],Q['N'],Q['ao'],Q['d'],Q['lo'],float(Q['H'])
def field(p): p=np.atleast_2d(p); return map_coordinates(D,((p-LO)/H).T,order=1,mode='nearest')
J=[(0,1.5,-.1),(0,1.62,.40),(0,1.47,-.70),(0,1.37,-1.02),(0,1.62,-1.30),(0,1.87,-1.39),(0,1.81,-1.46),(0,1.63,.74),(0,1.35,.855)]
P=[-1,0,0,2,3,4,5,1,7]
for x in(1,-1): J+=[(.185*x,1.42,-.56),(.195*x,1.12,-.485),(.172*x,.585,-.50),(.163*x,.10,-.505)]; b=len(P); P+=[0,b,b+1,b+2]
for x in(1,-1): J+=[(.125*x,1.50,.52),(.185*x,1.20,.42),(.172*x,.63,.655),(.163*x,.10,.585)]; b=len(P); P+=[1,b,b+1,b+2]
J.append((0,1.75,0));P.append(0);J=np.array(J);LOAD=25
END={0:(0,1.5,.12),1:(0,1.55,.62),5:(0,1.84,-1.78),6:(0,1.757,-1.78),8:(0,1.06,.875)}
RAD={0:.36,1:.27,2:.21,3:.16,4:.10,5:.075,6:.035,7:.04,8:.025}
for b in(9,13):RAD.update({b:.13,b+1:.08,b+2:.045,b+3:.05});END[b+3]=(J[b+3][0],.03,-.62)
for b in(17,21):RAD.update({b:.15,b+1:.09,b+2:.045,b+3:.05});END[b+3]=(J[b+3][0],.03,.46)
def weights(v):
    W=np.zeros((len(v),26))
    for b in range(25):
        a=J[b] if b else np.array((0,1.5,-.62)); a=np.array((0,1.6,.28)) if b==1 else a
        e=np.array(END[b]) if b in END else J[[c for c in range(25) if P[c]==b][0]]
        u=e-a;t=np.clip(((v-a)@u)/(u@u),0,1);d=np.linalg.norm(v-a-t[:,None]*u,axis=1)/RAD[b]
        if b in(2,3): d=np.linalg.norm((v-a-t[:,None]*u)*[1.4,1,1],axis=1)/RAD[b]
        w=(.12+d)**-6.
        if b>=9: w*=np.clip(.5+v[:,0]*np.sign(a[0])/.05,0,1)
        if b in(9,13): w*=np.clip((1.62-v[:,1])/.3,0,1)*np.clip((np.abs(v[:,0])-.06)/.08,0,1)
        if b in(17,21): w*=np.clip((1.72-v[:,1])/.3,0,1)*np.clip((np.abs(v[:,0])-.03)/.06,0,1)
        if b==6: w*=np.clip((1.80-.03*(v[:,2]+1.46)-v[:,1])/.012+.5,0,1)*(v[:,2]<-1.44)
        W[:,b]=w
    return W/W.sum(1)[:,None]
W=weights(V)
E=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);A=coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),(len(V),)*2).tocsr();A=((A+A.T)>0).astype('f8');A=diags(1/np.asarray(A.sum(1)).ravel())@A
lips=(V[:,2]<-1.5)&(V[:,1]<1.85); W1=W.copy()
for i in range(45): W1=.4*W1+.6*(A@W1)
W=np.where(lips[:,None],W,W1)
def coat(v,n,ao):
    g=lambda c,r:np.exp(-(((np.abs(v[:,0])-c[0])/r[0])**2+((v[:,1]-c[1])/r[1])**2+((v[:,2]-c[2])/r[2])**2))
    x,y,z=v.T; k=np.ones(len(v)); rgb=np.ones((len(v),3))
    def mix(m,c): rgb[:]=rgb*(1-m[:,None])+rgb*np.array(c)*m[:,None]
    mix(np.clip((y-1.93)/.2,0,1)*(z>-.6),(.50,.42,.36)); mix(np.clip(-n[:,1]-.1,0,1)*(y>.9),(1.32,1.34,1.32))   # dark crest, pale belly
    mix(.75*g((.2,1.55,-.62),(.12,.25,.16)),(.64,.56,.48)); mix(np.clip((.95-y)/.6,0,1)*(y>.07),(1.22,1.2,1.15))
    mix(np.clip((-1.42-z)/.3,0,1)*(y>1.6),(.93,.88,.86)); mix(g((.0,1.80,-1.80),(.09,.07,.06)),(.48,.42,.41))            # muzzle
    mix(np.clip(1.3*g((.030,1.850,-1.812),(.012,.010,.022)),0,1),(.16,.12,.12)); mix(np.clip(1.6*g((.082,1.913,-1.507),(.03,.020,.030)),0,1),(.25,.2,.18))
    lipl=np.exp(-((y-(1.794-.05*(z+1.6)))/.005)**2)*(z<-1.57)*(z>-1.83); mix(lipl,(.35,.28,.27))
    mix(g((.17,.585,-.56),(.07,.055,.04)),(.62,.6,.62)); mix(np.clip(1.5*g((0,1.03,-.44),(.09,.05,.12)),0,1),(.42,.4,.4)); mix(np.clip((.04-y)/.02,0,1),(.72,.68,.66))
    mix(.7*g((.0,1.42,-1.17),(.05,.2,.12))*(z<-1.1),(.52,.43,.36)); mix(1.*g((0,1.1,.88),(.05,.2,.06)),(.5,.42,.38))
    return rgb*(.35+.65*ao[:,None]**1.1)
def simplify(target,err):
    V.astype('<f4').tofile('s_v.bin');F.astype('<u4').tofile('s_i.bin')
    fine=np.stack([(V[:,2]<-1.3)*1.0,(V[:,1]<.12)*.4],1); np.hstack([N0*.25]).astype('<f4').tofile('s_n.bin')
    subprocess.check_call(['node','simp.mjs',str(target),str(err)]); return np.fromfile('s_o.bin','<u4').reshape(-1,3)
def norm(a): return a/(np.linalg.norm(a,axis=1)[:,None]+1e-9)
def sphere(c,r,m=8,n=10):
    t,p=np.meshgrid(np.linspace(0,np.pi,m+1),np.linspace(0,2*np.pi,n+1),indexing='ij');n_=np.stack([np.sin(t)*np.cos(p),np.cos(t),np.sin(t)*np.sin(p)],-1).reshape(-1,3)
    i=[];k=n+1
    for a in range(m):
        for b in range(n): q=a*k+b;i+=[(q,q+1,q+k),(q+1,q+k+1,q+k)]
    return np.array(c)+n_*r,n_,np.array(i)
b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
def pack(v,n,c,w,idx,uv=None,gloss=None,ao=None): # gloss holds the kind of surface and how freely it swings; ao the share of open sky
    o=np.argsort(-w,1)[:,:4];ww=np.take_along_axis(w,o,1);ww/=ww.sum(1)[:,None];q=np.round(ww*255).astype(int);q[:,0]+=255-q.sum(1)
    cg=np.hstack([np.clip(c,0,1.6)/1.6,(np.zeros(len(v)) if gloss is None else gloss)[:,None]])
    r=dict(n=len(v),t=len(idx),p=b64(np.round(v*8192).astype('<i2')),m=b64(np.round(np.hstack([n,(np.ones(len(v)) if ao is None else np.clip(ao,0,1))[:,None]])*127).astype('i1')),c=b64(np.round(cg*255).astype('u1')),b=b64(o.astype('u1')),w=b64(q.astype('u1')),i=b64(idx.astype('<u2')))
    if uv is not None: r['u']=b64(np.round(uv*1024).astype('<i2'))
    return r
out={'joints':[[round(float(x),4) for x in j] for j in J],'parent':P,'body':[]}
BODS=[]
for tgt,er in((15000,.004),(4600,.012),(1300,.05)):
    I=simplify(tgt*3,er);u,inv=np.unique(I,return_inverse=True);I=inv.reshape(-1,3);v,n,w=V[u],N0[u],W[u];c=coat(v,n,.55+.45*AO[u]);g=np.zeros(len(u))
    if tgt>2000:
        for s in(1,-1):
            ev,en,ei=sphere((s*.0695,1.911,-1.507),.0205); I=np.vstack([I,ei[:,::-1]+len(v)]);v=np.vstack([v,ev]);n=np.vstack([n,en]);c=np.vstack([c,np.tile((.05,.03,.02),(len(ev),1))]);g=np.r_[g,np.ones(len(ev))];e=np.zeros((len(ev),26));e[:,5]=1;w=np.vstack([w,e])
    cr=np.cross(v[I[:,1]]-v[I[:,0]],v[I[:,2]]-v[I[:,0]]); fl=np.einsum('ij,ij->i',cr,n[I[:,0]]+n[I[:,1]]+n[I[:,2]])<0; I[fl]=I[fl][:,::-1]
    BODS.append([v,n,c,w,I,g]);print('body',len(v),len(I))
exec(open('sim.py').read())
exec(open('gear.py').read())
exec(open('camp.py').read())
exec(open('light.py').read())
json.dump(out,open('camel.json','w'),separators=(',',':'));import os;print(os.path.getsize('camel.json'))

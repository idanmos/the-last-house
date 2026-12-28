# CMU motion capture (free for any use, mocap.cs.cmu.edu) -> small tables for three_people.js
# Every frame: body-space directions of the limb bones, three torso turns, foot pitch, hip sway and height. Axes: +x left, +y up, -z forward.
import numpy as np, sys, base64, json
def load(f):
    names=[];par=[];off=[];chan=[];st=[];it=iter(open(f).read().split('\n'));cur=-1;end=False
    for l in it:
        w=l.split()
        if not w: continue
        if w[0] in('ROOT','JOINT'): names.append(w[1]);par.append(st[-1] if st else -1);off.append(None);chan.append([]);cur=len(names)-1
        elif w[0]=='End': names.append(names[cur]+'End');par.append(cur);off.append(None);chan.append([]);cur=len(names)-1
        elif w[0]=='{': st.append(cur)
        elif w[0]=='}': st.pop(); cur=st[-1] if st else -1
        elif w[0]=='OFFSET': off[cur]=np.array([float(v) for v in w[1:4]])
        elif w[0]=='CHANNELS': chan[cur]=w[2:]
        elif w[0]=='MOTION': break
    n=int(next(it).split()[1]);next(it);D=np.array([[float(v) for v in next(it).split()] for _ in range(n)])
    return names,par,np.array(off),chan,D[1:] # frame 0 is a T pose
def rot(ax,a):
    a=np.radians(a);c,s=np.cos(a),np.sin(a);o=np.ones_like(a);z=o*0
    return np.stack({'X':[o,z,z,z,c,-s,z,s,c],'Y':[c,z,s,z,o,z,-s,z,c],'Z':[c,-s,z,s,c,z,z,z,o]}[ax],-1).reshape(-1,3,3)
def fk(f):
    names,par,off,chan,D=load(f);n=len(D);R=[];P=[];k=0
    for j in range(len(names)):
        r=np.tile(np.eye(3),(n,1,1));t=np.tile(off[j],(n,1))
        for c in chan[j]:
            v=D[:,k];k+=1
            if 'pos' in c: t[:,'XYZ'.index(c[0])]=v+ (0)
            else: r=r@rot(c[0],v)
        if par[j]<0: R.append(r);P.append(t)
        else: R.append(R[par[j]]@r);P.append(P[par[j]]+np.einsum('nij,nj->ni',R[par[j]],t))
    I={m:i for i,m in enumerate(names)};return lambda m:P[I[m]],lambda m:R[I[m]]
def smooth(v,k):
    if k<2: return v
    q=np.pad(v,((k,k),)+((0,0),)*(v.ndim-1),mode='edge');w=np.hanning(2*k+3)[1:-1];w/=w.sum();return np.apply_along_axis(lambda a:np.convolve(a,w,'valid'),0,q)
U=lambda v:v/np.linalg.norm(v,axis=-1,keepdims=True)
LIMB=[('LeftArm','LeftForeArm'),('LeftForeArm','LeftHand'),('LeftHand','LeftHandIndex1'),('RightArm','RightForeArm'),('RightForeArm','RightHand'),('RightHand','RightHandIndex1'),('LeftUpLeg','LeftLeg'),('LeftLeg','LeftFoot'),('RightUpLeg','RightLeg'),('RightLeg','RightFoot')]
def body(f,kh):
    P,R=fk(f);left=P('LeftUpLeg')-P('RightUpLeg');h=smooth(U(left*[1,0,1]),kh);h=U(h) # heading, slow part only
    fw=np.cross(h,[0,1,0]);T=np.stack([h,np.tile([0.,1,0],(len(h),1)),-fw],1) # rows: left, up, back
    d=lambda v:np.einsum('nij,nj->ni',T,v);leg=np.linalg.norm(P('LeftUpLeg')-P('LeftLeg'),axis=1).mean()+np.linalg.norm(P('LeftLeg')-P('LeftFoot'),axis=1).mean()
    dirs=np.stack([U(d(P(b)-P(a))) for a,b in LIMB],1)
    tor=[]
    for m in('Hips','Spine1','Head'): # turn of the part against standing straight, as a rotation vector
        M=T@R(m)@np.diag([1,1,-1.]) # its columns: left, up, back of the part
        w=np.stack([M[:,2,1]-M[:,1,2],M[:,0,2]-M[:,2,0],M[:,1,0]-M[:,0,1]],1)/2;tor.append(w)
    pitch=lambda a,b:np.arcsin(np.clip(-U(d(P(b)-P(a)))[:,1],-1,1)) # toes down is positive
    ft=np.stack([pitch('LeftFoot','LeftToeBase'),pitch('RightFoot','RightToeBase')],1)
    sole=np.minimum(np.minimum(P('LeftFoot')[:,1],P('LeftToeBase')[:,1]+1.0),np.minimum(P('RightFoot')[:,1],P('RightToeBase')[:,1]+1.0))/leg
    hip=P('Hips');return dict(dirs=dirs,tor=np.stack(tor,1),foot=ft,hip=hip,leg=leg,sole=sole,lf=d(P('LeftFoot')-hip),rf=d(P('RightFoot')-hip),T=T)
def resample(v,a,b,n,wrap): # n frames from a to b; the loop is closed by spreading the difference
    x=np.linspace(a,b,n+1);i=np.floor(x).astype(int);i=np.minimum(i,len(v)-2);f=(x-i).reshape((-1,)+(1,)*(v.ndim-1));q=v[i]*(1-f)+v[i+1]*f
    if wrap: q=q-(q[-1]-q[0])*(np.linspace(0,1,n+1)-.5).reshape(f.shape)
    return q[:n]
def cycle(f,n=32):
    B=body(f,60);x=smooth(-(B['lf']-B['rf'])[:,2],3);pk=[i for i in range(8,len(x)-8) if x[i]==x[i-8:i+9].max() and x[i]>.5*x.max()] # left foot furthest forward = its heel lands
    best=min(((np.abs(B['dirs'][a]-B['dirs'][b]).sum()+np.abs(B['tor'][a]-B['tor'][b]).sum(),a,b) for a,b in zip(pk,pk[1:])))
    _,a,b=best;dist=np.linalg.norm((B['hip'][b]-B['hip'][a])[[0,2]])/B['leg'];return pack(B,a,b,n,True),dist,(b-a)/120,best[0]
def flip(M): # the same pose with left and right exchanged
    m=np.array([-1,1,1]);d=M[:,:30].reshape(-1,10,3)[:,[3,4,5,0,1,2,8,9,6,7]]*m;t=M[:,30:39].reshape(-1,3,3)*[1,-1,-1];return np.concatenate([d.reshape(-1,30),t.reshape(-1,9),M[:,[40,39]],-M[:,41:42],M[:,42:]],1)
def runner(f,n=32): # too short for a whole stride: one step, and its mirror image
    B=body(f,60);x=smooth(-(B['lf']-B['rf'])[:,2],3);P=[(i,1) for i in range(6,len(x)-6) if x[i]==x[i-6:i+7].max() and x[i]>0]+[(i,-1) for i in range(6,len(x)-6) if x[i]==x[i-6:i+7].min() and x[i]<0];P.sort()
    best=None
    for (a,s),(b,q) in zip(P,P[1:]):
        if s==q: continue
        M=pack(B,a,b,16,False);E=pack(B,a,b+1,b+1-a,False);g=np.abs(E[0,:30]-flip(E[-1:])[0,:30]).sum()
        if best is None or g<best[0]: best=(g,a,b,s)
    g,a,b,s=best;H=pack(B,a,b,17,False);F=flip(H[:1])[0];H=H[:16]+0;x=np.linspace(0,1,17)[:16,None]
    last=pack(B,a,b+1,b+2-a,False)[-1];H=H-(last-F)*(x-.5);H[:,:30]=U(H[:,:30].reshape(16,10,3)).reshape(16,30)
    H=np.concatenate([H,flip(H)]) if s>0 else np.concatenate([flip(H),H]);H[:,30:39]-=H[:,30:39].mean(0);H[:,39:41]-=np.median(H[:,39:41]);H[:,42]-=H[:,42].min()
    return H,2*np.linalg.norm((B['hip'][b]-B['hip'][a])[[0,2]])/B['leg'],(b-a)/60,g
def pack(B,a,b,n,wrap):
    g=lambda v:resample(v,a,b,n,wrap);dirs=U(g(B['dirs']));tor=g(B['tor']);tor=tor-tor.mean(0)*[1,1,1];ft=g(B['foot']);ft=ft-np.quantile(ft,.5,axis=0) if wrap and n==32 else ft*0
    so=g(B['sole']);so=so-so.min();sway=g(np.einsum('nij,nj->ni',B['T'],B['hip']-smooth(B['hip'],60)))[:,:1]/B['leg']
    return np.concatenate([dirs.reshape(n,30),tor.reshape(n,9),ft,sway,so[:,None]],1) # 30+9+2+1+1 = 43
def loop(f,sec,fps,want=None):
    B=body(f,200);n=int(sec*120);best=None;act=np.abs(np.diff(B['dirs'][:,:6],axis=0)).sum((1,2));lv=np.linalg.norm(np.diff(B['hip'],axis=0)[:,[0,2]],axis=1)/B['leg']
    for a in range(0,len(B['hip'])-n-2,12):
        gap=np.abs(B['dirs'][a]-B['dirs'][a+n]).sum()+np.abs(B['tor'][a]-B['tor'][a+n]).sum();walk=lv[a:a+n].max()*40;s=gap+walk-(act[a:a+n].mean()*40 if want else -6*max(0,B['dirs'][a:a+n][:,[1,4],1].max()+.45))
        if best is None or s<best[0]: best=(s,a,gap,walk)
    a=best[1];return pack(B,a,a+n,int(sec*fps),True),best
if __name__=='__main__':
    out={};raw=b''
    def add(k,M,**e):
        global raw
        out[k]=dict(o=len(raw),n=len(M),**e);S=np.array([127.]*30+[100]*9+[80]*2+[400]*2);raw+=np.clip(np.round(M*S),-127,127).astype(np.int8).tobytes()
    for f in sys.argv[1:]:
        r=f[0]=='r';M,d,t,g=(runner if r else cycle)('mocap/'+f[r:]+'.bvh');print(f,'stride/leg %.2f  period %.2f s  gap %.2f air %.3f'%(d,t,g,M[:,42].max()),'thigh',np.degrees(np.arctan2(-M[:,20],-M[:,19])).round()[[0,8,16,24]])

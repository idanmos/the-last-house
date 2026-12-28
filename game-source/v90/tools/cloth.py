# Drapes real cloth over the baked bodies: tunic (one folded sheet, sewn sides, belt), tallit folded on the shoulders, woman's head veil.
import numpy as np, sys
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
O='out/'; z=np.load(O+'stage1.npz')
class Body:
    def __init__(s,v,n): s.v,s.n=v,n; s.t=cKDTree(v)
    def planes(s,P):   # the surface under each point, taken while it is still outside, so nothing slips through a thin arm
        q=P.reshape(-1,3); d,i=s.t.query(q,k=3); w=1/(d+1e-4); w/=w.sum(1,keepdims=True)
        n=(s.n[i]*w[...,None]).sum(1); return (s.v[i]*w[...,None]).sum(1),n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9),d[:,0]<.06
    def push(s,P,off,fric=.0,old=None,pl=None):
        q=P.reshape(-1,3); c,n,ok=pl or s.planes(P); h=((q-c)*n).sum(1); m=ok&(h<off); q[m]+=n[m]*(off-h[m])[:,None]
        if old is not None: o=old.reshape(-1,3); o[m]+=(q[m]-o[m])*fric
        return P
class Sheet:   # a grid of cloth, rows x cols
    def __init__(s,P,alive,h): s.P=P; s.V=np.zeros_like(P); s.a=alive.astype(float); s.h=h
    def con(s,sl1,sl2,rest,k,only=None):
        P=s.P; d=P[sl2]-P[sl1]; L=np.linalg.norm(d,axis=-1,keepdims=True)+1e-9; w=(s.a[sl1]*s.a[sl2])[...,None]
        e=(L-rest)/L*.5*k*w
        if only=='min': e=np.minimum(e,0)
        P[sl1]+=d*e; P[sl2]-=d*e
    def step(s,g,body,off,it,hook,fric,damp,dt=1/60):
        old=s.P.copy(); pl=body.planes(old); s.V[...,1]-=g*dt; s.P=s.P+s.V*dt*s.a[...,None]; h=s.h; S=slice
        for q_ in range(it):
            if q_%2==1: body.push(s.P,off,fric,old,pl)
            for o in(0,1):
                for ax in(0,1):
                    n=s.P.shape[ax]
                    def sl(a,b,st=2): r=[S(None),S(None)]; r[ax]=S(a,b,st); return tuple(r)
                    m=(n-o)//2*2+o; s.con(sl(o,m-1),sl(o+1,m),h,1.)
            for a,b in(((S(0,-1),S(0,-1)),(S(1,None),S(1,None))),((S(0,-1),S(1,None)),(S(1,None),S(0,-1)))):
                s.P0=s.P.copy(); P=s.P; d=P[b]-P[a]; L=np.linalg.norm(d,axis=-1,keepdims=True)+1e-9; e=(L-h*1.414)/L*.08*(s.a[a]*s.a[b])[...,None]; np.add.at  # soft shear
                s.P[a]+=d*e; s.P[b]-=d*e
            for ax in(0,1):
                for g3,mn in((3,.72),):
                    r=[S(None),S(None)]; q=[S(None),S(None)]; r[ax]=S(0,-g3); q[ax]=S(g3,None); P=s.P; d=P[tuple(q)]-P[tuple(r)]; L=np.linalg.norm(d,axis=-1,keepdims=True)+1e-9
                    e=np.minimum((L-g3*h*mn)/L,0)*.16*(s.a[tuple(r)]*s.a[tuple(q)])[...,None]; s.P[tuple(r)]+=d*e; s.P[tuple(q)]-=d*e
            hook(s)
        body.push(s.P,off,fric,old,pl); s.V=(s.P-old)/dt*damp; sp=np.linalg.norm(s.V,axis=-1,keepdims=True); s.V*=np.minimum(1,1.3/np.maximum(sp,1e-9))
def smoothP(P,alive,k=.5,n=2):
    for _ in range(n):
        A=np.pad(alive,1); Q=np.pad(P*alive[...,None],((1,1),(1,1),(0,0))); w=A[:-2,1:-1]+A[2:,1:-1]+A[1:-1,:-2]+A[1:-1,2:]; av=(Q[:-2,1:-1]+Q[2:,1:-1]+Q[1:-1,:-2]+Q[1:-1,2:])/np.maximum(w,1)[...,None]
        P=np.where((alive*(w==4))[...,None]>0,P*(1-k)+av*k,P)
    return P
def hem(P,al):   # rounds the stepped edge the grid leaves round the neck
    A=np.pad(al,1,constant_values=1); dead=sum(1-np.roll(np.roll(A,i,0),j,1) for i in(-1,0,1) for j in(-1,0,1))[1:-1,1:-1]; e=((dead>0)&(al>0)).astype(float)
    for _ in range(10):
        E=np.pad(e,1); Q=np.pad(P*e[...,None],((1,1),(1,1),(0,0))); w=sum(np.roll(np.roll(E,i,0),j,1) for i in(-1,0,1) for j in(-1,0,1)); v=sum(np.roll(np.roll(Q,i,0),j,1) for i in(-1,0,1) for j in(-1,0,1)); P=np.where(e[...,None]>0,.4*P+.6*v[1:-1,1:-1]/np.maximum(w[1:-1,1:-1],1)[...,None],P)
    return smoothP(P,al,.4,2)
def mesh(P,alive,uv):
    R,C=alive.shape; idx=np.arange(R*C).reshape(R,C); a,b,c,d=idx[:-1,:-1],idx[:-1,1:],idx[1:,:-1],idx[1:,1:]; ok=(alive[:-1,:-1]*alive[:-1,1:]*alive[1:,:-1]*alive[1:,1:])>0
    t=np.concatenate([np.stack([a[ok],c[ok],b[ok]],1),np.stack([b[ok],c[ok],d[ok]],1)]); v=P.reshape(-1,3)
    n=np.zeros_like(v); f=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); [np.add.at(n,t[:,i],f) for i in range(3)]; n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
    return v,n,t,uv.reshape(-1,2)
def bodyOf(sex): v=z[sex+'_v']; u=np.unique(z['FC']); return Body(v[u],z[sex+'_n'][u]),u
def tunic(sex,W,Ln,armhole,seed,steps=420,h=.0185,belt=1.0):
    bd,_=bodyOf(sex); C=int(W/h)|1; N=int(Ln/h); R=2*N+1; x=(np.arange(C)-(C-1)/2)*h; s=(np.arange(R)-N)*h
    rng=np.random.default_rng(seed); r0=.13; a=np.pi*r0/2; P=np.zeros((R,C,3))
    ab=np.abs(s); th=np.clip(s/a,-1,1)*np.pi/2; zz=np.sin(th)*r0; yy=1.515+np.cos(th)*.03-np.maximum(ab-a,0)
    P[...,0]=x[None]; P[...,1]=yy[:,None]-.08*np.abs(x[None])**1.5; P[...,2]=zz[:,None]-.012; P[...,2]+=np.sign(zz)[:,None]*gaussian_filter(rng.normal(size=(R,C)),(6,1.6))*.12*(ab[:,None]>a)
    al=np.ones((R,C)); X=np.abs(x)[None]; al[(X<.098)&(s[:,None]>-.095*(1-(X/.115)**2))&(s[:,None]<.045)]=0
    sew=ab>armhole; ii=np.where(sew&(s<0))[0]; jj=R-1-ii; Sh=Sheet(P,al,h); st={'k':0}
    bv=bd.v; tors=bv[(np.abs(bv[:,1]-belt)<.03)&(np.abs(bv[:,0])<.2)]; cz=(tors[:,2].max()+tors[:,2].min())/2; rx=np.abs(tors[:,0]).max()+.012; rz=(tors[:,2].max()-tors[:,2].min())/2+.012
    pin=(np.abs(s)[:,None]<h*1.6)&(X>.105)&(X<.20); px=np.broadcast_to(x[None]*.93,(R,C)); pz=np.broadcast_to(s[:,None]*.9-.018,(R,C)); arr=al*pin
    def hook(S_):
        k=arr*min(1,st['k']/60)*.5; S_.P[...,0]+=(px-S_.P[...,0])*k; S_.P[...,2]+=(pz-S_.P[...,2])*k   # held on the shoulders, as the seams do
        for c in(0,C-1): m=(S_.P[ii,c]+S_.P[jj,c])/2; S_.P[ii,c]=m; S_.P[jj,c]=m
        if st['k']>70:
            q=S_.P; b=np.exp(-((q[...,1]-belt)/.016)**2)*(np.abs(q[...,0])<.3); e=np.sqrt((q[...,0]/rx)**2+((q[...,2]-cz)/rz)**2)+1e-9; k=np.minimum(1,(st['k']-70)/90); pull=b*np.clip(e-1.04,0,None)*.7*k
            q[...,0]-=q[...,0]/e*pull*1; q[...,2]-=(q[...,2]-cz)/e*pull
    for k in range(steps): st['k']=k; Sh.step(1.6,bd,.007,10,hook,.7,.9)
    P=hem(smoothP(Sh.P,al,.45,3),al)
    for _ in range(3): bd.push(P,.0075)
    uv=np.stack(np.meshgrid(x,s),-1); return P,al,uv,bd
def tallit(under,seed,steps=300,h=.02):   # one side; the other is its mirror. Gathered on the shoulder, hanging to the knee in front and behind.
    W=.56; C=int(W/h); Lf,Lb=.74,.80; Nf,Nb=int(Lf/h),int(Lb/h); r0=.17; Na=int(np.pi*r0/h); R=Nf+Na+Nb+1; s=np.arange(R)*h; u=np.arange(C)/(C-1); P=np.zeros((R,C,3))
    xs=.062+u*.155; pl=np.sin(u*np.pi*2*4.5)*.034
    for r in range(R):
        if s[r]<Lf: y,zz,n=1.36-(Lf-s[r]),-r0,(0,-1)
        elif r>=Nf+Na: y,zz,n=1.36-(s[r]-(Nf+Na)*h),r0,(0,1)
        else: t=(s[r]-Lf)/r0; y,zz,n=1.36+np.sin(t)*r0,-np.cos(t)*r0,(np.sin(t),-np.cos(t))
        P[r,:,0]=xs; P[r,:,1]=y-.25*np.maximum(xs-.06,0)+pl*n[0]; P[r,:,2]=zz+pl*n[1]-.012
    al=np.ones((R,C)); Sh=Sheet(P,al,h); mid=Nf+Na//2
    def hook(S_):
        q=S_.P; q[...,0]=np.maximum(q[...,0],.012+.05*np.exp(-((np.arange(R)-mid)/9.)**2)[:,None])
        w=np.exp(-((np.arange(R)-mid)/6.)**2)[:,None]*.35; q[...,0]+=(xs[None]-q[...,0])*w
    for k in range(steps): Sh.step(1.6,under,.008,10,hook,.75,.9)
    P=smoothP(Sh.P,al,.45,3); under.push(P,.008); return P,al,np.stack(np.meshgrid(u*W,s),-1)
def veil(under,steps=420,h=.02):
    W,L=1.34,1.10; C=int(W/h)|1; R=int(L/h); x=(np.arange(C)-(C-1)/2)*h; s=np.arange(R)*h; P=np.zeros((R,C,3)); P[...,0]=x[None]; P[...,1]=1.80; P[...,2]=(s-.115)[:,None]
    P[...,1]+=gaussian_filter(np.random.default_rng(4).normal(size=(R,C)),4)*.12; al=np.ones((R,C)); Sh=Sheet(P,al,h); mid=C//2; st={'k':0}
    def hook(S_):
        q=S_.P; q[:30,mid,0]*=.6; q[:6,mid-3:mid+4,2]=np.minimum(q[:6,mid-3:mid+4,2],(s[:6]-.115)[:,None])
        front=np.arange(R)<14; m=(q[...,2]<-.075)&(q[...,1]<1.66)&(np.abs(q[...,0])<.085); q[...,0]=np.where(m,np.sign(q[...,0])*.085,q[...,0])  # keeps the face open
    for k in range(steps): st['k']=k; Sh.step(1.8,under,.007,10,hook,.6,.92)
    P=smoothP(Sh.P,al,.45,3); under.push(P,.008); return P,al,np.stack(np.meshgrid(x,s),-1)
def weights(sex,v,kind):
    bd,u=bodyOf(sex); SW=z['SW'][u]; J=z[sex+'_J']; d,i=bd.t.query(v,k=8); w=1/(d+.01)**2; w/=w.sum(1,keepdims=True); r=(SW[i]*w[...,None]).sum(1)
    sm=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
    if kind!='veil':   # below the belt the cloth hangs from the hips and follows each thigh in part
        lo=sm(1.0,.86,v[:,1]); side=sm(-.07,.07,v[:,0]); leg=lo*sm(.95,.55,v[:,1])*.62; sk=np.zeros_like(r); sk[:,0]=1-leg; sk[:,11]=leg*side; sk[:,14]=leg*(1-side); r=r*(1-lo[:,None])+sk*lo[:,None]
    if kind=='tallit': a=r[:,5:11].sum(1)+r[:,17:].sum(1); r[:,2]+=a*.75; r[:,5:11]*=.25; r[:,17:]*=.25
    if kind=='veil':
        h_=sm(1.42,1.55,v[:,1]); r[:]=0; r[:,4]=h_; k=sm(1.02,1.3,v[:,1]); r[:,2]=(1-h_)*k; r[:,1]=(1-h_)*(1-k)
    return r/np.maximum(r.sum(1,keepdims=True),1e-9)
def save(name,sex,P,al,uv,kind,extra=None):
    v,n,t,q=mesh(P,al,uv); w=weights(sex,v,kind)
    G=w.reshape(*al.shape,-1); G=gaussian_filter(G*al[...,None],(2,2,0))/np.maximum(gaussian_filter(al,2),1e-3)[...,None]; w=G.reshape(len(v),-1); w/=np.maximum(w.sum(1,keepdims=True),1e-9)
    o=np.argsort(-w,1)[:,:4]; x=np.take_along_axis(w,o,1); x/=np.maximum(x.sum(1,keepdims=True),1e-9)
    # shading in the folds: how far a point sits below its neighbourhood
    b=np.stack([gaussian_filter(P[...,k]*al,5)/np.maximum(gaussian_filter(al,5),1e-3) for k in range(3)],-1); dep=((b-P)*n.reshape(P.shape)).sum(-1); ao=np.clip(1-dep*14,.55,1.06).ravel()
    if extra is not None: ao=np.stack([ao]*3,1)*extra.reshape(-1,3)
    u=np.unique(t); inv=np.full(len(v),-1); inv[u]=np.arange(len(u))
    np.savez(O+name+'.npz',p=v[u],n=n[u],uv=q[u],tri=inv[t],j=o[u],w=x[u],ao=ao[u]); print(name,len(u),len(t),v[u].min(0).round(2),v[u].max(0).round(2))
if __name__=='__main__':
    for job in sys.argv[1:]:
        if job=='tm': P,al,uv,bd=tunic('male',.96,1.02,.27,1); save('tunic_m','male',P,al,uv,'tunic')
        if job=='tl': P,al,uv,bd=tunic('male',1.06,1.17,.25,2); save('tunic_ml','male',P,al,uv,'tunic')
        if job=='tf': P,al,uv,bd=tunic('female',1.1,1.20,.25,3,belt=1.03); save('tunic_f','female',P,al,uv,'tunic')
        if job in('ta','ve'):
            sex='male' if job=='ta' else 'female'; q=np.load(O+('tunic_m' if job=='ta' else 'tunic_f')+'.npz'); bd,_=bodyOf(sex); un=Body(np.concatenate([bd.v,q['p']]),np.concatenate([bd.n,q['n']]))
            if job=='ve': 
                f=z['f1_v'][np.unique(z['FC'])]; m=f[:,1]>1.5; un=Body(np.concatenate([un.v[un.v[:,1]<1.5],f[m]+z['f1_n'][np.unique(z['FC'])][m]*.012]),np.concatenate([un.n[un.v[:,1]<1.5],z['f1_n'][np.unique(z['FC'])][m]]))
                P,al,uv=veil(un); save('veil_f','female',P,al,uv,'veil')
            else:
                P,al,uv=tallit(un,5); R,C=al.shape; col=np.ones((R,C,3))*[1,.985,.94]
                for r in(3,4,R-5,R-4): col[r]=[.13,.2,.4]
                save('tallit','male',P,al,uv,'tallit',col)

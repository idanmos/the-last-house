# Building parts for Caesarea, on top of kit.py: stucco walls with openings, columns, vaults, tiled roofs, ships, statues.
import numpy as np, json, zlib, base64
from kit import *
from geo import *
Y=np.array([0,1.,0]); M=Mesh()
WHITE,STUC,OCH,ROSE,KUR,KURD,TILE,RED,BLUE,DARK=c(238,232,218),c(228,218,196),c(214,186,140),c(206,166,138),c(204,180,138),c(176,150,112),c(184,112,78),c(150,58,42),c(62,92,124),c(24,20,17)
WD=c(116,88,60); BRONZE=c(120,92,52); MARB=c(232,226,212); SAND=c(214,194,154); STREET=c(222,208,176)
r=lambda a=0,b=1: a+R.random()*(b-a)
pick=lambda L: L[R.integers(len(L))]
def tone(t,k=.08): return np.clip(np.asarray(t)*(1+(R.random()-.5)*2*k)*(1+(R.random(3)-.5)*.03),0,1)
def lines(L,step,extra=()):     # grid lines over a length, passing through the edges of openings
    e=sorted({0.,round(L,3)}|{round(float(x),3) for x in extra if .02<x<L-.02}); o=[0.]
    for a,b in zip(e[:-1],e[1:]): k=max(1,round((b-a)/step)); o+=[a+(b-a)*(i+1)/k for i in range(k)]
    return np.array(o)
def face(o,u,w,h,tint,holes=(),layer=PLASTER,step=1.6,v=Y,grime=.16,far=1,wave=0):   # seen from outside: u to the right, v up; holes (u0,u1,v0,v1)
    if w<.02 or h<.02: return
    n=np.cross(u,v); X_=lines(w,step,[q for H in holes for q in H[:2]]); Y_=lines(h,step,[q for H in holes for q in H[2:4]]+([.5] if grime and h>1.2 else [])); A,B=np.meshgrid(X_,Y_); i=np.arange(A.size).reshape(A.shape); mx,my=(X_[1:]+X_[:-1])/2,(Y_[1:]+Y_[:-1])/2; ok=np.ones((len(my),len(mx)),bool)
    for H in holes: ok&=~((mx[None]>H[0])&(mx[None]<H[1])&(my[:,None]>H[2])&(my[:,None]<H[3]))
    j,k=np.nonzero(ok); F=np.concatenate([np.stack([i[j,k],i[j,k+1],i[j+1,k+1]],1),np.stack([i[j,k],i[j+1,k+1],i[j+1,k]],1)])
    P=o+A[...,None]*u+B[...,None]*v; T=np.broadcast_to(np.asarray(tint,float),A.shape+(3,)).copy()
    if grime: T=T*(1-grime*np.exp(-B/.45)[...,None]*[.7,1,1.35])
    if wave: P=P+n*((R.random(A.shape)-.5)*wave)[...,None]
    M.add(P.reshape(-1,3),np.repeat(n[None],A.size,0),np.stack([A,B],-1).reshape(-1,2)/SC[layer]+R.random(2)*5,layer,T.reshape(-1,3),F,far)
def flat(fr,a0,b0,a1,b1,y,tint,layer=PLASTER,step=2.,far=1): face(fr.P(a0,b0,y),fr.A,a1-a0,b1-b0,tint,(),layer,step,fr.B,0,far)
def ceil(fr,a0,b0,a1,b1,y,tint,layer=WOOD,step=2.,far=3): face(fr.P(a1,b0,y),-fr.A,a1-a0,b1-b0,tint,(),layer,step,fr.B,0,far)      # in the middle level too: the shadow pass draws back faces, so the ceiling is what keeps the sun out
SIDE=dict(s=lambda f,a0,b0,a1,b1,y:(f.P(a0,b0,y),f.A,a1-a0),e=lambda f,a0,b0,a1,b1,y:(f.P(a1,b0,y),f.B,b1-b0),n=lambda f,a0,b0,a1,b1,y:(f.P(a1,b1,y),-f.A,a1-a0),w=lambda f,a0,b0,a1,b1,y:(f.P(a0,b1,y),-f.B,b1-b0))
def solid(fr,a0,b0,a1,b1,y0,y1,tint,top=True,sides='nsew',layer=PLASTER,step=1.6,far=1,topt=None,grime=.12):
    for s in sides: o,u,w=SIDE[s](fr,a0,b0,a1,b1,y0); face(o,u,w,y1-y0,tint,(),layer,step,grime=grime if y1-y0>1 else 0,far=far)
    if top: flat(fr,a0,b0,a1,b1,y1,tint if topt is None else topt,layer,step,far)
def reveal(o,u,H,d,tint,sill=True,far=1):          # sides of an opening, d deep into the wall
    n=np.cross(u,Y); a,b,p,q=H[:4]
    face(o+u*a+Y*p,-n,d,q-p,tint*.94,(),PLASTER,2,grime=0,far=far); face(o+u*b+Y*p-n*d,n,d,q-p,tint*.94,(),PLASTER,2,grime=0,far=far); face(o+u*a+Y*q-0*n,u,b-a,d,tint*.9,(),PLASTER,2,-n,0,far)
    if sill: face(o+u*b+Y*p-n*d,-u,b-a,d,tint,(),PAVE,2,n,0,far)
def doorleaf(o,u,w,h,t=None,far=1):               # planks with battens and studs, front towards the outside
    n=np.cross(u,Y); k=max(2,round(w/.24)); t=pick([c(112,82,56),c(92,64,44),c(70,92,92),c(120,60,44)])*r(.85,1.15) if t is None else t; e=np.linspace(0,w,k+1)
    for a,b in zip(e[:-1],e[1:]): M.stone(o+u*(a+.003),u,Y,n,b-a-.006,h,0,WOOD,t*r(.88,1.12),.004,.012,far=far)
    for y in(.2,h*.5,h-.32): M.stone(o+u*.03+Y*y,u,Y,n,w-.06,.12,.035,WOOD,t*.8,.008,.035,far=0)
def shutter(o,u,H,d,tint):                           # a window: dark room behind a wooden lattice or shutters
    a,b,p,q=H[:4]; n=np.cross(u,Y); face(o+u*a+Y*p-n*d,u,b-a,q-p,DARK,(),EARTH,3,grime=0)
    if b-a<1.1:
        for i in range(1,3): M.beam(o+u*(a+(b-a)*i/3)+Y*p-n*.1,o+u*(a+(b-a)*i/3)+Y*q-n*.1,.02,WOOD,WD,3)
        for i in range(1,4): M.beam(o+u*a+Y*(p+(q-p)*i/4)-n*.1,o+u*b+Y*(p+(q-p)*i/4)-n*.1,.018,WOOD,WD,3)
def cornice(o,u,w,k,tint,layer=PLASTER,far=1,dent=False,prof=None):   # moulding along a wall top: profile (out, up)
    n=np.cross(u,Y); p=np.array(prof or [(0,0),(.06,.02),(.06,.1),(.16,.2),(.22,.22),(.22,.34),(.0,.36)])*k; m=max(2,int(w/3)+1); t=np.linspace(0,w,m); G=o+t[None,:,None]*u+p[:,None,:1]*n+p[:,None,1:]*Y; M.sheet(G,layer,tint,far=far)
    for q,uu in((0,-1),(w,1)): i=len(p); P=o+u*q+p[:,:1]*n+p[:,1:]*Y; F=[(0,j,j+1)[::uu] for j in range(1,i-1)]; M.add(P,np.repeat((u*uu)[None],i,0),p,layer,tint,F,far)
    if dent:
        for a in np.arange(.1*k,w-.12*k,.26*k): M.stone(o+u*a+Y*.03*k,u,Y,n,.14*k,.15*k,.14*k,layer,tint,.01,.1*k,far=0)
# ---- columns
def shaft(at,rad,h,tint,fl=0,far=1,layer=PLASTER):
    y=np.array([0,.012,.03,.35,.7,.965,.985,1])*h; q=np.array([1.12,1.12,1.,.985,.94,.86,.9,.9])*rad
    if fl: s=fl*4; a=np.linspace(0,2*np.pi,s+1); d=1-np.where(np.arange(s+1)%4==0,0,np.where(np.arange(s+1)%4==2,.085,.062)); d=np.where(np.isin(np.arange(8),(0,1,6,7))[:,None],1.,d[None])
    else: s=14 if rad<.5 else 20; a=np.linspace(0,2*np.pi,s+1); d=np.ones((8,s+1))
    G=np.stack([q[:,None]*np.cos(a)*d,np.repeat(y[:,None],s+1,1),q[:,None]*np.sin(a)*d],-1)+at; uv=np.stack(np.broadcast_arrays(a[None]*rad,y[:,None]),-1)/SC[layer]+R.random(2)*5; M.sheet(G,layer,tint,uv=uv,flip=True,far=far)
def base(at,rad,tint,far=1): M.lathe(at,[(1.38,.0),(1.4,.1),(1.32,.2),(1.18,.24),(1.13,.32),(1.2,.4),(1.24,.46),(1.18,.53),(1.1,.55)],PLASTER,tint,18,None,rad,far); q=1.42*rad; f=Fr(at[0],-at[2],0); return q
def plinth(fr,a,b,y,q,h,tint,far=1): solid(fr,a-q,b-q,a+q,b+q,y,y+h,tint,far=far,step=9,grime=0)
def corinth(at,rad,tint,deg=0,far=1):             # bell, two rows of acanthus, corner scrolls, hollow-sided abacus
    H=2.25*rad; M.lathe(at,[(.86,0),(.93,.05),(.86,.1),(.88,1.),(1.,1.6),(1.18,1.95)],PLASTER,tint*.8,16,None,rad,far); t0=np.radians(deg)
    for row,(k,h,off,w) in enumerate(((8,.95,0,.74),(8,1.55,.5,.7))):
        for i in range(k):
            a=(i+off)/k*2*np.pi+t0; d=np.array([np.cos(a),0,np.sin(a)]); e=np.array([-np.sin(a),0,np.cos(a)]); v=np.array([0,.3,.62,.85,1.,.92]); out=np.array([.9,.95,1.0,1.12,1.34,1.46]); wd=np.array([.62,.9,1.,.86,.55,.18])*w/2; s=np.array([-1,-.5,0,.5,1.]); G=at+((out[:,None]-.07*np.abs(s)[None]*2)*rad)[...,None]*d+(wd[:,None]*s[None]*rad)[...,None]*e+(v[:,None]*h*rad*np.ones(5))[...,None]*Y; M.sheet(G,PLASTER,np.stack([np.broadcast_to(tint*q,(6,3)) for q in(.86,1.04,.92,1.04,.86)],1),far=far,flip=True)
    for i in range(4):
        a=np.pi/4+i*np.pi/2+t0; d=np.array([np.cos(a),0,np.sin(a)]); q=[at+d*x*rad+Y*y*rad for x,y in((.95,1.15),(1.12,1.6),(1.38,1.86),(1.55,1.78),(1.5,1.62),(1.41,1.7))]; [M.beam(q[j],q[j+1],.085*rad*(1.2-.1*j),PLASTER,tint,6,far=far) for j in range(5)]
    n=28; a=np.linspace(0,2*np.pi,n+1); m=((a+np.pi/4)%(np.pi/2)-np.pi/4); R0=(1.12+.52*(np.abs(m)/(np.pi/4))**3.2)*rad; ph=a+t0+0*np.pi/4
    G=np.stack([np.stack([R0*k*np.cos(ph),np.full(n+1,y*rad),R0*k*np.sin(ph)],-1) for k,y in((.0,1.95),(.94,1.95),(1,2.05),(1.04,2.1),(1.04,2.25),(0,2.25))])+at; M.sheet(G,PLASTER,tint,flip=True,far=far); return H
def dcap(at,rad,tint,fr,a,b,far=1): M.lathe(at,[(.9,0),(.94,.05),(.9,.08),(.92,.2),(1.18,.5)],PLASTER,tint,16,None,rad,far); solid(fr,a-1.22*rad,b-1.22*rad,a+1.22*rad,b+1.22*rad,at[1]+.5*rad,at[1]+.88*rad,tint,step=9,far=far,grime=0); ceil(fr,a-1.22*rad,b-1.22*rad,a+1.22*rad,b+1.22*rad,at[1]+.5*rad,tint,PLASTER,9,far)
def column(fr,a,b,y,h,rad,tint,order='d',fl=0,far=1,dado=None):
    p=.22*rad*2; plinth(fr,a,b,y,1.42*rad,p*.6,tint,far); at=fr.P(a,b,y+p*.6); base(at,rad,tint,far); ch=(2.25 if order=='c' else .88)*rad; y1=y+h-ch; sh=y1-(y+p*.6+.55*rad); shaft(at+Y*.55*rad,rad,sh,tint,fl,far)
    if dado is not None: M.lathe(at+Y*.56*rad,[(1.03*rad,.05),(1.02*rad,1.5),(1.0*rad,1.52)],PLASTER,dado,16,far=far)
    top=fr.P(a,b,y1); corinth(top,rad,tint,-fr.deg+0,far) if order=='c' else dcap(top,rad,tint,fr,a,b,far)
# ---- vault front: an arched opening in a bay, with its barrel behind
def arch(o,u,W,H,w,hs,d,tint,layer=ASHLAR,back='dark',inner=None,far=1,ring=True,seg=10,rise=None):
    seg=max(seg,int(w*1.8)) if seg==10 else seg; n=np.cross(u,Y); x0=(W-w)/2; rr=w/2; k=(rise or rr)/rr; th=np.linspace(np.pi,0,seg+1); C=np.stack([x0+rr+rr*np.cos(th),hs+k*rr*np.sin(th)],1); inner=tint*.9 if inner is None else inner
    face(o,u,x0,H,tint,(),layer,2,far=far); face(o+u*(x0+w),u,x0,H,tint,(),layer,2,far=far)
    lo=o+C[:,:1]*u+C[:,1:]*Y; hi=o+C[:,:1]*u+Y*H; M.sheet(np.stack([lo,hi]),layer,tint,far=far)
    face(o+u*x0,-n,d,hs,inner,(),layer,2,far=far); face(o+u*(x0+w)-n*d,n,d,hs,inner,(),layer,2,far=far)
    m=max(2,int(d/2)+1); t=np.linspace(0,d,m); G=lo[None]-t[:,None,None]*n; M.sheet(G,layer,inner*.95,far=far)
    if back: b=o-n*d; tb=DARK*1.5 if back=='dark' else inner; face(b+u*x0,u,w,hs,tb,(),layer,2,grime=0,far=far); cc=np.concatenate([C,[[x0+w,hs],[x0,hs]]]); P=b+cc[:,:1]*u+cc[:,1:]*Y; P=np.vstack([P,[b+u*(x0+rr)+Y*hs]]); q=len(P)-1; M.add(P,np.repeat(n[None],q+1,0),cc.tolist()+[[0,0]],layer,tb,[(q,i+1,i) for i in range(seg)],far)
    if ring:
        for i in range(seg):
            a,b_=th[i],th[i+1]; p=np.array([x0+rr+rr*np.cos((a+b_)/2),hs+k*rr*np.sin((a+b_)/2)]); q=np.array([np.cos((a+b_)/2),np.sin((a+b_)/2)/k]); q/=np.hypot(*q); tg=np.array([q[1],-q[0]]); L=np.hypot(*(C[i+1]-C[i])); s=p-tg*L/2; M.stone(o+u*s[0]+Y*s[1],u*tg[0]+Y*tg[1],u*q[0]+Y*q[1],n,L,min(.62,.3+w*.06),.05,layer,tone(tint,.05),.015,.06,far=far)
# ---- ashlar face made of separate stones
def ashlar(o,u,w,h,tint,cs=.6,lens=(1.1,1.7),holes=(),v=Y,far=1,rough=.012,layer=ASHLAR,bev=.02,proud=.0,k=.07,var=None):
    n=np.cross(u,v); m=max(1,round(h/cs)); cs=h/m
    for i in range(m):
        sp=[(0,w)]
        for H in holes:
            if H[2]<(i+1)*cs-.03 and H[3]>i*cs+.03: sp=[p for a,b in sp for p in((a,min(b,H[0])),(max(a,H[1]),b)) if p[1]-p[0]>.03]
        for a,b in sp:
            x=a-(i%2)*lens[0]*.5
            while x<b-.02:
                l=r(*lens); p,q=max(a,x),min(b,x+l); q=b if b-q<lens[0]*.4 else q; x=max(x+l,q)
                if q-p>.03: M.stone(o+u*(p+.004)+v*(i*cs+.004),u,v,n,q-p-.008,cs-.008,proud+(R.random()-.4)*rough,layer,tone(tint,k),bev,.035,(1,1),0,rough,far)
def paving(fr,a0,b0,a1,b1,y,tint,sz=(1.0,1.5),far=1,k=.07,rough=.008): ashlar(fr.P(a0,b0,y),fr.A,a1-a0,b1-b0,tint,sz[0],(sz[1]*.75,sz[1]*1.3),(),fr.B,far,rough,PAVE,.014,k=k)
def steps(fr,a0,b0,a1,b1,y0,y1,up,tint,rise=.2,far=1,st=2.2,cheeks=True):       # flight filling the rectangle; up = side it climbs to
    k=max(1,round((y1-y0)/rise)); h=(y1-y0)/k; L=(a1-a0) if up in'ew' else (b1-b0); t=L/k
    for i in range(k):
        y=y0+h*(i+1); q=i*t
        ra=dict(e=(a0+q,b0,a0+q+t,b1),w=(a1-q-t,b0,a1-q,b1),n=(a0,b0+q,a1,b0+q+t),s=(a0,b1-q-t,a1,b1-q))[up]; front=dict(e='w',w='e',n='s',s='n')[up]
        flat(fr,*ra,y,tone(tint,.04),PAVE,st,far); o,u,w=SIDE[front](fr,*ra,y-h); face(o,u,w,h,tint*.93,(),PAVE,st,grime=0,far=far)
        if cheeks:
            for s in('ns' if up in'ew' else 'ew'): o,u,w=SIDE[s](fr,*ra,y0); face(o,u,w,y-y0,tint*.95,(),ASHLAR,2.5,grime=0,far=far)
# ---- roofs
TILEW=[.46,1.1]
def tiles(o,u,w,v,L,tint,far=0):                   # pan and cover tiles: o = lower left, u along the eaves, v up the slope
    n=norm(np.cross(u,v)[None])[0]; k=max(1,round(w/TILEW[0])); q4=4 if TILEW[0]<.55 else 2; t=np.arange(k*q4+1)/q4*(w/k); z=np.tile([0,.075,.075,0] if q4==4 else [0,.1],k); z=np.r_[z,0]; m=max(2,int(L/TILEW[1])+1); s=np.linspace(0,L,m); G=o+t[None,:,None]*u+s[:,None,None]*v+z[None,:,None]*n
    T=np.broadcast_to(tint,(m,k*q4+1,3))*(1+(R.random((m,1,1))-.5)*.1)*(1+(np.repeat(R.random(k+1),q4)[:k*q4+1]-.5)*.16)[None,:,None]*np.where(z>.01,1.05,.78)[None,:,None]; M.sheet(G,CLAY,T.clip(0,1),far=3 if far else 0)
    if far: M.sheet(np.stack([np.stack([o,o+u*w]),np.stack([o+v*L,o+u*w+v*L])])+n*.05,CLAY,np.asarray(tint)*.93,far=4)      # far away the waves are one flat sheet
def gable(fr,a0,b0,a1,b1,y,h,axis='a',eave=.35,tint=TILE,wall=STUC,far=1,near=0):     # ridge along axis
    if axis=='a': m=(b0+b1)/2; hw=(b1-b0)/2+eave; L=np.hypot(hw,h); vs=[(fr.P(a0-.1,b0-eave,y),fr.A,a1-a0+.2,(fr.B*hw+Y*h)/L),(fr.P(a1+.1,b1+eave,y),-fr.A,a1-a0+.2,(-fr.B*hw+Y*h)/L)]; ends=[(fr.P(a1,b0,y),fr.B,b1-b0),(fr.P(a0,b1,y),-fr.B,b1-b0)]
    else: m=(a0+a1)/2; hw=(a1-a0)/2+eave; L=np.hypot(hw,h); vs=[(fr.P(a1+eave,b0-.1,y),fr.B,b1-b0+.2,(-fr.A*hw+Y*h)/L),(fr.P(a0-eave,b1+.1,y),-fr.B,b1-b0+.2,(fr.A*hw+Y*h)/L)]; ends=[(fr.P(a0,b0,y),fr.A,a1-a0),(fr.P(a1,b1,y),-fr.A,a1-a0)]
    for o,u,w,v in vs: tiles(o,u,w,v,L,tone(tint,.1),far)
    e=eave*h/hw
    for o,u,w in ends: n=np.cross(u,Y); M.add([o,o+u*w,o+u*w+Y*e,o+u*w/2+Y*(h-.02),o+Y*e],np.repeat(n[None],5,0),[(0,0),(w/2.2,0),(w/2.2,.2),(w/4.4,h/2.2),(0,.2)],PLASTER,wall,[(0,1,2),(0,2,3),(0,3,4)],far)
def awn(fr,a0,b0,a1,b1,y,side,tint,stripe=None,poles=True,gy=None):    # linen shade stretched from a wall
    A,B=np.meshgrid(np.linspace(0,1,7),np.linspace(0,1,max(4,int((a1-a0+b1-b0)/.8)))); q=dict(s=(a0+B*(a1-a0),b1-A*(b1-b0)),n=(a0+B*(a1-a0),b0+A*(b1-b0)),e=(a0+A*(a1-a0),b0+B*(b1-b0)),w=(a1-A*(a1-a0),b0+B*(b1-b0)))[side]; e=fr.en(*q); G=np.stack([e[...,0],y-A*.5-.35*4*A*(1-A)*.5-.2*4*B*(1-B)*A,-e[...,1]],-1); T=np.broadcast_to(tint,G.shape).copy()
    if stripe is not None: T[np.arange(len(T))%2==0]=stripe
    M.sheet(G,CLOTH,T,two=True,flip=side in'se',far=1)
    if poles:
        for k in(0,-1): p=G[k,-1]; g=gy if gy is not None else p[1]-2.2; M.beam([p[0],g,p[2]],p+Y*.05,.035,WOOD,WD,6,.8,.02,0)
# ---- vessels and goods
AMPH=[(.0,0),(.03,.02),(.05,.1),(.12,.24),(.16,.45),(.165,.62),(.13,.76),(.06,.84),(.05,.98),(.075,1.),(.055,1.02),(.04,.98)]
DOL=[(.0,0),(.25,.02),(.5,.3),(.62,.7),(.58,1.05),(.36,1.28),(.36,1.36),(.42,1.38),(.4,1.42),(.3,1.4)]
JAR=[(.0,0),(.07,.01),(.13,.06),(.19,.18),(.205,.32),(.19,.44),(.12,.55),(.06,.6),(.055,.66),(.075,.69),(.07,.7),(.045,.68)]
SACK=[(.0,0),(.24,.01),(.3,.12),(.29,.4),(.24,.56),(.2,.62),(.23,.68),(.2,.69),(.14,.6)]
BASK=[(.0,0),(.19,.005),(.22,.06),(.25,.2),(.27,.22),(.25,.235),(.22,.2),(.2,.12),(.0,.12)]
TERRA=[c(188,120,82),c(176,106,70),c(200,144,104),c(168,128,98),c(206,168,128)]
def tiltm(a,b): ca,sa,cb,sb=np.cos(a),np.sin(a),np.cos(b),np.sin(b); return np.array([[cb,0,sb],[0,1,0],[-sb,0,cb]])@np.array([[1,0,0],[0,ca,-sa],[0,sa,ca]])
AMPL=[(.03,0),(.13,.27),(.165,.6),(.06,.84),(.05,.97),(.075,1.02),(.03,.99)]
def amphora(at,tl=0,rot=0,k=1.): 
    t=pick(TERRA)*r(.9,1.1); m=tiltm(tl,rot); M.lathe(at,AMPL,CLAY,t,7,m,k); 
    for s in(-1,1): q=[at+m@(np.array(p)*k) for p in((s*.06,.95,0),(s*.13,.93,0),(s*.12,.76,0))]; M.beam(q[0],q[1],.015,CLAY,t,3); M.beam(q[1],q[2],.015,CLAY,t,3)
def pile(fr,a,b,y,na,nb):                             # amphorae standing in rows, a second layer above
    for i in range(na):
        for j in range(nb): amphora(fr.P(a+i*.36+r(-.03,.03),b+j*.36+r(-.03,.03),y),r(-.08,.08),r(0,6),r(.92,1.05))
    for i in range(na-1):
        for j in range(nb-1): amphora(fr.P(a+(i+.5)*.36,b+(j+.5)*.36,y+.62),r(-.1,.1),r(0,6))
def sacks(at,k=5):
    for i in range(k): a=r(0,6.3); q=r(.1,.55); M.lathe(at+[np.cos(a)*q,.5 if i>3 else 0,np.sin(a)*q],SACK,CLOTH,c(188,164,122)*r(.8,1.1),10,tiltm(r(0,.25),r(0,6)))
def crate(fr,a,b,y,w,d,h):
    o=fr.P(a,b,y); M.box(o+0*Y,fr.A*w,Y*h,np.cross(fr.A,Y)*d,WOOD,WD*r(.9,1.25)); [M.box(o+fr.A*q+np.cross(fr.A,Y)*(d+.001),fr.A*.09,Y*h,np.cross(fr.A,Y)*.02,WOOD,WD*.8) for q in(.05,w-.14)]
def palm(e,n,h=None):
    h=h or r(6,10); y=float(ground(e,n)); at=np.array([e,y-.1,-n]); ln=np.array([r(-.5,.5),0,r(-.5,.5)]); k=7
    for i in range(k): M.beam(at+Y*h*i/k+ln*(i/k)**2,at+Y*h*(i+1)/k+ln*((i+1)/k)**2,.21-.06*i/k,WOOD,c(132,112,86)*r(.9,1.05),9,.93,far=1)
    top=at+Y*h+ln; g=[c(112,128,66),c(96,116,60),c(136,140,80)]
    for i in range(24):      # feathered leaves: a midrib with leaflets on both sides
        a=i*2.4+r(0,.4); el=1.2-1.65*(i/23)**.8+r(-.1,.1); L=r(2.3,3.); d=np.array([np.cos(a)*np.cos(el),np.sin(el),np.sin(a)*np.cos(el)]); t=np.linspace(.12,1,19); mid=lambda t:top+t[:,None]*d*L-Y*(t**2*L*.5*np.cos(el))[:,None]; e_=norm(np.cross(d,Y)[None])[0]; tt=pick(g)*r(.85,1.15)
        q=mid(np.linspace(0,1,5)); [M.beam(q[z],q[z+1],.03-.006*z,LEAF,tt*.8,3,far=0) for z in range(4)]
        for sg in(-1,1):
            c_=mid(t); w=.62*np.sin(np.pi*np.clip(t*.8+.14,0,1))**.8; tip=c_+(e_*sg*.86+d*.5)*w[:,None]-Y*(w*.42)[:,None]+(R.random((19,3))-.5)*.05; b0,b1=c_-d*.045,c_+d*.045; v=np.stack([b0,b1,tip],1).reshape(-1,3); n_=norm(np.cross(b1-b0,tip-b0)); n_=np.where(n_[:,1:2]<0,-n_,n_); f=np.arange(57).reshape(-1,3); T=np.tile([tt*.8,tt*.8,tt*1.12],(19,1)); M.add(v,np.repeat(n_,3,0),np.tile([[0,0],[.1,0],[.05,.4]],(19,1)),LEAF,T,np.concatenate([f,f[:,::-1]]),1)
# ---- statues: a draped figure of the street's people, in marble or gilded bronze
def _figure(name,frame=0):
    t=open(name+'.txt').read(); k=t.index('\n'); m=json.loads(t[:k]); z=np.frombuffer(zlib.decompress(base64.b64decode(t[k+1:]),-15),'u1'); nv,nf=m['nv'],m['nf']; N=nv*nf; P=np.zeros((nv,3))
    f0=0
    for q,c_ in m['clips']:
        if q=='idle': break
        f0+=c_
    f0+=frame
    for a in range(3): lo=z[a*2*N:a*2*N+N].reshape(nf,nv).astype(np.int32); hi=z[a*2*N+N:a*2*N+2*N].reshape(nf,nv).astype(np.int32); d=((lo|hi<<8)+32768)%65536-32768; first=np.cumsum(d[0]); P[:,a]=(((first+d[1:f0+1].sum(0))+32768)%65536-32768)/16000.
    o=N*8+nv*8; ix=[]
    for n in m['idx']: q=z[o:o+n*4].reshape(4,n).astype(np.int64); d=(q[0]|q[1]<<8|q[2]<<16|q[3]<<24); d=np.where(d>=2**31,d-2**32,d); ix.append(np.cumsum(d).reshape(-1,3)); o+=n*4
    return P,ix
FIG={}
def figure(at,yaw,H,tint,name='m3',seat=False,lod=1,layer=PLASTER):
    if name not in FIG: FIG[name]=_figure(name)
    P,ix=FIG[name]; F=ix[min(lod,len(ix)-1)]; u,inv=np.unique(F,return_inverse=True); F=inv.reshape(-1,3); P=P[u].copy(); s=H/P[:,1].max()
    if seat:       # bend the draped body at hips and knees: a seated god
        hip,kn=.92,.48; y=P[:,1].copy(); z=P[:,2].copy(); th=np.clip((hip+.06-y)/.12,0,1)*np.pi/2; low=y<hip+.06; yy=hip-y; f=np.minimum(yy,hip-kn)
        P[:,1]=np.where(low,np.where(yy<0,y,hip-np.clip(yy-(hip-kn),0,9)-np.sin(np.clip(yy/.12,0,1)*np.pi/2)*0),y)+np.where(low,z*np.sin(th)*np.clip(1-(yy-(hip-kn))/.1,0,1),0); P[:,2]=np.where(low,np.clip(f,0,9)+z*np.where(yy>hip-kn,1,np.cos(th)),z)
    N=np.zeros_like(P); fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); [np.add.at(N,F[:,k],fn) for k in range(3)]; N=norm(N); cs,sn=np.cos(yaw),np.sin(yaw); rot=np.array([[cs,0,sn],[0,1,0],[-sn,0,cs]]); P=P@rot.T*s+at; N=N@rot.T
    M.add(P,N,P[:,[0,1]]/SC[layer],layer,np.asarray(tint)*(1+(R.random((len(P),1))-.5)*.06),F,1)
# ---- ships: hull lofted from sections
def ship(e,n,yaw,L=22.,kind='m',tint=None,sail=False):
    B=L*(.3 if kind=='m' else .26); f=Fr(e,n,0); d=np.array([np.sin(yaw),0,-np.cos(yaw)]); s=np.array([d[2]*-1,0,d[0]]); s=np.array([np.cos(yaw),0,np.sin(yaw)]); at=np.array([e,0,-n]); D=L*.13 if kind=='m' else L*.07; F_=L*.085 if kind=='m' else L*.06; tint=pick([c(110,78,52),c(96,70,50),c(128,92,60)]) if tint is None else tint
    t=np.linspace(-1,1,17); w=np.maximum(1-np.abs(t)**2.6,0)**.62; w[[0,-1]]=.02; sh=F_+L*.085*np.abs(t)**2.4*np.where(t<0,1.25,1.); kl=-D*(1-np.abs(t)**3.2)+sh*0+np.abs(t)**6*F_*1.1
    q=np.linspace(0,1,9); G=[]; Gi=[]
    for sg in(-1,1):
        x=sg*w[:,None]*B/2*np.sin(q*np.pi/2)[None]**.62*(1-.06*(q[None]>.9)); y=kl[:,None]+(sh-kl)[:,None]*(q[None]**1.5); P=at+(t*L/2)[:,None,None]*d+x[...,None]*s+y[...,None]*Y
        T=np.where((q[None,:,None]>.86),pick([RED,BLUE,OCH]),np.where(q[None,:,None]<.45,c(52,42,36),tint)); T=np.broadcast_to(T,P.shape); M.sheet(P,WOOD,T*(1+(R.random((1,9,1))-.5)*.12),flip=sg>0); M.sheet(P-s*sg*.1,WOOD,tint*.8,flip=sg<0)
        for k in(7,8): [M.beam(P[i,k],P[i+1,k],.07 if k==8 else .05,WOOD,tint*.7,5,far=1) for i in range(16)]        # wales
    dy=.12*F_; dk=np.stack([at+(t*L/2)[:,None]*d+(sg*w*B/2*.93)[:,None]*s+(sh*.55+dy-.1)[:,None]*Y for sg in(-1,1)],1); M.sheet(dk[1:-1],WOOD,c(158,128,92),flip=False) ; M.sheet(dk[1:-1],WOOD,c(158,128,92),flip=True)
    yd=float(sh[8]*.55+dy-.1); bow,st=at+d*L/2+Y*sh[-1],at-d*L/2+Y*sh[0]; M.beam(bow-Y*.4,bow+d*.7+Y*1.0,.13,WOOD,tint*.8,7,.6,far=1); q_=[st-Y*.3,st-d*.8+Y*1.2,st-d*.55+Y*2.2,st+d*.15+Y*2.5,st+d*.5+Y*2.2]
    [M.beam(q_[i],q_[i+1],.14-.02*i,WOOD,WHITE*.95,7,.85,far=1) for i in range(4 if kind=='m' else 1)]
    hm=L*(.78 if kind=='m' else .6); m0=at+d*L*.04+Y*(yd-.3); mt=m0+Y*hm; M.beam(m0,mt,.17 if kind=='m' else .08,WOOD,c(140,108,74),8,.55,far=1); yl=L*.36 if kind=='m' else L*.3; yh=m0+Y*hm*.86; yv=norm((s*.92+d*.38)[None])[0]
    M.beam(yh-yv*yl,yh+yv*yl,.09 if kind=='m' else .05,WOOD,c(130,100,70),7,far=1); a=np.linspace(0,2*np.pi,9); v=np.linspace(-1,1,15); rr=(.26+.05*np.cos(v*19))*(1-.5*np.abs(v)**3)*(1 if kind=='m' else .55); G=yh+(v*yl*.95)[:,None,None]*yv+rr[:,None,None]*(np.cos(a)[None,:,None]*d+np.sin(a)[None,:,None]*Y)-Y*.3; M.sheet(G,CLOTH,c(222,208,178)); M.sheet(G,CLOTH,c(222,208,178),flip=True)   # furled sail
    for p in((bow,0),(st+Y*.3,0)): M.beam(mt-Y*.4,p[0],.018,CLOTH,c(150,128,92),4,far=1)
    for sg in(-1,1): [M.beam(mt-Y*.8,at+d*L*x+s*sg*B*.47+Y*(F_+.05),.016,CLOTH,c(150,128,92),4,far=1) for x in(-.06,.04,.13)]; p=at-d*L*.42+s*sg*B*.3+Y*(F_+.6); M.beam(p,p-Y*(F_+1.9)-d*.9,.06,WOOD,tint,6,far=1); z=p-Y*(F_+1.)-d*.5; M.box(z,-d*.55-Y*.2,-Y*1.2-d*.4,s*.06,WOOD,tint*.9)
    if kind=='m': g=Fr(*( (at-d*L*.3)[[0,2]]*[1,-1]),np.degrees(yaw)); solid(g,-B*.27,-2,B*.27,1.4,yd,yd+1.7,WHITE*.92,layer=WOOD,far=1); solid(g,-B*.3,-2.2,B*.3,1.6,yd+1.7,yd+1.8,RED,layer=WOOD); hg=Fr(*((at+d*L*.17)[[0,2]]*[1,-1]),np.degrees(yaw)); solid(hg,-1.3,-1.6,1.3,1.6,yd,yd+.35,tint,layer=WOOD); [amphora(hg.P(r(-1,1),r(-3.4,-1.9),yd),r(-.1,.1),r(0,6)) for _ in range(9)]
    return yd

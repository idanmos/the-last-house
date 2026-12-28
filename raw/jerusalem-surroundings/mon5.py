# What stands round the walls of Jerusalem in 66: the city wall with its towers and a gate, tombs cut in the rock, the tombs of the Kidron, the cliff of Siloam, garden walls and a watchman's tower.
# x = 0 is the front, a part goes back to +x; someone who looks at the front has +s on the left. Every foot goes deep, because these parts stand on slopes.
from mon3 import *
from mon import slits, column, ring, band, four
RK=c(196,183,156); PALE=c(214,202,176); DIM=c(150,138,114); BLACK=c(30,26,21)
def turn(G,n): return np.dot(np.cross(G[0,-1]-G[0,0],G[-1,0]-G[0,0]),n)<0
def Q(o,u,v,n,layer,tint,nu=1,nv=1,noise=0,far=1): M().quad(o,u,v,layer,tint,nu,nv,flip=np.dot(np.cross(u,v),n)<0,noise=noise,far=far)
def bx(x0,x1,s0,s1,y0,y1,layer=ASHLAR,t=None,bev=.02,far=1): M().box(V(x0,s0,y0),X*(x1-x0),NO*(s1-s0),Y*(y1-y0),layer,g.lime(1) if t is None else t,bev,far)

# ---- the city wall. Josephus, War 5.4: ten cubits thick, twenty high and five of battlements; the towers twenty cubits square and twice as high as the wall
WL,WD,WH=7.,4.2,9.8
def merlons(x,s0,s1,y,n,d=.6,flat=True):
    L=(s1-s0)/n; bx(x,x+d,s0,s1,y,y+.5)
    for i in range(n): a=s0+L*(i+.2); bx(x,x+d,a,a+L*.6,y+.5,y+1.35); bx(x-.05,x+d+.05,a-.05,a+L*.6+.05,y+1.35,y+1.47,t=g.lime(1)*1.05)
def bay(slit):
    m=M(); a=-WL/2; T.META.update(deep=WD,h=WH+1.4); R=g.R
    course(V(0,a,-6),NO,WL,0,9.3,-X); g.wall(V(.05,a,3.3),NO,WL,WH-3.3,'fine',n=-X); g.backing(V(.05,a,3.3),NO,WL,WH-3.3,[],-X)
    face(V(WD,a,-4),NO,WL,WH+4,'side',X); floor(0,WD,a,-a,WH)
    for i in range(5): bx(-.14,.4,a+WL*i/5+.003,a+WL*(i+1)/5-.003,WH-.12,WH+.12)
    merlons(.02,a,-a,WH+.05,4); bx(WD-.4,WD,a,-a,WH,WH+.55)
    [Q(V(0,q*WL/2,-3),X*WD,Y*(WH+3),NO*q,ASHLAR,PALE*.8,2,4) for q in(-1,1)]
    if slit: slits(V(.05,0,0),NO,-X,(6.6,))
    [g.leafy(V(-.03,a+R.random()*WL,.6+R.random()**2*6),-X+Y*.3,.2+R.random()*.25,90,g.CAPER,.036) for _ in range(3)]; [g.leafy(V(-.08,a+R.random()*WL,.02),-X+Y,.16,24,g.WEED,.03) for _ in range(6)]
def wtower():
    W=4.5; h=16.4; T.META.update(deep=9,h=h+1.5)
    for o,u,n in((V(0,-W,0),NO,-X),(V(9,-W,0),NO,X),(V(0,-W,0),X,-NO),(V(0,W,0),X,NO)):
        course(o-Y*7,u,9,0,7+WH,n); p=o+Y*WH-n*.08+u*.08; g.wall(p,u,8.84,h-WH,'fine',[(4.0,4.84,2.2,4.0)],n=n); g.backing(p,u,8.84,h-WH,[(4.0,4.84,2.2,4.0)],n)
        Q(p+u*3.9+Y*2.1-n*.5,u*1.04,Y*2,n,EARTH,BLACK); [Q(p+u*q+Y*2.2-n*.5,n*.5,Y*1.8,u*k,ASHLAR,PALE*.8) for q,k in((4.0,1),(4.84,-1))]; Q(p+u*4+Y*2.2-n*.5,u*.84,n*.5,Y,ASHLAR,PALE); Q(p+u*4+Y*4-n*.5,u*.84,n*.5,-Y,ASHLAR,PALE*.7)
        slits(o+u*2,u,n,(5.,)); slits(o+u*7,u,n,(5.,))
    band(0,9,-W,W,WH-.1,.24,.1,g.lime(1)); band(0,9,-W,W,h-.2,.3,.16,g.lime(1)*1.03); floor(.2,8.8,-W+.2,W-.2,h+.05)
    merlons(0,-W,W,h+.1,5); merlons(8.4,-W,W,h+.1,5)
    for s in(-W,W-.6):
        bx(.6,8.4,s,s+.6,h+.1,h+.6)
        for i in range(4): a=.95+i*1.95; bx(a,a+1.15,s,s+.6,h+.6,h+1.45); bx(a-.05,a+1.2,s-.05,s+.65,h+1.45,h+1.57,t=g.lime(1)*1.05)
def gate():        # closes the 7.5 m between two towers; an opening 4.4 m wide
    m=M(); w,W,D=2.2,3.75,5.; oh=5.2; top_=WH+1.8; T.META.update(deep=D,h=top_+1.4)
    for x,n in((0,-X),(D,X)):
        for a,b in((-W,-w),(w,W)): course(V(x,a,-5),NO,b-a,0,5+oh,n)
        n_=11
        for i in range(n_):      # a flat round arch of wedge stones
            t0,t1=np.pi*i/n_,np.pi*(i+1)/n_; r0,r1=w,w+1.; p=lambda t,r:V(x,-r*np.cos(t),oh+r*.55*np.sin(t)); A,B_,C_,D_=p(t0,r0),p(t1,r0),p(t1,r1),p(t0,r1); G=np.stack([np.stack([A,B_]),np.stack([D_,C_])])+n*.06; m.sheet(G,ASHLAR,g.lime(1)*1.03,flip=turn(G,n))
            G=np.stack([np.stack([V(0,-w*np.cos(t),oh+w*.55*np.sin(t)) for t in(t0,t1)]),np.stack([V(D,-w*np.cos(t),oh+w*.55*np.sin(t)) for t in(t0,t1)])]); m.sheet(G,ASHLAR,g.lime(1)*.9,flip=turn(G,V(0,np.cos((t0+t1)/2),-np.sin((t0+t1)/2)))) if x==0 else 0
        skip=lambda u,v,x=x:((u-W)/(w+.7))**2+(v/((w+.7)*.55+.1))**2<1
        g.wall(V(x,-W,oh),NO,2*W,top_-oh,'fine',n=n,skip=skip)
        q=np.linspace(-W,W,31); lo=np.where(np.abs(q)<w,.55*np.sqrt(np.maximum(w*w-q*q,0)),0); G=np.stack([np.stack([V(x,s,oh+l) for s,l in zip(q,lo)]),np.stack([V(x,s,top_) for s in q])])-n*.04; m.sheet(G,EARTH,c(178,158,128),flip=turn(G,n))
    for q in(-1,1): face(V(0,q*w,-1),X,D,oh+1,'fine',-NO*q); bx(1.6,2.1,*((-w-.02,-w+.22) if q<0 else (w-.22,w+.02)),-.5,oh)
    from mon import leaf      # both leaves stand open against the sides
    for q in(-1,1): leaf(V(2.1,q*(w-.03),.05),X,2.1,oh-.3,-NO*q,c(112,84,56),6)
    bx(-.12,.5,-W,W,oh+2.2,oh+2.45); bx(-.12,.5,-W,W,top_-.1,top_+.15); floor(0,D,-W,W,top_); merlons(0,-W,W,top_+.05,4); bx(D-.4,D,-W,W,top_,top_+.6)
    floor(-1,D+1,-w-.2,w+.2,.04)

def afar(o,u,w,h,n,bw=3.5,bh=1.35):      # what is drawn of a wall from far away: a few blocks of its colour, in place of every stone
    k,j=max(1,round(w/bw)),max(1,round(h/bh))
    for i in range(k):
        for q in range(j): Q(o+u*(w*i/k)+Y*(h*q/j)+n*.17,u*(w/k),Y*(h/j),n,ASHLAR,PALE*(.9+.16*g.R.random()),far=4)
def teeth(x0,x1,s0,s1,y,h=.95):      # plain blocks: five faces each, there are thousands of them
    a,b,d=X*(x1-x0),NO*(s1-s0),Y*h; o=V(x0,s0,y); [Q(p,u,v,n,ASHLAR,PALE*q,far=4) for p,u,v,n,q in((o,b,d,-X,1),(o+a,b,d,X,1),(o,a,d,-NO,.9),(o+b,a,d,NO,.9),(o+d,a,b,Y,1.02))]
def near_only():      # the stones laid so far are for near and middle distance
    m=M(); m.flush(); m.b=[b[:6]+(3 if b[6]==1 else b[6],) for b in m.b]
_bay,_tower,_gate=bay,wtower,gate
def bay(slit):
    _bay(slit); near_only(); a=-WL/2; afar(V(0,a,-6),NO,WL,WH+6.5,-X); afar(V(WD,a,-4),NO,WL,WH+4.5,X); Q(V(.6,a,WH),X*(WD-1),NO*WL,Y,PAVE,PALE*.95,far=4); Q(V(.6,a,WH),NO*WL,Y*.5,X,ASHLAR,PALE,far=4); Q(V(WD-.4,a,WH),NO*WL,Y*.5,-X,ASHLAR,PALE,far=4)
    for q in(-1,1): Q(V(0,q*WL/2,-3),X*WD,Y*(WH+3),NO*q,ASHLAR,PALE*.8,far=4)
    for i in range(4): t=a+WL/4*(i+.2); teeth(.02,.62,t,t+WL/4*.6,WH+.5)
    M().flush()
def wtower():
    _tower(); near_only(); W=4.5; h=16.4
    for o,u,n in((V(0,-W,0),NO,-X),(V(9,-W,0),NO,X),(V(0,-W,0),X,-NO),(V(0,W,0),X,NO)): afar(o-Y*7,u,9,h+7.5,n,3); Q(o+u*4.05+Y*(WH+2.2)+n*.2,u*.9,Y*1.8,n,EARTH,BLACK,far=4)
    Q(V(0,-W,h+.1),X*9,NO*9,Y,PAVE,PALE*.95,far=4)
    for i in range(4):
        t=-W+9/4*(i+.2); [teeth(x,x+.6,t,t+1.3,h+.5) for x in(0,8.4)]; [teeth(t+W,t+W+1.3,q,q+.6,h+.5) for q in(-W,W-.6)]
    M().flush()
def gate():
    _gate(); near_only(); w,W,D,oh=2.2,3.75,5.,5.2; top_=WH+1.8
    for x,n in((0,-X),(D,X)):
        for a,b in((-W,-w),(w,W)): afar(V(x,a,-5),NO,b-a,5+oh,n)
        q=np.linspace(-W,W,13); lo=np.where(np.abs(q)<w,.55*np.sqrt(np.maximum(w*w-q*q,0)),0); G=np.stack([np.stack([V(x,s_,oh+l) for s_,l in zip(q,lo)]),np.stack([V(x,s_,top_+.4) for s_ in q])])+n*.02; M().sheet(G,ASHLAR,PALE,flip=turn(G,n),far=4)
    for q in(-1,1): Q(V(0,q*w,-1),X*D,Y*(oh+1),-NO*q,ASHLAR,PALE*.85,far=4)
    Q(V(0,-w,oh+.9),X*D,NO*2*w,-Y,ASHLAR,PALE*.7,far=4); Q(V(0,-W,top_),X*D,NO*2*W,Y,PAVE,PALE*.95,far=4); Q(V(-1,-w,.05),X*(D+2),NO*2*w,Y,PAVE,PALE*.9,far=4)
    for i in range(4): t=-W+2*W/4*(i+.2); teeth(0,.6,t,t+1.1,top_+.5)
    M().flush()

# ---- rock. A face of beds one over the other, each worn back by its own amount; holes stay flat round their edge, so that a tomb is cut in dressed rock
def cliff(w,h,holes=(),off=None,seed=1,back=9.,foot=5.,step=.27,rough=1.,prof=None,tint=RK,calm=None):
    R=np.random.default_rng(seed); off=off or (lambda s:0*s); ph=R.random(12)*6.3; E=max([max(abs(H[0]),abs(H[1])) for H in holes]+[0])+.7; top_=max([H[3] for H in holes]+[0])+.7
    def brow(s): p=h*(prof(s) if prof else 1-.8*np.clip((np.abs(s)/(w/2)-.45)/.55,0,1)**1.7+.05*np.sin(s*.9+ph[0])+.04*np.sin(s*2.3+ph[1])); return np.where(np.abs(s)<E,np.maximum(p,top_),p)
    keep=[q for H in holes for q in H[:2]]; S=np.sort(np.concatenate([np.linspace(-w/2,w/2,int(w/step)+1),keep])); kp=set(np.round(keep+[w/2],5)); L=[S[0]]; [L.append(q) if q-L[-1]>.07 or round(q,5) in kp else 0 for q in S[1:]]; S=np.array(L); up=brow(S)
    beds=[-foot,-foot/2,-.25]
    while beds[-1]<up.max(): beds.append(beds[-1]+.38+R.random()*1.0)
    cuts=sorted({q for H in holes for q in H[2:4]}); cs=(S[1:]+S[:-1])/2; last=None; X_=[]
    for i,(p,q) in enumerate(zip(beds[:-1],beds[1:])):       # every bed is its own sheet, so that its edges stay sharp
        n=max(2,int((q-p)/step)+1) if p>-1 else 2; v=np.unique(np.concatenate([np.linspace(p,q,n+1),[c_ for c_ in cuts if p<c_<q]])); A,B=np.meshgrid(S,v); f=(B-p)/(q-p); o_=(R.random()-.45)*.62
        br=np.sort((R.random(int(w/2.2)+2)-.5)*w); j=np.searchsorted(br,S+.12*np.sin(p)); blk=((R.random(len(br)+1)-.4)*.42)[j][None]; tb=(.9+.18*R.random(len(br)+1))[j][None]; g_=np.minimum.reduce([np.abs(S-z) for z in br])[None]
        d=o_+blk+.1*np.sin(A*1.1+ph[i%12])+.05*np.sin(A*5.3+i)+.12*np.clip((f-.8)/.2,0,1)**2+.1*np.clip((.2-f)/.2,0,1)+.16*np.exp(-(g_/.13)**2)+R.normal(size=A.shape)*.035; d=d*rough
        k=np.ones_like(A)
        for a,b,y0,y1 in holes: e=np.maximum(np.maximum(np.maximum(a-A,A-b),np.maximum(y0-B,B-y1)),0); k=np.minimum(k,np.clip((e-.28)/.5,0,1))
        if calm is not None: k=np.minimum(k,calm(A,B))
        x=off(A)+(d+.13*np.maximum(B,0))*np.where(B<-.6,1,k); y=np.minimum(B+.09*np.sin(A*.6+ph[2])*k*np.clip(B,0,1),up[None]); G=np.stack([x,y,-A],-1); cv=(v[1:]+v[:-1])/2; mask=np.ptp(np.stack([y[:-1,:-1],y[1:,1:],y[1:,:-1],y[:-1,1:]]),0)>1e-6
        for a,b,y0,y1 in holes: mask&=~((cs[None]>a)&(cs[None]<b)&(cv[:,None]>y0)&(cv[:,None]<y1))
        t=np.asarray(tint)*((.93+.12*R.random())*tb*(.84+.16*np.clip(B/1.2,0,1))*(1-.25*np.clip(d,-.2,.6))*k+(1-k)*1.04)[...,None]; uv=np.stack([A,y],-1)
        if last is not None:
            m2=y[0,:-1]>=v[0]-.3; inh=np.zeros(len(cs),bool)
            for a,b,y0,y1 in holes: inh|=(cs>a)&(cs<b)&(v[0]>y0)&(v[0]<y1)
            g2=np.stack([last[0],G[0]+Y*.004]); skin(g2,-X,ROCK,np.stack([last[1],t[0]])*.93,np.stack([np.stack([S,g2[z,:,0]],-1) for z in(0,1)]),(m2&~inh)[None])
        if mask.any(): skin(G,-X,ROCK,t,uv,mask)
        last=(G[-1],t[-1]); X_.append((x,y))
    x=np.concatenate([q[0] for q in X_]); y=np.concatenate([q[1] for q in X_]); hit=np.argmax(y>=up[None]-1e-6,0); hit=np.where((y>=up[None]-1e-6).any(0),hit,len(y)-1); xb=x[hit,np.arange(len(S))]
    q=np.linspace(0,1,14)[:,None]; xe=max(np.max(off(S)),0)+back; Xd=xb[None]+(np.maximum(xe,xb[None]+2)-xb[None])*q; w2=np.sin(q*np.pi); n2=(.2*np.sin(S[None]*1.3+q*7+ph[4])+.1*np.sin(S[None]*3.1-q*11+ph[5])+R.normal(size=Xd.shape)*.06)*w2      # the top, from the brow back into the hill
    D=np.stack([Xd,up[None]+n2-1.6*np.clip(q-.8,0,1)*5*.4,np.repeat(-S[None],14,0)],-1); skin(D,Y,ROCK,np.asarray(tint)*.8*np.ones(D.shape),np.stack([np.repeat(S[None],14,0),Xd],-1))
    for sg in(-1,1):      # stops the light behind the seams of the falling brow
        i=np.where((S*sg>E-.3))[0]
        if len(i)>1: z=np.linspace(0,1,5)[:,None]; xx=np.max(x[:,i],0)[None]*0+(x[:,i].max(0)[None]+.05); skin(np.stack([np.repeat(xx,5,0),-.5+(up[i][None]-.02+.5)*z,np.repeat(-S[i][None],5,0)],-1),-X,ROCK,np.asarray(tint)*.6,np.zeros((5,len(i),2)))
    for e in(0,-1):      # the two ends
        z=np.linspace(0,1,8)[:,None]; xs=x[:,e][None]; G2=np.stack([xs+(xe-xs)*z,np.repeat(y[:,e][None],8,0),np.full((8,len(x)),-S[e])],-1); skin(G2,NO*(1 if e else -1),ROCK,np.asarray(tint)*.75*np.ones(G2.shape),G2[...,:2])
def skin(G,n,layer,t,uv,mask=None):
    a,b=G.shape[:2]; N=norm(np.cross(np.gradient(G,axis=1),np.gradient(G,axis=0))); fl=(N*n).sum()<0; N=-N if fl else N; i=np.arange(a*b).reshape(a,b); p,q,r,s=i[:-1,:-1],i[:-1,1:],i[1:,:-1],i[1:,1:]; mk=np.ones(p.shape,bool) if mask is None else mask; p,q,r,s=(z[mk] for z in(p,q,r,s)); F=np.concatenate([np.stack([p,q,s],1),np.stack([p,s,r],1)]); F=F[:,::-1] if fl else F
    M().add(G.reshape(-1,3),N.reshape(-1,3),(uv/4.5+.3).reshape(-1,2),layer,np.broadcast_to(t,G.shape).reshape(-1,3),F,1)
def room(s0,s1,y0,y1,d,x=0.,t=PALE,back=True,hole=None):   # a chamber cut behind a hole
    a,b=s0,s1; Q(V(x,a,y0),X*d,Y*(y1-y0),NO,ROCK,t*.92,3,3,.02); Q(V(x,b,y0),X*d,Y*(y1-y0),-NO,ROCK,t*.92,3,3,.02); Q(V(x,a,y0),X*d,NO*(b-a),Y,ROCK,t*.9,3,3,.015); Q(V(x,a,y1),X*d,NO*(b-a),-Y,ROCK,t*.85,3,3,.015)
    if hole:
        p,q,u,v=hole
        for A,B,C,D in((a,p,y0,y1),(q,b,y0,y1),(p,q,y0,u),(p,q,v,y1)):
            if B-A>.01 and D-C>.01: Q(V(x+d,A,C),NO*(B-A),Y*(D-C),-X,ROCK,t*.9,3,3)
    elif back: Q(V(x+d,a,y0),NO*(b-a),Y*(y1-y0),-X,EARTH,BLACK)
def frame(a,b,p,q,x=0.,k=.14,n=2):         # flat bands round an opening, one inside the other
    for i in range(n):
        e=k*(n-i); d=.05*(i+1); t=PALE*(1.02-.03*i); bx(x-d,x+.05,a-e,a-e+k,p,q+e,ROCK,t,.012); bx(x-d,x+.05,b+e-k,b+e,p,q+e,ROCK,t,.012); bx(x-d,x+.05,a-e+k,b+e-k,q+e-k,q+e,ROCK,t,.012)
def door(s,y,x=0.,w=.58,h=.68,shut=True):  # the low mouth of a burial cave, with its square stone in place or beside it
    a,b=s-w/2,s+w/2; room(a,b,y,y+h,.9,x)
    if shut: bx(x-.1,x+.35,a+.02,b-.02,y+.01,y+h-.03,ROCK,PALE*1.02,.04)
    else: bx(x-.75,x-.33,a-.75,a-.1,y-.12,y+.5,ROCK,PALE*1.0,.05)
def scrub(w,n,h,holes=()):
    R=g.R
    for _ in range(n):
        s_,y=(R.random()-.5)*w*.85,.4+R.random()*(h-.6)*.9
        if any(q[0]-.5<s_<q[1]+.5 and q[2]-.4<y<q[3]+.6 for q in holes): continue
        g.leafy(V(.12+.13*y,s_,y),-X+Y*.4,.25+R.random()*.35,110,g.CAPER if R.random()<.6 else g.WEED,.045)
def court_(x0,x1,s0,s1):      # the levelled floor, with its edge going down into the slope
    Q(V(x0,s0,.03),X*(x1-x0),NO*(s1-s0),Y,ROCK,RK*.98,20,24,.05); Q(V(x0,s0,-4),NO*(s1-s0),Y*4.03,-X,ROCK,RK*.9,20,5,.12)
def tomb0():
    H=(-.29,.29,.25,.93); T.META.update(deep=9,h=3.6); cliff(11,3.6,[H],seed=21); door(0,.25); frame(*H,k=.1,n=1); scrub(11,8,3,[H])
def tomb1():       # an open porch with the low door in its back wall
    H=(-1.5,1.5,0,2.15); T.META.update(deep=10,h=4.2); cliff(12,4.2,[H],seed=33,back=10); frame(*H,k=.16,n=2); d=(-.32,.32,.12,.86); room(*H,2.2,hole=d); room(*d,.8,2.2); bx(1.95,2.32,.55,1.3,0,.72,ROCK,PALE,.05); scrub(12,8,3.6,[H]); [g.jar(V(1.5+.3*i,-1.1+.2*i,0)) for i in range(2)]
def frieze(o,u,n,L,h,k):      # Doric: k grooved blocks and round shields between
    m=M(); w=L/(k-.35)*.35; P=(L-w)/(k-1); f=1 if np.dot(np.cross(u,Y),n)>0 else -1
    def b(s,l,y,q,d): m.box(o+u*(s if f>0 else s+l)+Y*y-n*.03,u*l*f,Y*q,n*(d+.03),ROCK,PALE*1.03,.01,1)
    for i in range(k):
        for j in range(3): b(P*i+w*(j*.36+.02),w*.26,0,h,.09)
        b(P*i-.02,w+.04,h*.88,h*.12,.12)
        if i<k-1: m.lathe(o+u*(P*i+w+(P-w)/2)+Y*h*.45,[(h*.34,0),(h*.33,.05),(h*.24,.03),(h*.1,.07),(0,.08)],ROCK,PALE,16,tilt=np.stack([u,n,np.cross(u,n)],1),far=1)
def mitre(x0,x1,s0,s1,P,t=PALE,layer=ROCK,sub=8):   # a moulding all round a block, P = [(out, y)...]
    for A,B,n in(((x0,s0,-1,-1),(x0,s1,-1,1),-X),((x1,s0,1,-1),(x1,s1,1,1),X),((x0,s0,-1,-1),(x1,s0,1,-1),-NO),((x0,s1,-1,1),(x1,s1,1,1),NO)):
        z=np.linspace(0,1,sub+1); G=np.array([[V(*( (1-q)*np.array([A[0]+A[2]*o,A[1]+A[3]*o])+q*np.array([B[0]+B[2]*o,B[1]+B[3]*o]) ),y) for q in z] for o,y in P]); gu=np.repeat(z[None]*np.linalg.norm(G[0,-1]-G[0,0]),len(P),0); gv=np.repeat(np.array([p[1]+p[0] for p in P])[:,None],sub+1,1); skin(G,n+Y*.01,layer,t,np.stack([gu,gv],-1))
def cavetto(x0,x1,s0,s1,y,h,out,t=PALE):      # the Egyptian cornice: a round rod, a hollow that swings out, a flat band
    r=h*.12; a=np.linspace(-1.4,1.57,6); mitre(x0,x1,s0,s1,[(.02+r*np.cos(b),y+r+r*np.sin(b)) for b in a],t); q=np.linspace(0,1,8); mitre(x0,x1,s0,s1,[(out*(1-np.cos(z*1.57)),y+2*r+(h*.72-2*r)*z) for z in q],t*.97); mitre(x0,x1,s0,s1,[(out,y+h*.72),(out,y+h)],t*1.03); mitre(x0,x1,s0,s1,[(out,y+h),(-.6,y+h)],t); mitre(x0,x1,s0,s1,[(out-.01,y+h*.72),(out,y+h*.72)],t)
def ionic(x,s,y,h,r,n,far=1):     # a column, whole or half in the wall; n = where its front looks
    at=V(x,s,y); t=PALE*1.02; tor=lambda y0,q,rr:[(rr+q*np.cos(b),y0+q+q*np.sin(b)) for b in np.linspace(-1.57,1.57,6)]; u=np.cross(Y,n); m=M()
    ring(at,tor(0,r*.16,r*1.14)+[(r*1.05,r*.42)]+tor(r*.42,r*.1,r*1.04)+[(r,r*.72)]+[(r*(1-.13*q**1.5),r*.72+(h-r*1.5)*q) for q in np.linspace(0,1,6)]+[(r*1.1,h-r*.7),(r*1.12,h-r*.45),(0,h-r*.45)],ROCK,t,22,far=far)
    B=lambda a,l,y0,q,d0,d1:m.box(at+u*a+Y*y0+n*d0,u*l,Y*q,n*(d1-d0),ROCK,t,.012,far) if np.dot(np.cross(u,Y),n)>0 else m.box(at+u*(a+l)+Y*y0+n*d0,-u*l,Y*q,n*(d1-d0),ROCK,t,.012,far)
    B(-r*1.35,r*2.7,h-r*.62,r*.34,-r*.9,r*1.08); B(-r*1.25,r*2.5,h-r*.28,r*.28,-r*1.1,r*1.2)
    for q in(-1,1): m.lathe(at+u*q*r*1.22+Y*(h-r*.78)+n*r*1.02,[(r*.46,-r*1.9),(r*.46,0),(r*.42,r*.1),(r*.32,r*.03),(r*.22,r*.09),(0,r*.12)],ROCK,t,16,tilt=np.stack([u,n,np.cross(u,n)],1),far=far)
def block(x0,x1,s0,s1,y0,y1,t=PALE,noise=.012):
    for o,u,n in((V(x0,s0,y0),NO*(s1-s0),-X),(V(x1,s0,y0),NO*(s1-s0),X),(V(x0,s0,y0),X*(x1-x0),-NO),(V(x0,s1,y0),X*(x1-x0),NO)): Q(o,u,Y*(y1-y0),n,ROCK,t,10,10,noise)
def tomb2():       # two columns between pilasters under a Doric frieze
    H=(-2.6,2.6,.35,3.05); T.META.update(deep=11,h=5.6); calm=lambda A,B:np.clip((np.maximum(np.abs(A)-3.3,B-4.7)-.05)/.5,0,1); cliff(14,5.6,[H],seed=45,back=11,calm=calm); d=(-.35,.35,.5,1.3); room(*H,2.8,hole=d); room(*d,.8,2.8)
    [ionic(.45,s,.35,2.7,.27,-X) for s in(-.85,.85)]; [bx(-.06,.5,s-.22,s+.22,.35,3.05,ROCK,PALE) for s in(-2.62,2.62)]; bx(-.08,.3,-3,3,3.02,3.3,ROCK,PALE); frieze(V(-.02,-2.95,3.34),NO,-X,5.9,.6,8); bx(-.3,.3,-3.15,3.15,3.98,4.16,ROCK,PALE); bx(-.2,.3,-3.05,3.05,4.16,4.3,ROCK,PALE)
    for i in range(2): bx(-.7+.35*i,.02,-2.4,2.4,-.6,.17*(i+1),ROCK,PALE,.03)
    scrub(14,9,4,[(-3.3,3.3,0,4.6)])

# ---- the tombs of the Kidron. Absalom's: about 20 m, a cube cut free of the rock, on it a built square, a drum with a rope round it, a hollow cone and a flower. Behind it the door called Jehoshaphat's
def absalom():
    S=3.3; T.META.update(deep=22,h=20.2); m=M(); e=.32; court=lambda s:10.2-7.2*np.clip((np.abs(s+.6)-6.2)/1.6,0,1)**1.5
    H=(3.0,5.4,0,2.5); cliff(25,9.6,[H],off=court,seed=57,back=11,foot=5,step=.36); o=10.2; frame(*H,x=o,k=.2,n=2); room(*H,2.4,x=o)      # H is on the left, to the north-east of the cube
    G=np.array([[V(o-.12,2.5,2.95),V(o-.12,5.9,2.95)],[V(o-.12,4.2,4.0),V(o-.12,4.2,4.0)]]); m.sheet(G,ROCK,PALE*1.02,flip=turn(np.array([[V(0,0,0),V(0,1,0)],[V(0,0,1),V(0,1,1)]]),-X)); n_=norm(V(0,-1.05,1.7)); [m.beam(V(o-.12,4.2+q*1.8,2.95),V(o-.12,4.2,4.08),.12,ROCK,PALE,6,far=1) for q in(-1,1)]; m.beam(V(o-.12,2.4,2.93),V(o-.12,6,2.93),.12,ROCK,PALE,6,far=1); m.lathe(V(o-.14,4.2,3.4),[(.34,0),(.3,.08),(.2,.03),(.1,.1),(0,.12)],ROCK,PALE,14,tilt=np.stack([NO,-X,np.cross(NO,-X)],1),far=1)
    court_(-2,11,-9,9)
    x0,x1=0,2*S
    block(x0,x1,-S,S,-4,5.0)
    for ox,us,n in((V(x0,-S,0),NO,-X),(V(x1,-S,0),NO,X),(V(x0,-S,0),X,-NO),(V(x0,S,0),X,NO)):
        for q in(1.95,4.65): p=ox+us*q; ionic(p[0]-n[0]*.04,-p[2]-(-n[2])*.04,.3,4.5,.33,n)
        for q in(.28,2*S-.28): p=ox+us*q; M().box(p-us*.28-Y*.5-n*.2,us*.56,Y*5.3,n*.3,ROCK,PALE*1.02,.02,1) if np.dot(np.cross(us,Y),n)>0 else M().box(p+us*.28-Y*.5-n*.2,-us*.56,Y*5.3,n*.3,ROCK,PALE*1.02,.02,1)
        frieze(ox+Y*5.2-us*.0+n*.1,us,n,2*S,.62,9)
    block(x0-.1,x1+.1,-S-.1,S+.1,4.78,5.95); cavetto(x0-.1,x1+.1,-S-.1,S+.1,5.88,.95,.42)
    a0,a1=x0+.25,x1-.25; b=S-.25; four(a0,a1,-b,b,6.8,2.6,'fine'); band(a0,a1,-b,b,9.4,.28,.16,g.lime(1)*1.03); Q(V(a0,-b,9.6),X*(a1-a0),NO*2*b,Y,ASHLAR,PALE,4,4)
    at=V(S,0,9.6); r=2.72; tor=lambda y0,q,rr:[(rr+q*np.cos(z),y0+q+q*np.sin(z)) for z in np.linspace(-1.57,1.57,7)]
    ring(at,[(r,0)]+[q for i in range(3) for q in((r,.6+i*.45),(r-.03,.62+i*.45),(r,.64+i*.45))]+[(r,2.05)],ASHLAR,PALE*1.02,44); ring(at,[(r+.12,0),(r+.12,.3),(r,.34)],ASHLAR,PALE,44)
    th=np.linspace(0,2*np.pi,241)[:-1]; k=np.linspace(0,2*np.pi,7); q=.17*(1+.16*np.cos(6*(k[None]*1)+th[:,None]*30)); G=np.stack([(r+.1+q*np.cos(k))*np.cos(th)[:,None],2.12+q*np.sin(k),(r+.1+q*np.cos(k))*np.sin(th)[:,None]],-1); G=np.concatenate([G,G[:1]])+at; N=G-np.stack([(r+.1)*np.cos(np.r_[th,0]),0*np.r_[th,0]+2.12,(r+.1)*np.sin(np.r_[th,0])],-1)[:,None]-at
    fl=(np.cross(G[1,0]-G[0,0],G[0,1]-G[0,0])*N[0,0]).sum()>0; m.sheet(G,ASHLAR,PALE*1.02,flip=fl)      # the rope
    z=np.linspace(0,1,14); ring(at,[(r+.08-(r-.42)*(1-(1-q_)**2.1)-.05*q_,2.3+6.2*q_) for q_ in z],ASHLAR,PALE*1.03,44); ring(at,tor(8.5,.14,.36)+[(.3,8.85),(.42,9.1),(.72,9.6),(.78,9.72),(.55,9.7),(.2,9.9),(0,10.15)],ASHLAR,PALE*1.03,28)
def hezir():       # the sons of Hezir's porch high in the cliff, and south of it the block with the pyramid called Zechariah's
    T.META.update(deep=24,h=15.5); m=M(); zs=-7.6; o=9.4; f=5.6; c1=3.6; H=(c1-2.6,c1+2.6,f,f+3.0); court=lambda s:o-6.6*np.clip((np.abs(s+1.4)-11.6)/1.8,0,1)**1.5; calm=lambda A,B:np.where(A>-2,np.clip((np.maximum(np.abs(A-c1)-3.2,np.maximum(B-f-4.6,f-.4-B))-.05)/.6,0,1),1)
    cliff(31,13.5,[H],off=court,seed=71,back=12,foot=6,step=.4,calm=calm,prof=lambda s:1-.62*np.clip((np.abs(s)-9)/6.5,0,1)**2+.03*np.sin(s*.9))
    d=(c1-.5,c1+.5,f,f+1.9); room(*H,3.,x=o,hole=d); room(*d,3.5,3.+o); [ionic(o+.5,c1+q*.92,f,3.,.27,-X) for q in(-1,1)]; [bx(o-.05,o+.6,c1+q-.28,c1+q+.28,f,f+3,ROCK,PALE) for q in(-2.4,2.4)]
    bx(o-.07,o+.3,c1-3,c1+3,f+2.98,f+3.3,ROCK,PALE); frieze(V(o-.02,c1-2.95,f+3.33),NO,-X,5.9,.62,9); bx(o-.35,o+.3,c1-3.2,c1+3.2,f+3.98,f+4.18,ROCK,PALE); bx(o-.24,o+.3,c1-3.1,c1+3.1,f+4.18,f+4.34,ROCK,PALE)
    court_(-3,11,-13,11)
    a,b,s0,s1=1.2,6.4,zs-2.6,zs+2.6; [block(a-e,b+e,s0-e,s1+e,-3 if i==0 else .3*i,.3*(i+1)) or mitre(a-e,b+e,s0-e,s1+e,[(0,.3*(i+1)),(-.6,.3*(i+1))]) for i,e in enumerate((.9,.6,.3))]
    y=.9; block(a+.1,b-.1,s0+.1,s1-.1,y,y+6.3); cx,cs=(a+b)/2,zs
    for ox,us,n,full in((V(a,s0,y),NO,-X,1),(V(b,s0,y),NO,X,0),(V(a,s0,y),X,-NO,0),(V(a,s1,y),X,NO,0)):
        for q,r in((.98,.3),(2.02,.36),(3.18,.36),(4.22,.3)): p=ox+us*q; ionic(p[0]-n[0]*.02,-p[2]+n[2]*.02,y,5.9,r,n)
        for q in(.3,4.9): p=ox+us*q; w=us if np.dot(np.cross(us,Y),n)>0 else -us; m.box(p-w*.3-n*.3,w*.6,Y*5.9,n*.36,ROCK,PALE*1.02,.02,1)
    block(a-.05,b+.05,s0-.05,s1+.05,y+5.85,y+6.5); cavetto(a-.05,b+.05,s0-.05,s1+.05,y+6.4,1.1,.5); w=(b-a)/2+.2; mitre(a-.2,b+.2,s0-.2,s1+.2,[(0,y+7.5),(-w*.5,y+7.5+w*.86),(-w,y+7.5+w*1.72)],PALE*1.02)

# ---- the slope of Siloam: old tombs of the kings' time in two rows on the cliff, square mouths in frames, most of them long robbed and open
def siloam(seed,rows,w=17.,h=9.6):
    def go():
        T.META.update(deep=12,h=h); H=[]
        for s,y,a,b,_ in rows: H.append((s-a/2,s+a/2,y,y+b))
        cliff(w,h,H,seed=seed,back=12,foot=6,step=.33)
        for q,(s,y,a,b,k) in zip(H,rows):
            room(*q,2.6)
            if k>0: frame(*q,k=.13,n=k)
            if k<0: bx(.12,.6,s-a/2+.02,s+a/2-.02,y,y+b-.04,ROCK,PALE*.98,.05)
        for a,b,y in((-w*.36,w*.38,3.9),): [bx(-.5+.15*g.R.random(),.35,s,s+.95,y-.3-.1*g.R.random(),y-.02,ROCK,RK*(.95+.1*g.R.random()),.09) for s in np.arange(a,b,.97)]     # a trodden ledge before the upper row
        scrub(w,16,h*.7,H)
    return go
def monolith():       # the block called Pharaoh's daughter's: 5 x 5.8 m and 4 high, an Egyptian cornice, a pyramid on the roof (cut away later for its stone)
    T.META.update(deep=14,h=7.6); m=M(); court=lambda s:6.6-5.4*np.clip((np.abs(s)-4.2)/1.4,0,1)**1.5; cliff(17,6.6,[],off=court,seed=88,back=8,foot=6,step=.36); court_(-1.6,6.8,-6,6)
    a,b,s=0.,5.,2.9; h=3.3; d=(-.5,.5,.25,1.95); block(a+.0,b,-s,s,-4,.25); [Q(V(a,p,u),NO*(q-p),Y*(v-u),-X,ROCK,PALE,6,6,.012) for p,q,u,v in((-s,d[0],.25,h),(d[1],s,.25,h),(d[0],d[1],d[3],h))]; Q(V(b,-s,.25),NO*2*s,Y*(h-.25),X,ROCK,PALE,8,6,.012); [Q(V(a,q*s,.25),X*b,Y*(h-.25),NO*q,ROCK,PALE,8,6,.012) for q in(-1,1)]
    room(*d,2.4); cavetto(a,b,-s,s,h-.05,.95,.45); w=2.3; mitre(a+.1,b-.1,-s+.1,s-.1,[(0,h+.9),(-w*.5,h+.9+w*.6),(-w-.09,h+.9+w*1.22)],PALE*1.02); m.box(V(-.03,-.75,2.1),X*.2,NO*1.5,Y*.42,ROCK,PALE*1.05,.01,1)

# ---- gardens: "many hedges and walls, which the inhabitants had made about their gardens" (War 5.3.2)
def rough(o,u,w,h,n):      # field stones laid dry: every one of its own size, none dressed
    m=M(); R=g.R; y=0.; u,o=(u,o) if np.dot(np.cross(u,Y),n)>0 else (-u,o+u*w)
    while y<h-.04:
        ch=min(.17+R.random()*.2,h-y); ch=h-y if h-y-ch<.1 else ch; a=0.
        while a<w-.02:
            l=min(.2+R.random()**1.6*.6,w-a); l=w-a if w-a-l<.15 else l; hh=ch*(.86+.2*R.random()); q=.72+.3*R.random(); m.stone(o+u*(a+.012)+Y*(y+.01+(R.random()-.5)*.03),u,Y,n,l-.024,hh-.02,(.03+R.random()*.1),RUBBLE,np.array([.97,.94,.87])*g.lime(1)*q,.045,.09,(1,1),1,.07); a+=l
        y+=ch
def fence(w,h,hedge):
    def go():
        m=M(); R=g.R; T.META.update(deep=.7,h=h); a=-w/2; rough(V(0,a,-1.2),NO,w,1.2+h-.12,-X); rough(V(.62,a,-1.2),NO,w,1.2+h-.12,X); [g.backing(V(x,a,-1.2),NO,w,1.2+h-.14,[],n,tint=c(104,90,70)) for x,n in((0,-X),(.62,X))]
        s=a
        while s<-a-.05: l=min(.35+R.random()*.45,-a-s); l=-a-s if -a-s-l<.2 else l; bx(-.03-.05*R.random(),.64+.05*R.random(),s+.01,s+l-.01,h-.16,h-.02+.2*R.random()**2,RUBBLE,g.lime(1)*(.68+.24*R.random()),.07); s+=l
        for q in(-1,1): Q(V(0,q*a*-1,-1.2),X*.62,Y*(1.1+h),NO*q,RUBBLE,c(186,170,140))
        for _ in range(9): g.leafy(V(-.12,a+R.random()*w,.03),-X+Y,.15+R.random()*.12,26,g.WEED,.035)
        if hedge:
            for i in range(16): s=a+w*(i+R.random())/16; g.leafy(V(.3,s,h+.12+R.random()*.18),Y,.38+R.random()*.2,150,c(92,106,64)*(.85+R.random()*.3),.085)
            for _ in range(12): p=V(.3,a+.5+R.random()*(w-1),h-.05); m.beam(p,p+np.array([R.random()-.5,.45+R.random()*.25,R.random()-.5]),.012,WOOD,c(118,98,72),4,.4)
    return go
def shomera():     # the watchman's tower of a vineyard or garden: dry stone, a booth of branches on the roof
    m=M(); R=g.R; r=1.75; h=2.9; T.META.update(deep=0,h=5.); y=-2.; k=0
    while y<h-.05:
        ch=min(.24+R.random()*.14,h-y); rr=r-.06*y; n=18; k+=.37+R.random()*.3
        for i in range(n):
            a0,a1=(i+k)*2*np.pi/n,(i+1+k)*2*np.pi/n; am=(a0+a1)/2%(2*np.pi)
            if abs(am-np.pi)<.3 and 0<=y<1.45: continue
            A,B=np.array([np.cos(a0),0,np.sin(a0)])*rr,np.array([np.cos(a1),0,np.sin(a1)])*rr; u=B-A; l=np.linalg.norm(u); u/=l; nn=norm((A+B)/2)
            if np.dot(np.cross(u,Y),nn)<0: A,u=B,-u
            m.stone(A+u*.008+Y*(y+.006),u,Y,nn,l-.016,ch-.012,(R.random()-.4)*.07,RUBBLE,g.lime(1)*.96,.035,.06,(1,1),0,.05)
        y+=ch
    ring(V(0,0,0),[(r-.02,-2),(r-.27,h)],EARTH,c(112,98,78),36); Q(V(-r+.02,-.52,0),NO*1.04,Y*1.45,-X,EARTH,BLACK); bx(-r-.02,-r+.4,-.75,.75,1.42,1.68,RUBBLE,g.lime(1),.05); Q(V(-r-.05,-.52,.02),X*.3,NO*1.04,Y,EARTH,c(120,104,80))
    ring(V(0,0,0),[(r-.12,h-.12),(r-.1,h+.06),(r-.4,h+.1),(0,h+.08)],EARTH,c(176,152,116),30)
    P=[V(a*.95,b*.95,h) for a in(-1,1) for b in(-1,1)]; [m.beam(p-Y*.2,p+Y*1.75,.045,WOOD,c(122,96,68),6,.85,.05,1) for p in P]; [m.beam(P[a]+Y*1.72,P[b]+Y*1.72,.04,WOOD,c(118,92,64),6,1,.03,1) for a,b in((0,1),(2,3),(0,2),(1,3))]
    A,B=np.meshgrid(np.linspace(-1.2,1.2,9),np.linspace(-1.2,1.2,9)); G=np.stack([A,h+1.85+.1*np.cos(A)+(R.random(A.shape)-.5)*.12,-B],-1); m.sheet(G,THATCH,c(158,146,96),two=True,far=1); [g.leafy(V((R.random()-.5)*2.4,(R.random()-.5)*2.4,h+1.9),Y,.35,60,c(128,122,72),.06) for _ in range(9)]
# ---- Psephinus, the tower on the north-west corner of the third wall: eight sides, seventy cubits high (War 5.4.3). x = s = 0 is its middle
def psephinus():
    m=M(); r=8.4; h=32.4; T.META.update(deep=0,h=h+1.5); w=2*r*np.tan(np.pi/8); hs=20*.462
    for i in range(8):
        a=i*np.pi/4; n=np.array([-np.cos(a),0,np.sin(a)]); u=np.cross(Y,n); u=u if np.dot(np.cross(u,Y),n)>0 else -u; o=n*r-u*w/2
        course(o-Y*6,u,w,0,6+hs,n)
        for y0,y1 in((hs,20.6),(20.6,h)):
            hole=[(w/2-.42,w/2+.42,(y1-y0)*.45,(y1-y0)*.45+1.8)]; p=o+Y*y0-n*.08; g.wall(p,u,w,y1-y0,'fine',hole,n=n); g.backing(p,u,w,y1-y0,hole,n); q=p+u*hole[0][0]+Y*hole[0][2]; Q(q-n*.5-u*.1-Y*.1,u*1.04,Y*2,n,EARTH,BLACK); [Q(q+u*z-n*.5,n*.5,Y*1.8,u*k,ASHLAR,PALE*.8) for z,k in((0,1),(.84,-1))]; Q(q-n*.5,u*.84,n*.5,Y,ASHLAR,PALE)
        B=lambda a0,l,y,q,d0,d1,t=None:m.box(o+u*a0+Y*y+n*d0,u*l,Y*q,n*(d1-d0),ASHLAR,g.lime(1) if t is None else t,.02,1)
        for y,q,d in((hs-.12,.26,.1),(20.5,.26,.08),(h-.2,.34,.18)): B(-.05,w+.1,y,q,-.2,d,g.lime(1)*1.03)
        B(-.02,w+.04,h+.1,.5,-.6,0)
        for j in range(4): a0=w*(j+.2)/4; B(a0,w*.15,h+.6,.85,-.6,0); B(a0-.05,w*.15+.1,h+1.45,.12,-.65,.05)
    ring(V(0,0,0),[(r-.1,h+.06),(0,h+.12)],PAVE,PALE*.95,8)
    near_only()
    for i in range(8):
        a=i*np.pi/4; n=np.array([-np.cos(a),0,np.sin(a)]); u=np.cross(Y,n); u=u if np.dot(np.cross(u,Y),n)>0 else -u; o=n*r-u*w/2; afar(o-Y*6,u,w,h+6.5,n,3.5,3.2)
        for y in(hs+(20.6-hs)*.45,20.6+(h-20.6)*.45): Q(o+u*(w/2-.42)+Y*y+n*.2,u*.84,Y*1.8,n,EARTH,BLACK,far=4)
        for j in range(4): m.box(o+u*w*(j+.2)/4+Y*(h+.5)-n*.6,u*w*.15,Y*.95,n*.6,ASHLAR,PALE,.01,4)
    m.flush()

# ---- the tomb of Helena, queen of Adiabene: a wide stair down into the rock, an arch, a sunken court, a porch with two columns under a frieze, a rolling stone; three pyramids above (Ant. 20.95, War 5.147)
# y = 0 is the floor of the court, the ground outside is at HD. The court is x 0..26, s -13.5..13.5; the stair goes down beside it, on the left
HD=8.5
def rockwall(o,u,w,y0,y1,n,t=PALE*.93): Q(o+Y*y0,u*w,Y*(y1-y0),n,ROCK,t,max(3,int(w*1.6)),max(3,int((y1-y0)*2)),.05)
def helena():
    m=M(); T.META.update(deep=36,h=16); D=26.; W=13.5; t=PALE; c0,c1=-5.9,5.9; ph=4.6; pd=6.4; ax0,ax1=1.6,5.0; so=15.6; s1=24.6
    Q(V(-.3,-W-.3,0),X*(D+.6),NO*(2*W+.6),Y,ROCK,RK*.98,40,42,.03)
    rockwall(V(0,-W,0),NO,2*W,0,HD+.1,X); rockwall(V(0,-W,0),X,D,0,HD+.1,NO)
    rockwall(V(0,W,0),X,ax0,0,HD+.1,-NO); rockwall(V(ax1,W,0),X,D-ax1,0,HD+.1,-NO)      # the side of the arch
    n_=12; mid=(ax0+ax1)/2; ar=(ax1-ax0)/2; q=np.linspace(ax0,ax1,25); lo=3.1+np.sqrt(np.maximum(ar*ar-(q-mid)**2,0)); 
    for s,n in((W,-NO),(so,NO)): G=np.stack([np.stack([V(x,s,l) for x,l in zip(q,lo)]),np.stack([V(x,s,HD+.1) for x in q])]); m.sheet(G,ROCK,t*.95,flip=turn(G,n),far=1)
    for i in range(24): G=np.stack([np.stack([V(q[i],W,lo[i]),V(q[i+1],W,lo[i+1])]),np.stack([V(q[i],so,lo[i]),V(q[i+1],so,lo[i+1])])]); m.sheet(G,ROCK,t*.85,flip=turn(G,V(mid-(q[i]+q[i+1])/2,0,3-lo[i])),far=1)
    for x,n in((ax0,X),(ax1,-X)): rockwall(V(x,W,0),NO,so-W,0,3.12,n)
    Q(V(ax0,W,0),X*(ax1-ax0),NO*(so-W),Y,ROCK,RK*.95,6,4,.02)
    N=23; tr=1.2; x0=6.4; xe=x0+N*tr      # the stair: its foot is by the arch, its head at the far end
    Q(V(-1.4,so,0),X*(x0+1.4),NO*(s1-so),Y,ROCK,RK*.97,12,14,.02)
    for i in range(N): y=HD*(i+1)/N; m.box(V(x0+i*tr,so,y-1.),X*(tr+.05),NO*(s1-so),Y*1.,ROCK,RK*(.96+.06*g.R.random()),.025,1)
    rockwall(V(-1.4,so,0),NO,s1-so,0,HD+.1,X); rockwall(V(-1.4,s1,0),X,xe+1.4,0,HD+.1,-NO); rockwall(V(-1.4,so,0),X,ax0+1.4,0,HD+.1,NO); rockwall(V(ax1,so,0),X,xe-ax1,0,HD+.1,NO)
    for a,b in((-W,c0),(c1,W)): rockwall(V(D,a,0),NO,b-a,0,HD+.1,-X,t)      # the front of the tomb
    rockwall(V(D,c0,0),NO,c1-c0,ph,HD+.1,-X,t); Q(V(D,c0,ph),X*pd,NO*(c1-c0),-Y,ROCK,t*.8,8,10,.02); Q(V(D,c0,0),X*pd,NO*(c1-c0),Y,ROCK,RK*.9,8,12,.02)
    for s,n in((c0,NO),(c1,-NO)): rockwall(V(D,s,0),X,pd,0,ph,n,t*.9)
    da,db=2.6,3.5; dh=1.15      # the low door on the left, with its rolling stone
    for a,b,u,v in((c0,da,0,ph),(db,c1,0,ph),(da,db,dh,ph)): rockwall(V(D+pd,a,0),NO,b-a,u,v,-X,t*.88)
    room(da,db,0,dh,1.6,D+pd); m.lathe(V(D+pd-.12,4.25,.62),[(.62,0),(.6,.2),(0,.22)],ROCK,PALE,28,tilt=np.stack([NO,-X,np.cross(NO,-X)],1),far=1)
    [ionic(D+.55,s,0,ph,.42,-X) for s in(-1.95,1.95)]; [bx(D-.06,D+.7,s-.35,s+.35,0,ph,ROCK,PALE*1.02) for s in(c0+.2,c1-.2)]
    bx(D-.12,D+.4,-W+.4,W-.4,ph,ph+.5,ROCK,PALE*1.02); frieze(V(D-.08,-W+.5,ph+.62),NO,-X,2*W-1,.95,26); cr=[(.42,0),(.38,.1),(.2,.14),(0,.2)]
    bx(D-.35,D+.4,-W+.3,W-.3,ph+1.62,ph+1.86,ROCK,PALE*1.03); bx(D-.5,D+.4,-W+.2,W-.2,ph+1.86,ph+2.06,ROCK,PALE*1.04)
    for s in(-1.3,1.3): m.lathe(V(D-.2,s,ph+1.08),[(.5,0),(.5,.08),(.34,.12),(.34,.02),(0,.02)],ROCK,PALE,20,tilt=np.stack([NO,-X,np.cross(NO,-X)],1),far=1)      # wreaths; between them the bunch of grapes
    for i in range(16): m.lathe(V(D-.2,(g.R.random()-.5)*.55*(1-(i/16)),ph+1.42-i*.045),[(.09,0),(.07,.06),(0,.1)],ROCK,PALE,8,tilt=np.stack([NO,-X,np.cross(NO,-X)],1))
    e=1.3; Yt=HD+.1      # the rim of the cutting, dressed rock level with the ground
    for x0_,x1_,a,b in((-e,0,-W-e,W),(0,D,-W-e,-W),(ax1,D,W,so),(-1.4,ax1,W,so),(-1.4-e,-1.4,so-2.1,s1+e),(-1.4,xe,s1,s1+e)): Q(V(x0_,a,Yt),X*(x1_-x0_),NO*(b-a),Y,ROCK,RK*.95,6,8,.03); 
    for a,b,x0_,x1_ in((-W-e,-W-e,-e,D),(s1+e,s1+e,-1.4-e,xe)): Q(V(x0_,a,Yt-1.2),X*(x1_-x0_),Y*1.2,NO*np.sign(a),ROCK,RK*.9,8,2,.03)
    Q(V(-e,-W-e,Yt-1.2),NO*(2*W+e-.8),Y*1.2,-X,ROCK,RK*.9,8,2,.03); Q(V(-1.4-e,so-2.1,Yt-1.2),NO*(s1+e-so+2.1),Y*1.2,-X,ROCK,RK*.9,8,2,.03)
    bx(D,D+pd+3.2,-W+.5,W-.5,HD-.6,HD+.7,ROCK,PALE*.97,.05); bx(D+.35,D+pd+2.85,-W+.9,W-.9,HD+.7,HD+1.1,ROCK,PALE,.04)      # the step under the pyramids
    for s in(-8.4,0,8.4):
        x0_,b=D+1.6,6.2; four(x0_,x0_+b,s-b/2,s+b/2,HD+1.1,1.2,'fine'); band(x0_,x0_+b,s-b/2,s+b/2,HD+2.2,.22,.12,g.lime(1)*1.03); k=13; H=7.2
        for i in range(k): f=i/k*b/2; bx(x0_+f,x0_+b-f,s-b/2+f,s+b/2-f,HD+2.42+H*i/k,HD+2.42+H*(i+1)/k,ASHLAR,g.lime(1)*(.95+.08*g.R.random()),.03)

K=dict(w0=lambda:bay(True),w1=lambda:bay(False),t0=wtower,g0=gate,r0=tomb0,r1=tomb1,r2=tomb2,k0=absalom,k1=hezir,
 s0=siloam(61,[(-6.2,.3,.9,1.5,1),(-2.6,.2,1.3,1.7,2),(1.7,.4,.8,1.2,-1),(5.4,.2,1.,1.6,1),(-4.6,4.,1.,1.5,2),(-.4,4.,.8,1.3,0),(3.6,4.,1.2,1.6,2)]),
 s1=siloam(67,[(-5.2,.25,1.1,1.6,2),(-.8,.2,.75,1.2,0),(3.2,.2,1.25,1.7,1),(-2.6,4.,.9,1.4,1),(1.6,4.,.9,1.4,-1),(5.2,4.,.8,1.2,1)]),
 s2=monolith,f0=fence(6.,1.25,False),f1=fence(6.,1.05,True),h0=shomera,t1=psephinus,k2=helena)
for i,(k,f) in enumerate(K.items()): T.add('mtj_'+k,solo(f,2100+i))

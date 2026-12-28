# House parts for the towns, made with the sample street's own stones, doors, shops and goods.
# A part stands at x = 0 looking to -x (the street), runs along s = 0..w (z = -s) and goes back to x = D. Ground is y = 0, foundations go down 3.4 m.
import numpy as np, sys, json
import api; g=api.g
from kit import *
X,Y,Z=np.eye(3); NO=-Z; V=g.V; FD=3.4
BAS=[c(106,99,90),c(94,88,81),c(119,110,98),c(104,93,80),c(128,117,101)]
def back(fam): return c(92,85,75) if fam=='bas' else c(178,158,128)
def bas(k=0): R=g.R; w=R.dirichlet([2.4,2.4,1.6,1,.6]); return (w[:,None]*np.array(BAS)).sum(0)*(1+(R.random()-.5)*.24)
KUR=[c(222,192,142),c(208,176,126),c(230,206,164),c(196,168,124)]
def kur(k=0): R=g.R; w=R.dirichlet([2,2,1,1]); return (w[:,None]*np.array(KUR)).sum(0)*(1+(R.random()-.5)*.16)
LIMEF=g.lime
FAM={'lime':dict(st=LIMEF,low=['ashlar','rubble','rubble','rubble','rubble'],up='rubble',tp=[c(226,212,184),c(218,196,160),c(210,190,160),c(230,220,198)],cover=.62,pl=.75),
     'bas':dict(st=bas,low=['rubble'],up='rubble',tp=[c(196,180,150),c(206,194,168)],cover=.45,pl=.16),
     'mud':dict(st=LIMEF,low=['rubble'],up='brick',tp=[c(196,164,122),c(186,152,110),c(206,178,138)],cover=1.45,pl=1.),
     'city':dict(st=LIMEF,low=['fine','fine','ashlar'],up='fine',tp=[c(236,226,204),c(228,206,168),c(222,196,164),c(232,216,186)],cover=.93,pl=.7)}
def brick(o,u,w,h,holes,n,far=0):     # sun-dried bricks, seen where the mud plaster has gone
    R=g.R; v=0; k=0
    while v<h-.02:
        ch=min(.13,h-v); x=-(k%2)*.19; k+=1
        while x<w-.02:
            a,b=max(x,0),min(x+.38,w); x+=.38
            if b-a<.05 or any(a<H[1] and b>H[0] and v<H[3] and v+ch>H[2] for H in holes): continue
            q=o+u*a+Y*v
            if hidden(np.array([q,q+u*(b-a),q+Y*ch,q+u*(b-a)+Y*ch])): continue
            M().stone(o+u*(a+.006)+Y*(v+.006),u,Y,n,b-a-.012,ch-.012,(R.random()-.5)*.012,EARTH,c(178,142,100)*(.8+R.random()*.35),.012,.03,(1,1),0,.012,far)
        v+=ch
def M(): return g.M
def face(o,u,w,h,st,holes,n,F,tp,pl,far=1):
    if st=='brick':
        g.wall(o,u,w,.7,'rubble',[(a,b,p,q) for a,b,p,q in holes],n=n,far=far); H=[(a,b,p-.7,q-.7) for a,b,p,q in holes]; patch(o+Y*.7,u,w,h-.7,n,H,tp,F['cover'],lambda:brick(o+Y*.7,u,w,h-.7,H,n))
    else:
        g.wall(o,u,w,h,st,holes,n=n,far=far)
        if pl: g.plaster(o,u,w,h,n,holes,tp,F['cover'] if st!='rubble' else F['cover']*.9)
def patch(o,u,w,h,n,holes,tp,cover,under):      # bricks are laid only where the plaster has gone
    global COAT; k=len(M().b); g.plaster(o,u,w,h,n,holes,tp,cover); from scipy.spatial import cKDTree
    b=M().b[k:]; COAT=cKDTree(b[0][0][np.unique(b[0][5])]) if b else None; under(); COAT=None
COAT=None
def hidden(p): return COAT is not None and (COAT.query(p)[0]<.21).all()
def part(fam,w=10.,D=5.6,H1=3.05,two=False,shops=(),door_=None,wins=1,seed=1,roof='flat',goods=1.,rear=True,dense=1,found=True):
    """shops: [(middle, width, 'open'|'awning'|'shut')], door_: middle of a house door"""
    R=g.R; R.bit_generator.state=np.random.default_rng(seed).bit_generator.state; F=FAM[fam]; g.lime=F['st']; tp=F['tp'][R.integers(len(F['tp']))]; st=F['low'][R.integers(len(F['low']))]; st2=F['up']; pl=R.random()<F['pl']; m_=M(); u=NO; n=-X; o=V(0,0,0); G=.06
    if fam=='mud': st='brick'
    H=H1+(2.75 if two else 0); holes=[]; ops=[(a,b,k) for a,b,k in shops]+([(door_,1.02,'door')] if door_ is not None else [])
    for a,b,k in ops: holes.append((a-b/2,a+b/2,-.6,G+(2.0 if k=='door' else 2.25)))
    win=[]; spots=[a for a,b,k in ops]
    for i in range(wins):      # small windows, set high
        a=(i+.5)*w/wins+(R.random()-.5)*1.2; y=1.95
        if all(abs(a-q)>b/2+.55 for q,b,k in ops): win.append((a-.24,a+.24,y,y+.42))
    if two:
        for i in range(max(1,int(w//3.2))): a=(i+.5)*w/max(1,int(w//3.2))+(R.random()-.5)*.8; win.append((a-.33,a+.33,H1+.95,H1+1.8))
    allh=holes+win
    if two and st!=st2 and st!='brick': face(o,u,w,H1,st,[h for h in allh if h[2]<H1],n,F,tp,pl); face(o+Y*H1,u,w,H-H1,st2,[(a,b,p-H1,q-H1) for a,b,p,q in win if p>H1],n,F,tp,pl)
    else: face(o,u,w,H,st,allh,n,F,tp,pl)
    g.backing(o,u,w,H,allh,n,tint=back(fam))
    if found: base(w,D,fam)
    for a,b,k in ops:
        top=G+(2.0 if k=='door' else 2.25); L=b+.55; lm=F['st']; fr=PAVE if fam!='mud' else WOOD
        if fam=='mud': m_.box(o+u*(a-L/2)+Y*top-n*.3,u*L,Y*.2,n*.33,WOOD,c(112,86,60),.02,1)
        else: m_.box(o+u*(a-L/2)+Y*top-n*.3,u*L,Y*.34,n*.34,ASHLAR,lm(1)*1.02,.014,1)
        m_.box(o+u*(a-b/2-.1)+Y*(G-.5)-n*.35,u*(b+.2),Y*.5,n*(.62 if k=='door' else .45),PAVE,lm(.5)*.95,.02,1)
        for q in(-1,1):
            y=G
            while y<top-.05: hh=min(.5+R.random()*.35,top-y); hh=top-y if top-y-hh<.25 else hh; m_.box(o+u*(a+q*b/2-(0 if q>0 else .22))+Y*y-n*.32,u*.22,Y*(hh-.006),n*(.33+R.random()*.02),ASHLAR if fam!='mud' else EARTH,lm(1) if fam!='mud' else tp*.95,.014,1); y+=hh
        for q in(-1,1): m_.quad(o+u*(a+q*b/2)+Y*G-n*.36,n*.36,Y*(top-G),PLASTER,tp*.8,flip=q>0,far=1)
        if k=='door' or k=='shut':
            if k=='shut': g.door(o+u*(a-b/2)+Y*(G+.02)-n*.16,u,n,b/2-.01,top-G-.03); g.door(o+u*(a+.01)+Y*(G+.02)-n*.16,u,n,b/2-.01,top-G-.03)
            else: g.door(o+u*(a-b/2)+Y*(G+.02)-n*.18,u,n,b,top-G-.03)
            m_.quad(o+u*(a-b/2)+Y*G-n*.24,u*b,Y*(top-G),WOOD,c(70,52,38),flip=np.dot(np.cross(u,Y),n)<0,far=1)
        else:
            g.room(o+u*(a-b/2)+Y*G-n*.36,u,n,b,top-G+.3,min(2.7,D-.8),tp*.9)
            m_.quad(o+u*(a-b/2-.4)+Y*G-n*min(3.05,D-.45),u*(b+.8),Y*2.5,EARTH,c(44,34,26),flip=np.dot(np.cross(u,Y),n)<0,far=4)
            if k=='awning': s0,s1=a-b/2-.4,a+b/2+.4; g.awning(-.03,s0,s1,2.75+R.random()*.15,1,1.5+R.random()*.3,[c(224,212,186),c(208,190,156),c(196,176,140),c(214,200,172)][R.integers(4)],[c(150,84,60),c(92,104,116)][R.integers(2)] if R.random()<.2 else None)
            q=a+(b/2-.1)*(1 if R.random()<.5 else -1); q=min(max(q,.95),w-.95); g.stall(0,q-.75,q+.75,1); STALLS.append(round(q-w/2,2))
        clutter(a,b,w,int((3 if k!='door' else 2)*goods+R.random()*2))
    for a,b,p,q in win: window(o,u,n,a,b,p,q,fam,tp)
    beams=[H-.2]+([H1-.14] if two else [])
    META.update(top=round(H,2) if roof=='flat' else None,deep=D,h=round(H+(.75 if roof=='flat' else .35*D/2),2),door=None if door_ is None else round(door_-w/2,2),stalls=STALLS[:])
    if roof=='flat':
        for y in beams:
            if fam!='city' and R.random()<.85:
                for a in np.arange(.35,w-.2,.6): m_.beam(o+u*a+Y*y-n*.1,o+u*(a+(R.random()-.5)*.04)+Y*(y+(R.random()-.5)*.03)+n*(.09+R.random()*.12),.05+R.random()*.012,WOOD,c(112,86,60)*(.75+R.random()*.4),7)
        flat(o,u,n,w,D,H,st2,F,tp,pl,fam)
    else: tiled(w,D,H,F,tp,fam)
    # flanks and the side to the court
    top=H+(.55 if roof=='flat' else 0)
    for s,nn in((0,-NO),(w,NO)):
        a=V(0,s,0); face(a,X,D,top,'side' if st2 not in('brick','fine') else st2 if st2=='brick' else 'ashlar',[],nn,F,tp,pl and st2!='rubble'); g.backing(a,X,D,top,[],nn,tint=back(fam))
    a=V(D,0,0); rh=[(w*.32-.5,w*.32+.5,-.4,1.95),(w*.7-.25,w*.7+.25,1.7,2.2)] if rear else []; face(a,NO,w,top,'side' if st2!='brick' else 'brick',rh,X,F,tp,pl and st2!='rubble'); g.backing(a,NO,w,top,rh,X,tint=back(fam))
    if rear: g.door(a+NO*(w*.32-.5)-X*.15,NO,X,1.,1.95); m_.quad(a+NO*(w*.7-.25)+Y*1.7-X*.2,NO*.5,Y*.5,EARTH,c(26,20,15),flip=np.dot(np.cross(NO,Y),X)<0)
    if R.random()<.8:
        for _ in range(int(w*.5)): s_=R.random()*w; g.leafy(V(-.06,s_,.02),n+Y*.8,.09+R.random()*.08,20,g.WEED,.03)
    if R.random()<.4 and fam!='city': a_=R.random()*w; b_=1.6+R.random(); g.leafy(o+u*a_+Y*b_+n*.1,n-Y*.5,.3+R.random()*.2,130,g.CAPER,.034)
def base(w,D,fam):    # foundations, seen where the ground falls
    for a,u,l,n in((V(0,0,-FD),NO,w,-X),(V(D,0,-FD),NO,w,X),(V(0,0,-FD),X,D,-NO),(V(0,w,-FD),X,D,NO)):
        g.wall(a,u,l,FD,'side',[],n=n,t=.92); g.backing(a,u,l,FD,[],n,tint=back(fam))
def clutter(a,b,w,k):
    R=g.R
    for _ in range(k):
        s=np.clip(a+(b/2+.35+R.random()*.8)*(1 if R.random()<.5 else -1),.25,w-.25); p=V(-.28-R.random()*.32,s,0); q=R.random()
        if q<.5: g.jar(p)
        elif q<.6: g.jar(p,(g.KALLAL,g.CHALK))
        elif q<.85: g.basket(p,g.GOODS[R.integers(len(g.GOODS))])
        else: M().lathe(p,g.SACK,CLOTH,c(188,164,122)*(.85+R.random()*.25),12,g.tilt(.05,R.random()*6))
def window(o,u,n,a,b,p,q,fam,tp):
    m_=M(); lay,t=(WOOD,c(112,86,60)) if fam=='mud' else (ASHLAR,g.lime(1)); m_.box(o+u*(a-.16)+Y*q-n*.25,u*(b-a+.32),Y*.18,n*.27,lay,t,.01,1)
    if fam!='mud': m_.box(o+u*(a-.1)+Y*(p-.1)-n*.25,u*(b-a+.2),Y*.1,n*.3,ASHLAR,g.lime(1),.01,1)
    m_.quad(o+u*a+Y*p-n*.3,u*(b-a),Y*(q-p),EARTH,c(26,20,15),flip=np.dot(np.cross(u,Y),n)<0)
    for i in range(1,4): m_.beam(o+u*(a+(b-a)*i/4)+Y*p-n*.1,o+u*(a+(b-a)*i/4)+Y*q-n*.1,.014,WOOD,c(110,84,58),4)
    for i in range(1,4): m_.beam(o+u*a+Y*(p+(q-p)*i/4)-n*.09,o+u*b+Y*(p+(q-p)*i/4)-n*.09,.012,WOOD,c(110,84,58),4)
    for q_,uu in((a,1),(b,-1)): m_.quad(o+u*q_+Y*p-n*.3,n*.3,Y*(q-p),PLASTER,tp*.9,flip=(np.dot(np.cross(n,Y),u*uu)<0))
def flat(o,u,n,w,D,H,st,F,tp,pl,fam):      # packed earth on beams and reeds, a parapet, what lies on a roof
    R=g.R; m_=M(); par=.55+R.random()*.45; th=.3; ea=c(176,150,112)*(.8 if fam=='bas' else 1); cp=tp if fam=='city' else tp*.45+ea*.5
    (face(o+Y*H,u,w,par,st,[],n,F,tp,True) if st!='brick' else (brick(o+Y*H,u,w,par,[],n),g.plaster(o+Y*H,u,w,par,n,[],tp,1.45))); g.backing(o+Y*H,u,w,par,[],n,tint=back(fam)); m_.quad(V(0,0,H),X*D,NO*w,EARTH,ea,8,10,noise=.05)
    if par>.55:
        for s,nn in((0,-NO),(w,NO)): m_.quad(V(0,s,H+.5),X*D,Y*(par-.5),PLASTER,tp*.92,4,1,flip=np.dot(np.cross(X,Y),nn)<0,noise=.02)
        m_.quad(V(D,0,H+.5),NO*w,Y*(par-.5),PLASTER,tp*.92,6,1,flip=np.dot(np.cross(NO,Y),X)<0,noise=.02)
    for p,a,b in((V(-.04,-.04,H+par),X*(th+.04),NO*(w+.08)),(V(D-th,-.04,H+par),X*(th+.04),NO*(w+.08)),(V(-.04,-.04,H+par),X*(D+.08),NO*(th+.04)),(V(-.04,w-th,H+par),X*(D+.08),NO*(th+.04))): m_.quad(p,a,b,PLASTER,cp*.97,2,6,noise=.035)
    for p,a,nn in((V(th,0,H),NO*w,X),(V(D-th,0,H),NO*w,-X),(V(0,th,H),X*D,NO),(V(0,w-th,H),X*D,-NO)): m_.quad(p,a,Y*par,PLASTER,tp*.9,6,2,flip=np.dot(np.cross(a,Y),nn)<0,noise=.03)
    m_.beam(V(-.35,w*(.2+.6*R.random()),H+.06),V(.3,w*.5,H+.1),.045,CLAY,c(186,128,90),8)       # a clay spout
    q=R.random(); s=w*(.2+.4*R.random())
    if q<.5: m_.lathe(V(D*.55,s,H+.17),[(0,-.42),(.16,-.42),(.17,0),(.16,.42),(0,.42)],RUBBLE,c(206,196,176),12,tilt=np.array([[0,1,0],[-1,0,0],[0,0,1.]]))   # the roller that packs the roof
    if R.random()<.6: [g.jar(V(D*.3+R.random()*D*.5,.7+R.random()*(w-1.4),H),(g.STORE,g.TERRA[R.integers(5)])) for _ in range(3)]
    if R.random()<.5: a,b=s+1.2,s+3.1; m_.quad(V(D*.35,a,H+.06),X*1.5,NO*(b-a),THATCH,c(206,180,128),4,6,noise=.03,far=1); [m_.lathe(V(D*.35+.1+R.random()*1.3,a+.1+R.random()*(b-a-.2),H+.1),[(0,-.02),(.035,0),(0,.02)],CLAY,g.FIG[R.integers(2)]*1.3,5) for _ in range(70)]      # figs drying on a mat
    if R.random()<.35:      # a hut of poles and branches for hot nights
        a,b=w-3.4,w-.8; [m_.beam(V(x,s_,H),V(x,s_,H+1.9),.04,WOOD,c(128,100,72),6,.85,.03,1) for x in(D*.25,D*.8) for s_ in(a,b)]; A,B=np.meshgrid(np.linspace(0,1,8),np.linspace(0,1,8)); G_=np.stack([D*.25-.2+A*(D*.55+.4),H+1.98+(R.random(A.shape)-.5)*.1,-(a-.2+B*(b-a+.4))],-1); m_.sheet(G_+Y*.05,THATCH,c(170,150,100)); m_.sheet(G_,THATCH,c(120,104,70),flip=True)
    if R.random()<.45: a=.6+R.random()*(w-3); G_=np.stack(np.meshgrid(np.linspace(a,a+2.2,16),np.linspace(0,1,6)),-1); m_.sheet(np.stack([D*.5+.06*np.sin(G_[...,0]*7)*G_[...,1],H+1.6-G_[...,1]*.95,-G_[...,0]],-1),CLOTH,[c(226,214,186),c(208,186,144),c(150,96,70)][R.integers(3)],two=True); [m_.beam(V(D*.5,s_,H),V(D*.5,s_,H+1.7),.03,far=1) for s_ in(a-.05,a+2.25)]
def tiled(w,D,H,F,tp,fam):      # a low gabled roof: pans with half-round cover tiles
    m_=M(); R=g.R; r=.3*D/2; o=.4; k=int((w+2*o)/.31); s=np.linspace(-o,w+o,k*6+1); h=.075*np.maximum(np.cos((s+o)/((w+2*o)/k)*2*np.pi),-.25); t=np.linspace(0,1,8); cl=c(196,122,86); rr=np.random.default_rng(7); per=(.8+.35*rr.random((8,k+1)))[:,np.minimum((np.arange(len(s))//6),k)]
    for sg in(0,1):
        x=D/2+(-1 if sg==0 else 1)*(D/2+o)*(1-t); y=H+r-(1-t)*(D/2+o)*.3; st=np.where(np.arange(8)%1==0,0,0); G=np.stack([np.repeat(x[:,None],len(s),1),y[:,None]+h[None]+.0,np.repeat(-s[None],8,0)],-1); m_.sheet(G,CLAY,cl*per[...,None],flip=sg==0,far=1)
        m_.quad(V(-o if sg==0 else D/2,-o,H+(-o*.3-.06 if sg==0 else r-.06)),X*(D/2+o),NO*(w+2*o),WOOD,c(110,84,60),1,6,flip=True); 
    m_.beam(V(D/2,-o,H+r+.06),V(D/2,w+o,H+r+.06),.11,CLAY,cl*.95,8,far=1)
    for s_,nn in((0,-NO),(w,NO)):
        P=[V(0,s_,H),V(D,s_,H),V(D/2,s_,H+r)]; F_=[(0,1,2)] if np.dot(np.cross(P[1]-P[0],P[2]-P[0]),nn)>0 else [(1,0,2)]; m_.add(P,np.repeat(nn[None],3,0),np.array([[0,0],[D,0],[D/2,r]])/2.2,PLASTER,tp,F_)
    lm=F['st']; [m_.box(V(-.16,a,H-.22),NO*min(1.4,w-a),Y*.22,X*-.0+X*.2 if 0 else -X*-.18,ASHLAR,lm(1)*1.03,.012,1) if 0 else m_.stone(V(-.14,a+.004,H-.24),NO,Y,-X,min(1.4,w-a)-.008,.22,.0,ASHLAR,lm(1)*1.03,.014,.14,far=1) for a in np.arange(0,w-.1,1.4)]
def yard(fam,w,h,seed):       # a court wall: rough stones under a coping of mud
    R=g.R; R.bit_generator.state=np.random.default_rng(seed).bit_generator.state; F=FAM[fam]; g.lime=F['st']; tp=F['tp'][0]; t=.45; m_=M()
    for x,n in((0,-X),(t,X)): face(V(x,0,0),NO,w,h,'rubble' if fam!='mud' else 'brick',[],n,F,tp,False); g.backing(V(x,0,0),NO,w,h,[],n,tint=back(fam))
    for s,n in((0,-NO),(w,NO)): g.wall(V(0,s,0),X,t,h,'rubble',[],n=n); g.backing(V(0,s,0),X,t,h,[],n,tint=back(fam))
    a,b=np.meshgrid(np.linspace(-.04,t+.04,5),np.linspace(0,w,14)); m_.sheet(np.stack([a,h+.07*np.sin((a+.04)/(t+.08)*np.pi)+(R.random(a.shape)-.5)*.03,-b],-1),EARTH,c(182,156,118)*(.75 if fam=='bas' else 1)); 
    for u_,n in((V(0,0,-FD),-X),(V(t,0,-FD),X)): g.wall(u_,NO,w,FD,'side',[],n=n,t=.92); g.backing(u_,NO,w,FD,[],n,tint=back(fam))
    META.update(deep=t,h=h)
    for _ in range(7): m_.add(*thorn(V(t/2,R.random()*w,h+.08),.35)) if 0 else g.leafy(V(t/2,R.random()*w,h+.06),Y,.16+R.random()*.15,30,c(140,124,84),.04)
# ---- what stands in the open: stalls, wares, ovens, a cart. The middle of each is x = 0, s = 0
def rows(items,x0,x1,s0,s1,y):
    R=g.R
    for s in np.arange(s0+.28,s1-.2,.54):
        for x in np.arange(x0+.24,x1-.15,.46): items(np.array([x+(R.random()-.5)*.06,y,-(s+(R.random()-.5)*.06)]))
def table(x0,x1,s0,s1,y,t):
    m_=M(); k=max(2,round((x1-x0)/.24)); e=np.linspace(x0,x1,k+1)
    for a,b in zip(e[:-1],e[1:]): m_.box(V(a+.004,s0,y-.05),X*(b-a-.008),NO*(s1-s0),Y*.05,WOOD,t*(.85+g.R.random()*.3),.006,1)
    for s in(s0+.1,s1-.1):
        for x in(x0+.08,x1-.08): m_.beam(V(x,s,-.25),V(x,s,y-.04),.035,WOOD,t*.8,6,far=1)
        m_.beam(V(x0,s,y-.1),V(x1,s,y-.1),.03,WOOD,t*.8,6)
def shade(x0,x1,s0,s1,y,tint,layer=CLOTH,drop=.35):
    m_=M(); R=g.R; a,b=12,14; A,B=np.meshgrid(np.linspace(0,1,a),np.linspace(0,1,b)); sag=.2*np.sin(A*np.pi)*np.sin(B*np.pi)+.02*np.sin(B*21)*np.sin(A*np.pi)
    G=np.stack([x0+A*(x1-x0),y-drop*(1-A)-sag*(layer==CLOTH)+(R.random(A.shape)-.5)*.05*(layer!=CLOTH),-(s0+B*(s1-s0))],-1); m_.sheet(G,layer,tint,two=True,flip=False,far=1)
    if layer!=CLOTH: m_.sheet(G-Y*.09,layer,np.array(tint)*.6,flip=True,far=1)
    if layer==CLOTH: fr=np.stack([G[:,0],G[:,0]-Y*(.17+.02*np.sin(np.arange(b)*1.7))[:,None]],1); m_.sheet(fr,CLOTH,tint,two=True)
    for x,q in((x0,y-drop),(x1,y)):
        for s in(s0,s1): m_.beam(V(x,s,-.3),V(x,s,q+.06),.04,WOOD,c(126,100,72)*(.8+R.random()*.3),7,.85,.03,1)
        m_.beam(V(x,s0-.12,q),V(x,s1+.12,q),.028,WOOD,c(120,94,66),6,far=1)
def prop(k,seed):
    R=g.R; R.bit_generator.state=np.random.default_rng(seed).bit_generator.state; g.lime=LIMEF; m_=M(); T=[c(140,108,76),c(120,92,66)][seed%2]; J=lambda x,s,*a:g.jar(V(x,s,0),*a)
    if k in('stall0','stall1','stall2'):
        shade(-1.2,1.2,-1.45,1.45,2.55,[c(224,212,186),c(206,186,150),c(188,164,126)][seed%3]); table(-1.05,-.2,-1.25,1.25,.78,T); kinds=[(0,1,2),(3,4,5),(6,2,0)][seed%3]
        for i,s in enumerate((-.95,-.4,.15,.7)):
            for x in(-.82,-.42): g.basket(V(x,s+R.random()*.06,.78),g.GOODS[kinds[(i+(x>-.6))%3]],.82)
        for s in(-1.,-.5,.6,1.1): (J(.75+R.random()*.2,s,(g.STORE,g.TERRA[R.integers(5)])) if R.random()<.6 else m_.lathe(V(.7,s,0),g.SACK,CLOTH,c(188,164,122),12))
        for s in(-.8,.1,.8): g.basket(V(-1.4,s,0),g.GOODS[R.integers(7)],1.05)
    elif k=='cloth':
        shade(-1.,1.2,-1.6,1.6,2.6,c(214,200,172)); table(-.9,0,-1.3,1.3,.74,T); W=[c(226,214,186),c(208,186,144),c(166,92,66),c(98,110,122),c(188,152,92),c(134,112,84)]
        for s in np.arange(-1.1,1.2,.42):
            for x in(-.8,-.38):
                y=.74
                for _ in range(2+R.integers(4)): h=.045+R.random()*.03; m_.box(V(x,s,y),X*.34,NO*.33,Y*h,CLOTH,W[R.choice(6,p=[.34,.26,.1,.08,.12,.1])]*(.9+R.random()*.2),.014,1); y+=h
        for i,s in enumerate(np.arange(-1.4,1.3,.7)):
            A,B=np.meshgrid(np.linspace(0,.62,10),np.linspace(0,1,8)); m_.sheet(np.stack([1.1+.05*np.sin(A*16)*B,2.35-B*1.3,-(s+A)],-1),CLOTH,W[(i*2+1)%6],two=True)
    elif k=='pots':
        for i in range(30): x,s=(i%5)*.42-.85+R.random()*.08,(i//5)*.45-1.1+R.random()*.08; J(x,s,*([] if i%4 else [(g.STORE,g.TERRA[R.integers(5)])])) if i%7 else J(x,s,(g.COOK,g.TERRA[1]))
        m_.quad(V(-1.1,-1.4,.012),X*2.2,NO*2.8,THATCH,c(196,172,122),5,6,noise=.012)
    elif k=='grain':
        m_.quad(V(-1.3,-1.5,.012),X*2.6,NO*3.,THATCH,c(200,176,126),5,6,noise=.012)
        for i in range(9): m_.lathe(V(-.9+(i%3)*.55,-1.1+(i//3)*.6,0),g.SACK,CLOTH,c(190,166,124)*(.85+R.random()*.25),12,g.tilt(.06,R.random()*6)); 
        for s,t in((.95,c(214,180,116)),(.35,c(196,160,96)),(-.4,c(222,200,150))): m_.lathe(V(.8,s,0),[(.42,0),(.3,.13),(.14,.24),(0,.28)],EARTH,t,14)
        for s in(-1.1,1.2): g.basket(V(.85,s,0),g.GOODS[1])
    elif k=='cart':
        t=c(128,98,68); [m_.box(V(-.55+i*.22,-1.3,.72),X*.214,NO*2.2,Y*.05,WOOD,t*(.8+R.random()*.35),.006,1) for i in range(5)]; [m_.beam(V(x,-1.3,.68),V(x*.75,2.9,.62),.045,WOOD,t,7,.8,.04,1) for x in(-.5,.5)]; m_.beam(V(-.55,2.8,.62),V(.55,2.8,.62),.05,WOOD,t,7,far=1)
        for x in(-.72,.72): m_.lathe(V(x,-.2,.52),[(0,-.05),(.52,-.05),(.54,0),(.52,.05),(0,.05)],WOOD,t*.85,22,tilt=np.array([[0,1,0],[-1,0,0],[0,0,1.]]),far=1)
        m_.beam(V(-.85,-.2,.52),V(.85,-.2,.52),.06,WOOD,t*.7,8,far=1); [m_.beam(V(x,s,.75),V(x,s,1.25),.022,WOOD,t,6,far=1) for x in(-.5,.5) for s in np.arange(-1.2,.9,.5)]; [m_.beam(V(x,-1.25,1.2),V(x,.85,1.2),.024,WOOD,t,6,far=1) for x in(-.5,.5)]
        for i in range(5): m_.lathe(V(-.2+(i%2)*.42,-1.+i*.38,.77),g.SACK,CLOTH,c(190,166,124)*(.85+R.random()*.25),12,g.tilt(.1,R.random()*6))
        [m_.beam(V(x,2.75,-.1),V(x,2.75,.6),.035,WOOD,t,6,far=1) for x in(-.4,.4)]
    elif k=='oven':
        m_.lathe(V(0,0,0),[(.62,0),(.6,.3),(.5,.6),(.3,.78),(.24,.8),(.22,.74)],EARTH,c(150,112,80),18,far=1); m_.lathe(V(0,0,0),[(.23,.76),(.15,.5),(0,.45)],EARTH,c(28,20,16),12); m_.box(V(-.72,-.2,0),X*.14,NO*.4,Y*.38,EARTH,c(34,26,20),.03,1)
        for i in range(34): a,b=V(.7+R.random()*.35,.4+R.random()*.25,.05+(i//7)*.09),V(.8+R.random()*.35,1.6+R.random()*.3,.05+(i//7)*.09); m_.beam(a,b,.025+R.random()*.02,WOOD,c(122,98,72)*(.7+R.random()*.5),5,.8,.05)
        g.basket(V(-.2,-1.,0),g.GOODS[3]); J(.4,-1.1); m_.box(V(-1.3,-.9,0),X*.5,NO*.9,Y*.42,RUBBLE,LIMEF(),.05,1)
    elif k=='mill':      # a lever mill (the Olynthus mill): the upper stone swings on the lower one, the pole turns on a peg. Bench, pole and peg are a guess
        b=c(92,88,86); [m_.box(V(-.42,-.72+q,y),X*.84,NO*(l-.006),Y*(h-.006),RUBBLE,LIMEF(),.018,1) for y,h,L in((-.25,.6,((0,.7),(.7,.5))),(.35,.35,((0,.45),(.45,.75)))) for q,l in L]; m_.box(V(-.31,-.28,.7),X*.62,NO*.56,Y*.12,RUBBLE,b,.012,1)
        for x in(-.21,.07): m_.box(V(x,-.23,.825),X*.14,NO*.46,Y*.165,RUBBLE,b*1.1,.007,1)        # two sides and two ends leave the slit for the grain
        for s in(-.23,.13): m_.box(V(-.07,s,.825),X*.14,NO*.1,Y*.15,RUBBLE,b*1.1,.007,1)
        m_.box(V(-.068,-.13,.83),X*.136,NO*.26,Y*.08,EARTH,c(214,180,116),.01,1)
        m_.beam(V(0,-.56,.68),V(0,-.56,1.12),.034,WOOD,c(112,86,60),8,far=1); m_.beam(V(0,-.62,1.01),V(.03,.58,1.01),.03,WOOD,c(128,100,72),8,.85,.01,1)
        for s in(-.18,.18): m_.beam(V(-.2,s,.985),V(.2,s,.985),.011,THATCH,c(176,150,104),5)          # the rope that ties it down
        for x in(-.36,.32): m_.quad(V(x,-.26,.708),X*.05,NO*.52,EARTH,c(232,222,198),1,4,noise=.008)       # flour at the edge
        g.basket(V(.75,.2,0),g.GOODS[3]); m_.lathe(V(-.8,-.3,0),g.SACK,CLOTH,c(190,166,124),12); J(.7,-.6); m_.lathe(V(-.75,.3,0),[(0,0),(.2,.01),(.27,.13),(.25,.13),(.18,.05),(0,.04)],CLAY,g.TERRA[1],14); m_.lathe(V(-.75,.3,.05),[(.22,.04),(.1,.08),(0,.1)],EARTH,c(232,222,198),12)
    elif k=='donkey':     # the hourglass mill that a donkey turned, for the bakeries of the Greek cities
       
        b=c(92,88,86); m_.lathe(V(0,0,0),[(.55,0),(.56,.34),(.4,.4),(.22,.86),(0,.9)],RUBBLE,b,18,far=1); m_.lathe(V(0,0,0),[(.36,.46),(.4,.5),(.26,.9),(.4,1.26),(.34,1.28),(.16,.96)],RUBBLE,b*1.1,18,far=1); m_.beam(V(-1.15,0,.9),V(1.15,0,.9),.045,WOOD,c(122,94,66),7,far=1); g.basket(V(.9,.9,0),g.GOODS[3]); m_.lathe(V(-.8,.8,0),g.SACK,CLOTH,c(190,166,124),12); J(.95,-.8)
    elif k=='pergola':
        for x in(-1.7,1.7):
            for s in(-2.,0,2.): m_.beam(V(x,s,-.3),V(x+.05,s,2.35),.05,WOOD,c(124,98,70),7,.8,.04,1)
        for s in np.linspace(-2.2,2.2,7): m_.beam(V(-1.95,s,2.4),V(1.95,s,2.4),.03,WOOD,c(120,94,66),6,.9,.05,1)
        for x in(-1.7,0,1.7): m_.beam(V(x,-2.3,2.34),V(x,2.3,2.34),.035,WOOD,c(120,94,66),6,.9,.05,1)
        for i in range(95): g.leafy(V((R.random()-.5)*3.9,(R.random()-.5)*4.7,2.5+R.random()*.12),Y*.6,.42,26,c(104,126,66)*(.8+R.random()*.4),.1,3); 
        for i in range(12): p=V((R.random()-.5)*3.2,(R.random()-.5)*3.8,2.2); [m_.lathe(p-Y*j*.035+np.array([(R.random()-.5)*.07,0,(R.random()-.5)*.07]),[(0,-.018),(.02,0),(0,.018)],CLAY,g.GRAPE[R.integers(2)]*1.3,5) for j in range(6)]
        m_.beam(V(-1.75,-1.9,0),V(-1.65,-1.8,2.4),.06,WOOD,c(110,88,66),7,.6,.12,1); m_.box(V(1.0,-1.6,0),X*.5,NO*3.2,Y*.44,RUBBLE,LIMEF(),.05,1); [J(-1.2,s) for s in(1.2,1.6)]
    elif k=='bench':
        x=0; 
        for a in np.arange(-1.6,1.5,.8): m_.box(V(-.25,a+.005,-.3),X*.5,NO*.79,Y*.74,ASHLAR,LIMEF(1),.025,1)
    elif k=='nets':
        for i in range(5): g.basket(V((R.random()-.5)*1.6,-1.2+i*.55,0),(c(168,176,180) if 0 else [c(170,178,184),c(150,160,168)],40,.03),1.1)
        A,B=np.meshgrid(np.linspace(0,1,16),np.linspace(0,1,9)); m_.sheet(np.stack([.9+.1*np.sin(A*12)*B+B*.35,1.7-B*1.5-.25*np.sin(A*np.pi),-(-1.6+A*3.2)],-1),THATCH,c(150,130,96),two=True); [m_.beam(V(.9,s,-.3),V(.9,s,1.8),.04,WOOD,c(124,98,70),6,far=1) for s in(-1.65,1.65)]; [m_.lathe(V(.2,s,.1),[(0,-.1),(.13,0),(0,.1)],WOOD,c(170,140,100),8) for s in(-1.,-.6,.9)]
    elif k=='trough':
        for q,(x,s,a,b) in enumerate(((-.45,-1.2,.14,2.4),(.31,-1.2,.14,2.4),(-.45,-1.2,.9,.14),(-.45,1.06,.9,.14))): m_.box(V(x,s,-.25),X*a,NO*b,Y*.78,ASHLAR,LIMEF(1),.025,1)
        m_.quad(V(-.4,-1.1,.42),X*.8,NO*2.2,EARTH,c(70,84,80),1,1); [J(.9,s) for s in(-.7,-.2,.5)]
def new(): META.clear(); STALLS.clear(); g.M=Mesh(); return g.M
LIST={}; META={}; STALLS=[]
def add(name,f): LIST[name]=f
for fam in FAM:
    r='tile' if fam=='city' else 'flat'; T=fam in('lime','city'); S=dict(lime=100,bas=200,mud=300,city=400)[fam]
    P=lambda fam=fam,**k:(lambda:part(fam,**k))
    add(fam+'_f0',P(two=T,shops=[(2.4,2.1,'awning'),(7.3,2.2,'open')],wins=0,seed=S+1))
    add(fam+'_f1',P(shops=[(2.6,2.2,'awning')],door_=7.4,wins=3,seed=S+2,roof=r))
    add(fam+'_f2',P(shops=[(1.9,1.8,'shut'),(5.1,2.0,'awning'),(8.2,1.8,'open')],wins=0,seed=S+3))
    add(fam+'_f3',P(two=True,shops=[(7.2,2.0,'awning')],door_=3.0,wins=2,seed=S+4,roof=r))
    add(fam+'_f4',P(door_=3.1,wins=4,seed=S+5,H1=3.15))
    add(fam+'_f5',P(door_=6.6,wins=3,seed=S+6,two=True,roof=r))
    add(fam+'_f6',P(door_=5.0,wins=4,seed=S+7,H1=2.9))
    add(fam+'_f7',P(door_=7.9,wins=3,seed=S+8,H1=3.3,roof=r))
    add(fam+'_b0',P(D=4.4,door_=4.0,wins=3,seed=S+11,H1=2.8,rear=False)); add(fam+'_b1',P(D=4.4,door_=6.8,wins=4,seed=S+12,H1=2.95,rear=False)); add(fam+'_b2',P(D=4.4,door_=2.8,wins=3,seed=S+13,two=True,H1=2.8,rear=False))
    add(fam+'_w0',P(w=5.4,D=3.4,door_=2.6,wins=1,seed=S+21,H1=2.65,rear=False)); add(fam+'_w1',P(w=5.4,D=3.4,door_=1.5,wins=2,seed=S+22,H1=2.8,rear=False))
    add(fam+'_u0',P(w=4.6,D=3.2,door_=1.3,wins=2,seed=S+41,H1=2.3,rear=False,found=False)); add(fam+'_y0',lambda fam=fam,S=S:yard(fam,5.4,2.1,S+31))
PROPS=['stall0','stall1','stall2','cloth','pots','grain','cart','oven','mill','pergola','bench','nets','trough','donkey']
for i,k in enumerate(PROPS): add('p_'+k,lambda k=k,i=i:prop(k,900+i))
def monuments():
    import mon, mon2, mon3, mon4, mon5
if __name__!='__main__': pass
else:
    sys.modules['town']=sys.modules['__main__']; monuments()
if __name__=='__main__':       # a look: python3 town.py look fam
    out=[]; 
    for i,nm in enumerate([k for k in LIST if k.startswith(sys.argv[2]+'_')]):
        new(); LIST[nm](); m=M().done(); print(nm,len(m['P']),len(m['F']),m['P'].min(0).round(1),m['P'].max(0).round(1)); m['P'][:,2]-=(i%(5 if sys.argv[2]=='m' else 8))*dict(p=5.5,m=26,mtj=40).get(sys.argv[2],10.05); m['P'][:,0]+=(i//(5 if sys.argv[2]=='m' else 8))*dict(p=7,m=34,mtj=40).get(sys.argv[2],22); out.append(m)
    o=0; F=[]
    for m in out: F.append(m['F']+o); o+=len(m['P'])
    G=Mesh(); G.quad([-30,0,40],[90,0,0],[0,0,-160],EARTH,c(196,172,132),8,8); q=G.done(); F.append(q['F']+o); out.append(q)
    np.savez('mesh.npz',**{k:np.concatenate([m[k] for m in out]) for k in m if k!='F'},F=np.concatenate(F))

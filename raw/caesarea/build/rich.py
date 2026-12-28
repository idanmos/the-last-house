"""What brings the ordinary streets to the level of the stepped street in Jerusalem: walls of separate kurkar stones under broken
lime plaster, worn ground, heaped goods, linen with folds. FACT: Caesarea was built of local kurkar sandstone and coated with plaster;
how much plaster had fallen, the colours and the goods are guesses."""
from parts import *
from scipy.ndimage import gaussian_filter as gf
KS=[c(206,178,130),c(196,166,118),c(214,190,146),c(184,156,114),c(200,176,138)]              # kurkar, from yellow to grey brown
LIN=[c(214,200,168),c(204,186,150),c(222,210,182),c(192,172,134)]; DYE=[c(140,70,50),c(78,96,112),c(178,140,78),c(112,100,72)]   # undyed linen and wool; dyes are the rarer ones
def linen(p=.3): return pick(DYE) if R.random()<p else pick(LIN)
def kstone(): w=R.dirichlet([2]*5); return (w[:,None]*np.array(KS)).sum(0)*(1+(R.random()-.5)*.2)
def skin(o,u,w,h,tint,holes=(),cover=.8,foot=True,courses=(.27,.42),far=3,soil=0.,band=None):
    """a street wall: mortar, stones where the plaster is gone, plaster with ragged edges. soil = how high the ground covers its foot, band = (height, colour) of a painted foot"""
    if w<.3 or h<.5: return face(o,u,w,h,tint,holes)
    n=np.cross(u,Y); face(o,u,w,h,tint*(cover*.93+.05)+KS[0]*(1-cover)*.85,holes,PLASTER,2.4,far=4,grime=.2); face(o-n*.03,u,w,h,c(168,144,108),holes,EARTH,2.4,far=far,grime=.25)
    s=.3; a,b=max(2,int(w/s)+1),max(2,int(h/s)+1); A,B=np.meshgrid(np.linspace(0,w,a+1),np.linspace(0,h,b+1)); K=np.zeros(A.shape,bool)
    if band is not None:      # two rows close together, so the painted foot ends in a line
        k_=int(np.clip((soil+band[0])/(h/b),1,b-2)); band=(B[k_,0]+.008-soil,band[1]); B[k_+1]=B[k_,0]+.016
    if cover>.05:
        q=gf(R.normal(size=A.shape),(1.7,2.4),mode='nearest'); q/=q.std()+1e-6; z=np.maximum(B-soil,0); q=q*.8-(np.exp(-z/.5)*1.5 if foot else 0)-np.exp(-(h-B)/.35)*.7
        for H in holes: d=np.hypot(np.maximum(np.maximum(H[0]-A,A-H[1]),0),np.maximum(np.maximum(H[2]-B,B-H[3]),0)); q-=np.exp(-d/.22)*.9
        K=q>np.interp(cover,[0,.5,.8,1],[2.4,.1,-.75,-2.6])
        for H in holes: K&=~((A>H[0]-.02)&(A<H[1]+.02)&(B>H[2]-.02)&(B<H[3]+.02))
        ok=K[:-1,:-1]&K[1:,:-1]&K[:-1,1:]&K[1:,1:]; i=np.arange(A.size).reshape(A.shape); j,k=np.nonzero(ok)
        if len(j):
            G=o+A[...,None]*u+B[...,None]*Y+n*(.022+gf(R.normal(size=A.shape),1)*.012)[...,None]; cnt=np.zeros(A.shape)
            for dj in(0,1):
                for dk in(0,1): cnt[dj:ok.shape[0]+dj,dk:ok.shape[1]+dk]+=ok
            rim=(A<=0)|(A>=w)|(B<=0)|(B>=h); e=(cnt<4)&(cnt>0)&~rim; G[e]+=(R.random((e.sum(),2))-.5)@np.stack([u,Y])*.26-n*.026
            st=1-.17*np.clip(gf(R.normal(size=A.shape),(6,.7))*3.2,0,1)-.1*np.clip(gf(R.normal(size=A.shape),2)*5,-1,1)-.2*np.exp(-np.maximum(B-soil,0)/.55); T=np.asarray(tint)*st[...,None]*(1-(1-st)[...,None]*[0,.25,.6]); T[e]*=.86
            if band is not None: T[B<soil+band[0]]*=np.asarray(band[1])/np.asarray(tint)
            F=np.concatenate([np.stack([i[j,k],i[j,k+1],i[j+1,k+1]],1),np.stack([i[j,k],i[j+1,k+1],i[j+1,k]],1)]); us,inv=np.unique(F,return_inverse=True)
            M.add(G.reshape(-1,3)[us],np.repeat(n[None],len(us),0),np.stack([A,B],-1).reshape(-1,2)[us]/SC[PLASTER]+R.random(2)*4,PLASTER,T.reshape(-1,3).clip(0,1)[us],inv.reshape(-1,3),far)
        full=ok
    else: full=np.zeros((b,a),bool)
    sa,sb=w/a,h/b; v=0
    while v<h-.03:
        ch=r(*courses); ch=h-v if h-v-ch<.16 else ch; sp=[(0,w)]
        for H in holes:
            if H[2]<v+ch-.05 and H[3]>v+.05: sp=[p for x0,x1 in sp for p in((x0,min(x1,H[0])),(max(x0,H[1]),x1)) if p[1]-p[0]>.04]
        for x0,x1 in sp:
            x=x0-R.random()*.3
            while x<x1-.02:
                l=r(.34,.95); p,q=max(x,x0),min(x+l,x1); q=x1 if x1-q<.16 else q; x=max(x+l,q)
                if q-p<.04 or v+ch<soil-.1: continue
                if full[max(0,int(v/sb-.4)):int((v+ch)/sb+.4)+1,max(0,int(p/sa-.4)):int(q/sa+.4)+1].all(): continue      # fully under the plaster
                M.stone(o+u*(p+.005)+Y*(v+.004),u,Y,n,q-p-.01,ch-.008,(R.random()-.6)*.022,ASHLAR if R.random()<.5 else RUBBLE,kstone()*(.82+.18*min(1,max(0,v-soil)/.7)),.022,.04,(1,1),0,.03,far)
        v+=ch
def leafy(at,out,q,n,tint,sz=.035):
    D=norm(R.normal(size=(n,3))+out*1.1); P=at+D*q*(R.random((n,1))**.5)*[1,.8,1]-Y*q*.25*R.random((n,1)); e=norm(np.cross(D,R.normal(size=(n,3)))); f=np.cross(D,e); l=sz*(.7+R.random((n,1))*.7)
    v=np.stack([P-e*l*.55,P+f*l*1.2,P+e*l*.55,P-f*l*.8],1); N_=norm(D+out*.4+Y*.3); T=tint*(.7+R.random((n,1,1))*.6)*np.ones((n,4,3)); i=np.arange(n)[:,None]*4
    M.add(v.reshape(-1,3),np.repeat(N_[:,None],4,1).reshape(-1,3),np.tile([[0,0],[.5,1],[1,0],[.5,0]],(n,1)),LEAF,T.reshape(-1,3),np.concatenate([i+[0,2,1],i+[0,3,2],i+[0,1,2],i+[0,2,3]]),0)
CAPER,WEED=c(98,118,70),c(132,134,80)
def beams(o,u,w,y,p=.8):       # the ends of the roof beams
    n=np.cross(u,Y)
    if R.random()<p:
        for a in np.arange(.4,w-.2,.66): M.beam(o+u*a+Y*y-n*.1,o+u*(a+r(-.02,.02))+Y*y+n*r(.08,.2),.055,WOOD,c(112,86,60)*r(.8,1.15),6)
def cloth(o,u,y,w,l,t=None,t2=None):      # a rug or a washed cloth over a parapet
    n=np.cross(u,Y); A,B=np.meshgrid(np.linspace(0,w,12),np.linspace(0,1,9)); G=o+Y*y+A[...,None]*u-(B*l)[...,None]*Y+(.06+np.sin(A*9+R.random()*6)*.03*B)[...,None]*n; t=linen(.6) if t is None else t; t2=linen(.5) if t2 is None else t2
    M.sheet(G,CLOTH,np.where((np.arange(9)%4==1)[:,None,None],t2,t)*np.ones((9,12,1)),two=True,flip=True,far=3)
# ---- goods
POM=[c(176,62,44),c(190,86,56)]; FIG_=[c(92,62,74),c(74,54,62)]; ONION=[c(196,150,96),c(178,122,78)]; BREAD=[c(204,160,104),c(188,140,86)]; OLIVE=[c(110,112,58),c(74,66,44)]; ETROG=[c(226,196,70),c(212,184,64)]; GRAPE=[c(92,58,84),c(70,50,78)]; FISH=[c(150,152,150),c(126,132,136)]
GOODS=[(POM,18,.044),(FIG_,26,.03),(ONION,20,.04),(BREAD,11,.062),(OLIVE,34,.02),(ETROG,13,.046),(GRAPE,40,.019)]
def heap(at,q,n,size,tints,squash=.55):
    for i in range(n):
        a=i*2.4; d=np.sqrt((i+.5)/n); p=at+np.array([np.cos(a)*d*q,(1-d*d)*q*squash+R.random()*.01,np.sin(a)*d*q]); z=size*r(.85,1.15); M.lathe(p,[(z*.6,-z*.75),(z,0),(z*.72,z*.68),(0,z)],CLAY,pick(tints)*r(.85,1.15),6)
def basket(at,fill=None,k=1.):
    M.lathe(at,BASK,CLOTH,c(176,138,88)*r(.85,1.05),12,None,k)
    if fill: heap(at+Y*.17*k,.2*k,fill[1],fill[2],fill[0])
SJ=[(.08,0),(.13,.05),(.17,.18),(.15,.27),(.07,.33),(.06,.37),(.085,.39),(.06,.38)]
def ware(at,k=1.): M.lathe(at,SJ,CLAY,pick(TERRA)*r(.85,1.1),9,None,k)
def goods(at):
    q=R.random()
    if q<.6: basket(at,pick(GOODS),.95)
    elif q<.8: [ware(at+[r(-.16,.16),0,r(-.13,.13)],r(.45,.65)) for _ in range(3)]
    elif q<.9: M.lathe(at,[(.0,0),(.24,.01),(.27,.05),(.25,.05),(.2,.03),(0,.03)],WOOD,WD,12); [M.box(at+[r(-.12,.0),.04+.02*i,-.1+.05*i],np.array([.22,0,.03]),Y*.03,np.array([-.006,0,.045]),PLASTER,pick(FISH),.01) for i in range(4)]      # a tray of fish
    else: [M.lathe(at+[r(-.15,.15),.0,r(-.12,.12)],[(.0,0),(.05,0),(.06,.01),(.066,.12),(.058,.12),(.05,.02)],PLASTER,c(222,214,196),9) for _ in range(5)]
def awning(f,a0,a1,b,depth,y,stripe=None,tint=None,wall=True):      # linen sagging from a rope on the wall (b) to poles at the front (b-depth)
    tint=linen(.35) if tint is None else tint; w=a1-a0; m=max(6,int(w/.24)); A,B=np.meshgrid(np.linspace(0,1,9),np.linspace(0,1,m+1)); sag=r(.14,.26); fold=np.sin(B*np.pi*w*2.2+R.random()*6)*.02*(.4+A); H=y-A*.5-sag*2*A*(1-A)-sag*4*B*(1-B)*(.3+A*.6)+fold; e=f.en(a0+B*w,b-A*depth); G=np.stack([e[...,0],H,-e[...,1]],-1)
    T=np.broadcast_to(tint,G.shape).copy()
    if stripe is not None: T[(np.arange(m+1)//2)%2==0]=stripe
    M.sheet(G,CLOTH,T*(1-.1*A[...,None]),two=True,flip=False,far=1); fr=np.stack([G[:,-1],G[:,-1]-Y*(.15+.02*np.sin(np.arange(m+1)*1.7))[:,None]],1); M.sheet(fr,CLOTH,T[:,-2:],two=True,far=3)
    for k,a in((0,a0+.06),(-1,a1-.06)):
        g=f.P(a,b-depth,gy_(f,a,b-depth)-.05); top=np.array([g[0],G[k,-1,1]+.08,g[2]]); M.beam(g,top,.036,WOOD,c(128,100,72)*r(.8,1.1),7,.85,.02,3); M.beam(top-Y*.05,G[k,0]+Y*.02,.012,CLOTH,c(150,128,92),4); M.beam(top-Y*.05,f.P(a+(-.5 if k==0 else .5),b-depth-.5,g[1]+.05),.01,CLOTH,c(150,128,92),4) if not wall and R.random()<.6 else 0
    M.beam(f.P(a0-.1,b-depth,y-.48),f.P(a1+.1,b-depth,y-.48),.026,WOOD,c(120,94,66),6,far=3)
    if not wall:
        for a in(a0+.06,a1-.06): M.beam(f.P(a,b,gy_(f,a,b)-.05),f.P(a,b,y+.08),.036,WOOD,c(128,100,72)*r(.8,1.1),7,.85,.02,3)
def gy_(fr,a,b): e=fr.en(a,b); return YFIX if YFIX is not None else float(ground(e[0],e[1]))
YFIX=None
def table(f,a0,a1,b,y,d=.8,fill=True,h=.75):       # planks on legs, goods in rows
    t=pick([c(140,108,76),c(120,92,66)]); n=np.cross(f.A,Y); k=3
    for i in range(k): M.box(f.P(a0,b+d*i/k,y+h),f.A*(a1-a0),Y*.045,-np.cross(Y,f.A)*0+n*(d/k-.01),WOOD,t*r(.85,1.15),.006,3)
    for a in(a0+.1,a1-.1):
        for q in(-d/k+.08,d*(k-1)/k-.08): M.beam(f.P(a,b+q,y-.05),f.P(a,b+q,y+h),.032,WOOD,t*.8,6,far=3)
    if fill:
        for a in np.arange(a0+.3,a1-.2,.52): goods(f.P(a+r(-.03,.03),b+d*.18+r(-.05,.05),y+h+.045))
def clutter(f,a,b,y):       # something put down by a wall
    q=R.random(); at=f.P(a,b,y)
    if q<.25: amphora(at,.12,r(0,6))
    elif q<.45: M.lathe(at,JAR,CLAY,pick(TERRA)*r(.85,1.1),12,None,r(.85,1.2))
    elif q<.65: basket(at,pick(GOODS) if R.random()<.7 else None,1.1)
    elif q<.78: M.lathe(at,SACK,CLOTH,c(188,164,122)*r(.85,1.1),12,tiltm(.06,r(0,6)))
    elif q<.86: M.lathe(at,DOL,CLAY,pick(TERRA)*r(.85,1.05),14,None,r(.5,.7))
    elif q<.93: solid(f,a-.45,b-.2,a+.45,b+.2,y,y+.42,kstone(),layer=ASHLAR,step=2,far=3)     # a stone bench
    else: [M.beam(f.P(a-.5+.04*i,b+.03*i,y+.04+.05*(i%3)),f.P(a+.7+.04*i,b+.03*i,y+.04+.05*(i%3)),.03,WOOD,WD*r(.9,1.3),5) for i in range(7)]      # firewood
def coil(at,q=.3):       # a coil of rope
    for i in range(4): z=q*(1-.06*i); th=np.linspace(0,2*np.pi,13); P=at+np.stack([np.cos(th)*z,np.full(13,.03+.05*i),np.sin(th)*z],-1); [M.beam(P[k],P[k+1],.028,CLOTH,c(168,140,96),5) for k in range(12)]
def dirt(P,N,L,T):
    """dust, foot traffic and rain marks over everything that was built clean: noise in the plan for floors, up the wall for walls"""
    g=np.random.default_rng(5); k=[gf(g.normal(size=(700,700)),q,mode='wrap') for q in(1.2,4,10)]; k=[q/q.std() for q in k]; at=lambda q,a,b,z:q[np.floor(a/z).astype(int)%700,np.floor(b/z).astype(int)%700]; T=T.copy(); x,y,z=P.T
    fl=np.isin(L,(PAVE,))&(N[:,1]>.8); d=np.clip(.42+.16*at(k[0],x,z,.25)+.2*at(k[1],x,z,.35)+.16*at(k[2],x,z,.6),.05,1)*fl; T*=1-d[:,None]*(1-c(176,152,118))*np.array([.85,.95,1.05])
    wl=np.isin(L,(ASHLAR,PLASTER,RUBBLE))&(np.abs(N[:,1])<.6); s=x+z*1.3; d=np.clip(.1+.13*at(k[1],s,y*.35,.4)+.1*at(k[2],s,y,.5),0,.55)*wl; T*=1-d[:,None]*(1-c(182,154,114)); return T.clip(0,1)

# Builds the stepped street from the Siloam pool to Robinson's Arch as one stone-by-stone mesh.
# Facts and estimates are listed in FACTS.md.
import numpy as np, sys, json
from kit import *
END=803.5; S0=-2; S1=17.5       # S1: houses begin, south of it lies the market square
SEG=[float(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else [-75,END]
HS=np.array([-80,-3.5,546.5,900]); HY=np.array([636,636,715.2,715.2])     # the ground of the game's city
def hill(s): return np.interp(s,HS,HY)
X,Y,Z=np.eye(3); NO=-Z      # NO = north, up the street
# ---- treads: a long landing, then a pair of steps
def treads():
    out=[]; s=-2.; y=636.; r=.17
    while s<545.5:
        g=(hill(s+6)-hill(s))/6; L=np.clip(2*r/max(g-.02,.02)-.42,1.35,7)*(1+(R.random()-.5)*.16); need=hill(s+L/2)-(y+.02*L/2); r=np.clip(.17+need*.12,.13,.21)
        out.append((s,s+L,y,y+.02*L)); y+=.02*L+r; s+=L; out.append((s,s+.42,y,y+.008)); y+=.008+r; s+=.42
    out.append((s,END,y,y+.0001)); return out
TR=treads(); TS=np.array([t[0] for t in TR])
def floor(s):
    if s<TS[0]: return 636.
    a,b,y0,y1=TR[min(np.searchsorted(TS,s,'right')-1,len(TR)-1)]; return y0+(y1-y0)*np.clip((s-a)/(b-a),0,1)
from live import bend,GAPS,strip,lamps,caps,proxies
def V(x,s,y): return np.array([x,y,-s],float)
CREAM,HONEY,PINK,GREY,WHITE=c(226,211,180),c(214,190,148),c(218,192,164),c(196,188,170),c(236,226,204)
def lime(k=0): w=R.dirichlet([3,2.2,.7,1.4,1.2+k]); return (w[:,None]*np.array([CREAM,HONEY,PINK,GREY,WHITE])).sum(0)*(1+(R.random()-.5)*.16)
def inside(s,m=0): return SEG[0]-m<=s<=SEG[1]+m
M=Mesh()
# ---- paving -------------------------------------------------------------------------------------------------
def pave(s0,s1,y0,y1,x0,x1,big,riser=0,far=1):
    rows=max(1,round((s1-s0)/(big*.8))); e=np.linspace(s0,s1,rows+1); 
    if rows>1: e[1:-1]+=(R.random(rows-1)-.5)*.22*big
    up=norm(np.array([0,s1-s0,(y1-y0)])[None])[0]; vdir=norm(np.array([[0,y1-y0,-(s1-s0)]]))[0]; n=np.cross(X,vdir); sl=(y1-y0)/(s1-s0)
    for a,b in zip(e[:-1],e[1:]):
        x=x0-R.random()*.5*big*(rows>1)
        while x<x1-.02:
            w=big*(.55+R.random()*1.05); xa=max(x,x0); xb=min(x+w,x1); xb=x1 if x1-xb<.25*big else xb; x=max(x+w,xb)
            if xb-xa<.05: continue
            mid=abs((xa+xb)/2)/4; t=lime(.5)*(.94+.06*min(mid,1)); L=(b-a); g=(max(1,round((xb-xa)/.55)),max(1,round(L/.55)))
            M.stone(V(xa+.004,a+.004,y0+(a-s0)*sl),X,vdir,n,xb-xa-.008,L-.008,(R.random()-.5)*.012,PAVE,t,.013,.035,g,.006,.012,far)
def risers(s,y0,y1,x0,x1):     # the front of a step
    x=x0
    while x<x1-.02:
        w=.6+R.random()*.9; xb=min(x+w,x1); xb=x1 if x1-xb<.3 else xb; M.stone(V(x+.003,s,y0-.02),X,Y,Z,xb-x-.006,y1-y0+.012,.0,PAVE,lime(.5)*.93,.014,.03,(max(1,round((xb-x)/.6)),1),0,.01); x=xb
W=4.0
def width(s): return 4.0 if s<570 else 4.25
for i,(a,b,y0,y1) in enumerate(TR):
    if not inside(a,4) : continue
    W_=4.26 if b>575.5 else W
    if 1: pave(a,b,y0,y1,-W_,W_,.95 if b-a>.6 else 1.7 if b>=END else 1.15)
    if i and a<END-1: risers(a,TR[i-1][3],y0,-W_,W_)
    if b<END: M.quad(V(-W-.1,a,y0-.045),X*2*(W+.1),V(0,b,y1)-V(0,a,y0),EARTH,c(120,104,82),2,1)
# ---- masonry -------------------------------------------------------------------------------------------------
def wall(o,u,w,h,style,holes=(),t=1.,n=None,base=None,cut=None,far=1,skip=None):
    """stone courses; holes = [(u0,u1,v0,v1)], cut(u)->lowest height that can be seen, skip(u,v) hides stones"""
    n=np.cross(u,Y) if n is None else n; ly,hs,ws,bev,rough=dict(ashlar=(ASHLAR,(.36,.5),(.5,1.25),.013,.012),fine=(ASHLAR,(.46,.6),(.8,1.6),.012,.006),rubble=(RUBBLE,(.17,.32),(.2,.55),.03,.05),side=(RUBBLE,(.4,.55),(.6,1.3),.03,.05))[style]
    v=0; warm=R.random()*.8
    while v<h-.02:
        ch=hs[0]+R.random()*(hs[1]-hs[0]); ch=h-v if h-v-ch<hs[0]*.7 else ch
        spans=[(0,w)]
        for H in holes:
            if H[2]<v+ch-.05 and H[3]>v+.05: spans=[p for a,b in spans for p in((a,min(b,H[0])),(max(a,H[1]),b)) if p[1]-p[0]>.02]
        for a,b in spans:
            x=a-R.random()*ws[0]*.6
            while x<b-.02:
                l=(ws[0]+R.random()**1.3*(ws[1]-ws[0]))*(.75+ch); xa=max(x,a); xb=min(x+l,b); xb=b if b-xb<ws[0]*.35 else xb; x=max(x+l,xb)
                if xb-xa<.03 or (cut is not None and v+ch<cut((xa+xb)/2)-.1) or (skip is not None and skip((xa+xb)/2,v+ch/2)): continue
                T=lime()*t; T=T*(1-warm*.12)+HONEY*warm*.12; T=T*(.8+.2*min(1,max(0,v-(cut((xa+xb)/2) if cut else 0))/.7)); T=T*(c(214,200,172) if R.random()<.1 else 1)
                g=(max(1,min(3,round((xb-xa)/.6))),1) if style!='rubble' else (1,1)
                M.stone(o+u*(xa+.004)+Y*(v+.003),u,Y,n,xb-xa-.008,ch-.006,(R.random()-.4)*rough*.8,ly,T,bev,.035,g,-rough*.3,rough,far)
        for H in holes:      # a course is higher than what is left over or under a window: close that with cut stones, without touching the run of chance
            if not(H[2]<v+ch-.05 and H[3]>v+.05): continue
            was=R.bit_generator.state
            for p,q in((v,H[2]),(H[3],v+ch)):
                if q-p<.05 or H[2]<0 and p==v or (skip is not None and skip((H[0]+H[1])/2,(p+q)/2)): continue
                k=max(1,round((H[1]-H[0])/.8)); l=(H[1]-H[0])/k
                for i in range(k): M.stone(o+u*(H[0]+l*i+.004)+Y*(p+.003),u,Y,n,l-.008,q-p-.006,(R.random()-.4)*rough*.8,ly,lime()*t*(1-warm*.12)+HONEY*warm*.12,bev,.035,(1,1),-rough*.3,rough,far)
            R.bit_generator.state=was
        v+=ch
def backing(o,u,w,h,holes,n,tint=c(150,130,104),d=.035):   # mortar behind the joints
    xs=sorted({0,w}|{q for H in holes for q in H[:2]}); ys=sorted({0,h}|{q for H in holes for q in H[2:4]})
    for a,b in zip(xs[:-1],xs[1:]):
        for p,q in zip(ys[:-1],ys[1:]):
            if any(H[0]<=a+.001 and H[1]>=b-.001 and H[2]<=p+.001 and H[3]>=q-.001 for H in holes): continue
            M.quad(o-n*d+u*a+Y*p,u*(b-a),Y*(q-p),EARTH,tint,max(1,int((b-a)/1.2)),max(1,int((q-p)/1.2)),flip=np.dot(np.cross(u,Y),n)<0)
def plaster(o,u,w,h,n,holes,tint,cover=.62):  # lime plaster over the stones; alpha is written into tint later through the noise seed
    s=.28; a=int(w/s)+1; b=int(h/s)+1; A,B=np.meshgrid(np.linspace(0,w,a+1),np.linspace(0,h,b+1)); from scipy.ndimage import gaussian_filter as gf
    q=gf(R.normal(size=A.shape),2.2,mode='nearest'); q/=q.std(); q-=np.exp(-B/.7)*2.2; q+=np.interp(B,[h*.2,h*.7],[0,.5]); K=q>(-1.2+(1-cover)*2.4)
    for H in holes: K&=~((A>H[0]-.14)&(A<H[1]+.14)&(B>H[2]-.1)&(B<H[3]+.28))
    G=o+A[...,None]*u+B[...,None]*Y+n*(.014+gf(R.normal(size=A.shape),1)*.02)[...,None]; ok=K[:-1,:-1]&K[1:,:-1]&K[:-1,1:]&K[1:,1:]; i=np.arange(A.size).reshape(A.shape); j,k=np.nonzero(ok)
    if not len(j): return
    # ragged edge: border points slide along the wall and dip into it
    nb=sum(np.roll(np.roll(np.pad(K,1),x,0),y,1)[1:-1,1:-1] for x in(-1,0,1) for y in(-1,0,1)); e=(nb<9)&K; G[e]+=(R.random((e.sum(),2))-.5)@np.stack([u,Y])*.22-n*.012
    F=np.concatenate([np.stack([i[j,k],i[j,k+1],i[j+1,k+1]],1),np.stack([i[j,k],i[j+1,k+1],i[j+1,k]],1)]); F=F if np.dot(np.cross(u,Y),n)>0 else F[:,::-1]
    st=1-.14*np.clip(gf(R.normal(size=A.shape),(5,.8))*3,0,1)-.12*np.exp(-B/.8); T=(tint*st[...,None]).reshape(-1,3); T[e.ravel()]*=.86
    M.add(G.reshape(-1,3),np.repeat(n[None],A.size,0),np.stack([A,B],-1).reshape(-1,2)/SC[PLASTER]+R.random(2)*4,PLASTER,T,F)
# ---- clutter -------------------------------------------------------------------------------------------------
JAR=[(.0,0),(.07,.01),(.13,.06),(.19,.18),(.205,.32),(.19,.44),(.12,.55),(.06,.6),(.055,.66),(.075,.69),(.07,.7),(.045,.68),(.04,.6)]
STORE=[(.02,0),(.1,.03),(.17,.12),(.2,.28),(.2,.48),(.19,.55),(.1,.62),(.055,.65),(.055,.7),(.07,.72),(.05,.72),(.045,.66)]
COOK=[(.0,0),(.09,.015),(.14,.07),(.145,.13),(.11,.19),(.08,.21),(.095,.235),(.085,.235),(.07,.2)]
KALLAL=[(.13,0),(.15,.02),(.1,.07),(.12,.12),(.23,.2),(.25,.42),(.255,.66),(.29,.7),(.29,.74),(.23,.74),(.215,.68),(.2,.3)]  # large lathe-turned stone jar
CUP=[(.0,0),(.05,0),(.06,.01),(.066,.12),(.058,.12),(.05,.02)]
BASKET=[(.0,0),(.19,.005),(.22,.06),(.25,.2),(.27,.22),(.25,.235),(.22,.2),(.2,.12),(.0,.12)]
SACK=[(.0,0),(.2,.01),(.24,.1),(.235,.3),(.2,.42),(.17,.47),(.2,.52),(.18,.53),(.13,.46),(.0,.44)]
TERRA=[c(188,120,82),c(176,106,70),c(200,144,104),c(168,128,98),c(206,168,128)]; CHALK=c(226,220,204)
def tilt(a,b): ca,sa,cb,sb=np.cos(a),np.sin(a),np.cos(b),np.sin(b); return np.array([[cb,0,sb],[0,1,0],[-sb,0,cb]])@np.array([[1,0,0],[0,ca,-sa],[0,sa,ca]])
def jar(at,kind=None,tl=0): p,t=(JAR,TERRA[R.integers(5)]) if kind is None else kind; k=.85+R.random()*.3; M.lathe(at,p,CLAY,t*(.9+R.random()*.2),14,tilt(tl,R.random()*6.3),k); \
    [handle(at,p,t,k,a) for a in((0,np.pi) if p is JAR or p is STORE else ())]
def handle(at,p,t,k,a):
    a+=.4; r=np.array([[.06,.62],[.13,.62],[.17,.54],[.17,.46]])*k; q=[at+np.array([np.cos(a)*x,y,np.sin(a)*x]) for x,y in r]
    for i in range(3): M.beam(q[i],q[i+1],.012*k,CLAY,t*.95,5)
def heap(at,r,n,size,tints,squash=.55):   # fruit, onions, bread: small balls packed in a dome
    for i in range(n):
        a=i*2.4; q=np.sqrt((i+.5)/n); p=at+np.array([np.cos(a)*q*r,(1-q*q)*r*squash+R.random()*.01,np.sin(a)*q*r]); z=size*(.85+R.random()*.3); t=tints[R.integers(len(tints))]*(.85+R.random()*.3)
        M.lathe(p,[(z*.6,-z*.75),(z,0),(z*.72,z*.68),(0,z)],CLAY,t,6)
POM=[c(176,62,44),c(190,86,56),c(160,48,40)]; FIG=[c(134,98,66),c(116,84,60)]; ONION=[c(196,150,96),c(178,122,78)]; BREAD=[c(204,160,104),c(188,140,86)]; OLIVE=[c(110,112,58),c(74,66,44)]; CHEESE=[c(232,220,188),c(224,208,170),c(238,228,204)]; DATE=[c(112,66,40),c(88,50,34)]; GRAPE=[c(92,58,84),c(70,50,78)]
def basket(at,fill=None,k=1.):
    M.lathe(at,BASKET,CLOTH,c(176,138,88)*(.85+R.random()*.3),14,None,k)
    if fill: heap(at+Y*.17*k,.2*k,fill[1],fill[2],fill[0])
GOODS=[(POM,20,.042),(FIG,34,.026),(ONION,22,.038),(BREAD,12,.06),(OLIVE,46,.017),(CHEESE,14,.045),(DATE,60,.015)]      # what is there all year: no etrogs, no fresh grapes
CL=[c(226,214,186),c(208,186,144),c(150,72,50),c(70,92,116),c(196,156,84),c(120,104,78)]
def awning(x0,s0,s1,y,side,depth,tint,stripe=None):   # linen on poles, sagging between ropes
    a,b=14,int((s1-s0)/.22)+2; A,B=np.meshgrid(np.linspace(0,1,a),np.linspace(0,1,b)); sag=.16+R.random()*.14; fold=np.sin(B*np.pi*(s1-s0)*2.3+R.random()*6)*.018*(.4+A)
    G=np.stack([x0-side*A*depth,y-A*.55-sag*4*A*(1-A)*.5-sag*4*B*(1-B)*(.35+A*.65)+fold+(A>.99)*0,-(s0+B*(s1-s0))],-1); G[:,-1,1]-=.03*np.sin(B[:,-1]*30)
    T=np.broadcast_to(tint,(b,a,3)).copy(); 
    if stripe is not None: T[(np.floor(B*(s1-s0)/.44).astype(int)%2==0)]=stripe
    M.sheet(G,CLOTH,T,two=True,flip=side>0,far=1)
    fr=np.stack([G[:,-1],G[:,-1]-Y*(.16+.02*np.sin(np.arange(b)*1.7))[:,None]],1); M.sheet(fr,CLOTH,T[:,-2:],two=True)
    for s in(s0+.08,s1-.08):
        p=V(x0-side*depth,s,floor(s)); M.beam(p,p+Y*(y-.5-p[1]),.035,WOOD,c(128,100,72)*(.8+R.random()*.3),7,.85,.02,1); M.beam(p+Y*(y-.62-p[1]),V(x0,s,y-.03),.022,WOOD,c(120,92,64),6)
    M.beam(V(x0-side*depth,s0-.1,y-.56),V(x0-side*depth,s1+.1,y-.56),.028,WOOD,c(120,94,66),6)
def door(o,u,n,w,h,open_=0): # plank leaf with battens
    k=max(3,int(w/.2)); e=np.linspace(0,w,k+1); t=c(112,82,56)*(.75+R.random()*.4)
    for a,b in zip(e[:-1],e[1:]): M.stone(o+u*(a+.003),u,Y,n,b-a-.006,h,.0,WOOD,t*(.85+R.random()*.3),.004,.01)
    for y in(.25,h*.5,h-.3): M.box(o+u*.04+Y*y,u*(w-.08),Y*.11,n*.035,WOOD,t*.85)
def room(o,u,n,w,h,d,tint):    # shop behind the door: floor, walls, ceiling, shelves
    i=-n; a=o+u*-.55; w+=1.1; k=6
    fl=np.dot(np.cross(u,i),Y)<0
    M.quad(a,u*w,i*d,EARTH,c(150,132,106),k,k,flip=fl,noise=.02,far=0); M.quad(a+Y*h,u*w,i*d,WOOD,c(98,76,54),k,k,flip=not fl,far=0); r=np.dot(np.cross(u,Y),n)<0
    M.quad(a+i*d,u*w,Y*h,PLASTER,tint*.92,k,k,flip=r,noise=.03,far=0); M.quad(a,i*d,Y*h,PLASTER,tint*.92,k,k,flip=not (np.dot(np.cross(i,Y),u)>0),noise=.03,far=0); M.quad(a+u*w,i*d,Y*h,PLASTER,tint*.92,k,k,flip=(np.dot(np.cross(i,Y),u)>0),noise=.03,far=0)
    for y in(.75,1.35,1.9):
        M.box(a+i*(d-.38)+u*.1+Y*y,u*(w-.2),Y*.04,i*.34 if np.dot(np.cross(u,Y),i)>0 else -i*.34,WOOD,c(116,88,60))
        x=.3
        while x<w-.3:
            q=R.random()
            if q<.75: jar(a+i*(d-.2)+u*x+Y*(y+.04),[(COOK,TERRA[R.integers(5)]),(CUP,CHALK),(COOK,TERRA[3])][R.integers(3)])
            x+=.26+R.random()*.2
    for _ in range(3): jar(a+i*(.5+R.random()*(d-1.2))+u*(.25 if R.random()<.5 else w-.25),(STORE,TERRA[R.integers(5)]))
VEND=[]
def stall(x,s0,s1,side):    # low table before a shop
    VEND.append([round(float(v),2) for v in(x-side*.45,(s0+s1)/2,side)])
    y=min(floor(s0),floor(s1))+.75; top=[c(140,108,76),c(120,92,66)][R.integers(2)]; k=3
    for i in range(k): M.box(V(x-side*(.1+i*.27)-(.25 if side>0 else 0),s0,y),X*.25,Y*.045,Z*0-NO*-1*0+(-NO)*-(s1-s0)*-1 if 0 else Z*-(s1-s0)*-1,WOOD,top*(.85+R.random()*.3)) if 0 else M.stone(V(min(x-side*(.1+i*.27),x-side*(.35+i*.27)),s0,y),X,NO,Y,.25,s1-s0,.0,WOOD,top*(.85+R.random()*.3),.006,.04)
    for s in(s0+.1,s1-.1):
        for q in(.15,.8): p=V(x-side*q,s,floor(s)-.02); M.beam(p,V(x-side*q,s,y-.02),.03,WOOD,top*.8,6)
    M.beam(V(x-side*.8,s0,y-.05),V(x-side*.8,s1,y-.05),.03,WOOD,top*.8,6); s=s0+.3
    while s<s1-.2:
        g=GOODS[R.integers(len(GOODS))]; at=V(x-side*.47,s,y+.0)
        if R.random()<.7: basket(at,g,.95)
        else: [jar(at+np.array([(R.random()-.5)*.3,0,(R.random()-.5)*.25]),(CUP if R.random()<.5 else COOK,CHALK if R.random()<.5 else TERRA[R.integers(5)])) for _ in range(4)]
        s+=.56
def palmleaf(a,d,L,tint,far=0):  # a frond laid on the booth roof
    d=norm(np.asarray(d,float)[None])[0]; e=norm(np.cross(d,Y)[None])[0]; n=9; t=np.linspace(0,1,n); mid=a+t[:,None]*d*L-Y*(t**2*L*.18)[:,None]; M.beam(mid[0],mid[3],.013,WOOD,tint*.9,4,far=far)
    P,N,U,F,T=[],[],[],[],[]
    for i in range(26):
        q=(i+1)/27; m=np.array([np.interp(q,t,mid[:,k]) for k in range(3)])
        for sg in(-1,1):
            l=L*.2*np.sin(np.pi*min(q*.85+.12,1))**.7; dr=norm((e*sg+d*.9-Y*(.25+R.random()*.35))[None])[0]; wv=d*.017; o=len(P); P+=[m-wv,m+wv,m+dr*l]; nn=norm(np.cross(wv,dr)[None])[0]; nn=nn if nn[1]>0 else -nn; N+=[nn]*3; U+=[(0,0),(.05,0),(.02,.5)]; T+=[tint,tint,tint*1.15]; F+=[(o,o+1,o+2),(o,o+2,o+1)]
    M.add(P,N,U,LEAF,np.array(T),F,far)
def sukkah(x0,x1,s0,s1,y):   # Sukkot booth on the roof (Mishnah Sukkah; Neh 8:16)
    h=2.1; t=c(140,112,80)
    for x in(x0,x1):
        for s in(s0,s1): M.beam(V(x,s,y),V(x+.02,s,y+h),.04,WOOD,t,6,.8,.03,1)
    for x in(x0,x1): M.beam(V(x,s0-.15,y+h),V(x,s1+.15,y+h),.035,WOOD,t,6,.8,.03,1)
    for s in np.linspace(s0,s1,5): M.beam(V(x0-.2,s,y+h+.05),V(x1+.2,s,y+h+.05),.02,WOOD,t,5)
    for _ in range(int((x1-x0)*(s1-s0)*3.2)): a=R.random()*6.3; palmleaf(V(x0+R.random()*(x1-x0),s0+R.random()*(s1-s0),y+h+.1+R.random()*.1),[np.cos(a),.12,np.sin(a)],1.3+R.random()*.7,[c(126,138,72),c(150,146,84),c(104,124,62)][R.integers(3)])
    G=np.stack(np.meshgrid(np.linspace(s0,s1,14),np.linspace(0,1,7)),-1); g=np.stack([np.full(G.shape[:2],x0)+np.sin(G[...,0]*9)*.03,y+h-.05-G[...,1]*1.7,-G[...,0]],-1); M.sheet(g,CLOTH,CL[R.integers(6)],two=True)
# ---- a house on the street ----------------------------------------------------------------------------------
def house(side,s0,s1,first=True,last=True,x=None):
    """side -1 west, +1 east. Front stands at x = side*4."""
    w=s1-s0; ylo=min(floor(s0),floor(s1))-.3; yhi=max(floor(s0),floor(s1)); G=yhi+.12; two=R.random()<.62; H1=2.95+R.random()*.35; H=H1+(2.6+R.random()*.35 if two else 0); x=side*W if x is None else x; D=min(8.5+R.random()*4,17.1-abs(x)); D=min(D,5.5) if side<0 and s1>160 and s0<188 else D
    st=R.choice(['ashlar','ashlar','fine','rubble','rubble']); st2='rubble' if st!='fine' and R.random()<.6 else st; pl=R.random()<.62; tp=[c(228,214,186),c(222,200,164),c(214,196,170),c(232,222,200)][R.integers(4)]
    u=NO if side>0 else -NO; o=V(x,s0 if side>0 else s1,ylo); n=-side*X; at=(lambda a:s0+a) if side>0 else (lambda a:s1-a)
    cut=lambda a:floor(np.clip(at(a),S0,END))-ylo
    # openings
    holes=[]; k=max(1,int(w//3.4)); shops=[]
    for i in range(k):
        m=(i+.5)*w/k+(R.random()-.5)*.3; dw=[1.0,1.7,2.1][R.integers(3)]; fl=max(floor(np.clip(at(m-dw/2),0,END)),floor(np.clip(at(m+dw/2),0,END)))+.1-ylo; top=fl+(2.05 if dw<1.5 else 2.2); holes.append((m-dw/2,m+dw/2,fl-1.2,top)); shops.append((m,dw,fl,top))
    win=[]
    for i in range(k):
        m=(i+.5)*w/k+(R.random()-.5)*.8
        if two and R.random()<.85: b=H1+.95+yhi-ylo; win.append((m-.3,m+.3,b,b+.85))
    top=H+G-ylo
    holes+=win; base=H1+G-ylo; 
    wall(o,u,w,base,st,holes,cut=cut,n=n); wall(o+Y*base,u,w,top-base,st2,[(a,b,p-base,q-base) for a,b,p,q in win],n=n)
    backing(o,u,w,top,[h for h in holes],n)
    if pl and st2=='rubble': plaster(o+Y*base,u,w,top-base,n,[(a,b,p-base,q-base) for a,b,p,q in win],tp,.7)
    if pl and st=='rubble': plaster(o+Y*0,u,w,base,n,holes,tp,.5)
    for _ in range(int(w*.5)): a=R.random()*w; s_=at(a); leafy(V(x-side*.05,s_,floor(np.clip(s_,0,END))+.03),-side*X+Y*.8,.09+R.random()*.07,22,WEED,.03)
    if R.random()<.5: a,b_=R.random()*w,base+R.random()*(top-base)-.3; leafy(o+u*a+Y*b_+n*.1,n-Y*.5,.32+R.random()*.2,150,CAPER,.034)
    # frames, rooms, doors
    for m,dw,fl,tp_ in shops:
        L=dw+.55; M.box(o+u*(m-L/2)+Y*tp_-n*.3,u*L,Y*.34,n*.33,ASHLAR,lime(1)*1.02,.012,1)         # lintel
        M.box(o+u*(m-dw/2-.06)+Y*(fl-.14)-n*.35,u*(dw+.12),Y*.16,n*.42,PAVE,lime(.5)*.95,.015,1)            # threshold
        for q in(-1,1):
            y=fl+.02
            while y<tp_-.05: hh=min(.55+R.random()*.3,tp_-y); hh=tp_-y if tp_-y-hh<.25 else hh; M.box(o+u*(m+q*dw/2-(.0 if q>0 else .0)-(0 if q>0 else .22))+Y*y-n*.32,u*.22,Y*(hh-.006),n*.335,ASHLAR,lime(1),.01,1); y+=hh
        # reveals behind the jamb stones and the soffit
        room(o+u*(m-dw/2)+Y*fl-n*.36,u,n,dw,tp_-fl+.35,2.7,tp*.95)
        for q in(-1,1): M.quad(o+u*(m+q*dw/2)+Y*(tp_)-n*.36+u*(0 if q<0 else 0),u*(q*.55),Y*.36,PLASTER,tp*.8,flip=(q>0)==(np.dot(np.cross(u,Y),n)>0),far=0) if 0 else None
        if dw<1.5 and R.random()<.7: door(o+u*(m-dw/2)+Y*(fl+.02)-n*.2,u,n,dw,tp_-fl-.03)
        elif R.random()<.8:   # leaf folded back inside
            door(o+u*(m-dw/2+.02)+Y*(fl+.02)-n*.36,-n,u,.8,tp_-fl-.05) if np.dot(np.cross(-n,Y),u)>0 else door(o+u*(m+dw/2-.02)+Y*(fl+.02)-n*.36,-n,-u,.8,tp_-fl-.05)
        s=at(m); q=R.random()
        if dw>1.5:
            if q<.72: 
                a,b=sorted((at(m-dw/2-.45),at(m+dw/2+.45))); awning(x-side*.03,a,b,max(floor(a),floor(b))+2.75+R.random()*.15,side,1.5+R.random()*.35,CL[R.integers(6)],CL[R.integers(3)] if R.random()<.45 else None)
            if q<.9: b=at(m+(dw/2)*(1 if R.random()<.5 else -1)); stall(x,b-.75,b+.75,side)
        for _ in range(R.integers(2,6)):
            a=m+(dw/2+.3+R.random()*.7)*(1 if R.random()<.5 else -1); q=R.random(); s=np.clip(at(a),s0+.25,s1-.25); p=V(x-side*(.25+R.random()*.3),s,floor(s))
            if q<.5: jar(p)
            elif q<.62: jar(p,(KALLAL,CHALK))
            elif q<.85: basket(p,GOODS[R.integers(len(GOODS))])
            else: M.lathe(p,SACK,CLOTH,c(188,164,122)*(.85+R.random()*.25),12,tilt(.05,R.random()*6))
    for a,b,p,q in win:
        M.box(o+u*(a-.16)+Y*q-n*.25,u*(b-a+.32),Y*.2,n*.27,ASHLAR,lime(1),.01,1); M.box(o+u*(a-.1)+Y*(p-.1)-n*.25,u*(b-a+.2),Y*.1,n*.31,ASHLAR,lime(1),.01,1)
        M.quad(o+u*a+Y*p-n*.3,u*(b-a),Y*(q-p),EARTH,c(26,20,15),flip=np.dot(np.cross(u,Y),n)<0)
        for i in range(1,4): M.beam(o+u*(a+(b-a)*i/4)+Y*p-n*.1,o+u*(a+(b-a)*i/4)+Y*q-n*.1,.014,WOOD,c(110,84,58),4)
        for i in range(1,5): M.beam(o+u*a+Y*(p+(q-p)*i/5)-n*.09,o+u*b+Y*(p+(q-p)*i/5)-n*.09,.012,WOOD,c(110,84,58),4)
        for q_,uu in((a,1),(b,-1)): M.quad(o+u*q_+Y*p-n*.3,n*.3,Y*(q-p),PLASTER,tp*.9,flip=(np.dot(np.cross(n,Y),u*uu)<0))
    if R.random()<.3 and two:   # rugs and cloths hung to air over the wall
        a=.5+R.random()*max(w-2.2,.1); l=1.2+R.random()*.7; A,B=np.meshgrid(np.linspace(0,1.1,12),np.linspace(0,1,9)); G_=o+u*a+Y*(top+.9)+A[...,None]*u-B[...,None]*l*Y+(n*.06)+(np.sin(A*9)*.03*B)[...,None]*n; t1,t2=CL[R.integers(2,6)],CL[R.integers(6)]; T_=np.where(((B*9).astype(int)%3==0)[...,None],t2,t1); M.sheet(G_,CLOTH,T_,two=True)
    # beam ends, roof, parapet (Deut 22:8)
    for y,on in((base-.16,two),(top-.2,True)):
        if on and R.random()<.7:
            for a in np.arange(.35,w-.2,.62): M.beam(o+u*a+Y*y-n*.1,o+u*(a+(R.random()-.5)*.03)+Y*y+n*(.1+R.random()*.09),.055,WOOD,c(112,86,60)*(.8+R.random()*.35),7)
    par=.85+R.random()*.3; pn=n
    wall(o+Y*top,u,w,par,st2,[],n=n); backing(o+Y*top,u,w,par,[],n); lo=V(x,s0,top+ylo) 
    if pl and st2=='rubble': plaster(o+Y*top,u,w,par,n,[],tp,.8)
    r0=V(min(x,x+side*D),s0,top+ylo+.02); M.quad(r0,X*D,NO*w,PLASTER,tp*.9,8,8,noise=.05)
    th=.32
    M.quad(V(x if side<0 else x,s0,top+ylo+par)+(0 if side>0 else -th)*X,X*th,NO*w,PLASTER,tp*1.0,1,8,noise=.03)       # coping
    M.quad(V(x+side*th,s0,top+ylo),NO*w,Y*par,PLASTER,tp*.93,6,2,flip=side<0,noise=.03)
    for s,uu in((s0,1),(s1,-1)): 
        a=V(x,s,top+ylo); M.quad(a+Y*0+NO*uu*th,X*side*D,Y*par,PLASTER,tp*.93,6,2,flip=(uu*side<0),noise=.03); M.quad(a,X*side*D,Y*par,PLASTER,tp*.9,6,2,flip=(uu*side>0),noise=.03); M.quad(a+Y*par,X*side*D,NO*uu*th,PLASTER,tp,6,1,flip=side*uu<0,noise=.02)
    bk=V(x+side*D,s0,top+ylo); M.quad(bk-X*side*th,NO*w,Y*par,PLASTER,tp*.9,6,2,flip=side>0,noise=.03); M.quad(bk-X*side*th+Y*par,X*side*th,NO*w,PLASTER,tp,1,6,flip=side<0)
    # flanks and back, plain stone in large courses
    yb=ylo-1
    for s,uu,on in((s0,-1,first),(s1,1,last)):
        low=0 if on is True else (on-yb if on else None)
        if low is None: continue
        a=V(x,s,yb); uo=X*side; nn=NO*uu; h=top+ylo-yb; wall(a+Y*low,uo,D,h-low+par,'side',t=.97,n=nn,cut=(lambda q:0)); M.quad(a+Y*low-nn*.03,uo*D,Y*(h-low+par),EARTH,c(150,130,104),4,4,flip=np.dot(np.cross(uo,Y),nn)<0)
    M.quad(V(x+side*D,s0,yb),NO*w,Y*(top+ylo-yb+par),RUBBLE,c(206,186,150),8,6,flip=side<0,noise=.06)
    q=R.random()
    if q<.4:
        G_=np.stack(np.meshgrid(np.linspace(s0+.6,s0+3.2,16),np.linspace(0,1,6)),-1); M.sheet(np.stack([x+side*(1+.06*np.sin(G_[...,0]*7)*G_[...,1]),top+ylo+1.65-G_[...,1]*.95,-G_[...,0]],-1),CLOTH,CL[R.integers(6)],two=True); [M.beam(V(x+side,s,top+ylo),V(x+side,s,top+ylo+1.75),.03,far=1) for s in(s0+.5,s0+3.3)]
    if R.random()<.6: [jar(V(x+side*(.7+R.random()*2),s0+.6+R.random()*(w-1.2),top+ylo),(STORE,TERRA[R.integers(5)])) for _ in range(4)]
    return top+ylo+par
def leafy(at,out,r,n,tint,sz=.035,far=0):   # a small bush of separate leaves: caper on the walls, weeds at their foot
    D=norm(R.normal(size=(n,3))+out*1.1); P=at+D*r*(R.random((n,1))**.5)*[1,.8,1]-Y*r*.25*R.random((n,1)); e=norm(np.cross(D,R.normal(size=(n,3)))); f=np.cross(D,e); l=sz*(.7+R.random((n,1))*.7)
    v=np.stack([P-e*l*.55,P+f*l*1.2,P+e*l*.55,P-f*l*.8],1); N_=norm(D+out*.4+Y*.3); T=tint*(.7+R.random((n,1,1))*.6)*np.ones((n,4,3)); i=np.arange(n)[:,None]*4
    M.add(v.reshape(-1,3),np.repeat(N_[:,None],4,1).reshape(-1,3),np.tile([[0,0],[.5,1],[1,0],[.5,0]],(n,1)),LEAF,T.reshape(-1,3),np.concatenate([i+[0,2,1],i+[0,3,2],i+[0,1,2],i+[0,2,3]]),far)
CAPER,WEED=c(98,118,70),c(128,132,78)
def alley(side,s0,s1):    # narrow lane climbing away from the street
    x=side*W; w=s1-s0; y=max(floor(s0),floor(s1)); d=0
    M.quad(V(min(x,x+side*.0),s0,y-1.4),NO*w,Y*1.4,PAVE,CREAM*.85,2,2,flip=side>0) if 0 else None
    for i in range(9):
        a=x+side*i*.75; h=y+(.05+i*.17 if side<0 else .05+i*.12); g=pl=None; xs=min(a,a+side*.75)
        for j in range(2): M.stone(V(xs,s0+j*w/2+.004,h),X,NO,Y,.745,w/2-.008,0,PAVE,lime(.5)*.93,.013,.03,(1,2),.005,.012)
        u=NO if side>0 else -NO; M.stone(V(a,s0 if side>0 else s1,h-.5),u,Y,-side*X,w,.5,.0,PAVE,lime()*.88,.012,.03,(2,1),0,.01)
    b=x+side*6.75; M.quad(V(b,s0,y-1),NO*w,Y*6,RUBBLE,c(200,180,146),4,8,flip=side>0,noise=.05)
# ---- both rows of houses
BLD=[]
for side in(-1,1):
  for q0,q1 in GAPS[side]:
    s=q0; prev=None; run=0
    while s<q1-.1:
        w=min(5+R.random()*4.5,q1-s); w=q1-s if q1-s-w<5 else w; run+=1; al=run>=4+R.integers(3) or s+w>=q1-.1; 
        BLD.append((side,s,s+w,prev is None,al)); s+=w; prev=1
        if al and s<q1-7.2: BLD.append((side,s,s+2.1,'alley',0)); s+=2.1; prev=None; run=0
tops={}
st0=R.bit_generator.state
import zlib
for i,(side,a,b,first,al) in enumerate(BLD):
    R.bit_generator.state=np.random.default_rng(1000+i).bit_generator.state
    if a>572 or not inside((a+b)/2,3): continue
    if first=='alley': alley(side,a,b)
    else: tops[i]=house(side,a,b,True if first else (floor(a)+1.),True if al else (floor(b)+1.5))
R.bit_generator.state=st0
# ---- the stepped podium found beside the street: ashlar, steps on three sides (its exact place and size here are a guess), and covers over the drain
def podium(s,side):
    y=max(floor(s),floor(s+3.2)); 
    for i in range(4):
        q=.36*i; x0=side*3.95-(0 if side<0 else 3.0-q); x1=x0+3.0-q; a,b=s+q,s+3.6-q; h=y+.2*(i+1); lo=(floor(a)-.1 if i==0 else h-.2)
        for p,u,l,n in((V(x0,a,lo),X,x1-x0,Z),(V(x0,b,lo),X,x1-x0,NO),(V(x1 if side<0 else x0,a,lo),NO,b-a,-side*X)):
            e=np.linspace(0,l,max(2,round(l/.9))+1); [M.stone(p+u*(e[k]+.003),u,Y,n,e[k+1]-e[k]-.006,h-lo,0,ASHLAR,lime(1),.014,.03,(1,1),0,.008) for k in range(len(e)-1)]
        if i<3: pave(a,b,h,h,x0,x1,.9)
        else: pave(a,b,h,h,x0,x1,1.3)
if inside(191): podium([t[0] for t in TR if t[1]-t[0]>2.5 and t[0]>187.5][0]+.1,1)
for s in range(40,560,37):
    t=[t for t in TR if t[1]-t[0]>1.3 and t[0]>s]
    if t and inside(s): a,b,y0,y1=t[0]; m=(a+b)/2; [M.lathe(V(q,m,floor(m)+.012),[(.055,0),(0,.001)],EARTH,c(16,12,9),10) for q in(-.2,.2)]
if __name__=='__main__':
    extra='site' ; 
    try: import site_ends as E_; E_.build(globals())
    except ImportError as e: print('no ends',e)
    strip(globals()); lamps(globals()); caps(globals()); proxies(globals()); m=M.done();
    # dust and foot traffic: brown where few walk and by the walls, paler down the middle
    from scipy.ndimage import gaussian_filter as gf; P=m['P']; x,s=P[:,0],-P[:,2]; k=[np.asarray(gf(R.normal(size=(600,800)),q,mode='wrap')) for q in(1.2,5)]; k=[q/q.std() for q in k]; f=lambda q,z:q[(x/z).astype(int)%600,(s/z).astype(int)%800]
    pv=(m['L']==PAVE)&(m['N'][:,1]>.8); hw=np.where(s>-2,4.,35); edge=np.clip((np.abs(x)-hw+1.3)/1.3,0,1); d=np.clip(.32+.2*f(k[0],.22)+.26*f(k[1],.35)+.5*edge,0,1)*pv; m['T']*=1-d[:,None]*(1-c(184,164,134))*np.array([.8,.9,1.])
    st=np.isin(m['L'],(ASHLAR,RUBBLE,PLASTER)); d=np.clip(.12+.16*f(k[1],.5)+.1*f(k[0],.3),0,.6)*st; m['T']*=1-d[:,None]*(1-c(196,166,126))
    m['P'][:,0]+=np.where(m['far']>=0,1,1)*0 if 0 else bend(-m['P'][:,2]); print({k:v.shape for k,v in m.items()},'steps',len(TR)); np.savez('mesh.npz',**m); json.dump(dict(bend=[round(float(bend(q)),3) for q in range(-100,821,2)],treads=[[round(float(q),3) for q in t] for t in TR],vend=VEND),open('street.json','w'))

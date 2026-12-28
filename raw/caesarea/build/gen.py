# Caesarea in 66 CE. Every size marked FACT is from the excavations; the rest is a considered guess (see README).
import sys
from parts import *
from rich import *
import rich
from shapely.ops import unary_union
from shapely.prepared import prep
from scipy.ndimage import map_coordinates as mc
KIT={}; WATER=[]; PEOPLE=[]; ONLY=set(sys.argv[1].split(',')) if len(sys.argv)>1 else None
def on(k): return ONLY is None or k in ONLY
def gy(fr,a,b): e=fr.en(a,b); return float(ground(e[0],e[1]))
def kit(name,fr,a,b): e=fr.en(a,b); KIT[name]=[round(float(e[0]),1),round(float(-e[1]),1)]
def who(fr,a,b,face_a,face_b,clip='idle',job='local'): e=fr.en(a,b); d=fr.ua*face_a+fr.ub*face_b; PEOPLE.append([round(float(e[0]),2),round(float(-e[1]),2),round(float(np.arctan2(d[0],-d[1])),2),clip,job])
def group(fr,a,b,k=3,job='local'):
    t=r(0,6.3)
    for i in range(k): x=t+i*6.283/k+r(-.2,.2); who(fr,a+np.cos(x)*.65,b+np.sin(x)*.65,-np.cos(x),-np.sin(x),'talk' if i==0 or R.random()<.3 else 'idle',job)
def hall(fr,a0,b0,a1,b1,y,h,doors,wins=(),tint=WHITE,ins=None,roof='flat',t=.55,floor=PAVE,ft=None,rh=2.2,axis=None,dado=None,open_=True,par=.8,ceiling=True,cover=.94):
    """a room one can walk into. doors: (side, centre along the side, width, height); wins the same with sill height"""
    ins=tint*.96 if ins is None else ins; doors=[(s,c_,max(dw,1.7),dh) for s,c_,dw,dh in doors]; g0=min(gy(fr,a,b) for a in(a0,a1) for b in(b0,b1)); lo=min(0,g0-y-.3)
    for s in 'nsew':
        o,u,w=SIDE[s](fr,a0,b0,a1,b1,y+lo); fl=lambda q:q-(a0 if s in'ns' else b0) if s in'se' else ((a1 if s=='n' else b1)-q)
        H=[(fl(c_)-dw/2,fl(c_)+dw/2,-lo,-lo+dh) for q,c_,dw,dh in doors if q==s]; Wn=[(fl(c_)-dw/2,fl(c_)+dw/2,-lo+sl,-lo+sl+dh) for q,c_,dw,dh,sl in wins if q==s]
        skin(o,u,w,h-lo,tint,H+Wn,cover,soil=-lo); [reveal(o,u,q,t,tint) for q in H]; [(reveal(o,u,q,t,tint)) for q in Wn]
        for q in H: x0,x1,p0,p1=q; M.box(o+u*(x0-.25)+Y*p1-np.cross(u,Y)*.02,u*(x1-x0+.5),Y*.3,np.cross(u,Y)*.07,ASHLAR,tone(tint*.97),.01)
        oi,ui,wi=o+u*(w-t)-np.cross(u,Y)*t,-u,w-2*t; inn=lambda q:(w-t-q[1],w-t-q[0],q[2]+lo+.25,q[3]+lo+.25); face(oi-Y*(lo+.25),ui,wi,h+.25,ins,[inn(q) for q in H+Wn],grime=.08)
        if dado is not None:
            cut=sorted([(0,0)]+[(w-t-q[1],w-t-q[0]) for q in H]+[(wi,wi)])
            for p,q in zip(cut[:-1],cut[1:]):
                if q[0]-p[1]>.1: face(oi-Y*lo+ui*p[1]+np.cross(ui,Y)*.012,ui,q[0]-p[1],1.3,dado,(),step=2,grime=.05); face(oi-Y*lo+ui*p[1]+np.cross(ui,Y)*.014+Y*1.3,ui,q[0]-p[1],.09,DARK*2 if dado is not DARK else RED,(),step=4,grime=0)
    flat(fr,a0+t*.5,b0+t*.5,a1-t*.5,b1-t*.5,y+.02,c(206,192,164) if ft is None else ft,floor,1.6)
    if ceiling:
        ceil(fr,a0+t,b0+t,a1-t,b1-t,y+h-.05,WD*.9)
        if min(a1-a0,b1-b0)<9:
            for q in np.arange(.5,(a1-a0 if a1-a0>b1-b0 else b1-b0)-.6,.9): p0,p1=((a0+t*.5+q,b0+t*.6),(a0+t*.5+q,b1-t*.6)) if a1-a0>b1-b0 else ((a0+t*.6,b0+t*.5+q),(a1-t*.6,b0+t*.5+q)); M.beam(fr.P(*p0,y+h-.17),fr.P(*p1,y+h-.17),.09,WOOD,WD*r(.8,1.1),6)
    top(fr,a0,b0,a1,b1,y+h,roof,tint,rh,axis,par)
def top(fr,a0,b0,a1,b1,y,roof,tint,rh=2.2,axis=None,par=.8):
    if roof=='tile':
        for s in 'nsew': cornice(*(lambda o,u,w:(o-Y*.3,u,w))(*SIDE[s](fr,a0,b0,a1,b1,y)),.8,tint*.98,prof=[(0,0),(.12,.12),(.22,.32),(0,.36)])
        gable(fr,a0,b0,a1,b1,y,rh,axis or ('a' if a1-a0>=b1-b0 else 'b'),wall=tint)
    elif roof=='flat':
        t=.3; flat(fr,a0+t,b0+t,a1-t,b1-t,y+.03,tint*[.9,.88,.84],PLASTER,2.4)
        if par:
            for s in 'nsew': o,u,w=SIDE[s](fr,a0,b0,a1,b1,y); face(o,u,w,par,tint,grime=0,step=2.2); oi=o+u*(w-t)-np.cross(u,Y)*t; face(oi,-u,w-2*t,par,tint*.95,grime=0,step=2.2)
            for q in((a0,b0,a1,b0+t),(a0,b1-t,a1,b1),(a0,b0+t,a0+t,b1-t),(a1-t,b0+t,a1,b1-t)): flat(fr,*q,y+par,tint,step=2.2)
def colonnade(fr,P_,y,h,rad,tint,order='d',beam=True,dado=None,fl=0,ends=True,along=None):     # columns on a line of points, with their beam
    P_=[np.array(p,float) for p in P_]
    for p in(P_ if ends else P_[1:-1]): column(fr,p[0],p[1],y,h,rad,tint,order,fl,dado=dado)
    if beam:
        a=P_[0]; b=P_[-1]; k=rad*.86; a0,a1=sorted((a[0],b[0])); b0,b1=sorted((a[1],b[1])); q=(a0-k,b0-k,a1+k,b1+k); solid(fr,*q,y+h,y+h+rad*2.2,tint,step=3,grime=0); ceil(fr,*q,y+h,tint*.95,PLASTER,3,1)
        for s in 'nsew': o,u,w=SIDE[s](fr,*q,y+h+rad*2.2); cornice(o,u,w,rad*1.6,tint)
rng=lambda a,b,n:[a+(b-a)*i/(n-1) for i in range(n)]
# =============================================================================================== the harbour
def mole(path,half,brk,wall,room,H=9.5,tw=15,name='s'):
    P_=smooth(path,2.); n=(len(P_)-1)//3; BAY=6.0
    for i in range(n):
        p,q=P_[i*3],P_[min(i*3+3,len(P_)-1)]; m=(p+q)/2; t=q-p; L=np.hypot(*t); f=Fr(m[0],m[1],np.degrees(np.arctan2(t[0],t[1]))); l=L/2+.02; w0,w1=wall; k0,k1=room; KS=KUR*r(.96,1.04); inland=bool(rect(TEM,m[0],m[1],BAS[0]-9,BAS[1]-60,60,BAS[3]+60)<0) or shore(*m)>14
        z=1.18*(half/30)  # outer side of a bend is longer
        if not inland:   # FACT (Josephus, remains): the outer half breaks the waves; big blocks lie in front of the wall
            a=-half
            while a<w0-.3:
                d=min(r(1.7,2.3),w0-a); b=-l*1.12-r(0,1.2); lift=np.interp(a,[-half,-half+7,w0],[-.1,.95,1.7])
                while b<l*1.1: s=r(2.3,3.8); hy=lift+r(-.35,.4); solid(f,a+.05,b+.05,a+d-.07,b+s-.08,-1.6,hy,tone(KURD if hy<.5 else KUR*.93,.09),sides='nsw' if a<w0-3 else 'nsw',layer=ASHLAR,step=4,grime=.0); b+=s
                a+=d
            if i%tw==tw//2:   # towers on the wall
                big=False; s=4.7; solid(f,w0-3.2,-s,w0+2*s-3.2,s,-1,19,WHITE*.97,step=2.4); [cornice(*(lambda o,u,w:(o+Y*yy,u,w))(*SIDE[q_](f,w0-3.2,-s,w0+2*s-3.2,s,0)),1.3,WHITE) for q_ in'nsew' for yy in(9.6,18.6)]; merlons(f,w0-3.2,-s,w0+2*s-3.2,s,19,WHITE)
                for q_ in'nsew':
                    o,u,w=SIDE[q_](f,w0-3.2,-s,w0+2*s-3.2,s,0)
                    for y in(12,15.5): shutter(o+np.cross(u,Y)*.01,u,(w/2-.35,w/2+.35,y,y+1.3),.02,WHITE)
            solid(f,w0,-l*1.06,w1,l*1.06,-1,H,WHITE*r(.93,.98),step=2.4,sides='we'); cornice(f.P(w0,l*1.06,H-.6),-f.B,l*2.12,1.2,WHITE); merlons(f,w0,-l,w1,l,H,WHITE*.97,sides='w')
        else: 
            if shore(*f.en(w0,0))<9 and rect(TEM,m[0],m[1],BAS[0]-18,BAS[1]-60,60,BAS[3]+60)>0: solid(f,w0,-l*1.06,w1,l*1.06,-1,H-3,WHITE*r(.93,.98),step=2.4,sides='we'); merlons(f,w0,-l,w1,l,H-3,WHITE*.97,sides='w')
        if inland: continue
        # FACT (Josephus): many vaulted chambers for the sailors; in front of them the walk along the whole harbour
        if i%tw!=tw//2+1 or True:
            o=f.P(k1,-l,QY); arch(o,f.B,2*l,4.7,4.0,1.9,k1-k0-.6,WHITE*r(.93,1.),PLASTER,'plain',STUC*.86,rise=1.7); solid(f,k0,-l,k1,l,QY+4.7,QY+4.9,STUC,sides='')
            cornice(f.P(k1,-l,QY+4.5),f.B,2*l,.9,WHITE); flat(f,k0,-l,k1+.05,l,QY+.02,c(198,182,150),EARTH); q=R.random()
            if q<.25: pile(f,k1-3.4,-1.2,QY,4,6)
            elif q<.4: sacks(f.P(k1-2.4,r(-1,1),QY),5)
            elif q<.5: crate(f,k1-2.8,-1,QY,1.1,.8,.8)
            if l>2.9 and i%6==3: solid(f,k1-.45,-l+.05,k1+.0,-l+.7,QY+4.9,QY+5.7,WHITE,far=0)
        paving(f,k1,-l*1.0,half,l,QY,c(216,198,162),(1.2,2.)); solid(f,half-.9,-l,half+.02,l,-3.6,QY+.03,KUR*.95,sides='e',layer=ASHLAR,step=2.2,grime=0,top=False); [ashlar(f.P(half+.03,-l,-.9),f.B,2*l,QY+.9,KUR,.85,(1.5,2.4),bev=.03)]
        if i%2==0: solid(f,half-1.3,-.3,half-.7,.3,QY,QY+.55,KUR,layer=ASHLAR,step=2); M.lathe(f.P(half-1,0,QY+.55),[(.3,0),(.33,.1),(.24,.2),(0,.22)],ASHLAR,KUR,10)
        if i%5==1: q=R.random(); ([pile(f,half-4.5,r(-2,1),QY,4,5)] if q<.4 else [sacks(f.P(half-4,r(-2,2),QY),6)] if q<.7 else [crate(f,half-4,-1.4,QY,1.2,.9,.8),crate(f,half-4.1,.2,QY,1,1,.7)])
        if i%4==2: group(f,half-r(5,9),r(-1,1),int(r(2,4.9)),'sailor')
    return P_
def merlons(f,a0,b0,a1,b1,y,tint,sides='nsew',w=.95,g=.8,h=1.05,t=.5):
    for s in sides:
        o,u,L=SIDE[s](f,a0,b0,a1,b1,y); n=np.cross(u,Y); k=max(1,int((L+g)/(w+g))); p=(L-k*(w+g)+g)/2
        for i in range(k):
            q=o+u*(p+i*(w+g)); face(q,u,w,h,tint,step=3,grime=0); face(q+u*w-n*t,-u,w,h,tint,step=3,grime=0); face(q+u*w,-n,t,h,tint,step=3,grime=0); face(q-n*t,n,t,h,tint,step=3,grime=0); face(q+Y*h,u,w,t,tint,(),PLASTER,3,-n,0)
def tiertower(e,n,deg):            # the Drusion, tallest of the towers (Josephus). Its look and place at the harbour mouth are guesses
    f=Fr(e,n,deg); solid(f,-8,-8,8,8,-3,QY+1.2,KUR,layer=ASHLAR,step=2.4); hall(f,-6.5,-6.5,6.5,6.5,QY+1.2,13.5,[('s',0,2.2,3.4)],[(s,q,.7,1.3,6.5) for s in'nsew' for q in(-3,0,3)]+[(s,q,.7,1.3,10) for s in'nsew' for q in(-3,0,3)],WHITE,roof='flat',par=1.); y=QY+14.7; steps(f,-2,-10.6,2,-8,QY,QY+1.2,'n',KUR)
    for yy in(QY+5.6,y-.5): [cornice(*(lambda o,u,w:(o+Y*yy,u,w))(*SIDE[s](f,-6.5,-6.5,6.5,6.5,0)),1.5,WHITE,dent=True) for s in'nsew']
    a=np.arange(9)*np.pi/4+np.pi/8
    for i in range(8): p,q=[f.P(5*np.cos(t),5*np.sin(t),y) for t in(a[i],a[i+1])]; u=norm((q-p)[None])[0]; w=np.linalg.norm(q-p); face(p,u,w,9.5,WHITE); shutter(p+np.cross(u,Y)*.01,u,(w/2-.35,w/2+.35,4,5.6),.02,WHITE); cornice(p+Y*9,u,w,1.4,WHITE)
    M.lathe(f.P(0,0,y+9.5),[(5,0),(4.9,.02),(3.1,.03),(3.1,.5),(2.9,.6),(2.85,5.8),(3.2,6.1),(3.3,6.5),(0,6.52)],PLASTER,WHITE,28,far=1)
    for i in range(8): t=i*np.pi/4; at=f.P(2.7*np.cos(t),2.7*np.sin(t),y+16); shaft(at,.24,3.2,WHITE)
    M.lathe(f.P(0,0,y+19.2),[(3.,0),(3.15,.15),(3.1,.5),(1.6,1.5),(.25,2.4),(.0,2.6)],PLASTER,WHITE,28,far=1); M.lathe(f.P(0,0,y+16),[(.4,0),(.5,.5),(1.05,1.2),(1.1,1.35),(.9,1.3),(0,1.1)],WOOD,BRONZE,18,far=1); figure(f.P(0,0,y+21.6),np.radians(deg)+np.pi,3.4,BRONZE*1.2,'m1')
def crane(f,a,b,y):     # sheer legs with a drum, for unloading
    top_=f.P(a+3.2,b,y+7.2); [M.beam(f.P(a,b+s*1.4,y),top_,.13,WOOD,WD*1.1,8,.8,far=1) for s in(-1,1)]; M.beam(f.P(a-5,b,y),top_,.03,CLOTH,c(170,146,104),5,far=1); M.beam(top_,top_-Y*4.6,.025,CLOTH,c(170,146,104),5,far=1); M.beam(f.P(a+.2,b-1.3,y+1.),f.P(a+.2,b+1.3,y+1.),.17,WOOD,WD,9); sacks(top_-Y*5.4,3)
def harbour():
    mole(SM,30,-30,(0,3),(3,14),name='s'); mole(NM[::-1],22,-22,(-4,-1.5),(-1.5,8),H=8,tw=17,name='n')
    # round heads and the entrance, open to the north (FACT)
    e=smooth(SM)[-1]; tiertower(e[0]+1,e[1]+8,0); hd=Fr(e[0],e[1],90)
    for x,yy,w in((e[0]+1,e[1],31),(NM[-1][0]+1,NM[-1][1],23)): f=Fr(x,yy,0); solid(f,-3.2,-w,5,w,-3.6,QY,KUR,layer=ASHLAR,step=2.5,grime=0); paving(f,-3.2,-w,5,w,QY+.02,c(216,198,162),(1.1,1.7))
    nt=NM[-1]; f=Fr(nt[0]+3,nt[1]+6,0); solid(f,-6,-6,6,6,-3,QY+.5,KUR,layer=ASHLAR); M.lathe(f.P(0,0,QY+.5),[(5.6,0),(5.7,.4),(5.2,.7),(5.1,15),(5.5,15.5),(5.6,16),(5.2,16.05),(5.2,17),(4.8,17),(4.8,16),(0,16)],PLASTER,WHITE,36,far=1)
    # three colossi on pillars on each side, outside the mouth (Josephus; FACT: two bases of 6 x 6 m were found there). Which figures is a guess
    for i,(x,yy) in enumerate(((e[0]+4,e[1]+40),(e[0]-6,e[1]+53),(e[0]-18,e[1]+64),(nt[0]-1,nt[1]+36),(nt[0]+10,nt[1]+48),(nt[0]+23,nt[1]+57))):
        f=Fr(x,yy,0); solid(f,-3,-3,3,3,-4,1.6,KUR,layer=ASHLAR,step=2); solid(f,-2.4,-2.4,2.4,2.4,1.6,2.2,WHITE)
        for a in(-1.35,1.35):
            for b in(-1.35,1.35): column(f,a,b,2.2,6.4,.42,WHITE,'d')
        solid(f,-2,-2,2,2,8.6,9.5,WHITE,step=3); ceil(f,-2,-2,2,2,8.6,WHITE,PLASTER,3,1); [cornice(*(lambda o,u,w:(o,u,w))(*SIDE[s](f,-2,-2,2,2,9.2)),.9,WHITE) for s in'nsew']; figure(f.P(0,0,9.5),np.pi if i<9 else 0,5.4,BRONZE if i%3 else MARB,('m3','m1','m2')[i%3])
    # the inner basin, cut into the old haven of Straton's Tower: quays along the whole edge
    a0,b0,a1,b1=BAS; q=QY; T=TEM; S_=c(218,200,164)
    paving(T,a1,b0-14,-61,b1+14,q+.03,S_,(.95,1.5)); paving(T,a0,b0-14,a1,b0,q+.03,S_,(1,1.5)); paving(T,a0,b1,a1,b1+14,q+.03,S_,(1,1.5)); paving(T,a0-14,b0-10,a0,72,q+.03,S_,(1,1.5)); paving(T,a0-14,104,a0,b1+14,q+.03,S_,(1,1.5))
    for o,u,w in((T.P(a1,b1,-3.6),-T.B,b1-b0),(T.P(a0,b0,-3.6),T.B,72-b0),(T.P(a0,104,-3.6),T.B,b1-104),(T.P(a1,b0,-3.6),-T.A,a1-a0),(T.P(a0,b1,-3.6),T.A,a1-a0),(T.P(a0-14,104,-3.6),T.A,14),(T.P(a0,72,-3.6),-T.A,14)): face(o,u,w,2.,KURD,layer=ASHLAR,grime=0,step=3); ashlar(o+Y*2,u,w,q+1.64,KUR,.62,(1.1,1.9),bev=.03)
    for o,u,w in((T.P(a0-14,72,-1.5),-T.B,82),(T.P(a0-14,b1+14,-1.5),-T.B,50)): ashlar(o,u,w,q+1.53,KUR,.62,(1.1,1.9),bev=.03)
    for b in np.arange(b0+6,b1-4,9): solid(T,a1+.6,b-.3,a1+1.2,b+.3,q,q+.6,KUR,layer=ASHLAR,step=2)
    for b in(8,52,118): crane(T,a1+2.2,b,q); 
    for b in np.arange(b0+2,b1,7.5): x=R.random(); (pile(T,a1+5,b,q,4,7) if x<.35 else sacks(T.P(a1+5,b,q),6) if x<.6 else (crate(T,a1+5,b,q,1.2,.9,.9),crate(T,a1+4.6,b+1.6,q,1,.8,.7))); group(T,a1+r(9,14),b+3,int(r(2,4.9)),'sailor') if R.random()<.75 else 0; [(coil(T.P(a1+r(1.6,2.6),b+r(1,6),q+.04),r(.25,.4)) if z<.3 else clutter(T,a1+r(4,7.5),b+r(2,7),q+.03) if z<.75 else [M.beam(T.P(a1+3+.17*i,b+2,q+.12+.0*i),T.P(a1+3+.17*i,b+6.5,q+.12),.08,WOOD,WD*r(.9,1.3),7,.9,far=3) for i in range(5)]) for z in R.random(4)]
    # FACT: a store building 45 x 20 m north of the inner basin, rooms on both sides of a passage
    store(TEM,a0+44,b1+15,45,20)
    kit('quay',T,a1+8,38); kit('mouth',T,a0+2,88)
    # ships: at the quays and on the way in
    for a,b,t,L,k in((a1-4.6,22,0,24,'m'),(a1-4.2,66,180,21,'m'),(a1-2.6,96,0,11,'f'),(a1-2.6,110,0,10,'f'),(a1-4.4,b1-14,0,19,'m'),(a0+4.6,10,180,22,'m'),(a0+2.6,40,0,10,'f'),(a0+34,b0+4.4,90,20,'m')): e=T.en(a,b); ship(e[0],e[1],np.radians(31+t),L,k)
    P_=smooth(SM,2.)
    for i,L,k in((106,26,'m'),(133,22,'m'),(160,30,'m'),(182,12,'f'),(212,25,'m'),(246,20,'m'),(262,11,'f'),(300,24,'m'),(330,28,'m')):
        if i<len(P_)-1: t=P_[i+1]-P_[i-1]; t/=np.hypot(*t); rt=np.array([t[1],-t[0]]); e=P_[i]+rt*(30+L*(.155 if k=='m' else .15)); ship(e[0],e[1],np.arctan2(t[0],t[1])+(np.pi if i%2 else 0),L,k)
    for e,n,t,L,k in((-330,330,1.2,12,'f'),(-280,420,2.4,11,'f'),(-395,455,-1.,13,'f'),(-420,360,.5,27,'m'),(-452,640,2.7,24,'m')): ship(e,n,t,L,k)
def store(f,a0,b0,W_=45,D=20):
    y=max(gy(f,a0+W_/2,b0+D/2),QY)+.1; k=6; w=W_/k; h=4.6; 
    for i in range(k):
        for s in(0,1): bb=(b0,b0+8.2) if s==0 else (b0+D-8.2,b0+D); hall(f,a0+i*w,bb[0],a0+(i+1)*w,bb[1],y,h,[('n' if s==0 else 's',a0+(i+.5)*w,2.,3.)],[('s' if s==0 else 'n',a0+(i+.5)*w,.9,.6,3.4)],STUC,roof='none'); [pile(f,a0+i*w+r(1,3),bb[0]+r(1.2,3),y,5,6)] if R.random()<.7 else sacks(f.P(a0+(i+.5)*w,bb[0]+3,y),7)
    flat(f,a0,b0+8.2,a0+W_,b0+D-8.2,y+.02,c(200,184,150),PAVE); [top(f,a0,*(b0+q for q in p[:1]),a0+W_,b0+p[1],y+h,'tile',STUC,2.3) for p in((0,8.2),(D-8.2,D))]
# =============================================================================================== temple of Rome and Augustus
def temple():
    T=TEM; y=PLAT; W0=WHITE
    # FACT: platform 90 x 100 m, 11.5 m above the sea; between two wings, 85 m apart, a plaza 21 m deep towards the harbour
    lo=lambda a,b:min(QY,gy(T,a,b))-.5
    for s,q in(('s',(-61,-50,50,-50)),('n',(-61,50,50,50)),('e',(50,-50,50,50))): o,u,w=SIDE[s](T,q[0],q[1],q[2],q[3],0); g=min(float(ground(*(lambda p:(p[0],-p[2]))(o+u*x))) for x in np.linspace(0,w,12))-.6; g=min(g,QY-.3) if s!='e' else g; ashlar(o+Y*g,u,w,y-g,WHITE*[.98,.96,.92],.82,(1.4,2.3),bev=.03,proud=.02); cornice(o+Y*(y-.3),u,w,1.1,W0)
    for b0,b1 in((-50,-42.5),(42.5,50)):
        ashlar(T.P(-61,b1,QY-.3),-T.B,b1-b0,y-QY+.3,WHITE*[.98,.96,.92],.82,(1.4,2.3),bev=.03,proud=.02); cornice(T.P(-61,b1,y-.3),-T.B,b1-b0,1.1,W0)
        o,u=(T.P(-40,b1,QY-.3),-T.A) if b0<0 else (T.P(-61,b0,QY-.3),T.A); ashlar(o,u,21,y-QY+.3,WHITE*[.98,.96,.92],.82,(1.4,2.3),bev=.03,proud=.02); cornice(o+Y*(y-QY),u,21,1.1,W0)
    for s in(-1,1):      # vaults under the platform, opening on the plaza
        for i in range(5): b=10+i*6.5; o=T.P(-40,(b+6.5 if s>0 else -b),QY); arch(o,-T.B,6.5,y-QY,4.3,3.2,9,WHITE*.97,ASHLAR,'plain',STUC*.8); flat(T,-40,*( (b,-31,b+6.5) if s>0 else (-b-6.5,-31,-b)),QY+.03,c(200,184,150),PAVE); [pile(T,-36,s*(b+3.2)-1,QY,5,5)] if R.random()<.5 else 0
    cornice(T.P(-40,42.5,y-.3),-T.B,85,1.1,W0); paving(T,-61,-42.5,-40,-10.2,QY+.03,c(220,206,174),(1,1.5)); paving(T,-61,10.2,-40,42.5,QY+.03,c(220,206,174),(1,1.5))
    steps(T,-60.5,-10,-40,10,QY,y,'e',c(228,214,184),.19)          # FACT: the stair was 20 m wide
    paving(T,-40,-50,50,50,y,c(224,210,178),(1.15,1.8)); [paving(T,-61,b0,-40,b1,y,c(224,210,178),(1.1,1.8)) for b0,b1 in((-50,-42.5),(42.5,50))]
    P0=WHITE*.97
    for q in((-40,42.5,-39.5,10.3),(-40,-42.5,-39.5,-10.3),(-61,-50,50,-49.5),(-61,49.5,50,50),(49.5,-50,50,-6),(49.5,6,50,50),(-61,-50,-60.5,-42.5),(-61,42.5,-60.5,50),(-61,-43,-40,-42.5),(-61,42.5,-40,43)):
        a0,a1=sorted(q[::2]); b0,b1=sorted(q[1::2]); 
        if q[1] in(-50,49.5) and q[3] in(-49.5,50) and q[2]==50 and q[1]==-50: solid(T,-61,-50,-3,-49.5,y,y+1,P0); solid(T,3,-50,50,-49.5,y,y+1,P0); continue
        solid(T,a0,b0,a1,b1,y,y+1.,P0)
    g=gy(T,0,-64); steps(T,-3,-50-(y-g)*1.55,3,-50,g,y,'n',c(222,206,172)); g=gy(T,58,0); steps(T,50,-6,50+(y-g)*1.7+.4,6,g,y,'w',c(222,206,172))      # FACT: a southern stair 6 m wide; the eastern one is a guess
    solid(T,-75.5,-10,-66,10,QY,QY+1.3,W0); [cornice(*(lambda o,u,w:(o+Y*(QY+1.05),u,w))(*SIDE[s](T,-75.5,-10,-66,10,0)),.8,W0) for s in'nsew']; solid(T,-72.5,-6,-69,6,QY+1.3,QY+2.5,W0); steps(T,-66,-3,-64.6,3,QY,QY+1.3,'w',W0,.22)        # FACT: foundation 9.4 x 20 m on the axis, by the harbour
    # the temple: FACT 46.2 x 28.5 m, podium about 4.2 m, order about 22 m (rebuilt from fragments), stuccoed sandstone, no marble
    a,b=23.1,14.25; ph=4.2; yp=y+ph; [ashlar(*(lambda o,u,w:(o,u,w))(*SIDE[s](T,-a,-b,a,b,y)),ph-.0,WHITE,.7,(1.3,2.),bev=.02) for s in'nse']; [cornice(*(lambda o,u,w:(o+Y*z_,u,w))(*SIDE[s](T,-a,-b,a,b,y)),k_,W0) for s in'nse' for z_,k_ in((0,1.3),(ph-.5,1.3))]
    paving(T,-a,-b,a,b,yp,W0*.97,(1.2,1.8)); steps(T,-a-7.2,-b+1.6,-a,b-1.6,y,yp,'e',W0*.98,.2); [solid(T,-a-7.2,q0,-a+.0,q1,y,yp,W0) for q0,q1 in((-b,-b+1.6),(b-1.6,b))]
    rad=1.0; ch=19.9; BB=rng(-b+1.55,b-1.55,6); AA=rng(-a+1.55,a-1.55,9); C_=WHITE
    for i,x in enumerate(AA):
        for j,z in enumerate(BB):
            if i in(0,8) or j in(0,5) or (i==1 and False): column(T,x,z,yp,ch,rad,C_,'c',24)
    yt=yp+ch; k=.9; ring=lambda e,z0,z1,t:[solid(T,*q,z0,z1,t,step=3,grime=0) for q in((AA[0]-e,BB[0]-e,AA[8]+e,BB[0]+k),(AA[0]-e,BB[5]-k,AA[8]+e,BB[5]+e),(AA[0]-e,BB[0]+k,AA[0]+k,BB[5]-k),(AA[8]-k,BB[0]+k,AA[8]+e,BB[5]-k))]
    ring(.9,yt,yt+.62,W0); ring(.97,yt+.62,yt+1.3,W0); ring(1.04,yt+1.3,yt+1.9,W0); ring(.92,yt+1.9,yt+3.3,c(206,196,176)); ceil(T,AA[0]-.9,BB[0]-.9,AA[8]+.9,BB[5]+.9,yt+.0,W0*.9,PLASTER,3,1)
    for s in'nsew':
        o,u,w=SIDE[s](T,AA[0]-1.04,BB[0]-1.04,AA[8]+1.04,BB[5]+1.04,yt+3.3); cornice(o,u,w,2.6,W0,dent=True)
        if s in'ew':      # letters of gilded bronze on the front are likely, their words unknown; wreaths and garlands on the frieze
            pass
        n_=np.cross(u,Y); m=int(w/2.6)
        for i in range(m):   # garlands
            q=[o+u*(w*(i+t_)/m)+n_*-.06-Y*(.45+.62*np.sin(np.pi*t_)) for t_ in np.linspace(0,1,7)]; [M.beam(q[z],q[z+1],.075+.04*np.sin(np.pi*(z+.5)/6),PLASTER,W0*1.02,6,far=1) for z in range(6)]; M.lathe(o+u*(w*i/m)+n_*-.1-Y*.45,[(.0,-.17),(.17,0),(.0,.17)],PLASTER,W0,8,far=1)
    yc=yt+3.3+.92; q=(AA[0]-1.5,BB[0]-1.5,AA[8]+1.5,BB[5]+1.5); gable(T,*q,yc,5.6,'a',eave=.0,wall=W0)
    for a_,u,sg in((q[0],-T.B,1),(q[2],T.B,-1)):   # raking cornices, and a wreath and shield in the gable
        o=T.P(a_,(q[3] if sg>0 else q[1]),yc); w=q[3]-q[1]; n_=np.cross(u,Y); p,m_,z=o,o+u*w/2+Y*5.6,o+u*w
        for A_,B_ in((p,m_),(m_,z)): d=norm((B_-A_)[None])[0]; L=np.linalg.norm(B_-A_); up=np.cross(n_,d); M.box(A_-up*.15-n_*.4,d*L,up*.55,n_*.95,PLASTER,W0,.03,1)
        M.lathe(o+u*w/2+Y*2.2,[(1.25,0),(1.3,.12),(1.05,.2),(.95,.12),(.3,.25),(0,.32)],PLASTER,BRONZE*1.5,26,np.stack([u,n_,np.cross(u,n_)],1),far=1)
        for x_,yy,H in((0,.2,1.7),(w/2,5.8,2.6),(w,.2,1.7)): figure(o+u*x_+Y*yy-n_*.3,np.arctan2(n_[0],n_[2]),H,BRONZE*1.4,'m1')
    hall(T,-10.6,-7.4,18.6,7.4,yp,ch-.4,[('w',0,5.2,11.)],(),W0,OCH*.98,'none',.95,PAVE,c(214,202,176),dado=RED,ceiling=False); ceil(T,-10,-7,18,7,yp+ch-.45,WD); cella(T,yp)
    kit('temple',T,-26,0); kit('altar',T,-62,14); [group(T,r(-36,-32),r(-30,30),3) for _ in range(5)]; [group(T,r(-58,-44),r(12,38)*s,3) for s in(-1,1) for _ in(0,1)]
def cella(T,yp):     # Josephus: a Caesar modelled on Zeus of Olympia, a Rome modelled on Hera of Argos: both seated
    for b,nm in((3.2,'m3'),(-3.2,'m1')):
        solid(T,11,b-2.5,17,b+2.5,yp,yp+1.8,WHITE*.95); cornice(T.P(11,b+2.5,yp+1.5),-T.B,5,.8,WHITE); solid(T,14.2,b-1.9,16.6,b+1.9,yp+1.8,yp+4.6,OCH); solid(T,15.8,b-1.9,16.6,b+1.9,yp+4.6,yp+8,OCH); figure(T.P(14.1,b,yp+1.9),np.arctan2(-T.A[0],-T.A[2]),9.4,MARB,nm,True)
# =============================================================================================== the governor's palace on the cape
def palace():
    F=PAL; y=UPY; T_=WHITE; X0,X1,Z0,Z1=-32.5,32.5,-21,21
    # FACT: upper court 65 x 42 m; wings north and south, entrance block 45 x 22 m on the east. Room plans are guesses
    paving(F,X0+5,Z0+5,X1-5,Z1-5,y,c(216,200,164),(1.1,1.6)); 
    for q in((X0,Z0,X1,Z0+5),(X0,Z1-5,X1,Z1),(X0,Z0+5,X0+5,Z1-5),(X1-5,Z0+5,X1,Z1-5)): flat(F,*q,y+.16,c(210,196,168),PAVE,1.5)
    for s in'nsew': o,u,w=SIDE[s](F,X0+5,Z0+5,X1-5,Z1-5,y-.1); face(o+u*w,-u,w,.28,KUR,layer=PAVE,grime=0)
    a_=rng(X0+5.4,X1-5.4,17); b_=rng(Z0+5.4,Z1-5.4,10); h=5.0
    for z in(Z0+5.4,Z1-5.4): colonnade(F,[(x,z) for x in a_],y+.16,h,.36,T_,'d',dado=RED)
    for x in(X0+5.4,X1-5.4): colonnade(F,[(x,z) for z in b_],y+.16,h,.36,T_,'d',dado=RED,ends=False)
    yr=y+.16+h+.8
    for q,ax in(((X0,Z0,X1,Z0+5.9),'s'),((X0,Z1-5.9,X1,Z1),'n'),((X0,Z0+5.9,X0+5.9,Z1-5.9),'w'),((X1-5.9,Z0+5.9,X1,Z1-5.9),'e')):   # lean-to tiled roofs of the porticoes
        o,u,w=dict(s=(F.P(X1,Z0+6.2,yr),-F.A,65),n=(F.P(X0,Z1-6.2,yr),F.A,65),w=(F.P(X0+6.2,Z0,yr),F.B,42),e=(F.P(X1-6.2,Z1,yr),-F.B,42))[ax]; n_=np.cross(u,Y); v=norm((-n_*6.2+Y*1.5)[None])[0]; tiles(o,u,w,v,6.35,TILE,1); ceil(F,*q,yr+.02,WD,far=1)
    H2=8.2; W1=[('s',x,1.5,2.7) for x in(-26,-13,0)]
    def wing(cells,b0,b1,s,h=H2):
        for (p,q,dw) in cells: hall(F,p,b0,q,b1,y+.16,h,[(s,(p+q)/2,dw,3.2)],[(dict(n='s',s='n')[s],(p+q)/2+o_,.9,1.3,3.6) for o_ in(-2.,2.) if q-p>7]+[(s,(p+q)/2+o_,.8,1.1,6.9) for o_ in(-2.,2.) if q-p>7],T_,pick([OCH,WHITE,ROSE,c(222,206,170)]),'none',dado=pick([RED,BLUE,c(90,40,34),c(60,84,70)]))
        top(F,cells[0][0],b0,cells[-1][1],b1,y+.16+h,'tile',T_,2.6)
    wing([(-32.5,-23,1.6),(-23,-12,2.),(-12,-3,1.4),(-3,8,1.6)],Z1,Z1+11,'s'); wing([(-24,-14,1.5),(-14,-2,1.5),(-2,14,3.2),(14,24,1.5),(24,32.5,1.5)],Z0-13,Z0,'n',9.4)
    # the great hall looks on the court; in front of it the judgement seat, a stone platform (a platform was found in the court; this shape is a guess)
    ba,bb=0,-8; solid(F,ba-4,bb-3,ba+4,bb+3,y,y+1.15,T_*.97); [cornice(*(lambda o,u,w:(o+Y*.9,u,w))(*SIDE[s](F,ba-4,bb-3,ba+4,bb+3,y)),.7,T_) for s in'nsew']; steps(F,ba-1.6,bb+3,ba+1.6,bb+5.,y,y+1.15,'s',T_,.19); solid(F,ba-.7,bb-2,ba+.7,bb-1.1,y+1.15,y+1.65,c(120,60,44),layer=WOOD); solid(F,ba-.7,bb-2,ba+.7,bb-1.85,y+1.65,y+2.6,c(120,60,44),layer=WOOD)
    kit('bema',F,0,2); kit('court',F,8,6)
    # entrance block: a gate hall between guard rooms
    a0,a1=X1,X1+22; [hall(F,a0,p,a1 if k else a0+11,q,y+.16,7.4,[(s,d,w,2.6)],[('e',(p+q)/2,.8,1.1,4)],T_,roof='tile') for p,q,s,d,w,k in((-22.5,-13,'w',-17,1.3,1),(13,22.5,'w',17,1.3,1),(-13,-4,'w',-8,1.3,1),(4,13,'w',8,1.3,1))]
    o=F.P(a1,-4,y+.16); arch(o,F.B,8,8.6,4.6,4.2,1.4,T_,PLASTER,None); o=F.P(a0,4,y+.16); arch(o,-F.B,8,8.6,4.6,4.2,1.4,T_,PLASTER,None); flat(F,a0,-4,a1+2,4,y+.17,c(212,198,168),PAVE); top(F,a0,-4,a1,4,y+8.76,'tile',T_,1.6,'a'); ceil(F,a0,-4,a1,4,y+8.7,WD,far=1); g=gy(F,a1+6,0); steps(F,a1+2,-5,a1+2+max(.8,abs(g-y)*1.8),5,min(g,y)-.02,y+.16,'w',T_) if g<y else 0; kit('palace_gate',F,a1+6,0)
    wl=[(X0,Z0,X0+0,Z1)]
    # west side of the court: a passage and stairs down to the lower palace
    o=F.P(X0,Z1,y-3); face(o,-F.B,42,3+h+2.2,T_,[(17.6,24.4,3.1,8)]); face(F.P(X0+.5,Z0,y),F.B,42,h+2.2,OCH,[(17.6,24.4,.1,5)]); [face(F.P(X0+(0 if s>0 else .5),s*3.4,y),F.A*s,.5,5,T_,grime=0) for s in(-1,1)]; face(F.P(X0+.5,3.4,y+5),-F.B,6.8,.5,T_,(),PLASTER,2,-F.A,0); flat(F,X0-.2,-3.4,X0+.6,3.4,y+.17,T_,PAVE); steps(F,X0-6,-3.4,X0,3.4,LPY,y+.16,'e',T_,.2)
    # FACT: lower palace about 80 x 55 m round a rock-cut pool of 35 x 18 m with a colonnade and planting pits
    L0,L1,M0,M1=-112.5,-38.5,-27,27; yl=LPY; [ashlar(*(lambda o,u,w:(o-Y*4.6,u,w))(*SIDE[s](F,L0,M0,X0,M1,yl)),4.6,KUR,.7,(1.3,2.2),bev=.03) for s in'nsw']; pc=-74.; p0,p1,r0,r1=pc-17.5,pc+17.5,-9,9
    for q in((L0,M0,X0,r0-0),(L0,r1,X0,M1),(L0,r0,p0,r1),(p1,r0,X0,r1)): flat(F,*q,yl,c(214,200,170),PAVE,1.6)
    for s in'nsew': o,u,w=SIDE[s](F,p0,r0,p1,r1,yl-2.6); face(o+u*w,-u,w,2.62,KURD*1.05,layer=RUBBLE,grime=0)
    flat(F,p0,r0,p1,r1,yl-2.6,KURD,RUBBLE,3); WATER.append(dict(name='pool',poly=[[round(float(q[0]),2),round(float(-q[1]),2)] for q in(F.en(p0,r0),F.en(p1,r0),F.en(p1,r1),F.en(p0,r1))],y=round(yl-.55,2))); solid(F,pc-1.4,-1.4,pc+1.4,1.4,yl-2.6,yl+.1,WHITE); figure(F.P(pc,0,yl+.1),-1.2,2.5,MARB,'m2')
    aa=rng(p0-2.2,p1+2.2,14); bb=rng(r0-2.2,r1+2.2,8)
    for z in(bb[0],bb[-1]): colonnade(F,[(x,z) for x in aa],yl,4.8,.34,T_,'c')
    for x in(aa[0],aa[-1]): colonnade(F,[(x,z) for z in bb],yl,4.8,.34,T_,'c',ends=False)
    for i in range(13):     # planting pits between the columns
        for z in(bb[0]+.0,bb[-1]): x=(aa[i]+aa[i+1])/2; solid(F,x-.5,z-.35,x+.5,z+.35,yl,yl+.32,T_); flat(F,x-.4,z-.25,x+.4,z+.25,yl+.33,c(92,70,50),EARTH); shrub(F.P(x,z,yl+.35),r(.35,.55))
    yr=yl+4.8+.75
    for ax,(o,u,w,dp) in dict(s=(F.P(aa[-1]+.6,bb[0]+.6,yr),-F.A,aa[-1]-aa[0]+1.2,16),n=(F.P(aa[0]-.6,bb[-1]-.6,yr),F.A,aa[-1]-aa[0]+1.2,16)).items(): n_=np.cross(u,Y); v=norm((-n_*5+Y*1.1)[None])[0]; tiles(o,u,w,v,5.1,TILE,1); g_=o-n_*5; M.sheet(np.stack([np.stack([o,o+u*w]),np.stack([g_,g_+u*w])]),WOOD,WD,far=1); M.sheet(np.stack([np.stack([o,o+u*w]),np.stack([g_,g_+u*w])]),WOOD,WD,far=1,flip=True)
    for z0,z1,s in((M0,-15.6,'n'),(15.6,M1,'s')):
        x=L0+2; k=0
        while x<X0-8: w=pick([7.5,9.,11.]); w=min(w,X0-7-x); hall(F,x,z0,x+w,z1,yl,6.6,[(s,x+w/2,1.5,2.7)],[(dict(n='s',s='n')[s],x+w/2,1.2,1.4,2.6)],T_,pick([OCH,ROSE,WHITE,c(150,58,42),c(210,196,170)]),'none',dado=pick([RED,BLUE,c(60,84,70),c(60,50,46)])); x+=w; k+=1
        top(F,L0+2,z0,x,z1,yl+6.6,'flat',T_)
    # dining hall on the east, open to the pool through columns (FACT: a hall with a mosaic floor stood there)
    hall(F,p1+6.4,-10,X0-6.6,10,yl,7.6,[('w',0,6.,5)],[('n',(p1+X0)/2,1.2,1.6,3),('s',(p1+X0)/2,1.2,1.6,3)],T_,c(214,186,140),'tile',dado=RED); mosaic(F,p1+7.4,-9,X0-7.6,9,yl+.03)
    colonnade(F,[(L0+1.4,z) for z in rng(-14,14,9)],yl,4.6,.36,T_,'c'); kit('pool',F,-74,-13); kit('lower',F,p1+4,0)
    [group(F,r(-24,24),r(-13,13),3,'local') for _ in range(4)]; [who(F,X1+20,s*3.4,1,0,'idle','soldier') for s in(-1,1)]; [who(F,q,-3.5,0,1,'idle','soldier') for q in(-5.5,5.5)]
def shrub(at,q,tint=None,n=70):
     D=norm(R.normal(size=(n,3))); P=at+Y*q*.7+D*q*(R.random((n,1))**.4)*[1,.85,1]; e=norm(np.cross(D,R.normal(size=(n,3)))); f=np.cross(D,e); l=.09*q*2*(.7+R.random((n,1))*.7); v=np.stack([P-e*l*.55,P+f*l*1.2,P+e*l*.55,P-f*l*.8],1); T=(c(84,104,58) if tint is None else tint)*(.7+R.random((n,1,1))*.6)*np.ones((n,4,3)); i=np.arange(n)[:,None]*4; M.add(v.reshape(-1,3),np.repeat(norm(D+Y*.3)[:,None],4,1).reshape(-1,3),np.tile([[0,0],[.5,1],[1,0],[.5,0]],(n,1)),LEAF,T.reshape(-1,3),np.concatenate([i+[0,2,1],i+[0,3,2],i+[0,1,2],i+[0,2,3]]),1)
def mosaic(f,a0,b0,a1,b1,y,z=.33):     # coloured floor of small squares: a border and a field of lozenges
    na,nb=int((a1-a0)/z),int((b1-b0)/z); A,B=np.meshgrid(np.arange(na),np.arange(nb)); d=np.minimum(np.minimum(A,na-1-A),np.minimum(B,nb-1-B)); C=np.where(d[...,None]<2,RED,np.where(d[...,None]==3,DARK*2.2,np.where((((A+B)//3)%2==((A-B)//3)%2)[...,None],WHITE,np.where(((A//6+B//6)%2==0)[...,None],OCH,BLUE)))); n=np.cross(f.B,f.A)*-1
    q=np.stack([f.P(a0,b0,y)+(A+i)[...,None]*z*f.A+(B+j)[...,None]*z*f.B for i,j in((0,0),(1,0),(1,1),(0,1))],2).reshape(-1,3); k=np.arange(na*nb)[:,None]*4; M.add(q,np.repeat(Y[None],len(q),0),q[:,[0,2]]/SC[PAVE],PAVE,np.repeat(C.reshape(-1,3),4,0),np.concatenate([k+[0,1,2],k+[0,2,3]]))
# =============================================================================================== the hippodrome by the sea
def circus():
    F=HIP; y=AY; k=12; rd=.7; ri=.4; ph=1.1; c0=(-HW/2,HB0+HW/2); R0=HW/2
    # FACT: track 301 x 50.3 m, seats on the east and south only, tribunal in the middle of the east side, wall 4.5 m wide by the sea; five gates on each side of a wide one
    flat(F,-HW,HB0+R0,0,HB1,y+.06,SAND,EARTH,2.5); an=np.linspace(np.pi,2*np.pi,33); G=np.stack([F.P(c0[0]+R0*np.cos(t)*q,c0[1]+R0*np.sin(t)*q,y+.06) for q in(0.,.5,1.) for t in an]).reshape(3,33,3); M.sheet(G,EARTH,SAND,flip=False if np.cross(G[1,1]-G[1,0],G[2,0]-G[1,0])[1]>0 else True)
    PC=[RED,OCH,c(92,44,36),OCH*1.05]; b0,b1=c0[1],HB1-14
    def bank(p0,p1,trib=None):
        o=F.P(0,p0,y); L=p1-p0; 
        for i,q in enumerate(np.arange(0,L,3.)): w=min(3.,L-q); face(F.P(0,p0+q+w,y),-F.B,w,ph,PC[i%2],step=3,grime=.1); face(F.P(-.01,p0+q+w,y+.85),-F.B,w,.12,DARK*2.5 if i%2 else WHITE,step=3,grime=0)
        for i in range(k):
            a=i*rd; h=y+ph+(i+1)*ri; m=F.P(a,p1,h-ri); t_=tone(WHITE*.95,.03); face(m,-F.B,L,ri,t_*.93,step=3,grime=0); flat(F,a,p0,a+rd,p1,h,t_,PLASTER,3)
        h=y+ph+k*ri; flat(F,k*rd,p0,9.25,p1,h,c(222,206,174),PAVE,2); solid(F,8.85,p0,9.25,p1,h,h+1,WHITE*.96,step=3); g=y-1; face(F.P(9.25,p0,g),F.B,L,h-g,WHITE*.95,step=2.2)
        for q in np.arange(p0+6,p1-3,14):      # small stairs between the wedges
            for i in range(k): solid(F,i*rd+.35,q-.45,i*rd+rd,q+.45,y+ph+i*ri,y+ph+i*ri+.2+0*ri,WHITE*.9,step=2,sides='wns') if False else flat(F,i*rd,q-.45,(i+1)*rd,q+.45,y+ph+(i+1)*ri+.012,WHITE*.8,PAVE,2)
    mid=(b0+b1)/2; bank(b0,mid-6); bank(mid+6,b1)
    h=y+ph+k*ri; solid(F,-.2,mid-6,9.25,mid+6,y-1,h-1.2,WHITE*.97); cornice(F.P(-.2,mid+6,h-1.5),-F.B,12,.9,WHITE); solid(F,-.2,mid-6,.2,mid+6,h-1.2,h-.3,WHITE); solid(F,3,mid-1,4,mid+1,h-1.2,h-.5,RED,layer=WOOD); [column(F,.8,mid+q,h-1.2,4.2,.22,WHITE) for q in(-5.4,-1.8,1.8,5.4)]; [column(F,8.4,mid+q,h-1.2,4.2,.22,WHITE) for q in(-5.4,5.4)]; M.sheet(np.array([[F.P(a,mid+b,h+3.1-(.3 if a>4 and a<6 else 0)) for a in(.4,4.6,8.8)] for b in(-5.8,0,5.8)]),CLOTH,RED,two=True); steps(F,9.25,mid-1.5,9.25+(h-1.2-gy(F,16,mid))*1.6,mid+1.5,gy(F,16,mid),h-1.2,'w',WHITE); kit('tribunal',F,2,mid)
    an=np.linspace(np.pi,2*np.pi,49)
    def ringw(r0,r1,y0,y1,t,up): 
        G=np.stack([[F.P(c0[0]+q*np.cos(a),c0[1]+q*np.sin(a),z) for a in an] for q,z in((r0,y0),(r1,y1))]); d=np.cross(G[0,1]-G[0,0],G[1,0]-G[0,0]); want=Y if up else (F.P(c0[0],c0[1],0)-F.P(c0[0]+r0*np.cos(an[0]),c0[1]+r0*np.sin(an[0]),0)); M.sheet(G,PLASTER if not up else PLASTER,t,flip=(d@want)<0 if abs(d@want)>1e-9 else False)
    ringw(R0,R0,y,y+ph,RED,False)
    for i in range(k): ringw(R0+i*rd,R0+i*rd,y+ph+i*ri,y+ph+(i+1)*ri,WHITE*.88,False); ringw(R0+i*rd,R0+(i+1)*rd,y+ph+(i+1)*ri,y+ph+(i+1)*ri,WHITE*.95,True)
    ringw(R0+k*rd,R0+9.25,h,h,c(222,206,174),True); G=np.stack([[F.P(c0[0]+(R0+9.25)*np.cos(a),c0[1]+(R0+9.25)*np.sin(a),z) for a in an] for z in(y-1,h+1)]); M.sheet(G,PLASTER,WHITE*.95,flip=(np.cross(G[0,1]-G[0,0],G[1,0]-G[0,0])@(F.P(c0[0],c0[1],0)-G[0,0]))>0); G2=np.stack([[F.P(c0[0]+(R0+8.85)*np.cos(a),c0[1]+(R0+8.85)*np.sin(a),z) for a in an] for z in(h,h+1)]); M.sheet(G2,PLASTER,WHITE*.95,flip=(np.cross(G2[0,1]-G2[0,0],G2[1,0]-G2[0,0])@(F.P(c0[0],c0[1],0)-G2[0,0]))<0); G3=np.stack([G2[1],G[1]]); M.sheet(G3,PLASTER,WHITE,flip=np.cross(G3[0,1]-G3[0,0],G3[1,0]-G3[0,0])[1]<0)
    solid(F,-HW-4.5,HB0+R0,-HW,HB1,-1.5,y+2.6,KUR*1.05,layer=ASHLAR,step=2.2); ashlar(F.P(-HW,HB0+R0,y),F.B,HL-R0,2.6,WHITE*.96,.65,(1.2,2.)); 
    n=11; W_=[4.3]*5+[HW-43]+[4.3]*5; x=-HW
    for i,w in enumerate(W_): arch(F.P(x+w,HB1,y),-F.A,w,5.4,w-1.1,2.6 if i!=5 else 2.7,5.,WHITE,PLASTER,None,rise=1.5) ; arch(F.P(x,HB1-5,y),F.A,w,5.4,w-1.1,2.6,.6,WHITE,PLASTER,None,rise=1.5); g=c(92,50,40); [M.stone(F.P(x+.55+q*(w-1.1)/8,HB1-4.8,y+.1),F.A,Y,-F.B if False else np.cross(F.A,Y),(w-1.1)/8-.03,2.7,.04,WOOD,tone(g,.1),.01,.04) for q in range(8)] if i!=5 else 0; flat(F,x,HB1-5,x+w,HB1,y+.05,SAND*.96,EARTH); x+=w
    top(F,-HW,HB1-5,0,HB1,y+5.4,'flat',WHITE); cornice(F.P(-HW,HB1-5,y+5.1),F.A,HW,.9,WHITE)
    for b in(c0[1]+16,HB1-62):       # turning posts: three cones on a base
        s=1 if b>-100 else -1; solid(F,-HW/2-1.6,b-1.6,-HW/2+1.6,b+1.6,y,y+1.5,WHITE); [M.lathe(F.P(-HW/2+p,b+q,y+1.5),[(.45,0),(.42,.1),(.36,1.6),(.2,3.1),(.12,3.4),(.17,3.5),(0,3.75)],PLASTER,c(196,150,70),14,far=1) for p,q in((-.7,-.6),(.7,-.6),(0,.7))]
    for q in(b0+34,mid-44,mid+44,b1-20): g=gy(F,17,q); steps(F,9.25,q-1.3,9.25+max(2,(h-g)*1.6),q+1.3,g,h,'w',c(218,202,170)); 
    kit('hippodrome',F,-HW/2,HB1-20); kit('seats',F,10.5+7,mid+44)
    for _ in range(26): q=r(b0+6,b1-4); i=int(r(0,k)); who(F,i*rd+.3,q,-1,0,'idle')
# =============================================================================================== the theatre
def theatre():
    F=THE; y=THY; k=30; r0=10.; rd=.74; ri=.4; N_=65; an=np.linspace(-np.pi/2,np.pi/2,N_); C=lambda q,z,an=an:np.stack([F.P(q*np.cos(a),q*np.sin(a),z) for a in an]); ctr=F.P(0,0,0)
    def ringw(p,q,t,up,layer=PLASTER,out=False,an=an):
        G=np.stack([C(*p,an),C(*q,an)]); d=np.cross(G[0,1]-G[0,0],G[1,0]-G[0,0]); w=Y if up else (ctr-G[0,0])*(-1 if out else 1); M.sheet(G,layer,t,flip=d@w<0)
    # FACT: half circle about 88 m across, facing west; floor of the orchestra painted plaster. Rows and heights are guesses
    for i in range(k):
        z=y+.4+i*ri; q=r0+i*rd+(2.2 if i>=15 else 0); ringw((q,z),(q,z+ri),WHITE*.88,False); ringw((q,z+ri),(q+rd,z+ri),WHITE*.95,True)
        for j in range(8): a=-np.pi/2+np.pi*(j+.0)/7; a=np.clip(a,-np.pi/2+.5/q,np.pi/2-.5/q); da=.5/q; ringw((q,z+ri+.012),(q+rd,z+ri+.012),WHITE*.78,True,PAVE,an=np.linspace(a-da,a+da,3))
        if i==14: ringw((q+rd,z+ri),(q+rd+2.2,z+ri),c(216,200,168),True,PAVE)
    ringw((r0,y),(r0,y+.4),WHITE*.9,False); q=r0+k*rd+2.2; z=y+.4+k*ri; ringw((q,z),(q+5,z),c(216,200,168),True,PAVE); 
    for j in range(25): a=-np.pi/2+.06+(np.pi-.12)*j/24; e=F.en((q+.6)*np.cos(a),(q+.6)*np.sin(a)); f=Fr(e[0],e[1],F.deg-np.degrees(a)); column(f,0,0,z,4.2,.3,WHITE)
    ringw((q+.2,z+4.2),(q+.2,z+5),WHITE,False); ringw((q+.2,z+4.2),(q+1.,z+4.2),WHITE,True); G=np.stack([C(q-.1,z+5),C(q+6.,z+6.6)]); M.sheet(G,CLAY,TILE,flip=np.cross(G[0,1]-G[0,0],G[1,0]-G[0,0])[1]<0); M.sheet(G-Y*.05,WOOD,WD,flip=np.cross(G[0,1]-G[0,0],G[1,0]-G[0,0])[1]>0); ringw((q+5,z),(q+5,z+6.4),OCH,False)
    ro=q+5.6; nb=27; da=np.pi/nb
    for j in range(nb):      # outer wall with two rows of arches between half columns
        a=-np.pi/2+j*da; p0,p1=F.P(ro*np.cos(a),ro*np.sin(a),0),F.P(ro*np.cos(a+da),ro*np.sin(a+da),0); u=norm((p1-p0)[None])[0]; w=np.linalg.norm(p1-p0); e=F.en(ro*np.cos(a+da/2),ro*np.sin(a+da/2)); g=float(ground(e[0],e[1])); H1=(z+6.6-g)/2; rr=j in(4,9,13,17,22)
        for v in(0,1): o=p0+Y*(g-.2+v*H1); arch(o,u,w,H1+.2*(1-v),2.6,H1-3.2,3. if not(rr and v==0) else 1.2,WHITE*r(.94,.99),PLASTER,'dark' if not rr or v else 'dark'); cornice(o+Y*(H1-.3),u,w,1.1,WHITE); M.lathe(p0+Y*(g+v*H1),[(.42,0),(.42,.2),(.34,.3),(.3,H1-.9),(.42,H1-.5),(.42,H1-.4)],PLASTER,WHITE,10,far=1)
        if rr and j!=13: pass
    for s in(-1,1): f=F; o=(F.P(0,-ro,y-1),F.P(0,ro,y-1)); prof=[(r0,.5)]+[(r0+i*rd+(2.2 if i>=15 else 0),.4+(i+1)*ri) for i in range(k)]+[(q,z-y),(q+5,z-y),(q+5,z-y+6.5),(ro,z-y+6.5)]; P=np.array([F.P(0,s*a,y+b) for a,b in prof]); B_=np.array([F.P(0,s*a,y-1) for a,b in prof]); G=np.stack([B_,P]); M.sheet(G,PLASTER,WHITE*.92,flip=np.cross(G[0,1]-G[0,0],G[1,0]-G[0,0])@(-F.A)<0)
    # orchestra floor: painted plaster, scales and bands of red, blue and white (FACT: painted and renewed many times; pattern a guess)
    nr,na=22,72
    for i in range(nr):
        p,q_=r0*i/nr,r0*(i+1)/nr; G=[]; 
        for j in range(na): a0,a1=[-np.pi/2+np.pi*(j+v)/na for v in(0,1)]; t=RED if i in(6,14,21) else (BLUE if i in(7,13,20) else (WHITE if (i//2+j//4)%2 else (OCH if (j//4)%3 else ROSE))); P=[F.P(p*np.cos(a0),p*np.sin(a0),y+.03),F.P(q_*np.cos(a0),q_*np.sin(a0),y+.03),F.P(q_*np.cos(a1),q_*np.sin(a1),y+.03),F.P(p*np.cos(a1),p*np.sin(a1),y+.03)]; M.add(P,np.repeat(Y[None],4,0),[(a_[0]/2,a_[2]/2) for a_ in P],PLASTER,tone(t,.04),[(0,1,2),(0,2,3)])
    flat(F,-6,-r0-4,0,r0+4,y+.03,OCH,PLASTER); [flat(F,-6,s*(r0+4) if s>0 else -34,-0.,34 if s>0 else -r0-4,y+.02,c(214,198,164),PAVE) for s in(-1,1)]
    # Herod's stage: a low wooden floor and a painted front of three doors
    solid(F,-12,-20,-6,20,y-.5,y+1.25,OCH); flat(F,-12,-20,-6,20,y+1.27,WD*1.3,WOOD,1.2); [solid(F,-6.05,b-.8,-5.98,b+.8,y+.1,y+1.1,RED if i%2 else BLUE,top=False) for i,b in enumerate(np.arange(-18.5,19,2.2))]; [steps(F,-9.5,s*22.2 if s<0 else 20,-7,-20 if s<0 else 22.2,y,y+1.25,'n' if s<0 else 's',WHITE) for s in(-1,1)]
    hall(F,-18,-20,-12,20,y+1.25,9.2,[('e',0,2.4,4.2),('e',-9.5,1.7,3.4),('e',9.5,1.7,3.4),('w',0,2.,3.)],[('e',b,1.2,1.6,6.2) for b in(-15,-9.5,-4.5,4.5,9.5,15)],WHITE,OCH,'tile'); 
    for i in range(9): b=-19.6+i*39.2/8; solid(F,-18.22,b-.4,-18,b+.4,y-1.2,y+9.6,WHITE,step=3)
    for i in range(8): b=-18.5+i*37/7; column(F,-11.3,b,y+1.25,4.8,.26,WHITE,'c',dado=RED if i%2 else BLUE)
    for i in range(7): b=-18.5+(i+.5)*37/7; face(F.P(-11.9,b-1.7,y+1.35) if i not in(1,3,5) else F.P(-11.9,b-1.7,y+6),F.B,3.4,3.6 if i not in(1,3,5) else .5,[RED,OCH,BLUE,OCH,BLUE,OCH,RED][i],step=2,grime=.05)
    solid(F,-12,-19,-10.9,19,y+6.05,y+6.7,WHITE,step=3); [cornice(F.P(-10.9,-19,y+6.5),F.B,38,.8,WHITE)]; ceil(F,-12,-19,-10.9,19,y+6.05,WHITE,PLASTER,3,1); g=gy(F,-24,0); steps(F,-18-max(1,(y+1.25-g)*1.7),-2,-18,2,g,y+1.25,'e',WHITE); kit('theatre',F,-3,0)
# =============================================================================================== houses, streets and walls
BLOCK=unary_union([TEM.poly(-63,-52,52,52),TEM.poly(-5,-70,5,-50),TEM.poly(50,-8,66,8),TEM.poly(BAS[0]-15,BAS[1]-16,-60,BAS[3]+16),TEM.poly(BAS[0]+42,BAS[3]+10,BAS[0]+92,BAS[3]+38),HIP.poly(-HW-6,HB0-2,24,HB1+6),Point(*THE.o).buffer(47),THE.poly(-40,-36,0,36),PAL.poly(-116,-38,66,36)]); PB=prep(BLOCK)
def free(fr,a0,b0,a1,b1,m=13): 
    if PB.intersects(fr.poly(a0,b0,a1,b1)): return False
    A,B=np.meshgrid(np.linspace(a0,a1,4),np.linspace(b0,b1,4)); e=fr.en(A,B); return float(shore(e[...,0],e[...,1]).min())>m
HP=None      # footprints of the houses, to know which walls face a street
def outer(o,u,w):      # does this wall look at open ground?
    if HP is None: return True
    m=o+u*w/2+np.cross(u,Y)*1.2; return not HP.intersects(Point(m[0],-m[2]))
def house(f,W_,D,kind='c',back=True):      # f: a along the street, b inwards; the street lies to the south (b=0)
    g0=gy(f,W_/2,0); base=min(gy(f,a,b) for a in(0,W_/2,W_) for b in(0,D/2,D))-.4; ytop=max(gy(f,a,0) for a in(0,W_)); t=tone(pick([WHITE,WHITE,STUC,STUC,c(224,208,176),OCH*1.06,ROSE*1.05]),.05); two=R.random()<.55; H1=ytop+3.5+r(0,.3); HF=H1+(3.+r(0,.3) if two else 0); wg=6+r(0,.8); tl=R.random()<.5; cv=pick([.93,.9,.85,.8,.7,.55,.3,0.]); t=t*pick([c(246,236,216),c(236,222,196),c(240,226,206)]); t2=tone(t,.03)
    def side(oo,u,w,h,step=2.4):
        if outer(oo,u,w): g=np.array([float(ground(q[0],-q[2])) for q in(oo,oo+u*w)]).min()-oo[1]; skin(oo,u,w,h,t2,(),cv*r(.85,1.05),soil=max(0,g))
        else: face(oo,u,w,h,t2,step=step)
    # front wing: shops and the house door
    k=max(3,round(W_/4.2)); w=W_/k; iD=int(R.integers(k)) ; H=[]; I=[]
    for i in range(k):
        m=(i+.5)*w; gl=max(gy(f,m-.8,0),gy(f,m+.8,0))+.06-base; shop=i!=iD and R.random()<(.75 if kind=='c' else .2); dw=(2.3 if shop else 1.35); 
        if shop or i==iD: H.append((m-dw/2,m+dw/2,gl,gl+(2.45 if shop else 2.3))); I.append(('shop' if shop else 'door',H[-1],m))
        else: q=gl+1.9; H.append((m-.3,m+.3,q,q+.75)); I.append(('win',H[-1],m))
        if two and R.random()<.85: q=H1-base+1.0; H.append((m-.38,m+.38,q,q+1.05)); I.append(('win',H[-1],m))
    o=f.P(0,0,base); soil=min(gy(f,a,0) for a in(0,W_/2,W_))-base; skin(o,f.A,W_,HF-base,t,H,cv,soil=soil,band=(r(1.1,1.5),pick([RED*1.15,OCH*.85,c(120,130,132),c(176,120,80)])) if cv>.75 and R.random()<.4 else None)
    if two: beams(o,f.A,W_,H1-base-.12,.75)
    if not tl: beams(o,f.A,W_,HF-base-.16,.6)
    for _ in range(int(W_*.45)): a=r(0,W_); (leafy(f.P(a,-.06,gy(f,a,-.06)+.03),-f.B*.6+Y*.8,r(.1,.19),20,WEED) if not any(q[0]-.2<a<q[1]+.2 for q in H) else 0)
    if cv<.8 and R.random()<.4: a=r(.5,W_-.5); leafy(o+f.A*a+Y*r(H1-base-.5,HF-base-.3)-f.B*.1,-f.B-Y*.5,r(.3,.5),120,CAPER)
    for q,h,m in I:
        reveal(o,f.A,h,.35,t,q!='win'); p=o+f.A*h[0]+Y*h[2]
        if q=='win': shutter(o,f.A,h,.35,t); M.box(o+f.A*(h[0]-.08)+Y*(h[2]-.1)+np.cross(f.A,Y)*-.1,f.A*(h[1]-h[0]+.16),Y*.1,np.cross(f.A,Y)*.17,ASHLAR,t*.96,.01)
        elif q=='door': doorleaf(p-np.cross(f.A,Y)*.25,f.A,h[1]-h[0],h[3]-h[2]); [M.box(o+f.A*x+Y*(h[2]-.05)+np.cross(f.A,Y)*.001,f.A*.2,Y*(h[3]-h[2]+.05),np.cross(f.A,Y)*.05,ASHLAR,t,.01,1) for x in(h[0]-.2,h[1])]; M.box(o+f.A*(h[0]-.3)+Y*h[3],f.A*(h[1]-h[0]+.6),Y*.26,np.cross(f.A,Y)*.1,ASHLAR,t,.015,1); M.box(p-Y*.14+f.A*-.1,f.A*(h[1]-h[0]+.2),Y*.15,np.cross(f.A,Y)*.3,PAVE,KUR,.02,1)
        else:
            shop_in(f,h,base,o,t,m); L=h[1]-h[0]+.7; M.box(o+f.A*(h[0]-.35)+Y*h[3],f.A*L,Y*.32,np.cross(f.A,Y)*.05,ASHLAR,kstone(),.015,3)
            for x in(h[0]-.27,h[1]):
                z=h[2]-.05
                while z<h[3]-.05: q=min(r(.4,.75),h[3]-z); q=h[3]-z if h[3]-z-q<.2 else q; M.box(o+f.A*x+Y*z,f.A*.27,Y*(q-.008),np.cross(f.A,Y)*.045,ASHLAR,kstone(),.012,3); z+=q
    free_=[(p1[1]+.35,p2[0]-.35) for p1,p2 in zip([(0,.2)]+[h[:2] for q,h,m in I if q!='win'],[h[:2] for q,h,m in I if q!='win']+[(W_-.2,W_)]) if p2[0]-p1[1]>1.1]
    for p,q in free_:
        for _ in range(int(r(0,3.4))): a=r(p,q); clutter(f,a,-r(.28,.5),gy(f,a,-.4))
    if two and not tl and R.random()<.4: a=r(.4,W_-2); cloth(o-f.B*.05,f.A,HF-base+.82,r(.8,1.5),r(1.1,1.8)) if False else cloth(f.P(a,-.05,HF),f.A,.84,r(.8,1.4),r(1.1,1.7))
    B0=wg; W2=r(4.4,5.6); hs=[H1 if R.random()<.7 else H1+2.8 for _ in range(3)]; s_=lambda *q,**k_:solid(f,*q,**k_)
    for s in'ew': oo,u,w=SIDE[s](f,0,0,W_,wg,base); side(oo,u,w,HF-base)
    cw=lambda b0,b1:None; c0,c1=W2,W_-W2; q0,q1=wg,D-wg
    def inner(oo,u,w,h):       # a wall on the yard with a door and windows
        g=ytop+.05-base; H=[(w/2-.55,w/2+.55,g,g+2.1)]; H+=[(x-.3,x+.3,g+1.1,g+1.9) for x in(w*.2,w*.8) if w>5]; face(oo,u,w,h-base,t2,H,step=2.2); reveal(oo,u,H[0],.25,t2); face(oo+u*H[0][0]+Y*g-np.cross(u,Y)*.25,u,1.1,2.1,WD*.8,(),WOOD,2,grime=0); [face(oo+u*x[0]+Y*x[2]-np.cross(u,Y)*.0+np.cross(u,Y)*.005,u,.6,.8,DARK,(),EARTH,2,grime=0) for x in H[1:]]
    face(f.P(W_,wg,base),-f.A,W_,HF-base,t2,step=2.4) if False else inner(f.P(c1,wg,base),-f.A,c1-c0,HF); 
    if HF>min(hs[0],hs[1]): [face(f.P(b,wg,h_),-f.A,b-a,HF-h_,t2,step=2.4,grime=0) for a,b,h_ in((0,c0,hs[0]),(c1,W_,hs[1])) if HF-h_>.05]
    for (a0,a1,h_,s) in((0,c0,hs[0],'e'),(c1,W_,hs[1],'w')):
        oo,u,w=SIDE['w' if s=='e' else 'e'](f,a0,q0,a1,D,base); side(oo,u,w,h_-base); oo,u,w=SIDE[s](f,a0,q0,a1,q1,base); inner(oo,u,w,h_); 
        if h_>HF: face(f.P(a0,q0,HF),f.A,a1-a0,h_-HF,t2,step=2.4,grime=0)
        if h_>hs[2]: face(f.P(a1,q1,hs[2]),-f.A,a1-a0,h_-hs[2],t2,step=2.4,grime=0)
    inner(f.P(c0,q1,base),f.A,c1-c0,hs[2]); side(f.P(W_,D,base),-f.A,W_,hs[2]-base) if back else 0; [face(*(f.P(W_,q1,base),f.B,wg,hs[2]-base,t2)) if s else face(f.P(0,D,base),-f.B,wg,hs[2]-base,t2) for s in(0,1)] if False else 0
    if hs[2]>min(hs[0],hs[1]): [face(f.P(a,q1,h_),f.A,b-a,hs[2]-h_,t2,step=2.4,grime=0) for a,b,h_ in((0,c0,hs[0]),(c1,W_,hs[1])) if hs[2]-h_>.05]
    if hs[0]<hs[2]: face(f.P(0,D,hs[0]),-f.B,wg,hs[2]-hs[0],t2,step=2.4,grime=0)
    if hs[1]<hs[2]: face(f.P(W_,q1,hs[1]),f.B,wg,hs[2]-hs[1],t2,step=2.4,grime=0)
    top(f,0,0,W_,wg,HF,'tile' if tl else 'flat',t,1.5+r(0,.4)); [top(f,a0,q0,a1,q1,h_,'tile' if tl and R.random()<.6 else 'flat',t2,1.3,'b') for a0,a1,h_ in((0,c0,hs[0]),(c1,W_,hs[1]))]; top(f,0,q1,W_,D,hs[2],'tile' if tl else 'flat',t2,1.6)
    flat(f,c0,q0,c1,q1,ytop,c(206,188,150),EARTH if R.random()<.5 else PAVE,2.5); q=R.random(); m=f.P((c0+c1)/2,(q0+q1)/2,ytop)
    if q<.4: M.lathe(m,[(.75,0),(.75,.55),(.55,.6),(.5,.55),(.48,0)],ASHLAR,KUR,14,far=1); M.lathe(m,[(.5,.05),(0,.06)],EARTH,DARK,12)
    elif q<.75: tree(m,r(3,4.6))
    if not tl: 
        for _ in range(int(r(0,3))): M.lathe(f.P(r(1,W_-1),r(1,wg-1),HF+.03),SJAR,CLAY,pick(TERRA),8,None,1.8)
        if R.random()<.35: a=r(1,W_-5); G=np.stack(np.meshgrid(np.linspace(a,a+3.4,12),np.linspace(0,1,5)),-1); M.sheet(np.stack([f.P(x,wg/2+.07*np.sin(x*6)*z,HF+1.75-z) for x,z in G.reshape(-1,2)]).reshape(5,12,3),CLOTH,pick([WHITE,RED,BLUE,OCH]),two=True); [M.beam(f.P(x,wg/2,HF),f.P(x,wg/2,HF+1.8),.03) for x in(a-.1,a+3.5)]
def tree(at,h):        # a small fruit tree
    ln=np.array([r(-.4,.4),0,r(-.4,.4)]); M.beam(at,at+Y*h*.5+ln,.12,WOOD,c(112,94,74),8,.7,.08,1); tp=at+Y*h*.5+ln
    for i in range(6): a=i*1.05+r(0,.5); d=np.array([np.cos(a)*.8,.7,np.sin(a)*.8]); M.beam(tp,tp+d*h*.3,.05,WOOD,c(112,94,74),5,.5,.05,1); shrub(tp+d*h*.27-Y*h*.1,h*.24,pick([c(92,110,58),c(110,122,70)]),22)
SJAR=[(.08,0),(.16,.16),(.07,.3),(.09,.36),(0,.33)]
def shop_in(f,h,base,o,t,m):
    a0,a1,p,q=h; y=base+p; d=3.4; n=np.cross(f.A,Y); w=a1-a0+.9; x0=a0-.45; 
    flat(f,x0,.35,x0+w,d+.35,y+.01,c(186,168,134),EARTH,2,0); face(f.P(x0,.35+d,y),f.A,w,2.9,t*.9,step=2.2,far=0) ; face(f.P(x0,.35,y),f.B,d,2.9,t*.88,step=2.2,far=0); face(f.P(x0+w,d+.35,y),-f.B,d,2.9,t*.88,step=2.2,far=0); ceil(f,x0,.35,x0+w,d+.35,y+2.9,WD*.8); face(f.P(x0,.36,y+q-p),f.A*1,w,2.9-(q-p),t*.8,step=3,grime=0,far=0) if False else 0; face(o+f.A*a0+Y*p-n*(d+.3),f.A,a1-a0,q-p,DARK*2.4,step=3,grime=0,far=1) if False else 0
    k=R.random(); [M.box(f.P(x0+.1,d+.3-.36,y+z),f.A*(w-.2),Y*.04,np.cross(f.A,Y)*.32,WOOD,WD) for z in(.8,1.4,1.95)]
    for z in(.84,)*int(R.random()<.6): 
        for x in np.arange(x0+.35,x0+w-.3,.55): M.lathe(f.P(x+r(-.06,.06),d+.1,y+z),SJAR,CLAY,pick(TERRA)*r(.85,1.1),6,None,r(.8,1.1)) if R.random()<.75 else 0
    if k<.6: s=a0+.05 if R.random()<.5 else a1-1.3; M.box(f.P(s,.1,y),f.A*1.25,Y*.85,n*.5,PLASTER,t*.95,.02,1) if False else solid(f,s,-.1,s+1.2,.42,y,y+.86,t*.95,step=2); [M.lathe(f.P(s+.25+.3*i,.15,y+.86),pick([SJAR,SJAR,BASK]),CLAY,pick(TERRA),8,None,.9) for i in range(3)]
    e=R.random(); g=gy(f,m,-1.2)
    if e<.62: awning(f,a0-.35,a1+.35,-.03,r(1.5,1.9),y+2.85,pick(LIN) if R.random()<.4 else None)
    if e<.75: s=a0-.5 if R.random()<.5 else a1-.9; table(f,s,s+1.45,-.75,g,.75)
    if e>.3:
        for _ in range(int(r(1,4))): x=pick([a0-.35,a1+.35])+r(-.12,.12); z=f.P(x,-r(.25,.6),gy(f,x,-.4)); clutter(f,x,-r(.3,.6),z[1])
    if R.random()<.3: who(f,m+r(-.5,.5),-.9,0,1,'talk'); 
    if R.random()<.4: who(f,m,.8,0,-1,'idle','seller')
def city(part=0,parts=4):
    global HP
    TILEW[:]=[.6,2.4]; C=CITY; SPECIAL={(-1,5),(2,0),(0,-1)}; L=[]
    for i in range(-2,6):
        for j in range(-6,8):
            if (i,j) in SPECIAL: continue
            x0,y0=i*IW,j*IL; y1=min(y0+IL-ST,BN-6); y0=max(y0,BS+6)
            if y1-y0<14: continue
            k=max(1,round((y1-y0)/pick([14.8,17.8,17.8]))); w=(y1-y0)/k; D=(IW-ST)/2
            for q in range(k):
                for s in(0,1):
                    a0=x0+s*D; b0=y0+q*w
                    if not free(C,a0,b0,a0+D,b0+w): continue
                    if s==0: e=C.en(x0,b0+w); f=Fr(e[0],e[1],C.deg+90)
                    else: e=C.en(x0+2*D,b0); f=Fr(e[0],e[1],C.deg-90)
                    L.append((f,w,D))
    HP=prep(unary_union([f.poly(0,0,w,D) for f,w,D in L]))
    for n,(f,w,D) in enumerate(L):
        if n%parts==part: R.bit_generator.state=np.random.default_rng(5000+n).bit_generator.state; house(f,w,D)
    print('houses',len(L))
def agora():      # FACT (Josephus): Herod built market places; where they lay is not known
    C=CITY; x0,y0=2*IW,0.; x1,y1=x0+59,y0+89; y=gy(C,x0+30,y0+45)+.2; e=C.en(x0+30,y0+45); lo=min(gy(C,a,b) for a in(x0,x1) for b in(y0,y1))-.5; solid(C,x0,y0,x1,y1,lo,y,KUR,top=False,layer=ASHLAR); paving(C,x0,y0,x1,y1,y,c(220,204,170),(1.1,1.6))
    for a in(x0+6.,x1-6.): colonnade(C,[(a,z) for z in rng(y0+7,y1-7,20)],y,4.8,.36,WHITE,'d',dado=RED)
    for a0,a1,s in((x0,x0+6.4,'e'),(x1-6.4,x1,'w')):
        b=y0+6.3; o,u,w=SIDE[s](C,a0,b,a1,y1-6.3,y+5.6); tiles(o+np.cross(u,Y)*.3,u,w,norm((-np.cross(u,Y)*6.6+Y*1.5)[None])[0],6.8,TILE,1); ceil(C,a0,b,a1,y1-6.3,y+5.6,WD,far=1)
        q='w' if s=='e' else 'e'; o,u,w=SIDE[q](C,a0,b,a1,y1-6.3,y); H=[(x,x+2.2,0,3) for x in np.arange(5,w-5,12)]; skin(o-Y*.5,u,w,7.7,c(226,212,184),[(h0,h1,.5,3.5) for h0,h1,_,_ in H],.88,soil=.4,band=(1.5,RED*1.2)); [M.box(o+u*(h0-.4)+Y*3.,u*3.,Y*.42,np.cross(u,Y)*.08,ASHLAR,kstone(),.02,3) for h0,*_ in H]; cornice(o+Y*6.8,u,w,1.1,c(226,212,184)); face(o+u*w-np.cross(u,Y)*.4-Y*.25,-u,w,7.25,OCH,[(w-h[1],w-h[0],.25,3.25) for h in H]); [reveal(o,u,h,.4,WHITE) for h in H]
    for a in(x0+22,x0+37): solid(C,a-.95,y0+44.05,a+.95,y0+45.95,y,y+2.2,c(222,210,184)); solid(C,a-1.1,y0+43.9,a+1.1,y0+46.1,y,y+.35,c(214,198,166)); [cornice(*(lambda o,u,w:(o,u,w))(*SIDE[q_](C,a-.95,y0+44.05,a+.95,y0+45.95,y+1.95)),.6,c(226,214,190)) for q_ in'nsew']; figure(C.P(a,y0+45,y+2.2),np.pi,2.2,BRONZE,'m3')
    rich.YFIX=y; spots=[]
    for _ in range(900):
        if len(spots)>=58: break
        a,b=r(x0+9.5,x1-9.5),r(y0+9,y1-9)
        if abs(b-y0-45)<4 or abs(a-x0-30)<2.2 or any(abs(a-p)<4.1 and abs(b-q)<4.1 for p,q in spots): continue
        spots.append((a,b)); f=Fr(*C.en(a,b),C.deg+pick([0,90,180,270])+r(-5,5)); q=R.random()
        if q<.72:
            awning(f,-1.55,1.55,1.05,2.2,y+2.75,pick(LIN) if R.random()<.4 else None,wall=False); table(f,-1.35,1.35,-.35,y,.8); [clutter(f,x,r(.3,.9),y) for x in(-1.2,-.5,.4,1.2) if R.random()<.7]; who(f,0,.7,0,-1,'idle','seller')
        else:      # goods on a mat on the ground
            M.sheet(np.stack([[f.P(p_,q_,y+.02+.008*np.sin(p_*7+q_*5)) for p_ in np.linspace(-1.1,1.1,7)] for q_ in np.linspace(-.7,.7,5)]),CLOTH,linen(.5),two=True,far=3); [goods(f.P(p_+r(-.06,.06),q_,y+.03)) for p_ in(-.8,-.27,.27,.8) for q_ in(-.35,.3)]; who(f,0,1.05,0,-1,'idle','seller')
        for _ in range(int(r(.6,3.2))): who(f,r(-1.1,1.1),-r(1.3,1.9),r(-.3,.3),1,'talk' if R.random()<.5 else 'idle')
    for a in(x0+1.2,x1-1.2):      # along the back walls of the halls
        for b in np.arange(y0+9,y1-9,1.7): (clutter(C,a+r(-.3,.3),b,y) if R.random()<.7 else 0)
    rich.YFIX=None
    [group(C,r(x0+9,x1-9),r(y0+9,y1-9),3) for _ in range(9)]; kit('market',C,x0+30,y0+30); [steps(C,a,y0-1.5,a+6,y0,y-.8,y,'n',KUR) for a in(x0+26,)]
def pwall(F,a0,b0,a1,b1,y0,y1,tint,cover=.86):      # a yard wall of stones under worn plaster
    for s in'nsew': o,u,w=SIDE[s](F,a0,b0,a1,b1,y0); skin(o,u,w,y1-y0,tint,(),cover)
    flat(F,a0-.04,b0-.04,a1+.04,b1+.04,y1,tint*.95,step=2)
def tower(F,a0,b0,a1,b1,y0,y1,tint):      # a square tower of separate blocks
    for s in'nsew': o,u,w=SIDE[s](F,a0,b0,a1,b1,y0); ashlar(o,u,w,y1-y0,tint,.55,(.8,1.5))
    flat(F,a0,b0,a1,b1,y1,tint,ASHLAR,1.8)
def synagogue():
    TILEW[:]=[.5,1.6]
    # Josephus, War 2.285-289: the synagogue stood beside a plot of a Greek of the city, who built workshops on it and left only a narrow, awkward passage.
    # Where it stood is not known. Placed in the northern quarter by the sea, where a later synagogue was found. Plan after halls of its time (Gamla, Magdala)
    e=CITY.en(-IW,5*IL); F=Fr(e[0],e[1],CITY.deg); y=max(gy(F,a,b) for a in(19,31,43) for b in(28,35,42,56,70))+.12; T_=c(230,220,194); a0,a1,b0,b1=20.,42.,41.,69.
    lo=min(gy(F,a,b) for a in(18,44) for b in(28,71))-.6; solid(F,a0-1,b0-12,a1+1,b1+1,lo,y,KUR,top=False,layer=ASHLAR)
    hall(F,a0,b0,a1,b1,y,8.2,[('s',31,2.,3.4),('s',24.5,1.3,2.4),('s',37.5,1.3,2.4)],[(s,q,.8,1.1,5.6) for s in'ew' for q in(46,51,56,61,66)]+[('n',q,.8,1.1,5.6) for q in(26,31,36)],T_,c(232,222,198),'tile',.8,PAVE,c(212,198,168),3.,'b',dado=RED,ceiling=False); ceil(F,a0+.8,b0+.8,a1-.8,b1-.8,y+8.1,WD)
    for i in range(4):    # benches round the hall
        h=y+.02+(4-i)*.4; w=.52; k=.8+i*w; [solid(F,*q,y,h,c(222,208,178),layer=ASHLAR,step=2.4,grime=.05) for q in((a0+k,b0+2.8,a0+k+w,b1-k),(a1-k-w,b0+2.8,a1-k,b1-k),(a0+k+w,b1-k-w,a1-k-w,b1-k))]
    for a in(a0+5.6,a1-5.6): colonnade(F,[(a,z) for z in rng(b0+4.6,b1-5.2,6)],y,6.2,.36,T_,'d')
    M.box(F.P(30.4,55.8,y),F.A*1.2,Y*.95,np.cross(F.A,Y)*.8,ASHLAR,WHITE,.02,1); M.box(F.P(30.3,55.9,y+.95),F.A*1.4,Y*.08,np.cross(F.A,Y)*1.,ASHLAR,WHITE,.02,1)     # stone table for the scroll
    solid(F,29.4,66.,32.6,66.02,y+1.62,y+4.2,c(118,84,54),layer=WOOD); M.sheet(np.stack([[F.P(29.7+x*.26,65.95+.05*np.sin(x*2.2),y+4.-z*2.2) for x in range(11)] for z in(0,.5,1)]),CLOTH,c(74,60,110),two=True)     # chest of the scrolls behind its curtain
    [M.lathe(F.P(a,b,y),[(.2,0),(.22,.04),(.05,.1),(.04,1.3),(.16,1.36),(.17,1.42),(0,1.4)],WOOD,BRONZE,12) for a in(28.4,33.6) for b in(57,)]
    paving(F,a0-1,b0-12,a1+1,b0,y,c(216,200,166),(.9,1.4)); [pwall(F,*q,y,y+2.6,T_) for q in((a0-1,b0-12,a0-.5,b0),(a1+.5,b0-12,a1+1,b0),(a0-.5,b0-12,28.6,b0-11.5),(33.4,b0-12,a1+.5,b0-11.5))]      # forecourt
    bath(F,a1-6.5,b0-9.5,y); [group(F,r(23,30),r(b0-9,b0-3),3) for _ in(0,1)]
    # the Greek's plot: new workshops, the passage 1.4 m wide between them, building stuff lying about
    p0,p1=30.3,31.7; ys=gy(F,31,1)+.1; flat(F,0,-1,59,b0-12.,ys-.06,c(200,180,142),EARTH,2.); g2=y-ys
    if g2>.2: steps(F,p0,b0-12-max(1.2,g2*2),p1,b0-12,ys,y,'n',KUR,.18)
    if g2<-.2: steps(F,p0,b0-13.3,p1,b0-12,y,ys,'s',KUR,.18)
    for x0,x1,done in((3,12,1),(12,21,1),(21,p0,1),(p1,41,1),(41,50,0),(50,58,0)):
        t=c(212,194,156)
        if done: hall(F,x0,2,x1,14,ys,4.,[('s',(x0+x1)/2,3.2,2.8)],[('n',(x0+x1)/2,.8,.7,2.6)],t,t*.95,'flat',.5,EARTH,c(186,166,130),par=.5,cover=.22); workshop(F,(x0+x1)/2,8,ys)
        else:       # walls still going up
            [ashlar(F.P(*q[:2],ys),u,w,h,KUR,.5,(.8,1.3)) for q,u,w,h in(((x0,2),F.A,1.8,2.1),((x1-2,2),F.A,2,1.5),((x1,2),F.B,12,2.4),((x1,14),-F.A,x1-x0,1.8),((x0,14),-F.B,12,1.4),((x0+.5,2.5),F.B,11.5,1.4),((x1-.5,14),-F.B,11.5,2.4),((x0,13.5),F.A,x1-x0,1.8))]; [solid(F,*q,ys+h,ys+h+.02,KUR,sides='',layer=ASHLAR) for *q,h in((x0,2,x0+.5,14,1.4),(x1-.5,2,x1,14,2.4),(x0,13.5,x1,14,1.8))]; [M.beam(F.P(x,1.4,ys),F.P(x,1.4,ys+4),.05,WOOD,WD*1.2,6,.9,.03,1) for x in(x0+.3,(x0+x1)/2,x1-.3)]; M.box(F.P(x0,1.7,ys+1.9),F.A*(x1-x0),Y*.05,np.cross(F.A,Y)*.8,WOOD,WD*1.2,.01,1)
    for _ in range(16): a,b=r(41,58),r(-.6,1.0) if R.random()<.4 else r(16,26); q=Fr(*F.en(a,b),r(0,90)); solid(q,-.5,-.28,.5,.28,ys-.1,ys+.45,tone(KUR),layer=ASHLAR,step=2)
    [solid(F,x,15.5,x+.4,27,ys-.1,ys+2.4,c(210,192,154),layer=RUBBLE) for x in(p0-.4,p1)]       # the plot's walls along the passage
    kit('passage',F,31,8); kit('plot',F,46,20); kit('synagogue_door',F,31,b0-2); kit('birds',F,31,b0-13.4 if g2<.2 else b0-10.6); kit('synagogue',F,31,b0+7); kit('synagogue_street',F,31,-4)
    f=F
    for x,w in((0,17.),): 
        for q in range(3): e=F.en(0,32+q*19+19); house(Fr(e[0],e[1],F.deg+90),19,17.5) if free(F,0,32+q*19,17.5,51+q*19,8) else 0
    for q in range(3): e=F.en(61.5,32+q*19); house(Fr(e[0],e[1],F.deg-90),19,17.5) if free(F,44,32+q*19,61,51+q*19,8) else 0
def workshop(F,a,b,y):
    k=R.integers(3)
    if k==0: [M.lathe(F.P(a+r(-2.6,2.6),b+r(-1,4),y),DOL,CLAY,pick(TERRA),14,None,r(.6,.9)) for _ in range(6)]
    elif k==1: M.box(F.P(a-1.2,b+.4,y+.75),F.A*2.4,Y*.08,np.cross(F.A,Y)*.8,WOOD,WD,.01); [M.beam(F.P(a+x,b+z,y),F.P(a+x,b+z,y+.75),.05) for x in(-1,1) for z in(-.3,.3)]; [M.beam(F.P(a-2.6+i*.12,b+4.6,y),F.P(a-2.5+i*.12,b+5.3,y+2.7),.05,WOOD,WD*r(.9,1.4),6) for i in range(12)]
    else: solid(F,a-1,b+2.5,a+1,b+4,y,y+1,KUR,layer=RUBBLE); M.lathe(F.P(a,b+3.2,y+1),[(.7,0),(.6,.5),(.3,.8),(.2,1.8),(.15,1.8)],PLASTER,KURD,14); [M.lathe(F.P(a+r(-2.6,2.6),b-r(0,2),y),JAR,CLAY,pick(TERRA),10) for _ in range(9)]
    who(F,a,b-1.,0,-1,'idle','seller')
def bath(F,a,b,y):      # a small stepped immersion pool in the forecourt
    solid(F,a-.3,b-.3,a+5.3,b,y,y+.5,WHITE); solid(F,a-.3,b+2.2,a+5.3,b+2.5,y,y+.5,WHITE); solid(F,a+5,b,a+5.3,b+2.2,y,y+.5,WHITE); [solid(F,a+i*.45,b,a+5,b+2.2,y+.03-(0),y+.05-(0)+0*.3,STUC*(.95-i*.1),sides='') for i in range(6)]
def store_row():     # FACT: six store units south of the harbour; their roofs and height are guesses
    TILEW[:]=[.6,2.4]
    C=CITY
    for i in range(6):
        a0=18+i*6.8
        if not free(C,a0,-60,a0+6.8,-34,4): continue
        y=max(gy(C,a0+3,-33),gy(C,a0+3,-60))+.08; hall(C,a0,-60,a0+6.8,-34,y,4.4,[('n',a0+3.4,2.4,3.)],[('s',a0+3.4,.8,.6,3.2)],STUC,roof='none'); gable(C,a0,-60,a0+6.8,-34,y+4.4,1.6,'b',wall=STUC); pile(C,a0+1,-56,y,6,9)
    for s in(0,1):
        for q in range(4):
            b0=-IL+q*8.2+0*s; 
    k=0
    for a0,b0 in((0,-32),(17,-32),(34,-32)): 
        if free(C,a0,b0,a0+16.4,-6,8): e=C.en(a0+16.4,-6); house(Fr(e[0],e[1],C.deg+180),16.4,24); k+=1
def walls():
    C=CITY; TH=1.8; H=6.6; ga=2*IW-ST/2; T_=c(226,210,176)       # FACT: southern wall 1.8 m thick, with a round tower; northern gate between two round towers
    W0=[('n',-75.,AE,BN),('e',BS,BN,AE),('s',-52.,AE,BS)]; GATES=dict(n=ga,e=-ST/2,s=ga)
    for s,p,q,k in W0:
        n=int((q-p)/8); e=np.linspace(p,q,n+1); g=GATES[s]
        for i,(x0,x1) in enumerate(zip(e[:-1],e[1:])):
            sp=[(x0,min(x1,g-3)),(max(x0,g+3),x1)]
            for a,b in sp:
                if b-a<.05: continue
                r_=dict(n=(a,k,b,k+TH),e=(k,a,k+TH,b),s=(a,k-TH,b,k))[s]; en=[C.en(r_[0],r_[1]),C.en(r_[2],r_[3])]; 
                if min(float(shore(*z)) for z in en)<-6: continue
                y=min(float(ground(*z)) for z in en)-1.2; yt=max(0.8,float(np.mean([ground(*z) for z in en])))+H; o,u,w=SIDE[s](C,*r_,y); ashlar(o,u,w,yt-y,T_,.62,(1.,1.7),bev=.025); oi,ui,wi=SIDE[dict(n='s',s='n',e='w')[s]](C,*r_,y); face(oi,ui,wi,yt-y,T_*.95,layer=ASHLAR); flat(C,*r_,yt,T_,PAVE); [face(z,v,TH,yt-y,T_,layer=ASHLAR,step=3) for z,v in((o+u*w,-np.cross(u,Y)),(o-np.cross(u,Y)*TH,np.cross(u,Y)))]; merlons(C,*r_,yt,T_,sides=s,t=.45)
            if i%8==4 and abs((x0+x1)/2-g)>14:
                m=(x0+x1)/2; c_=dict(n=(m,k+1),e=(k+1,m),s=(m,k-1))[s]; en=C.en(*c_)
                if shore(*en)<1: continue
                y=float(ground(*en)); 
                if s=='s' and i<9: M.lathe(C.P(*c_,y-1.2),[(6,0),(5.9,1.5),(5.8,11.5),(6.1,11.8),(6.1,12.2),(5.7,12.22),(5.7,13.2),(5.2,13.2),(5.2,12.2),(0,12.2)],ASHLAR,T_,34,far=1)
                else: q_=(c_[0]-3.4,c_[1]-3.4,c_[0]+3.4,c_[1]+3.4); tower(C,*q_,y-1.2,y+10,T_); merlons(C,*q_,y+10,T_)
        a,b=dict(n=(g,k+.9),e=(k+.9,g),s=(g,k-.9))[s]; en=C.en(a,b); y=float(ground(*en)); f=Fr(en[0],en[1],C.deg+dict(n=0,e=90,s=180)[s]); arch(f.P(3.2,1.4,y-.3),-f.A,6.4,8.6,3.8,3.6,2.8,T_,ASHLAR,None); arch(f.P(-3.2,-1.4,y-.3),f.A,6.4,8.6,3.8,3.6,.4,T_,ASHLAR,None); solid(f,-3.2,-1.4,3.2,1.4,y+8.3,y+8.32,T_,sides='',layer=PAVE); merlons(f,-3.2,-1.4,3.2,1.4,y+8.3,T_,sides='ns'); [doorleaf(f.P(sg*1.9 if sg<0 else 1.9,-1.3 if sg<0 else .9,y),f.B if sg<0 else -f.B,2.1,4.4,WD) for sg in(-1,1)]
        if s=='n': [M.lathe(f.P(sg*9.4,1.6,y-1.4),[(6.3,0),(6.1,1.6),(6.,13),(6.3,13.3),(6.3,13.8),(5.9,13.82),(5.9,14.8),(5.4,14.8),(5.4,13.8),(0,13.8)],ASHLAR,T_,40,far=1) for sg in(-1,1)]
        else: [(tower(f,sorted((sg*3.2,sg*9.2))[0],-3,sorted((sg*3.2,sg*9.2))[1],4,y-1.2,y+11,T_),merlons(f,sorted((sg*3.2,sg*9.2))[0],-3,sorted((sg*3.2,sg*9.2))[1],4,y+11,T_)) for sg in(-1,1)]
        kit('gate_'+s,f,0,8); [who(f,sg*2.6,2.6,0,1,'idle','soldier') for sg in(-1,1)]
def aqueduct():      # the high-level channel from the springs of Shuni. Herod or the governors before 66: disputed. Only the first, eastern channel
    P_=smooth(np.array([(8,672),(40,740),(96,820),(160,930),(212,1050),(256,1180),(290,1300)],float),1.); n=(len(P_)-1)//5; H=8.2
    for i in range(n):
        p,q=P_[i*5],P_[min(i*5+5,len(P_)-1)]; m=(p+q)/2; t=q-p; L=np.hypot(*t); f=Fr(m[0],m[1],np.degrees(np.arctan2(t[0],t[1]))); y=float(ground(*m))-1.5; l=L/2+.02; hs=H-y-1.9-1.7
        for s in(0,1): o,u=((f.P(1.2,-l,y),f.B) if s else (f.P(-1.2,l,y),-f.B)); arch(o,u,2*l,H-y-.7,3.3,max(.5,hs),2.4 if s else .3,KUR,ASHLAR,None,seg=8,far=1); cornice(o+Y*(H-y-1.),u,2*l,.8,KUR,ASHLAR)
        solid(f,-1.1,-l,1.1,l,H-.7,H+.6,KUR*1.03,layer=RUBBLE,step=3)
def land():      # the ground of the town, with its streets of crushed sandstone (FACT)
    z=2.; e=np.arange(-300,400+z,z); n=np.arange(-650,712+z,z); E_,N_=np.meshgrid(e,n); y=ground(E_,N_); a,b=CITY.ab(E_,N_); d=shore(E_,N_); ok=(a<AE+1)&(b<BN+1)&(b>BS-1)&(d>-4); ok&=rect(TEM,E_,N_,-60,-49,49,49)>0; ok&=~(rect(TEM,E_,N_,BAS[0]-13,BAS[1]-13,-62,BAS[3]+13)<-1); ok&=rect(PAL,E_,N_,-112,-26,-33,26)>0; ok&=rect(PAL,E_,N_,-32,-20.5,32,20.5)>0; ok&=rect(CITY,E_,N_,2*IW,0,2*IW+59,89)>-2.2
    st=np.minimum(np.abs((a+ST/2)%IW-0-0),np.abs(IW-(a+ST/2)%IW)) if False else None; ia=(a%IW)>IW-ST; ib=(b%IL)>IL-ST; s=(ia|ib)&(a>-ST-1); from scipy.ndimage import gaussian_filter as g_; w=g_(s.astype(float),.7); nz=g_(R.normal(size=E_.shape),2); nz/=nz.std(); T=(c(204,182,142)*(1-w[...,None])+STREET*w[...,None])*(1+nz*.05)[...,None]; bc=ss(26,6,d)[...,None]; T=T*(1-bc)+c(222,204,164)*bc; wet=ss(3,-1,d)[...,None]; T=T*(1-wet*.35)
    y=y+g_(R.normal(size=E_.shape),1.2)*.05*(1-w); i=np.arange(E_.size).reshape(E_.shape); K=ok[:-1,:-1]&ok[1:,:-1]&ok[:-1,1:]&ok[1:,1:]; j,k=np.nonzero(K); F=np.concatenate([np.stack([i[j,k],i[j,k+1],i[j+1,k+1]],1),np.stack([i[j,k],i[j+1,k+1],i[j+1,k]],1)]); P=np.stack([E_,y,-N_],-1); N=norm(np.stack([-np.gradient(y,z,axis=1),np.ones_like(y),np.gradient(y,z,axis=0)],-1)); u,inv=np.unique(F,return_inverse=True); M.add(P.reshape(-1,3)[u],N.reshape(-1,3)[u],np.stack([E_,N_],-1).reshape(-1,2)[u]/SC[EARTH],EARTH,T.reshape(-1,3).clip(0,1)[u],inv.reshape(-1,3))
    # the streets themselves in finer steps: wheel ruts, a trodden middle, dust by the walls, pebbles
    x,yy=np.meshgrid(np.arange(E_.shape[1]-1),np.arange(E_.shape[0]-1)); mid=K&(w[:-1,:-1]>.35)&(w[1:,1:]>.35)&(d[:-1,:-1]>6); M.b.pop(); j,k=np.nonzero(K&~mid); F=np.concatenate([np.stack([i[j,k],i[j,k+1],i[j+1,k+1]],1),np.stack([i[j,k],i[j+1,k+1],i[j+1,k]],1)]); u,inv=np.unique(F,return_inverse=True); M.add(P.reshape(-1,3)[u],N.reshape(-1,3)[u],np.stack([E_,N_],-1).reshape(-1,2)[u]/SC[EARTH],EARTH,T.reshape(-1,3).clip(0,1)[u],inv.reshape(-1,3))
    q=5; h,l=E_.shape; EE,NN=np.meshgrid(e[0]+np.arange((l-1)*q+1)*z/q,n[0]+np.arange((h-1)*q+1)*z/q); up=lambda A:mc(A,[(NN-n[0])/z,(EE-e[0])/z],order=1); Mf=np.kron(mid,np.ones((q,q),bool)); near_=np.ones(EE.shape); near_[:-1,:-1]*=Mf; near_[1:,1:]*=Mf; near_[:-1,1:]*=Mf; near_[1:,:-1]*=Mf; fade=g_(near_,2)*near_
    a,b=CITY.ab(EE,NN); ca=np.abs((a+ST/2)-np.round((a+ST/2)/IW)*IW); cb=np.abs((b+ST/2)-np.round((b+ST/2)/IL)*IL); cs=np.minimum(ca,cb); rng_=[g_(R.normal(size=EE.shape),s) for s in(1,3,8)]; rng_=[v/v.std() for v in rng_]; rut=np.exp(-((cs-.75+.09*rng_[2])/.13)**2)
    H_f=up(y)+(rng_[0]*.007+rng_[1]*.014-rut*.035)*fade; Tf=np.stack([up(T[...,v]) for v in range(3)],-1); Tf=Tf*(1+.05*rng_[0]+.07*rng_[1]+.05*rng_[2]-.16*rut-.13*ss(1.6,3.,cs))[...,None]*fade[...,None]+Tf*(1-fade[...,None]); gz,gx=np.gradient(H_f,z/q); Nf=norm(np.stack([-gx,np.ones_like(gx),gz],-1))
    i=np.arange(EE.size).reshape(EE.shape); j,k=np.nonzero(Mf); F=np.concatenate([np.stack([i[j,k],i[j,k+1],i[j+1,k+1]],1),np.stack([i[j,k],i[j+1,k+1],i[j+1,k]],1)]); u,inv=np.unique(F,return_inverse=True); PF=np.stack([EE,H_f,-NN],-1).reshape(-1,3); M.add(PF[u],Nf.reshape(-1,3)[u],np.stack([EE,NN],-1).reshape(-1,2)[u]/SC[EARTH],EARTH,Tf.reshape(-1,3).clip(0,1)[u],inv.reshape(-1,3))
    ed=ss(.4,2.8,cs.ravel()[u]); u2=u[R.random(len(u))<.012+.03*ed]
    for v in u2: k_=r(.02,.055); M.lathe(PF[v]+[r(-.2,.2),-.3*k_,r(-.2,.2)],[(.6*k_,-.3*k_),(k_,.2*k_),(.5*k_,.75*k_),(0,.8*k_)],RUBBLE,kstone()*r(.8,1.1),5)
    print('street points',len(u),'pebbles',len(u2))
    C=CITY     # stone covers of the drains down the streets, and people in them (FACT: vaulted drains ran under the streets to the sea)
    for i in range(-1,6):
        for q in np.arange(BS+20,BN-20,24):
            a_=i*IW-ST/2; 
            if free(C,a_-2,q-1,a_+2,q+1,6): y_=gy(C,a_,q); solid(C,a_-.45,q-.45,a_+.45,q+.45,y_-.2,y_+.03,KUR,layer=PAVE,step=2); (group(C,a_+r(-1.4,1.4),q+r(4,14),int(r(2,4.9))) if R.random()<.5 else 0)
def greens():
    for e,n in((-118,-30),(-108,-22),(-172,60),(-166,44),(-150,38),(-182,30),(-126,300),(-140,320),(-150,350),(-120,400),(-100,430),(-105,455),(-215,-420),(-232,-440),(-238,-470),(-222,-505),(-205,-545)):
        if shore(e,n)>4 and not PB.intersects(Point(e,n).buffer(1)): palm(e,n)
PARTS=dict(**{f'city{i}':(lambda i=i:city(i)) for i in range(4)},land=land,harbour=harbour,temple=temple,palace=palace,circus=circus,theatre=theatre,synagogue=synagogue,agora=agora,store=store_row,walls=walls,aqueduct=aqueduct,greens=greens)
if __name__=='__main__':
    import kit as K_,time
    for i,(k,fn) in enumerate(PARTS.items()):
        if on(k):
            K_.R.bit_generator.state=np.random.default_rng(100+i).bit_generator.state; t=time.time(); n0=sum(len(b[0]) for b in M.b); fn(); M.flush(); print(k,sum(len(b[0]) for b in M.b)-n0,'points',round(time.time()-t,1),'s',flush=True)
    m=M.done(); m['T']=dirt(m['P'],m['N'],m['L'],m['T']).astype('f4'); print({k:v.shape for k,v in m.items()}); tag=sys.argv[1] if ONLY else ''; out='mesh2.npz' if ONLY is None else f'p_{tag}.npz'; np.savez(out,**m); json.dump(dict(kit=KIT,water=WATER,people=PEOPLE),open('scene2.json' if ONLY is None else f'p_{tag}.json','w'))

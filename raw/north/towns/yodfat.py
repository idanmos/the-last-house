# Yodfat (Iotapata) in 66-67 CE on its real hill, for the stones laid at run time.  python3 yodfat.py -> yodfat/town.pkl
# Found (Adan-Bayewitz and Aviam, 1992-2000): the wall of about a kilometre, part solid, part casemate, built in haste over a potter's kiln; the double
# line in the north; the terraced quarter in the east, where a roof is the yard of the house above; a painted house; two ritual baths; cisterns and no
# spring; a hiding place in the west; the Roman bank on the northern slope. Guessed: wall height, towers, gates, most houses and lanes.
import json,sys
exec(open('lib.py').read()); exec(open('parts.py').read())
from hh import grid; from contourpy import contour_generator
LA,LO=32.83227,35.27762; GRID=(-160,170,-400,230)
_e,_n,_E,_N,_H=grid(LA,LO,-440,280,-215,225,1.)
def natural(e,n): return map_coordinates(_H,[np.asarray(n,float)+440,np.asarray(e,float)+215],order=1,mode='nearest')
ground(natural,*GRID); P=json.load(open('../yod/plan.json')); FX={k:(v[1],v[0]) for k,v in P['fix'].items()}
WL=np.array([(e,n) for n,e,_ in P['wall']],float); town=Polygon(WL); inner=town.buffer(-6.2); SW=2.6
nat=lambda p:float(natural(np.array([p[0]]),np.array([p[1]]))[0])
# ---------- lanes down the hill, then a street along the slope at every five metres ----------
def dense(L,s=1.): g=LineString(L); return np.array([g.interpolate(t).coords[0] for t in np.arange(0,g.length+.01,s)])
def soft(Q,k=6,s=3):
    if len(Q)<20: return Q
    pad=np.concatenate([2*Q[0]-Q[k:0:-1],Q,2*Q[-1]-Q[-2:-k-2:-1]]); return np.stack([gaussian_filter(pad[:,i],s)[k:-k] for i in(0,1)],1)
lanes=[]
for L in P['lanes']:
    g=LineString([(e,n) for n,e in L]).intersection(town.buffer(-3.2)); g=max(getattr(g,'geoms',[g]),key=lambda q:q.length); Q=soft(dense(g),12,5); lanes.append(Q)
curves=[]
for lev in range(355,412,5):
    for line in contour_generator(gx,gn,gaussian_filter(HS,8)).lines(lev):
        g=LineString(line).intersection(inner)
        for q in getattr(g,'geoms',[g]):
            if q.geom_type!='LineString' or q.length<28: continue
            Q=soft(dense(q),8,4); m=len(Q)//2; t=Q[m+1]-Q[m-1]; r=np.array([t[1],-t[0]])/np.hypot(*t); Q=Q if smooth(Q[m]+r*4)>smooth(Q[m]) else Q[::-1]; curves.append((lev,Q))
for lev,Q in curves: road(Q,[lev]*len(Q),SW)
for Q in lanes: road(Q,gaussian_filter([smooth(p) for p in Q],2),3.2)
net=[LineString(Q) for _,Q in curves]+[LineString(Q) for Q in lanes]; net_=[g.buffer(1.22) for g in net[:len(curves)]]+[g.buffer(1.5) for g in net[len(curves):]]; RES+=net_
def shoot(p,n,far=34):
    ray=LineString([p+n*2.2,p+n*far]); best=far
    for g in net+[inner.exterior]:
        x=ray.intersection(g)
        if not x.is_empty: best=min(best,x.distance(Point(p)))
    return best
RES.append(Polygon([(-200,-420),(200,-420),(200,240),(-200,240)],[list(inner.exterior.coords)]))
RES.append(Polygon([(4+21*np.cos(a),8+44*np.sin(a)) for a in np.linspace(0,6.283,40)]))
# ---------- what the dig found ----------
def on_street(p,back=False):       # a plot beside the nearest street: origin on its edge, x along it, inward uphill (or down when back)
    b=min(((np.hypot(*(Q-p).T).min(),lev,Q) for lev,Q in curves),key=lambda q:q[0]); Q=b[2]; i=int(np.clip(np.hypot(*(Q-p).T).argmin(),4,len(Q)-12)); u=Q[i+4]-Q[i-4]; u=-u if back else u; u/=np.hypot(*u); n=np.array([u[1],-u[0]]); return frame(Q[i]+n*(SW/2+.32),u),b[1]
def fresco():
    F,L=on_street(np.array(FX['fresco'])); w,d=8.2,6.6; f=L+.12; RES.append(Polygon(plot(F,-.6,w+.6,-.3,d+.6))); y1=max(smooth(F(0,d)),smooth(F(w,d))); paint(plot(F,-.3,w+.3,-.3,d+.3),f,3); ext=(EXT,FINE,vary(T.fine),0)
    shell(F,w,d,f,3.3,ext,(LIME,WHI,1),front=[(3.4,4.6,.05,2.25),(1.2,1.75,1.75,2.3),(6.4,6.95,1.75,2.3)],right=[(1.,1.5,2.1,2.6)],base=min(f,y1)-.8,par=max(.45,y1-f-3))
    i=.3; panels(F(w-i,d-i),F(i,d-i),f); panels(F(i,d-i),F(i,i),f); panels(F(w-i,i),F(w-i,d-i),f); panels(F(i,i),F(w-i,i),f,holes=[(3.0,4.4),(.85,1.5),(6.0,6.7)])
    flatF(F,i,w-i,i,d-i,f+.01,PAVE,T.lime*.9); put('door',F(3.45,-.0),f,yaw(F),1.15); 
    for x,y,m in((1,5.6,'jar'),(1.5,5.8,'jar2'),(7.3,1.,'bowl'),(6.,4.,'mat')): put(m,F(x,y),f+.01,1,1,vary(T.pot))
    KIT['fresco']=F(4,-1.2)
def twobaths():
    for k,b in(('bath1',False),('bath2',False)):
        F,L=on_street(np.array(FX[k]),b); RES.append(Polygon(plot(F,-.5,5.7,-.4,4.9))); bath(F,L+.12,(EXT,RUB,vary(T.stone),0),base=L-1.2,name=k)
def cisterns():
    for n,e in[(66,-44),(30,-46),(-40,-36),(-52,40),(-104,-22),(-141,30),(-190,-12),(-262,-10)]:
        p=np.array([e*.98,n*1.]); g=min((LineString(Q) for Q in lanes),key=lambda g:g.distance(Point(p))); s=g.project(Point(p)); q=np.array(g.interpolate(s).coords[0]); r=np.array(g.interpolate(s+.5).coords[0])-q; r/=np.hypot(*r); nn=np.array([-r[1],r[0]]); w=q+nn*3.1
        if not inner.contains(Point(w)) or any(x.contains(Point(w)) for x in RES): w=q-nn*3.1
        y=smooth(w); paint([w+[-1.7,-1.7],w+[1.7,-1.7],w+[1.7,1.7],w+[-1.7,1.7]],y,6); RES.append(Point(w).buffer(1.6)); put('cistern',w,y,R.random()*6); box(w-[.62,0],w+[.62,0],1.24,0,y+.7); put('jar',w+nn*1.1,y,1,1,vary(T.pot)); KIT.setdefault('wells',[]).append(q+(w-q)*.45)
def kiln():
    p=np.array(FX['kiln'])+[-3.,0]; y=smooth(p); RES.append(Point(p).buffer(5.5)); paint([p+np.array([np.cos(a),np.sin(a)])*(4.4+.9*np.sin(a*3+1)+.4*np.sin(a*7)) for a in np.arange(0,6.28,.2)],lambda x,z:natural(x,z),6); put('kiln',p,y-.1,.6); box(p-[1.1,0],p+[1.1,0],2.2,0,y+1.6)
    for k in range(60): a=k*2.4; s=.2+1.2*np.sqrt(R.random()); q=p+[1.5+np.cos(a)*s,2.9+np.sin(a)*s]; put(R.choice(['jar','jar2','bowl','bowl']),q,Gat(q)-.12,R.random()*6,.7+.3*R.random(),vary(T.pot*[1,.9,.85],.3))
    for k in range(9): put('jar',p+[-3.4+.5*(k%3),-2.2+.5*(k//3)],Gat(p+[-3.,-2])-.02,k,1,vary(T.pot))
    KIT['kiln']=p+[-3,1.6]
def hide():
    p=np.array(FX['hide']); y=nat(p)+.1; F=frame(p+[2.6,2.2],[-1,0]) ; f=y                       # its door looks north, on the wall lane
    RES.append(Point(p).buffer(5)); paint(plot(F,-.3,5.5,-.3,4.7),f,3); paint(plot(F,-.5,5.7,-3,-.3),lambda a,b:np.clip(natural(a,b),f-.3,f+.3),6); shell(F,5.2,4.4,f,2.7,(EXT,RUB,vary(T.stone),0),(MUD,T.mud,1),front=[(2.1,3.15,.02,2.)],base=f-1.6); put('shaft',F(3.9,3.1),f,0); put('jar',F(.8,3.6),f,0,1,vary(T.pot)); put('basket',F(1.3,3.7),f); put('mat',F(1.4,1.6),f+.02); put('lampstand',F(4.6,.8),f)
    KIT['hide']=F(2.4,2.0); KIT['hideDoor']=F(2.6,-2.2)
fresco(); twobaths(); cisterns(); kiln(); hide(); FIXED=len(rects)
R.bit_generator.state=json.load(open('yodfat-houses.json'))                       # the houses below stay as they were first laid
# ---------- steps between the streets ----------
ST_=0
for lev,Q in curves:
    for i in range(18,len(Q)-8,46):
        t=Q[i+1]-Q[i-1]; n=np.array([t[1],-t[0]])/np.hypot(*t); d=shoot(Q[i],n)
        if d>30 or d<5: continue
        a,b=Q[i]+n*(SW/2-.15),Q[i]+n*(d-SW/2+.15); z=min(((np.hypot(*(q-b).T).min(),l) for l,q in curves if l!=lev),default=(9,0))
        if z[0]>2.4 or z[1]!=lev+5: continue
        g=LineString([a,b]).buffer(1.0,cap_style=2)
        if any(g.buffer(-.2).intersects(r) for r in RES[len(net_):]): continue
        stairs(a,b,lev,lev+5,1.9,vary(T.stone),rise=.2); RES.append(g.buffer(.05)); ST_+=1
# ---------- houses: a row above each street, and one below it where the slope leaves room; where it does not, the roof ends at the street above ----------
kinds=lambda D,up: R.choice(['A','B','C','E','F'],p=[.38,.24,.22,.08,.08] if up>2.6 else [.12,.2,.42,.10,.16]) if D<10.6 else R.choice(['B','C','F'],p=[.25,.5,.25])
def width(i): return R.uniform(7.4,11.2)
cnt=0
for up in(1,0):
    for lev,Q in curves:
        C=Q if up else Q[::-1]; t=np.gradient(C,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True); nr=np.stack([t[:,1],-t[:,0]],1); D=np.array([shoot(C[i],nr[i]) if i%2==0 else 0 for i in range(len(C))]); D[1::2]=D[:-1:2][:len(D[1::2])]
        def depth(i,D=D,up=up): d=D[i]-SW/2-.1; one=d<14.5; return (d-1.45 if one else min(12.6,d/2)) if up else (min(12.6,d/2) if not one else min(11.,d-1.4))
        cnt+=row(C,depth,lambda i,lev=lev:lev,lambda p:max(smooth(p),0),width,kinds,skip=.09,fine=lambda i:R.random()<.12)
print('rows',cnt,'steps',ST_)
# ---------- the wall ----------
BANK=dict(e=4,n0=103.4,n1=190,w=8); HW=5.2; W_=T.stone*.97; pts=[]
for a,b in zip(WL,np.roll(WL,-1,0)):
    k=max(1,round(np.hypot(*(b-a))/5.5)); pts+=[a+(b-a)*j/k for j in range(k)]
pts=np.array(pts); m=len(pts); corner={int(np.hypot(*(pts-w).T).argmin()):i for i,w in enumerate(WL)}; g_=np.array([nat(p) for p in pts]); top_=np.maximum(g_+HW*.85,(np.roll(g_,1)+2*g_+np.roll(g_,-1))/4+HW); north=pts[:,1]>72
near=lambda n,e:int(np.hypot(pts[:,0]-e,pts[:,1]-n).argmin()); gates=[near(-142,53),near(-14,-87)]; STEPS=[(88,-46),(80,38),(20,88),(-170,48),(-120,-73),(-262,-60)]; steps_=set()
def F_(i): a,b=pts[i],pts[(i+1)%m]; return frame(a,b-a),np.hypot(*(b-a))
X_=lambda: [(EXT,CITY,vary(W_,.05),0)]
def seg(F,x0,x1,v0,v1,lo,hi,state=0,solid=True,ends=(1,1),cap=True): thick(F(x0,(v0+v1)/2),F(x1,(v0+v1)/2),lo,hi,v1-v0,X_(),X_(),(),state,cap=cap,solid=False,ends=ends,q=0); solid and box(F(x0,(v0+v1)/2),F(x1,(v0+v1)/2),v1-v0,state,hi)
KIT['walk']=[]; RW=(9e9,None)
_free=town.buffer(-1.7)
def flight(i):       # room for a flight of steps along the inner face, its foot on open ground
    F,L=F_(i); return not any(min(abs(i-g),m-abs(i-g))<4 for g in gates) and not any((i-d)%m in corner for d in range(0,6)) and all(_free.contains(Point(F(-u,2.5))) for u in np.arange(0,17.5,1.5))
for n,e in STEPS: ok=[i for i in range(m) if flight(i)]; steps_.add(min(ok,key=lambda i:np.hypot(pts[i][0]-e,pts[i][1]-n)))
print('flights of steps at',[pts[i].round() for i in steps_])
for i in range(m):
    F,L=F_(i); j=(i+1)%m; ta,tb=top_[i],top_[j]; lo=min(g_[i],g_[j])-1.5; N=bool(north[i] and north[j]); me=(pts[i]+pts[j])[0]/2; hole=N and abs(me-BANK['e'])<9; k=max(3,int(np.ceil(abs(tb-ta)/.36))); jog=.5 if not N and i%3==0 else 0; ex=.18
    if i in gates:                                                               # an opening with a beam over it, its two leaves standing open
        f=nat(F(L/2,0)); hi=max(ta,tb); x0,x1=L/2-1.35,L/2+1.35; seg(F,-ex,x0,-1,1,lo,hi); seg(F,x1,L+ex,-1,1,lo,hi); seg(F,x0,x1,-1,1,f+3.1,hi,solid=False); quad(P3(F(x0,1),f+3.1),P3(F(x1,1),f+3.1),P3(F(x1,-1),f+3.1),P3(F(x0,-1),f+3.1),L_WOOD,T.wood*.8,.7)
        [put('beam',F(L/2,v),f+3.0,yaw(F),.95) for v in(-.8,-.4,0,.4,.8)]; road([F(L/2,-7),F(L/2,-1.2),F(L/2,1.2),F(L/2,7)],[smooth(F(L/2,-7)),f,f,smooth(F(L/2,7))],2.7)
        for s in(-1,1): put('gateleaf',F(L/2+s*1.32,1.0),f,yaw(F)-np.pi/2,1)
        KIT['gateE' if me>0 else 'gateW']=F(L/2,-5)
        for u in(-ex,L+ex-.4): seg(F,u,u+.4,-1,-.6,hi,hi+.8)
        continue
    for z in range(k):
        x0,x1=L*z/k-(ex if z==0 else 0),L*(z+1)/k+(ex if z==k-1 else 0); y=ta+(tb-ta)*(z+.5)/k
        for st,up in(((1,0),(2,3.),(4,3.)) if N else((0,0),)):
            if st==4 and hole: continue
            if N and st==4 : continue
            s2=(6 if not hole else 2) if st==2 else st; seg(F,x0,x1,-1-jog,1,lo,y+up,s2,ends=(1,1)); mer=z%2==0; seg(F,x0,x1,-1-jog,-.58-jog,y+up,y+up+(.95 if mer or up else .6),s2)
            if up:                                                               # raw hides hung on poles above the builders
                a,b=F(x0,-.9),F(x1,-.9); q=[P3(a,y+up+1.0),P3(b,y+up+1.0),P3(b+(F(0,-.25)-F(0,0)),y+up+3.2),P3(a+(F(0,-.25)-F(0,0)),y+up+3.2)]; quad(*q,L_CLOTH,vary(c(116,84,58),.25),.5,s2,two=True); z%2==0 and put('pole',F(x0+.2,-.82),y+up,0,1.12,(1,1,1),s2)
    if N:                                                                        # the outer line of the north: chambers between two walls, filled with stones
        t2=min(ta,tb)-1.1; s3=3 if hole else 0; sb=1 if abs(me-BANK['e'])<BANK['w']+1.5 else 0; seg(F,-ex,L+ex,-5.2,-4.2,lo-1,t2,s3,solid=False); seg(F,0,.7,-4.2,-1,lo-1,t2,s3,solid=False,ends=(0,0)); quad(P3(F(0,-1),t2-1.3),P3(F(0,-4.2),t2-1.3),P3(F(L,-4.2),t2-1.3),P3(F(L,-1),t2-1.3),L_RUB,T.stone*.8,.9,s3); box(F(-.2,-3.1),F(L+.2,-3.1),4.2,sb,t2)
        for _ in range(16): put('stone',F(R.uniform(.9,L-.2),R.uniform(-3.8,-1.4)),t2-1.25,R.random()*6,.9+.9*R.random(),vary(T.stone,.12),s3)
        if abs(me-BANK['e'])<RW[0]: RW=(abs(me-BANK['e']),(*F(L/2,0),(ta+tb)/2+3))
        if hole:
            KIT.setdefault('breach',F(L/2,2.))
            for _ in range(46): p=F(R.uniform(0,L),R.normal(-.6,2.3)); put('stone',p,max(Gat(p),397.4-max(0,-(p[1]-100)*0)-9 if False else Gat(p))+max(0,.9-abs(p[1]-99)*.2)*R.random(),R.random()*6,.7+1.5*R.random()**2,vary(T.stone,.15),4)
    if i in steps_:                                                              # a flight against the inner face up to the walk; in the siege a second one to the raised walk
        for st,up in(((1,0),(6,3.)) if N else((0,0),)):
            y1=ta+(tb-ta)*.5/k+up; run=max(6,(y1-g_[i])*1.6); y0=smooth(F(-run,1.75)); n_=int(np.ceil((y1-y0)/.19)); r=(y1-y0)/n_; t=run/n_
            for z in range(n_):
                x=-run+t*z; Y=y0+r*(z+1); rect(P3(F(x,1.05),Y-r-.05),*(lambda u:([u[0],0,-u[1]],[0,1,0]))(F(0,1)-F(0,0)),1.4,r+.05,STEP,vary(W_),(),st); flatF(F,x,x+t+.02,1.05,2.45,Y,STEP,vary(W_)*1.05,st); lo_=min(Gat(F(x,2.7)),Y)-.4; face(F(x,2.45),F(x+t,2.45),lo_,Y,CITY,W_,(),st); box(F(x,1.75),F(x+t,1.75),1.4,st,Y)
            face(F(.02,2.45),F(.02,1.),g_[i]-1,y1,CITY,W_,(),st)
        KIT.setdefault('stair',F(-run-1.2,2.0)) if N else None; KIT['walk'].append((*F(1.2,.1),ta+(tb-ta)*.2+(3 if N else 0)))
    if i in corner and corner[i] in(0,3,9,13,16):                                # towers
        y=ta+2.6; Q=frame(F(-3,-3.),F(1,0)-F(0,0)); 
        for a,b in((Q(0,0),Q(6,0)),(Q(6,0),Q(6,6)),(Q(6,6),Q(0,6)),(Q(0,6),Q(0,0))): d=(b-a)/6; nn=np.array([d[1],-d[0]]); thick(a+nn*.4,b+nn*.4,min(nat(p) for p in(a,b))-1.4,y,.8,X_(),X_(),solid=False,ends=(1,1),q=0); thick(a+nn*.2,b+nn*.2,y,y+.95,.4,X_(),X_(),solid=False,ends=(1,1),q=0)
        slab(Q(.3,.3),Q(5.7,.3),Q(5.7,5.7),Q(.3,5.7),y-.02,L_EARTH,T.roof); box(Q(0,3),Q(6,3),6,0,y)
KIT['ramWall']=RW[1]
# ---------- the Roman bank, only in the siege and after ----------
def bank(e,n): t=(n-BANK['n0'])/(BANK['n1']-BANK['n0']); return 397.6+(388.6-397.6)*t-max(0,abs(e-BANK['e'])-BANK['w'])*.9
ns=np.arange(BANK['n0'],BANK['n1']+.1,2.9); es=BANK['e']+np.array([-24,-20,-16,-13,-10.5,-8,-4,0,4,8,10.5,13,16,20,24])
for a,b in zip(ns[:-1],ns[1:]):
    for p,q in zip(es[:-1],es[1:]):
        k=[(p,a),(q,a),(q,b),(p,b)]; z=[bank(*v) for v in k]
        if all(v<Gat(w)-.4 for v,w in zip(z,k)): continue
        quad(*[P3(v,w) for v,w in zip(k,z)],L_EARTH,vary(T.dirt*[.98,.95,.9],.04),1.1,6)
for s in(-1,1):
    for k in range(27): n=BANK['n0']+4+k*2.9; e=BANK['e']+s*(BANK['w']-.5); put('wattle',(e,n),bank(e,n)-.05,np.pi/2,1,(1,1,1),6)
for k in range(40): e,n=BANK['e']+R.normal(0,5),R.uniform(BANK['n0']+3,BANK['n1']); put(R.choice(['wood','stone','basket']),(e,n),bank(e,n),R.random()*6,.8+.5*R.random(),(1,1,1),6)
for k in range(170): p=(R.uniform(-45,50),R.uniform(60,112)); put('ballista',p,Gat(p)+.07,0,.6+.5*R.random(),vary(c(214,206,186)),6)
RAMP=dict(o=[BANK['e'],BANK['n0']],s=[1,0],n=[0,-1],t=[BANK['n0']-BANK['n1'],0],y=[388.6,397.6],k=.9,w=[BANK['w'],BANK['w']],state=6)
# ---------- the summit: bare rock, and what stands of the older Hasmonean wall round it ----------
for k in range(44):
    if k%11==4 or R.random()<.12: continue
    q=lambda t:np.array([4+np.sin(t)*17.5,8+np.cos(t)*40]); a,b=q((k+.5)/44*2*np.pi),q((k+1.5)/44*2*np.pi)
    for z in range(3): p,r=a+(b-a)*z/3,a+(b-a)*(z+1)/3; h=.7+1.5*R.random(); lo=min(Gat(p),Gat(r)); thick(p,r,lo-.6,lo+h,1.25,[(EXT,RUIN,vary(T.stone),0)],[(EXT,RUIN,vary(T.stone),0)],ends=(1,1),q=0)
for k in range(70): a=k*2.4; s=np.sqrt(R.random()); p=(4+np.sin(a)*14*s,8+np.cos(a)*35*s); put(R.choice(['rock','rock2','rock3']),p,Gat(p)-.08,.4+R.normal(0,.3)+np.pi*(R.random()<.5),.6+1.3*R.random(),vary(c(158,150,133),.08))
for k in range(12): a=k*2.4+1; s=np.sqrt(R.random()); plants.append((int(R.choice([1,3,5])),4+np.sin(a)*14*s,8+np.cos(a)*35*s,None,.6+.4*R.random()))
streets()
# loose stones along the lanes, olives and vines on the slopes outside
for k in range(110):
    a=R.random()*6.283; s=1.2+.5*R.random(); n,e=-98+np.cos(a)*205*s,np.sin(a)*85*s
    if n<58 and not town.buffer(6).contains(Point(e,n)): plants.append((0,e,n,None,.75+.4*R.random()))
def snap(n,e): p=np.array([e,n]); return min((Q[np.hypot(*(Q-p).T).argmin()] for _,Q in curves),key=lambda q:np.hypot(*(q-p)))
def lane(n,e): p=np.array([e,n]); return min((Q[np.hypot(*(Q-p).T).argmin()] for Q in lanes),key=lambda q:np.hypot(*(q-p)))
KIT.update(top=(4,8),mid=lane(-100,-8),court=lane(-62,-34),north=(-30,150),ravine=(-135,-60),south=lane(-262,-11),bank=(BANK['e'],BANK['n1']-6),bankTop=(BANK['e'],BANK['n0']+4.6),east=snap(-110,40))
# ---------- three more potters' kilns by the south-eastern wall, and an oil press in a cave (places guessed). The dice are put back, so the town stays as it was ----------
def kilns3():
    for i,(e,n) in enumerate(((29,-262),(27.4,-270.5),(25,-282))):
        p=np.array([e,n],float); y=smooth(p); ring=lambda r:[p+r*(1+.08*np.sin(a*3+i))*np.array([np.cos(a),np.sin(a)]) for a in np.arange(0,6.28,.2)]; paint(ring(2.7),y,6)
        put('kiln',p+[-.6,0],y-.1,.6+i*2.1,.9+.1*i); box(p+[-1.7,0],p+[.5,0],2.2,0,y+1.6)
        for k in range(26): a=k*2.4; q=p+np.array([np.cos(a),np.sin(a)])*(1.75+.7*R.random()); put(R.choice(['jar','jar2','bowl','bowl']),q,Gat(q)-.12*R.random(),R.random()*6,.7+.3*R.random(),vary(T.pot*[1,.9,.85],.3))
        q=p+[1.3,-1.4]; put('wood',q,y,R.random()*6,.8); KIT.setdefault('kilns',[]).append(p)
def cavepress(p=(-18.,-269.5)):
    p=np.array(p); g=np.array([smooth(p+[2,0])-smooth(p-[2,0]),smooth(p+[0,2])-smooth(p-[0,2])]); g/=np.hypot(*g); w,d=7.4,5.6; F=frame(p-g*(d/2)-np.array([-g[1],g[0]])*w/2,[-g[1],g[0]])
    f=min(smooth(F(x,-.6)) for x in(1,w/2,w-1))+.08; y1=max(smooth(F(x,d+.4)) for x in(0,w/2,w)); rock=(RUB,c(186,170,140),1); paint(plot(F,-.3,w+.3,-.3,d+.3),f,3); paint(plot(F,2.4,5.2,-2.2,-.3),lambda x,z:np.clip(natural(x,z),f-.5,f+.1),6)
    shell(F,w,d,f,2.75,(EXT,RUB,vary(T.stone),0),rock,front=[(3.2,4.5,.02,2.1)],base=min(f,smooth(F(0,0)),smooth(F(w,0)))-1.,par=max(.3,y1-f-2.6),roof=False)
    slab(*plot(F,0,w,0,d),f+2.75,L_EARTH,T.dirt*1.05,.8,down=L_RUB)
    put('crusher',F(1.75,3.),f,0); box(F(.75,3.),F(2.75,3.),1.9); put('press',F(5.9,2.95),f,yaw(F)+np.pi/2); box(F(5.55,2.3),F(5.55,4.9),.8)
    for k,(x,z) in enumerate(((.6,.7),(1.,.6),(6.9,.7),(.7,5.))): put('jar' if k%2 else 'jar2',F(x,z),f,k,1,vary(T.pot))
    put('basket',F(3.2,4.7),f,1); put('basket',F(.6,1.4),f,2); put('lampstand',F(4.6,5.),f); KIT['oilpress']=F(3.85,-1.4); print('oil press',f,y1,g)
_dice=R.bit_generator.state; kilns3(); cavepress(); R.bit_generator.state=_dice
SHOP=[KIT['court'],KIT['mid'],KIT['east'],KIT['south']]; g=np.array(KIT['gateE'],float); q=g+[62,-14]; OUTP=[g+(q-g)*t+[0,-9*np.sin(np.pi*t)] for t in np.linspace(0,1,40)]
exec(open('life.py').read())
for P0,P1,Q0,Q1,e,n,dx,dw,y0,f,fr,kind,fine in FRONTS:                         # one house for weaving: ten loom weights lay on one floor
    if kind=='B' and np.hypot(*(P1-P0))>9 and P0[1]<-60:
        for u in(.2,.5,.8): put('loom',P0+(P1-P0)*u+(Q0-P0)*(.44*(1-u))+(Q1-P1)*(.44*u),f,float(np.arctan2(e[1],e[0])))
        KIT['weaver']=(P0+P1)/2; break
save('yodfat',LA,LO,None,dict(ramp=RAMP,PEOPLE=PEOPLE,OUT=OUT)); picture('yodfat'); print(KIT)

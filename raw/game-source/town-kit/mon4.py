# The great house of the upper city: rooms round a paved court, painted walls, stucco cut like stone, mosaics, chalk-stone tables, a stepped bath, an upper
# floor over the back wing. Composed from what was dug up in the Herodian Quarter; it is not the plan of one house. x runs back from the street, s along it.
import numpy as np, json, town as T; from kit import *; from mon import *
V=lambda x,s,y=0.:T.V(x,s,y)
W0,W1,D0,D1,HC,HR=-10.15,10.15,-.3,20.3,4.2,4.6; SOL=[]; DADO=c(74,42,36); FR=[c(158,62,44),c(206,156,84),c(158,62,44),c(72,92,74)]; CRM=c(236,224,198); LIN=c(232,214,176)
def sg(u,n): return np.dot(np.cross(u,Y),n)<0
def bx(p,u,n,w,h,d,layer,t,bev=.012,far=1): M().box(p+u*w if sg(u,n) else p,(-u if sg(u,n) else u)*w,Y*h,n*d,layer,t,bev,far)
def pane(p,u,w,h,n,t,layer=PLASTER,far=1,noise=0): M().quad(p,u*w,Y*h,layer,t,max(1,round(w/.45)),max(1,round(h/.45)),flip=sg(u,n),noise=noise,far=far)
def reveal(p,u,n,w,h,d):      # the four sides of a window, from the face p inwards
    for o,a,f in((p,Y*h,u),(p+u*w,Y*h,-u),(p,u*w,Y),(p+Y*h,u*w,-Y)): M().quad(o-n*d,n*d,a,PLASTER,CRM*.86,1,2,flip=np.dot(np.cross(n,a),f)<0)
def plain(p,u,w,h,n,t=c(228,214,188)): pane(p,u,w,h,n,t,noise=.012)
def cornice(p,u,w,n,y): bx(p+Y*y,u,n,w,.07,.06,PLASTER,CRM); bx(p+Y*(y+.07),u,n,w,.06,.1,PLASTER,CRM*1.02)
def fresco(p,u,w,h,n):
    if w<.5 or h<3.2: return plain(p,u,w,h,n,FR[0] if h>=3.2 else CRM)
    pane(p,u,w,.14,n,DADO*.6); pane(p+Y*.14,u,w,.6,n,DADO); pane(p+Y*.74,u,w,.09,n,FR[1]); pane(p+Y*2.86,u,w,.12,n,DADO); cornice(p,u,w,n,2.98); pane(p+Y*2.98,u,w,h-2.98,n,CRM,noise=.01)
    k=max(1,round(w/1.55)); L=w/k; b=.13; q=p+Y*.83; H=2.03
    for i in range(k):
        o=q+u*(L*i); pane(o,u,b/2,H,n,CRM); pane(o+u*(L-b/2),u,b/2,H,n,CRM); pane(o+u*b/2,u,L-b,H,n,FR[i%4]*(.95+g.R.random()*.08),noise=.004)
        line=LIN if i%4!=1 else DADO; e=n*.004; a0,a1=b/2+.12,L-b/2-.12
        if a1-a0<.3: continue
        for y in(.12,H-.14): pane(o+u*a0+Y*y+e,u,a1-a0,.022,n,line)
        for a in(a0,a1-.022): pane(o+u*a+Y*.12+e,u,.022,H-.26,n,line)
        c0=o+u*(L/2)+Y*(H*.55)+e       # a small wreath in the middle of the panel
        if L>1.1:
            for j in range(14):
                th=j*np.pi/7; r_=u*np.cos(th)+Y*np.sin(th); d=norm(Y*np.cos(th)-u*np.sin(th)+r_*(.55 if j%2 else -.55)); e_=np.cross(n,d); q_=c0+r_*.16; G=[[q_-d*.055,q_-e_*.017],[q_+e_*.017,q_+d*.055]]; M().sheet(G,PLASTER,c(196,190,138) if i%4!=1 else c(96,92,52),flip=np.dot(np.cross(np.subtract(G[0][1],G[0][0]),np.subtract(G[1][0],G[0][0])),n)<0,far=0)
def stucco(p,u,w,h,n):       # plaster cut like dressed stones, as in the great hall of the Palatial Mansion
    if h<3.2: return plain(p,u,w,h,n,CRM)
    pane(p,u,w,3.,n,CRM*.93); cornice(p,u,w,n,2.98); pane(p+Y*2.98,u,w,h-2.98,n,CRM)
    for j in range(7):
        y=.02+j*.423; k=max(1,round(w/.98)); L=w/k; e=[0.]+[L*(i+.5*(j%2)) for i in range(0 if j%2 else 1,k)]+[w]
        for a,b in zip(e[:-1],e[1:]): bx(p+u*(a+.012)+Y*y,u,n,b-a-.024,.4,.028,PLASTER,CRM*(.97+g.R.random()*.05),.014)
def room(p,u,w,h,n): plain(p,u,w,h,n)
def rect(a,b,h): SOL.append([round(min(a[0],b[0]),2),round(max(a[0],b[0]),2),round(min(-a[2],-b[2]),2),round(max(-a[2],-b[2]),2),round(h,2)])
CORE=c(120,106,86)
def core(p,u,w,h,n): M().quad(p,u*w,Y*h,EARTH,CORE,2,2,flip=sg(u,n))       # a sheet inside a hollow wall: no daylight through a hair crack
def wall(o,u,n,L,doors,pa,pb,h=HC,th=.4):       # o: foot of the middle line; pa is the paint on the side of n, pb behind
    e=n*th/2; x=0.
    for a,b,top in sorted(doors)+[(L,L,0)]:
        if a-x>.02: pa(o+u*x+e,u,a-x,h,n); pb(o+u*x-e,u,a-x,h,-n); rect(o+u*x-e,o+u*a+e,h); [core(o+u*(x+.02)-Y*.3+n*k,u,a-x-.04,h+.6,n*k) for k in(.03,-.03)]
        if b>a:
            for s,pt in((1,pa),(-1,pb)): plain(o+u*a+n*(s*th/2)+Y*top,u,b-a,h-top,n*s,CRM)
            for q,f in((a,u),(b,-u)): M().quad(o+u*q-e,n*th,Y*top,PLASTER,CRM*.95,1,5,flip=np.dot(np.cross(n,Y),f)<0)
            M().quad(o+u*a-e+Y*top,u*(b-a),n*th,PLASTER,CRM*.8,3,1,flip=np.dot(np.cross(u,n),Y)>0)
            for s in(1,-1):
                for q in(a-.17,b): bx(o+u*q+n*(s*th/2),u,n*s,.17,top,.05,ASHLAR,g.lime(1)*1.04,.012)
                bx(o+u*(a-.24)+n*(s*th/2)+Y*top,u,n*s,b-a+.48,.26,.07,ASHLAR,g.lime(1)*1.05,.015)
            bx(o+u*a-e-Y*.1,u,n,b-a,.155,th,PAVE,g.lime(.6),.01)
        x=b
def flat_(P,t,layer=PLASTER,far=1):      # a sheet on the floor, always looking up
    P=np.asarray(P,float); f=np.cross(P[0,1]-P[0,0],P[1,0]-P[0,0])[1]<0; M().sheet(P,layer,np.asarray(t)*(.93+.14*g.R.random(P.shape[:2]+(1,))),flip=f,far=far)
TW,TD,TR,TG=c(236,222,192),c(58,50,46),c(164,80,58),c(74,96,96)
def carpet(x,s,hx,hs,r,y=.05):       # a mosaic: a rosette of twelve petals, rings, a border of running squares, a pomegranate in every corner
    sq=lambda a,b,d,t,h: [flat_(np.stack([np.stack([X*0+V(x+p,s+q,y+h) for p in np.linspace(x0,x1,max(2,int((x1-x0)/.14)))]) for q in(s0,s1)]),t) for x0,x1,s0,s1 in((-a,a,-b,-b+d),(-a,a,b-d,b),(-a,-a+d,-b+d,b-d),(a-d,a,-b+d,b-d))]
    A,B=np.meshgrid(np.linspace(-hx,hx,int(hx*2/.1)),np.linspace(-hs,hs,int(hs*2/.1))); flat_(np.stack([x+A,A*0+y,-(s+B)],-1),TW)
    sq(hx,hs,.09,TD,.004); sq(hx-.16,hs-.16,.05,TR,.004); sq(hx-.46,hs-.46,.05,TD,.004)
    for a,b in((hx-.335,hs-.335),):
        for u_,L,o in((0,a,b),(0,a,-b),(1,b,a),(1,b,-a)):
            k=int(L*2/.24)
            for i in range(k+1):
                w=-L+2*L*i/k; px,ps=(w,o) if u_==0 else (o,w); d=.075; flat_([[V(x+px-d,s+ps,y+.004),V(x+px,s+ps+d,y+.004)],[V(x+px,s+ps-d,y+.004),V(x+px+d,s+ps,y+.004)]],TR if i%2 else TG)
    def pol(r0,r1,t,h,n=96): a=np.linspace(0,2*np.pi,n+1); flat_(np.stack([np.stack([x+np.cos(a)*q,a*0+y+h,-(s+np.sin(a)*q)],-1) for q in(r0,r1)]),t)
    pol(r*.95,r,TD,.004); pol(r*.84,r*.92,TR,.004); pol(r*.79,r*.815,TD,.004); pol(.001,r*.13,TR,.006); pol(r*.135,r*.165,TD,.006)
    for i in range(12):
        a=i*np.pi/6; f=np.linspace(0,1,13); d=np.array([np.cos(a),0,-np.sin(a)]); e=np.array([-np.sin(a),0,-np.cos(a)]); wd=np.sin(np.pi*f)*.105*r
        for k,(q,t,h) in enumerate(((1,TD,.004),(.78,TG if i%2 else TR,.007))): flat_(np.stack([V(x,s,y+h)+d*(r*(.17+.6*f))[:,None]+e*(wd*q*j)[:,None] for j in(-1,0,1)]),t)
    m=min(hx,hs)-.56; q=(r+m*1.414)/2/1.414
    for i in(-1,1):
        for j in(-1,1):
            a=np.linspace(0,2*np.pi,19); o=V(x+i*(hx-.56-(m-q)),s+j*(hs-.56-(m-q)),y+.004); rr=(m*1.414-r)*.24
            flat_(np.stack([o+np.stack([np.cos(a)*k,a*0,np.sin(a)*k],-1) for k in(.001,rr)]),TR); [flat_([[o+V(rr*(.9),k*.3*rr),o+V(rr*(.9),k*.3*rr+.4*rr)],[o+V(rr*1.45,k*.75*rr),o+V(rr*1.45,k*.75*rr+.25*rr)]],TR) for k in(-1,0)]
def tiles_(x0,x1,s0,s1,y=.05,d=.36):       # cut coloured stone laid in squares
    m=M(); nx,ns=round((x1-x0)/d),round((s1-s0)/d); a,b=(x1-x0)/nx,(s1-s0)/ns; m.quad(V(x0,s0,y-.02),X*(x1-x0),NO*(s1-s0),PLASTER,c(170,156,134),6,6)
    for i in range(nx):
        for j in range(ns): e=min(i,j,nx-1-i,ns-1-j); t=c(74,66,60) if e==0 else (c(206,188,158),c(162,88,66),c(222,212,190),c(92,84,76))[(i%2)*2+(j%2)]; m.stone(V(x0+i*a+.004,s0+j*b+.004,y),X,NO,Y,a-.008,b-.008,0,PAVE,t*(.93+g.R.random()*.12),.006,.012,(1,1))
def screed(x0,x1,s0,s1,y=.04): M().quad(V(x0,s0,y),X*(x1-x0),NO*(s1-s0),PLASTER,c(206,192,164),max(2,int((x1-x0)/.5)),max(2,int((s1-s0)/.5)),noise=.008)
def ceiling(x0,x1,s0,s1,along):        # planks on beams; the beams lie across the short way
    m=M(); w=c(116,86,58); m.quad(V(x0,s0,HC),NO*(s1-s0),X*(x1-x0),WOOD,w*.8,max(2,int((s1-s0)/.6)),max(2,int((x1-x0)/.6)))
    L=(s1-s0) if along=='x' else (x1-x0); k=max(2,round(L/.62))
    for i in range(k): a=(i+.5)*L/k; m.box(V(x0,s0+a-.07,HC-.19),X*(x1-x0),NO*.14,Y*.2,WOOD,w*(.85+g.R.random()*.3),.012,1) if along=='x' else m.box(V(x0+a-.07,s0,HC-.19),X*.14,NO*(s1-s0),Y*.2,WOOD,w*(.85+g.R.random()*.3),.012,1)
def roof(x0,x1,s0,s1,y=HR): M().quad(V(x0,s0,y),X*(x1-x0),NO*(s1-s0),EARTH,c(200,180,146),max(2,int((x1-x0)/.8)),max(2,int((s1-s0)/.8)),noise=.04)
def shut(x0,x1,s0,s1,y): M().quad(V(x0,s0,y-.06),NO*(s1-s0),X*(x1-x0),WOOD,DARK,2,2)      # the shadow pass sees only faces turned away from the sun: this one keeps the sun out of the hollow walls
def table(x,s,L,B,y=.78):       # a chalk-stone table on one turned leg
    m=M(); t=c(232,226,208); m.lathe(V(x,s,.05),[(.24,0),(.24,.07),(.17,.12),(.13,.2),(.12,.5),(.16,.6),(.22,.66),(.22,y-.13)],PLASTER,t,20,far=1); m.box(V(x-L/2,s-B/2,y-.08),X*L,NO*B,Y*.08,PLASTER,t,.012,1); m.box(V(x-L/2+.03,s-B/2+.03,y-.13),X*(L-.06),NO*(B-.06),Y*.055,PLASTER,t*.97,.01,1); rect(V(x-L/2,s-B/2),V(x+L/2,s+B/2),y)
def lamp(x,s): m=M(); T.META.setdefault('lamps',[]).append([x,1.72,-s]); m.lathe(V(x,s,.05),[(.17,0),(.15,.03),(.03,.07),(.018,.4),(.03,.6),(.018,.8),(.02,1.25),(.09,1.3),(.1,1.33),(0,1.33)],PLASTER,BRONZE,12,far=1); m.lathe(V(x,s,1.38),[(.04,0),(.065,.02),(.05,.045),(.02,.05),(0,.04)],CLAY,c(196,140,100),10)
def couch(x,s,L,B,t):       # dining couch along x or s, a mattress and cushions
    m=M(); w=c(110,74,46); a=L>B; [m.lathe(V(x+i*(L/2-.09),s+j*(B/2-.09),.05),[(.05,0),(.06,.05),(.03,.1),(.05,.2),(.035,.3)],WOOD,w,8,far=1) for i in(-1,1) for j in(-1,1)]; m.box(V(x-L/2,s-B/2,.34),X*L,NO*B,Y*.1,WOOD,w,.015,1); m.box(V(x-L/2+.03,s-B/2+.03,.44),X*(L-.06),NO*(B-.06),Y*.14,CLOTH,t,.05,1)
    for i in range(2): p=(i-.5)*(L if a else B)*.5; m.box(V(x+(p-.24 if a else -.16),s+(-.16 if a else p-.24),.57),X*(.48 if a else .32),NO*(.32 if a else .48),Y*.13,CLOTH,[c(168,74,54),c(214,176,104)][i],.05,1)
    rect(V(x-L/2,s-B/2),V(x+L/2,s+B/2),.6)
def house():
    m=M(); SOL.clear(); T.META.update(deep=20.,h=HR+.5); g.lime=T.LIMEF; L=W1-W0; PL=c(230,216,186); door=[(L/2-1.3,L/2+1.3,-.1,3.)]
    slit=lambda w,n,y0=3.1:[((i+.5)*w/n-.22,(i+.5)*w/n+.22,y0,y0+.6) for i in range(n)]
    sides=slit(D1-D0,5); four(D0,D1,W0,W1,-FD,FD-.1,'side',t=.94); hs=dict(f=door+[q for q in slit(L,6) if abs((q[0]+q[1])/2-L/2)>2.4],b=slit(L,5),l=sides,r=sides); four(D0,D1,W0,W1,-.1,HR+.6,'fine',PL,.3,holes=hs); band(D0,D1,W0,W1,-.1,.38,.07,g.lime(1)); band(D0,D1,W0,W1,HR+.5,.14,.09,g.lime(1)*1.03)
    for k,o,u,n in(('f',V(D0,W0),NO,-X),('b',V(D1,W0),NO,X),('l',V(D0,W0),X,-NO),('r',V(D0,W1),X,NO)):
        for a,b,p,q in hs[k]:
            if q-p<1:
                pane(o+u*a+Y*(p-.1)-n*.22,u,b-a,q-p,n,DARK); reveal(o+u*a+Y*(p-.1)+n*.02,u,n,b-a,q-p,.24); bx(o+u*(a-.1)+Y*(p-.24),u,n,b-a+.2,.14,.06,ASHLAR,g.lime(1)*1.04); bx(o+u*(a-.12)+Y*(q-.1),u,n,b-a+.24,.18,.05,ASHLAR,g.lime(1)*1.04); [bx(o+u*(a+.06+.13*i)+Y*(p-.1)-n*.1,u,n,.03,q-p,.03,WOOD,c(92,70,50),.004) for i in range(3)]
    # inner faces of the outer walls, room by room
    I0,I1,S=.4,19.6,9.5; K=c(222,206,176)
    def inner(x0,x1,s0,s1,p,sides):
        if 'f' in sides: p(V(I0,s0),NO,s1-s0,HC,X)
        if 'b' in sides: p(V(I1,s0),NO,s1-s0,HC,-X)
        if 'l' in sides: p(V(x0,-S),X,x1-x0,HC,NO)
        if 'r' in sides: p(V(x0,S),X,x1-x0,HC,-NO)
    inner(I0,4.8,2.6,S,room,'fr'); inner(I0,4.8,-S,-2.6,room,'fl'); inner(5.2,15.,4.7,S,fresco,'r'); inner(5.2,15.,-S,-4.7,fresco,'l'); inner(15.4,I1,4.7,S,room,'br'); inner(15.4,I1,-S,-4.7,room,'bl'); inner(15.4,I1,-4.3,4.3,stucco,'b')
    for q in(-1,1): fresco(V(I0,min(q*1.3,q*2.2)),NO,.9,HC,X); m.quad(V(D0,q*1.3,0),X*(I0-D0),Y*3.,PLASTER,CRM*.9,2,5,flip=q<0)
    plain(V(I0,-1.3,3.),NO,2.6,HC-3.,X,CRM); m.quad(V(D0,-1.3,3.),NO*2.6,X*.7,PLASTER,CRM*.8,4,1)
    for a,b in((W0,-1.3),(1.3,W1)): rect(V(D0,a),V(I0,b),5)
    rect(V(I1,W0),V(D1,W1),5); rect(V(D0,W0),V(D1,-S),5); rect(V(D0,S),V(D1,W1),5)
    for p,u,w,n in((V(.1,W0+.1),NO,8.75,X),(V(.1,1.4),NO,8.65,X),(V(D1-.2,W0+.1),NO,L-.2,-X),(V(D0+.1,W0+.2),X,D1-D0-.2,NO),(V(D0+.1,W1-.2),X,D1-D0-.2,-NO)): core(p-Y*.4,u,w,HR+.3,n)
    # the inner walls
    court=lambda p,u,w,h,n: (stucco if h>3.2 else plain)(p,u,w,h,n)
    dr=lambda mid,w=1.15,t=2.3:(mid-w/2,mid+w/2,t)
    wall(V(5.,-S),NO,X,2*S,[dr(S,2.4,2.9),dr(S+7.),dr(S-7.)],lambda p,u,w,h,n:(court if abs(-(p[2]))<4.4 and w<4 else fresco)(p,u,w,h,n),lambda p,u,w,h,n:plain(p,u,w,h,n))
    for q in(-1,1): wall(V(I0,q*2.4),X,-NO*q,4.4,[dr(2.6)],fresco,room)
    wall(V(5.2,4.5),X,-NO,14.4,[(1.6,8.,3.35)],lambda p,u,w,h,n:(court if p[0]<14.9 else stucco)(p,u,min(w,15.-p[0]) if p[0]<14.9 else w,h,n),fresco); stucco(V(15.4,4.3),X,4.2,HC,-NO)
    wall(V(5.2,-4.5),X,NO,14.4,[dr(4.9,1.5,2.5)],lambda p,u,w,h,n:court(p,u,min(w,15.-p[0]),h,n),fresco); stucco(V(15.4,-4.3),X,4.2,HC,NO)
    for a,b,d,pa,pb in((-S,-4.7,[dr(2.4)],room,fresco),(-4.3,4.3,[dr(4.3,2.2,3.)],stucco,court),(4.7,S,[dr(2.4)],room,fresco)): wall(V(15.2,a),NO,X,b-a,d,pa,pb)
    for x in(8.95,11.05): column(x,4.5,.05,3.3,.2,'dor'); rect(V(x-.25,4.25),V(x+.25,4.75),3)
    for s in(-3.3,-1.35,1.35,3.3): column(12.9,s,.05,3.65,.21,'dor'); rect(V(12.65,s-.25),V(13.15,s+.25),3)
    m.box(V(12.68,-4.3,3.68),X*.44,NO*8.6,Y*.32,ASHLAR,g.lime(1)*1.05,.015,1); m.box(V(12.58,-4.3,4.),X*.62,NO*8.6,Y*.13,ASHLAR,g.lime(1)*1.06,.015,1)
    # ceilings and roofs; the court is open: x 5.2..12.9, |s| < 4.3
    ceiling(I0,4.8,-S,S,'x'); ceiling(5.2,15.,4.7,S,'s'); ceiling(5.2,15.,-S,-4.7,'s'); ceiling(12.9,15.,-4.3,4.3,'x'); ceiling(15.4,I1,-S,S,'x')
    CX,CS=12.75,4.3; roof(D0,5.2,W0,W1); roof(5.2,D1,CS,W1); roof(5.2,D1,W0,-CS); [(roof(*q),shut(*q,HR)) for q in((CX,D1,-CS,CS),)]; [shut(*q,HR) for q in((D0,5.2,W0,W1),(5.2,D1,CS,W1),(5.2,D1,W0,-CS))]      # right out to the outer faces: nothing shines down inside a wall
    for p,u,w,n in((V(5.2,-CS,HC),NO,2*CS,X),(V(CX,-CS,HC),NO,2*CS,-X),(V(5.2,CS,HC),X,CX-5.2,-NO),(V(5.2,-CS,HC),X,CX-5.2,NO)): pane(p,u,w,HR-HC+.2,n,CRM); [bx(p+u*(w*i/8+.003)+Y*(HR-HC+.2)-n*.25,u,n,w/8-.006,.11,.36,ASHLAR,g.lime(1)*1.03,.02) for i in range(8)]; pane(p-n*.25+Y*(HR-HC-.05),u,w,.26,-n,CRM)
    for p,u,w,n in((V(I0-.2,-S,HR-.05),NO,2*S,X),(V(I0,-S-.2,HR-.05),X,14.8,NO),(V(I0,S+.2,HR-.05),X,14.8,-NO)): plain(p,u,w,.6,n,c(214,198,168))
    # the upper floor over the back wing
    U0,UH=15.,2.9; wn=lambda w,n:[((i+.5)*w/n-.36,(i+.5)*w/n+.36,.95,2.05) for i in range(n)]; uh=dict(f=wn(L,5),b=wn(L,5),l=wn(D1-U0,1),r=wn(D1-U0,1)); four(U0,D1,W0,W1,HR+.02,UH+.45,'fine',PL,.72,holes=uh); band(U0,D1,W0,W1,HR+UH+.4,.13,.09,g.lime(1)*1.03); band(U0,D1,W0,W1,HR+.62,.12,.05,g.lime(1)*1.02); roof(U0,D1,W0,W1,HR+UH); shut(U0,D1,W0,W1,HR+UH)
    for x0,x1,s0,s1 in((D0,D0+.7,W0,W1),(D0,15.,W0,W0+.65),(D0,15.,W1-.65,W1)): m.quad(V(x0,s0,HR+.52),X*(x1-x0),NO*(s1-s0),PLASTER,c(214,198,168),2,8)
    for k,o,u,n in(('f',V(U0,W0),NO,-X),('b',V(D1,W0),NO,X),('l',V(U0,W0),X,-NO),('r',V(U0,W1),X,NO)):
        for a,b,p,q in uh[k]:
            z=o+u*a+Y*(HR+p); pane(z-n*.3,u,b-a,q-p,n,DARK); reveal(z+n*.02,u,n,b-a,q-p,.32); bx(z-u*.14-Y*.13,u,n,b-a+.28,.13,.08,ASHLAR,g.lime(1)*1.05); bx(z-u*.16+Y*(q-p),u,n,b-a+.32,.2,.05,ASHLAR,g.lime(1)*1.05); [bx(z+u*e-n*.05,u,n,.1,q-p,.08,ASHLAR,g.lime(1)*1.03) for e in(-.1,b-a)]; [bx(z+u*(e)+n*.03,u,n,(b-a)/2-.02,q-p,.035,WOOD,c(104,76,52)*(.9+g.R.random()*.2),.006) for e in(-(b-a)/2-.02,(b-a)+.04)]
    # floors
    tiles_(I0,4.8,-2.2,2.2); floor(5.2,15.,-4.3,4.3,.05); screed(I0,4.8,2.6,S); screed(I0,4.8,-S,-2.6); screed(5.2,15.,4.3,S); screed(5.2,15.,-S,-4.7); tiles_(15.4,I1,-4.3,4.3,d=.42); screed(15.4,I1,4.7,S); screed(15.4,I1,-S,-4.7); m.box(V(D0-.45,-1.6,-.4),X*1.2,NO*3.2,Y*.45,PAVE,g.lime(.6),.03,1)
    carpet(10.1,7.05,2.2,2.2,1.55); carpet(10.1,-6.9,3.2,1.75,1.2)
    # doors of the house stand open
    for q in(-1,1): leaf(V(.42,q*1.32,.06),X,1.28,2.86,-NO*q,c(122,86,56),4); m.quad(V(.42,q*1.32+q*.001,.06),X*1.28,Y*2.86,WOOD,c(104,74,50),flip=q<0); rect(V(.4,q*1.3-.05),V(1.7,q*1.3+.05),2.9)
    # court: mouth of the cistern with its frame, jars, a bench, a tree of green in a tub
    x,s=8.4,-2.5; ring(V(x,s,.04),[(.82,0),(.82,.5),(.88,.56),(.88,.68)],ASHLAR,g.lime(1)*1.05,28); ring(V(x,s,.04),[(.56,.68),(.54,.6),(.54,.1)],ASHLAR,g.lime(1)*1.05,28); th=np.linspace(0,2*np.pi,29); flat_(np.stack([V(x,s,.72)+np.stack([np.cos(th)*q,th*0,np.sin(th)*q],-1) for q in(.56,.72,.88)]),g.lime(1)*1.05,ASHLAR); m.lathe(V(x,s,.0),[(.54,.16),(0,.16)],EARTH,c(24,28,30),20,far=1); rect(V(x-.85,s-.85),V(x+.85,s+.85),.7); w=c(112,84,56); [m.beam(V(x,s+q*.74,.6),V(x,s+q*.74,2.2),.05,WOOD,w,8,far=1) for q in(-1,1)]; m.beam(V(x,s-.9,2.2),V(x,s+.9,2.2),.06,WOOD,w,8,far=1); m.beam(V(x,s+.05,.3),V(x,s+.05,2.2),.014,THATCH,c(196,170,120),5)
    for i in range(5): g.jar(V(5.65+i*.5,3.85+(i%2)*.1,.05),(g.STORE,g.TERRA[i%5])) ; rect(V(5.4,3.6),V(7.,4.3),.7)
    for a in range(4): m.box(V(6.+a*.8,-4.28,.04),X*.795,NO*.42,Y*.44,ASHLAR,g.lime(1)*1.03,.02,1)
    rect(V(6.,-4.3),V(9.2,-3.86),.45); [m.lathe(V(12.1,q*3.9,.05),[(.2,0),(.3,.1),(.34,.4),(.38,.45),(.38,.52),(.32,.52),(.3,.44),(0,.44)],CLAY,g.TERRA[0],18,far=1) for q in(-1,1)]
    for q in(-1,1): [g.leafy(V(12.1,q*3.9,.62+.22*i),Y*.7,.34-.04*i,46,c(96,122,70)*(.85+g.R.random()*.3),.055,1) for i in range(4)]; rect(V(11.75,q*3.9-.35),V(12.45,q*3.9+.35),.6)
    # the hall of the mosaic: chalk-stone table, basin and tall jars of stone, a lamp
    table(6.1,8.8,1.3,.6); [m.lathe(V(5.75+i*.35,8.8,.78),[(.05,0),(.09,.04),(.1,.12),(.07,.17),(.085,.19),(0,.17)],PLASTER,c(228,220,200),12) for i in range(3)]; [m.lathe(V(13.4+i*.75,9.05,.05),[(.13,0),(.13,.1),(.2,.16),(.27,.3),(.29,.66),(.31,.7),(.31,.76),(.25,.76),(.23,.3),(0,.26)],PLASTER,c(232,226,208),24,far=1) for i in range(2)]; rect(V(13.1,8.75),V(14.5,9.4),.8); lamp(5.6,5.1); lamp(14.5,5.1)
    # the dining room: three couches round a low table
    couch(6.1,-7.1,1.,3.2,c(178,150,108)); couch(10.1,-9.0,4.2,.95,c(150,72,52)); couch(14.2,-7.1,1.,3.2,c(178,150,108)); m.lathe(V(10.1,-7.6,.05),[(.03,0),(.03,.4),(.4,.42),(.42,.45),(.4,.47),(0,.47)],WOOD,c(112,76,48),24,far=1); g.basket(V(10.0,-7.6,.52),g.GOODS[0],.7); lamp(12.6,-9.1); lamp(7.6,-9.1)
    # the great hall: a long table of stone against the back wall, two chairs' height benches, lamps
    table(18.9,-1.2,.62,1.5); table(18.9,1.2,.62,1.5); [m.lathe(V(18.9,k,.78),[(.06,0),(.05,.03),(.12,.1),(.13,.2),(.06,.3),(.05,.36),(.075,.39),(0,.36)],CLAY,g.TERRA[4],14) for k in(-1.5,-.9,1.1)]; g.basket(V(18.9,1.6,.78),g.GOODS[5],.8)
    for q in(-1,1): m.box(V(16.2,q*3.95-.22,.04),X*2.4,NO*.44,Y*.42,WOOD,c(116,80,52),.02,1); m.box(V(16.22,q*3.95-.2,.46),X*2.36,NO*.4,Y*.07,CLOTH,c(150,72,52),.025,1); rect(V(16.2,q*3.95-.22),V(18.6,q*3.95+.22),.5); lamp(19.2,q*3.2)
    lamp(.85,3.1); lamp(4.35,9.1); lamp(4.4,-3.); lamp(2.2,-9.1); [lamp(15.8,q*9.1) for q in(-1,1)]
    # the stepped bath behind a plastered curb, and the store room of the kitchen
    p=c(212,210,200); a0,a1,b0,b1=1.2,4.,5.6,8.9
    for x0,x1,s0,s1 in((a0-.3,a0,b0-.3,b1+.3),(a1,a1+.3,b0-.3,b1+.3),(a0,a1,b1,b1+.3)): m.box(V(x0,s0,-.1),X*(x1-x0),NO*(s1-s0),Y*.72,PLASTER,p,.04,1)
    for i in range(3): m.box(V(a0,b0-.95+i*.3,-.1),X*(a1-a0),NO*.31,Y*(.1+.2*(i+1)-.02),PLASTER,p*.98,.025,1)
    for i in range(5): m.box(V(a0,b0+i*.36,-.1),X*(a1-a0),NO*.37,Y*(.66-.1*(i+1)),PLASTER,p*(.97-.04*i),.025,1)
    m.box(V((a0+a1)/2-.09,b0-.3,.1),X*.18,NO*2.,Y*.56,PLASTER,p,.04,1); m.quad(V(a0,b0+1.8,.1),X*(a1-a0),NO*(b1-b0-1.8),PLASTER,p*.62,4,3); m.quad(V(a0,b0+.62,.4),X*(a1-a0),NO*(b1-b0-.62),PLASTER,c(82,112,112),6,6); rect(V(a0-.3,b0-.3),V(a1+.3,b1+.3),.7)
    for i in range(8): g.jar(V(.85+(i%2)*.55,-9.+(i//2)*.62,.05),(g.STORE,g.TERRA[g.R.integers(5)]))
    rect(V(.4,-9.4),V(1.75,-6.8),.8); m.box(V(3.,-9.45,.0),X*1.7,NO*.75,Y*.82,RUBBLE,g.lime(1),.04,1); m.box(V(2.95,-9.45,.82),X*1.8,NO*.8,Y*.07,PLASTER,CRM*.9,.02,1); rect(V(3.,-9.45),V(4.7,-8.7),.9); [m.lathe(V(3.4+i*.5,-9.1,.89),*(lambda k:(k,CLAY,g.TERRA[1]*.8))(g.COOK),14) for i in range(3)]
    for k,(x,s) in enumerate(((16.,5.3),(16.6,5.4),(19.2,8.9),(16.1,-9.),(16.8,-9.1),(19.2,-5.3))): g.jar(V(x,s,.05),(g.STORE,g.TERRA[k%5])) if k%3 else m.lathe(V(x,s,.05),g.SACK,CLOTH,c(190,166,124),12)
    for q in(-1,1): m.box(V(18.55,q*7.1-.95,.04),X*.95,NO*1.9,Y*.4,WOOD,c(112,78,50),.02,1); m.box(V(18.58,q*7.1-.92,.44),X*.9,NO*1.84,Y*.15,CLOTH,c(206,186,150),.05,1); rect(V(18.55,q*7.1-.95),V(19.5,q*7.1+.95),.6)
    json.dump(SOL,open('mansion-solids.json','w'))
T.add('mt9_q0',solo(house,1600))

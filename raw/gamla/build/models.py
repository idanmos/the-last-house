# Things that stand in the town, modelled once and placed many times. x = along, y = up, z = to the right of x seen from above.
import numpy as np, pickle
from kit import *
import kit
W=c(116,88,62); B=c(108,101,93); CL=c(255,255,255)*.95
def M(f): m=Mesh(); f(m); return m.done()
def leaf(m,z):                                    # plank door 1.05 x 1.95; z: leaf runs into the room (open)
    u=[0,0,1.] if z else [1.,0,0]; n=[-1.,0,0] if z else [0,0,1.]
    u,n=np.array(u),np.array(n)
    for k in range(5): m.box(np.array([0,.02,0])+u*(.02+.2*k)-n*.03,u*.195,[0,1.93,0],n*.05,WOOD,W*(.85+.3*R.random()),.006)
    for y in(.35,1.55): m.box(np.array([0,y,0])+u*.03+n*.02,u*.96,[0,.12,0],n*.035,WOOD,W*.8,.006); m.box(np.array([0,y,0])+u*.03-n*.065,u*.96,[0,.12,0],n*.035,WOOD,W*.8,.006)
def jar(prof,h=0,hand=True):
    def f(m):
        m.lathe([0,0,0],prof,CLAY,CL,seg=14)
        if hand:
            r=max(p[0] for p in prof); y=prof[-1][1]
            for s in(-1,1): m.beam([s*.09,y-.05,0],[s*(r*.72),y-.1,0],.016,CLAY,CL*.95); m.beam([s*r*.72,y-.1,0],[s*r*.8,y-.24,0],.016,CLAY,CL*.95)
    return f
def rough(m,rx,ry,rz,tint,layer=RUBBLE,n=7,seed=0,k=.22,at=(0,0,0)):   # a lump of stone
    g=np.random.default_rng(seed); a=np.linspace(0,2*np.pi,n+2); b=np.linspace(0,np.pi,n); d=1+(g.random((n,n+2))-.5)*2*k; d[:,-1]=d[:,0]; d[0]=d[0].mean(); d[-1]=d[-1].mean(); sg=lambda x:np.sign(x)*np.abs(x)**.75
    G=np.stack([rx*sg(np.sin(b))[:,None]*sg(np.cos(a))*d,ry*sg(np.cos(b))[:,None]*d+np.zeros(n+2),rz*sg(np.sin(b))[:,None]*sg(np.sin(a))*d],-1)+np.array(at); m.sheet(G,layer,tint,flip=False)
def column(kind):
    def f(m):
        r=.235; S=B*1.12; H=4.9; cap=.36
        m.box([-.31,0,-.31],[.62,0,0],[0,.12,0],[0,0,.62],ASHLAR,S)
        m.lathe([0,.12,0],[(.30,0),(.31,.05),(.30,.1),(.265,.12),(.262,.17),(.285,.2),(.28,.25),(.25,.28),(r,.31)],ASHLAR,S,24)
        y=.43; k=0
        while y<H-cap-.02:                          # drums
            h=min([.62,.7,.56,.66][k%4],H-cap-y); h=H-cap-y if H-cap-y-h<.25 else h; t=S*(.92+.16*R.random()); m.lathe([0,y,0],[(r-.008,.0),(r,.008),(r,h-.008),(r-.008,h)],ASHLAR,t,24); y+=h; k+=1
        if kind=='heart':
            for dx,dz in((.2,0),(0,.2)): m.lathe([dx,.43,dz],[(r,0),(r,H-cap-.43)],ASHLAR,S,20)
            m.box([-.05,0,-.05],[.5,0,0],[0,.43,0],[0,0,.5],ASHLAR,S)
        y=H-cap
        m.lathe([0,y,0],[(r-.01,0),(r+.012,.02),(r+.012,.045),(r-.004,.06),(r,.13),(.27,.17),(.33,.22),(.335,.24)],ASHLAR,S,24)
        if kind=='ion':
            for z in(-.2,.2): m.beam([-.36,y+.19,z],[.36,y+.19,z],.02,ASHLAR,S); 
            for x in(-.27,.27):
                m.beam([x,y+.15,-.27],[x,y+.15,.27],.085,ASHLAR,S,14)
                for z in(-.275,.275):
                    for q in range(3): m.lathe([x,y+.15,z],[(.07-.022*q,0),(.07-.022*q,.012)],ASHLAR,S*(1.1-.15*q),12,tilt=np.array([[1,0,0],[0,0,-1],[0,1,0]]) if z>0 else np.array([[1,0,0],[0,0,1],[0,-1,0]]))
            m.box([-.33,y+.24,-.29],[.66,0,0],[0,.12,0],[0,0,.58],ASHLAR,S)
        else:
            q=.46 if kind=='heart' else .335; m.box([-.335,y+.24,-.335],[.335+q,0,0],[0,.12,0],[0,0,.335+q],ASHLAR,S)
            if kind=='dor':                          # simplified meander round the neck
                for k in range(16): a=k/16*6.2832; m.box([np.cos(a)*(r+.001)-.03*np.sin(a)*-1,y+.075+(k%2)*.02,np.sin(a)*(r+.001)-.03*np.cos(a)],[-np.sin(a)*.06,0,np.cos(a)*.06],[0,.012,0],[np.cos(a)*-.012,0,np.sin(a)*-.012],ASHLAR,S*1.1,.002)
    return f
def mill(m):   # Olynthus hand mill
    m.box([-.3,0,-.24],[.6,0,0],[0,.2,0],[0,0,.48],RUBBLE,B*.8,.02); m.box([-.22,.2,-.2],[.44,0,0],[0,.13,0],[0,0,.4],RUBBLE,B*.75,.02); m.beam([-.5,.36,0],[.45,.36,0],.025)
def roller(m):
    a=np.linspace(0,2*np.pi,15); G=np.array([[[x,np.cos(t)*r,np.sin(t)*r] for t in a] for x,r in((-.36,.02),(-.36,.13),(-.34,.155),(0,.16),(.34,.155),(.36,.13),(.36,.02))]); m.sheet(G,RUBBLE,B)
def mat(m): g=np.linspace(-1,1,9); X,Z=np.meshgrid(g*.95,g*.45); m.sheet(np.stack([X,.012+.01*np.sin(X*5+Z*3),-Z],-1),CLOTH,CL,flip=False)
def basket(m): m.lathe([0,0,0],[(.01,.0),(.17,.0),(.23,.12),(.25,.26),(.26,.28),(.235,.27),(.2,.1),(.0,.06)],THATCH,c(190,150,96),14)
def booth(m):
    for x in(-1.1,1.1):
        for z in(-.9,.9): m.beam([x,0,z],[x*.98,2.0,z],.04,wob=.03)
    for z in(-.9,.9): m.beam([-1.3,2.02,z],[1.3,2.05,z],.035)
    for x in np.linspace(-1.2,1.2,7): m.beam([x,2.08,-1.15],[x+.05,2.08,1.15],.022)
    g=np.linspace(-1,1,12); X,Z=np.meshgrid(g*1.35,g*1.2); G=np.stack([X,2.13+.05*np.sin(X*7+Z*5)+.04*np.sin(Z*11),-Z],-1); m.sheet(G,THATCH,c(150,140,88),two=True)
def ladder(m):
    for x in(-.2,.2): m.beam([x,0,0],[x,3.05,.6],.03,wob=.02)
    for k in range(9): t=(k+.7)/9.6; m.beam([-.26,3.05*t,.6*t],[.26,3.05*t,.6*t],.02)
def tabun(m): m.lathe([0,0,0],[(.42,0),(.43,.15),(.38,.32),(.26,.44),(.2,.46),(.17,.44),(.24,.3),(.3,.05),(0,.04)],EARTH,c(150,116,88),16); m.lathe([0,.02,0],[(.2,.03),(.0,.05)],EARTH,c(40,34,30),10)
def wood(m):
    for k in range(18): r=.03+.03*R.random(); m.beam([-.5+R.random()*.1,.05+.09*(k//5),-.2+.1*(k%5)+R.random()*.03],[.45+R.random()*.15,.05+.09*(k//5)+R.random()*.03,-.2+.1*(k%5)],r)
def truss(m):    # 7 m across
    for a,b,r in(([-3.7,.0,0],[3.7,0,0],.13),([-3.7,.05,0],[0,1.36,0],.1),([3.7,.05,0],[0,1.36,0],.1),([0,0,0],[0,1.3,0],.08),([-1.8,.02,0],[-1.8,.68,0],.06),([1.8,.02,0],[1.8,.68,0],.06)): m.beam(a,b,r,sides=8)
def rosette(m,at,r):
    for k in range(6):
        a=k*np.pi/3; g=np.linspace(0,1,7); w=np.sin(g*np.pi)*r*.2; ax,ay=np.cos(a),np.sin(a); G=np.array([[[at[0]+ax*t*r+s*-ay*q,at[1]+ay*t*r+s*ax*q,at[2]+.02*(1-abs(s))] for t,q in zip(g,w)] for s in(-1,0,1)]); m.sheet(G,ASHLAR,B*1.35)
    a=np.linspace(0,6.2832,29); m.sheet(np.array([[[at[0]+np.cos(t)*q*r,at[1]+np.sin(t)*q*r,at[2]+z] for t in a[::-1]] for q,z in((1.05,0),(1.1,.025),(1.18,.025),(1.24,0))]),ASHLAR,B*1.35)
def lintel(m):   # x along the wall; the face looks to -z
    m.box([-1.15,0,-.12],[2.3,0,0],[0,.52,0],[0,0,.3],ASHLAR,B*1.15,.012)
    q=Mesh(); rosette(q,(0,.26,.121),.17)
    for s in(-1,1):   # palm on each side, as on the lintel of the western quarter
        q.box([s*.62-.02,.08,.12],[.04,0,0],[0,.26,0],[0,0,.02],ASHLAR,B*1.35,.004)
        for k in range(11): a=np.pi*(k+.5)/11; q.box([s*.62,.33,.12],[np.cos(a)*.17,np.sin(a)*.13-.02,0],[-np.sin(a)*.018,np.cos(a)*.018,0],[0,0,.018],ASHLAR,B*1.35,.003)
    for p in q.b: m.add(p[0]*[-1,1,-1],p[1]*[-1,1,-1],p[2],p[3],p[4],p[5],p[6])
    for o in q.q: o=list(o); o[0]=np.array(o[0])*[-1,1,-1]; o[1],o[2],o[3]=[np.array(v)*[-1,1,-1] for v in o[1:4]]; m.q.append(tuple(o))
def syndoor(m):   # two leaves standing open into the hall, +x and -x sides; hall lies to +z
    for s in(-1,1):
        for k in range(4): m.box([s*.72-.03,.03,.1+.18*k],[.06,0,0],[0,2.55,0],[0,0,.176],WOOD,W*(.7+.25*R.random()),.006)
        for y in(.4,1.3,2.2): m.box([s*.72-.045,y,.1],[.09,0,0],[0,.12,0],[0,0,.72],WOOD,W*.65,.006)
def basin(m): m.lathe([0,0,0],[(.3,0),(.3,.55),(.25,.6),(.19,.58),(.17,.15),(0,.12)],PLASTER,c(205,196,178),18)
def stand(m): m.box([-.45,0,-.35],[.9,0,0],[0,.12,0],[0,0,.7],WOOD,W); m.box([-.06,.12,-.06],[.12,0,0],[0,.8,0],[0,0,.12],WOOD,W); m.box([-.42,.92,-.3],[.84,0,0],[0,.05,.14],[0,-.12,.55],WOOD,W); m.box([-.34,1.0,-.2],[.3,0,0],[0,.03,0],[0,-.08,.4],CLOTH,c(226,212,180)); m.beam([-.36,1.02,-.24],[-.36,.92,.26],.05,CLOTH,c(222,206,170),10); m.beam([0,1.02,-.24],[0,.92,.26],.05,CLOTH,c(222,206,170),10)
def lampstand(m): m.lathe([0,0,0],[(.2,0),(.2,.03),(.05,.08),(.03,.2),(.03,1.2),(.06,1.25),(.14,1.3),(.14,1.32),(0,1.31)],CLAY,c(120,84,52),12); m.lathe([0,1.32,0],[(0,0),(.05,.0),(.06,.03),(.02,.045),(0,.045)],CLAY,c(190,140,100),10)
def pilaster(m):
    S=B*1.12; m.box([-.3,0,-.22],[.6,0,0],[0,.2,0],[0,0,.44],ASHLAR,S)
    for k in range(5): m.box([-.24,.2+.56*k,-.18],[.48,0,0],[0,.555,0],[0,0,.36],ASHLAR,S*(.93+.14*R.random()))
    m.box([-.27,3.,-.2],[.54,0,0],[0,.14,0],[0,0,.4],ASHLAR,S); m.box([-.33,3.14,-.24],[.66,0,0],[0,.16,0],[0,0,.48],ASHLAR,S)
def corbel(m): m.box([-.25,0,-.4],[.5,0,0],[0,.2,0],[0,0,.8],RUBBLE,B)
def arch(m):     # stone arch across the press room: x from -2.6 to 2.6, .6 thick
    S=B*1.08
    for s in(-1,1):
        for k in range(4): m.box([s*2.5-.3,.3*k,-.3],[.6,0,0],[0,.298,0],[0,0,.6],ASHLAR,S*(.9+.2*R.random()),.015)
    n=15; r0,r1=2.2,2.65; cy=1.2
    for k in range(n):
        a0,a1=np.pi*k/n+.004,np.pi*(k+1)/n-.004; p=lambda r,a:np.array([r*np.cos(a),cy+r*.86*np.sin(a),0]); t=S*(.9+.2*R.random())
        for z,sg in((.3,1),(-.3,-1)): G=[[p(r0,a0),p(r0,a1)],[p(r1,a0),p(r1,a1)]]; m.sheet(np.array(G)+[0,0,z],ASHLAR,t,flip=sg>0)
        m.sheet(np.array([[p(r0,a0)+[0,0,-.3],p(r0,a1)+[0,0,-.3]],[p(r0,a0)+[0,0,.3],p(r0,a1)+[0,0,.3]]]),ASHLAR,t*.95,flip=False)
def slabbeam(m): m.box([-2.,0,-.24],[4,0,0],[0,.2,0],[0,0,.48],RUBBLE,B*.95,.02)
def crusher(m):  # round basin with one upright crushing stone
    S=B; m.lathe([0,0,0],[(.95,0),(1.0,.35),(1.0,.62),(.9,.64),(.86,.5),(.22,.48),(.2,.8),(0,.8)],RUBBLE,S,28)
    a=np.linspace(0,2*np.pi,25); G=np.array([[[x,1.0+np.cos(t)*r,np.sin(t)*r] for t in a] for x,r in((.28,.02),(.28,.45),(.31,.5),(.62,.5),(.65,.45),(.65,.02))]); m.sheet(G,RUBBLE,S*1.05); m.beam([-.1,1.0,0],[1.9,1.02,0],.05,sides=8); m.beam([0,.6,0],[0,1.3,0],.06,sides=8)
def press(m):    # lever press: x along the beam, beam 4.6 m, bed at x=-.6
    S=B; m.lathe([-.9,0,0],[(.55,0),(.57,.28),(.5,.32),(.44,.29),(.36,.29),(.34,.33),(0,.33)],RUBBLE,S,24); m.lathe([-.2,0,.62],[(.36,0),(.37,.2),(.3,.21),(.27,.05),(0,.03)],RUBBLE,S*.95,20)
    for k in range(6): m.lathe([-.9,.33+.09*k,0],[(.28,0),(.33,.04),(.3,.09),(0,.09)],THATCH,c(110,92,58),16)
    m.box([-1.22,.87,-.3],[.64,0,0],[0,.07,0],[0,0,.6],WOOD,W*.8); m.beam([-2.5,1.15,0],[2.3,1.28,0],.14,WOOD,W*.85,8,taper=.8,wob=.03)
    for k in range(3): x=.9+.55*k; m.box([x-.2,.02,-.22],[.4,0,0],[0,.62,0],[0,0,.44],RUBBLE,S*(.9+.15*R.random()),.03); m.beam([x,.64,0],[x,1.24,0],.018,CLOTH,c(150,124,84))
    m.box([-2.75,.75,-.45],[.3,0,0],[0,.9,0],[0,0,.9],RUBBLE,S,.03)
def ram(m):      # ram under a hide roof; x points to the wall (to -x: the town), 9 m
    for z in(-1.5,1.5):
        for x in(-3.6,-1.2,1.2,3.6): m.beam([x,.2,z],[x,2.5,z],.09,sides=8); m.beam([x,2.5,z],[x,3.6,0],.07,sides=8)
        m.beam([-4,.55,z],[4,.55,z],.1,sides=8); m.beam([-4,2.5,z],[4,2.5,z],.09,sides=8)
        for x in(-3.,3.): m.sheet(np.array([[[x+np.cos(t)*r,.5+np.sin(t)*r,z*1.12+q] for t in np.linspace(0,6.2832,19)] for r,q in((.02,-.07),(.5,-.07),(.5,.07),(.02,.07))]),WOOD,W*.8,two=True)
        g=np.linspace(0,1,8); X,V=np.meshgrid(np.linspace(-4.2,4.2,16),g); m.sheet(np.stack([X,2.35+1.35*V+.04*np.sin(X*5+V*4),z*1.12*(1-V)],-1),CLOTH,c(120,92,66),two=True)
        X,V=np.meshgrid(np.linspace(-4.1,4.1,16),g); m.sheet(np.stack([X,.7+1.75*V,z*1.1+.05*np.sin(X*6+V*3)],-1),CLOTH,c(126,98,70),two=True)
    m.beam([-4,3.68,0],[4,3.68,0],.08,sides=8); m.beam([4.4,1.6,0],[-5.2,1.6,0],.2,sides=10); m.lathe([-5.2,1.6,0],[(.22,0),(.26,.1),(.26,.3),(.16,.45),(0,.5)],CLAY,c(70,66,64),12,tilt=np.array([[0,-1,0],[1,0,0],[0,0,1.]]))
    for x in(-2.5,0,2.5): m.beam([x,3.55,0],[x,1.75,0],.03,CLOTH,c(150,124,84))
def beam(m): m.beam([-2.05,0,0],[2.05,0,0],.085,wob=.04,sides=7)
P1=[(.05,0),(.16,.05),(.23,.2),(.25,.35),(.22,.48),(.12,.56),(.085,.6),(.085,.68),(.1,.7),(.07,.69),(.06,.6),(.0,.55)]; P2=[(.08,0),(.13,.04),(.17,.15),(.16,.26),(.09,.33),(.075,.4),(.09,.42),(.06,.41),(.05,.33),(0,.3)]
def awn(stripe):
    def f(m):       # hangs from the wall at z=0 out over the street (-z)
        for x in(-1.05,1.05): m.beam([x,-.02,.02],[x*1.02,-.2,-1.12],.022); m.beam([x,-.75,.02],[x*1.0,-.17,-.95],.018)
        m.beam([-1.2,-.2,-1.1],[1.2,-.2,-1.1],.022,wob=.01); n=8 if stripe else 1
        for k in range(n):
            x0,x1=-1.15+2.3*k/n,-1.15+2.3*(k+1)/n; X,V=np.meshgrid(np.linspace(x0,x1,4 if stripe else 14),np.linspace(0,1,9)); y=.0-.19*V-.11*np.sin(np.pi*V)*(.75+.35*np.sin(X*2.6))+.012*np.sin(X*9); g=np.stack([X,y,.03-1.15*V],-1); tn=CL if not stripe or k%2 else c(236,220,190)*1.0 if False else CL*.52
            m.sheet(g,CLOTH,tn,flip=True,two=True); q=np.linspace(0,1,3); X2,V2=np.meshgrid(np.linspace(x0,x1,4 if stripe else 14),q); m.sheet(np.stack([X2,-.19-.2*V2+.0*X2-.02*np.sin(X2*8)*V2,-1.12-.03*np.sin(X2*7)*V2],-1),CLOTH,tn,flip=True,two=True)
    return f
def heap(m,at,r,tint,size,n,seed,layer=CLAY):
    g=np.random.default_rng(seed); m.lathe(at,[(r,0),(r*.7,r*.28),(0,r*.42)],layer,tint*.7,10)
    for k in range(n): a,q=g.random()*6.28,np.sqrt(g.random())*r*.85; h=r*.42*(1-(q/r)**2); rough(m,size,size*.95,size,tint*(.8+.4*g.random()),layer,7 if size>.04 else 5,seed*50+k,.06,(at[0]+np.cos(a)*q,at[1]+h,at[2]+np.sin(a)*q))
def stall(kind):
    def f(m):
        for x in(-.68,.68):
            for z in(-.2,.2): m.beam([x,0,z],[x*.97,.72,z],.03)
        for k in range(3): m.box([-.78,.72,-.27+.18*k],[1.56,0,0],[0,.035,0],[0,0,.172],WOOD,W*(.85+.3*R.random()),.005)
        y=.755
        def tray(x,z,r,tint,s,n,sd): m.lathe([x,y,z],[(0,.0),(r*.8,0),(r,.09),(r*1.04,.1),(r*.93,.09),(r*.75,.04),(0,.04)],THATCH,c(190,150,96),12); heap(m,[x,y+.05,z],r*.86,tint,s,n,sd)
        if kind==1: tray(-.55,0,.19,c(60,54,40),.016,26,1); tray(-.12,.02,.19,c(112,46,34),.042,9,2); tray(.3,0,.17,c(104,62,74),.026,14,3); tray(.62,.04,.13,c(214,190,140),.012,18,4)
        else:
            for x,z,s in((-.62,.05,.5),(-.4,-.08,.42),(-.18,.08,.55),(.08,-.05,.45)): m.lathe([x,y,z],P2,CLAY,c(186,126,88)*(.85+.3*R.random()),12,scale=s)
            for k in range(4): m.lathe([.45,y+.035*k,0],[(.06,0),(.1,.01),(.16,.05),(.165,.055),(.09,.015),(0,.012)],CLAY,c(190,128,90),14)
            for k in range(3): m.lathe([.68,y+.02*k,.04],[(0,0),(.1,.0),(.11,.012),(.1,.02),(0,.024)],EARTH,c(196,152,98),12)
    return f
def bench(m):
    for x in(-.52,.52): m.box([x-.14,0,-.17],[.28,0,0],[0,.32,0],[0,0,.34],RUBBLE,B*.9,.02)
    m.box([-.78,.32,-.21],[1.56,0,0],[0,.13,0],[0,0,.42],RUBBLE,B*1.05,.018)
def sack(m): m.lathe([0,0,0],[(0,0),(.2,.0),(.25,.08),(.26,.25),(.23,.42),(.17,.5),(.2,.56),(.17,.55),(.13,.5),(0,.49)],CLOTH,c(196,170,126),14,squash=.95); heap(m,[0,.47,0],.13,c(206,176,116),.01,0,5)
def qalal(m): m.lathe([0,0,0],[(.17,0),(.18,.04),(.12,.08),(.12,.14),(.2,.2),(.235,.3),(.245,.62),(.265,.64),(.265,.7),(.235,.7),(.215,.62),(.2,.3),(0,.24)],PLASTER,c(196,184,158),20)
def tools(m): m.beam([-.25,0,-.32],[-.12,1.6,-.02],.018,wob=.01); m.box([-.32,.0,-.4],[.16,0,0],[0,.02,.03],[0,-.02,.18],CLAY,c(66,60,56),.004); m.beam([.1,0,-.3],[.02,1.5,-.02],.016,wob=.01); m.beam([.3,0,-.26],[.34,1.35,-.02],.02,wob=.02); [m.beam([.3+.03*k,.0,-.3],[.3,.35,-.24],.008,THATCH,c(176,150,92)) for k in range(-3,4)]
def rug(m):        # a woven cloth over a peg rail
    m.beam([-.62,0,-.03],[.62,0,-.03],.018)
    for k,(a,b,t) in enumerate(((0,.14,.6),(.14,.24,1),(.24,.3,.45),(.3,.95,1),(.95,1.01,.45),(1.01,1.12,1),(1.12,1.26,.6))): X,V=np.meshgrid(np.linspace(-.52,.52,14),np.linspace(a,b,3)); m.sheet(np.stack([X,-V+.0,-.05-.018*np.sin(X*11+V*2)*V],-1),CLOTH,CL*t,flip=True,two=True)
def beamend(m): m.beam([0,0,.1],[0,-.01,-.34],.075,WOOD,W*.95,8,wob=.01)
def loom(m):       # upright loom with clay weights
    for x in(-.72,.72): m.beam([x,0,-.3],[x,1.85,.18],.035)
    m.beam([-.85,1.82,.17],[.85,1.82,.17],.04); m.beam([-.75,.7,-.11],[.75,.7,-.11],.02); X,V=np.meshgrid(np.linspace(-.6,.6,8),np.linspace(0,1,4)); m.sheet(np.stack([X,1.8-.75*V,.14-.2*V],-1),CLOTH,CL,flip=True,two=True)
    for k in range(18): x=-.58+1.16*k/17; m.beam([x,1.06,-.06],[x,.3,-.24],.004,CLOTH,CL*.9,3); m.lathe([x,.2,-.24],[(.0,0),(.028,.01),(.03,.06),(.012,.1),(0,.1)],CLAY,c(160,112,82),6)
def laundry(m):
    for x in(-1.5,1.5): m.beam([x,0,0],[x*1.02,1.95,0],.03,wob=.02)
    a=np.linspace(-1.5,1.5,9); y=1.88-.12*(1-(a/1.5)**2)
    for k in range(8): m.beam([a[k],y[k],0],[a[k+1],y[k+1],0],.008,CLOTH,c(170,150,110),4)
    for x0,w_,h,t in((-1.25,.8,1.0,c(226,214,190)),(-.3,.55,.8,c(150,86,62)),(.45,.75,1.15,c(210,190,150))): X,V=np.meshgrid(np.linspace(x0,x0+w_,9),np.linspace(0,1,8)); m.sheet(np.stack([X,1.88-.12*(1-(X/1.5)**2)-h*V,.05*np.sin(X*9+V*2)*V],-1),CLOTH,t,flip=True,two=True)
def fruit(m): mat(m); g=np.random.default_rng(9); [rough(m,.024,.012,.024,c(120,78,58)*(.7+.5*g.random()),CLAY,4,300+k,.1,(-.8+1.6*g.random(),.03,-.36+.72*g.random())) for k in range(46)]
# ---- the siege and the old presses
def shot(kind,flat):       # an arrow (reed, three feathers, iron head with three wings) or a catapult bolt; flies to +x, stuck in the ground or lying on it
    def f(m):
        L,r=(.72,.0045) if kind=='arrow' else (.42,.013); a=0. if flat else np.radians(38 if kind=='arrow' else 48); d=np.array([np.cos(a),-np.sin(a),0]); up=np.array([np.sin(a),np.cos(a),0]); sd=np.array([0,0,1.]); tip=np.array([L*.5,.02,0]) if flat else np.array([.03,-.045,0]); b=tip-d*L; I=c(74,58,50)
        m.beam(b,tip-d*.05,r,WOOD,c(186,158,104) if kind=='arrow' else c(140,108,74),4)
        if kind=='arrow':
            for k in range(3): q=np.cos(k*2.094)*up+np.sin(k*2.094)*sd; m.sheet(np.array([[b+d*.03+q*.004,b+d*.15+q*.004],[b+d*.01+q*.022,b+d*.13+q*.016]]),CLOTH,c(206,196,176),two=True); m.sheet(np.array([[tip-d*.05+q*.003,tip],[tip-d*.055+q*.013,tip]]),CLAY,I,two=True)
        else:
            m.beam(tip-d*.09,tip,.012,CLAY,I,4,taper=.1)
            for k in(0,1): q=[up,sd][k]; m.sheet(np.array([[b+q*.03,b+d*.12+q*.022],[b-q*.03,b+d*.12-q*.022]]),WOOD,c(150,120,84),two=True)
    return f
def hearth(m):             # a small fire between stones, burnt out
    for k in range(7): a=k*.9; rough(m,.085,.07,.075,c(96,90,84)*(.8+.3*R.random()),RUBBLE,5,400+k,.2,(.3*np.cos(a),.04,.3*np.sin(a)))
    m.lathe([0,0,0],[(.27,.004),(.18,.03),(0,.045)],EARTH,c(96,92,88),12)
    for k in range(5): a=k*1.3; m.beam([.16*np.cos(a),.05,.16*np.sin(a)],[-.1*np.cos(a+.5),.07,-.1*np.sin(a+.5)],.018,WOOD,c(38,34,32),5)
def crushstone(m): a=np.linspace(0,2*np.pi,25); m.sheet(np.array([[[np.cos(t)*r,y,np.sin(t)*r] for t in a] for r,y in((.09,.0),(.45,0),(.5,.04),(.5,.3),(.45,.35),(.1,.35),(.09,.1),(0,.08))]),RUBBLE,B,flip=True)
def pressbed(m): m.lathe([0,0,0],[(.55,0),(.57,.28),(.5,.32),(.44,.29),(.36,.29),(.34,.33),(0,.33)],RUBBLE,B,24)
def weight(m): m.box([-.24,0,-.21],[.48,0,0],[0,.5,0],[0,0,.42],RUBBLE,B,.04); m.beam([0,.49,-.09],[0,.505,.09],.03,RUBBLE,B*.45,6)
def hourmill(m):           # lower cone and hourglass upper stone, with the wooden pole that turns it
    m.lathe([0,0,0],[(.62,0),(.63,.22),(.5,.26),(.42,.3),(.26,.62),(0,.72)],RUBBLE,B*.95,26); m.lathe([0,0,0],[(.4,.36),(.43,.38),(.42,.5),(.27,.76),(.26,.84),(.4,1.12),(.42,1.2),(.36,1.21),(.3,1.12),(.14,.84),(0,.82)],RUBBLE,B*1.05,26)
    for s in(-1,1): m.box([s*.33-.08,.73,-.07],[.16,0,0],[0,.16,0],[0,0,.14],RUBBLE,B,.02)
    m.beam([-1.05,.81,0],[1.05,.81,0],.04,sides=8)
LIB=dict(awning=awn(0),awning2=awn(1),stall=stall(1),stall2=stall(2),bench=bench,sack=sack,qalal=qalal,tools=tools,rug=rug,beamend=beamend,loom=loom,laundry=laundry,fruit=fruit,door=lambda m:leaf(m,1),doorshut=lambda m:leaf(m,0),jar=jar(P1),jar2=jar(P2),bowl=jar([(.06,0),(.1,.02),(.17,.09),(.18,.11),(.155,.1),(.09,.04),(0,.03)],hand=False),roller=roller,mat=mat,basket=basket,booth=booth,ladder=ladder,tabun=tabun,mill=mill,wood=wood,beam=beam,stone=lambda m:rough(m,.3,.2,.24,CL*.98,seed=4),ballista=lambda m:rough(m,.1,.1,.1,CL,k=.05,n=8,seed=2),coldor=column('dor'),colion=column('ion'),colheart=column('heart'),truss=truss,lintel=lintel,synDoor=syndoor,basin=basin,stand=stand,lampstand=lampstand,pilaster=pilaster,corbel=corbel,arch=arch,slabbeam=slabbeam,crusher=crusher,press=press,ram=ram)
LIB.update(arrow=shot('arrow',0),arrowflat=shot('arrow',1),bolt=shot('bolt',0),boltflat=shot('bolt',1),hearth=hearth,crushstone=crushstone,pressbed=pressbed,weight=weight,hourmill=hourmill)
if __name__=='__main__':
    out={k:M(f) for k,f in LIB.items()}; pickle.dump(out,open('models.pkl','wb'))
    for k,m in out.items():
        P,F=m['P'],m['F']; cn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); bad=((cn*m['N'][F].mean(1)).sum(1)<0).mean(); print(k,len(P),len(F),'faces against normals %.2f'%bad,P.min(0).round(2),P.max(0).round(2))

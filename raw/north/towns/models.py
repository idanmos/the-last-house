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
LIB=dict(door=lambda m:leaf(m,1),doorshut=lambda m:leaf(m,0),jar=jar(P1),jar2=jar(P2),bowl=jar([(.06,0),(.1,.02),(.17,.09),(.18,.11),(.155,.1),(.09,.04),(0,.03)],hand=False),roller=roller,mat=mat,basket=basket,booth=booth,ladder=ladder,tabun=tabun,mill=mill,wood=wood,beam=beam,stone=lambda m:rough(m,.3,.2,.24,CL*.98,seed=4),ballista=lambda m:rough(m,.1,.1,.1,CL,k=.05,n=8,seed=2),coldor=column('dor'),colion=column('ion'),colheart=column('heart'),truss=truss,lintel=lintel,synDoor=syndoor,basin=basin,stand=stand,lampstand=lampstand,pilaster=pilaster,corbel=corbel,arch=arch,slabbeam=slabbeam,crusher=crusher,press=press,ram=ram)

# ---- things of Yodfat and Magdala. LS limestone, B basalt
LS=c(206,196,174); PL=c(228,220,204)
def cistern(m):      # a drawn-water mouth: a ring of one stone over the shaft, worn by ropes, its wooden lid leaning beside it
    m.lathe([0,0,0],[(.62,0),(.64,.1),(.6,.42),(.56,.52),(.44,.53),(.4,.46),(.4,.02)],RUBBLE,LS,20); m.lathe([0,.03,0],[(.41,.0),(0,.0)],CLAY,c(18,16,14),20); 
    for k in range(9): a=k*.7+.2; rough(m,.2,.13,.16,LS*(.85+.25*R.random()),seed=k+20,at=(.86*np.cos(a),.06,.86*np.sin(a)))
    m.lathe([.72,.36,.35],[(.46,0),(.46,.05),(0,.05)],WOOD,W,16,tilt=np.array([[.34,-.94,0],[.94,.34,0],[0,0,1.]])); m.beam([-.5,.56,-.1],[.5,.55,.12],.045,wob=.02); m.lathe([.05,.56,0],[(.075,-.06),(.1,0),(.075,.06)],CLOTH,c(170,146,104),10,tilt=np.array([[0,1.,0],[-1,0,0],[0,0,1]]))
def kilnm(m):        # small updraught kiln of clay and stone: fire mouth, pierced floor inside, a broken dome
    a=np.linspace(0,2*np.pi,25); prof=[(1.12,0),(1.13,.35),(1.06,.8),(.95,1.15),(.8,1.42)]; G=np.array([[[np.cos(t)*r,h+(.1*np.sin(3*t)+.07*np.sin(7*t+1) if h>1.3 else 0),np.sin(t)*r] for t in a] for r,h in prof]); m.sheet(G,RUBBLE,c(170,118,84),flip=True); I=G*np.array([.86,1,.86]); m.sheet(I,EARTH,c(96,60,44)); m.sheet(np.stack([G[-1],I[-1]]),EARTH,c(150,96,66),flip=True)
    m.lathe([0,.62,0],[(.95,0),(0,0)],EARTH,c(70,46,36),20); m.box([-.32,0,1.0],[.64,0,0],[0,.6,0],[0,0,.16],EARTH,c(30,22,18)); 
    for s in(-1,1): m.box([s*.45-.13,0,.95],[.26,0,0],[0,.62,0],[0,0,.34],RUBBLE,c(160,120,92),.03)
    m.box([-.6,.6,.95],[1.2,0,0],[0,.2,0],[0,0,.36],RUBBLE,c(150,112,86),.03)
    for k in range(5): a=k*1.3; m.lathe([.45*np.cos(a),.64,.45*np.sin(a)],P2,CLAY,c(186,124,86),12)
def shaft(m):        # the mouth of the shaft cut in the rock, its cover stone pushed aside, a rope ladder going down
    m.lathe([0,0,0],[(.72,0),(.7,.12),(.56,.17),(.46,.16),(.44,.02)],RUBBLE,LS*.95,18); m.lathe([0,.02,0],[(.45,.0),(0,.0)],CLAY,c(14,12,11),18); rough(m,.6,.09,.5,LS*.9,seed=31,at=(1.02,.1,.2),n=9,k=.12)
    for s in(-.14,.14): m.beam([s,.2,-.7],[s,.03,-.3],.014,CLOTH,c(150,126,88))
def gateleaf(m):     # one leaf of a town gate, 1.3 x 2.9 m, planks on battens with iron nails
    for k in range(6): m.box([.02+.213*k,.03,-.04],[.207,0,0],[0,2.86,0],[0,0,.08],WOOD,W*(.75+.3*R.random()),.008)
    for y in(.3,1.35,2.4):
        m.box([.03,y,.04],[1.24,0,0],[0,.2,0],[0,0,.05],WOOD,W*.7,.008); m.box([.03,y,-.09],[1.24,0,0],[0,.2,0],[0,0,.05],WOOD,W*.7,.008)
        for k in range(6): m.lathe([.12+.213*k,y+.1,.09],[(.028,0),(.02,.012),(0,.016)],CLAY,c(48,44,42),6,tilt=np.array([[1,0,0],[0,0,-1],[0,1,0]]))
def pole(m): m.beam([0,0,0],[.04,3.1,0],.05,wob=.03,sides=6)
def wattle(m):       # hurdle of woven sticks on stakes, with a hide over it: 2.9 m
    for x in(-1.35,-.45,.45,1.35): m.beam([x,-.3,0],[x+.02,2.15,0],.045,wob=.02)
    for k in range(17):
        y=.12+.11*k; t=np.linspace(-1.45,1.45,14); G=[]; 
        for r in(-.028,.028): G.append(np.stack([t,y+r+.01*np.sin(t*4+k),.045*np.sin(t*3.5+np.pi*(k%2))],-1))
        m.sheet(np.array(G),WOOD,W*(1.05+.35*R.random()),two=True)
    g=np.linspace(0,1,7); X,V=np.meshgrid(np.linspace(-1.0,.9,11),g); m.sheet(np.stack([X+.05*np.sin(V*6),2.2-1.45*V-.05*np.sin(X*4),.085+.05*np.sin(X*5+V*4)],-1),CLOTH,c(122,92,64),two=True)
def rock(seed):      # bare limestone breaking through the soil: low broken beds, one above the other
    def f(m):
        g=np.random.default_rng(seed); nr,na=9,18; ph=np.arange(na+1)/na*2*np.pi; edge=1+.28*np.sin(ph*2+seed)+.16*np.sin(ph*3+seed*2)+(g.random(na+1)-.5)*.22; edge[-1]=edge[0]
        rs=np.array([1,.97,.8,.77,.55,.52,.3,.15,0]); hs=np.array([-.25,.1,.13,.24,.26,.36,.37,.4,.4]); G=np.zeros((nr,na+1,3))
        for i in range(nr):
            j=(g.random(na+1)-.5)*.1*(rs[i]>0); j[-1]=j[0]; w=rs[i]*edge*(1+j); G[i]=np.stack([1.25*w*np.cos(ph)+.18*hs[i],hs[i]*(.8+.35*np.sin(ph+seed))+j*.35*(i>0),.8*w*np.sin(ph)-.12*hs[i]],-1)
        G[-1]=G[-1].mean(0); m.sheet(G,RUBBLE,CL,flip=False)
    return f
def col(tint,h,r=.27,cut=None):      # plain column on a square base, with a simple capital; plastered or of cut stone
    def f(m):
        S=B*1.15 if cut is None else cut; m.box([-r*1.35,0,-r*1.35],[r*2.7,0,0],[0,.14,0],[0,0,r*2.7],ASHLAR,S); m.lathe([0,.14,0],[(r*1.28,0),(r*1.3,.06),(r*1.12,.1),(r*1.15,.15),(r,.19)],ASHLAR,S,24); y=.33; k=0
        if tint is None:
            while y<h-.35: q=min([.7,.62,.78][k%3],h-.33-y); m.lathe([0,y,0],[(r-.008,0),(r-.002*k,.01),(r-.002*k,q-.01),(r-.008,q)],ASHLAR,S*(.92+.16*R.random()),24); y+=q; k+=1
        else: m.lathe([0,y,0],[(r,0),(r,.6),(r*.985,1.4),(r*.95,2.6),(r*.92,h-.33-y)],PLASTER,tint,24)
        m.lathe([0,h-.33,0],[(r*.92,0),(r*1.02,.04),(r*.95,.07),(r*1.1,.13),(r*1.28,.2)],ASHLAR,S,24); m.box([-r*1.35,h-.13,-r*1.35],[r*2.7,0,0],[0,.13,0],[0,0,r*2.7],ASHLAR,S)
    return f
def mstone(m):       # the carved stone of Magdala: .6 x .5 x .4 m on four feet. +x = front with the lamp
    S=c(222,210,184); D=S*.8; bx=lambda x,y,z,a,b,d,t=S,v=.004: m.box([x-a/2,y-b/2,z-d/2],[a,0,0],[0,b,0],[0,0,d],ASHLAR,t,v)
    for a in(-1,1):
        for b in(-1,1): bx(a*.19,.08,b*.24,.11,.16,.11)
    bx(0,.31,0,.5,.3,.6,S,.008); bx(0,.465,0,.53,.03,.63)
    def arc(p,r,n,o,t=D,w=.009,k=10,a0=0,a1=np.pi,sy=1):  # half ring raised on a side
        for i in range(k): u=a0+(a1-a0)*i/k; v=a0+(a1-a0)*(i+1)/k; e=lambda q:np.array(p)+np.array(o)*np.cos(q)*r+np.array([0,sy*np.sin(q)*r,0]); m.beam(e(u),e(v),w,ASHLAR,t,5)
    X=.256
    for k in(1,2,3): arc([X,.375,0],.034*k,3,[0,0,1],sy=-1)
    bx(X,.315,0,.016,.16,.016,D); bx(X,.382,0,.016,.014,.235,D); bx(X,.225,0,.02,.03,.11,D); bx(X,.205,0,.02,.014,.15,D)
    for s in(-1,1): m.lathe([X-.004,.2,s*.17],[(.004,0),(.02,.02),(.032,.08),(.014,.125),(.022,.15),(0,.15)],ASHLAR,D,10,squash=.6)
    for f in(-1,1):
        for s in(-1,1): bx(f*.256,.31,s*.27,.02,.24,.032,D); bx(f*.258,.437,s*.27,.026,.022,.05,D); bx(f*.258,.195,s*.27,.026,.022,.05,D)
    for k in(-1,0,1): arc([-X,.34,k*.165],.066,3,[0,0,1]); [bx(-X,.27,k*.165+q*.066,.016,.15,.016,D) for q in(-1,1)]
    for s in(-1,1):
        for k in(-1,0,1): arc([k*.145,.35,s*.303],.055,3,[1,0,0]); [bx(k*.145+q*.055,.275,s*.303,.016,.15,.012,D) for q in(-1,1)]
    for k in range(6):
        a=k*np.pi/3; G=np.array([[[ (.012+.105*t)*np.cos(a)-w*np.sin(np.pi*t)*.03*np.sin(a), .482+.008*np.sin(np.pi*t)*(1-abs(w)), (.012+.105*t)*np.sin(a)+w*np.sin(np.pi*t)*.03*np.cos(a)] for w in(-1,0,1)] for t in np.linspace(0,1,7)]); m.sheet(G,ASHLAR,S*1.08,two=True)
    for i in range(24): a,b=i*np.pi/12,(i+1)*np.pi/12; m.beam([.135*np.cos(a),.482,.135*np.sin(a)],[.135*np.cos(b),.482,.135*np.sin(b)],.007,ASHLAR,D,5)
    for s in(-1,1):
        for q in(-1,1): m.lathe([q*.18,.48,s*.22],[(.036,0),(.03,.01),(0,.013)],ASHLAR,D,8)
def boat(sail):      # after the boat of Ginosar: 8.2 x 2.3 m, planks edge to edge, ribs, a deck fore and aft, mast, four oars and two steering oars. x = along, water at y 0
    def f(m):
        n=19; u=np.linspace(-1,1,n); half=1.12*(1-np.abs(u)**2.6)**.62; sheer=.62+.5*np.abs(u)**2.4; keel=-.35+.62*np.abs(u)**5; L=4.1; V=np.linspace(0,1,8)
        def side(s,k,off=0): t=V[k]; return np.stack([u*L*(1-.03*(1-t)),keel+(sheer-keel)*t**1.25,s*(half*np.sin(np.pi/2*t**.62)-off)],-1)
        for s in(-1,1):
            for k in range(7): t=W*(.95+.3*R.random()); G=np.stack([side(s,k),side(s,k+1)]); m.sheet(G,WOOD,t,flip=s<0); I=np.stack([side(s,k,.05),side(s,k+1,.05)]); m.sheet(I,WOOD,t*.8,flip=s>0)
            top=side(s,7,.02)
            for i in range(n-1): m.beam(top[i],top[i+1],.045,WOOD,W*.8,6)
            for i in range(2,n-2): q=[side(s,k,.06)[i] for k in(0,2,4,6,7)]; [m.beam(a,b,.03,WOOD,W*.75,5) for a,b in zip(q[:-1],q[1:])]
        FL=.12; ue=.99*((FL+.35)/.62)**.2; v=np.linspace(-ue,ue,25); hv=1.12*(1-np.abs(v)**2.6)**.62; sv=.62+.5*np.abs(v)**2.4; kv=-.35+.62*np.abs(v)**5   # bottom boards from side to side, above the water line: the lake never shows inside
        zz=hv*np.sin(np.pi/2*(((FL-kv).clip(0)/(sv-kv))**.8)**.62)-.02
        for k in range(8): a,b=-1+k/4,-.985+(k+1)/4 if k<7 else 1; m.sheet(np.stack([np.stack([v*L*.985,np.full(25,FL-.004*(k%2)),q*zz.clip(0)],-1) for q in(a,b)],1),WOOD,W*(1.0+.35*R.random()),two=True,flip=False)
        for x in(-2.4,-1.,.1,1.1,2.4): q=np.interp(x/(L*.985),v,zz)-.03; m.box([x-.05,FL,-q],[.1,0,0],[0,.03,0],[0,0,2*q],WOOD,W*.9,.006)
        for e in(-1,1):                                      # stem and stern posts, small decks
            m.beam([e*L*.985,-.05,0],[e*(L+.12),1.3,0],.07,WOOD,W*.8,7); G=np.array([[[x,.93+.12*abs(x)/L,z*1.12*(1-abs(x/L)**2.6)**.62*.93] for z in(-1,-.5,0,.5,1)] for x in np.linspace(e*2.55,e*3.95,7)]) ; m.sheet(G,WOOD,W*1.15,two=True)
        for x in(-1.5,-.5,.6,1.6): m.box([x-.11,.48,-1.03],[.22,0,0],[0,.045,0],[0,0,2.06],WOOD,W*1.1,.006)
        for x in(-1.2,-.1,1.0):
            for s in(-1,1): m.beam([x,.72,s*1.12],[x+.6*s*0+.25,.62,s*.1] if not sail else [x+1.6,.78,s*.75],.028,WOOD,W*1.3,6); m.beam([x,.72,s*1.12],[x-.35,-.12,s*2.5],.026,WOOD,W*1.3,6) if not sail else None; m.box([x-.42,-.42,s*2.35],[.12,0,0],[0,.5,.0],[0,0,.03],WOOD,W*1.2,.004) if False else None
        for s in(-1,1): m.beam([-3.3,1.35,s*.75],[-4.1,-.2,s*.98],.035,WOOD,W*1.2,6)
        m.beam([.35,-.2,0],[.35,4.7,0],.075,WOOD,W*1.15,9,taper=.7); 
        for q in((3.9,1.15,0),(-3.6,1.1,.7),(-3.6,1.1,-.7)): m.beam([.35,4.55,0],q,.012,CLOTH,c(150,128,92),4)
        m.beam([.42,4.3,-1.9],[.42,4.3,1.9],.05,WOOD,W*1.2,7,wob=.03)
        g=np.linspace(0,1,9)
        if sail: Z,V2=np.meshgrid(np.linspace(-1.85,1.85,15),g); m.sheet(np.stack([.5+.55*np.sin(np.pi*V2)*(1-(Z/2.6)**2),4.28-3.05*V2,Z*(1-.06*V2)],-1),CLOTH,c(214,198,164),two=True)
        else: a=np.linspace(0,6.2832,9); X=np.linspace(-1.85,1.85,18); G=np.array([[[.42+np.cos(t)*(.11+.03*np.sin(x*9)),4.17+np.sin(t)*(.1+.03*np.sin(x*9)),x] for t in a] for x in X]); m.sheet(G,CLOTH,c(206,190,156),two=True)
        rough(m,.45,.16,.4,c(120,100,70),CLOTH,seed=5,at=(-2.0,.36,0),n=9)
    return f
def nets(m):         # nets drying in a heap, with floats and stone weights
    for k in range(4): rough(m,.55-.08*k,.13,.45-.06*k,c(128,110,80)*(.9+.2*R.random()),CLOTH,n=11,seed=40+k,k=.2,at=(.1*np.cos(k*2),.08+.11*k,.1*np.sin(k*2)))
    for k in range(9): a=k*.7; m.lathe([.5*np.cos(a),.12+.05*(k%3),.42*np.sin(a)],[(.0,0),(.05,.01),(.05,.05),(0,.06)],WOOD if k%2 else RUBBLE,W*1.4 if k%2 else LS,8)
def fish(m,x,y,z,r,up=True,s=1.):   # a tilapia, 28 cm: tail up on the rack, flat on the stall
    t=np.linspace(0,1,8); h=s*.055*np.sin(np.pi*np.clip(t*1.02,0,1))**.7+.004; a=np.linspace(0,6.2832,7); w=.32; P=lambda i,q: (x+np.cos(q)*h[i],y-t[i]*.27*s,z+np.sin(q)*h[i]*w) if up else (x+np.cos(r)*t[i]*.27*s-np.sin(r)*np.cos(q)*h[i],y+.02+np.sin(q)*h[i]*w,z+np.sin(r)*t[i]*.27*s+np.cos(r)*np.cos(q)*h[i])
    m.sheet(np.array([[P(i,q) for q in a] for i in range(8)]),PLASTER,c(150,150,142)*(.85+.3*R.random()),two=True)
def rack(m):
    for x in(-2.3,0,2.3): m.beam([x,0,.5],[x,2.05,0],.045,wob=.02); m.beam([x,0,-.5],[x,2.05,0],.045,wob=.02)
    for y,z in((2.02,0),(1.35,.2),(1.35,-.2)):
        m.beam([-2.5,y,z],[2.5,y,z],.028)
        for k in range(20): fish(m,-2.35+.245*k,y-.02,z,0)
def fishstall(m):        # fish seller's table under an awning
    for x in(-1.2,1.2):
        for z in(-.35,.35): m.beam([x,0,z],[x,.74,z],.045)
        m.beam([x*1.12,0,.75],[x*1.12,2.35,.75],.045,wob=.02); m.beam([x*1.12,0,-.95],[x*1.12,2.05,-.95],.045,wob=.02)
    for k in range(4): m.box([-1.35,.74,-.44+.22*k],[2.7,0,0],[0,.04,0],[0,0,.212],WOOD,W*(1+.25*R.random()),.005)
    for k in range(26): fish(m,-1.25+.19*(k%13),.79,-.3+.36*(k//13),.5+.25*R.random(),False)
    m.lathe([.95,.78,.28],[(.06,0),(.1,.02),(.17,.09),(.18,.11),(.155,.1),(.09,.04),(0,.03)],CLAY,c(180,120,82),14); X,Z=np.meshgrid(np.linspace(-1.55,1.55,15),np.linspace(0,1,9)); m.sheet(np.stack([X,2.4-.3*Z-.13*np.sin(np.pi*Z)*(1-.3*np.abs(X))+.02*np.sin(X*6),.85-1.95*Z],-1),CLOTH,c(196,176,138),two=True,flip=False)
def mooring(m):      # a stone let into the quay with a hole for the ropes. +z = towards the lake
    a=np.linspace(0,6.2832,17); S=LS*1.03; G=np.array([[[np.cos(t)*r,.0+np.sin(t)*r*1.05,z] for t in a] for r,z in((.3,-.1),(.3,.16),(.26,.24),(.17,.25),(.12,.2),(.11,.05),(0,.04))]); m.sheet(G,ASHLAR,S,two=True); m.beam([0,-.02,.17],[.5,-.55,.42],.02,CLOTH,c(160,138,100),6); m.beam([0,-.02,.17],[0,-.3,.2],.02,CLOTH,c(160,138,100),6)
def amph(m):         # storage jars of the fish trade standing three by three
    for i in range(3):
        for j in range(3): jar(P1)(_Off(m,[.52*(i-1)+.04*R.random(),0,.52*(j-1)+.04*R.random()],.95+.2*R.random(),c(182,124,86)*(.85+.3*R.random())))
class _Off:          # moves a part made at the origin
    def __init__(s,m,o,k,t): s.m,s.o,s.k,s.t=m,np.array(o,float),k,t
    def lathe(s,at,prof,layer,tint,**q): s.m.lathe(s.o+np.array(at)*s.k,prof,layer,s.t,scale=s.k,**q)
    def beam(s,a,b,r,layer,tint): s.m.beam(s.o+np.array(a)*s.k,s.o+np.array(b)*s.k,r*s.k,layer,s.t)
def tilerow(m):      # one row of cover tiles, 6 m
    for k in range(13): m.beam([-3.02+.465*k,.03,0],[-2.53+.465*k,.045,0],.075,CLAY,c(255,255,255)*.7*np.array([1,.58,.42])*(.85+.3*R.random()),6,taper=.88)
LIB.update(tilerow=tilerow,cistern=cistern,kiln=kilnm,shaft=shaft,gateleaf=gateleaf,pole=pole,wattle=wattle,rock=rock(1),rock2=rock(4),rock3=rock(9),colred=col(c(150,46,34),4.2),colcut=col(None,4.1,.3),colwhite=col(PL,3.7,.24,cut=LS),mstone=mstone,boat=boat(False),sailboat=boat(True),nets=nets,rack=rack,fishstall=fishstall,mooring=mooring,amph=amph)
LIB.update(awning=awn(0),awning2=awn(1),stall=stall(1),stall2=stall(2),bench=bench,sack=sack,qalal=qalal,tools=tools,rug=rug,beamend=beamend,loom=loom,laundry=laundry,fruit=fruit)
if __name__=='__main__':
    out={k:M(f) for k,f in LIB.items()}; pickle.dump(out,open('models.pkl','wb'))
    for k,m in out.items():
        P,F=m['P'],m['F']; cn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); bad=((cn*m['N'][F].mean(1)).sum(1)<0).mean(); print(k,len(P),len(F),'faces against normals %.2f'%bad,P.min(0).round(2),P.max(0).round(2))

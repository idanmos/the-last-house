# The wall round the cave of Machpelah (Hebron), 59.3 x 33.9 m, by its standing stones: courses with drafted margins, plain below, and above them flat pilasters 1.15 m wide with 2.1 m between:
# sixteen on a long side, eight on a short one. Two parts, so that Mamre and other walls of Herod's kind can use them: one bay round a pilaster, and a corner. x = 0 is the outer face; the wall is 2.65 m thick.
from mon2 import *
BAY=3.25; LOW=5.2; H_=13.4; DEEP=2.65; FD=8.      # the foot goes deep: the hill falls away under the wall
def course(o,u,w,y0,y1,n):      # long stones, each with its margin; the joints of one course do not meet those of the next
    R=g.R; m=M(); k=round((y1-y0)/1.1); h=(y1-y0)/k; y=y0; g.backing(o+Y*y0,u,w,y1-y0,[],n,tint=c(120,104,80))
    for _ in range(k):
        a=0.
        while a<w-.02:
            L=min(1.5+R.random()*2.,w-a); L=w-a if w-a-L<.7 else L; t=g.lime(1)*(.93+R.random()*.1); q=o+u*a+Y*y
            m.stone(q+u*.004+Y*.004,u,Y,n,L-.008,h-.008,.12,ASHLAR,t,.012,.05,grid=(3,2),far=1)
            if L>.5 and w>1.6: m.stone(q+u*.1+Y*.1,u,Y,n,L-.2,h-.2,.135,ASHLAR,t*1.03,.014,.03,grid=(4,3),far=0)
            a+=L
        y+=h
def top(a,b,y):
    m=M(); floor(-.2,DEEP,a,b,y); m.box(V(-.34,a,y-.3),X*.5,NO*(b-a),Y*.32,ASHLAR,g.lime(1)*1.03,.03,1); m.box(V(-.24,a,y-.5),X*.3,NO*(b-a),Y*.2,ASHLAR,g.lime(1),.03,1)
def bay():
    m=M(); L=BAY; a=-L/2; T.META.update(deep=DEEP,h=H_); w=1.15
    course(V(0,a,-FD),NO,L,0,FD+LOW,-X); m.box(V(-.02,a,LOW-.02),X*.28,NO*L,Y*.1,ASHLAR,g.lime(1),.02,1)      # the wall steps back a hand's breadth
    course(V(.25,a,LOW),NO,L,0,H_-LOW-.4,-X); course(V(0,-w/2,LOW+.02),NO,w,0,H_-LOW-.5,-X)
    for q in(-1,1): face(V(0,q*w/2,LOW),X,.3,H_-LOW-.4,'side',NO*q)
    face(V(DEEP,a,-.5),NO,L,H_+.4,'side',X); top(a,-a,H_)
    if g.R.random()<.9: [g.leafy(V(.2,a+g.R.random()*L,LOW+.1+g.R.random()*3),-X+Y*.3,.18,70,g.CAPER,.034) for _ in range(2)]
def corner():       # the corner stands at s = 0 and runs 3.65 m along s and along x
    L=3.65; T.META.update(deep=L,h=H_)
    m=M()
    for y,h in((-FD,FD+LOW),(LOW,H_-LOW-.4)): course(V(0,-.12,y),NO,L+.12,0,h,-X); course(V(L,0,y),-X,L+.12,0,h,-NO)
    floor(-.2,L,-.2,L,H_); m.box(V(-.34,-.34,H_-.3),X*.5,NO*(L+.34),Y*.32,ASHLAR,g.lime(1)*1.03,.03,1); m.box(V(-.34,-.34,H_-.3),X*(L+.34),NO*.5,Y*.32,ASHLAR,g.lime(1)*1.03,.03,1)
    face(V(DEEP,DEEP,-.5),NO,L-DEEP,H_+.4,'side',X); face(V(DEEP,DEEP,-.5),X,L-DEEP,H_+.4,'side',NO)
for i,(k,f) in enumerate(dict(t1=bay,t2=corner).items()): T.add('mt7_'+k,solo(f,1400+i))

# the round tower again: in the first one the dark core came through between the flat stones, as brown patches
import inspect, mon
_s=inspect.getsource(mon.round_tower); _c="[(r-.05,-FD-1),(r-.05,h)]"; assert _c in _s
exec(_s.replace('def round_tower','def round_tower2').replace(_c,"[(r-.17,-FD-1),(r-.17,h)]"),mon.__dict__)
T.add('mt8_k2',solo(mon.round_tower2,1500))

# the great ritual bath of ancient Hebron (Tel Rumeida): an open pool cut in the rock and plastered, 7.5 x 12 m, a stair over its whole width, a cave at the back; it holds some 200 cubic metres.
# x = 0 is the top of the stair. The ground is opened under it (city-plan.js, p.grade), and all.py leaves a hole in its ground for the light.
def pool():
    m=M(); R=g.R; W=3.75; DEP=3.3; n=17; r=DEP/n; tr=.42; E_=12.; pl=c(212,207,192); T.META.update(deep=E_+6,h=2.6)
    wet=lambda y:pl*(1. if y>-1.05 else .8 if y>-1.3 else .9)
    def wall(o,u,L,flip):       # plaster in strips, a darker line where the water stands
        for a,b in((0,-.55),(-.55,-1.05),(-1.05,-1.3),(-1.3,-2.2),(-2.2,-DEP-.1)): m.quad(o+Y*b,u*L,Y*(a-b),PLASTER,wet((a+b)/2)*(.97+R.random()*.05),max(2,int(L/.7)),2,flip=flip,noise=.006)
    for i in range(n):
        y=-r*(i+1); m.quad(V(i*tr,-W,y),X*tr,NO*2*W,PLASTER,wet(y)*(.95+R.random()*.06),1,14); m.quad(V(i*tr,-W,y),NO*2*W,Y*r,PLASTER,wet(y)*.93,14,1)
        for q in range(4): m.stone(V(i*tr-.03,-W+q*2*W/4+.004,y+r-.17),NO,Y,X,2*W/4-.008,.165,.05,PLASTER,wet(y)*(.95+R.random()*.07),.02,.02,(3,1),.008,.01)      # worn edges
    m.quad(V(n*tr,-W,-DEP),X*(E_-n*tr),NO*2*W,PLASTER,wet(-3)*.95,8,12)
    wall(V(0,-W,0),X,E_,True); wall(V(0,W,0),X,E_,False)
    floor(-2.5,-.36,-6.2,6.2,0); floor(-.36,E_+.2,-6.2,-W-.36,0); floor(-.36,E_+.2,W+.36,6.2,0)
    for o,u,w,L in[(V(-.36,-W-.36+i*.93,-.2),X,NO,.93) for i in range(9)]+[(V(.04+i*1.02,q*(W+.16)-.2,-.2),NO,X,1.02) for i in range(12) for q in(-1,1)]: L_=L-.006; m.box(o,X*(.4 if u is X else L_),NO*(L_ if u is X else .4),Y*.2,PAVE,g.lime(.6),.02,1)      # the edge stones hang over by a finger
    # the rock at the back with the mouth of the cave
    c0,c1,lo,hi=-2.1,1.5,-2.1,.75; rk=c(196,182,152); prof=lambda s:1.05-.62*np.abs(s/6.6)**2.2+.07*np.sin(s*2.3)+.05*np.sin(s*5.1); calm=lambda s,y:np.clip(np.maximum(np.maximum(np.maximum(c0-s,s-c1),np.asarray(y)-hi),0)/.8,0,1); bump=lambda s,y:calm(s,y)*(.12*y+.22*np.sin(s*1.9+y)+.12*np.sin(s*.7-y*2.3)+.07*np.sin(s*4.1+y*3.3))
    def front(s0,s1,y0,y1):
        A,B=np.meshgrid(np.linspace(s0,s1,max(3,int((s1-s0)/.25))),np.linspace(y0,y1,max(3,int((y1-y0)/.25)))); k=np.clip((B+.2)/.8,0,1); B=np.where(B>0,B*prof(A),B); G=np.stack([E_+bump(A,B)*k,B,-A],-1); m.sheet(G,ROCK if y1>.1 else PLASTER,rk if y1>.1 else pl*.9,flip=flipF,far=1)
    A,B=np.meshgrid([0,1.],[0,1.]); G=np.stack([A*0,B,-A],-1); flipF=np.cross(G[0,1]-G[0,0],G[1,0]-G[0,0])[0]>0       # looks to -x
    top_=2.2
    front(-W,c0,-DEP,0); front(c1,W,-DEP,0); front(c0,c1,-DEP,lo); front(-6.6,c0,0,top_); front(c1,6.6,0,top_); front(c0,c1,hi,top_)
    A,B=np.meshgrid(np.unique(np.concatenate([np.linspace(a,b,max(3,int((b-a)/.25))) for a,b in((-6.6,c0),(c0,c1),(c1,6.6))])),np.linspace(0,1,14)); tp=top_*prof(A); x=E_+bump(A,tp)*(1-B)+B*5.8; y=tp*(1-B**2.2)+.25*np.sin(A*1.3+B*4)*B*(1-B)*2-.5*B**2.2; m.sheet(np.stack([x,y,-A],-1),ROCK,rk*1.03,flip=True,far=1)
    for s in(-6.6,6.6):
        A,B=np.meshgrid(np.linspace(0,1,12),np.linspace(0,1,6)); tp=top_*prof(s); yt=tp*(1-A**2.2)-.5*A**2.2; x=E_+bump(s,B*tp)*np.clip((B*tp+.2)/.8,0,1)*(1-A)+A*5.8; m.sheet(np.stack([x,-.6+(yt+.6)*B,np.full_like(A,-s)],-1),ROCK,rk,two=True,far=1)
    q=c(150,138,114)        # the cave: 3.4 m deep, its walls close towards the back
    A,B=np.meshgrid(np.linspace(0,1,8),np.linspace(0,1,17)); th=B*np.pi; mid=(c0+c1)/2; hw=(c1-c0)/2; sq=lambda v:np.sign(v)*np.abs(v)**.45; s=mid-(hw+.25)*sq(np.cos(th))*(1-.25*A); y=lo+(hi+.4-lo)*sq(np.sin(th))*(1-.3*A)
    m.sheet(np.stack([E_+.12+A*3.3+0*B,y,-s],-1),ROCK,q,two=True,far=1); m.quad(V(E_-.02,c0-.25,lo),X*3.6,NO*(c1-c0+.5),PLASTER,pl*.7,5,5); m.quad(V(E_+3.4,c0,lo),NO*(c1-c0),Y*(hi-lo),ROCK,q*.8,4,4,flip=True)
    for a,s in((-1.6,5.),(-1.2,5.35),(8.,-5.3)): g.jar(V(a,s,.02))
    [g.leafy(V(E_+.4+R.random()*3,-5.5+R.random()*11,1.9),Y,.3,60,g.CAPER,.034) for _ in range(5)]
def gate():      # an opening of 2.4 x 3.6 m in a wall of the same stones, 2 m thick and 6 m high: takes the place of one bay when the wall stands at 0.75 and 0.7 of its size (Mamre). No such gate was found: a guess
    m=M(); L=BAY/2; w=1.2; OH=3.6; D=2.; h=5.98; T.META.update(deep=D,h=h)
    for a in(-L,w): course(V(0,a,-5),NO,L-w,0,5+OH,-X); face(V(D,a,-1),NO,L-w,OH+1,'side',X)
    for q in(-1,1): course(V(-.06,q*(w+.1),-.6),X,D+.06,0,OH+.6,-NO*q)
    m.box(V(-.05,-L+.03,OH),X*(D+.1),NO*(2*L-.06),Y*.86,ASHLAR,g.lime(1)*1.02,.03,1); course(V(0,-L,OH+.87),NO,2*L,0,h-OH-.87-.28,-X); face(V(D,-L,OH+.86),NO,2*L,h-OH-.86,'side',X)
    floor(-.15,D,-L,L,h); m.box(V(-.26,-L,h-.21),X*.4,NO*2*L,Y*.22,ASHLAR,g.lime(1)*1.03,.03,1); floor(-.5,D,-w,w,.08)
T.add('mt10_g0',solo(gate,1601)); T.add('mt10_p0',solo(pool,1600)); T.HOLE={'mt10_p0':(0.,15.6,-3.75,3.75)}

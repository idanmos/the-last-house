# Monuments of the towns in the same stones: a temple, a covered walk, columns, a city wall with its towers, a prayer house, a ritual bath, a press, a well.
# The middle of the front is x = 0, s = 0; a part goes back to +x. Built for Herodian taste: plastered columns, plain mouldings, tiles only on temples and walks.
import numpy as np, town as T; from kit import *
X,Y,Z=np.eye(3); NO=-Z; V=T.V; g=T.g; M=lambda:g.M; FD=3.4
STUC=c(232,224,206); RED=c(150,62,44); OCH=c(206,160,92); BRONZE=c(134,98,52); DARK=c(26,20,15)
def ring(at,prof,layer,tint,seg=28,flute=0,far=1):      # a turned shape; flute = depth of the hollows of a column shaft
    p=np.array(prof,float); a=np.linspace(0,2*np.pi,seg+1); k=1-flute*np.abs(np.sin(a*10))**.6 if flute else np.ones(seg+1)
    G=np.stack([p[:,:1]*np.cos(a)*k,np.repeat(p[:,1:],seg+1,1),p[:,:1]*np.sin(a)*k],-1); uv=np.stack(np.broadcast_arrays(a[None]*p[:,0].max(),p[:,1:]),-1)/2.2+g.R.random(2)*5; M().sheet(G+at,layer,tint,uv=uv,flip=True,far=far)
def column(x,s,y,h,r,kind='cor',far=1):
    at=V(x,s,y); R=g.R; t=STUC*(.95+R.random()*.07); m=M()
    m.box(at-X*r*1.42-NO*r*1.42,X*r*2.84,NO*r*2.84,Y*r*.3,PLASTER,t*.96,.015,1)
    a=np.linspace(-1.57,1.57,6); tor=lambda y0,q,rr:[(rr+q*np.cos(b),y0+q+q*np.sin(b)) for b in a]
    ring(at,tor(r*.3,r*.17,r*1.2)+[(r*1.08,r*.7),(r*1.08,r*.76)]+tor(r*.76,r*.11,r*1.06)+[(r,r*1.02)],PLASTER,t,22)
    cap=r*2.1 if kind=='cor' else r*.95; z0,z1=r*1.02,h-cap; e=np.linspace(0,1,6); sh=lambda q:r*(1-.14*q**1.6); lo=[(sh(q),z0+(z1-z0)*q) for q in np.linspace(0,.32,3)]; up=[(sh(q),z0+(z1-z0)*q) for q in np.linspace(.32,1,5)]
    ring(at,lo+[(0,lo[-1][1])],PLASTER,t,24); ring(at,up,PLASTER,t*1.01,60,.075); q=sh(1); ring(at,tor(z1-r*.12,r*.06,q),PLASTER,t,20)
    if kind=='cor':
        ring(at,[(q*.98,z1),(q*.98,z1+cap*.5),(q*1.12,z1+cap*.78),(q*1.38,z1+cap*.88)],PLASTER,t*.86,20)
        for row,(n,hh,out,off) in enumerate(((8,.46,.34,0),(8,.74,.42,np.pi/8))):       # two rows of leaves that curl over
            for i in range(n):
                th=i*2*np.pi/n+off; d=np.array([np.cos(th),0,np.sin(th)]); w=np.array([-np.sin(th),0,np.cos(th)]); U,W=np.meshgrid(np.linspace(-1,1,5),np.linspace(0,1,7)); half=q*.36*np.sin(np.clip(W*1.0+.35,0,1)*np.pi*.86)**.6*(1-.35*W**3)
                rad=q*(1.02+.1*W+out*np.clip(W-.62,0,1)**1.4*3.2)-np.abs(U)**2*q*.05+q*.04*(1-np.abs(U)); yy=z1+cap*hh*np.where(W<.86,W*1.12,.963-(W-.86)*1.1)
                m.sheet(at+d*rad[...,None]+w*(U*half)[...,None]+Y*yy[...,None],PLASTER,t*1.02,two=True,far=0)
        for i in range(4):      # corner scrolls
            th=np.pi/4+i*np.pi/2; d=np.array([np.cos(th),0,np.sin(th)]); w=np.array([-np.sin(th),0,np.cos(th)]); m.lathe(at+d*q*1.52+Y*(z1+cap*.76),[(0,-.12*r),(.17*r,-.12*r),(.2*r,0),(.17*r,.12*r),(0,.12*r)],PLASTER,t,12,tilt=np.stack([d,w,np.cross(d,w)],1)); m.beam(at+d*q*1.02+Y*(z1+cap*.5),at+d*q*1.5+Y*(z1+cap*.86),r*.07,PLASTER,t,6)
        b=r*1.36; m.box(at-X*b-NO*b+Y*(h-cap*.12),X*b*2,NO*b*2,Y*cap*.12,PLASTER,t,.02,1)
    else:       # plain round cushion and slab
        ring(at,[(q,z1),(q*1.02,z1+cap*.2),(q*1.3,z1+cap*.55),(q*1.36,z1+cap*.66)],PLASTER,t,22); b=r*1.32; m.box(at-X*b-NO*b+Y*(h-cap*.36),X*b*2,NO*b*2,Y*cap*.36,PLASTER,t,.018,1)
def face(o,u,w,h,st,n,tp=None,cover=.9,holes=[],t=1.):
    g.wall(o,u,w,h,st,holes,n=n,t=t,far=1); g.backing(o,u,w,h,holes,n,tint=c(178,158,128))
    if tp is not None: g.plaster(o,u,w,h,n,holes,tp,cover)
def four(x0,x1,s0,s1,y0,h,st,tp=None,cover=.9,t=1.,skip=(),holes={}):       # the four faces of a block, with holes per side: f b l r
    for k,o,u,w,n in(('f',V(x0,s0,y0),NO,s1-s0,-X),('b',V(x1,s0,y0),NO,s1-s0,X),('l',V(x0,s0,y0),X,x1-x0,-NO),('r',V(x0,s1,y0),X,x1-x0,NO)):
        if k not in skip: face(o,u,w,h,st,n,tp,cover,holes.get(k,[]),t)
def band(x0,x1,s0,s1,y,h,out,tint,layer=ASHLAR,L=1.6):      # a course that stands out all round
    m=M(); a=x0-out,x1+out; b=s0-out,s1+out
    for o,u,w,n in((V(a[0],b[0],y),NO,b[1]-b[0],-X),(V(a[1],b[0],y),NO,b[1]-b[0],X),(V(a[0],b[0],y),X,a[1]-a[0],-NO),(V(a[0],b[1],y),X,a[1]-a[0],NO)):
        k=max(1,round(w/L)); d=.5; [m.box(o+u*(w*i/k+.003)-n*d,u*(w/k-.006),Y*h,n*d,layer,np.asarray(tint)*(.94+g.R.random()*.1),.014,1) if np.dot(np.cross(u,Y),n)>0 else m.box(o+u*(w*(i+1)/k-.003)-n*d,-u*(w/k-.006),Y*h,n*d,layer,np.asarray(tint)*(.94+g.R.random()*.1),.014,1) for i in range(k)]
def tiles(x0,x1,s0,s1,y0,y1,along,flip,seed=5):      # one slope: from (low) x0 or s0 to the ridge; along: the ridge runs along s
    m=M(); w=(s1-s0) if along else (x1-x0); k=max(3,int(w/.33)); t=np.linspace(0,1,k*6+1); h=.075*np.maximum(np.cos(t*k*2*np.pi),-.25); q=np.linspace(0,1,9); rr=np.random.default_rng(seed); per=(.78+.36*rr.random((9,k+1)))[:,np.minimum(np.arange(len(t))//6,k)]
    A,B=(x0,x1) if along else (s0,s1); low=A+(B-A)*q; Yy=(y0+(y1-y0)*q)[:,None]+h[None]
    G=np.stack([np.repeat(low[:,None],len(t),1),Yy,np.repeat(-(s0+t*w)[None],9,0)],-1) if along else np.stack([np.repeat((x0+t*w)[None],9,0),Yy,np.repeat(-low[:,None],len(t),1)],-1)
    m.sheet(G,CLAY,c(192,118,82)*per[...,None],flip=flip,far=1); m.sheet(G[[0,-1]][:,[0,-1]]-Y*.12,WOOD,c(112,86,62),flip=not flip,far=1)
def floor(x0,x1,s0,s1,y,L=.95): # paving slabs
    m=M(); s=s0
    while s<s1-.05:
        d=min(.7+g.R.random()*.4,s1-s); d=s1-s if s1-s-d<.35 else d; x=x0-g.R.random()*.5
        while x<x1-.02: l=L*(.7+g.R.random()*.8); a,b=max(x,x0),min(x+l,x1); b=x1 if x1-b<.3 else b; x=max(x+l,b); m.stone(V(a+.005,s+.005,y),X,NO,Y,b-a-.01,d-.01,0,PAVE,g.lime(.6),.014,.03,(2,2),.008,.006)
        s+=d
    m.quad(V(x0,s0,y-.03),X*(x1-x0),NO*(s1-s0),EARTH,c(150,130,104))
def leaf(o,u,w,h,n,tint,rows,stud=BRONZE):     # a door leaf of sunk panels and studs
    m=M(); m.quad(o,u*w,Y*h,WOOD,tint*.8,flip=np.dot(np.cross(u,Y),n)<0); uu=u if np.dot(np.cross(u,Y),n)>0 else -u
    def bx(a,b,p,q,d,t): m.box(o+u*(a if uu is u else b)+Y*p,uu*(b-a),Y*(q-p),n*d,WOOD,t,.01,1)
    bx(0,.13,0,h,.05,tint); bx(w-.13,w,0,h,.05,tint)
    for i in range(rows+1): y=(h-.14)*i/rows; bx(.13,w-.13,y,y+.14,.05,tint*1.05); [m.lathe(o+u*(.13+(w-.26)*(j+.5)/4)+Y*(y+.07)+n*.05,[(.035,0),(.026,.02),(0,.03)],PLASTER,stud*1.3,8,tilt=np.stack([u,n,np.cross(u,n)],1)) for j in range(4)]
    m.lathe(o+u*(w-.24)+Y*(h*.42)+n*.05,[(.07,0),(.09,.02),(.07,.045),(0,.06)],PLASTER,stud*1.4,12,tilt=np.stack([u,n,np.cross(u,n)],1))
def temple():
    W,Dp,ph,h=7.5,18.,2.2,7.1; t=STUC; m=M(); four(0,Dp,-W,W,-FD,FD+ph-.3,'fine'); band(0,Dp,-W,W,-.05,.34,.22,g.lime(1)); band(0,Dp,-W,W,.29,.14,.1,g.lime(1)); band(0,Dp,-W,W,ph-.3,.3,.2,g.lime(1)*1.03); floor(0,6,-W+.2,W-.2,ph)
    m.quad(V(6,-W,ph),X*(Dp-6),NO*2*W,PAVE,c(200,186,160))
    n=11
    for i in range(n):
        x=-(n-i)*.36; y=ph*(i+1)/(n+1); s=-W+1.1
        while s<W-1.1: l=min(1.2+g.R.random()*.8,W-1.1-s); l=W-1.1-s if W-1.1-s-l<.5 else l; m.box(V(x,s+.003,y-.19),X*.42,NO*(l-.006),Y*.19,PAVE,g.lime(.6),.02,1); s+=l
    m.quad(V(-3.95,-W+1.1,-.6),NO*2*(W-1.1),Y*.6,PAVE,c(190,176,150),flip=True)
    for q in(-1,1): a,b=sorted((q*W,q*(W-1.1))); four(-3.4,0,a,b,-1.5,1.5+ph-.5,'fine',skip='b'); m.box(V(-3.55,a-.06,ph-.5),X*3.55,NO*(b-a+.12),Y*.28,ASHLAR,g.lime(1)*1.03,.02,1)
    for i in range(4): column(.9,(-1+i*2/3)*6.7,ph,h,.62)
    for q in(-1,1): column(5.0,q*6.7,ph,h,.62)
    x0,x1,S=6.6,17.4,7.0; door=[(S-1.35,S+1.35,-.1,4.9)]; four(x0,x1,-S,S,ph,h,'fine',t,.93,holes=dict(f=door)); band(x0,x1,-S,S,ph,.45,.09,t,PLASTER,30)
    for q in(-1,1):
        for x in(x0,x0+3.5,x0+7.,x1-.9): m.box(V(x,q*S if q>0 else q*S-.12,ph+.45),X*.9,NO*.12,Y*(h-1.1),PLASTER,t,.012,1); m.box(V(x-.08,q*S-.0 if q>0 else q*S-.2,ph+h-.65),X*1.06,NO*.2,Y*.65,PLASTER,t*1.02,.03,1)
    for s in(-1.75,1.35): m.box(V(x0-.14,s,ph),X*.5,NO*.4,Y*4.9,PLASTER,t,.02,1)
    m.box(V(x0-.2,-1.9,ph+4.9),X*.5,NO*3.8,Y*.5,PLASTER,t,.03,1); m.box(V(x0-.42,-2.05,ph+5.4),X*.6,NO*4.1,Y*.16,PLASTER,t,.03,1); [leaf(V(x0+.12,a,ph+.03),NO*d,1.33,4.85,-X,BRONZE,5) for a,d in((-.005,-1),(.005,1))]
    e=ph+h; o=.0; a0,a1,s0,s1=.45,x1+.05,-S+.0,S-.0
    band(a0,a1,s0,s1,e,.28,.0,t,PLASTER,60); band(a0,a1,s0,s1,e+.28,.3,.05,t,PLASTER,60); band(a0,a1,s0,s1,e+.58,.52,.0,RED,PLASTER,60); band(a0,a1,s0,s1,e+1.1,.14,.12,t,PLASTER,60)
    m.quad(V(a0,s0,e+.06),X*(x0-a0+.5),NO*(s1-s0),WOOD,c(120,90,62),flip=False); m.quad(V(a0+.1,s0+.1,e+.02),X*(x0-a0),NO*(s1-s0-.2),PLASTER,t*.9,flip=True)
    for q,n_ in((s0-.12,-1),(s1+.12,1)): [m.box(V(x,q-.0 if n_>0 else q-.2,e+1.24),X*.15,NO*.2,Y*.17,PLASTER,t,.01,0) for x in np.arange(a0,a1,.32)]
    for x in(a0-.12-.2,a1+.12): [m.box(V(x,s,e+1.24),X*.2,NO*.15,Y*.17,PLASTER,t,.01,0) for s in np.arange(s0,s1,.32)]
    band(a0,a1,s0,s1,e+1.24,.17,.12,t*.95,PLASTER,60); band(a0,a1,s0,s1,e+1.41,.2,.42,t,PLASTER,60); y=e+1.6; r=2.25
    for x,n_ in((a0+.05,-1),(a1-.05,1)):    # gables with a wreath
        P=[V(x,s0-.3,y),V(x,s1+.3,y),V(x,0,y+r)]; f=(0,1,2) if np.dot(np.cross(P[1]-P[0],P[2]-P[0]),X*n_)>0 else (1,0,2); m.add(P,np.repeat((X*n_)[None],3,0),np.array([[0,0],[14,0],[7,2]])/2.2,PLASTER,t*.96,[f]); m.lathe(V(x+n_*.02,0,y+.95),[(.62,0),(.6,.12),(.46,.14),(.44,.02)],PLASTER,OCH*1.05,28,tilt=np.stack([NO,X*n_,np.cross(NO,X*n_)],1),far=1)
        for q in(-1,1): A,B=V(x+n_*.2,q*(S+.5),y+.02),V(x+n_*.2,0,y+r+.18); d=B-A; L=np.linalg.norm(d); d/=L; up=np.cross(d,X); up=up if up[1]>0 else -up; w=-X*n_*.75; tri=np.dot(np.cross(d,up),w); m.box(A if tri>0 else A+w,d*L,up*.26,w if tri>0 else -w,PLASTER,t,.03,1)
    for q in(-1,1): tiles(a0-.4,a1+.4,q*(S+.62),0,y-.08,y+r+.1,False,q>0,5+q)
    m.beam(V(a0-.4,0,y+r+.2),V(a1+.4,0,y+r+.2),.14,CLAY,c(180,110,76),8,far=1)
    for x in(a0-.2,a1+.2):
        for s,yy in((-S-.4,y+.1),(S+.4,y+.1),(0,y+r+.25)): m.lathe(V(x,s,yy),[(.16,0),(.2,.1),(.1,.2),(.3,.5),(.2,.75),(0,.95)],PLASTER,t,10,far=1,squash=.4)
    m.box(V(-8.6,-1.5,-1),X*2,NO*3,Y*2.05,ASHLAR,g.lime(1),.03,1); m.box(V(-8.85,-1.75,-.3),X*2.5,NO*3.5,Y*.5,ASHLAR,g.lime(1),.04,1); m.box(V(-8.8,-1.7,1.05),X*2.4,NO*3.4,Y*.24,ASHLAR,g.lime(1)*1.03,.04,1); m.lathe(V(-7.6,0,1.29),[(.8,0),(.5,.1),(0,.16)],EARTH,c(70,60,54),14,far=1)
    T.META.update(deep=18.,h=13.)
def stoa():     # one bay, 5.8 m long: two columns, a painted back wall, a roof of tiles on beams
    m=M(); L=5.8; D=5.4; h=4.1; t=STUC; a=-L/2; [m.box(V(-.02,a+i*L/4+.003,-FD),X*.5,NO*(L/4-.006),Y*(FD+.16),PAVE,g.lime(.8),.02,1) for i in range(4)]; floor(.48,D-.7,a,-a,.16)
    for s in(-1.45,1.45): column(.42,s,.16,h,.33,'dor')
    e=.16+h; m.box(V(.12,a,e),X*.58,NO*L,Y*.36,PLASTER,t,.02,1); m.box(V(.08,a,e+.36),X*.66,NO*L,Y*.07,PLASTER,t,.02,1); m.box(V(.14,a,e+.43),X*.54,NO*L,Y*.26,PLASTER,OCH,.01,1)
    w=D-.7; H=6.1; face(V(w,a,.16),NO,L,H-.6,'fine',-X); face(V(D,a,-FD),NO,L,FD+H,'ashlar',X); T.META.update(deep=D,h=6.2)
    g.plaster(V(w,a,.16),NO,L,1.15,-X,[],RED*1.05,1.45); g.plaster(V(w,a,1.42),NO,L,H-1.9,-X,[],c(230,206,158),1.2); m.box(V(w-.05,a,1.3),X*.05,NO*L,Y*.13,PLASTER,t,.01,1)
    for s in np.linspace(a,-a,4)[1:-1]: m.box(V(w-.09,s-.12,1.42),X*.09,NO*.24,Y*2.9,PLASTER,c(196,120,84),.012,1)
    y0,y1=e+.62,H+.05; [face(V(w,q,-FD),X,.7,FD+H,'ashlar',NO*np.sign(q)) for q in(a,-a)]
    for s in np.arange(a+.3,-a,.75): m.beam(V(-.35,s,y0-.13),V(D-.2,s,y1-.2),.075,WOOD,c(122,92,64)*(.8+g.R.random()*.35),7,far=0)
    G0=V(-.45,a,y0-.07); m.quad(G0,X*(D+.55)+Y*(y1-y0+.06),NO*L,WOOD,c(132,104,74),3,5,flip=True,far=1); tiles(-.5,D+.15,a,-a,y0-.02,y1+.08,True,True,11); m.box(V(D-.55,a,H-.02),X*.72,NO*L,Y*.16,ASHLAR,g.lime(1),.02,1)
def city_wall():        # 7 m of the wall: two faces of big stones, a walk, a parapet with teeth on the outer side (x = 0)
    m=M(); L=7.; Dp=2.2; h=6.; a=-L/2; T.META.update(deep=Dp,h=h+.9)
    face(V(0,a,-FD),NO,L,FD+.5,'side',-X); face(V(.08,a,.5),NO,L,h-.5+.25,'side',-X); face(V(Dp,a,-FD),NO,L,FD+h,'side',X); floor(.5,Dp,a,-a,h)
    m.box(V(-.06,a,.42),X*.3,NO*L,Y*.13,ASHLAR,g.lime(1),.03,1); face(V(.55,a,h),NO,L,.3,'ashlar',X)
    for i in range(4): s=a+L*(i+.27)/4; m.box(V(.08,s,h+.25),X*.47,NO*.95,Y*.8,ASHLAR,g.lime(1),.03,1); m.box(V(.02,s-.05,h+1.05),X*.6,NO*1.05,Y*.12,ASHLAR,g.lime(1)*1.04,.03,1)
    m.box(V(.08,a,h),X*.47,NO*L,Y*.25,ASHLAR,g.lime(1),.02,1); [g.leafy(V(-.02,a+g.R.random()*L,1+g.R.random()*4),-X+Y*.3,.2+g.R.random()*.2,90,g.CAPER,.034) for _ in range(3)]; [g.leafy(V(-.05,a+g.R.random()*L,.02),-X+Y,.14,24,g.WEED,.03) for _ in range(6)]
def slits(o,u,n,ys):
    for y in ys: M().quad(o+Y*y-u*.07+n*.06,u*.14,Y*1.1,EARTH,DARK,flip=np.dot(np.cross(u,Y),n)<0,far=1); M().box(o+Y*(y+1.1)-u*(.4 if np.dot(np.cross(u,Y),n)>0 else -.4),u*(.8 if np.dot(np.cross(u,Y),n)>0 else -.8),Y*.26,n*.09,ASHLAR,g.lime(1),.012,1)
def tower(): # square, 6.8 m; x = 0 is its outer face
    m=M(); W=3.4; h=8.6; T.META.update(deep=6.8,h=h+.6); four(0,6.8,-W,W,-FD-1,FD+1+h,'side'); band(0,6.8,-W,W,h,.25,.12,g.lime(1)); four(0,6.8,-W,W,h+.25,.3,'ashlar'); floor(.4,6.4,-W+.4,W-.4,h+.05)
    for k in range(4):
        for i in range(4):
            q=-W+(i+.12)*6.8/4; b=.98; o,u,v=[(V(0,q,0),X*.45,NO*b),(V(6.35,q,0),X*.45,NO*b),(V(q+W,-W,0),X*b,NO*.45),(V(q+W,W-.45,0),X*b,NO*.45)][k]; m.box(o+Y*(h+.55),u,v,Y*.75,ASHLAR,g.lime(1),.03,1); m.box(o+Y*(h+1.3)-norm(u)*.05-norm(v)*.05,u+norm(u)*.1,v+norm(v)*.1,Y*.12,ASHLAR,g.lime(1)*1.04,.03,1)
    for s in(-1.5,1.5): slits(V(0,s,0),NO,-X,(3.2,6.2))
    slits(V(3.4,-W,0),X,-NO,(3.2,6.2)); slits(V(3.4,W,0),X,NO,(3.2,6.2))
def round_tower():      # radius 4; the middle is x = 0
    m=M(); h=9.4; r=4.; T.META.update(h=h+.6,deep=0); y=-FD-1; k=0; y0=0
    while y<h-.05:
        ch=min(.46+g.R.random()*.12,h-y); ch=h-y if h-y-ch<.3 else ch; rr=r+.16 if y<.6 else r; n=26; k+=.37+g.R.random()*.3
        for i in range(n):
            a0,a1=(i+k)*2*np.pi/n,(i+1+k)*2*np.pi/n; A,B=np.array([np.cos(a0),0,np.sin(a0)])*rr,np.array([np.cos(a1),0,np.sin(a1)])*rr; u=B-A; l=np.linalg.norm(u); u/=l; nn=norm((A+B)/2); 
            if np.dot(np.cross(u,Y),nn)<0: A,u=B,-u
            m.stone(A+u*.005+Y*(y+.004),u,Y,nn,l-.01,ch-.008,(g.R.random()-.4)*.03,RUBBLE if y>.6 else ASHLAR,g.lime(1),.03,.035,(1,1),0,.03)
        y+=ch; y0=y if y-ch<.6 else y0
    ring(V(0,0,0),[(r-.05,-FD-1),(r-.05,h)],PLASTER,c(178,158,128),40); ring(V(0,0,0),[(r+.15,y0-.02),(r-.1,y0+.05)],PAVE,c(206,190,160),40); ring(V(0,0,0),[(r-.6,h),(r+.14,h),(r+.18,h+.12),(r+.14,h+.25),(r-.5,h+.25),(r-.5,h-.3),(0,h-.3)],PAVE,c(212,196,166),36)
    for i in range(12): a=i*np.pi/6; d,w=np.array([np.cos(a),0,np.sin(a)]),np.array([-np.sin(a),0,np.cos(a)]); m.box(d*(r-.45)-w*.5+Y*(h+.25),Y*.85,w*1.,d*.5,ASHLAR,g.lime(1),.03,1) if np.dot(np.cross(Y,w),d)>0 else m.box(d*(r-.45)-w*.5+Y*(h+.25),w*1.,Y*.85,d*.5,ASHLAR,g.lime(1),.03,1)
    for i in range(6): a=i*np.pi/3+.3; d=np.array([np.cos(a),0,np.sin(a)]); w=np.array([-np.sin(a),0,np.cos(a)]); slits(d*(r+.02),w,d,(3.4,6.6))
def syn():      # a plain hall, 14.8 by 13.4, a raised middle with small windows, three doors, benches outside; what is known are Gamla, Magdala and Masada, not these towns
    m=M(); W=7.4; D=13.4; h=4.1; T.META.update(deep=D,h=h+.7); g.lime=T.LIMEF; ds=[(W-4.2,1.05,2.1),(W,1.5,2.5),(W+4.2,1.05,2.1)]; hs=dict(f=[(a-b/2,a+b/2,-.1,q) for a,b,q in ds],l=[(3+i*3.4-.25,3+i*3.4+.25,2.6,3.2) for i in range(3)],r=[(3+i*3.4-.25,3+i*3.4+.25,2.6,3.2) for i in range(3)])
    four(0,D,-W,W,-FD,FD,'side',t=.94); four(0,D,-W,W,0,h+.6,'ashlar',c(226,210,178),.42,holes=hs); band(0,D,-W,W,h+.6,.16,.05,c(214,200,172),PLASTER,30); m.quad(V(.3,-W+.3,h),X*(D-.6),NO*2*(W-.3),EARTH,c(178,152,114),8,10,noise=.05); four(.4,D-.4,-W+.4,W-.4,h,.6,'side',skip='fblr')
    for p,a_,nn in((V(.4,-W+.4,h),NO*2*(W-.4),X),(V(D-.4,-W+.4,h),NO*2*(W-.4),-X),(V(.4,-W+.4,h),X*(D-.8),NO),(V(.4,W-.4,h),X*(D-.8),-NO)): m.quad(p,a_,Y*.62,PLASTER,c(206,190,160),6,2,flip=np.dot(np.cross(a_,Y),nn)<0,noise=.03)
    wn=lambda L,n:[((i+.5)*L/n-.35,(i+.5)*L/n+.35,.75,1.45) for i in range(n)]; x0,x1,S=2.8,D-2.8,W-2.8; hh=dict(f=wn(2*S,3),b=wn(2*S,3),l=wn(x1-x0,3),r=wn(x1-x0,3)); four(x0,x1,-S,S,h,2.3,'ashlar',c(230,214,184),.7,holes=hh); band(x0,x1,-S,S,h+2.3,.16,.06,c(214,200,172),PLASTER,30); m.quad(V(x0,-S,h+2.38),X*(x1-x0),NO*2*S,EARTH,c(178,152,114),8,10,noise=.05)
    for q in(-1,1):
        for a,b,p,e in hs['l']: m.quad(V(a,q*(W-.25),p),X*(b-a),Y*(e-p),EARTH,DARK,flip=q>0,far=1)
        for a,b,p,e in hh['l']: m.quad(V(x0+a,q*(S-.25),h+p),X*(b-a),Y*(e-p),EARTH,DARK,flip=q>0,far=1)
    for x,n_ in((x0+.25,0),(x1-.25,1)): [m.quad(V(x,-S+a,h+p),NO*(b-a),Y*(e-p),EARTH,DARK,flip=not n_,far=1) for a,b,p,e in hh['f']]
    for a,b,q in ds:
        s=a-W; [m.box(V(-.1,s+k*b/2-(0 if k>0 else .3),0),X*.45,NO*.3,Y*q,ASHLAR,g.lime(1)*1.03,.02,1) for k in(-1,1)]; m.box(V(-.12,s-b/2-.45,q),X*.47,NO*(b+.9),Y*.42,ASHLAR,g.lime(1)*1.03,.02,1); m.box(V(-.2,s-b/2-.55,q+.42),X*.55,NO*(b+1.1),Y*.14,ASHLAR,g.lime(1)*1.05,.02,1); m.box(V(-.5,s-b/2-.3,-.6),X*.85,NO*(b+.6),Y*.7,PAVE,g.lime(.6),.03,1); leaf(V(.2,s,.1),-NO,b/2,q-.1,-X,c(124,92,62),4,c(90,80,70)); leaf(V(.2,s,.1),NO,b/2,q-.1,-X,c(124,92,62),4,c(90,80,70))
    for s in(-2.7,2.1): [m.box(V(-.5,s-.9+i*.75,-.4),X*.52,NO*.745,Y*.84,ASHLAR,g.lime(1),.025,1) for i in range(2)]
    for q in(-1,1): m.lathe(V(-.6,q*6.4,0),*(lambda j:(j[0],CLAY,j[1]))(g.KALLAL if isinstance(g.KALLAL[0],(list,tuple)) and len(g.KALLAL)==2 and not np.isscalar(g.KALLAL[1]) and np.shape(g.KALLAL[1])==(3,) else (g.STORE,g.CHALK)),14,far=1)
    [g.leafy(V(-.06,(g.R.random()-.5)*2*W,.02),-X+Y,.12,20,g.WEED,.03) for _ in range(8)]
def mikveh():       # steps cut and plastered, leading down into the water; a low wall round it and a small room beside it. The ground is not opened: the pool stands in a raised curb
    m=M(); T.META.update(deep=0,h=2.6); W=5.; w0,w1=-W,.5; st='rubble'
    for x0,x1,s0,s1 in((5.,5.45,w0,w1),(-5.,5.,w0,w0+.45),(-5.,-4.55,w0+.45,-2.95),(-5.,-4.55,-1.25,w1)): four(x0,x1,s0,s1,-FD,FD+1.5,st,c(222,206,176),.4); m.box(V(x0-.05,s0-.05,1.5),X*(x1-x0+.1),NO*(s1-s0+.1),Y*.1,PLASTER,c(208,192,162),.03,1)
    pl=c(206,204,194); P0,P1,S0,S1=-2.4,3.6,-3.9,-.6; e=.62       # the curb and the pool
    for x0,x1,s0,s1 in((P0,P1,S0-.4,S0),(P0,P1,S1,S1+.4),(P1,P1+.4,S0-.4,S1+.4)): m.box(V(x0,s0,-.5),X*(x1-x0),NO*(s1-s0),Y*(.5+e),PLASTER,pl,.05,1)
    for i in range(3): m.box(V(P0-1.05+i*.35,S0-.4,-.4),X*.36,NO*(S1-S0+.8),Y*(.4+.2*(i+1)),PAVE,g.lime(.6),.03,1)
    for i in range(6): m.box(V(P0+i*.42,S0,-.1),X*.43,NO*(S1-S0),Y*(.1+e-.08*(i+1)),PLASTER,pl*(.98-.03*i),.03,1)
    m.box(V(P0,(S0+S1)/2-.12,.0),X*2.2,NO*.24,Y*(e+.04),PLASTER,pl,.05,1)      # the low rib that parts those who go down from those who come up
    m.quad(V(P0+2.5,S0,.06),X*(P1-P0-2.5),NO*(S1-S0),PLASTER,pl*.6)
    k=len(T.STALLS); found=T.base; T.part('lime',w=4.4,D=7.,door_=2.2,wins=2,seed=931,H1=2.6,rear=False); 
def press():        # a crushing basin with its upright stone, a beam in a niche with stone weights, vats and jars, a shed roof
    m=M(); T.META.update(deep=0,h=2.8); R=g.R; W=6.
    for x0,x1,s0,s1 in((6.,6.55,-W,W),(-1.,6.,-W,-W+.5),(-1.,6.,W-.5,W)): four(x0,x1,s0,s1,-FD,FD+2.7,'rubble',c(222,204,172),.35); m.box(V(x0-.06,s0-.06,2.7),X*(x1-x0+.12),NO*(s1-s0+.12),Y*.12,PLASTER,c(202,184,152),.04,1)
    b=c(196,184,160); ring(V(-.6,-2.6,-.3),[(1.35,0),(1.38,.9),(1.32,1.08),(1.1,1.08),(1.02,.92),(.3,.88),(.28,1.02),(0,1.02)],RUBBLE,b,40); m.lathe(V(-.6,-3.35,1.27),[(0,-.2),(.46,-.2),(.52,-.12),(.52,.12),(.46,.2),(0,.2)],RUBBLE,b*.92,30,tilt=np.array([[1.,0,0],[0,0,-1],[0,1,0]]),far=1)
    m.beam(V(-.6,-2.6,.5),V(-.6,-2.6,2.),.07,WOOD,c(116,88,62),9,far=1); m.beam(V(-.6,-5.,1.27),V(-.6,-.6,1.27),.055,WOOD,c(120,92,64),8,far=1); m.quad(V(-.6-1.0,-2.6-1.0,.66),X*2,NO*2,EARTH,c(84,72,46),2,2,noise=.05)
    m.beam(V(6.1,2.55,1.1),V(-4.4,2.55,1.5),.2,WOOD,c(116,88,60),10,.85,.05,1); m.box(V(5.55,1.7,-.3),X*.5,NO*.55,Y*2.4,ASHLAR,g.lime(1),.03,1); m.box(V(5.55,2.85,-.3),X*.5,NO*.55,Y*2.4,ASHLAR,g.lime(1),.03,1); m.box(V(5.5,1.6,2.1),X*.6,NO*1.9,Y*.4,ASHLAR,g.lime(1),.03,1)
    ring(V(3.6,2.55,-.2),[(.95,0),(.95,.45),(.86,.5),(.7,.42),(0,.42)],RUBBLE,b,30); [m.lathe(V(3.6,2.55,.3+i*.16),[(.0,0),(.5,0),(.54,.08),(.5,.155),(0,.155)],THATCH,c(150,118,74)*(.8+.3*R.random()),20,far=1) for i in range(4)]
    for x in(-2.2,-3.2,-4.): m.lathe(V(x,2.55,.02),[(0,0),(.3,0),(.36,.1),(.33,.62),(.18,.74),(0,.74)],RUBBLE,b*(.9+R.random()*.15),12,far=1); m.beam(V(x,2.55,.7),V(x,2.55,1.42),.022,WOOD,c(168,144,104),5)
    ring(V(1.9,4.,-.2),[(.55,0),(.55,.75),(.45,.75),(.4,.3),(0,.28)],ASHLAR,b*1.05,24); [g.jar(V(1.4+R.random()*3.6,4.7+R.random()*.5,0),(g.STORE,g.TERRA[R.integers(5)])) for _ in range(8)]; [g.basket(V(-.2+R.random()*2.6,-.6-R.random(),0),g.GOODS[2]) for _ in range(4)]
    for s in(-5.4,-1.8,1.4,5.4): m.beam(V(2.2,s,-.3),V(2.2,s,2.6),.07,WOOD,c(120,92,66),7,.85,.04,1)
    m.beam(V(2.2,-5.8,2.6),V(2.2,5.8,2.6),.08,WOOD,c(116,88,62),7,1,.05,1); [m.beam(V(1.7,s,2.66),V(6.4,s,2.95),.05,WOOD,c(116,88,62)*(.8+R.random()*.4),6) for s in np.arange(-5.6,5.7,.6)]
    A,B=np.meshgrid(np.linspace(0,1,8),np.linspace(0,1,20)); G=np.stack([1.6+A*5.,2.78+A*.3+(R.random(A.shape)-.5)*.07,-(-5.9+B*11.8)],-1); m.sheet(G,THATCH,c(176,156,112),far=1); m.sheet(G-Y*.08,THATCH,c(118,100,68),flip=True,far=1)
def well():     # a stone mouth worn by ropes, a frame with a jar, a trough
    m=M(); T.META.update(deep=0,h=2.4); floor(-1.9,1.9,-1.9,1.9,.05,.7)
    for k in range(3):
        n=11
        for i in range(n):
            a0,a1=(i+k*.5)*2*np.pi/n,(i+1+k*.5)*2*np.pi/n; A,B=(np.array([np.cos(a),0,np.sin(a)]) for a in(a0,a1)); P,Q=A*1.02,B*1.02; u=Q-P; l=np.linalg.norm(u); u/=l; nn=norm(P+Q); P,u=(P,u) if np.dot(np.cross(u,Y),nn)>0 else (Q,-u); m.stone(P+u*.006+Y*(k*.27+.004),u,Y,nn,l-.012,.262,(g.R.random()-.4)*.03,RUBBLE,g.lime(1),.03,.035,(1,1),0,.03)
    ring(V(0,0,0),[(.98,-.3),(.98,.8)],PLASTER,c(140,122,98),24); ring(V(0,0,.8),[(1.06,0),(1.1,.06),(1.07,.17),(.9,.2),(.62,.18),(.58,.1),(.57,-.8)],PAVE,g.lime(1)*1.02,40); m.quad(V(-.6,-.6,.12),X*1.2,NO*1.2,EARTH,c(20,24,26),far=1)
    for s in(-1.2,1.2): m.beam(V(0,s,-.3),V(0,s,2.3),.07,WOOD,c(124,96,68),8,.85,.04,1)
    m.beam(V(0,-1.35,2.25),V(0,1.35,2.25),.06,WOOD,c(118,90,62),8,1,.02,1); m.beam(V(0,.05,2.2),V(0,.05,1.25),.014,WOOD,c(188,164,120),5); g.jar(V(0,.05,.98)); g.jar(V(-1.3,1.1,.06)); g.jar(V(-1.15,1.45,.06),None,.2)
    for x,s,a,b in((2.3,-1.2,.14,2.4),(3.06,-1.2,.14,2.4),(2.3,-1.2,.9,.14),(2.3,1.06,.9,.14)): m.box(V(x,s,-.25),X*a,NO*b,Y*.78,ASHLAR,g.lime(1),.025,1)
    m.quad(V(2.35,-1.1,.42),X*.8,NO*2.2,EARTH,c(70,84,80),1,1)
def solo(f,seed):
    def go(): g.R.bit_generator.state=np.random.default_rng(seed).bit_generator.state; g.lime=T.LIMEF; f()
    return go
for i,(k,f) in enumerate(dict(t0=temple,s0=stoa,c0=lambda:column(0,0,0,4.6,.34),k0=city_wall,k1=tower,k2=round_tower,q0=syn,m0=mikveh,o0=press,g0=well).items()): T.add('m_'+k,solo(f,1200+i))

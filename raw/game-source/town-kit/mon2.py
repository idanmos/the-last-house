# The large public buildings, in the same stones: theatre, basilica, gate arch, palace, bathhouse, granary. x = 0 is the front towards the street; a part goes back to +x.
# Names start with t: the game keeps these at level 2 from afar and never turns them into a box.
import numpy as np, town as T; from kit import *; from mon import *
g=T.g; V=T.V; M=lambda:g.M; W_=c(236,228,208); BLUE=c(70,92,112)
def pil(x,s,ax,sg,y,h,w=.7,t=STUC):      # a flat pilaster with base and cap; ax: 'x' = on a face that looks along x
    m=M(); q=.16
    for a,b,e in((0,.28,.07),(.28,h-.42,0),(h-.42,h-.14,.05),(h-.14,h,.12)):
        k=w/2+e; d=q+e
        if ax=='x': m.box(V(x if sg>0 else x-d,s-k,y+a),X*d,NO*2*k,Y*(b-a),PLASTER,t,.012,1)
        else: m.box(V(x-k,s if sg>0 else s-d,y+a),X*2*k,NO*d,Y*(b-a),PLASTER,t,.012,1)
def dark(x,s,ax,sg,y,w,h,depth=.1):      # an opening: its dark inside
    e=.22; y-=.05; h+=.05+e; w+=2*e     # wider than the opening, or the sky shows beside the frame
    if ax=='x': M().quad(V(x-sg*depth,s-w/2,y),NO*w,Y*h,EARTH,DARK,flip=sg<0,far=1)
    else: M().quad(V(x-w/2,s-sg*depth,y),X*w,Y*h,EARTH,DARK,flip=sg>0,far=1)
def frame_(x,s,ax,sg,y,w,h,t=STUC):      # jambs, lintel and a small cornice round a door or a window
    m=M(); B=lambda a0,a1,y0,y1,d:(m.box(V(x if sg>0 else x-d,s+a0,y0),X*d,NO*(a1-a0),Y*(y1-y0),PLASTER,t,.012,1) if ax=='x' else m.box(V(x+a0,s if sg>0 else s-d,y0),X*(a1-a0),NO*d,Y*(y1-y0),PLASTER,t,.012,1))
    k=.12+w*.08; B(-w/2-k,-w/2,y,y+h,.1); B(w/2,w/2+k,y,y+h,.1); B(-w/2-k,w/2+k,y+h,y+h+k*1.2,.12); B(-w/2-k-.08,w/2+k+.08,y+h+k*1.2,y+h+k*1.2+.1,.24)
def doorway(x,s,sg,y,w,h,tint=c(112,78,50)):   # a two-leaved door in a face that looks along x
    frame_(x,s,'x',sg,y,w,h); n=X*sg; [leaf(V(x-sg*.16,s+a,y+.02),NO*d,w/2-.01,h-.04,n,tint,4) for a,d in((-w/2+.0,1),(w/2,-1))]; dark(x,s,'x',sg,y,w,h,.17); M().box(V(x-.05 if sg>0 else x-.45,s-w/2-.25,y-.24),X*.5,NO*(w+.5),Y*.26,PAVE,g.lime(1),.02,1)
def body(x0,x1,s0,s1,y,h,st='fine',tp=STUC,cover=.93,holes={},found=True,bays=4.,wins=None,base=.5):
    four(x0,x1,s0,s1,y,h,st,tp,cover,holes=holes)
    if found: four(x0,x1,s0,s1,-FD,FD+y,'side')
    if base: band(x0,x1,s0,s1,y,base,.09,g.lime(1)*1.02)
    band(x0,x1,s0,s1,y+h-.34,.2,.1,STUC,PLASTER,8); band(x0,x1,s0,s1,y+h-.14,.16,.3,STUC,PLASTER,8)
def leanto(x0,x1,s0,s1,yl,yh,along,hi): # one slope of tiles; along: its eaves run along s; hi: +1 the high edge is at the larger coordinate
    if along: tiles(*((x0,x1) if hi>0 else (x1,x0)),s0,s1,yl,yh,True,hi>0)
    else: tiles(x0,x1,*((s0,s1) if hi>0 else (s1,s0)),yl,yh,False,hi>0)
def gabled(x0,x1,s0,s1,y,r,along,o=.45,t=STUC,ends=True): # a tiled roof with two slopes; along: the ridge runs along s
    m=M(); lo=o*r/((x1-x0)/2 if along else (s1-s0)/2)
    if along: k=(x0+x1)/2; tiles(x0-o,k,s0-o,s1+o,y-lo,y+r,True,True,3); tiles(x1+o,k,s0-o,s1+o,y-lo,y+r,True,False,4); m.beam(V(k,s0-o,y+r+.1),V(k,s1+o,y+r+.1),.14,CLAY,c(180,110,76),8,far=1); E=[([V(x0,s,y),V(x1,s,y),V(k,s,y+r)],NO*q) for s,q in((s0,-1),(s1,1))]
    else: k=(s0+s1)/2; tiles(x0-o,x1+o,s0-o,k,y-lo,y+r,False,False,5); tiles(x0-o,x1+o,s1+o,k,y-lo,y+r,False,True,6); m.beam(V(x0-o,k,y+r+.1),V(x1+o,k,y+r+.1),.14,CLAY,c(180,110,76),8,far=1); E=[([V(x,s0,y),V(x,s1,y),V(x,k,y+r)],X*q) for x,q in((x0,-1),(x1,1))]
    for P,n in E if ends else []: f=(0,1,2) if np.dot(np.cross(P[1]-P[0],P[2]-P[0]),n)>0 else (1,0,2); m.add(P,np.repeat(n[None],3,0),np.array([[0,0],[14,0],[7,2]])/2.2,PLASTER,t*.95,[f])
def row(x,s0,s1,n,y,h,r,kind='dor',along=True):    # columns with the beam they carry
    P=np.linspace(s0,s1,n); [column(x,s,y,h,r,kind) if along else column(s,x,y,h,r,kind) for s in P]; m=M(); a,b=s0-r*1.4,s1+r*1.4; w=r*1.75
    for y0,y1,e,t,l in((0,.4,0,STUC,PLASTER),(.4,.48,.06,STUC,PLASTER),(.48,.86,.01,OCH,PLASTER),(.86,1.,.16,STUC,PLASTER)):
        if along: m.box(V(x-w/2-e,a-e,y+h+y0),X*(w+2*e),NO*(b-a+2*e),Y*(y1-y0),l,t,.015,1)
        else: m.box(V(a-e,x-w/2-e,y+h+y0),X*(b-a+2*e),NO*(w+2*e),Y*(y1-y0),l,t,.015,1)
def steps(x0,s0,s1,y,n,sg=-1):      # n steps down from height y, away from x0
    m=M(); r=y/n
    for i in range(n): m.box(V(x0-(i+1)*.36 if sg<0 else x0+i*.36,s0,-.3),X*.38,NO*(s1-s0),Y*(.3+y-r*i-.001*i),PAVE,g.lime(.8),.02,1)

def theatre():      # 56 m across: thirteen rows of seats on the slope round a half-round floor, and a stage house of two storeys' height
    m=M(); R=28.; r0=8.; n=13; cx=12.; T.META.update(deep=cx+R,h=10.6); K=lambda r:.6+(r-r0)*.46; dr=(R-r0)/n
    P=lambda r,a:V(cx+np.sin(a)*r,np.cos(a)*r,0)
    A=np.linspace(0,np.pi,49); stairs=[np.pi*i/6 for i in range(1,6)]
    for j in range(n):
        a,b=r0+dr*j,r0+dr*(j+1); h=K(a)+.25; hp=(K(a-dr)+.25) if j else 0; gap=.42/a; cuts=[0]+stairs+[np.pi]
        for i in range(6):      # seats between two stairs, in long blocks with a rounded lip
            t0=cuts[i]+(gap if i else 0); t1=cuts[i+1]-(gap if i<5 else 0); k=max(2,round((t1-t0)*a/1.7)); q=np.linspace(t0,t1,k+1)
            for t,u in zip(q[:-1],q[1:]):
                p0,p1=P(a,t),P(a,u); ux=p1-p0; l=np.linalg.norm(ux); ux/=l; nn=norm(np.cross(ux,Y)); nn=nn if np.dot(nn,V(cx,0,0)-p0)>0 else -nn; tt=g.lime(1)*(.93+g.R.random()*.1); o,uu=(p0,ux) if np.dot(np.cross(ux,Y),nn)>0 else (p1,-ux)
                m.stone(o+uu*.004+Y*(hp-.02),uu,Y,nn,l-.008,h-hp-.1,-.05,ASHLAR,tt*.86,.012,.03); m.stone(o+uu*.004+Y*(h-.14),uu,Y,nn,l-.008,.14,.03,PAVE,tt,.02,.05)
                q0,q1=P(b,t),P(b,u); m.add([p0+Y*h+nn*.02,p1+Y*h+nn*.02,q1+Y*h,q0+Y*h],np.repeat(Y[None],4,0),np.array([[0,0],[l,0],[l,dr],[0,dr]])/1.6+g.R.random(2),PAVE,tt*.98,[(0,1,2),(0,2,3)] if np.cross(p1-p0,q1-p0)[1]>0 else [(0,2,1),(0,3,2)])
        for t in stairs:
            for z in(-1,1):       # the ends of the seats beside the stairs
                A0,B0=P(a,t+z*gap),P(b,t+z*gap); m.sheet(np.array([[A0+Y*(hp-.02),B0+Y*(hp-.02)],[A0+Y*h,B0+Y*h]]),PAVE,g.lime(1)*.85,two=True)
        for t in stairs:        # two steps to a row
            d=P(1,t)-V(cx,0,0); w=np.cross(Y,d)
            for z in range(2): rr=a+dr/2*z; y1=hp+(h-hp)*(z+1)/2; m.box(V(cx,0,0)+d*rr-w*.46+Y*(hp-.3),w*.92,Y*(y1-hp+.3),d*(dr/2+.02) if np.dot(np.cross(w,Y),d)>0 else d*(dr/2+.02),PAVE,g.lime(.6)*.93,.015,1) if np.dot(np.cross(w,Y),d)>0 else m.box(V(cx,0,0)+d*rr+w*.46+Y*(hp-.3),-w*.92,Y*(y1-hp+.3),d*(dr/2+.02),PAVE,g.lime(.6)*.93,.015,1)
    top=K(R)+.25; k=54; q=np.linspace(0,np.pi,k+1)      # the outer wall with its pilasters, and the parapet behind the last row
    for t,u in zip(q[:-1],q[1:]):
        for rr,s_,y0,y1,st in((R+.7,1,-FD,top+.9,'fine'),(R-.02,-1,top-.95,top+.9,'fine')):
            p0,p1=P(rr,t),P(rr,u); ux=p1-p0; l=np.linalg.norm(ux); ux/=l; nn=norm(p0+p1-2*V(cx,0,0))*s_; o,uu=(p0,ux) if np.dot(np.cross(ux,Y),nn)>0 else (p1,-ux); y=y0; z=0
            while y<y1-.02: ch=min(.52,y1-y); [m.stone(o+uu*(l*f/2+.004)+Y*(y+.003),uu,Y,nn,l/2-.008,ch-.006,(g.R.random()-.4)*.01,ASHLAR,g.lime(1)*(.9 if y<.4 else 1),.012,.03) for f in(0,1)]; y+=ch; z+=1
        p0,p1=P(R-.12,t),P(R-.12,u); a0,a1=P(R+.86,t),P(R+.86,u); w=(p1-p0); m.box(a0+Y*(top+.9),a1-a0,p0-a0,Y*.16,ASHLAR,g.lime(1)*1.03,.02,1) if np.dot(np.cross(a1-a0,p0-a0),Y)>0 else m.box(a1+Y*(top+.9),a0-a1,p1-a1,Y*.16,ASHLAR,g.lime(1)*1.03,.02,1)
    for i in range(0,k+1,3): t=q[i]; d=norm(P(1,t)-V(cx,0,0)); w=np.cross(Y,d); o=V(cx,0,0)+d*(R+.7)-w*.4-Y*FD; m.box(o,w*.8,Y*(FD+top+.8),d*.2,ASHLAR,g.lime(1)*1.02,.015,1) if np.dot(np.cross(w,Y),d)>0 else m.box(o+w*.8,-w*.8,Y*(FD+top+.8),d*.2,ASHLAR,g.lime(1)*1.02,.015,1)
    for sg in(-1,1):        # the straight walls that end the seats
        a,b=sorted((sg*r0,sg*(R+.7))); g.wall(V(cx,a,-FD),NO,b-a,FD+top+.9,'fine',[],n=-X,far=1,skip=lambda u,v,a=a:v-FD>K(abs(a+u))+.55); M().add([V(cx+.04,sg*r0,-FD),V(cx+.04,sg*(R+.7),-FD),V(cx+.04,sg*(R+.7),K(R)+1.),V(cx+.04,sg*r0,1.4)],np.repeat(-X[None],4,0),np.zeros((4,2)),EARTH,c(178,158,128),[(0,1,2),(0,2,3)] if sg<0 and np.cross(V(0,-1,0),Y)[0]<0 else [(0,2,1),(0,3,2)])
    for sg in(-1,1):       # their inner side, and a sloping coping
        S_=np.linspace(r0,R+.7,30); G=np.array([[V(cx+.5,sg*q,0) for q in S_],[V(cx+.5,sg*q,K(q)+1.) for q in S_]]); m.sheet(G,ASHLAR,c(196,182,152),two=True)
        A0,B0=V(cx-.08,sg*(r0-.05),K(r0)+.75),V(cx-.08,sg*(R+.8),K(R)+1.02); d=B0-A0; up=norm(np.cross(d,X)); up=up if up[1]>0 else -up; m.box(A0,d,X*.66,up*.24,ASHLAR,g.lime(1)*1.03,.02,1) if np.dot(np.cross(d,X),up)>0 else m.box(A0+X*.66,d,-X*.66,up*.24,ASHLAR,g.lime(1)*1.03,.02,1)
    A_=np.linspace(0,np.pi,25); C=V(cx,0,.09); m.add([C]+[P(r0,t)+Y*.09 for t in A_]+[],np.repeat(Y[None],26,0),np.array([[0,0]]+[[np.cos(t)*5,np.sin(t)*5] for t in A_]),PAVE,c(208,194,168),[(0,i,i+1) if np.cross(P(1,A_[0])-V(cx,0,0),P(1,A_[1])-V(cx,0,0))[1]>0 else (0,i+1,i) for i in range(1,25)]); floor(8.8,cx,-r0,r0,.09)
    m.box(V(5.,-15,-.3),X*3.8,NO*30,Y*1.35,WOOD,c(140,110,78),.02,1); [m.box(V(5.+i*.38,-15,1.05),X*.36,NO*30,Y*.05,WOOD,c(146,116,82)*(.85+g.R.random()*.3),.01,1) for i in range(10)]; face(V(8.86,-15,-.3),NO,30,1.36,'fine',X,RED,.95); m.box(V(8.55,-15,1.02),X*.4,NO*30,Y*.12,WOOD,c(120,88,60),.015,1); [pil(8.86,s,'x',1,0,1.05,.5) for s in np.linspace(-14.5,14.5,11)]
    ds=[(-9,1.7,2.9),(0,2.3,3.4),(9,1.7,2.9)]; H=8.; W=17.; hb=[(s+W-w/2,s+W+w/2,-.05,h) for s,w,h in ds]
    face(V(0,-W,-FD),NO,2*W,FD,'side',-X); face(V(0,-W,0),NO,2*W,H,'ashlar',-X,holes=[(W-1.2,W+1.2,-.1,3.)]); doorway(0,0,-1,0,2.2,2.9)
    face(V(5,-W,1.05),NO,2*W,H-1.05,'fine',X,c(226,206,166),1.3,holes=hb); [face(V(0,s,-FD),X,5,FD+H,'ashlar',NO*q) for s,q in((-W,-1),(W,1))]
    for s,w,h in ds: doorway(5,s,1,1.05,w,h-.1,c(120,74,44)); 
    for s0,s1 in((-16.4,-10.6),(-7.4,-1.9),(1.9,7.4),(10.6,16.4)):      # painted panels
        for a,b,t in((s0,(s0+s1)/2-.1,RED),((s0+s1)/2+.1,s1,OCH)): m.box(V(5.0,a,2.1),X*.05,NO*(b-a),Y*2.6,PLASTER,t,.02,1)
    for a in(-9,0,9): row(6.05,a-1.75,a+1.75,2,1.1,4.3,.27,'cor')
    for a,b in((-15.6,-12.6),(-5.8,-3.2),(3.2,5.8),(12.6,15.6)): row(5.9,a,b,2,1.1,4.3,.27,'cor')
    band(0,5,-W,W,H-.3,.3,.25,STUC,PLASTER,8); leanto(-.4,5.5,-W-.4,W+.4,H-.05,H+1.5,True,1); face(V(5.,-W,H),NO,2*W,1.35,'fine',X,STUC,.95)
    for q in(-1,1): P_=[V(0,q*W,H),V(5.,q*W,H),V(5.,q*W,H+1.35)]; nq=NO*q; f=(0,1,2) if np.dot(np.cross(P_[1]-P_[0],P_[2]-P_[0]),nq)>0 else (1,0,2); m.add(P_,np.repeat(nq[None],3,0),np.zeros((3,2)),PLASTER,STUC*.9,[f])
def basilica():     # 64 x 34 m, a hall with a raised middle; a covered walk of columns along its front
    W=32.; x0,x1=5.,33.; h=6.4; T.META.update(deep=34.,h=14.4); m=M(); ds=[(s,2. if s else 2.8,3.7 if s else 4.4) for s in(-20,-10,0,10,20)]
    m.box(V(-.02,-W,-FD),X*5.2,NO*2*W,Y*(FD+.33),PAVE,g.lime(.7),.02,1); floor(0,5,-W+.05,W-.05,.34); m.box(V(-.42,-W+1,-.3),X*.42,NO*(2*W-2),Y*.47,PAVE,g.lime(.8),.02,1)
    row(1.,-W+1.2,W-1.2,20,.34,4.3,.36,'cor'); leanto(.2,5.05,-W,W,5.7,h+.3,True,1); m.quad(V(.5,-W,5.62),X*4.6,NO*2*W,WOOD,c(120,92,64),4,20,flip=True)
    for q in(-1,1): P=[V(.3,q*(W-.05),5.3),V(5.05,q*(W-.05),5.3),V(5.05,q*(W-.05),h+.3),V(.3,q*(W-.05),5.74)]; n=NO*q; f=[(0,1,2),(0,2,3)]; f=f if np.dot(np.cross(P[1]-P[0],P[2]-P[0]),n)>0 else [z[::-1] for z in f]; m.add(P,np.repeat(n[None],4,0),np.zeros((4,2)),PLASTER,STUC*.95,f)
    side=[(i*4+1.65,i*4+2.35,3.4,4.9) for i in range(7)]; bk=[(i*4+1.65,i*4+2.35,3.4,4.9) for i in range(16)]
    body(x0,x1,-W,W,.34,h,holes=dict(f=[(s+W-w/2,s+W+w/2,-.1,H) for s,w,H in ds],b=bk,l=side,r=side))
    for s,w,H in ds: doorway(x0,s,-1,.34,w,H,c(118,80,50) if s else BRONZE)
    for i in range(17): pil(x1,-W+.36+(2*W-.72)*i/16,'x',1,.84,h-.9)
    for i in range(16): dark(x1,-W+i*4+2,'x',1,3.74,.7,1.5); frame_(x1,-W+i*4+2,'x',1,3.74,.7,1.5)
    for q in(-1,1): [pil(x0+.36+(x1-x0-.72)*i/7,q*W,'s',q,.84,h-.9) for i in range(8)]; [(dark(x0+i*4+2,q*W,'s',q,3.74,.7,1.5),frame_(x0+i*4+2,q*W,'s',q,3.74,.7,1.5)) for i in range(7)]
    a,b=x0+7,x1-7; y=.34+h; leanto(x0-.3,a,-W-.4,W+.4,y,y+1.7,True,1); leanto(b,x1+.4,-W-.4,W+.4,y,y+1.7,True,-1) if False else tiles(x1+.4,b,-W-.4,W+.4,y,y+1.7,True,False,9)
    for q in(-1,1):     # the gables of the side aisles
        for u0,u1 in((x0,a),(x1,b)): P=[V(u0,q*W,y),V(u1,q*W,y),V(u1,q*W,y+1.7)]; n=NO*q; f=(0,1,2) if np.dot(np.cross(P[1]-P[0],P[2]-P[0]),n)>0 else (1,0,2); m.add(P,np.repeat(n[None],3,0),np.zeros((3,2)),PLASTER,STUC*.95,[f])
    H=5.4; cl=[(i*4+1.4,i*4+2.6,2.5,4.3) for i in range(16)]; ce=[(i*4.6+1.6,i*4.6+3,2.5,4.3) for i in range(3)]
    body(a,b,-W,W,y,H,holes=dict(f=cl,b=cl,l=ce,r=ce),found=False,base=0)
    for x,sg in((a,-1),(b,1)): [(dark(x,-W+i*4+2,'x',sg,y+2.5,1.2,1.8),frame_(x,-W+i*4+2,'x',sg,y+2.5,1.2,1.8)) for i in range(16)]
    for q in(-1,1): [dark(a+i*4.6+2.3,q*W,'s',q,y+2.5,1.4,1.8) for i in range(3)]
    gabled(a,b,-W,W,y+H,2.4,True)
def arch():     # the arch between two towers, a passage 3.4 m wide with open leaves
    m=M(); w=3.4; o=w+.4; t=1.5; h=7.4; T.META.update(deep=0,h=h+.9); ys=3.6; st='fine'
    for sg in(-1,1):
        a,b=sorted((sg*w/2,sg*o)); four(-t,t,a,b,-FD,FD+ys,st); [band(-t,t,a,b,y,.24,.1,g.lime(1)*1.03) for y in(0,ys-.24)]
    for x,sg in((-t,-1),(t,1)):
        skip=lambda u,v:np.hypot(u-o,max(v,0))<w/2+.62; g.wall(V(x,-o,ys),NO,2*o,h-ys,st,[],n=X*sg,far=1,skip=skip); n=13
        for i in range(n):      # wedge stones round the opening
            a0,a1=np.pi*(i+.02)/n,np.pi*(i+.98)/n; r0,r1=w/2,w/2+(.72 if i!=n//2 else .92); e=.05 if i!=n//2 else .12; Q=[V(x+sg*e,-np.cos(q)*r,ys+np.sin(q)*r) for q,r in((a0,r0),(a1,r0),(a1,r1),(a0,r1))]; f=[(0,1,2),(0,2,3)]; f=f if np.dot(np.cross(Q[1]-Q[0],Q[2]-Q[0]),X*sg)>0 else [z[::-1] for z in f]; tt=g.lime(1)*(1.0+g.R.random()*.06); m.add(Q,np.repeat((X*sg)[None],4,0),np.array([[0,0],[.8,0],[.8,.7],[0,.7]])/1.8+g.R.random(2)*4,ASHLAR,tt,f)
            for p,q in((1,2),(3,0),(2,3)): A,B=Q[p],Q[q]; C,D=A-X*sg*(e+.05),B-X*sg*(e+.05); nn=norm(np.cross(B-A,X)); mid=(A+B)/2; ce=sum(Q)/4; nn=nn if np.dot(nn,mid-ce)>0 else -nn; f=[(0,1,2),(1,3,2)]; f=f if np.dot(np.cross(B-A,C-A),nn)>0 else [z[::-1] for z in f]; m.add([A,B,C,D],np.repeat(nn[None],4,0),np.zeros((4,2)),ASHLAR,tt*.7,f)
        q=np.linspace(0,np.pi,25); m.sheet(np.array([[V(x-sg*.03,-np.cos(a)*r,ys+np.sin(a)*r) for a in q] for r in(w/2+.1,w/2+1.6)]),EARTH,c(178,158,128),flip=sg<0)
    q=np.linspace(0,np.pi,15); G=np.stack([np.stack([V(x,-np.cos(a)*w/2,ys+np.sin(a)*w/2) for a in q]) for x in np.linspace(-t-.05,t+.05,5)]); nn=np.cross(G[0,1]-G[0,0],G[1,0]-G[0,0]); m.sheet(G,ASHLAR,g.lime(1)*.92,flip=np.dot(nn,V(0,0,ys)-G[0,0]+V(0,0,0)*0)*0+np.dot(np.cross(G[0,1]-G[0,0],G[1,0]-G[0,0]),V(0,0,ys)-G[0,0])<0)
    for s in(-o,o): face(V(-t,s,ys),X,2*t,h-ys,st,NO*np.sign(s))
    band(-t,t,-o,o,5.95,.18,.12,STUC,PLASTER,8); band(-t,t,-o,o,h-.3,.3,.16,STUC,PLASTER,8); floor(-t,t,-o,o,h); floor(-6,6,-w/2,w/2,.12)
    for i in range(5): s=-o+2*o*(i+.14)/5; m.box(V(-t-.02,s,h),X*.5,NO*1.05,Y*.85,ASHLAR,g.lime(1),.03,1)
    for sg in(-1,1): leaf(V(.5,sg*(w/2-.06),.14),X,1.62,3.5,NO*-sg,c(104,74,48),5); leaf(V(.5,sg*(w/2-.02),.14),X,1.62,3.5,NO*sg,c(104,74,48),5)
def palace():       # 54 x 52 m: a court with columns and a pool, a high wing at the back with its ridge covered in gold leaf (Josephus, Life 66-68)
    W=27.; D=52.; w=9.; m=M(); T.META.update(deep=D,h=13.4); y=.3
    m.quad(V(.5,-W+w-.2,y-.02),X*(D-w),NO*2*(W-w+.2),PAVE,c(196,184,160),10,10); m.box(V(-.02,-W,-FD),X*.8,NO*2*W,Y*(FD+y),PAVE,g.lime(1),.02,1)
    win=lambda L,n,p,q,ww=.8:[((i+.5)*L/n-ww/2,(i+.5)*L/n+ww/2,p,q) for i in range(n)]
    for sg in(-1,1):        # side wings
        a,b=sorted((sg*(W-w),sg*W)); L=D-w; inn,out=('r','l') if sg<0 else ('l','r'); hi=win(L,10,3.6,4.9); lo=hi+win(L,5,-.1,2.7,1.3); body(0,L,a,b,y,6.4,holes={'f':win(w,2,3.6,4.9),out:hi,inn:lo},tp=c(232,218,190)); 
        for u0,u1,p,q in hi: dark((u0+u1)/2,sg*W,'s',sg,y+p,u1-u0,q-p); frame_((u0+u1)/2,sg*W,'s',sg,y+p,u1-u0,q-p); dark((u0+u1)/2,sg*(W-w),'s',-sg,y+p,u1-u0,q-p)
        for u0,u1,p,q in lo[10:]: dark((u0+u1)/2,sg*(W-w),'s',-sg,y,u1-u0,q,.1); frame_((u0+u1)/2,sg*(W-w),'s',-sg,y,u1-u0,q)
        for u0,u1,p,q in win(w,2,3.6,4.9): dark(0,a+(u0+u1)/2,'x',-1,y+p,u1-u0,q-p); frame_(0,a+(u0+u1)/2,'x',-1,y+p,u1-u0,q-p)
        gabled(0,L+.2,a,b,y+6.4,1.5,False)
    x0,x1=D-w,D; H=9.4; f=win(2*W,11,6.6,8.); d3=[(W-9-.8,W-9+.8,-.1,3.2),(W-1.3,W+1.3,-.1,4.2),(W+9-.8,W+9+.8,-.1,3.2)]; body(x0,x1,-W,W,y,H,holes=dict(f=f+d3,b=f),tp=c(236,222,194))
    for u0,u1,p,q in f: [(dark(x,-W+(u0+u1)/2,'x',sg,y+p,u1-u0,q-p),frame_(x,-W+(u0+u1)/2,'x',sg,y+p,u1-u0,q-p)) for x,sg in((x0,-1),(x1,1))]
    for u0,u1,p,q in d3: doorway(x0,-W+(u0+u1)/2,-1,y,u1-u0,q,BRONZE if u1-u0>2 else c(112,78,50))
    gabled(x0,x1,-W,W,y+H,2.2,True); m.beam(V((x0+x1)/2,-W-.45,y+H+2.36),V((x0+x1)/2,W+.45,y+H+2.36),.2,CLAY,c(255,206,96),10,far=1)
    A=W-w-3.2; B0=4.2; B1=x0-3.2; r=.34; hc=4.4; row(B1,-A,A,8,y,hc,r); [row(B0,*((-A,-2.6) if q<0 else (2.6,A)),4,y,hc,r) for q in(-1,1)]; [row(q*A,B0,B1,9,y,hc,r,along=False) for q in(-1,1)]
    e=y+hc+1.; tiles(B1-.7,x0,-A-3,A+3,e,e+.95,True,True,21)
    for q in(-1,1): tiles(B0-.8,x0,q*(A-.7),q*(W-w),e,e+.95,False,q<0,22+q)
    for q in(-1,1): a,b=sorted((q*2.4,q*(W-w))); body(0,.9,a,b,y,5.,tp=c(232,218,190)); tiles(-.3,B0+.7,a,b,y+6.4,e,True,True,25) if False else tiles(B0+.7,.0,a,b,e,e+.9,True,False,25)
    body(-.5,1.3,-2.6,-1.7,y,5.4); body(-.5,1.3,1.7,2.6,y,5.4); band(-.5,1.3,-2.6,2.6,y+5.4,.5,.1,STUC,PLASTER,8); band(-.5,1.3,-2.6,2.6,y+5.9,.16,.35,STUC,PLASTER,8); [leaf(V(.6,q*1.68,y),X,1.6,4.6,NO*-q,c(104,74,48),6) for q in(-1,1)]
    cx=(B0+B1)/2
    for u0,u1,v0,v1 in((cx-6,cx+6,-3.6,-3.1),(cx-6,cx+6,3.1,3.6),(cx-6,cx-5.5,-3.1,3.1),(cx+5.5,cx+6,-3.1,3.1)): m.box(V(u0,v0,-.1),X*(u1-u0),NO*(v1-v0),Y*.85,ASHLAR,g.lime(1)*1.03,.03,1)
    m.quad(V(cx-5.5,-3.1,.56),X*11,NO*6.2,PLASTER,c(74,104,108),4,3)
    for q in(-1,1): [g.leafy(V(cx+u,q*6.2,.3+.55),Y,.62,300,c(86,112,62),.1) for u in(-8,-4,0,4,8)]; [m.lathe(V(cx+u,q*6.2,y),[(.42,0),(.5,.1),(.46,.55),(.56,.62),(.5,.66),(0,.6)],CLAY,c(196,122,82),14,far=1) for u in(-8,-4,0,4,8)]
def dome(x,s,y,r,k=.72,t=c(214,198,166)):
    q=np.linspace(0,1.52,12); ring(V(x,s,y),[(r*np.cos(a),r*k*np.sin(a)) for a in q]+[(.5,r*k+.02),(.5,r*k+.3),(.38,r*k+.3),(.3,r*k-.2)],PLASTER,t,44)
def bath():     # 30 x 24 m: a changing hall under a tiled roof, a warm and a hot room under domes with a round eye, the furnace yard behind
    m=M(); T.META.update(deep=24.,h=9.2); y=.2; hs=[(i*4+1.6,i*4+2.4,3.2,4.4) for i in range(4)]; d=[(7.2,8.8,-.1,2.9)]; bd=[(i*4+1.6,i*4+2.4,3.2,4.4) for i in range(6)]
    body(0,24,-15,1,y,5.4,holes=dict(f=[h for h in hs]+d,l=bd,b=hs),tp=c(230,212,178)); doorway(0,-7,-1,y,1.6,2.9)
    for u0,u1,p,q in hs: [(dark(x,-15+(u0+u1)/2,'x',sg,y+p,u1-u0,q-p),frame_(x,-15+(u0+u1)/2,'x',sg,y+p,u1-u0,q-p)) for x,sg in((0,-1),(24,1))]
    for u0,u1,p,q in bd: dark((u0+u1)/2,-15,'s',-1,y+p,u1-u0,q-p); frame_((u0+u1)/2,-15,'s',-1,y+p,u1-u0,q-p)
    gabled(0,24,-15,1,y+5.4,2.3,False)
    for x0 in(1.,12.4): body(x0,x0+11,1,12.,y,4.4,'ashlar',c(214,196,162),.55); m.quad(V(x0,1.1,y+4.42),X*11,NO*10.8,PLASTER,c(204,186,152),4,4,noise=.03); ring(V(x0+5.5,6.5,y+4.4),[(5.3,0),(5.3,.5),(5.05,.62)],PLASTER,c(210,192,158),44); dome(x0+5.5,6.5,y+4.95,5.05)
    for x0 in(1.,12.4): dark(x0+5.5,12.,'s',1,y+2.6,.8,.8); frame_(x0+5.5,12.,'s',1,y+2.6,.8,.8)
    for i in range(3): m.lathe(V(20.6+i*.9,9.5,y+4.4),[(.22,0),(.22,2.6),(.28,2.7),(.18,2.8),(.16,1.8)],CLAY,c(120,88,66),10,far=1)
    four(1.,23.4,14.6,15.,-FD,FD+1.7,'rubble',c(214,196,162),.4); m.box(V(.95,14.55,1.7),X*22.5,NO*.5,Y*.12,PLASTER,c(202,184,152),.04,1); dark(20.,12.,'s',1,.2,1.1,1.2,.1); frame_(20.,12.,'s',1,.2,1.1,1.2,c(150,130,104))
    for j in range(5):
        for i in range(17-j): m.beam(V(4+i*.32+j*.16,12.6,.45+j*.27),V(4+i*.32+j*.16,14.2,.45+j*.27),.14+g.R.random()*.03,WOOD,c(126,98,70)*(.75+g.R.random()*.5),7,far=0 if j<4 else 1)
def granary():      # a long store of cut stone: thick walls with buttresses, slits for air under the eaves, a raised floor, a ramp for carts
    m=M(); W=15.; D=11.; h=6.; T.META.update(deep=D,h=h+2.4); y=.9; sl=lambda L,n:[((i+.5)*L/n-.14,(i+.5)*L/n+.14,4.,5.2) for i in range(n)]+[((i+.5)*L/n-.2,(i+.5)*L/n+.2,-.62,-.25) for i in range(0)]
    ds=[(-8,2.,2.8),(8,2.,2.8)]; four(0,D,-W,W,-FD,FD+y,'side'); four(0,D,-W,W,y,h,'ashlar',c(222,204,170),.35,holes=dict(f=sl(2*W,8)+[(s+W-w/2,s+W+w/2,-.05,q) for s,w,q in ds],b=sl(2*W,8),l=sl(D,3),r=sl(D,3)))
    for i in range(9):
        s=-W+.45+(2*W-.9)*i/8
        for x,sg in((0,-1),(D,1)): m.box(V(x-.75 if sg<0 else x,s-.45,-FD),X*.75,NO*.9,Y*(FD+y+h-1.6),ASHLAR,g.lime(1),.03,1); m.box(V(x-.75 if sg<0 else x,s-.45,y+h-1.6),X*.6,NO*.9,Y*.22,ASHLAR,g.lime(1)*1.03,.03,1)
    for i in range(8): [dark(x,-W+(i+.5)*2*W/8,'x',sg,y+4,.28,1.2,.1) for x,sg in((0,-1),(D,1))]
    for q in(-1,1): [dark((i+.5)*D/3,q*W,'s',q,y+4,.28,1.2,.1) for i in range(3)]
    for s,w,q in ds: doorway(0,s,-1,y,w,q); m.box(V(-2.6,s-1.7,-.6),X*2.6,NO*3.4,Y*(.6+y-.02),PAVE,g.lime(.8),.03,1); [m.box(V(-2.6-(i+1)*.4,s-1.7,-.6),X*.42,NO*3.4,Y*(.6+y*(1-(i+1)/5)),PAVE,g.lime(.8),.02,1) for i in range(4)]
    band(0,D,-W,W,y+h-.25,.25,.15,g.lime(1)); gabled(0,D,-W,W,y+h,2.1,True)
    for i in range(7): s=-3.6+i*.95+g.R.random()*.2; m.lathe(V(-1.1-g.R.random()*.5,s,0),[(0,0),(.34,.02),(.4,.3),(.3,.62),(.1,.72),(.14,.8),(0,.82)],CLOTH,c(206,184,142)*(.9+g.R.random()*.15),12,far=1,squash=.8)
for i,(k,f) in enumerate(dict(t1=theatre,t2=basilica,t3=arch,t4=palace,t5=bath,t6=granary).items()): T.add('m'+k+'_t',solo(f,1300+i))   # a file for each, so that a phone loads only what the town has

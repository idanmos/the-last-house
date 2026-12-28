# Magdala (Taricheae) on the western shore of the lake in 66-67 CE, for the stones laid at run time.  python3 magdala.py -> magdala/town.pkl
# Found (Avshalom-Gorni, Najar, Zapata-Meza; Corbo, De Luca, Lena): the synagogue with benches, painted plaster and the carved stone; paved streets on a
# grid; four alike rooms with small plastered pools; ritual baths of cut basalt filled by ground water; the harbour with tower, colonnaded court, pier and
# mooring stones at -208.1 to -208.3 m; a second, smaller synagogue. The harbour after Sarti et al. 2013: the tower 26 x 17 m, the colonnaded court 33 x 33 m
# south of it with a stepped fountain in the middle, a bath house of the first century beside them. Guessed: how far the town reached, most houses, all heights
# of buildings, the breakwater, the rooms of the bath house and the size of the fountain.
import json
exec(open('lib.py').read()); exec(open('parts.py').read())
from hh import grid
LA,LO=32.8253,35.5163; GRID=(-235,75,-215,245); BASALT,CUT,LIMES=c(112,105,97),c(128,122,113),c(214,204,182)
T.stone,T.fine,T.mud,T.lime,T.roof,T.dirt=BASALT,CUT,c(164,142,112),c(214,204,184),c(172,150,118),c(134,114,90); T.coat=.3
_e,_n,_E,_N,_H=grid(LA,LO,-240,275,-260,95,1.)
def natural(e,n): return map_coordinates(_H,[np.asarray(n,float)+240,np.asarray(e,float)+260],order=1,mode='nearest')
Hh=natural; ground(natural,*GRID); P=json.load(open('../mag/plan.json')); QUAY,WATER,DEEP=-207.85,-209.,-210.7; W1,W2=1,2
# ---------- the shore: the quay, the lake bed before it, the beach north of it ----------
q=(GN>-112)&(GN<66); a=q&(GX>-13)&(GX<14.35); H[a]=QUAY; KIND[a]=5; a=q&(GX>=14.35)&(GX<62); H[a]=np.minimum(H[a],DEEP)
a=(GN>=66)&(GX>-45)&(GX<-4); H[a]=np.maximum(H[a],WATER+.75*np.minimum(1,(-4-GX[a])/11)); HS=gaussian_filter(H,4/GS)*(GX<-14)+H*(GX>=-14)
# ---------- streets ----------
SY=lambda p:max(smooth(p),QUAY-.02); WID={1:4.6,2:3.,9:2.5}
for k,n0,e0,n1,e1 in P['streets']:
    if k==0: continue
    L=np.hypot(e1-e0,n1-n0); m=int(L); Q=np.array([(e0+(e1-e0)*t/m,n0+(n1-n0)*t/m) for t in range(m+1)]); y=gaussian_filter([SY(p) for p in Q],2); w=WID.get(k,2.7); road(Q,y,w,5 if k in WID else 1); RES.append(LineString(Q).buffer(w/2-.02,cap_style=2))
    if k in WID:                                                                 # flat stones in short level lengths, each a hand lower than the last
        i=0
        while i<m:
            j=min(m,i+max(1,min(4,int(.07/max(abs(y[min(i+2,m)]-y[i])/2,.012))))); u=(Q[j]-Q[i]); l=np.hypot(*u); u/=l; nn=np.array([-u[1],u[0]]); Y=min(y[i],y[j])+.05; Y2=(y[i]+y[j])/2+.03
            if k!=9 or min(abs(Q[(i+j)//2][0]-s[2]) for s in P['streets'] if s[0] in(1,2))>2.3: rect(P3(Q[i]-nn*w/2,Y2),[u[0],0,-u[1]],[nn[0],0,-nn[1]],l,w,PAVE,vary(CUT*1.02,.07)); up=y[j]>y[i]; e=Q[j] ; e2=Q[i]; 
            if k!=9 or True:
                nxt=(y[j]+y[min(m,j+(j-i))])/2+.03 if j<m else Y2
                if abs(nxt-Y2)>.015: a,b=(e-nn*w/2,e+nn*w/2); lo,hi=sorted((nxt,Y2)); face(*((b,a) if nxt>Y2 else (a,b)),lo-.05,hi,STEP,CUT*.9)
            if k==1: rect(P3(Q[i]-nn*.28,Y2+.012),[u[0],0,-u[1]],[nn[0],0,-nn[1]],l,.56,STEP,vary(CUT*.72,.05))   # covers of the drain
            i=j
RES.append(Polygon([(-13.5,-113),(70,-113),(70,250),(-13.5,250)]))
def keep(e0,e1,n0,n1): RES.append(Polygon([(e0,n0),(e1,n0),(e1,n1),(e0,n1)]))
keep(-46,-13,-101,-20); keep(-46,-13,57.5,95); keep(-79,-49,97,133.5); keep(-110,-81.5,97,133.5); keep(-141,-112,-20.5,16.5)
OUT=(EXT,RUB,BASALT,0); ASHX=lambda t=CUT:(EXT,ASH,vary(t,.05),0)
def colonnade_beam(a,b,y,h=.32,t=.42,tint=None): a,b=np.array(a),np.array(b); thick(a,b,y,y+h,t,[(EXT,TIMB,T.wood*.95 if tint is None else tint,1)],[(EXT,TIMB,T.wood*.95 if tint is None else tint,1)],solid=False,ends=(1,1)); d=(b-a)/np.hypot(*(b-a)); n=np.array([d[1],-d[0]])*t/2; quad(P3(b+n,y),P3(a+n,y),P3(a-n,y),P3(b-n,y),L_WOOD,T.wood*.9,1.)
# ---------- the synagogue: a hall of 11.2 m, benches on every side, the carved stone in the middle, light from windows under the raised roof ----------
def synagogue():
    f=-207.4; F=frame([-98.2,109.4],[0,1]); S=11.2; w=.35; paint(plot(F,-1.2,S+1.2,-5.8,S+1.2),f,3); paint(plot(F,3.,8.2,-9,-5.4),lambda x,y:np.full(x.shape,f-.05),5)
    ext,inn=(EXT,FINE,CUT,0),(LIME,T.lime,1); G=lambda x,y:F(x-w,y-w); top=f+4.3
    shell(G,S+2*w,S+2*w,f,4.3,ext,inn,front=[(5.05,6.85,.02,2.5),(1.6,2.2,3.,3.7),(9.7,10.3,3.,3.7)],back=[(2.4,3.,3.,3.7),(5.6,6.2,3.,3.7),(8.8,9.4,3.,3.7)],right=[(7.6,8.7,.02,2.2),(2.4,3.,3.,3.7)],left=[(2.4,3.,3.,3.7),(5.6,6.2,3.,3.7),(8.8,9.4,3.,3.7)],th=.7,par=.35,roof=False,base=f-1.)
    for t,(o,b) in enumerate(((0,.95),(0,.48))):                                  # benches: two tiers of cut stone
        y0,y1=f+.4*t,f+.4*t+.4; B_=vary(CUT*1.12,.03); r=[(0,S,S-b,S),(0,b,b,S-b),(S-b,S,b,S-b),(0,4.65-w,0,b),(6.55-w+.0,S,0,b)]
        for x0,x1,a,z in r: flatF(F,x0,x1,a,z,y1,ASH,B_); paint(plot(F,x0,x1,a,z),y1,3)
        face(F(S-b,S-b),F(b,S-b),y0,y1,ASH,B_); face(F(b,S-b),F(b,b),y0,y1,ASH,B_); face(F(S-b,b),F(S-b,S-b),y0,y1,ASH,B_); face(F(b,b),F(4.65-w,b),y0,y1,ASH,B_); face(F(6.55-w,b),F(S-b,b),y0,y1,ASH,B_); face(F(4.65-w,b),F(4.65-w,0),y0,y1,ASH,B_); face(F(6.55-w,0),F(6.55-w,b),y0,y1,ASH,B_)
    paint(plot(F,7.0,8.6,S-1.2,S+.8),None,3)
    for x0,x1,a,z in((.95,3.6,.95,S-.95),(7.6,S-.95,.95,S-.95),(3.6,7.6,2.9,S-.95),(4.3,6.2,0,1.)): flatF(F,x0,x1,a,z,f+.01,PAVE,LIMES*.9)
    # the mosaic of the western aisle, never finished: white ground, a meander in black and red, a rosette
    m=lambda x0,x1,a,b,t,z=.014: quad(P3(F(x0,b),f+z),P3(F(x1,b),f+z),P3(F(x1,a),f+z),P3(F(x0,a),f+z),L_PAVE,t,.9)
    m(3.6,7.6,1.,2.9,c(224,216,198))
    for k in range(9):
        x=3.8+.42*k; t=c(140,46,34) if k%2 else c(42,38,36)
        for a,b,p,r in((0,0,.36,.05),(0,.05,.05,.3),(.05,.3,.25,.05),(.25,.13,.05,.17),(.13,.13,.12,.05)): 
            for y0,sg in((1.08,1),(2.82,-1)): u,v=sorted((y0+sg*b,y0+sg*(b+r))); m(x+a,x+a+p,u,v,t,.018)
    for k in range(6): a=k*np.pi/3; o=F(4.7,1.95); d=lambda q,r:o+np.array([np.cos(q),np.sin(q)])*r; q=[P3(v,f+.02) for v in(d(a,.02),d(a-.3,.17),d(a,.36),d(a+.3,.17))]; quad(*q,L_PAVE,c(140,46,34) if k%2 else c(46,42,40),.9)
    for x in(3.1,8.1):
        for y in(2.9,5.6,8.3): put('colred',F(x,y),f,0); box(F(x-.25,y),F(x+.25,y),.5)
        colonnade_beam(F(x,-.1),F(x,S+.1),f+4.2)
        thick(F(x,-.1),F(x,S+.1),f+4.52,f+5.75,.4,[(EXT,LIME,T.lime,int(x<5) if False else 0)],[(EXT,LIME,T.lime,0)],[(1.2+2.5*k,1.95+2.5*k,.35,.98) for k in range(4)],solid=False)
    for y in(-w,S+w): thick(F(3.1,y),F(8.1,y),top+.3,f+5.75,.7,[(EXT,FINE,CUT,0)],[(EXT,FINE,CUT,0)],solid=False)
    slab(*plot(F,2.6,8.6,-.9,S+.9),f+5.98,L_EARTH,T.roof,.8,down=L_THATCH); [face(a,b,f+5.76,f+5.98,TIMB,T.wood) for a,b in((F(8.6,-.9),F(2.6,-.9)),(F(2.6,S+.9),F(8.6,S+.9)),(F(8.6,S+.9),F(8.6,-.9)),(F(2.6,-.9),F(2.6,S+.9)))] and None
    for y in np.arange(.2,S,.8): put('beam',F(5.6,y),f+5.62,yaw(F),5.3/4)
    for x0,x1 in((-.35,3.0),(8.2,S+.35)):
        slab(*plot(F,x0,x1,-.35,S+.35),f+4.75,L_EARTH,T.roof,.8,down=L_THATCH); [put('beam',F((x0+x1)/2,y),f+4.4,yaw(F),3.6/4) for y in np.arange(.2,S,.8)]
    e=.012; Y=f+.8; hi=1.55; panels(F(S,S),F(0,S),Y,high=hi); panels(F(0,S),F(0,0),Y,high=hi); panels(F(S,0),F(S,S),Y,holes=[(7.0,8.5)],high=hi); panels(F(0,0),F(S,0),Y,holes=[(4.5,6.6)],high=hi)
    put('mstone',F(5.6,5.6),f+.01,0); box(F(5.3,5.6),F(5.9,5.6),.55); KIT['stone']=F(5.6,5.6); KIT['synagogue']=F(5.6,1.4)
    for x,y in((3.6,4.4),(7.6,7.4),(7.6,4)): put('lampstand',F(x,y),f,x)
    for k in range(5): put('mat',F(4+R.random()*3,3.6+R.random()*5),f+.02,R.random()*3,1,vary(c(196,170,120)))
    V=frame(F(-w,-5.05),[0,1]); shell(V,S+2*w,4.7,f,3.2,ext,(LIME,T.lime,1),front=[(5.0,6.9,.02,2.5),(1.8,2.4,1.9,2.5),(9.5,10.1,1.9,2.5)],th=.6,par=.4,base=f-1.,roof=False) if False else None
    b=f-1.; o=lambda L:[(a,c_,y0+1.,y1+1.) for a,c_,y0,y1 in L]; X=[ext]; I=[(f+2.95,*inn),ext]
    thick(F(-.65,-5.),F(S+.65,-5.),b,f+3.6,.6,X,I,o([(5.3,7.2,.02,2.5),(2.,2.6,1.9,2.5),(9.9,10.5,1.9,2.5)]),floor=f); thick(F(-.36,-.7),F(-.36,-5.),b,f+3.6,.6,X,I,floor=f); thick(F(S+.36,-5.),F(S+.36,-.7),b,f+3.6,.6,X,I,floor=f)
    slab(*plot(F,-.36,S+.36,-5.,-.7),f+3.2,L_EARTH,T.roof,.8,down=L_THATCH); beams(F,0,S,-4.8,-.7,f+2.84); flatF(F,0,S,-4.7,-.7,f+.01,PAVE,CUT*1.1); [ (flatF(F,x0,x0+.5,-4.4,-1.,f+.42,ASH,CUT*1.12),face(F(x0+.5*(x0<5),-1. if x0<5 else -4.4),F(x0+.5*(x0<5),-4.4 if x0<5 else -1.),f,f+.42,ASH,CUT*1.1)) for x0 in(0,S-.5)]
    put('basin',F(1.3,-1.6),f); KIT['synDoor']=F(5.6,-7.5)
    # the small room beside the hall
    Z=frame(F(S+.7,5.2),F(1,0)-F(0,0)); paint(plot(F,S+.6,S+5,4.9,S+.3),f,3); K=lambda x,y:F(S+.7+x,5.2+y)
    thick(K(-.1,0),K(4.2,0),b,f+3.3,.55,X,[(f+2.7,*inn),ext],floor=f); thick(K(4.2,0),K(4.2,6.3),b,f+3.3,.55,X,[(f+2.7,*inn),ext],floor=f); thick(K(4.2,6.3),K(-.1,6.3),b,f+3.3,.55,X,[(f+2.7,*inn),ext],floor=f); slab(K(0,0),K(4.2,0),K(4.2,6.3),K(0,6.3),f+2.9,L_EARTH,T.roof,.8,down=L_THATCH); beams(K,0,4.2,.2,6.1,f+2.54); put('jar',K(3.4,5.4),f); put('jar2',K(3.,5.6),f); put('basket',K(3.5,1.),f)
# ---------- the fish market: four rooms alike along the main street, each with plastered pools that ground water fills; stalls across the way ----------
def market():
    f=-207.7; w=7.6; F=frame([-53.5,97.7+4*w],[0,-1]); paint(plot(F,-.4,4*w+.4,-3.2,8.),f,3); paint(plot(F,-.4,4*w+.4,-3.2,-.35),f,6); paint(plot(F,-1,4*w+1,8.,26),lambda x,y:np.full(x.shape,f),6)
    for k in range(4):
        G=lambda x,y,k=k:F(k*w+x,y); ext=(EXT,RUB,vary(BASALT),0); inn=(LIME,vary(T.lime,.04),1); b=f-.7; o=lambda L:[(a,c_,y0+.7,y1+.7) for a,c_,y0,y1 in L]
        thick(G(-.27 if k==0 else 0,0),G(w+(.27 if k==3 else 0),0),b,f+3.6,.55,[ext],[(f+2.85,*inn),ext],o([(2.1,5.5,.02,2.6)]),floor=f); thick(G(w,7.4),G(0,7.4),b,f+3.6,.55,[ext],[(f+2.85,*inn),ext],o([(3.4,3.9,1.8,2.4)]),floor=f)
        if k==0: thick(G(0,7.4),G(0,0),b,f+3.6,.55,[ext],[(f+2.85,*inn),ext],floor=f)
        thick(G(w,0),G(w,7.4),b,f+3.6,.55,[ext] if k==3 else [(f+2.85,*inn),ext],[(f+2.85,*inn),ext],floor=f); quad(P3(G(5.5,.28),f+2.6),P3(G(2.1,.28),f+2.6),P3(G(2.1,-.28),f+2.6),P3(G(5.5,-.28),f+2.6),L_WOOD,T.wood,.7)
        slab(*plot(G,0,w,0,7.4),f+3.1,L_EARTH,vary(T.roof),.8,down=L_THATCH); beams(G,.2,w,.2,7.2,f+2.72,.75); flatF(G,.28,w-.28,.28,7.12,f+.01,PAVE,CUT*1.05)
        for y in(2.6,4.8):                                                       # the pools: a low kerb, plastered inside, water a little below its edge
            x0,x1,y0,y1=4.7,7.1,y,y+1.75; h=.62; U=.2; p=T.lime
            for a,b_,(ia,ib) in((G(x1,y0),G(x0,y0),0*np.zeros((2,2))),(G(x0,y0),G(x0,y1),np.zeros((2,2))),(G(x0,y1),G(x1,y1),np.zeros((2,2))),(G(x1,y1),G(x1,y0),np.zeros((2,2)))): face(a,b_,f,f+h,LIME,p)
            i0,i1,j0,j1=x0+U,x1-U,y0+U,y1-U
            for a,b_ in((G(i0,j0),G(i1,j0)),(G(i0,j1),G(i0,j0)),(G(i1,j1),G(i0,j1)),(G(i1,j0),G(i1,j1))): face(a,b_,f-.2,f+h,LIME,p)
            for a in((x0,x1,y0,j0),(x0,x1,j1,y1),(x0,i0,j0,j1),(i1,x1,j0,j1)): slab(*plot(G,*a),f+h,L_PLA,p,.7)
            slab(*plot(G,i0,i1,j0,j1),f-.18,L_PLA,p*.9,.7); water.append((*G((x0+x1)/2,(y0+y1)/2),f+.42,x1-x0-2*U,y1-y0-2*U,yaw(G))); box(G(x0,(y0+y1)/2),G(x1,(y0+y1)/2),y1-y0,0,f+h)
        put('amph',G(1.3,5.9),f,.1*k); put('basket',G(1.2,3.6),f,k); put('basket',G(1.5,3.1),f,k+1,.9); put('jar2',G(1.,1.4),f,k); put('bowl',G(1.4,1.9),f)
    for k in range(5): p=F(3+6.1*k,-1.75); put('fishstall',p,f,yaw(F),1,vary((1,1,1),.1)); box(F(3+6.1*k-1.3,-1.75),F(3+6.1*k+1.3,-1.75),.9,0,f+.8); put('basket',F(5.1+6.1*k,-1.6),f,k)
    # the yard behind, with its fence wall
    thick(F(4*w+.3,8),F(4*w+.3,25),f-.8,f+1.9,.5,[OUT],[OUT],floor=f); thick(F(4*w+.3,25),F(-.3,25),f-.8,f+1.9,.5,[OUT],[OUT],[(14,15.4,.82,2.6)],floor=f); thick(F(-.3,25),F(-.3,8),f-.8,f+1.9,.5,[OUT],[OUT],floor=f)
    for k in range(6): put(['amph','nets','rack','wood','amph','nets'][k],F(3+4.7*k,19 if k%2 else 13),f,k*.9)
    KIT['market']=(-49.,116.)
# ---------- four ritual baths of cut basalt, unplastered, because ground water rises in them ----------
def baths():
    f=-207.95; paint([(-45.5,58),(-13.6,58),(-13.6,94.6),(-45.5,94.6)],f,6); flat([-45.,74.6],[1,0],[0,1],31.,2.8,f+.012,PAVE,CUT)
    for k,(o,u) in enumerate((([-42.5,73.6],[1,0]),([-27.5,73.6],[1,0]),([-31.3,78.4],[-1,0]),([-16.3,78.4],[-1,0]))): bath(frame(o,u),f,(EXT,FINE,vary(CUT),0),pool=(ASH,CUT*1.05),name='bath' if k==0 else None)
    for a,b in(((-13.8,57.8),(-45.6,57.8)),((-45.6,94.8),(-13.8,94.8))): thick(a,b,f-.7,f+2.,.5,[OUT],[OUT],floor=f)
    for e,n in((-44,88),(-20,64),(-24,90),(-38,62)): plants.append((int(R.choice([2,4,7])),e,n,f,.7))
# ---------- the second synagogue, found in 2021: basalt and limestone, a hall and two side rooms ----------
def synagogue2():
    f=-206.6; F=frame([-121.9,2.7],[0,-1]); w,d=9.4,8.6; paint(plot(F,-5,w+5,-3.2,d+3),f,6); paint(plot(F,-4.6,w+4.6,-.4,d+.4),f,3); ext=(EXT,FINE,vary(CUT),0)
    shell(F,w,d,f,3.75,ext,(LIME,PL_:=c(226,218,202),1),front=[(3.8,5.6,.02,2.4),(1.4,1.9,2.4,3.),(7.5,8.,2.4,3.)],back=[(2.2,2.7,2.5,3.1),(6.7,7.2,2.5,3.1)],left=[(3.6,4.6,.02,2.1)],right=[(4.,5.,.02,2.1)],th=.7,base=f-1.2,roof=False)
    slab(*plot(F,0,w,0,d),f+3.98,L_EARTH,T.roof,.8,down=L_THATCH)
    for x in(2.75,6.65):
        for y in(2.6,6.): put('colwhite',F(x,y),f,yaw(F)); box(F(x-.23,y),F(x+.23,y),.46)
        colonnade_beam(F(x,.3),F(x,d-.3),f+3.7-.03,.0+.3,.36) if False else None
    beams(F,.4,w-.3,.35,d-.35,f+3.6,.7); flatF(F,.35,w-.35,.35,d-.35,f+.01,PAVE,LIMES*.92)
    for x0,x1,a,b,(p,q) in((.35,w-.35,d-.95,d-.35,((w-.35,d-.95),(.35,d-.95))),(.35,.95,.4,3.0,((.95,3.),(.95,.4))),(w-.95,w-.35,.4,3.,((w-.95,.4),(w-.95,3.)))): flatF(F,x0,x1,a,b,f+.45,ASH,LIMES); face(F(*p),F(*q),f,f+.45,ASH,LIMES); paint(plot(F,x0,x1,a,b),f+.45,3)
    panels(F(w-.35,d-.35),F(.35,d-.35),f+.45,high=1.3,cols=(WHI,YEL),dado=RED)
    for s,(x0,x1) in((0,(-4.4,0)),(1,(w,w+4.4))):
        inn=(MUD,T.mud,1); b=f-1.; X=[(EXT,RUB,vary(BASALT),0)]; I=[(f+2.65,*inn),*X]
        thick(F(x0-(.27 if not s else 0),1.),F(x1+(.27 if s else 0),1.),b,f+3.3,.55,X,I,[(1.6,2.6,1.02,3.0)] if False else [],floor=f); thick(F(x1+(.27 if s else 0),7.4),F(x0-(.27 if not s else 0),7.4),b,f+3.3,.55,X,I,floor=f)
        thick(*((F(x0,7.4),F(x0,1.)) if not s else (F(x1,1.),F(x1,7.4))),b,f+3.3,.55,X,I,[(2.8,3.3,2.7,3.2)],floor=f); slab(*plot(F,x0,x1,1.,7.4),f+2.9,L_EARTH,T.roof,.8,down=L_THATCH); beams(F,x0+.2,x1-.2,1.2,7.2,f+2.54); put('jar',F(x0+1 if not s else x1-1,6.6),f); put('basket',F(x0+1.4 if not s else x1-1.6,6.4),f)
    KIT['synagogue2']=F(4.7,-2.4)
# ---------- the harbour ----------
def fountain(p,f):                  # two steps round a square basin of cut stone, a low pillar in the middle
    F=frame(p,[1,0]); C2=LIMES*.95; Q=lambda r:[F(-r,-r),F(r,-r),F(r,r),F(-r,r)]
    for r,i,y in((2.4,2.,.2),(2.,1.6,.4),(1.6,1.3,.85)):
        for k in range(4): a,b=Q(r)[k],Q(r)[(k+1)%4]; face(a,b,f+y-.45,f+y,ASH,vary(C2,.04))
        for q in((-r,r,-r,-i),(-r,r,i,r),(-r,-i,-i,i),(i,r,-i,i)): flatF(F,*q,f+y,PAVE,vary(C2,.04)); paint(plot(F,*q),f+y,4)
    for k in range(4): a,b=Q(1.3)[k],Q(1.3)[(k+1)%4]; face(b,a,f+.1,f+.85,LIME,T.lime); a,b=Q(1.45)[k],Q(1.45)[(k+1)%4]; box(a,b,.3,0,f+.85); a,b=Q(.25)[k],Q(.25)[(k+1)%4]; face(a,b,f+.1,f+1.35,ASH,C2)
    flatF(F,-1.3,1.3,-1.3,1.3,f+.1,LIME,T.lime); flatF(F,-.25,.25,-.25,.25,f+1.35,ASH,C2); water.append((*p,f+.68,2.6,2.6,0.)); box(F(-.25,0),F(.25,0),.5,0,f+1.35)
# ---------- the bath house: undressing room, room with a stepped cold pool, hot room, furnace yard ----------
def bathhouse():
    f=SY((-47.7,-54.3))+.05; g=SY((-47.7,-35.3))+.05; F=frame([-44.8,-58.2],[0,1]); w,d=21.,9.; ext=(EXT,FINE,vary(CUT),0); inn=(LIME,WHI,1); i=.3; paint(plot(F,-.3,w+.3,-.3,d+.3),f,3); paint(plot(F,w+.3,w+4.3,-.3,d+.3),g,3)   # its floor is level with the street at its door, the yard with the street further down
    shell(F,w,d,f,3.6,ext,inn,front=[(3.2,4.5,.05,2.35),(1.2,2.1,1.9,2.8),(5.7,6.6,1.9,2.8),(9.2,10.1,1.9,2.8),(11.8,12.7,1.9,2.8),(17.2,18.1,1.9,2.8)],back=[(3.4,4.3,1.9,2.8),(8.9,9.8,1.9,2.8),(12.,12.9,1.9,2.8),(17.2,18.1,1.9,2.8)],base=-208.4)
    I=[(f+3.35,*inn)]
    for x in(7.6,14.2): thick(F(x,i),F(x,d-i),f-.1,f+3.4,.5,I,I,[(1.4,2.4,.1,2.15)],floor=f,cap=False)
    flatF(F,i,7.35,i,d-i,f+.01,LIME,c(222,214,196))                              # white mosaic with a dark band
    m=lambda x0,x1,a,b,t: quad(P3(F(x0,b),f+.022),P3(F(x1,b),f+.022),P3(F(x1,a),f+.022),P3(F(x0,a),f+.022),L_PAVE,t,.9)
    for r,t in((1.25,c(46,42,40)),(1.5,c(140,46,34))):
        for q in((r,7.65-r,r,r+.09),(r,7.65-r,d-r-.09,d-r),(r,r+.09,r,d-r),(7.56-r,7.65-r,r,d-r)): m(*q,t)
    for x0,x1,a,b,(p,q) in((i,7.35,d-.75,d-i,((7.35,d-.75),(i,d-.75))),(i,.75,.8,d-.75,((.75,d-.75),(.75,.8)))): flatF(F,x0,x1,a,b,f+.45,ASH,LIMES); face(F(*p),F(*q),f,f+.45,ASH,LIMES); paint(plot(F,x0,x1,a,b),f+.45,3)
    panels(F(7.35,d-i),F(i,d-i),f+.45,high=1.4); panels(F(i,d-i),F(i,i),f+.45,high=1.4)
    G=frame(F(13.95,3.9),F(0,1)-F(0,0)); W=6.1; Z=d-i-3.9; B=f-1.5             # the cold pool, five steps down from the room
    flatF(F,7.85,13.95,i,3.9,f+.01,PAVE,LIMES*.95)
    for k in range(5): x=.36*k; Y=f-.3*(k+1); flatF(G,x,x+.38,0,W,Y,LIME,T.lime); face(G(x,0),G(x,W),Y,Y+.3,LIME,T.lime); paint(plot(G,x,x+.36,0,W),Y,4)
    flatF(G,1.8,Z,0,W,B,LIME,T.lime); paint(plot(G,1.8,Z,0,W),B,3)
    for a,b in((G(0,.01),G(Z,.01)),(G(Z-.01,0),G(Z-.01,W)),(G(Z,W-.01),G(0,W-.01))): face(a,b,B-.05,f+.02,LIME,T.lime,inner=1)
    water.append((*G((.4+Z)/2,W/2),f-.42,Z-.4,W,yaw(G)))
    flatF(F,14.45,w-i,i,d-i,f+.01,PAVE,c(196,176,150)); panels(F(w-i,i),F(w-i,6.2),f,cols=(YEL,WHI),dado=RED)
    a=6.3; y=f+.75; flatF(F,14.45,w-i,a,a+.35,y,ASH,LIMES); face(F(w-i,a),F(14.45,a),f,y,LIME,T.lime,inner=1); face(F(14.45,a+.35),F(w-i,a+.35),f+.1,y,LIME,T.lime,inner=1); flatF(F,14.45,w-i,a+.35,d-i,f+.1,LIME,T.lime); water.append((*F((14.45+w-i)/2,(a+.35+d-i)/2),f+.55,w-i-14.45,d-i-a-.35,yaw(F))); box(F(14.45,a+.17),F(w-i,a+.17),.35,0,y)
    put('basin',F(15.4,1.3),f); put('lampstand',F(20.1,1.),f); put('lampstand',F(13.4,.9),f); put('jar',F(12.9,1.),f,1,1,vary(T.pot))
    X=[(EXT,RUB,vary(BASALT),0)]                                                 # the furnace yard, open to the sky
    thick(F(w+.3,0),F(w+4.3,0),g-1.,g+2.2,.5,X,X,[(1.4,2.6,1.02,3.2)],floor=g); thick(F(w+4.3,-.25),F(w+4.3,d+.25),g-1.,g+2.2,.5,X,X,floor=g); thick(F(w+4.3,d),F(w+.3,d),g-1.,g+2.2,.5,X,X,floor=g)
    face(F(w+.31,6.2),F(w+.31,7.4),g+.02,g+.9,RUB,c(40,34,30)); put('tabun',F(w+.9,6.8),g); box(F(w+.5,6.8),F(w+1.4,6.8),.9,0,g+.5)
    for x,y_,t in((2.9,7.9,.2),(3.3,6.6,1.4),(3.2,3.6,.1),(1.2,8.2,1.5)): put('wood',F(w+x,y_),g,t); box(F(w+x-.45,y_),F(w+x+.45,y_),.8,0,g+.7)
    KIT['bathhouse']=F(3.9,-1.2)
def harbour():
    f=QUAY; C2=CUT*1.08
    for n in np.arange(-112,66,6): L=min(6,66-n); face((14.35,n),(14.35,n+L),-211.4,f,ASH,vary(C2,.06)); 
    for n in np.arange(-112,66,6):
        for e in np.arange(-13,14.3,5.47): flat([e,n],[1,0],[0,1],5.47,min(6,66-n),f+.012,PAVE,vary(CUT*1.04,.06))
    face((-13,-112),(14.35,-112),-211.4,f,ASH,C2); face((14.35,66),(-13,66),-211.4,f,ASH,C2)
    for s in(-72,-8,48):                                                          # steps down to the water
        for k in range(7): y=f-.2*(k+1); n=s+.42*k; flat([14.35,n],[1,0],[0,1],1.2,.44,y,STEP,C2); face((14.35,n+.42),(15.55,n+.42),y-.2,y,STEP,C2) if False else face((15.55,n+.42),(14.35,n+.42),y-.2,y,STEP,C2); face((15.55,n),(15.55,n+.44),-211.4,y,ASH,C2); paint([(14.35,n),(15.6,n),(15.6,n+.43),(14.35,n+.43)],y,4)
        face((14.35,s),(15.55,s),-211.4,f-.2,ASH,C2)
    for n in(-94,-91.45,-87.6,-83.04): put('mooring',(14.35,n),-208.2,-np.pi/2+np.pi,1)   # 2.55 to 4.56 m apart, as found
    y=-208.1                                                                      # the pier, 34 by 1.6 m
    for k in range(9): a,b=14.35+3.8*k,14.35+3.8*(k+1); face((a,-60.8),(b,-60.8),-211.4,y,ASH,vary(C2)); face((b,-59.2),(a,-59.2),-211.4,y,ASH,vary(C2)); flat([a,-60.8],[1,0],[0,1],3.8,1.6,y,PAVE,vary(C2)); 
    face((48.55,-60.8),(48.55,-59.2),-211.4,y,ASH,C2); paint([(14.3,-61.),(48.8,-61.),(48.8,-59.),(14.3,-59.)],y,5); flat([14.0,-60.8],[1,0],[0,1],.5,1.6,f+.02,PAVE,C2)
    for k in range(110): t=k/109; a=-.2+t*2; n=64-44*t-8*np.sin(a*2); e=16+46*np.sin(min(1.57,t*2.1)); put('rock',(e+R.random()*1.8,n+R.random()),WATER-.2+.45*R.random(),R.random()*6,.75+.8*R.random(),vary(BASALT*1.05,.15))
    # the colonnaded court, 32 m square
    e0,n0,S,h=-45.2,-97.6,31.8,4.6; F=frame([e0+S,n0+S],[0,-1]); X=[ASHX()]; I=[(EXT,LIME,T.lime*.97,0)]; paint(plot(F,-.4,S+.4,-.5,S+.4),f,5); b=f-1.
    thick(F(-.4,0),F(S+.4,0),b,f+h,.8,X,I,[(13.7,18.9,1.02,1+3.6)],floor=f,ends=(1,1)); thick(F(S,0),F(S,S),b,f+h,.8,X,I,floor=f); thick(F(S+.4,S),F(-.4,S),b,f+h,.8,X,I,floor=f,ends=(1,1)); thick(F(0,S),F(0,0),b,f+h,.8,X,I,floor=f)
    for x in np.arange(.4,S-1,5.17):
        for z in np.arange(.4,S-1,5.17): flatF(F,x,min(x+5.17,S-.4),z,min(z+5.17,S-.4),f+.012,PAVE,vary(LIMES*.86,.05))
    c0,c1=5.2,S-5.2; k=np.linspace(c0,c1,9)
    for t in k:
        for p in({(c0,round(t,3)),(c1,round(t,3)),(round(t,3),c0),(round(t,3),c1)}): put('colcut',F(*p),f,0) if not any(abs(F(*p)[0]-q[1])<.01 and abs(-F(*p)[1]-q[3])<.01 and q[0]=='colcut' for q in inst) else None; box(F(p[0]-.28,p[1]),F(p[0]+.28,p[1]),.56)
    for a,b_ in((F(c0,c0),F(c1,c0)),(F(c1,c0),F(c1,c1)),(F(c1,c1),F(c0,c1)),(F(c0,c1),F(c0,c0))): colonnade_beam(a,b_,f+4.1,.4,.5,CUT*1.15)
    y0,y1=f+4.45,f+5.55; TI=c(178,96,66); O=[F(-.4,-.4),F(S+.4,-.4),F(S+.4,S+.4),F(-.4,S+.4)]; J=[F(c0+.45,c0+.45),F(c1-.45,c0+.45),F(c1-.45,c1-.45),F(c0+.45,c1-.45)]
    for i in range(4):
        a,b_,q,p=O[i],O[(i+1)%4],J[(i+1)%4],J[i]; Q=[P3(a,y1),P3(b_,y1),P3(q,y0),P3(p,y0)]; Q=Q if np.cross(Q[1]-Q[0],Q[3]-Q[0])[1]>0 else [Q[1],Q[0],Q[3],Q[2]]; quad(*Q,L_CLAY,vary(TI,.05),.8); quad(*[v-[0,.12,0] for v in Q[::-1]],L_WOOD,T.wood,1.); d=(b_-a)/np.hypot(*(b_-a)); face(b_,a,f+h-.05,y1,ASH,CUT)
        l=np.hypot(*(b_-a)); nn=np.array([d[1],-d[0]])
        for z in np.arange(.2,l,.42):                                            # rows of cover tiles
            u=a+d*z; s=min(1.,z/6.05,(l-z)/6.05); v=u+(nn if np.dot(nn,(J[0]+J[2])/2-a)>0 else -nn)*6.05*s; put('tilerow',(u+v)/2,(y1+(y0-y1)*s/2)+.02,float(np.arctan2(*(v-u)[::-1])),max(.05,s)) if s>.12 else None
    fountain(F(S/2,S/2),f); KIT['court2']=F(S/2,8.6)
    # the old Hasmonean tower, 26 by 17 m, north of the court
    F=frame([-13.5,-38.2],[0,-1]); L,D,hh=25.4,16.6,8.5; paint(plot(F,-.6,L+.6,-.4,D+.6),f,3); X=[ASHX()]; I=[(f+3.9,LIME,T.lime*.95,1),ASHX()]; b=f-1.2; w=[(3+6.7*k,3.35+6.7*k,1.2+5.6,1.2+6.7) for k in range(4)]
    D-=1; thick(F(-.7,.7),F(L+.7,.7),b,f+hh+1.,1.4,X,I,[(12.4,14.4,1.22,4.2),*w],floor=f,ends=(1,1)); thick(F(L,.7),F(L,D),b,f+hh+1.,1.4,X,I,w[:2],floor=f); thick(F(L+.7,D),F(-.7,D),b,f+hh+1.,1.4,X,I,w,floor=f,ends=(1,1)); thick(F(0,D),F(0,.7),b,f+hh+1.,1.4,X,I,w[:2],floor=f)
    for x in(8.6,17.4): thick(F(x,1.4),F(x,D-.7),f-.2,f+4.1,.9,[(EXT,LIME,T.lime*.95,1)],[(EXT,LIME,T.lime*.95,1)],[(5.,6.4,.22,2.6)],floor=f,cap=False)
    slab(*plot(F,.6,L-.6,1.3,D-.6),f+4.1,L_EARTH,T.roof,1.2,down=L_THATCH,inner=1); slab(*plot(F,.6,L-.6,1.3,D-.6),f+hh,L_EARTH,T.roof,.9)
    for x0,x1 in((.7,8.1),(9.1,16.9),(17.9,L-.7)):
        for yy in np.arange(1.9,D-1,.9): put('beam',F((x0+x1)/2,yy),f+3.75,yaw(F),(x1-x0)/4)
        flatF(F,x0,x1,1.4,D-.7,f+.01,PAVE,CUT)
        for _ in range(9): put(R.choice(['amph','wood','basket','jar','nets']),F(R.uniform(x0+1,x1-1),R.uniform(8.6,D-1.6)),f,R.random()*6)
    put('door',F(11.9,.4),f,yaw(F),1.6)
    # on the quay: racks of drying fish, jars, nets, boats on the water and on the beach
    for k in range(6): put('rack',(-5.5,14+7*k),f,np.pi/2); box((-5.5,11.6+7*k),(-5.5,16.4+7*k),1.,0,f+2)
    for e,n in((-9,-14),(-7.3,-13.6),(-8.6,-12.3),(9,24),(8.4,-88)): put('amph',(e,n),f,n); box((e-.75,n),(e+.75,n),1.5,0,f+.8)
    for k in range(13): put('nets',(4+4*R.random(),-104+12.6*k),f,k,.9+.5*R.random())
    for k in range(10): put(R.choice(['basket','basket','wood','jar']),(8+4*R.random(),-100+16*k+4*R.random()),f,k)
    KIT['boats']=[]
    for n,e,r,s in((-86,16.8,.03,0),(-20,16.9,-.05,0),(-46,16.9,.02,0),(-57.6,26,1.57,0),(-62.6,34,1.6,0),(2,17,3.1,0),(18,17.1,3.2,1),(36,17,.05,0),(8,38,.7,0),(-30,44,2.2,1),(-101,17,.1,0),(-10,60,1.9,1)): put('sailboat' if s else 'boat',(e,n),WATER+.06,np.pi/2+r); KIT['boats'].append((e,n,r))
    for n,e,r in((100,7,1.2),(112,4,.9),(-128,5,1.5)): y=max(Gat((e,n)),WATER); put('boat',(e,n),y+.32,r); box(np.array([e,n])-3.6*np.array([np.cos(r),np.sin(r)]),np.array([e,n])+3.6*np.array([np.cos(r),np.sin(r)]),2.,0,y+1.3)
    KIT.update(quay=(8,-28),steps=(10,-7),pier=(45,-60))
synagogue(); market(); baths(); synagogue2(); harbour(); bathhouse()
for e,n,m in((-24,-31,'rack'),(-30,-27,'nets'),(-36,-27,'nets'),(-20,-25,'wood'),(-34,-24,'rack')): put(m,(e,n),Gat((e,n)),n*.7); box((e-1.2,n),(e+1.2,n),1.2,0,QUAY+1.5)
for e,n in((-41,-24),(-38,-22),(-17,-32)): plants.append((2,e,n,None,.9))
R.bit_generator.state=json.load(open('magdala-houses.json'))                      # the houses below stay as they were laid before the harbour was changed
# ---------- houses: two rows back to back in every block ----------
cols=[(-45,-17),(-78,-50.5),(-109,-82),(-140,-113),(-171,-144),(-202,-175)]; far=lambda e,n:np.hypot((n-20)/215,(e+60)/170); cnt=0; FIXED=len(rects)
kinds=lambda D,up: R.choice(['B','C','F','E','A'],p=[.24,.46,.26,.02,.02]) if D>10.6 else R.choice(['A','B','C','E'],p=[.3,.2,.4,.1])
for w,e in cols:
    for k in range(10):
        n0=-176+39*k
        if far((w+e)/2,n0+18)>1.02 or min(abs(s[1]-(n0-1.5))+abs(s[3]-(n0-1.5)) for s in P['streets'] if s[0]==9)>.1: continue
        h=[smooth((a,b)) for a in(w,(w+e)/2,e) for b in(n0,n0+18,n0+36)]
        if max(h)-min(h)>7.5: continue
        for C in(np.array([(w,n0+t) for t in np.arange(0,36.6,1.)]),np.array([(e,n0+36-t) for t in np.arange(0,36.6,1.)])):
            cnt+=row(C,lambda i:(e-w)/2-.15,lambda i,C=C:max(smooth(C[i])-.02,QUAY),lambda p:max(smooth(p),QUAY),lambda i:R.uniform(10.4,13.),kinds,skip=.08+.3*max(0,far((w+e)/2,n0+18)-.55),fine=R.random()<.12,setback=.05,start=0)
print('houses',cnt)
# ---------- the channel that brought water from Wadi Arbel along the north ----------
n=216.; Y=[]
for j in range(31):
    e=-222+7.4*j; g=min(smooth((e,n)),smooth((e+7.4,n)),*(Y[-1:] or [9e9]))-.1; g=max(g,WATER+.25); Y.append(g); paint([(e,n-1.9),(e+7.4,n-1.9),(e+7.4,n+1.9),(e,n+1.9)],g-.7,3); br=j%9==5
    for s in(-1,1): a,b=((e,n+s*1.95),(e+7.4,n+s*1.95)); lo=min(Gat((e+3,n+s*3)),g)-.8; thick(a,b,min(lo,g-1),g+.38,.55,[OUT],[OUT],solid=not br,q=0,floor=g-3)
    water.append((e+3.7,n,g,7.4,3.35,0.)); not br and box((e,n),(e+7.4,n),3.2,0,g+.4)
    if br: flat([e+2,n-2.3],[1,0],[0,1],2.6,4.6,g+.46,PAVE,CUT); face((e+2,n-2.3),(e+4.6,n-2.3),g-.5,g+.46,ASH,CUT); face((e+4.6,n+2.3),(e+2,n+2.3),g-.5,g+.46,ASH,CUT); face((e+4.6,n-2.3),(e+4.6,n+2.3),g+.2,g+.46,ASH,CUT); face((e+2,n+2.3),(e+2,n-2.3),g+.2,g+.46,ASH,CUT); paint([(e+1.9,n-2.4),(e+4.7,n-2.4),(e+4.7,n+2.4),(e+1.9,n+2.4)],g+.46,5); box((e,n),(e+1.9,n),3.8,0,g+.5); box((e+4.7,n),(e+7.4,n),3.8,0,g+.5)
# ---------- the wall that Josephus says he threw round the town, open to the lake: only in the war ----------
L=[(-190,8),(-190,-110),(-150,-150),(-60,-212),(70,-212),(170,-150),(212,-80),(212,6)]
for i in range(len(L)-1):
    a,b=np.array(L[i][::-1],float),np.array(L[i+1][::-1],float); l=np.hypot(*(b-a)); m=int(l/2.3)
    for j in range(m):
        if abs(j-m/2)<1.3 and i!=2: continue
        p,q=a+(b-a)*j/m,a+(b-a)*(j+1)/m; g=[float(Hh(np.array([z[0]]),np.array([z[1]]))[0]) for z in(p,q)]; y=np.mean(g)+2.5+.5*R.random(); t=(EXT,CITY if j%7 else RUIN,vary(BASALT if (j//5)%3 else c(150,132,104),.08),0); thick(p,q,min(g)-1,y,1.8,[t],[t],(),W2,ends=(1,1),q=0)
        if R.random()<.3: put('stone',p+(R.random(2)-.5)*5,g[0]+.05,R.random()*6,.8+R.random(),vary(BASALT,.12),W2)
streets()
for k in range(80): n,e=-230+470*R.random(),-225-60*R.random(); plants.append((0 if k%5 else 2,e,n,None,.7+.4*R.random()))
for k in range(9): plants.append((2,-4-8*R.random(),126+9*k,None,.8+.3*R.random()))
for k in range(30): e,n=-228+200*R.random(),-205+430*R.random(); Kat((e,n))==0 and plants.append((int(R.choice([0,1,3,5])),e,n,None,.6+.4*R.random()))
KIT.update(mid=(-47.7,30),court=(-47.7,40),north=(5,-6),west=(-190,17.5),beach=(-8,100))
SHOP=[KIT['market'],KIT['mid'],KIT['court'],(-10,-28),KIT['court2']]; OUTP=[(-150-78*t,17.5) for t in np.linspace(0,1,40)]
exec(open('life.py').read())
save('magdala',LA,LO,None,dict(PEOPLE=PEOPLE,OUT=OUT)); picture('magdala')

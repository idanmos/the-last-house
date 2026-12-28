# Masada as it stood in the summer of 66:  python3 gen.py -> mesh.npz, site.json, extra.json
import json,sys
from shapely.geometry import LineString, MultiPoint
from shapely.ops import unary_union
from mount import *
import plan as pl
from plan import P,pts,segs
RECT=json.load(open('rect.json')); M=Site(); K0=np.load('top.npy'); EX={'water':[],'spots':{}}
BASE=lambda x,z:np.stack([(x/300)**i*(z/300)**j for i in range(4) for j in range(4-i)],-1)@K0+(fbm(x,z,0,.05,3,60)-.5)*.7
at=lambda x,z:float(BASE(np.array([x]),np.array([z]))[0])
def rect(p,q,l):  # corner p, corner q, width to the left -> four corners
    d=(q-p)/np.hypot(*(q-p)); n=np.array([-d[1],d[0]]); return np.array([p,q,q+n*l,p+n*l])
# ---------------------------------------------------------------- levels of the ground
LEV=dict(stores_a=51.4,stores_b=51.6,stores_c=50.6,b7=52,b7s=51.7,b8=50.4,b8r=49.4,tower31=49.6,bath=53.6,watergate=54,north=60)
PADS=[]
def pad(poly,y,blend=4.,grow=1.6): PADS.append((poly.buffer(grow,join_style=2),y,blend))
ST=[]
for q in pl.CASE.split(';'): a,b,k=q.split(); ST.append((P(*map(float,a.split(','))),P(*map(float,b.split(','))),k))
BAYS=[]; DOVE=[i for i,q in enumerate(pl.CASE.split(';')) if q.split()[0] in('551,741','621,785')]
for i,(o0,i0,k) in enumerate(ST):
    if i+1<len(ST) and k not in'JEF':
        o1,i1=ST[i+1][0],ST[i+1][1]; Q=np.array([o0,o1,i1,i0]); y=np.mean([at(*(q*.35+w*.65)) for q,w in((o0,i0),(o1,i1))])+.35; BAYS.append([i,k,Q,y])
for r in range(3): # neighbours differ less, so the wall climbs in low steps
    for a,b in zip(BAYS[:-1],BAYS[1:]):
        if b[0]==a[0]+1: d=b[3]-a[3]; e=np.sign(d)*max(0,abs(d)-.7)/2; a[3]+=e; b[3]-=e
for n,b in pl.B.items():
    pg=MultiPoint(np.concatenate([np.array(q[:2]) for q in segs(b['w'])])).convex_hull if n not in('ring',) else None
    if n=='wp19b': pg=unary_union([Polygon(pts(r)) for r in b['roof']]+[Polygon(pts('829,741 873,738 868,778 824,786'))]).convex_hull
    if n not in LEV and n!='ring': c0=np.array(pg.centroid.coords[0]); LEV[n]=45.1 if n[:2]=='wp' else round(at(*c0)+.2,2)
    b['pg']=pg
    if pg is not None: pad(pg,LEV[n])
LEV['ring']=52.6
pad(Polygon(pts('328,403 353,410 346,461 307,454 312,426')),53.6); pad(Point(pl.UPC).buffer(13.),60.,2.); pad(Polygon(pts('207,440 262,452 285,380 236,360')),60.,5.)
pad(Polygon(pts(pl.FORT)),at(*pts(pl.FORT).mean(0))+.4); LEV['fort']=PADS[-1][1]; pad(Polygon(pts(pl.SYN)),at(*pts(pl.SYN).mean(0))+.4); LEV['syn']=PADS[-1][1]; pad(Point(pl.COLUMB[0]).buffer(5),at(*pl.COLUMB[0])+.1); LEV['columb']=PADS[-1][1]
PL=pts(pl.POOL); PC=PL.mean(0); LEV['pool']=at(*PC)+.2; pad(Polygon(PL).buffer(3),LEV['pool'],5.)
MK=pts('1060,672 1094,676 1096,646 1071,644 1070,650 1061,649'); LEV['mik']=at(*MK.mean(0))+.1; pad(Polygon(MK),LEV['mik'])
CE=pts(pl.CIST_E); LEV['ce']=at(*CE.mean(0)); pad(Polygon(CE),LEV['ce'])
for b in BAYS: pad(Polygon(b[2]).buffer(0),b[3],3.5,1.)
def ground(x,z):
    x,z=np.asarray(x,float),np.asarray(z,float); sh=x.shape; x,z=x.ravel(),z.ravel(); h=BASE(x,z); p=points(x,z)
    for g,y,bl in PADS:
        a,b,c_,d=g.bounds; m=20 if bl==4. else bl; k=np.where((x>a-m)&(x<c_+m)&(z>b-m)&(z<d+m))[0]
        if len(k):
            if bl==4.: dy=np.abs(y-h[k]); r=bl+2.6*np.minimum(dy,np.maximum(0,11-dy)) # a gentle slope up to a house that stands higher, not a bank
            else: r=bl
            w=1-np.clip(distance(g,p[k])/r,0,1); w=w*w*(3-2*w); h[k]=h[k]*(1-w)+(y-.1)*w
    for g,y,bl in PADS: # the slope of one house never climbs into another
        k=np.where((x>g.bounds[0]-1)&(x<g.bounds[2]+1)&(z>g.bounds[1]-1)&(z<g.bounds[3]+1))[0]
        if len(k): w=1-np.clip(distance(g,p[k]),0,1); h[k]=h[k]*(1-w)+(y-.1)*w
    return h.reshape(sh)
G1=lambda q:float(ground(np.array([q[0]]),np.array([q[1]]))[0])
# ---------------------------------------------------------------- the mountain
def mountain():
    out=[P(*map(float,q.split(','))) for q in pl.SINGLE.split()][::-1]; w=[s[0] for s in ST]
    core=Polygon(np.array(w+[P(*map(float,q.split(','))) for q in pl.SINGLE.split()]+[P(384,320),P(281,331),P(267,379),P(253,446),P(275,478),P(285,467),P(328,503)])).buffer(0)
    up=Point(pl.UPC).buffer(12.6).union(Polygon(pts('218,441 253,449 271,378 231,368'))); rim=unary_union([core.buffer(3.6),up.buffer(1.2)]).buffer(5).buffer(-5)
    rim=max(rim.geoms,key=lambda g:g.area) if hasattr(rim,'geoms') else rim; rim=Polygon(rim.exterior)
    m=Mountain(rim.simplify(.5).exterior.coords[:-1],ground,lambda x,z:np.clip(np.hypot(x-pl.UPC[0]-1,z-pl.UPC[1])/14-1.1,.25,1),lambda x,z:sum(k*np.clip(1.6-np.hypot(x-q[0],z-q[1])/r,0,1) for q,r,k in((P(700,240),42,1.),(P(812,806),30,.8),(P(318,540),30,.8)))); m.cliffs(M)
    blds=unary_union([b['pg'].buffer(2.5) for b in pl.B.values() if b['pg'] is not None]+[Polygon(b[2]).buffer(2) for b in BAYS])
    def paint(x,z):
        q=fbm(x,z,0,.08,4,71); r=fbm(x,z,0,.5,3,72); d=distance(blds,points(x,z)); near=np.clip(1-d/9,0,1); t=c(196,168,124)*(.74+.42*q+.14*r)[:,None]*(1-near*.06)[:,None]
        soil=np.clip((noise(x,z,0,.022,77)-.52)*7,0,1)*(d>9)*(z>-190); t=t*(1-soil[:,None])+c(150,116,80)*(.8+.4*r)[:,None]*soil[:,None]; return t,np.full(len(t),GRAVEL)
    H=[Polygon(PL).buffer(-.2),Polygon(CE).buffer(-.1),Polygon(pts('1064,653 1089,652 1088,671 1064,669')),Polygon(pts('1641,693 1688,688 1688,698 1641,700'))]
    m.plateau(M,H,1.4,paint); return m
# ---------------------------------------------------------------- walls of one building
def trim(W,t,i):      # where walls meet: a wall that ends on another stops at its face; at a corner the first one goes on to the outside
    a,b,_=W[i]; L=np.hypot(*(b-a)); d=(b-a)/L; r=[0.,0.]
    for e,(p,sg) in enumerate(((a,-1),(b,1))):
        for j,(u,v,_) in enumerate(W):
            if j==i: continue
            l=np.hypot(*(v-u)); f=(v-u)/l; s=(p-u)@f; off=abs((p-u)[0]*f[1]-(p-u)[1]*f[0]); cr=abs(d[0]*f[1]-d[1]*f[0])
            if off<t*.75+.15 and -t*.75-.15<s<l+t*.75+.15 and cr>.35:
                if .9<s<l-.9: r[e]=min(r[e],-(t/2-.03)); break
                r[e]=t/2-.02 if i<j else -(t/2-.03)
    return a-d*r[0],b+d*r[1],r[0]
DOOR=1.0
def outside(a,b,t,st,roofs,ext):      # the side of a wall that is not under a roof shows its stone or its stucco blocks
    if ext is None: return st
    d=norm(b-a); n=np.array([d[1],-d[0]]); r=[]
    for sg,q in((1,st[0]),(-1,st[1])): r.append(q if np.mean([any(R.contains(Point(a+(b-a)*k+n*sg*(t/2+.7))) for R in roofs) for k in(.12,.31,.5,.69,.88)])>.5 else ext)
    return tuple(r)
def put(W,y,h,t,st,peel=.2,dh=2.1,dw=DOOR,cap=True,lowest=True,ext=None,roofs=()):
    for i,(a,b,ds) in enumerate(W):
        L=np.hypot(*(b-a)); a2,b2,r0=trim(W,t,i); L2=np.hypot(*(b2-a2)); ops=[]
        for f in ds: w=min(dw,L2-.5); q=np.clip(f*L+r0,w/2+.25,L2-w/2-.25); ops.append((q-w/2,q+w/2,0,dh))
        ops.sort(); k=np.linspace(0,1,6)[:,None]; g=ground(*(a2+(b2-a2)*k).T).min(); M.wall(a2,b2,y,h+(i%7)*.012,t,ops,outside(a2,b2,t,st,roofs,ext),peel,cap,foot=max(.5,y-g+.5) if lowest else .5)
def quadroof(Q,y,par=0.,style='mud',over=.35,ceil=None,beams=True):     # flat roof over four or more corners
    y=y-.08      # the ceiling lies a little below the top of the walls, so no light creeps in between
    pg=Polygon(Q).buffer(0).buffer(over,join_style=2); q=np.array(pg.exterior.coords[:-1]); th=.32; mr=np.array(pg.minimum_rotated_rectangle.exterior.coords[:-1]); e0,e1=mr[1]-mr[0],mr[2]-mr[1]; A,Bv=(e0,e1) if np.hypot(*e0)>=np.hypot(*e1) else (-e1,e0) ; o=mr[0] if np.hypot(*e0)>=np.hypot(*e1) else mr[2]-0*e0; o=mr[0] if np.hypot(*e0)>=np.hypot(*e1) else mr[2]
    U=A/np.hypot(*A); V=np.array([-U[1],U[0]]); X=(np.array(q)-mr.mean(0)); lu,lv=(X@U).max()-(X@U).min(),(X@V).max()-(X@V).min(); c0=mr.mean(0)+U*((X@U).max()+(X@U).min())/2+V*((X@V).max()+(X@V).min())/2
    gx,gz=np.meshgrid(np.arange(-lu/2+.6,lu/2,1.2),np.arange(-lv/2+.6,lv/2,1.2)); I=c0+gx.ravel()[:,None]*U+gz.ravel()[:,None]*V; I=I[contains_xy(pg.buffer(-.45),*I.T)]; ed,_=resample(q,1.2); C=np.concatenate([q,ed,I]) ; C=np.unique(np.round(C,3),axis=0); F=Delaunay(C).simplices; m=C[F].mean(1); F=F[contains_xy(pg.buffer(.01),*m.T)]; u_,v_=C[F[:,1]]-C[F[:,0]],C[F[:,2]]-C[F[:,0]]; ar=u_[:,0]*v_[:,1]-u_[:,1]*v_[:,0]; F=F[np.abs(ar)>1e-7]; ar=ar[np.abs(ar)>1e-7]; F[ar>0]=F[ar>0][:,::-1]
    lay,col=STY[style]; k=fbm(C[:,0],C[:,1],0,.35,3,9); M.add(np.stack([C[:,0],y+th+(noise(C[:,0],C[:,1],0,.5)-.5)*.06,C[:,1]],1),np.repeat([[0,1.,0]],len(C),0),C/SC[lay],lay,col*(.84+.3*k[:,None]),F)
    cl=PLASTER if ceil is not None else THATCH; M.add(np.stack([C[:,0],0*C[:,0]+y,C[:,1]],1),np.repeat([[0,-1.,0]],len(C),0),C/SC[cl],cl,ceil if ceil is not None else c(150,124,86),F[:,::-1])
    ccw=pg.exterior.is_ccw
    for a,b in zip(q,np.roll(q,-1,0)):
        L=np.hypot(*(b-a))
        if L<.05: continue
        d=(b-a)/L; n=np.array([d[1],-d[0]])*(1 if ccw else -1); M.face(a,d,L,y,y+th+par,n,(),style,1.6,0,.95)
        if par: s_=a-n*.3; M.face(s_,d,L,y+th-.1,y+th+par,-n,(),style,1.6,0,.95); M.quad([a[0],y+th+par,a[1]],[d[0]*L,0,d[1]*L],[-n[0]*.3,0,-n[1]*.3],lay,col*.9,max(1,int(L/2)),1,flip=np.cross([d[0],0,d[1]],[-n[0],0,-n[1]])[1]<0)
    if beams and ceil is None:
        for x in np.arange(-lu/2+.4,lu/2,.72):
            cut=pg.buffer(-.1).intersection(LineString([c0+U*x-V*lv,c0+U*x+V*lv]))
            for g in getattr(cut,'geoms',[cut]):
                if g.length>1: p,r=[np.array(w) for w in(g.coords[0],g.coords[-1])]; M.beam([p[0],y-.1,p[1]],[r[0],y-.1,r[1]],.08+RR.random()*.025,WOOD,WOODC*(.8+RR.random()*.35),5,1,0)
FINE={'north','wp18','wp19','wp19e','wp21','wp19b','b9'}      # the palaces were stuccoed to look like dressed blocks (Netzer); the rest shows its dolomite
def building(n):
    b=pl.B[n]; W=segs(b['w']); y=LEV[n]; put(W,y,b['h'],b['t'],b['st'],.35 if b['st'][0]=='mud' else .16,ext='stuc' if n in FINE else 'field',roofs=[Polygon(pts(r)).buffer(.3) for r in b.get('roof',[])])
    for r in b.get('roof',[]): quadroof(pts(r),y+b['h'],b.get('par',0),'mud',.42)
    if b['pg'] is not None: flat(b['pg'],y+.0,EARTH if b['st'][0]=='mud' else PLASTER,EARTHC if b['st'][0]=='mud' else c(200,184,154))
def flat(pg,y,lay,tint,step=1.5):       # floor of any outline
    q=np.array(pg.exterior.coords[:-1]); ed,_=resample(q,step); x0,z0,x1,z1=pg.bounds; X,Z=np.meshgrid(np.arange(x0,x1,step),np.arange(z0,z1,step)); I=np.stack([X.ravel(),Z.ravel()],1); I=I[contains_xy(pg.buffer(-step*.4),*I.T)]; C=np.concatenate([ed,I]); F=Delaunay(C).simplices; F=F[contains_xy(pg,*C[F].mean(1).T)]; u_,v_=C[F[:,1]]-C[F[:,0]],C[F[:,2]]-C[F[:,0]]; ar=u_[:,0]*v_[:,1]-u_[:,1]*v_[:,0]; k=np.abs(ar)>1e-4; F,ar=F[k],ar[k]; F[ar>0]=F[ar>0][:,::-1]
    M.add(np.stack([C[:,0],0*C[:,0]+y,C[:,1]],1),np.repeat([[0,1.,0]],len(C),0),C/SC[lay],lay,tint*(.84+.3*fbm(C[:,0],C[:,1],0,.6,3,2)[:,None]),F)
def panel(a,b,y0,h,r,wide=None,ops=(),off=.0,flip=False,far=1): # painting on a wall face from a to b, the face is on the right hand of a->b (flip = left); repeated every `wide` metres
    a,b=np.asarray(a,float),np.asarray(b,float); L=np.hypot(*(b-a)); d=(b-a)/L; n=np.array([d[1],-d[0]])*(-1 if flip else 1); u0,v0,u1,v1=RECT[r] if isinstance(r,str) else r; wide=wide or L; cuts=sorted({0,L,*[min(max(q,0),L) for o in ops for q in o[:2]],*np.arange(0,L,wide)}); o=a+n*(off+.012)
    for p,q in zip(cuts[:-1],cuts[1:]):
        if q-p<.02: continue
        m=(p+q)/2; iv=[(0,h)]
        for e in ops:
            if e[0]<m<e[1]: iv=[(max(e[3],0),h)] if e[3]<h else []
        t0=np.floor(m/wide)*wide; f0,f1=(p-t0)/wide,(q-t0)/wide
        for g0,g1 in iv: s=o+d*p; fl=np.cross([d[0],0,d[1]],[0,1,0])@np.array([n[0],0,n[1]])<0; M.art([s[0],y0+g0,s[1]],[d[0]*(q-p),0,d[1]*(q-p)],[0,g1-g0,0],(u0+(u1-u0)*f0,v1-(v1-v0)*g1/h,u0+(u1-u0)*f1,v1-(v1-v0)*g0/h),nu=max(1,int((q-p)/.8)),nv=max(1,int((g1-g0)/.8)),flip=fl,far=far)
def tiles(Q,y,r,size):   # floor of a room (four corners) in a repeated picture
    Q=np.asarray(Q,float); u,v=Q[1]-Q[0],Q[3]-Q[0]; lu,lv=np.hypot(*u),np.hypot(*v); nu,nv=max(1,round(lu/size)),max(1,round(lv/size)); fl=u[1]*v[0]-u[0]*v[1]<0
    for i in range(nu):
        for j in range(nv): o=Q[0]+u*i/nu+v*j/nv; M.art([o[0],y,o[1]],[u[0]/nu,0,u[1]/nu],[v[0]/nv,0,v[1]/nv],RECT[r],nu=2,nv=2,flip=fl)
# ---------------------------------------------------------------- the casemate wall
def casemates():
    for i,k,Q,y in BAYS:
        o0,o1,i1,i0=Q; L=np.hypot(*(i1-i0)); tower=k=='T'; h=7.6 if tower else 4.1; kn=ST[i+1][2]; kp=ST[i-1][2] if i else 'C'; gate=k=='G'; ho=h+.35+(1.3 if tower else 1.15)
        ctr=Q.mean(0)
        def ln(a,b,t,hh,ops,st,pe,e=(.35,.35),lv=y):
            a,b=np.array(a),np.array(b); l=np.hypot(*(b-a)); 
            if l<.6: return
            d=(b-a)/l; a2,b2=a-d*t*e[0],b+d*t*e[1]; n=np.array([d[1],-d[0]]); out=(ctr-(a+b)/2)@n<0; L2=np.hypot(*(b2-a2)); g=ground(*(a2+(b2-a2)*np.linspace(0,1,6)[:,None]).T).min(); o2=[(q*l+t*e[0]-w/2,q*l+t*e[0]+w/2,0,hd) for q,w,hd in ops if w+.5<L2]
            M.wall(a2,b2,lv,hh+RR.random()*.05,t,o2,st if out else st[::-1],pe,foot=max(.6,lv-g+.9))
        if k!='S':
            ln(o0,o1,1.4,ho,[(.5,2.,2.7)] if gate else [],('field','lime'),.3)
            nd=max(1,int(round(L/14))) if not tower else 1; ds=[((j+.5)/nd,2. if gate else 1.05,2.7 if gate else 2.05) for j in range(nd)]
            ln(i0,i1,1. if not tower else 1.2,(h+.36) if not tower else ho,ds,('field','lime'),.3)
        else: ln(o0,o1,1.4,ho,[],('field','field'),.3)
        if k!='c' or 1: 
            if ST[i][2]!='c' and (kp!='S'): ln(o0,i0,1.2 if tower or kp=='T' else .9,h+.33 if not (tower or kp=='T') else 7.6+1.65,[],('lime','lime'),.2,(.0,.0),max(y,BAYS[[b[0] for b in BAYS].index(i-1)][3]) if kp not in'JEF' and i else y)
            if i+1<len(ST) and kn in'JEF-S': ln(o1,i1,1.2 if tower else .9,h+.33 if not tower else ho,[],('lime','lime'),.2,(0,0))
        if k!='S':
            quadroof(Q,y+h,0,'mud',.1)
            if gate:      # paved, benches along the sides, walls plastered to look like dressed blocks
                u=(i1-i0)/L; m0=(o0+i0)/2; 
                for a,b in((o0,i0),(o1,i1)):
                    d=norm(b-a); a2,b2=a+d*.9,b-d*.8; n=norm(ctr-(a+b)/2); w=np.hypot(*(b2-a2))
                    if w<1: continue
                    s=a2+n*.62; fl=(np.array([d[1],-d[0]])@n)<0; panel(s,b2+n*.62,y+.45,2.6,'stucco',2.6,flip=fl); q=s if np.array([-d[1],d[0]])@n>0 else s+n*.42; M.ob(q,d,w,.42,y-.1,y+.46,PLASTER,LIME)
                for a in np.arange(-3,3,.8):
                    for b_ in np.arange(-3,3,.8):
                        p=ctr+np.array([a+RR.random()*.1,b_]); 
                        if Polygon(Q).buffer(-.7).contains(Point(p)): M.stone([p[0]-.39,y-.03,p[1]+.39],[1,0,0],[0,0,-1],[0,1,0],.77,.77,RR.random()*.015,PAVE,c(196,182,156)*(.85+RR.random()*.2),.02,.04,(2,2),.008)
                # the door leaves, standing open
                d=norm(o1-o0); n=norm((i0+i1)/2-(o0+o1)/2); m=(o0+o1)/2
                for sg in(1,-1): p=m+d*sg*1.02+n*.75; q=n*1.0; M.box([p[0],y+.03,p[1]],[q[0],0,q[1]],[0,2.6,0],np.cross([q[0],0,q[1]],[0,2.6,0])/np.linalg.norm(q)/2.6*.08,WOOD,WOODC*.95,.01)
            else: 
                pg=Polygon(Q).buffer(0); pg.area>4 and flat(pg,y,EARTH,EARTHC)
def single(t0,pts_,h,t=1.5):
    p=pts(pts_); W=[(a,b,[]) for a,b in zip(p[:-1],p[1:])]
    for i,(a,b,_) in enumerate(W): L=np.hypot(*(b-a)); d=(b-a)/L; a,b=a-d*t*.4,b+d*t*.4; g=ground(*(a+(b-a)*np.linspace(0,1,9)[:,None]).T); y=np.percentile(g,40); M.wall(a,b,y,h+i%5*.02,t,(),('field','field'),.35,foot=y-g.min()+1.)
def fort():
    q=pts(pl.FORT); y=LEV['fort']; u=q[3]-q[0]; v=q[1]-q[0]; f=lambda a,b:q[0]*(1-a)*(1-b)+q[1]*(1-a)*b+q[3]*a*(1-b)+q[2]*a*b; W=[(f(0,0),f(0,1),[]),(f(0,1),f(1,1),[]),(f(1,1),f(1,0),[]),(f(1,0),f(0,0),[.13,.38,.63,.88])]
    for l,(yy,h) in enumerate(((y,3.6),(y+4.,3.5),(y+7.9,3.4))):     # three floors (Netzer: three or four)
        if l==0: w2=[(f(0,.5),f(1,.5),[.13,.38,.63,.88])]+[(f(a,0),f(a,1),[]) for a in(.25,.5,.75)]; put(W+w2,yy,h,1.05,('mud','mud'),.3,ext='field',roofs=[Polygon(q).buffer(-.2)])
        else:
            for i,(a,b,_) in enumerate(W): L=np.hypot(*(b-a)); n=max(1,int(L/3.2)); M.wall(*trim(W,1.05,i)[:2],yy-.02,h+.02+(1.2 if l==2 else .4),1.05,[(L*(j+.5)/n-.25,L*(j+.5)/n+.25,1.5,2.3) for j in range(n)],('lime','lime'),.3,foot=.42)
        quadroof(q,yy+h,0,'mud',.0)
    flat(Polygon(q),y,EARTH,EARTHC)
def ringw(ctr,r,y0,h,t,st=('lime','lime'),a0=0,a1=2*np.pi,seg=.55,gaps=(),peel=0,lay=None,col=None):      # a round wall
    n=max(6,int(r*(a1-a0)/seg)); a=np.linspace(a0,a1,n+1)
    for sg,s_ in((1,st[0]),(-1,st[1])):
        l,cl=STY[s_] if lay is None else (lay,col); R0=r+sg*t/2; ys=np.linspace(y0,y0+h,max(2,int(h/.6)+1)); G=np.stack(np.broadcast_arrays(ctr[0]+R0*np.cos(a)[None],ys[:,None],ctr[1]+R0*np.sin(a)[None]),-1); T=cl*(.86+.26*fbm(G[...,0],G[...,1],G[...,2],.5,3,5))[...,None]; M.sheet(G,l,T,flip=sg>0)
    G=np.stack([np.stack([ctr[0]+q*np.cos(a),np.full(n+1,y0+h),ctr[1]+q*np.sin(a)],-1) for q in(r-t/2,r+t/2)]); l,cl=STY[st[0]] if lay is None else (lay,col); M.sheet(G,l,cl*.92,flip=np.cross(G[0,1]-G[0,0],G[1,0]-G[0,0])[1]<0)
def disc(ctr,r0,r1,y,lay,tint,a0=0,a1=2*np.pi,up=True,far=1):
    n=max(12,int(r1*(a1-a0)/.9)); a=np.linspace(a0,a1,n+1); rr=np.linspace(max(r0,.02),r1,max(2,int((r1-r0)/1.2)+1)); G=np.stack([ctr[0]+rr[:,None]*np.cos(a),np.full((len(rr),n+1),float(y)),ctr[1]+rr[:,None]*np.sin(a)],-1); f=np.cross(G[0,1]-G[0,0],G[1,0]-G[0,0])[1]<0; M.sheet(G,lay,tint*(.86+.24*fbm(G[...,0],G[...,2],0,.6,3,2)[...,None]),uv=np.stack([G[...,0],G[...,2]],-1)/SC[lay],flip=f if up else not f,far=far)
def band(ctr,r,y,h,t,tint,a0=0,a1=2*np.pi): ringw(ctr,r,y,h,t,('white','white'),a0,a1); disc(ctr,r-t/2,r+t/2,y,PLASTER,tint,a0,a1,up=False)
def cone(ctr,r,y,h,tint,n=48):     # a low tiled roof
    a=np.linspace(0,2*np.pi,n+1); rr=np.linspace(r,.05,12); G=np.stack([ctr[0]+rr[:,None]*np.cos(a),y+h*(1-rr[:,None]/r)+.05*(np.arange(n+1)%2),ctr[1]+rr[:,None]*np.sin(a)],-1); M.sheet(G,CLAY,tint*(.8+.3*RR.random((12,n+1,1))),flip=True); disc(ctr,.05,r,y-.02,PLASTER,LIME,up=False)
# ---------------------------------------------------------------- the Northern Palace
YU,YM,YL=60.,41.,26.5
def north():
    building('north'); y=YU; pc=pl.UPC
    # floors: black and white mosaics
    f=lambda s:pts(s); tiles(f('232,373 244,376 240,391 229,389'),y+.03,'honey',2.6); tiles(f('246,376 256,379 253,396 243,393'),y+.03,'honey',2.6); tiles(f('219,422 235,425 232,439 216,436'),y+.03,'border',5.4); tiles(f('242,426 252,428 249,444 239,441'),y+.03,'honey',2.6)
    # the half round balcony, two rows of columns
    d=norm(P(200,401)-P(219,405)); th=np.arctan2(d[1],d[0]); disc(pc,0,11.6,y-.02,PLASTER,c(214,202,178),th-1.6,th+1.6); ringw(pc,11.6,y-3.5,3.45,.9,('stone','stone') if 0 else ('lime','lime'),th-1.62,th+1.62)
    for r,n in((10.7,13),(8.2,10)):
        for a in np.linspace(th-1.45,th+1.45,n): M.column(pc[0]+r*np.cos(a),y,pc[1]+r*np.sin(a),4.2,.29,'corinth',12)
        band(pc,r,y+4.2,.55,.62,LIME,th-1.52,th+1.52)
    disc(pc,7.8,11.1,y+4.76,EARTH,MUD,th-1.52,th+1.52); disc(pc,8.4,10.5,y+4.7,PLASTER,LIME,th-1.52,th+1.52,up=False)
    for a in np.linspace(th-1.5,th+1.5,28): u=np.array([np.cos(a),np.sin(a)]); p=pc+u*11.2; M.lathe(np.array([p[0],y-.02,p[1]]),[(.1,0),(.1,.07),(.055,.1),(.09,.2),(.05,.36),(.08,.5),(.05,.7),(.09,.86)],PLASTER,LIME,8,far=0)   # rail
    ringw(pc,11.2,y+.84,.12,.2,('white','white'),th-1.55,th+1.55)
    # paintings in the rooms
    for q in segs(pl.B['north']['w'])[2:3]: pass
    for s,r in(('232,373,244,376','fresco'),('229,389,240,391','fresco'),('217,436,232,439','fresco2'),('242,426,252,428','bath')): v=list(map(float,s.split(','))); a,b=P(*v[:2]),P(*v[2:]); m=np.mean([P(236,382),P(225,431),P(246,436)][['fresco','fresco2','bath'].index(r)],0) if 0 else [P(236,382),P(225,431),P(246,436)][['fresco','fresco2','bath'].index(r)]; dd=norm(b-a); n=np.array([dd[1],-dd[0]]); inw=(m-(a+b)/2)@n>0; panel(a+(m-(a+b)/2)*.06,b+(m-(a+b)/2)*.06,y,2.9,r,5.8,flip=not inw)
    # the great white wall that closes the palace off, with its passage at the east end
    a,b=pts(pl.GWALL); M.wall(a,b,y-3.,9.6,2.4,[(1.4,3.5,3.,5.6)],('white','white'),.05,foot=4)
def exitway():      # a paved way from the balcony round the corner of the palace, through the white wall and down the slope, so that the way out is seen
    Q=np.array(json.load(open('exitway.json'))[:260],float); Q=Q[np.hypot(*(Q[:,[0,1]]-[68,-384]).T)>1.]; Q=np.stack([np.convolve(np.pad(Q[:,k],4,'edge'),np.ones(9)/9,'valid') for k in(0,2,1)],1)
    L=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(Q[:,[0,2]],axis=0).T))]); at=lambda t:np.array([np.interp(t,L,Q[:,k]) for k in range(3)])
    for t in np.arange(.3,min(L[-1],52),.62):
        o=at(t); u=at(t+.3)-at(t-.3); u/=np.linalg.norm(u); v=norm(np.array([-u[2],u[0]])); v=np.array([v[0],0,v[1]]); n=np.cross(u,v); n*=np.sign(n[1]); e=-.95-RR.random()*.1
        while e<.8:
            w=.55+RR.random()*.4; a=o+v*e-u*.3+[0,.035,0]; h=.6; f=v if np.cross(u,v)@n>0 else -v; a=a if f is v else a+v*w
            M.stone(list(a),list(u),list(f),list(n),h,w,RR.random()*.012,PAVE,c(206,192,164)*(.86+RR.random()*.2),.02,.03,(2,2),.012); e+=w+.02
def rocks():
    blob(M,pts('122,350 150,350 196,361 192,385 184,440 160,436 124,411'),-26,YM-.06,13,3,True,26); blob(M,pts('91,343 135,351 128,420 100,418 68,399 76,357'),-46,YL-.06,16,7,True,26)
    blob(M,pts('172,424 254,449 250,462 170,444'),0,YM-2,9,5,True,20)
def stair(a,b,w,y0,y1,deep=3.,rise=.2,rail=0):      # stairs on a mass of masonry, a at y0, b at y1 (higher)
    a,b=np.asarray(a,float),np.asarray(b,float); L=np.hypot(*(b-a)); d=(b-a)/L; V=np.array([-d[1],d[0]]); n=int(round((y1-y0)/rise)); r,g=(y1-y0)/n,L/n
    for i in range(n): o=a+d*g*i-V*w/2; yy=y0+r*(i+1); M.ob(o,d,g+.03,w,yy-r*2.2,yy,ASHLAR,DOLO*(.88+RR.random()*.2),.9)
    for sg in(1,-1):       # sloping side walls
        s=a+V*sg*w/2; m=max(1,int(L/1.4)); t=np.linspace(0,1,m+1); G=np.stack([np.stack([s[0]+d[0]*L*t,y0+(y1-y0)*t-q,s[1]+d[1]*L*t],-1) for q in(deep,deep*.5,.0)]); M.sheet(G,RUBBLE,DOLO*(.8+.2*RR.random((3,m+1,1))),flip=np.cross(G[0,1]-G[0,0],G[1,0]-G[0,0])@np.array([V[0]*sg,0,V[1]*sg])<0)
def middle():
    c0=pl.THOLOS; y=YM; mid=Polygon(pts('124,353 150,353 194,363 184,434 160,432 126,409')); flat(mid,y,PLASTER,c(206,190,160))
    disc(c0,0,8.6,y+.22,PLASTER,c(214,204,182)); ringw(c0,8.6,y-3,3.22,.3,None or('lime','lime'),lay=ASHLAR,col=c(176,182,150))
    for a in np.linspace(0,2*np.pi,16)[:-1]: M.column(c0[0]+7.9*np.cos(a),y+.22,c0[1]+7.9*np.sin(a),4.4,.33,'corinth',12)
    band(c0,7.9,y+4.62,.6,.7,LIME); n0=np.arctan2(*(P(175,398)-c0)[::-1]); ringw(c0,5.2,y+.2,4.4,.55,('lime','lime'),n0+.16,n0+2*np.pi-.16)
    for a in(n0+.16,n0-.16): u=np.array([np.cos(a),np.sin(a)]); p=c0+u*4.92; M.ob(p,u,.56,.06,y+.2,y+4.6,PLASTER,LIME)
    cone(c0,8.7,y+5.22,2.2,c(150,112,84)); disc(c0,.0,4.9,y+.24,PLASTER,c(196,180,150)); M.art([c0[0]-2.2,y+.26,c0[1]+2.2],[4.4,0,0],[0,0,-4.4],RECT['border'],nu=4,nv=4)
    # the back wall against the rock with its half columns, and the room with niches
    a,b=P(186,365),P(178,412); d=norm(b-a); n=norm(P(150,385)-P(182,388)); n=n-d*(n@d); n=norm(n); L=np.hypot(*(b-a)); M.wall(a,b,y,5.,1.,[(L*.62,L*.62+1.,0,2.1)],('lime','lime'),.1,foot=1)
    for t in(.42,.5,.58,.74,.82,.9): p=a+d*L*t+n*.5; M.column(p[0],y,p[1],4.6,.3,'corinth',12,half=np.arctan2(n[1],n[0]))
def lower():
    q0,q1=P(123,406),P(72,396); dq=norm(q1-q0); GAP=float((np.array([66.6,-419.9])-q0)@dq/np.hypot(*(q1-q0))); print('gap in the portico wall at',GAP)   # where the stairs come in
    y=YL; O=pts('93,347 132,355 123,406 72,396 79,360'); H=pts(pl.HALL); flat(Polygon(O).buffer(.8,join_style=2),y,PLASTER,c(206,190,160)); hc=H.mean(0)
    for i in range(5): # retaining walls round the terrace, the portico above them
        a,b=O[i],O[(i+1)%5]; L=np.hypot(*(b-a)); d=(b-a)/L; back=i==1; gap=i==2
        for u0,u1,hh in((0,L*GAP-1.1,7.9),(L*GAP-1.1,L*GAP+1.1,7.),(L*GAP+1.1,L,7.9)) if gap else ((0,L,7.9 if not back else 12.),): M.wall(a+d*u0,a+d*u1,y-7,hh,1.,(),('lime','lime'),.45,foot=2,step=1.1)
        inn=norm(hc-(a+b)/2)
        if not back:
            for t in np.linspace(0,1,max(2,int(round(L/2.7))+1))[:-1]:
                if gap and abs(L*t-L*GAP)<1.4: continue
                p=a+d*L*t; M.column(p[0],y+.9,p[1],3.5,.3,'corinth',12)
            M.wall(a,b,y+4.4,.6,.7,(),('white','white'),0,foot=0)
        else:
            nn=np.array([d[1],-d[0]]); nn=nn if nn@inn>0 else -nn; panel(a+nn*.5,b+nn*.5,y,3.2,'fresco2',6.4,flip=np.array([d[1],-d[0]])@nn<0)
            for t in np.linspace(.04,.96,7): p=a+d*L*t+nn*.5; M.column(p[0],y,p[1],4.4,.3,'corinth',12,half=np.arctan2(nn[1],nn[0]))
    ring=Polygon(O).buffer(.45,join_style=2)
    for i in range(4):      # hall: half columns inside and out, painted panels between them, openings at the corners of the plan
        a,b=H[i],H[(i+1)%4]; L=np.hypot(*(b-a)); d=(b-a)/L; ops=[(L*.42,L*.42+1.5,0,2.6)] if i in(0,3) else [(L*.36,L*.36+1.3,0,2.5)]; a2,b2=a-d*.33,b+d*.33; M.wall(a2,b2,y,5.4,.7,[(o[0]+.33,o[1]+.33,o[2],o[3]) for o in ops],('lime','lime'),0,foot=.5); n=np.array([d[1],-d[0]]); 
        for sg in(1,-1):
            panel(a2+n*sg*.35,b2+n*sg*.35,y,3.,'fresco' if sg*(1 if (hc-(a+b)/2)@n>0 else -1)>0 else 'fresco2',6.,ops=[(o[0]+.33,o[1]+.33,o[2],o[3]) for o in ops],flip=sg<0)
            for t in np.linspace(.0,1,5): 
                if any(o[0]-.3<t*L<o[1]+.3 for o in ops): continue
                p=a+d*L*np.clip(t,.03,.97)+n*sg*.35; M.column(p[0],y,p[1],5.2,.3,'corinth',12,half=np.arctan2(n[1]*sg,n[0]*sg))
    quadroof(np.array(Polygon(O).buffer(.5,join_style=2).exterior.coords[:-1]),y+5.02 if 0 else y+5.42,.35,'mud',.05,ceil=c(224,214,192)); tiles(H,y+.03,'border',10.)
    B_=pts(pl.LBATH); W=[(B_[i],B_[(i+1)%4],[.5] if i==2 else []) for i in range(4)]+[((B_[0]+B_[1])/2,(B_[2]+B_[3])/2,[.5])]; g=y-1.6; M.ob(B_[3],norm(B_[2]-B_[3]),1,1,g-9,g-.05) if 0 else None; blob(M,np.array(Polygon(B_).buffer(1.2,join_style=2).exterior.coords[:-1]),-10,g-.05,7,9,True,14); put(W,g,3.4,.7,('lime','lime'),.1); quadroof(B_,g+3.4,0,'mud',.4); tiles(B_,g+.03,'sectile',2.4)
def nstairs(): # the two flights on the west face, outside the rock, with a low wall on the open side (their exact line is a guess)
    A=lambda *p:np.array(p,float); plate=lambda y,*p:flat(Polygon(p),y,PLASTER,c(196,178,146))
    def flight(lo,hi,y0,y1):
        stair(lo,hi,1.8,y0,y1,9); d=norm(hi-lo); L=np.hypot(*(hi-lo)); V=np.array([-d[1],d[0]]); V=V if V[0]<0 else -V; n=int(L/1.6)     # V = to the west, over the drop
        for i in range(n):      # leans with the stairs, whole and smooth, with a cap
            p=lo+d*L*i/n+V*.9; y=y0+(y1-y0)*i/n; u=np.array([d[0]*L,y1-y0,d[1]*L])/n; q=np.array([V[0],0,V[1]])
            for h0,h1,k in((-1.6,1.02,.3),(1.02,1.14,.4)): o=np.array([p[0],y+h0,p[1]])+q*(.15-k/2); M.box(o,u,[0,h1-h0,0],q*k,PLASTER,LIME*(1.04 if k>.35 else .96),.01)
    flight(A(57.2,-400.),A(51.2,-371.6),YM,YU-.1); plate(YU-.08,(49.9,-371.9),(54.2,-372.4),(54.6,-368.6),(49.9,-368.6))
    flight(A(65.,-419.8),A(55.5,-403.5),YL,YM); plate(YM+.02,(53.6,-402.9),(55.2,-403.4),(59.,-404.),(59.,-399.8),(54.,-400.9)); plate(YL+.02,(63.9,-418.6),(65.6,-421.6),(69.,-421.6),(69.,-418.2))
# ---------------------------------------------------------------- the other buildings
def inn(a,b,m): d=norm(b-a); n=np.array([d[1],-d[0]]); return n@(m-(a+b)/2)>0
def room(Q,y,h,r,wide,off=.4,ops=((),(),(),()),skip=()):      # pictures on the four walls of a room given by its wall middles
    Q=np.asarray(Q,float); m=Q.mean(0)
    for i in range(4):
        if i in skip: continue
        a,b=Q[i],Q[(i+1)%4]; f=inn(a,b,m); d=norm(b-a); n=np.array([d[1],-d[0]])*(1 if f else -1); panel(a+d*off+n*off,b-d*off+n*off,y,h,r,wide,[(o[0]-off,o[1]-off,o[2],o[3]) for o in ops[i]],flip=not f)
def bath():
    b=pl.B['bath']; y=LEV['bath']; W=segs(b['w']); put(W,y,b['h'],b['t'],b['st'],.1,ext='stuc',roofs=[Polygon(pts(r)).buffer(.3) for r in b['roof']]); flat(b['pg'].difference(Polygon(pts('350,413 386,420 377,448 345,441'))),y,PLASTER,c(206,190,160))
    C=pts('353,415 382,421 376,446 348,440'); m=C.mean(0); u=norm(C[1]-C[0]); v=norm(C[3]-C[0]); lu,lv=np.hypot(*(C[1]-C[0])),np.hypot(*(C[3]-C[0])); fy=y+.05
    # hot room: thick walls, barrel vault, a round niche with a basin at the west, a bath at the north
    for a,b_,ds in((C[0]-u*.5,C[1]+u*.5,[]),(C[1],C[2],[])): M.wall(a+norm(m-(a+b_)/2)*.2,b_+norm(m-(a+b_)/2)*.2,y,6.1,1.5,(),('lime','lime'),.05,foot=1.)
    r=lv/2-.95; a=np.linspace(0,np.pi,20); s0=m-u*(lu/2-.6); L=lu-1.0; base=y+3.1
    for R0,fl in((r,1),(r+.45,0)):
        t=np.linspace(0,L,9); G=np.stack([s0[0]+u[0]*t[:,None]+v[0]*np.cos(a)*R0,base+np.sin(a)*R0*.92+0*t[:,None],s0[1]+u[1]*t[:,None]+v[1]*np.cos(a)*R0],-1); ref=np.cross(G[0,1]-G[0,0],G[1,0]-G[0,0]); out=np.array([v[0],0,v[1]]); M.sheet(G,PLASTER,(LIME*.98 if fl else LIME*.9),flip=(ref@out>0)==bool(fl))
    for e in(0,L): # closing walls of the vault
        p=s0+u*e; pg=np.array([[np.cos(q)*r,np.sin(q)*r*.92] for q in a]); V=np.array([[p[0]+v[0]*q[0],base+q[1],p[1]+v[1]*q[0]] for q in pg]+[[p[0],base,p[1]]]); n=u*(1 if e==0 else -1); F=[(i,i+1,len(pg)) for i in range(len(pg)-1)]; F=F; g=np.cross(V[1]-V[0],V[-1]-V[0])@np.array([n[0],0,n[1]]); M.add(V,np.repeat([[n[0],0,n[1]]],len(V),0),(V[:,[0,1]]+V[:,[2,1]])/2.2,PLASTER,LIME,F if g>0 else [q[::-1] for q in F]); M.add(V-np.array([n[0],0,n[1]])*.4,np.repeat([[-n[0],0,-n[1]]],len(V),0),(V[:,[0,1]]+V[:,[2,1]])/2.2,PLASTER,LIME,F if g<0 else [q[::-1] for q in F])
    I=np.array([m-u*(lu/2-.5)-v*r,m+u*(lu/2-.7)-v*r,m+u*(lu/2-.7)+v*r,m-u*(lu/2-.5)+v*r]); tiles(I,fy+.02,'sectile',2.2); flat(Polygon(C),fy,PLASTER,LIME)
    p=m-u*(lu/2-1.4); M.lathe(np.array([p[0],fy,p[1]]),[(.34,0),(.3,.1),(.16,.2),(.15,.7),(.25,.8),(.72,.92),(.78,1.04),(.7,1.02),(.55,.95),(0,.92)],PLASTER,c(210,198,176),24)
    q=m+u*(lu/2-1.8); M.ob(q-v*1.5,u,1.1,3.,fy,fy+.9,PLASTER,LIME*.97,.8); M.ob(q-v*1.35+u*.12,u,.86,2.7,fy+.9,fy+.91,PLASTER,c(150,170,168),.8)
    room(pts('349,441 365,445 359,466 343,462'),y,3.4,'bath',6.,ops=(((3.15,4.35,0,2.1),),((3.2,4.4,0,2.1),),(),((3.5,4.75,0,2.1),))); tiles(pts('350,443 363,446 358,463 345,460'),y+.03,'pink',2.2)
    room(pts('365,445 376,447 374,461 361,458'),y,3.4,'bath',6.,skip=(3,),ops=((),(),((1.4,2.6,0,2.1),),())); tiles(pts('366,447 374,449 372,459 364,457'),y+.03,'sectile',2.2)
    # cold room: a stepped pool with water
    Q=pts('361,460 373,462 371,469 360,466'); w=norm(Q[1]-Q[0]); M.ob(Q[3]+w*.2-norm(Q[3]-Q[0])*1.7,w,3.2,1.6,y,y+.5,PLASTER,LIME)
    # the exercise court: columns on three sides, a black and white floor
    for s in('328,411,326,427','329,410,347,414','326,429,322,452','323,452,340,456'):
        v_=list(map(float,s.split(','))); a_,b_=P(*v_[:2]),P(*v_[2:]); n=max(2,int(np.hypot(*(b_-a_))/2.3)); k=norm(P(334,434)-(a_+b_)/2)
        for t in np.linspace(.04,.96,n+1): p=a_+(b_-a_)*t+k*1.6; M.column(p[0],y,p[1],3.7,.27,'ionic',12)
        d=norm(b_-a_); M.wall(a_+k*1.6,b_+k*1.6,y+3.7,.45,.55,(),('lime','lime'),0,foot=0); quadroof(np.array([a_-k*.4,b_-k*.4,b_+k*1.95,a_+k*1.95]),y+4.15,0,'mud',.05)
    tiles(pts('331,418 345,421 338,452 325,449'),y+.03,'honey',2.6)
def west():
    for n in('wp18','wp19','wp19e','wp20','wp21','wp19b'): building(n)
    y=LEV['wp19']
    a,b=pts('996,718 1010,719'); d=norm(b-a)      # two columns in the entrance of the audience hall
    for t in(.33,.67): p=a+(b-a)*t; M.column(p[0],y,p[1],5.5,.42,'ionic',20,dado=c(120,44,36))
    M.wall(a,b,y+5.5,.7,.8,(),('lime','lime'),0,foot=0)
    room(pts('995,691 1012,692 1011,719 994,718'),y,4.2,'stucco',2.1,.5,skip=(2,)); flat(Polygon(pts('997,693 1010,694 1009,737 995,736')),y+.02,PLASTER,c(220,210,188))
    flat(Polygon(pts('962,711 993,712 991,736 961,735')),y+.015,PLASTER,c(212,200,174))
    Q=pts('961,693 981,694 980,706 960,705'); m=Q.mean(0); u=norm(Q[1]-Q[0]); v=norm(Q[3]-Q[0]); tiles(Q,y+.02,'plain',3.); e=1.75; tiles(np.array([m-u*e-v*e,m+u*e-v*e,m+u*e+v*e,m-u*e+v*e]),y+.045,'western',3.5); room(pts('959,691 982,692 981,708 959,707'),y,3.8,'fresco2',6.,.5,ops=((),((2.,3.3,0,2.1),),(),()),skip=(2,)); 
    Q=pts('946,712 957,712 956,718 945,717'); tiles(Q,y+.03,'border',4.)
    # the bath of the palace: tubs of plaster
    for s in('948,720 956,721','947,727 955,728'): a,b=pts(s); d=norm(b-a); M.ob(a,d,1.8,.8,y,y+.55,PLASTER,LIME); M.ob(a+d*.1+np.array([-d[1],d[0]])*.1,d,1.6,.6,y+.55,y+.56,PLASTER,c(120,128,124))
    # throne room (east wing): the four holes held a canopy over the seat
    m=P(1003,745); d=norm(P(1010,740)-P(996,739)); q=np.array([-d[1],d[0]])
    for a in(-.8,.8):
        for b in(-.6,.6): p=m+d*a+q*b; M.beam([p[0],y,p[1]],[p[0],y+2.3,p[1]],.045,WOOD,WOODC*.7)
    p=m-d*.95-q*.75; M.quad([p[0],y+2.32,p[1]],[d[0]*1.9,0,d[1]*1.9],[q[0]*1.5,0,q[1]*1.5],CLOTH,c(128,40,38),6,5,flip=d[1]*q[0]-d[0]*q[1]<0,noise=.05); M.quad([p[0],y+2.3,p[1]],[d[0]*1.9,0,d[1]*1.9],[q[0]*1.5,0,q[1]*1.5],CLOTH,c(110,36,34),6,5,flip=d[1]*q[0]-d[0]*q[1]>0,noise=.05); M.ob(m-d*.35-q*.3,d,.7,.6,y,y+.46,WOOD,WOODC); M.ob(m-d*.35+q*.22,d,.7,.09,y+.46,y+1.25,WOOD,WOODC)
    # columns of the west wing (dotted on the plan)
    for s,n in(('832,749 853,753',4),('840,752 837,766',3),('849,746 848,751',1)):
        a,b=pts(s); y2=LEV['wp19b']
        for t in np.linspace(0,1,n+1): p=a+(b-a)*t; M.column(p[0],y2,p[1],4.,.3,'doric',12)
        M.wall(a,b,y2+4.,.45,.55,(),('lime','lime'),0,foot=0)
    quadroof(pts('828,740 859,744 857,753 827,749'),LEV['wp19b']+4.5,0,'mud',.1); quadroof(pts('827,749 839,751 836,773 825,771'),LEV['wp19b']+4.5,0,'mud',.1)
def syn():        # the building in the casemates that became the synagogue: benches in four steps, two rows of columns
    q=pts(pl.SYN); y=LEV['syn']; put([(q[0],q[1],[.5]),(q[1],q[2],[]),(q[2],q[3],[]),(q[3],q[0],[]),(P(430,652),P(441,661),[]),(P(441,661),P(433,671),[.5!=0 and .6])],y,5.2,1.1,('lime','lime'),.25); quadroof(q,y+5.2,0,'mud',.5); flat(Polygon(q),y,PLASTER,c(196,178,146))
    u=norm(q[1]-q[0]); v=norm(q[3]-q[0]); lu,lv=np.hypot(*(q[1]-q[0])),np.hypot(*(q[3]-q[0]))
    for k in range(4):
        h=y+.38*(4-k); s=.55+k*.36
        M.ob(q[1]-u*(s+.36)+v*.6,u,.36,lv-1.2,y,h,PLASTER,LIME*(.9+.03*k),1.) ; M.ob(q[2]-v*(s+.36)-u*(lu*.62),u,lu*.62-s,.36,y,h,PLASTER,LIME*(.9+.03*k),1.); 
        for a,b in((.55,lu/2-1.),(lu/2+1.,lu-s)): M.ob(q[0]+v*s+u*a,u,b-a,.36,y,h,PLASTER,LIME*(.9+.03*k),1.)
    for s in('436,648 451,664','448,648 458,658'):
        a,b=pts(s)
        for t in((0,.33,.67,1) if s[0:3]=='436' else (0,.5,1)): p=a+(b-a)*t; M.column(p[0],y,p[1],5.1,.31,'doric',10)
def niches(a,b,y0,h,flip,every=.36):       # rows of holes for the doves on the face from a to b
    a,b=np.asarray(a),np.asarray(b); L=np.hypot(*(b-a)); d=(b-a)/L; n=np.array([d[1],-d[0]])*(-1 if flip else 1); U=np.array([d[0],0,d[1]]); N3=np.array([n[0],0,n[1]])
    for r in range(int(h/.34)):
        for k in range(int((L-.4)/every)): o=np.array([a[0],y0+.5+r*.34,a[1]])+U*(.25+(k+.5*(r%2))*every)+N3*.006; w=.19; M.quad(o,U*w,[0,w,0],PLASTER,c(58,46,34),1,1,flip=np.cross(U,[0,1,0])@N3<0,far=0); M.quad(o-[0,.05,0]+N3*.05-U*.02,U*(w+.04),-N3*.05,PLASTER,LIME*.9,1,1,flip=np.cross(U,-N3)[1]<0,far=0)
def doves():
    ctr,r=pl.COLUMB; y=LEV['columb']; a0=np.arctan2(*(P(1300,560)-ctr)[::-1]); ringw(ctr,r-.45,y-.6,6.6,.9,('lime','lime'),a0+.14,a0+2*np.pi-.14); 
    for a in(a0+.14,a0-.14): pass
    ringw(ctr,r-.45,y+2.1,3.9,.9,('lime','lime'),a0-.15,a0+.15); disc(ctr,0,r-.4,y+.02,EARTH,EARTHC)
    n=28
    for k in range(n):
        a,b=[a0+.25+(2*np.pi-.5)*q/n for q in(k,k+1)]; p,q=[ctr+(r-.93)*np.array([np.cos(w),np.sin(w)]) for w in(a,b)]; niches(p,q,y+.6,5,not inn(p,q,ctr),.4)
    d=norm(P(1322,576)-P(1308,560)); 
    for s in(1,-1): a,b=ctr+d*s*1.1,ctr+d*s*(r-.6); M.wall(a,b,y,5,.6,(),('lime','lime'),0); nn=np.array([d[1],-d[0]]); [niches(a+nn*e*.31,b+nn*e*.31,y+.5,4.6,not inn(a+nn*e*.31,b+nn*e*.31,ctr+nn*e*5)) for e in(1,-1)]
    disc(ctr,0,r+.1,y+6.,EARTH,MUD); disc(ctr,0,r-.5,y+5.7,THATCH,c(150,124,86),up=False)
    for i,k,Q,yy in BAYS:       # the two square ones in the western wall
        if i in DOVE:
            m=Q.mean(0)
            for a,b in zip(Q,np.roll(Q,-1,0)): d=norm(b-a); nn=norm(m-(a+b)/2); nn=norm(nn-d*(nn@d)); t=.72 if a is Q[0] or 0 else .64; p,q=a+d*.9+nn*t,b-d*.9+nn*t; np.hypot(*(q-p))>1 and niches(p,q,yy+2.3,4.6,not inn(p,q,m))
def basin(Q,y,deep,steps=None,water=None,lip=.35):       # an open pool cut into the ground
    Q=np.asarray(Q,float); m=Q.mean(0); n=len(Q)
    for i in range(n):
        a,b=Q[i],Q[(i+1)%n]; f=inn(a,b,m); d=norm(b-a); nn=np.array([d[1],-d[0]])*(1 if f else -1); M.face(a,d,np.hypot(*(b-a)),y-deep,y+lip*.6,nn,(),'lime',.8,0,.92); o=a-nn*.45; M.ob(o if np.array([-d[1],d[0]])@nn>0 else a,d,np.hypot(*(b-a)),.45,y-.3,y+lip*.6,PLASTER,LIME)
    flat(Polygon(Q),y-deep,PLASTER,LIME*.88)
    if water is not None: EX['water'].append(dict(p=np.round(Q,2).tolist(),y=round(y-water,2)))
def pools():
    y=LEV['pool']; basin(PL,y,4.2,water=2.4); u,v=PL[2]-PL[1],PL[0]-PL[1]; u,v=norm(u),norm(v)     # steps in the corner
    for k in range(20): M.ob(PL[1]+v*(k*.3)*1+u*.02,v,.32,1.3,y-4.2,y-.2*k-.05,PLASTER,LIME*(.86+.02*(k%3)),.9) if np.array([-v[1],v[0]])@u>0 else M.ob(PL[1]+v*(k*.3+.32),-v,.32,1.3,y-4.2,y-.2*k-.05,PLASTER,LIME*(.86+.02*(k%3)),.9)
    put(segs('1706,767,1712,767;1712,767,1711,778;1717,777,1716,786;1716,786,1708,786;1711,788,1711,799;1702,799,1711,799'),y,2.4,.6,('lime','lime'),.3)
    y=LEV['mik']; put(segs('1060,672,1094,676 .8!;1060,672,1061,649;1061,649,1070,650;1070,650,1071,644;1071,644,1095,646;1095,653,1094,676;1095,653,1103,654;1103,659,1102,666;1094,665,1102,666'),y,2.6,.7,('lime','lime'),.3); Q=pts('1066,656 1072,652 1086,652 1088,658 1086,668 1070,669 1065,664'); basin(Q,y,2.2,water=.7,lip=.2)
    a,b=P(1086,662),P(1077,661); d=norm(b-a); q=np.array([-d[1],d[0]])
    for k in range(8): M.ob(a+d*(k*.32)-q*1.,d,.34,2.,y-2.2,y-.24*(k+1),PLASTER,LIME*(.88+.02*(k%3)),.9)
    y=LEV['ce']; basin(CE,y,5.,water=3.2,lip=.4)
    a,b=P(1641,696.5),P(1688,693); L=np.hypot(*(b-a)); d=norm(b-a); q=np.array([-d[1],d[0]]); y=min(G1(a),G1(b))+.1; n=44
    for k in range(n): M.ob(a+d*(L*k/n)-q*1.2,d,L/n+.02,2.4,y-10,y-.21*(k+1),ROCK,c(200,172,130)*(.8+RR.random()*.2),1.2)
    for sg in(1,-1): M.face(a+q*sg*1.2,d,L+3,y-10,y+.25,-q*sg,(),'lime',1.,.2,.85)
    e=b+d*3; M.face(e-q*1.2,q,2.4,y-10,y+.2,-d,(),'lime',.9,0,.6); EX['water'].append(dict(p=np.round([b-q*1.2,b+q*1.2,e+q*1.2,e-q*1.2],2).tolist(),y=round(y-9.1,2)))
def rowjars(a,b,y,n,h=.62,two=.0):
    for k in range(n): p=a+(b-a)*((k+.5)/n)+(RR.random(2)-.5)*.12; M.jar(p[0],y+.02,p[1],h*(.88+RR.random()*.26),None,0)
def goods():       # what lay in the storerooms: jars of wine, oil, grain, dates and pulse
    y=LEV['stores_a']; A=[(405,349,477,348),(404,361,476,362),(402,374,475,377),(401,388,472,392),(399,401,471,406),(398,415,469,420),(396,429,468,435),(395,442,466,448),(393,457,464,462),(392,474,465,478)]
    for i,s in enumerate(A):
        a,b=P(*s[:2]),P(*s[2:]); d=norm(b-a); up=norm(P(435,s[1]-6)-P(435,s[1])); 
        for r in range(1+(i%3>0)): rowjars(a+d*2.2+up*(.82+r*.42),b-d*(1.+3*(i%4)*(r>0))+up*(.82+r*.42),y,int((24-6*r)/.42*.55),.66)
        if i in(2,6): # a room for wine, with plastered hollows in the floor
            for t in(.25,.5,.75): p=(a+b)/2*0+a+(b-a)*t+up*2.3; M.lathe(np.array([p[0],y+.01,p[1]]),[(.62,.03),(.55,.03),(.5,.0),(.0,.0)],PLASTER,c(170,150,124),16)
    y=LEV['stores_b']
    for s in((333,351,391,351),(333,363,390,364),(332,375,389,379)): a,b=P(*s[:2]),P(*s[2:]); d=norm(b-a); up=norm(P(360,s[1]-6)-P(360,s[1])); rowjars(a+d*1.+up*.85,b-d*2.5+up*.85,y,26,.64)
    y=LEV['wp20']
    for s in((951,763,1021,768),(951,777,1021,782),(905,787,1015,794)): a,b=P(*s[:2]),P(*s[2:]); d=norm(b-a); up=norm(P(980,s[1]-6)-P(980,s[1])); rowjars(a+d*1.5+up*.82,b-d*2.5+up*.82,y,24,.64)
    y=LEV['b7']; rowjars(P(394,504),P(394,511),y,5); rowjars(P(446,496),P(460,497),y,8)
def oven(p,y): M.lathe(np.array([p[0],y,p[1]]),[(.42,0),(.44,.2),(.38,.45),(.27,.58),(.22,.58),(.24,.5),(.3,.3),(.3,.05),(0,.04)],CLAY,c(150,104,76)*(.8+RR.random()*.3),16,far=1)
def life():       # everyday things in the courts and the rooms of the wall
    rs=np.random.default_rng(3)
    for n,s in(('b7','424,520'),('b9','668,508'),('b9','660,498'),('b8','505,340'),('s11','1165,450'),('wp18','900,700')): p=P(*map(float,s.split(','))); oven(p,LEV[n]); [M.beam([p[0]+1+.12*k,LEV[n]+.06+.1*(k//4),p[1]+.3],[p[0]+1.1+.12*k,LEV[n]+.07+.1*(k//4),p[1]+1.3],.045,WOOD,WOODC*(.7+rs.random()*.5),5,1,.05) for k in range(9)]
    for i,k,Q,y in BAYS:
        if k not in'cC' or rs.random()<.35: continue
        m=Q.mean(0); d=norm(Q[1]-Q[0]); o=norm((Q[0]+Q[1])/2-m); p=(Q[0]+Q[1])/2-o*1.3; L=np.hypot(*(Q[1]-Q[0]))
        if L<5: continue
        for t in range(rs.integers(1,4)): q=p+d*(t*.5-L*.25); M.jar(q[0],y+.02,q[1],.6+rs.random()*.1)
        q=p+d*L*.2; t_=(c(150,58,46),c(196,172,130),c(92,100,96),c(170,120,70))[rs.integers(4)]; e=np.array([-d[1],d[0]]); w=q-d*.95-e*.4; M.quad([w[0],y+.05,w[1]],[d[0]*1.9,0,d[1]*1.9],[e[0]*.8,0,e[1]*.8],CLOTH,t_,8,4,flip=d[1]*e[0]-d[0]*e[1]<0,noise=.05,far=0)
        if rs.random()<.4: oven(m+d*L*.33,y)
# ---- what people left lying about. Every room gets a few things along its walls, away from the doors; none of it is documented, all of it is of the period
rl=np.random.default_rng(66)
def rock(x,z,y,r,t=None): t=(DOLO if t is None else t)*(.78+rl.random()*.36); k=rl.random(4)*.3+.85; M.lathe(np.array([x,y-r*.25,z]),[(r*.8*k[0],0),(r*1.02*k[1],r*.4),(r*.78*k[2],r*.85),(r*.36*k[3],r*1.12),(0,r*1.15)],RUBBLE,t,int(rl.integers(5,8)),squash=.6+rl.random()*.35)
def basket(x,z,y,r=.24,full=None):
    M.lathe(np.array([x,y,z]),[(r*.72,0),(r*.95,r*.5),(r,r*1.05),(r*1.06,r*1.1),(r*.93,r*1.1),(r*.9,r*.85),(0,r*.8)],THATCH,c(168,134,84)*(.8+rl.random()*.35),12)
    if full is not None: M.lathe(np.array([x,y+r*.78,z]),[(r*.9,0),(r*.6,r*.22),(0,r*.34)],EARTH,full,10)
def sack(x,z,y): r=.24+rl.random()*.06; M.lathe(np.array([x,y,z]),[(r*.85,0),(r*1.05,r*.45),(r*.95,r*1.2),(r*.6,r*1.75),(r*.24,r*1.95),(r*.34,r*2.2),(0,r*2.15)],CLOTH,c(182,160,122)*(.8+rl.random()*.3),10,squash=.8)
def quern(x,z,y): M.lathe(np.array([x,y,z]),[(.3,0),(.31,.14),(.27,.16),(.27,.17),(.265,.28),(.08,.3),(.05,.24),(0,.24)],RUBBLE,c(86,80,76),14); M.beam([x+.2,y+.27,z],[x+.2,y+.45,z],.02,WOOD,WOODC,5)
def mat(p,d,e,l,w,y,t): o=p-d*l/2-e*w/2; M.quad([o[0],y+.035,o[1]],[d[0]*l,0,d[1]*l],[e[0]*w,0,e[1]*w],CLOTH,t,8,4,flip=d[1]*e[0]-d[0]*e[1]<0,noise=.05,far=0)
def bench(p,d,e,l,y,h=.42,w=.42): # planks on two trestles, e = away from the wall
    U3,E3=np.array([d[0],0,d[1]]),np.array([e[0],0,e[1]]); a=p-d*l/2; o=np.array([a[0],y+h,a[1]]); f=np.cross(U3,[0,1,0])@E3>0
    M.box(o if f else o+U3*l,(U3 if f else -U3)*l,[0,.055,0],E3*w,WOOD,WOODC*(.8+rl.random()*.3))
    for t in(.12,.88): q=a+d*l*t; M.beam([q[0]+e[0]*.08,y,q[1]+e[1]*.08],[q[0]+e[0]*.08,y+h,q[1]+e[1]*.08],.03,WOOD,WOODC*.8,5); M.beam([q[0]+e[0]*(w-.08),y,q[1]+e[1]*(w-.08)],[q[0]+e[0]*(w-.08),y+h,q[1]+e[1]*(w-.08)],.03,WOOD,WOODC*.8,5)
def chest(p,d,e,y): U3,E3=np.array([d[0],0,d[1]]),np.array([e[0],0,e[1]]); f=np.cross(U3,[0,1,0])@E3>0; o=np.array([p[0],y+.04,p[1]])-U3*.4; t=WOODC*(.7+rl.random()*.3); [M.box((o if f else o+U3*.8)+np.array([0,q,0])-E3*k,(U3 if f else -U3)*(.8+2*k),[0,h,0],E3*(.42+2*k),WOOD,t*g) for q,h,k,g in((0,.4,0,1),(.4,.07,.02,.85))]
def lamp(p,y): M.lathe(np.array([p[0],y,p[1]]),[(.05,0),(.055,.02),(.05,.035),(.015,.035),(0,.03)],CLAY,c(170,112,74),10); M.beam([p[0]+.03,y+.022,p[1]],[p[0]+.085,y+.03,p[1]],.016,CLAY,c(150,96,64),6)
def niche(p,d,e,y): # a shelf on pegs with small vessels and a lamp
    U3,E3=np.array([d[0],0,d[1]]),np.array([e[0],0,e[1]]); f=np.cross(U3,[0,1,0])@E3>0; o=np.array([p[0],y+1.35,p[1]])-U3*.55; M.box(o if f else o+U3*1.1,(U3 if f else -U3)*1.1,[0,.035,0],E3*.24,WOOD,WOODC*.9)
    for k in range(4): q=p+d*(-.4+.27*k)+e*.12; lamp(q,y+1.385) if k==1 else M.lathe(np.array([q[0],y+1.385,q[1]]),[(.03,0),(.065,.05),(.07,.1),(.035,.15),(.045,.18),(.03,.17),(0,.16)],CLAY,c(176,120,82)*(.75+rl.random()*.4),9)
def shields(p,d,e,y): # arms leaning on the wall: Josephus says Herod left arms here for ten thousand men
    for k in range(5): q=p+d*(k*.34-.7); a=np.array([q[0]+e[0]*.3,y+.02,q[1]+e[1]*.3]); M.beam(a,[q[0]+e[0]*.05,y+1.95,q[1]+e[1]*.05],.016,WOOD,WOODC*.9,5); b=np.array([q[0]+e[0]*.05,y+1.95,q[1]+e[1]*.05]); M.beam(b,b+(b-a)*.12,.024,CLAY,c(120,118,116),4,.05)
    for k in(-1,1): q=p+d*k*1.15+e*.22; M.lathe(np.array([q[0],y+.42,q[1]]),[(.42,0),(.4,.05),(.12,.1),(.1,.16),(0,.18)],WOOD,(c(128,52,40),c(176,150,104))[int(rl.integers(2))],16,tilt=np.array([[d[0],e[0]*.96,-e[0]*.28],[0,.28,.96],[d[1],e[1]*.96,-e[1]*.28]]))
GRAIN=(c(204,168,96),c(120,84,52),c(92,86,52),c(176,120,70))
def furnish(p,d,e,y,L,court,kind):
    k=rl.random()
    if kind=='store': k=k*.62
    if court: k=.1+k*.55 if k<.75 else .97
    if k<.24: [M.jar(*(lambda q:(q[0],y+.01,q[1]))(p+d*(.42*j-.42*.5*(m-1))+e*(.3+rl.random()*.08)),.5+rl.random()*.2) for m in(int(min(rl.integers(2,6),max(1,L/.5))),) for j in range(m)]
    elif k<.4: [basket(*(p+d*(.58*j-.5)+e*.32),y,.2+rl.random()*.09,GRAIN[int(rl.integers(4))] if rl.random()<.7 else None) for j in range(int(rl.integers(1,4)))]
    elif k<.52: [sack(*(p+d*(.5*j-.5)+e*(.32+.1*(j%2))),y) for j in range(int(rl.integers(2,5)))]
    elif k<.6: quern(*(p+e*.55),y); basket(*(p+d*.7+e*.45),y,.2,GRAIN[0])
    elif k<.62 or (k>.95 and court): [M.beam([*(p+d*(-.6+.0*j)+e*(.1+.09*(j%4)))[:1],y+.05+.09*(j//4),(p+d*(-.6)+e*(.1+.09*(j%4)))[1]],[(p+d*.6+e*(.1+.09*(j%4)))[0],y+.06+.09*(j//4),(p+d*.6+e*(.1+.09*(j%4)))[1]],.042,WOOD,WOODC*(.65+rl.random()*.5),5,1,.05) for j in range(11)]
    elif k<.72: bench(p+e*.06,d,e,min(1.8,L*.8),y); lamp(p+e*.25+d*.2,y+.475)
    elif k<.8: chest(p+e*.08,d,e,y)
    elif k<.88: niche(p,d,e,y)
    elif k<.95: mat(p+e*.62,d,e,1.8,.85,y,(c(150,58,46),c(196,172,130),c(92,100,96),c(170,120,70))[int(rl.integers(4))]); M.lathe(np.array([*(p+e*.62-d*.75)[:1],y+.03,(p+e*.62-d*.75)[1]]),[(.2,0),(.22,.07),(.12,.13),(0,.14)],CLOTH,c(200,186,156),10)
    else: shields(p,d,e,y)
def lived():
    CNT={}
    from shapely.ops import polygonize,unary_union
    for n,b in pl.B.items():
        if n in('north',): continue
        y=LEV[n]; t=b['t']; W=segs(b['w']); roofs=unary_union([Polygon(pts(r)).buffer(.4) for r in b.get('roof',[])]) if b.get('roof') else Polygon(); drs=[a+(e_-a)*f for a,e_,ds in W for f in ds]; X=unary_union([LineString([a-norm(e_-a)*.8,e_+norm(e_-a)*.8]) for a,e_,_ in W])
        for R in polygonize(X):
            I=R.buffer(-t/2-.02,join_style=2)
            if I.is_empty or I.geom_type!='Polygon' or I.area<4: continue
            court=not roofs.contains(R.representative_point()); q=np.array(I.exterior.coords[:-1]); ccw=I.exterior.is_ccw; left=min(18,int(3+I.area/(12 if court else 4))); CNT[n]=CNT.get(n,0)+1; 
            for a,e_ in sorted(((a,e_) for a,e_ in zip(q,np.roll(q,-1,0))),key=lambda _:rl.random()):
                L=np.hypot(*(e_-a)); d=(e_-a)/max(L,1e-6); e=np.array([-d[1],d[0]])*(1 if ccw else -1); s=1.
                if L<2: continue
                while s<L-.9 and left>0:
                    p=a+d*s; s+=1.75+rl.random()*1.3
                    if min([9]+[np.hypot(*(p-w)) for w in drs])<1.6 or rl.random()<.1 or not I.buffer(.05).contains(Point(p+e*1.9)): continue
                    furnish(p,d,e,y,2.,court,'store' if n.startswith('stores') else 'room'); left-=1; CNT['things']=CNT.get('things',0)+1
    # stones fallen or thrown out along the foot of the walls, and lying over the plateau
    blds=unary_union([Polygon(b['pg']) if b['pg'].geom_type=='Polygon' else b['pg'] for b in pl.B.values() if b.get('pg') is not None]).buffer(.7); rim=Polygon(pl.RIM).buffer(-9) if hasattr(pl,'RIM') else Polygon([np.asarray(q[2][3]) for q in BAYS]).buffer(-2.5)
    x0,z0,x1,z1=rim.bounds; N_=16000; X_,Z_=x0+rl.random(N_)*(x1-x0),z0+rl.random(N_)*(z1-z0); ok=contains_xy(rim,X_,Z_)&~contains_xy(blds,X_,Z_); X_,Z_=X_[ok],Z_[ok]; from shapely import distance,points; dd=distance(blds,points(X_,Z_)); w=noise(X_,Z_,0,.05,91)>.5; keep=(rl.random(len(X_))<np.where(dd<2.5,.8,np.where(w,.8,.22))); X_,Z_=X_[keep],Z_[keep]; Y_=ground(X_,Z_)
    for x,z,yy in zip(X_,Z_,Y_): rock(x,z,yy,.05+.2*rl.random()**3)
    print('stones lying about',len(X_),CNT)
def columned(): pass
# ---------------------------------------------------------------- paths
def walkway(mt,start,legs,y0,w=1.7):   # zigzags down the slope from the rim point nearest to start: legs = (columns, fall per metre). It lies where the slope has its height, but always outside the stretch above it
    n=len(mt.t); col=int(np.hypot(*(mt.rim-start).T).argmin()); G=mt.G[:-1,:-1]; dg=((G[:,:,[0,2]]-mt.rim)*mt.nr).sum(-1); dg=np.maximum.accumulate(dg,0); H=np.minimum.accumulate(G[:,:,1],0)
    surf=lambda k,y:np.interp(-y,-H[:,k],dg[:,k]); ground_=lambda k,d:np.interp(d,dg[:,k],H[:,k]); pos=lambda k,d:mt.rim[k]+mt.nr[k]*d; y=y0; up={}; out=[]; dend=None
    for li,(dc,s) in enumerate(legs):
        cs=[(col+int(np.sign(dc))*q)%n for q in range(abs(dc))]; ys=[]; ds=[]; prev=None
        if li:
            k=cs[0]; yb=y; y-=2.4; d0=max(surf(k,y),dend+w+2.6); stair(pos(k,d0-.05),pos(k,dend+w-.3),1.7,y,yb-.02,3.,.19); 
        else: d0=surf(cs[0],y)
        for q,k in enumerate(cs):
            y=min(y,H[0,k]+.03); d=max(surf(k,y),up.get(k,-9)+2.7,(d0-q*.45) if li else -9); 
            if d>dg[-3,k]: break
            p=pos(k,d); y-=(min(np.hypot(*(p-prev)),4.)*s if prev is not None else 0); prev=p; ys.append(y); ds.append(d)
        m=len(ys)
        if m<4: break
        cs,Y,D=np.array(cs[:m]),np.array(ys),np.maximum(np.array(ds),g1(np.array(ds),2.,mode='nearest')); inner=np.minimum(np.array([surf(k,yy+.3) for k,yy in zip(cs,Y)])-.3,D-.4); inner=np.maximum(inner,np.array([up.get(k,-9)+.3 for k in cs])); inner=np.minimum(inner,D-.3); N_=mt.nr[cs]; R0=mt.rim[cs]; E=D+w
        G2=np.stack([np.stack([(R0+N_*(inner+(E-inner)*v)[:,None])[:,0],Y+(noise(R0[:,0]*2,v*3,R0[:,1]*2)-.5)*.05,(R0+N_*(inner+(E-inner)*v)[:,None])[:,1]],-1) for v in(0,.33,.66,1)]); T=c(204,178,136)*(.84+.24*fbm(G2[...,0],G2[...,2],0,.7,3,5))[...,None]; M.sheet(G2,GRAVEL,T,uv=np.stack([G2[...,0],G2[...,2]],-1)/SC[GRAVEL],flip=np.cross(G2[0,1]-G2[0,0],G2[1,0]-G2[0,0])[1]<0)
        for edge,sg in((E,1),(inner,-1)):       # dry stone wall that holds it, down to the rock
            dep=np.clip(np.array([yy-ground_(k,e) for k,yy,e in zip(cs,Y,edge)])+.6,.9 if sg>0 else .05,9)
            if sg<0 and dep.max()<.7: continue
            r=max(3,int(dep.max()/1.2)+2); Gw=np.stack([np.stack([(R0+N_*(edge+sg*dep*q*.14)[:,None])[:,0],Y-.0-dep*q,(R0+N_*(edge+sg*dep*q*.14)[:,None])[:,1]],-1) for q in np.linspace(0,1,r)]); M.sheet(Gw,RUBBLE,DOLO*(.74+.26*RR.random((r,m,1))),flip=np.cross(Gw[0,1]-Gw[0,0],Gw[1,0]-Gw[0,0])@(np.array([N_[0,0],0,N_[0,1]])*sg)<0)
        X=R0+N_*D[:,None]; O=R0+N_*(E-.14)[:,None]
        for k in range(3,m-4):
            if RR.random()<.8: d=norm(X[k+1]-X[k]); M.stone([O[k][0],Y[k]-.04,O[k][1]],[d[0],0,d[1]],[-N_[k][0],0,-N_[k][1]],[0,1,0],.3+RR.random()*.4,.24+RR.random()*.12,.08+RR.random()*.14,RUBBLE,DOLO*(.7+RR.random()*.3),.03,.12,(1,1),0,.06,0)
        up=dict(zip(cs.tolist(),E.tolist())); dend=D[-1]; y=Y[-1]; col=int(cs[-1]); out+=[(*(X[k]+N_[k]*.8),Y[k],*N_[k]) for k in range(m)]
    o=np.array(out); print('path',len(o),'points, down to',Y[-1].round(),X[-1].round()); return o[:,:2],o[:,2],o[:,3:]
def cistern(p,n,y,w=6.,l=7.):       # a rock cut cistern: a doorway in the slope, a passage and a plastered room behind it; p = middle of the doorway, n = outward
    n=norm(n); d=np.array([-n[1],n[0]]); q=p-n*.3; T_=4.6; ob=lambda o,w_,l_,y0,y1,t: M.ob(o,d,w_,l_,y0,y1,PLASTER,t,1.) if np.array([-d[1],d[0]])@n>0 else M.ob(o+d*w_,-d,w_,l_,y0,y1,PLASTER,t,1.)
    def cutout(b):
        P_,F=b[0],b[5]; m=P_[F].mean(1); r=m[:,[0,2]]-p; a,o=np.abs(r@d),r@n; k=(a<1.3)&(o>-3.6)&(o<2.6)&(m[:,1]<y+3.6)&(m[:,1]>y-1.6); return (*b[:5],F[~k],b[6])
    for i in range(CUT): M.b[i]=cutout(M.b[i])
    M.wall(q-d*2.4,q+d*2.4,y,3.5,1.,[(1.75,3.05,0,2.1)],('stone','lime'),0,foot=1.5); i0=q-n*.45
    for s_ in(1,-1): a=i0+d*s_*.66; M.face(a-n*T_,n,T_,y-.5,y+2.4,-d*s_,(),'lime',1.,.1,.8); a=p+d*s_*2.1; M.wall(a,a-n*4.4,y,3.4,.6,(),('stone','stone'),0,foot=1.5)
    sl=lambda y_,col,up,a0=-.7,a1=.7,b0=0,b1=T_+.1: M.quad([(i0+d*a0-n*b0)[0],y_,(i0+d*a0-n*b0)[1]],[d[0]*(a1-a0),0,d[1]*(a1-a0)],[-n[0]*(b1-b0),0,-n[1]*(b1-b0)],ROCK,col,2,3,flip=(d[1]*-n[0]-d[0]*-n[1]>0)!=up)
    ob(i0-d*.66-n*T_,1.32,T_+.5,y-.6,y,LIME*.8); sl(y+2.35,ROCKC*.7,False); sl(y+3.35,ROCKC*.95,True,-2.3,2.3,-.1,4.2)
    c0=i0-n*(T_-.05+l/2); R_=np.array([c0-d*w/2-n*l/2,c0+d*w/2-n*l/2,c0+d*w/2+n*l/2,c0-d*w/2+n*l/2]); fy=y-3.6; top=y+2.36
    for k in range(4):
        a,b=R_[k],R_[(k+1)%4]; f=inn(a,b,c0); e=norm(b-a); nn=np.array([e[1],-e[0]])*(1 if f else -1); L=np.hypot(*(b-a)); M.face(a,e,L,fy,top,nn,[(L/2-.66,L/2+.66,y,y+2.35)] if k==2 else (),'lime',1.,.05,.8)
    flat(Polygon(R_),fy,PLASTER,LIME*.7); u,v=R_[1]-R_[0],R_[3]-R_[0]; M.quad([R_[0][0],top,R_[0][1]],[u[0],0,u[1]],[v[0],0,v[1]],ROCK,ROCKC*.7,5,5,flip=u[1]*v[0]-u[0]*v[1]>0)
    for k in range(15): ob(i0-n*(T_+.86+(k+1)*.34)+d*(w/2-1.35),1.3,.36,fy,y-.24*(k+1),LIME*.8)
    ob(i0-n*(T_+.86)-d*.7,w/2+.65,.92,fy,y-.01,LIME*.8); EX['water'].append(dict(p=np.round(R_,2).tolist(),y=round(fy+1.1,2)))
def paths(mt):
    global CUT
    s=walkway(mt,P(680,258),[(48,.05),(-62,.22),(60,.24),(-58,.25),(60,.25),(-58,.25),(60,.25),(-58,.25),(60,.25),(-58,.25),(62,.25),(-60,.25),(62,.25)],G1(P(676,262)))
    wst=walkway(mt,P(812,806),[(-34,.12),(46,.26),(-46,.27),(46,.27),(-46,.27),(60,.27),(-60,.27)],G1(P(812,802)))
    X,Y,N_=walkway(mt,P(320,520),[(20,.12),(-44,.32),(44,.34),(-170,.2)],G1(P(333,518)),1.5)
    CUT=CUT0; k=np.where(np.arange(len(X))>len(X)-112)[0]; k=k[8::13][:8]
    for i in k: cistern(X[i]-N_[i]*1.3,N_[i],Y[i]+.02)
    EX['paths']=dict(snake=np.round(np.column_stack([s[0],s[1]])[::4],1).tolist(),west=np.round(np.column_stack([wst[0],wst[1]])[::4],1).tolist(),water=np.round(np.column_stack([X,Y])[::4],1).tolist())
if __name__=='__main__':
    only=sys.argv[1:] ; mt=mountain(); CUT0=2; paths(mt); rocks()
    casemates(); single(0,pl.SINGLE,4.8); single(0,pl.SINGLE2,4.8); fort(); middle(); lower(); nstairs(); north(); exitway()
    for n in('stores_a','stores_b','stores_c','ring','b7','b7s','b8','b8r','tower31','watergate','b9','s11','s12','s13'): building(n)
    bath(); west(); syn(); doves(); pools(); goods(); life(); lived(); q=M.done(); print('points',len(q['P']),'triangles',len(q['F']),'far',(q['far']>0).sum()); assert np.isfinite(q['P']).all() and np.isfinite(q['N']).all(); [q['T'].__setitem__(q['L']==l,q['T'][q['L']==l]*np.array(t,'f4')) for l,t in((GRAVEL,(.775,.73,.69)),(ROCK,(.88,.85,.84)),(PLASTER,(.94,.91,.86)))]; np.savez('mesh.npz',**q); gz=P(690,280); seeds=[[*map(float,P(600,420)),G1(P(600,420))],[*map(float,P(1150,520)),G1(P(1150,520))],[*map(float,P(250,410)+0),60.],[*map(float,P(690,276)),G1(P(690,276))],[*map(float,P(335,508)),54.],[*map(float,P(170,380)),YM],[*map(float,P(100,398)),YL]]
    for nm,xy in dict(court='600,420',snake='690,275',stores='399,420',palace='224,412',tholos='134,372',lower='100,398',west='975,725',syn='440,662',bath='336,434',pool='1640,750',barracks='690,512',westgate='808,790',cistern='690,700').items(): p=P(*map(float,xy.split(','))); EX['spots'][nm]=[round(float(v),1) for v in p]
    json.dump(EX,open('extra.json','w')); json.dump(dict(**({'area':list(map(float,sys.argv[1].split(',')))} if len(sys.argv)>1 else {}),id='masada',cell=40,gx=-51420.3,gz=11179.534,grid=.25,near=3,base=0,seeds=[[float(v) for v in s] for s in seeds],levels=[[0,.006],[0,.06],[0,.5]]),open('site.json','w'))

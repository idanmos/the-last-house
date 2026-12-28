# The town of Gamla in 66-67 CE as short records: rectangles of masonry (with openings), plain sheets, and placed models.
# Space: x = east, y = metres above the sea, z = -north. A rectangle is o + a*u + b*v, seen from the side of u x v.
import numpy as np, json, pickle
from scipy.ndimage import gaussian_filter
from shapely.geometry import Polygon, LineString, Point
from contourpy import contour_generator
from ground import natural, wall, noise, E0,E1,N0,N1
R=np.random.default_rng(6667)
RUB,ASH,MUD,CITY,LIME,PAVE,FINE,STEP,TIMB,RUIN=range(10)                      # styles of masonry
L_PAVE,L_ASH,L_RUB,L_PLA,L_WOOD,L_CLOTH,L_EARTH,L_CLAY,L_THATCH=range(9)       # layers of texture
c=lambda r,g,b:np.array([r,g,b])/255
BAS,BAS2,FINEB,MUDC,LIMEC,ROOF,DIRT,WOODC=c(104,97,89),c(92,87,82),c(112,106,98),c(168,146,116),c(214,204,184),c(176,154,122),c(148,126,98),c(116,88,62)
rects,quads,inst,boxes=[],[],[],[]
def P3(p,y): return np.array([p[0],y,-p[1]],float)
def rect(o,u,v,w,h,style,tint,open=(),state=0,q=0,inner=0): rects.append(dict(o=np.array(o,float),u=np.array(u,float),v=np.array(v,float),w=round(float(w),3),h=round(float(h),3),style=style,tint=np.array(tint,float),open=[tuple(round(float(q),3) for q in k) for k in open],state=state,q=q,seed=int(R.integers(1<<30)),inner=inner))
def quad(a,b,c_,d,layer,tint,step=.7,state=0,inner=0,two=False):
    quads.append(dict(P=np.array([a,b,c_,d],float),layer=layer,tint=np.array(tint,float),step=step,state=state,inner=inner))
    if two: quads.append(dict(P=np.array([b,a,d,c_],float),layer=layer,tint=np.array(tint,float),step=step,state=state,inner=inner))
def put(model,p,y,yaw=0,s=1,tint=(1,1,1),state=0): inst.append((model,float(p[0]),float(y),-float(p[1]),float(yaw),float(s),*map(float,tint),state))
def box(a,b,th,state=0,top=999.): a,b=np.array(a),np.array(b); m=(a+b)/2; d=b-a; l=np.hypot(*d); boxes.append((m[0],m[1],l/2,th/2,np.arctan2(d[1],d[0]),state,top)) if l>.05 else None
def vary(t,k=.08): return np.array(t)*(1+(R.random()-.5)*2*k)
def face(a,b,y0,y1,style,tint,open=(),state=0,q=0,inner=0):                    # upright face from a to b, looking out to the right of a->b
    a,b=np.array(a,float),np.array(b,float); l=np.hypot(*(b-a))
    if l<.06 or y1-y0<.06: return
    u=(b-a)/l; rect(P3(a,y0),[u[0],0,-u[1]],[0,1,0],l,y1-y0,style,tint,[k for k in open if k[2]<y1-y0-.02 and k[3]>.02],state,q,inner)
def thick(a,b,y0,y1,th,left,right,open=(),state=0,top=None,cap=True,solid=True,ends=(0,0),floor=None,q=3):
    # wall on the centre line a->b; left/right = list of (up to height, style, tint, inner) for its two sides; openings (x0,x1,y0,y1) with heights above y0
    a,b=np.array(a,float),np.array(b,float); d=b-a; l=np.hypot(*d)
    if l<.1: return
    d/=l; n=np.array([d[1],-d[0]])*th/2; floor=y0 if floor is None else floor
    for sd,parts in((1,right),(-1,left)):
        lo=y0
        for hi,style,tint,inner in parts:
            hi=min(hi if hi!=99 else 1e9,y1)
            if hi-lo<.05: continue
            op=[(x0,x1,max(0,k0+y0-lo),k1+y0-lo) for x0,x1,k0,k1 in open if k1+y0>lo+.02 and k0+y0<hi]
            if sd>0: face(a+n,b+n,lo,hi,style,tint,op,state,q,inner)
            else: face(b-n,a-n,lo,hi,style,tint,[(l-x1,l-x0,k0,k1) for x0,x1,k0,k1 in op],state,q,inner)
            lo=hi
    t0=right[-1][2] if right else BAS
    if cap: quad(P3(a+n,y1),P3(b+n,y1),P3(b-n,y1),P3(a-n,y1),L_RUB if top is None else top,np.array(t0)*1.05,1.2,state)
    if ends[0]: face(a-n,a+n,y0,y1,right[0][1],t0,(),state)
    if ends[1]: face(b+n,b-n,y0,y1,right[0][1],t0,(),state)
    doors=[]
    for x0,x1,k0,k1 in open:                                                  # jambs, sill, lintel soffit
        p,q_=a+d*x0,a+d*x1; ya,yb=y0+k0,y0+k1
        rect(P3(p+n,ya),[-2*n[0]/th,0,2*n[1]/th],[0,1,0],th,yb-ya,FINE,vary(FINEB)*.95,(),state); rect(P3(q_-n,ya),[2*n[0]/th,0,-2*n[1]/th],[0,1,0],th,yb-ya,FINE,vary(FINEB)*.95,(),state)
        quad(P3(q_+n,yb),P3(p+n,yb),P3(p-n,yb),P3(q_-n,yb),L_RUB,BAS*.9,.7,state)
        quad(P3(p+n,ya),P3(q_+n,ya),P3(q_-n,ya),P3(p-n,ya),L_PAVE,FINEB,.7,state)
        if k0+y0<floor+.6 and k1-k0>1.4: doors.append((x0,x1))
    if solid and y0<floor+.9:
        x=0
        for x0,x1 in sorted(doors): box(a+d*x,a+d*x0,th,state,y1); x=x1
        box(a+d*x,b,th,state,y1)
# ---- the ground: 0.5 m grid of the town, painted level by level
GX0,GX1,GN0,GN1,GS=-440,215,-265,170,.5; gx=np.arange(GX0,GX1,GS)+GS/2; gn=np.arange(GN0,GN1,GS)+GS/2; GX,GN=np.meshgrid(gx,gn); H=natural(GX,GN); HS=gaussian_filter(natural(GX,GN,False),6/GS); KIND=np.zeros(H.shape,'u1')   # 0 land 1 street 2 court 3 floor 4 steps 5 paved
def paint(poly,fn,kind):
    poly=np.array(poly,float); lo,hi=poly.min(0),poly.max(0); i0,i1=[int(np.clip((q-GX0)/GS,0,len(gx))) for q in(lo[0]-1,hi[0]+2)]; j0,j1=[int(np.clip((q-GN0)/GS,0,len(gn))) for q in(lo[1]-1,hi[1]+2)]
    x,y=GX[j0:j1,i0:i1],GN[j0:j1,i0:i1]; ins=np.zeros(x.shape,bool); k=len(poly)
    for a in range(k):
        p,q=poly[a],poly[(a+1)%k]; cr=(p[1]>y)!=(q[1]>y)
        with np.errstate(all='ignore'): ins^=cr&(x<(q[0]-p[0])*(y-p[1])/(q[1]-p[1])+p[0])
    H[j0:j1,i0:i1][ins]=(fn(x[ins],y[ins]) if callable(fn) else fn); KIND[j0:j1,i0:i1][ins]=kind
def Gat(p): return float(H[int(np.clip((p[1]-GN0)/GS,0,len(gn)-1)),int(np.clip((p[0]-GX0)/GS,0,len(gx)-1))])
ROADS=[]; STAIRS=[]
def road(pts,ys,w,kind=1):            # a strip along a polyline with heights along it
    pts=np.array(pts,float); ys=np.array(ys,float); ROADS.append((pts,ys,w))
    for i in range(len(pts)-1):
        a,b=pts[i],pts[i+1]; d=b-a; l=np.hypot(*d)
        if l<1e-6: continue
        d/=l; n=np.array([-d[1],d[0]])*w/2; paint([a-d*.3-n,b+d*.3-n,b+d*.3+n,a-d*.3+n],lambda x,y,a=a,d=d,l=l,i=i:ys[i]+(ys[i+1]-ys[i])*np.clip(((x-a[0])*d[0]+(y-a[1])*d[1])/l,0,1),kind)
def stairs(a,b,ya,yb,w,tint=BAS,state=0,sides=0,rise=.19,paintit=True):      # steps from a up to b
    a,b=np.array(a,float),np.array(b,float); d=b-a; l=np.hypot(*d); d/=l; n=np.array([d[1],-d[0]]); k=max(1,int(round((yb-ya)/rise))); r=(yb-ya)/k; t=l/k
    for i in range(k):
        p=a+d*t*i; y=ya+r*i; rect(P3(p-n*w/2,y-.05),[n[0],0,-n[1]],[0,1,0],w,r+.05,STEP,vary(tint),(),state); rect(P3(p-n*w/2,y+r),[n[0],0,-n[1]],[d[0],0,-d[1]],w,t+.03,STEP,vary(tint)*1.05,(),state)
    # rects above look down the stairs: u to the right when facing uphill
    if paintit: STAIRS.append((a,b,ya,yb,w)); paint([a-n*w/2,b-n*w/2,b+n*w/2,a+n*w/2],lambda x,y:ya+r*np.clip(np.floor(((x-a[0])*d[0]+(y-a[1])*d[1])/t)+1,0,k),4)
# ---- streets along the contours, one every five metres of height
LEV=np.arange(208,294,5); SW=2.7; cg=contour_generator(gx,gn,HS); curves={}
def tdist(p): q=wall(np.arange(0,291,1.)); d=np.hypot(q[:,0]-p[0],q[:,1]-p[1]); i=d.argmin(); a=wall(i,1)-wall(i,0); return float(((np.array(p)-q[i])*a).sum()),i
town=Polygon([*wall(np.arange(4,262,8),7.5),*wall([262],30),(60,-140),(-60,-178),(-180,-215),(-300,-236),(-392,-232),(-392,-120),(-300,-52),(-200,2),(-100,58),(-30,100)])
for L in LEV:
    best=None
    for line in cg.lines(L):
        g=LineString(line).intersection(town)
        for q in getattr(g,'geoms',[g]):
            if q.geom_type=='LineString' and (best is None or q.length>best.length): best=q
    if best is None or best.length<30: continue
    P=np.array([best.interpolate(t).coords[0] for t in np.arange(0,best.length,1.)]); P=P if P[0,0]>P[-1,0] else P[::-1]; k=8; pad=np.concatenate([2*P[0]-P[k:0:-1],P,2*P[-1]-P[-2:-k-2:-1]]); P=np.stack([gaussian_filter(pad[:,i],4)[k:-k] for i in(0,1)],1); curves[int(L)]=P
exec(open('special.py').read())
def reserved(poly): p=Polygon(poly); return any(p.intersects(q) for q in RES)
rows=sorted(curves); alleyE=np.arange(150,-400,-41)+R.normal(0,4,14); houses=[]; alleys=0
for i,L in enumerate(rows): road(curves[L],np.full(len(curves[L]),L),SW+.3)
def shoot(p,n,nxt):
    ray=LineString([p,p+n*24]); g=ray.intersection(nxt); return None if g.is_empty else np.array((g if g.geom_type=='Point' else min(g.geoms,key=lambda q:q.distance(Point(p)))).coords[0])
def lot(P0,P1,Q0,Q1,y0,y1,kind,fine,rowD,hs,door=True):
    # P = front on the street (P0 east, P1 west), Q = back. y0 street, y1 the ground behind.
    T=.62; f=y0+.12; m0,m1=P0+(Q0-P0)*.5,P1+(Q1-P1)*.5; st=FINE if fine else RUB; tn=vary(FINEB if fine else BAS,.16)*(1+(R.random(3)-.5)*.045); IN=LIME if fine and R.random()<.6 else MUD; it=vary(LIMEC if IN==LIME else MUDC,.08); w=np.hypot(*(P1-P0)); up=y1-y0
    low=2.75; high=max(5.0,min(up+.15,5.9)); fr={'A':high,'B':0,'C':low,'E':low,'G':0,'R':0}[kind]; bk={'A':high,'B':high if R.random()<.55 else low+.2,'C':high,'E':low,'G':0,'R':0}[kind]
    hs[0].append((P0,m0,fr,f,st,tn,IN,it,'c' if kind in'BG' else 'r',P1,m1)); hs[1].append((m0,Q0,bk,f,st,tn,IN,it,'r',m1,Q1)); PAR=.75 if R.random()<.6 else .4
    ext=(99,st,tn,0); inn=(IN,it,1)
    if kind=='R': return
    def win(l,y,p=.7,ww=.5,hh=.65): return [(x-ww/2,x+ww/2,y,y+hh) for x in np.arange(1.3,l-1,2.3)+R.normal(0,.15) if R.random()<p and x+ww/2<l-.5]
    paint([P0,P1,Q1,Q0],f,3 if fr else 2)
    if not fr: paint([m0,m1,Q1,Q0],f,3 if bk else 2)
    dx=w*(.3+.4*R.random()); dw=1.05 if not fine else 1.25
    if kind=='G':                                                             # walled garden with a tree
        thick(P0,P1,y0-.3,y0+1.5,.55,[ext],[ext],[(dx-.55,dx+.55,.35,3)],q=0); thick(Q0,Q1,f-.2,y1+.15,.6,[ext],[(y1,RUIN,tn*.9,0)],q=0); hs[0][-1]=(P0,m0,1.4,f,st,tn,st,tn,'c',P1,m1); hs[1][-1]=(m0,Q0,max(1.4,up-1),f,st,tn,st,tn,'c',m1,Q1); c0=(P0+P1+Q0+Q1)/4; plants.append((int(R.choice([0,0,0,4,7])),*c0,f,.55+.3*R.random())); return
    # front
    closed=R.random()<.5
    if fr:
        o=[(dx-dw/2,dx+dw/2,.38,2.3)] if door else []; o+=[k for k in win(w,1.75,.5,.4,.45) if abs((k[0]+k[1])/2-dx)>1.1]+(win(w,3.7,.75) if fr>4 else [])
        thick(P0,P1,y0-.25,f+fr+PAR,T,[ext],[(f+fr-.25,*inn),(99,st,tn,0)],o,floor=y0)
    else: o=[(dx-.6,dx+.6,.38,2.15)]; thick(P0,P1,y0-.25,y0+2.05+.3*R.random(),.55,[ext],[ext],o,floor=y0); closed=R.random()<.3
    e=(P1-P0)/w; n=np.array([-e[1],e[0]]); yw=np.arctan2(e[1],e[0]); 
    if door: put('door' if not closed else 'doorshut',P0+e*(dx-(dw if fr else 1.2)/2),y0+.13,yw,(dw if fr else 1.2)/1.05)
    if door and closed: box(P0+e*(dx-.6),P0+e*(dx+.6),.2)
    if door: rect(P3(P0+e*(dx+.75)+n*.72,y0-.02),[-e[0],0,e[1]],[0,1,0],1.5,.14,STEP,tn); rect(P3(P0+e*(dx+.75)+n*.72,y0+.12),[-e[0],0,e[1]],[-n[0],0,n[1]],1.5,.45,STEP,tn)
    FRONTS.append((P0,P1,Q0,Q1,e,n,dx,dw if fr else 1.2,y0,f,fr,kind,fine))
    # middle wall and back wall
    dm=w*(.3+.4*R.random()); top=f+max(fr,bk)+(PAR if fr!=bk else 0)
    if fr!=bk or fr:
        o=[(dm-.5,dm+.5,.08,1.95)]; 
        if bk>fr and bk>4: do=w*.5; o+=[(do-.45,do+.45,low+.25,low+2.1)] if fr else win(w,3.4,.8)
        thick(m0,m1,f-.05,f+max(fr,bk)+(PAR if fr!=bk else -.2),.6,[(f+fr-.25,*inn),(99,st,tn,0)] if fr else [ext],[(f+bk-.25,*inn),(99,st,tn,0)],o,floor=f,cap=fr!=bk)
    thick(Q0,Q1,f-.3,max(y1+.1,f+bk+PAR),T,[(f+bk-.25,*inn),(99,st,tn,0)],[(y1-.6,RUB,tn*.6,0),(99,st,tn,0)],win(w,y1-f+1.2,.4) if f+bk>y1+2.4 else [],floor=f)
    # roofs, ceilings, floors between
    rc=vary(ROOF,.12)*(1+(R.random(3)-.5)*.03)
    for a,b,p,q_,h in((P1,P0,m0,m1,fr),(m1,m0,Q0,Q1,bk)):
        if not h: continue
        y=f+h; quad(P3(a,y),P3(p,y) if False else P3(b,y),P3(p,y),P3(q_,y),L_EARTH,rc,.8)
        if R.random()<.0: pass
        for yy in((y-.25,) if h<4 else(y-.25,f+low-.25)): quad(P3(q_,yy),P3(p,yy),P3(b,yy),P3(a,yy),L_THATCH,c(120,98,68),1.2,inner=1)
        if h>4: quad(P3(a,f+low),P3(b,f+low),P3(p,f+low),P3(q_,f+low),L_EARTH,rc*.8,1.5,inner=1)
        l=np.hypot(*(b-a)); nb=max(2,int(l/.75)); d1,d2=(q_-a),(p-b)
        for k in range(nb): u=(k+.5)/nb; s=a+(b-a)*u; t=q_+(p-q_)*u; put('beam',(s+t)/2,(f+low if h>4 else y)-.36,np.arctan2(*(t-s)[::-1]),np.hypot(*(t-s))/4)
        # life on the roof
        cen=lambda u,v:a+(b-a)*u+((q_+(p-q_)*u)-(a+(b-a)*u))*v
        if R.random()<.55: put('roller',cen(.2+.6*R.random(),.3+.4*R.random()),y+.16,R.random()*3)
        if R.random()<.3: put('mat',cen(.3+.4*R.random(),.5),y+.02,yw+R.normal(0,.2),1,vary(c(196,168,116)))
        if R.random()<.35:
            for _ in range(R.integers(1,4)): put(R.choice(['jar','jar2','bowl','basket']),cen(.12+.12*R.random(),.2+.6*R.random()),y,R.random()*6,.85+.3*R.random(),vary(c(176,120,84),.15))
        if R.random()<.14: put('booth',cen(.5,.5),y,yw)
    if fr and bk and fr<bk or kind=='B': put('ladder',m0+(m1-m0)*(.14 if dm>w/2 else .86)+n*.75,f+(fr or 0)*(kind!='B'),yw,1)
    # inside and in the court
    room=lambda u,v:P0+(P1-P0)*u+(Q0-P0)*(v*(1-u))+(Q1-P1)*(v*u)
    if kind=='B':
        put('tabun',room(.14,.38),f,0,1); put('jar',room(.86,.12),f,1,1,vary(c(176,120,84))); put('jar2',room(.82,.2),f,2,1,vary(c(160,108,78)))
        if R.random()<.5: put('mill',room(.6,.36),f,R.random()*3)
        if R.random()<.35: plants.append((int(R.choice([7,0])),*room(.75,.3),f,.4))
        if R.random()<.4: put('wood',room(.5,.44),f,yw)
    if not closed or kind=='B':
        for _ in range(R.integers(2,6)): put(R.choice(['jar','jar2','bowl','basket']),room(.12+.76*R.random(),R.choice([.62,.9])),f,R.random()*6,.8+.4*R.random(),vary(c(176,120,84),.18))
        if R.random()<.5: put('mat',room(.5,.72),f+.02,yw,1,vary(c(190,160,110)))
        if R.random()<.3: put('mill',room(.7,.7),f,R.random()*3)
    houses.append((*((P0+P1+Q0+Q1)/4),f,kind,int(fine),P0.tolist(),P1.tolist(),Q0.tolist(),Q1.tolist()))
plants=[]; FRONTS=[]
for i,L in enumerate(rows[:-1] + rows[-1:]):
    C=curves[L]; nxt=curves.get(L+5); T_=np.gradient(C,axis=0); T_/=np.linalg.norm(T_,axis=1,keepdims=True); NR=np.stack([T_[:,1],-T_[:,0]],1); line=LineString(nxt) if nxt is not None else None; a=1.; prev=None; alley=[k+R.normal(0,2) for k in alleyE]
    hs=None; pend=None
    def boundary(A,B,m,isstair=False):      # the wall between two plots: A east of it, B west of it, each a [front, back] record or None
        for z in(0,1):
            qa,qb=A and A[z],B and B[z]; k=qa or qb
            if not k: continue
            p,q=(qb[0],qb[1]) if qb else (qa[9],qa[10]); f=min(x[3] for x in(qa,qb) if x); ha,hb=(qa[2] if qa else 0),(qb[2] if qb else 0); h=max(ha,hb)
            if h<.3: h=1.7 if (qa and qa[8]=='c') or (qb and qb[8]=='c') else 0
            if h<.3: continue
            par=.7 if h>2.2 and ha!=hb else(.5 if h>2.2 else 0); side=lambda r:([(r[3]+r[2]-.25,r[6],r[7],1)] if r and r[2]>2.2 else [])+[(99,(r or k)[4],(r or k)[5],0)]
            e=(q-p)/max(np.hypot(*(q-p)),1e-6)*.295; p,q=(p-e,q) if z==0 else (p,q+e); thick(p,q,f-.3-(1.2 if not(qa and qb) else 0),f+h+par,.6,side(qb),side(qa),ends=(z==0,z==1),floor=f-2)
    last=None
    while a<len(C)-8:
        W=R.uniform(6.2,10.5); j0=int(a); xE=C[j0,0]; near=[k for k in alley if 0<=xE-k<W]
        if near and prev!='alley':
            # steps between the houses up to the next street
            q=shoot(C[j0]+NR[j0]*(SW/2),NR[j0],line) if line is not None else None
            if last: boundary(last,None,0); last=None
            if q is not None:
                p=C[j0]+T_[j0]*1.1+NR[j0]*(SW/2-.2); jj=min(j0+1,len(C)-1); q2=q+T_[j0]*1.1-NR[j0]*(SW/2-.2); D=np.hypot(*(q2-p))
                if D>3.2 and not reserved([p,q2,q2+T_[j0]*1.5,p+T_[j0]*1.5]): stairs(p,q2,L,L+5,2.0,vary(BAS,.1),rise=.2 if D>6 else .25); alleys+=1
            a+=2.4; prev='alley'; continue
        j1=min(int(a+W),len(C)-1); P0,P1=C[j0]+NR[j0]*SW/2,C[j1]+NR[j1]*SW/2; Q=[]
        for p,n in((P0,NR[j0]),(P1,NR[j1])):
            q=shoot(p,n,line) if line is not None else p+n*(9+SW/2); q=q if q is not None else p+n*(8+SW/2); d=np.hypot(*(q-p))-SW/2; Q.append(p+n*min(d,11))
        Q0,Q1=Q; D=(np.hypot(*(Q0-P0))+np.hypot(*(Q1-P1)))/2; poly=[P0,P1,Q1,Q0]; cen=(P0+P1+Q0+Q1)/4; t,_=tdist(cen); y1=L+5 if D<10.9 else L+3.5+0*D
        ok=Polygon(poly).is_valid and D>4.6 and np.hypot(*(Q1-Q0))>3 and np.hypot(*(P1-P0))>3.5 and not reserved(poly)
        if line is None: y1=float(HS[int((cen[1]-GN0)/GS),int((cen[0]-GX0)/GS)])+3
        fine=cen[0]<-165 and 218<=L<=248; ruin=L>=268 and 44<t<118; far=np.clip((-250-cen[0])/140,0,1)
        if not ok or R.random()<.05+.35*far*(not fine)+(.3 if L<213 else 0)+(.12 if L>=288 else 0):
            if last: boundary(last,None,0); last=None
            if ok and R.random()<.55 and not ruin: hs=[[],[]]; lot(P0,P1,Q0,Q1,L,y1,'G',False,D,hs); boundary(None,[hs[0][0],hs[1][0]],0); last=[hs[0][0],hs[1][0]]
            elif ok:
                for _ in range(2): plants.append((int(R.choice([0,1,3,5])),*(P0+(Q1-P0)*R.random()),None,.6+.4*R.random()))
            a+=W; prev='gap'; continue
        if ruin:
            if last: boundary(last,None,0); last=None
            f=L+.1; paint(poly,lambda x,y:f+.25*noise(x,y,1.6,9),2); tn=vary(BAS)*.95; m0,m1=(P0+Q0)/2,(P1+Q1)/2
            for p,q,h in((P0,P1,1.1),(m0,m1,1.5),(Q0,Q1,3.2),(P0,m0,1.3),(m0,Q0,2.4),(P1,m1,1.2),(m1,Q1,2.2)):
                l=np.hypot(*(q-p)); k=max(1,int(l/1.6))
                for z in range(k):
                    if R.random()<.18: continue
                    hh=h*(.35+.75*R.random()); thick(p+(q-p)*z/k,p+(q-p)*(z+1)/k,f-.3,f+hh,.62,[(99,RUB,tn,0)],[(99,RUB,tn,0)],ends=(1,1),q=0)
            for _ in range(9): put('stone',P0+(P1-P0)*R.random()+(Q0-P0)*R.random(),f,R.random()*6,.5+.9*R.random(),vary(BAS,.15))
            plants.append((3,*cen,None,.9)); a+=W; prev='ruin'; continue
        kind=R.choice(['A','B','C','E'],p=[.24,.3,.36,.10] if D>7.4 else [.45,.05,.4,.1]); hs=[[],[]]; lot(P0,P1,Q0,Q1,L,y1,kind,fine,D,hs); me=[hs[0][0],hs[1][0]]
        boundary(last,me,0); last=me; a=j1; prev='house'
    if last: boundary(last,None,0)
special()
exec(open('citywall.py').read())
def held(p,q,y,o,out):      # edge p->q at street height y; o = outward direction; samples the ground just outside
    g=min(Gat(p+o*.55),Gat(q+o*.55),Gat((p+q)/2+o*.55)); G=max(Gat(p+o*.55),Gat(q+o*.55),Gat((p+q)/2+o*.55)); k=np.hypot(*(q-p))
    if k<.15 or KIND[int(np.clip(((p+q)[1]/2+o[1]*.55-GN0)/GS,0,len(gn)-1)),int(np.clip(((p+q)[0]/2+o[0]*.55-GX0)/GS,0,len(gx)-1))]==3: return
    if y-g>.5: face(*((p+o*.08,q+o*.08) if out else (q+o*.08,p+o*.08)),g-.5,y+.02,RUB,vary(BAS)); quad(*[P3(z,y+.02) for z in((p-o*.25,p+o*.1,q+o*.1,q-o*.25) if out else (q-o*.25,q+o*.1,p+o*.1,p-o*.25))],L_RUB,BAS*1.05,1.2)
    if G-y>.5: face(*((q+o*.1,p+o*.1) if out else (p+o*.1,q+o*.1)),y-.3,G+.1,RUB,vary(BAS)); quad(*[P3(z,G+.1) for z in((p+o*.1,p+o*.6,q+o*.6,q+o*.1) if out else (q+o*.1,q+o*.6,p+o*.6,p+o*.1))],L_RUB,BAS*1.05,1.2)
for pts,ys,w in ROADS:
    k=max(1,int(2.4/max(.5,np.hypot(*(pts[1]-pts[0]))))); idx=list(range(0,len(pts)-1,k))+[len(pts)-1]; p_,y_=pts[idx],ys[idx]; T=np.gradient(p_,axis=0); T/=np.maximum(np.linalg.norm(T,axis=1,keepdims=True),1e-6); N_=np.stack([-T[:,1],T[:,0]],1)
    for i in range(len(p_)-1):
        m=(p_[i]+p_[i+1])/2; y=(y_[i]+y_[i+1])/2
        if abs(Gat(m)-y)>.2: continue
        for sg in(1,-1): held(p_[i]+N_[i]*sg*w/2,p_[i+1]+N_[i+1]*sg*w/2,y,(N_[i]+N_[i+1])/2*sg,sg<0)
for a,b,ya,yb,w in STAIRS:
    d=(b-a)/np.hypot(*(b-a)); nn=np.array([d[1],-d[0]]); k=max(1,int(np.hypot(*(b-a))/1.4))
    for i in range(k):
        for sg in(1,-1): held(a+(b-a)*i/k+nn*sg*w/2,a+(b-a)*(i+1)/k+nn*sg*w/2,ya+(yb-ya)*(i+1)/k,nn*sg,sg>0)
for pts,ys,w in ROADS:
    k=max(1,int(4/max(.5,np.hypot(*(pts[1]-pts[0]))))); idx=list(range(0,len(pts)-1,k))+[len(pts)-1]; pts,ys=pts[idx],ys[idx]; T=np.gradient(pts,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); N_=np.stack([-T[:,1],T[:,0]],1)*w/2
    for i in range(len(pts)-1):
        m=(pts[i]+pts[i+1])/2; y=(ys[i]+ys[i+1])/2
        if abs(Gat(m)-y)>.12 or KIND[int(np.clip((m[1]-GN0)/GS,0,len(gn)-1)),int(np.clip((m[0]-GX0)/GS,0,len(gx)-1))] not in(1,5): continue
        q=[P3(pts[i]-N_[i],ys[i]),P3(pts[i+1]-N_[i+1],ys[i+1]),P3(pts[i+1]+N_[i+1],ys[i+1]),P3(pts[i]+N_[i],ys[i])]; quad(*q,L_EARTH,vary(DIRT,.04),.7)
exec(open('life.py').read())
exec(open('finds.py').read())
exec(open('retain.py').read())
pickle.dump(dict(PEOPLE=PEOPLE,OUT=OUT,ROADS=ROADS,RAMP=RAMP,water=water,rects=rects,quads=quads,inst=inst,boxes=boxes,plants=plants,houses=houses,H=H.astype('f4'),KIND=KIND,KIT=KIT,grid=(GX0,GN0,GS)),open('town.pkl','wb'))
print('houses',len(houses),'alleys',alleys,'rects',len(rects),'quads',len(quads),'inst',len(inst),'boxes',len(boxes),'wall m2',int(sum(r['w']*r['h'] for r in rects)),'plants',len(plants))
if __name__=='__main__':
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt; from matplotlib.colors import LightSource
    f,ax=plt.subplots(figsize=(20,13.5)); ax.imshow(LightSource(315,45).hillshade(H[::-1],dx=.5,dy=.5),cmap='gray',extent=[GX0,GX1,GN0,GN1]); ax.imshow(np.ma.masked_equal(KIND,0)[::-1],cmap='tab10',alpha=.35,extent=[GX0,GX1,GN0,GN1]); w=wall(np.arange(0,291)); ax.plot(w[:,0],w[:,1],'r',lw=2); plt.tight_layout(); plt.savefig('town.png',dpi=60)

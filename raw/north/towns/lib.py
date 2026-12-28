# A town as short records: rectangles of masonry (with openings), plain sheets, placed models, colliders and a painted 0.5 m ground.
# After the builder of Gamla (gamla/build/gen.py), made general: a town file sets C (its frame and colours) and calls these parts.
# Space: x = east, y = metres above the sea, z = -north. A rectangle is o + a*u + b*v, seen from the side of u x v.
# state = in which states of the town a part stands: 0 always, otherwise a sum of 1 (peace), 2 and 4.
import numpy as np, pickle
from shapely.geometry import Polygon, LineString, Point
from scipy.ndimage import gaussian_filter, map_coordinates
RUB,ASH,MUD,CITY,LIME,PAVE,FINE,STEP,TIMB,RUIN=range(10)
L_PAVE,L_ASH,L_RUB,L_PLA,L_WOOD,L_CLOTH,L_EARTH,L_CLAY,L_THATCH=range(9)
c=lambda r,g,b:np.array([r,g,b])/255
class T: pass                                                                   # colours of the town, set by the town file
T.stone,T.fine,T.mud,T.lime,T.roof,T.dirt,T.wood,T.pot=c(196,184,160),c(208,198,176),c(172,150,118),c(218,208,188),c(180,158,126),c(150,128,98),c(116,88,62),c(176,120,84); T.coat=.22
R=np.random.default_rng(67); rects,quads,inst,boxes,plants,houses,ROADS,STAIRS,water,RES=[],[],[],[],[],[],[],[],[],[]; KIT={}
def P3(p,y): return np.array([p[0],y,-p[1]],float)
def vary(t,k=.08): return np.array(t)*(1+(R.random()-.5)*2*k)
def rect(o,u,v,w,h,style,tint,open=(),state=0,q=0,inner=0): rects.append(dict(o=np.array(o,float),u=np.array(u,float),v=np.array(v,float),w=round(float(w),3),h=round(float(h),3),style=style,tint=np.array(tint,float),open=[tuple(round(float(x),3) for x in k) for k in open],state=state,q=q,seed=int(R.integers(1<<30)),inner=inner))
def quad(a,b,c_,d,layer,tint,step=.7,state=0,inner=0,two=False):
    quads.append(dict(P=np.array([a,b,c_,d],float),layer=layer,tint=np.array(tint,float),step=step,state=state,inner=inner))
    if two: quads.append(dict(P=np.array([b,a,d,c_],float),layer=layer,tint=np.array(tint,float),step=step,state=state,inner=inner))
def put(model,p,y,yaw=0,s=1,tint=(1,1,1),state=0): inst.append((model,float(p[0]),float(y),-float(p[1]),float(yaw),float(s),*map(float,tint),state))
def box(a,b,th,state=0,top=999.):
    a,b=np.array(a,float),np.array(b,float); m=(a+b)/2; d=b-a; l=np.hypot(*d)
    if l>.05: boxes.append((m[0],m[1],l/2,th/2,np.arctan2(d[1],d[0]),state,top))
def face(a,b,y0,y1,style,tint,open=(),state=0,q=0,inner=0):                     # upright face from a to b, looking out to the right of a->b
    a,b=np.array(a,float),np.array(b,float); l=np.hypot(*(b-a))
    if l<.06 or y1-y0<.06: return
    u=(b-a)/l; rect(P3(a,y0),[u[0],0,-u[1]],[0,1,0],l,y1-y0,style,tint,[k for k in open if k[2]<y1-y0-.02 and k[3]>.02],state,q,inner)
def flat(p,u,n,w,h,y,style,tint,state=0,inner=0): rect(P3(p,y),[u[0],0,-u[1]],[n[0],0,-n[1]],w,h,style,tint,(),state,0,inner)   # paved rectangle, n to the left of u
def slab(a,b,d,e,y,layer,tint,step=.8,down=None,**k):                           # flat sheet by its four corners, with an optional underside
    A=np.array([a,b,d,e],float); ar=sum(A[i][0]*A[(i+1)%4][1]-A[(i+1)%4][0]*A[i][1] for i in range(4)); A=A if ar>0 else A[::-1]
    quad(*[P3(p,y) for p in A],layer,tint,step,**k)
    if down is not None: quad(*[P3(p,y-.22) for p in A[::-1]],down,c(120,98,68) if down==L_THATCH else tint,1.,**{**k,'inner':1})
def thick(a,b,y0,y1,th,left,right,open=(),state=0,cap=True,solid=True,ends=(0,0),floor=None,q=3,sill=True):
    # wall on the centre line a->b; left/right = list of (up to height, style, tint, inner) for its two sides; openings (x0,x1,y0,y1) with heights above y0
    a,b=np.array(a,float),np.array(b,float); d=b-a; l=np.hypot(*d)
    if l<.1: return
    d/=l; n=np.array([d[1],-d[0]])*th/2; floor=y0 if floor is None else floor
    for sd,parts in((1,right),(-1,left)):
        lo=y0
        for hi,style,tint,inner in parts:
            hi=min(hi if hi!=9e3 else 1e9,y1)
            if hi-lo<.05: continue
            op=[(x0,x1,max(0,k0+y0-lo),k1+y0-lo) for x0,x1,k0,k1 in open if k1+y0>lo+.02 and k0+y0<hi]
            if sd>0: face(a+n,b+n,lo,hi,style,tint,op,state,q,inner)
            else: face(b-n,a-n,lo,hi,style,tint,[(l-x1,l-x0,k0,k1) for x0,x1,k0,k1 in op],state,q,inner)
            lo=hi
    t0,s0=right[-1][2],right[-1][1]
    if cap: quad(P3(a+n,y1),P3(b+n,y1),P3(b-n,y1),P3(a-n,y1),L_PLA if s0 in(MUD,LIME) else L_RUB,np.array(t0)*1.03,1.2,state)
    if ends[0]: face(a-n,a+n,y0,y1,s0,t0,(),state)
    if ends[1]: face(b+n,b-n,y0,y1,s0,t0,(),state)
    doors=[]
    for x0,x1,k0,k1 in open:                                                    # jambs, soffit, sill
        p,q_=a+d*x0,a+d*x1; ya,yb=y0+k0,min(y0+k1,y1); u=n/th*2
        rect(P3(p+n,ya),[-u[0],0,u[1]],[0,1,0],th,yb-ya,FINE,vary(T.fine)*.95,(),state); rect(P3(q_-n,ya),[u[0],0,-u[1]],[0,1,0],th,yb-ya,FINE,vary(T.fine)*.95,(),state)
        if y0+k1<y1-.02: quad(P3(q_+n,yb),P3(p+n,yb),P3(p-n,yb),P3(q_-n,yb),L_RUB,T.stone*.9,.7,state)
        if sill: quad(P3(p+n,ya),P3(q_+n,ya),P3(q_-n,ya),P3(p-n,ya),L_PAVE,T.fine,.7,state)
        if k0+y0<floor+.6 and k1-k0>1.4: doors.append((x0,x1))
    if solid:
        x=0
        for x0,x1 in sorted(doors): box(a+d*x,a+d*x0,th,state,y1); x=x1
        box(a+d*x,b,th,state,y1)
# ---- the ground
def ground(natural,e0,e1,n0,n1,gs=.5,seed=5):
    global GX0,GX1,GN0,GN1,GS,gx,gn,GX,GN,H,HS,KIND,nat
    GX0,GX1,GN0,GN1,GS=e0,e1,n0,n1,gs; gx=np.arange(GX0,GX1,GS)+GS/2; gn=np.arange(GN0,GN1,GS)+GS/2; GX,GN=np.meshgrid(gx,gn); h=natural(GX,GN); HS=gaussian_filter(h,5/GS)
    g=np.random.default_rng(seed); no=lambda cell:map_coordinates(g.random((128,128))*2-1,[GN/cell%128,GX/cell%128],order=3,mode='grid-wrap')
    edge=np.clip(np.minimum(np.minimum(GX-GX0,GX1-GX),np.minimum(GN-GN0,GN1-GN))/12,0,1); H=h+(no(13)*.35+no(4.5)*.14+no(1.9)*.05)*edge; KIND=np.zeros(H.shape,'u1')        # 0 land 1 street 2 court 3 floor 4 steps 5 paved 6 trodden earth
    return H
def smooth(p): return float(map_coordinates(HS,[[(p[1]-GN0)/GS-.5],[(p[0]-GX0)/GS-.5]],order=1,mode='nearest')[0])
def _ij(p): return int(np.clip((p[1]-GN0)/GS,0,len(gn)-1)),int(np.clip((p[0]-GX0)/GS,0,len(gx)-1))
def Gat(p): return float(H[_ij(p)])
def Kat(p): return int(KIND[_ij(p)])
def paint(poly,fn,kind):
    poly=np.array(poly,float); lo,hi=poly.min(0),poly.max(0); i0,i1=[int(np.clip((q-GX0)/GS,0,len(gx))) for q in(lo[0]-1,hi[0]+2)]; j0,j1=[int(np.clip((q-GN0)/GS,0,len(gn))) for q in(lo[1]-1,hi[1]+2)]
    x,y=GX[j0:j1,i0:i1],GN[j0:j1,i0:i1]; ins=np.zeros(x.shape,bool); k=len(poly)
    for a in range(k):
        p,q=poly[a],poly[(a+1)%k]; cr=(p[1]>y)!=(q[1]>y)
        with np.errstate(all='ignore'): ins^=cr&(x<(q[0]-p[0])*(y-p[1])/(q[1]-p[1])+p[0])
    if fn is not None: H[j0:j1,i0:i1][ins]=(fn(x[ins],y[ins]) if callable(fn) else fn)
    KIND[j0:j1,i0:i1][ins]=kind
def road(pts,ys,w,kind=1,layer=None,tint=None):
    pts=np.array(pts,float); ys=np.array(ys,float); ROADS.append((pts,ys,w,layer,tint))
    for i in range(len(pts)-1):
        a,b=pts[i],pts[i+1]; d=b-a; l=np.hypot(*d)
        if l<1e-6: continue
        d/=l; n=np.array([-d[1],d[0]])*w/2; paint([a-d*.3-n,b+d*.3-n,b+d*.3+n,a-d*.3+n],lambda x,y,a=a,d=d,l=l,i=i:ys[i]+(ys[i+1]-ys[i])*np.clip(((x-a[0])*d[0]+(y-a[1])*d[1])/l,0,1),kind)
def stairs(a,b,ya,yb,w,tint=None,state=0,rise=.19,paintit=True,free=False):     # steps from a up to b; free = a built flight with its own side walls down to the ground
    a,b=np.array(a,float),np.array(b,float); d=b-a; l=np.hypot(*d); d/=l; n=np.array([d[1],-d[0]]); k=max(1,int(round((yb-ya)/rise))); r=(yb-ya)/k; t=l/k; tint=T.stone if tint is None else tint
    for i in range(k):
        p=a+d*t*i; y=ya+r*i; rect(P3(p-n*w/2,y-.05),[n[0],0,-n[1]],[0,1,0],w,r+.05,STEP,vary(tint),(),state); rect(P3(p-n*w/2,y+r),[n[0],0,-n[1]],[d[0],0,-d[1]],w,t+.03,STEP,vary(tint)*1.05,(),state)
        if free:
            g=min(Gat(p+n*(w/2+.3)),Gat(p-n*(w/2+.3)),y)-.4; face(p-n*w/2+d*t,p-n*w/2,g,y+r-.01,RUB,tint,(),state) ; face(p+n*w/2,p+n*w/2+d*t,g,y+r-.01,RUB,tint,(),state)
            for s in(-1,1): box(p+n*s*w/2,p+n*s*w/2+d*t,.12,state,y+r)
    if free: e=b; face(e+n*w/2,e-n*w/2,ya-.5,yb,RUB,tint,(),state)
    if paintit: STAIRS.append((a,b,ya,yb,w)); paint([a-n*w/2,b-n*w/2,b+n*w/2,a+n*w/2],lambda x,y:ya+r*np.clip(np.floor(((x-a[0])*d[0]+(y-a[1])*d[1])/t)+1,0,k),4)
# ---- houses. P = front on the street, Q = back, inside on the right of P0->P1. y0 street, y1 the ground behind
EXT=9e3
FRONTS=[]
def lot(P0,P1,Q0,Q1,y0,y1,kind,fine,hs,door=True):
    Th=.6; f=y0+.12; D=(np.hypot(*(Q0-P0))+np.hypot(*(Q1-P1)))/2; mf=.5 if kind in'AEG' else 1-min(.62,4.9/D) if kind in'BC' else min(.62,4.9/D); m0,m1=P0+(Q0-P0)*mf,P1+(Q1-P1)*mf
    coat=not fine and R.random()<T.coat; st=FINE if fine else MUD if coat else RUB; tn=vary(T.fine if fine else (T.mud*1.06 if R.random()<.6 else T.lime*.94) if coat else T.stone,.09)*(1+(R.random(3)-.5)*.045); IN=LIME if R.random()<(.8 if fine else .35) else MUD; it=vary(T.lime if IN==LIME else T.mud,.07); w=np.hypot(*(P1-P0)); up=y1-y0
    low=2.7+.25*R.random(); high=max(4.9,min(up+.15,5.8)); fr={'A':low if R.random()<.5 else high,'B':0,'C':0,'E':low,'F':low,'G':0}[kind]; bk={'A':high,'B':high,'C':low+.25,'E':low,'F':0,'G':0}[kind]; base=min(f,y1)-.6
    hs[0].append((P0,m0,fr,f,st,tn,IN,it,'c' if not fr else 'r',P1,m1,f-.3,0)); hs[1].append((m0,Q0,bk,f,st,tn,IN,it,'c' if not bk else 'r',m1,Q1,base,y1)); PAR=.75 if R.random()<.45 else .42
    ext=(EXT,st,tn,0); inn=(IN,it,1); bare=(EXT,RUB,vary(T.stone,.07),0)
    def win(l,y,p=.7,ww=.45,hh=.6): return [(x-ww/2,x+ww/2,y,y+hh) for x in np.arange(1.3,l-1,2.3)+R.normal(0,.15) if R.random()<p and x+ww/2<l-.5]
    paint([P0,P1,Q1,Q0],f,3 if fr else 2)
    if not fr: paint([m0,m1,Q1,Q0],f,3 if bk else 2)
    elif not bk: paint([m0,m1,Q1,Q0],f,2)
    dx=w*(.3+.4*R.random()); dw=1.05 if not fine else 1.25; e=(P1-P0)/w; n=np.array([-e[1],e[0]]); yw=np.arctan2(e[1],e[0]); lowF=min(y0,Gat(P0+n*.6),Gat(P1+n*.6))-.3
    if kind=='G':                                                               # walled garden with trees
        thick(P0,P1,lowF,y0+1.5,.55,[bare],[bare],[(dx-.55,dx+.55,y0+.12-lowF,3+y0-lowF)],q=0,floor=y0); thick(Q0,Q1,base,max(y1+.35,f+1.),.55,[bare],[bare],q=0,floor=f-2)
        hs[0][-1]=(P0,m0,1.4,f,RUB,bare[2],RUB,bare[2],'c',P1,m1,f-.3,0); hs[1][-1]=(m0,Q0,1.2,f,RUB,bare[2],RUB,bare[2],'c',m1,Q1,base,y1); paint([P0,P1,Q1,Q0],f,6); cen=(P0+P1+Q0+Q1)/4
        for _ in range(1+(w*D>90)): plants.append((int(R.choice([0,0,4,7,1])),*(cen+(P1-P0)*R.uniform(-.25,.25)+(Q0-P0)*R.uniform(-.2,.2)),f,.55+.35*R.random()))
        return
    closed=R.random()<.5
    if fr:
        o=[(dx-dw/2,dx+dw/2,.38,2.3)] if door else []; o+=[k for k in win(w,1.75,.5,.4,.45) if abs((k[0]+k[1])/2-dx)>1.1]+(win(w,3.7,.75) if fr>4 else []); o=[(a,b,p+y0-.25-lowF,q+y0-.25-lowF) for a,b,p,q in o]
        thick(P0,P1,lowF,f+fr+PAR,Th,[ext],[(f+fr-.25,*inn),ext],o,floor=y0)
    else: thick(P0,P1,lowF,y0+2.0+.35*R.random(),.5,[ext],[ext],[(dx-.6,dx+.6,y0+.13-lowF,y0+1.9-lowF)],floor=y0); closed=R.random()<.25
    FRONTS.append((P0,P1,Q0,Q1,e,n,dx,dw if fr else 1.2,y0,f,fr,kind,fine))
    if door:
        put('door' if not closed else 'doorshut',P0+e*(dx-(dw if fr else 1.2)/2),y0+.13,yw,(dw if fr else 1.2)/1.05)
        if closed: box(P0+e*(dx-.6),P0+e*(dx+.6),.2,0,y0+2.3)
        if R.random()<.55 and dx+2.4<w: s=P0+e*(dx+.75)+n*.72; rect(P3(s,y0-.12),[-e[0],0,e[1]],[0,1,0],1.5,.5,STEP,tn); rect(P3(s,y0+.38),[-e[0],0,e[1]],[-n[0],0,n[1]],1.5,.42,STEP,tn); quads.append(dict(P=np.array([P3(s,y0-.1),P3(s-n*.42,y0-.1),P3(s-n*.42,y0+.38),P3(s,y0+.38)]),layer=L_RUB,tint=tn,step=.5,state=0,inner=0)); s2=s-e*1.5; quads.append(dict(P=np.array([P3(s2-n*.42,y0-.1),P3(s2,y0-.1),P3(s2,y0+.38),P3(s2-n*.42,y0+.38)]),layer=L_RUB,tint=tn,step=.5,state=0,inner=0))    # a bench beside the door
    dm=w*(.3+.4*R.random())                                                     # middle wall, back wall
    o=[(dm-.5,dm+.5,.17,2.05)]
    if bk>4 and fr<4: do=w*(.75 if dm<w/2 else .25); o+=[(do-.45,do+.45,low+.35,low+2.2)] if fr else win(w,3.4,.8)
    if not fr: o+=[k for k in win(w,1.7,.5,.4,.45) if abs((k[0]+k[1])/2-dm)>1.1]
    mt=f+max(fr,bk)+(PAR if fr!=bk else -.2); thick(m0,m1,f-.12,mt,.55,[(f+fr-.25,*inn),ext] if fr else [ext],[(f+bk-.25,*inn),ext] if bk else [ext],o,floor=f,cap=fr!=bk)
    if bk: thick(Q0,Q1,base,max(y1+.15,f+bk+PAR),Th,[(f+bk-.25,*inn),ext],[(y1-.3,RUB,tn*.6,0),ext] if y1>f else [ext],[(a,b,p+f-base,q+f-base) for a,b,p,q in win(w,max(1.7,y1-f+1.2),.45) if f+q<f+bk-.4],floor=f) if False else thick(Q0,Q1,base,max(y1+.15,f+bk+PAR),Th,[(f+bk-.25,*inn),ext],[ext],[(a,b,p+f-base,q+f-base) for a,b,p,q in win(w,max(1.7,y1-f+1.2),.45) if q<bk-.4],floor=f-3)
    else: thick(Q0,Q1,base,max(y1+.35,f+1.9),.5,[ext],[ext],floor=f-3)
    rc=vary(T.roof,.09)*(1+(R.random(3)-.5)*.03)                                # roofs, ceilings, upper floors, beams
    for a,b,p,q_,h in((P1,P0,m0,m1,fr),(m1,m0,Q0,Q1,bk)):
        if not h: continue
        y=f+h; quad(P3(a,y),P3(b,y),P3(p,y),P3(q_,y),L_EARTH,rc,.8)
        for yy in((y-.25,) if h<4 else(y-.25,f+low-.25)): quad(P3(q_,yy),P3(p,yy),P3(b,yy),P3(a,yy),L_THATCH,c(120,98,68),1.2,inner=1)
        if h>4: quad(P3(a,f+low),P3(b,f+low),P3(p,f+low),P3(q_,f+low),L_EARTH,rc*.8,1.5,inner=1)
        l=np.hypot(*(b-a)); nb=max(2,int(l/.8)); cen=lambda u,v:a+(b-a)*u+((q_+(p-q_)*u)-(a+(b-a)*u))*v
        for k in range(nb): u=(k+.5)/nb; s=a+(b-a)*u; t=q_+(p-q_)*u; put('beam',(s+t)/2,(f+low if h>4 else y)-.36,np.arctan2(*(t-s)[::-1]),np.hypot(*(t-s))/4)
        if R.random()<.6: put('roller',cen(.2+.6*R.random(),.3+.4*R.random()),y+.16,R.random()*3)
        if R.random()<.3: put('mat',cen(.3+.4*R.random(),.5),y+.02,yw+R.normal(0,.2),1,vary(c(196,168,116)))
        if R.random()<.4:
            for _ in range(R.integers(1,4)): put(R.choice(['jar','jar2','bowl','basket']),cen(.12+.12*R.random(),.2+.6*R.random()),y,R.random()*6,.85+.3*R.random(),vary(T.pot,.15))
        if R.random()<.14: put('booth',cen(.5,.5),y,yw)
    if not fr: put('ladder',m0+(m1-m0)*(.14 if dm>w/2 else .86)+n*.75,f,yw,1)
    elif fr<bk: put('ladder',m0+(m1-m0)*(.14 if dm>w/2 else .86)+n*.75,f+fr,yw,1)
    room=lambda u,v:P0+(P1-P0)*u+(Q0-P0)*(v*(1-u))+(Q1-P1)*(v*u)
    if not fr or not bk:                                                        # what stands in the court
        cv=(lambda t:.08+t*(mf-.16)) if not fr else (lambda t:mf+.06+t*(1-mf-.12)); put('tabun',room(.13,cv(.75)),f,0,1); put('jar',room(.88,cv(.15)),f,1,1,vary(T.pot)); put('jar2',room(.84,cv(.32)),f,2,1,vary(T.pot))
        if R.random()<.5: put('mill',room(.62,cv(.7)),f,R.random()*3)
        if R.random()<.45 and mf*D>4.4: plants.append((int(R.choice([7,0,4])),*room(.72,cv(.45)),f,.42))
        if R.random()<.5: put('wood',room(.45,cv(.9)),f,yw)
        if R.random()<.35: put('basket',room(.3,cv(.3)),f,1,1.1)
    rv=[.25] if fr and not bk else [mf+(1-mf)*.4,mf+(1-mf)*.8] if not fr else [.2,.75]
    for _ in range(R.integers(2,6)): put(R.choice(['jar','jar2','bowl','basket']),room(.1+.8*R.random(),R.choice(rv)),f,R.random()*6,.8+.4*R.random(),vary(T.pot,.18))
    if R.random()<.6: put('mat',room(.5,rv[-1]),f+.02,yw,1,vary(c(190,160,110)))
    houses.append((*((P0+P1+Q0+Q1)/4),f,kind,int(fine),P0.tolist(),P1.tolist(),Q0.tolist(),Q1.tolist()))
def boundary(A,B):      # the wall between two plots: A before it, B after it, each a [front, back] record or None
    for z in(0,1):
        qa,qb=A and A[z],B and B[z]; k=qa or qb
        if not k: continue
        p,q=(qb[0],qb[1]) if qb else (qa[9],qa[10]); both=[x for x in(qa,qb) if x]; f=max(x[3] for x in both); tops=[x[3]+(x[2] if x[2]>.3 else 1.75) for x in both]; t=max(tops); room=any(x[2]>2.2 for x in both); y=t+(.55 if room else 0); y1=max(x[12] for x in both); y=max(y,y1+.35) if z and y1>f else y
        side=lambda r:([(r[3]+r[2]-.25,r[6],r[7],1)] if r and r[2]>2.2 else [])+[(EXT,(r or k)[4],(r or k)[5],0)]
        e=(q-p)/max(np.hypot(*(q-p)),1e-6)*.295; p,q=(p-e,q) if z==0 else (p,q+e); b=min(x[11] for x in both); b=min(b,Gat(p)-.3,Gat(q)-.3) if len(both)<2 else b
        thick(p,q,b,y,.56,side(qb),side(qa),ends=(z==0,z==1),floor=b)
PLACED=[]
def fits(poly,room=.25):
    p=Polygon(poly)
    if not p.is_valid or p.area<20: return False
    q=p.buffer(-room); return not any(q.intersects(r) for r in RES) and not any(q.intersects(r) for r in PLACED)
def row(C,depth,y0,y1,width,kinds,skip=.05,fine=0,alley=None,setback=1.35,start=1.):
    # houses along the line C (points about a metre apart), inside on the right of its direction
    C=np.array(C,float); t=np.gradient(C,axis=0); t/=np.maximum(np.linalg.norm(t,axis=1,keepdims=True),1e-9); nr=np.stack([t[:,1],-t[:,0]],1); a=start; last=None; n=0
    while a<len(C)-4:
        i=int(a)
        if alley and (s:=alley(i)):
            if last: boundary(last,None); last=None
            a+=s; continue
        W=width(i); j=min(int(round(a+W)),len(C)-1); P0,P1=C[i]+nr[i]*setback,C[j]+nr[j]*setback; d0,d1=depth(i),depth(j); ok=False
        for _ in range(9):
            Q0,Q1=P0+nr[i]*d0,P1+nr[j]*d1; D=(d0+d1)/2
            if D<4.4 or np.hypot(*(P1-P0))<4.6 or np.hypot(*(Q1-Q0))<3.4: break
            if fits([P0,P1,Q1,Q0]): ok=True; break
            d0-=.8; d1-=.8
        if not ok:
            if last: boundary(last,None); last=None
            a+=1; continue
        if alley and any(alley(q) for q in range(i,min(j+1,len(C)))): 
            k=next(q for q in range(i,j+1) if alley(q))
            if k-i<5: 
                if last: boundary(last,None); last=None
                a=k; continue
            j=k; P1=C[j]+nr[j]*setback; Q1=P1+nr[j]*d1
        PLACED.append(Polygon([P0,P1,Q1,Q0]).buffer(-.05)); Y0=y0((i+j)//2); Y1=y1((Q0+Q1)/2); kd='G' if R.random()<skip else kinds(D,Y1-Y0); hs=[[],[]]; lot(P0,P1,Q0,Q1,Y0,Y1,kd,fine(i) if callable(fine) else fine,hs); me=[hs[0][0],hs[1][0]]; boundary(last,me); last=me; a=j; n+=kd!='G'
    if last: boundary(last,None)
    return n
def held(p,q,y,o,out):      # side of a street: a kerb wall where the ground beside it falls away or rises
    w=[Gat(z+o*.55) for z in(p,q,(p+q)/2)]; g,G=min(w),max(w); k=np.hypot(*(q-p))
    if k<.15 or Kat((p+q)/2+o*.55) in(3,1,5,4): return
    T_=[(EXT,RUB,vary(T.stone),0)]                                            # whole walls, with a back and ends: they are seen from the plots too
    if y-g>.45: thick(p-o*.08,q-o*.08,g-.5,y+.02,.34,T_,T_,ends=(1,1),solid=False,q=0)
    if G-y>.5: thick(p+o*.35,q+o*.35,min(y,g)-.3,G+.1,.5,T_,T_,ends=(1,1),solid=False,q=0)
def _marks(pts,ys,s): k=max(1,int(s/max(.5,np.hypot(*(pts[1]-pts[0]))))); i=list(range(0,len(pts)-1,k))+[len(pts)-1]; p,y=pts[i],ys[i]; t=np.gradient(p,axis=0); t/=np.maximum(np.linalg.norm(t,axis=1,keepdims=True),1e-6); return p,y,np.stack([-t[:,1],t[:,0]],1)
def streets():
    for pts,ys,w,layer,tint in ROADS:
        p,y,n=_marks(pts,ys,2.4)
        for i in range(len(p)-1):
            m=(p[i]+p[i+1])/2; ym=(y[i]+y[i+1])/2
            if abs(Gat(m)-ym)>.2: continue
            for sg in(1,-1): held(p[i]+n[i]*sg*w/2,p[i+1]+n[i+1]*sg*w/2,min(y[i],y[i+1]),(n[i]+n[i+1])/2*sg,sg<0)
        p,y,n=_marks(pts,ys,2.5); n=n*w/2
        for i in range(len(p)-1):
            m=(p[i]+p[i+1])/2; ym=(y[i]+y[i+1])/2
            if abs(Gat(m)-ym)>.15 or Kat(m) not in(1,5): continue
            L=np.hypot(*(p[i+1]-p[i])); u=(p[i+1]-p[i])/max(L,1e-6)
            if layer=='pave':                                                   # small stones laid flat, course by course, following the slope
                nn=np.array([-u[1],u[0]]); a,b=P3(p[i]-nn*w/2,y[i]),P3(p[i+1]-nn*w/2,y[i+1]); d=b-a; l=np.linalg.norm(d); rects.append(dict(o=a+[0,.015,0],u=d/l,v=np.array([nn[0],0,-nn[1]]),w=round(float(l),3),h=round(float(w),3),style=PAVE,tint=vary(tint,.06),open=[],state=0,q=0,seed=int(R.integers(1<<30)),inner=0)) if abs(d[1])<.004*l else quad(P3(p[i]-n[i],y[i]),P3(p[i+1]-n[i+1],y[i+1]),P3(p[i+1]+n[i+1],y[i+1]),P3(p[i]+n[i],y[i]),L_PAVE,vary(tint,.06),.7)
            else: quad(P3(p[i]-n[i],y[i]),P3(p[i+1]-n[i+1],y[i+1]),P3(p[i+1]+n[i+1],y[i+1]),P3(p[i]+n[i],y[i]),L_EARTH,vary(T.dirt,.04),.7)
    for a,b,ya,yb,w in STAIRS:
        d=(b-a)/np.hypot(*(b-a)); nn=np.array([d[1],-d[0]]); k=max(1,int(np.hypot(*(b-a))/1.4))
        for i in range(k):
            for sg in(1,-1): held(a+(b-a)*i/k+nn*sg*w/2,a+(b-a)*(i+1)/k+nn*sg*w/2,ya+(yb-ya)*(i+1)/k,nn*sg,sg>0)
def wear():          # trodden earth ends in an uneven line, not in a straight one
    g=np.random.default_rng(3); no=lambda cell:map_coordinates(g.random((96,96))*2-1,[GN/cell%96,GX/cell%96],order=3,mode='grid-wrap')
    j,i=np.indices(KIND.shape); a=np.clip(j+np.round((no(3.2)*1.1+no(1.1)*.5)/GS).astype(int),0,KIND.shape[0]-1); b=np.clip(i+np.round((no(2.9)*1.1+no(1.2)*.5)/GS).astype(int),0,KIND.shape[1]-1); K=KIND[a,b]; m=((KIND==6)|(KIND==0))&((K==6)|(K==0)); KIND[m]=K[m]
    for v,o in((0,6),(6,0)): q,k=nd.label(KIND==v); z=np.bincount(q.ravel())<24; z[0]=False; KIND[z[q]&nd.binary_dilation(KIND==o,np.ones((3,3)),iterations=3)]=o
def save(name,LA,LO,wide,extra=None):
    exec(open('retain.py').read(),globals()); wear()
    kit={k:[round(float(x),2) for x in v] for k,v in KIT.items() if not isinstance(v,(dict,list)) or (isinstance(v,list) and v and np.isscalar(v[0]))}; kit.update({k:[[round(float(x),2) for x in q] for q in v] for k,v in KIT.items() if isinstance(v,list) and v and not np.isscalar(v[0])})
    pickle.dump(dict(name=name,origin=[LA,LO],wide=wide,extra=extra or {},ROADS=[(*_marks(r[0],r[1],1.)[:2],r[2]) for r in ROADS],water=water,rects=rects,quads=quads,inst=inst,boxes=boxes,plants=plants,houses=houses,H=H.astype('f4'),KIND=KIND,KIT=kit,grid=(GX0,GN0,GS)),open(name+'/town.pkl','wb'))
    print(name,'houses',len(houses),'rects',len(rects),'quads',len(quads),'inst',len(inst),'boxes',len(boxes),'wall m2',int(sum(r['w']*r['h'] for r in rects)),'plants',len(plants))
def picture(name,extra=None):
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt; from matplotlib.colors import LightSource
    f,ax=plt.subplots(figsize=(14,14*(GN1-GN0)/(GX1-GX0))); X=[GX0,GX1,GN0,GN1]; ax.imshow(LightSource(315,45).hillshade(H[::-1],dx=.5,dy=.5),cmap='gray',extent=X); ax.imshow(np.ma.masked_equal(KIND,0)[::-1],cmap='tab10',vmin=0,vmax=9,alpha=.4,extent=X)
    for k,v in KIT.items():
        if not isinstance(v,(dict,list)) or np.isscalar(v[0]): ax.plot(v[0],v[1],'r.'); ax.text(v[0],v[1],k,fontsize=7,color='b')
    plt.tight_layout(); plt.savefig(name+'/town.png',dpi=65)

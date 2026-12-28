# Building parts on top of kit.py: walls with openings, flat roofs, columns, stairs, jars.  Plan coordinates: x east, z south, y up.
import numpy as np
from kit import *
RR=np.random.default_rng(73)
def noise(x,y,z=0,k=1.,seed=0):      # smooth value noise 0..1
    x,y,z=np.broadcast_arrays(np.asarray(x,float)*k+seed*7.3,np.asarray(y,float)*k+3.1*seed,np.asarray(z,float)*k)
    i,j,l=np.floor(x),np.floor(y),np.floor(z); f,g,h=x-i,y-j,z-l; f,g,h=[q*q*(3-2*q) for q in(f,g,h)]
    H=lambda a,b,c:(np.sin(a*127.1+b*311.7+c*74.7+seed*13.7)*43758.5453)%1
    m=lambda a,b,t:a+(b-a)*t
    return m(m(m(H(i,j,l),H(i+1,j,l),f),m(H(i,j+1,l),H(i+1,j+1,l),f),g),m(m(H(i,j,l+1),H(i+1,j,l+1),f),m(H(i,j+1,l+1),H(i+1,j+1,l+1),f),g),h)
def fbm(x,y,z=0,k=1.,o=4,seed=0): return sum(noise(x,y,z,k*2**i,seed+i)*.5**(i+1) for i in range(o))/(1-.5**o)
LIME=c(226,217,198); MUD=c(186,160,122); DOLO=c(188,168,138); SAND=c(222,200,160); WOODC=c(112,86,60); EARTHC=c(176,150,112)
STY={'field':(FIELD,DOLO*1.12),'stuc':(STUC,LIME),'lime':(PLASTER,LIME),'mud':(EARTH,MUD),'white':(PLASTER,c(236,230,216))}
class Site(Mesh):
    ground=staticmethod(lambda x,z:0*np.asarray(x,float))
    # ---- one face of a wall: a grid with its openings left out. o = lower corner (x,z), d = direction, L long, y0..y1, n outward
    def face(s,o,d,L,y0,y1,n,ops=(),style='lime',step=.8,peel=.0,tint=1.,far=1,yb=None):
        o,d,n=[np.asarray(q,float) for q in(o,d,n)]; cuts=[0,L]; ys=[y0,y1]
        for a,b,e,f in ops: cuts+=[max(0,a),min(L,b)]; ys+=[max(y0,e),min(y1,f)]
        def lines(q):
            q=np.unique(np.round(q,4)); r=[q[0]]
            for a,b in zip(q[:-1],q[1:]): k=max(1,int(np.ceil((b-a)/step))); r+=list(a+(b-a)*(np.arange(k)+1)/k)
            return np.array(r)
        if style in('stone','ashlar'): return s.masonry(o,d,L,y0,y1,n,ops,style,tint,far)
        xs,yy=lines(cuts),lines(ys); A,Y=np.meshgrid(xs,yy); G=np.stack([o[0]+A*d[0],Y,o[1]+A*d[1]],-1); lay,col=STY[style]
        h=Y-(y0 if yb is None else yb); v=fbm(G[...,0],G[...,1],G[...,2],.55,3,5); dirt=np.clip(1-h/1.1,0,1)*.55*v; T=col*(tint*(.9+.2*v))[...,None] if np.ndim(tint) else col*tint*(.88+.24*v)[...,None]
        T=T*(1-dirt[...,None]*np.array([.28,.4,.55])); streak=np.clip((noise(A*1.7,Y*.12,o[0]+o[1],1.,3)-.62)*2.2,0,1)*np.clip(h/ max(y1-y0,1),0,1); T=T*(1-.3*streak[...,None]*np.array([.7,.9,1.1]))
        a,b=len(yy),len(xs); i=np.arange(a*b).reshape(a,b); cx,cy=(xs[1:]+xs[:-1])/2,(yy[1:]+yy[:-1])/2; keep=np.ones((a-1,b-1),bool)
        for p,q,e,f in ops: keep&=~((cx[None]>p)&(cx[None]<q)&(cy[:,None]>e)&(cy[:,None]<f))
        p,q,r,t=i[:-1,:-1][keep],i[:-1,1:][keep],i[1:,:-1][keep],i[1:,1:][keep]; F=np.concatenate([np.stack([p,q,t],1),np.stack([p,t,r],1)])
        N3=np.array([n[0],0,n[1]]); flip=np.cross(np.array([d[0],0,d[1]]),[0,1,0])@N3<0; F=F[:,::-1] if flip else F; k=SC[lay]
        u=o[0]*d[0]+o[1]*d[1]; s.add(G.reshape(-1,3),np.broadcast_to(N3,(a*b,3)),np.stack([(A+u)/k,Y/k*(2 if lay in(FIELD,STUC) else 1)],-1).reshape(-1,2),lay,T.reshape(-1,3),F,far)
        if peel and style not in('field','stuc'):       # plaster has fallen: rough dolomite shows
            for _ in range(int(L*(y1-y0)*peel*.12)+(RR.random()<L*(y1-y0)*peel*.12%1)):
                cxx,cyy=RR.random()*L,y0+RR.random()**2.2*(y1-y0); rad=.35+RR.random()*.9
                for _k in range(int(5+rad*rad*13)):
                    a_,b_=cxx+RR.normal()*rad*.6,cyy+RR.normal()*rad*.42; w,hh=.18+RR.random()*.4,.12+RR.random()*.2
                    if a_<.05 or a_+w>L-.05 or b_<y0 or b_+hh>y1-.05 or any(p-w<a_<q and e-hh<b_<f for p,q,e,f in ops): continue
                    s.stone([o[0]+a_*d[0],b_,o[1]+a_*d[1]],[d[0],0,d[1]],[0,1,0],N3,w,hh,.004+RR.random()*.018,RUBBLE,DOLO*(.72+RR.random()*.34),.03,.03,(1,1),0,.05,0)
    # ---- stones laid in courses, with a bed of mortar behind them
    def masonry(s,o,d,L,y0,y1,n,ops=(),style='stone',tint=1.,far=1):
        N3=np.array([n[0],0,n[1]]); U=np.array([d[0],0,d[1]]); ash=style=='ashlar'; lay=ASHLAR if ash else RUBBLE; col=SAND if ash else DOLO
        s.backs(o,d,L,y0,y1,n,ops,.03 if ash else .05,(MUD if not ash else SAND)*.62,far); y=y0
        while y<y1-.06:
            h=(.42 if ash else .2+RR.random()*.26); h=y1-y if y1-y<h*1.45 else h; x=-RR.random()*.3
            while x<L:
                w=(.7+RR.random()*.5 if ash else h*(.8+RR.random()*1.7)); a,b=max(x,0),min(x+w,L); x+=w
                if L-b<.14: b=L; x=L
                if b-a<.05: continue
                parts=[(a,b)]
                for p,q,e,f in ops:
                    if y+h*.5>e and y+h*.5<f: parts=[r for A,B in parts for r in((A,min(B,p)),(max(A,q),B)) if r[1]-r[0]>.05]
                for A,B in parts:
                    v=.84+RR.random()*.3; w3=np.array([1,.97+RR.random()*.05,.93+RR.random()*.1])
                    if not ash and h>.34 and RR.random()<.35: # small stones between the large ones
                        s.stone(np.array([o[0]+A*d[0],y,o[1]+A*d[1]]),U,[0,1,0],N3,B-A,h*.62,(RR.random()-.3)*.03,lay,col*v*w3*tint,.03,.06,(1,1),0,.05,far); m=max(1,int((B-A)/.17)); 
                        for k in range(m): s.stone(np.array([o[0]+(A+(B-A)*k/m)*d[0],y+h*.62,o[1]+(A+(B-A)*k/m)*d[1]]),U,[0,1,0],N3,(B-A)/m,h*.38,(RR.random()-.5)*.03,lay,col*(.78+RR.random()*.3)*tint,.025,.05,(1,1),0,.03,0)
                    else: s.stone(np.array([o[0]+A*d[0],y,o[1]+A*d[1]]),U,[0,1,0],N3,B-A,h,(RR.random()-.4)*(.012 if ash else .035),lay,col*v*w3*tint,.012 if ash else .03,.03 if ash else .06,(1,1),0,.012 if ash else .05,far)
            y+=h
    def backs(s,o,d,L,y0,y1,n,ops,dep,col,far=1):
        cuts=sorted({0,L,*[min(max(v,0),L) for q in ops for v in q[:2]]}); nn=np.array([n[0],0,n[1]])
        for a,b in zip(cuts[:-1],cuts[1:]):
            iv=[(y0,y1)]
            for p,q,e,f in ops:
                if (a+b)/2>p and (a+b)/2<q: iv=[r for A,B in iv for r in((A,min(B,e)),(max(A,f),B)) if r[1]-r[0]>.02]
            for e,f in iv:
                O=np.array([o[0]+a*d[0],e,o[1]+a*d[1]])-nn*dep; fl=np.cross([d[0],0,d[1]],[0,1,0])@nn<0; s.quad(O,np.array([d[0],0,d[1]])*(b-a),[0,f-e,0],EARTH,col,max(1,int((b-a)/1.5)),max(1,int((f-e)/1.5)),flip=fl,far=far)
    # ---- a wall from a to b (middle line). ops: (from, to, sill above floor, head above floor). st: style of the left and the right face
    def wall(s,a,b,y0,h,t=.8,ops=(),st=('lime','lime'),peel=.25,cap=True,ends=(1,1),foot=.6,lintel=True,tint=1.,step=.8,far=1,capst=None):
        a,b=np.asarray(a,float),np.asarray(b,float); L=np.hypot(*(b-a)); d=(b-a)/L; n=np.array([d[1],-d[0]]); O=[(p,q,y0+e-(foot if e<=0 else 0),y0+f) for p,q,e,f in ops]; lo=y0-foot; hi=y0+h
        for sg,q in((1,st[0]),(-1,st[1])):
            if q: s.face(a+n*sg*t/2,d,L,lo,hi,n*sg,O,q,step,peel,tint,far,yb=y0)
        lay,col=STY.get(capst or {'field':'mud','stuc':'lime'}.get(st[0],st[0]),STY['mud']); k=max(1,int(L/1.2))
        if cap: s.quad([*(a+n*t/2)[:1],hi,(a+n*t/2)[1]],[d[0]*L,0,d[1]*L],[-n[0]*t,0,-n[1]*t],lay,col*.86*tint,k,1,flip=np.cross([d[0],0,d[1]],[-n[0],0,-n[1]])[1]<0,far=far)
        if foot==0: s.quad([*(a+n*t/2)[:1],lo,(a+n*t/2)[1]],[d[0]*L,0,d[1]*L],[-n[0]*t,0,-n[1]*t],lay,col*.8*tint,k,1,flip=np.cross([d[0],0,d[1]],[-n[0],0,-n[1]])[1]>0,far=far)
        def jamb(x,sg,y0_,y1_):  # the end of a wall or the side of an opening
            p=a+d*x; s.face(p-n*t/2,n,t,y0_,y1_,d*sg,(),st[0] if st[0] in STY else 'mud' if st[0]=='stone' else 'lime',.6,0,tint*.97,far,yb=y0)
        if ends[0]: jamb(0,-1,lo,hi)
        if ends[1]: jamb(L,1,lo,hi)
        for p,q,e,f in O:
            if p>.01: jamb(p,1,e,min(f,hi))
            if q<L-.01: jamb(q,-1,e,min(f,hi))
            A=a+d*p
            if f<hi-.02:
                s.quad([*(A+n*t/2)[:1],f,(A+n*t/2)[1]],[d[0]*(q-p),0,d[1]*(q-p)],[-n[0]*t,0,-n[1]*t],WOOD,WOODC*.8,1,1,flip=np.cross([d[0],0,d[1]],[-n[0],0,-n[1]])[1]>0,far=far)
                if lintel and q-p<2.6:
                    for sg in(1,-1): c0=A-d*.22+n*sg*(t/2+(.065 if st[0 if sg==1 else 1]=='field' else .03)); s.box([c0[0]-(n*sg*.1)[0],f,c0[1]-(n*sg*.1)[1]],[d[0]*(q-p+.44),0,d[1]*(q-p+.44)],[0,.17,0],np.array([n[0],0,n[1]])*sg*.1 ,WOOD,WOODC*(.85+RR.random()*.2),.01) if sg==1 else s.box([c0[0]+(d*(q-p+.44))[0]-(n*sg*.1)[0],f,c0[1]+(d*(q-p+.44))[1]-(n*sg*.1)[1]],[-d[0]*(q-p+.44),0,-d[1]*(q-p+.44)],[0,.17,0],np.array([n[0],0,n[1]])*sg*.1,WOOD,WOODC*(.85+RR.random()*.2),.01)
            if e>lo+.05: s.quad([*(A+n*t/2)[:1],e,(A+n*t/2)[1]],[d[0]*(q-p),0,d[1]*(q-p)],[-n[0]*t,0,-n[1]*t],lay,col*.9*tint,1,1,flip=np.cross([d[0],0,d[1]],[-n[0],0,-n[1]])[1]<0,far=far)
    # ---- a flat roof over a rectangle: beams, reeds, mud. c = middle, U = unit vector of its length, w along U, l across
    def roof(s,ctr,U,w,l,y,beams=True,over=0.,par=0.,style='mud',step=1.2,ceil=None,far=1):
        U=np.asarray(U,float); V=np.array([-U[1],U[0]]); ctr=np.asarray(ctr,float); w+=2*over; l+=2*over; o=ctr-U*w/2-V*l/2; P=lambda a,b,h:np.array([o[0]+U[0]*a+V[0]*b,h,o[1]+U[1]*a+V[1]*b]); u3,v3=np.array([U[0],0,U[1]]),np.array([V[0],0,V[1]]); th=.32
        nu,nv=max(1,int(w/step)),max(1,int(l/step)); A,B=np.meshgrid(np.linspace(0,w,nu+1),np.linspace(0,l,nv+1)); G=np.stack([o[0]+U[0]*A+V[0]*B,y+th+(noise(A,B,o[0],.5)-.5)*.06,o[1]+U[1]*A+V[1]*B],-1); lay,col=STY[style]; q=fbm(G[...,0],G[...,2],0,.35,3,9); s.sheet(G,lay,(col*(.84+.3*q[...,None])),flip=np.cross(u3,v3)[1]<0,far=far)
        s.quad(P(0,0,y),u3*w,v3*l,PLASTER if ceil else THATCH,ceil if ceil is not None else c(150,124,86),max(1,int(w/2)),max(1,int(l/2)),flip=np.cross(u3,v3)[1]>0,far=far)
        for a,d_,L,n in((P(0,0,y),U,w,-V),(P(0,l,y),U,w,V),(P(0,0,y),V,l,-U),(P(w,0,y),V,l,U)): s.face([a[0],a[2]],d_,L,y,y+th+par,n,(),style,1.6,0,.95,far)
        if par:
            for a,d_,L,n in((P(0,0,y),U,w,-V),(P(0,l,y),U,w,V),(P(0,0,y),V,l,-U),(P(w,0,y),V,l,U)):
                q=np.array([a[0],a[2]])-n*.3; s.face(q,d_,L,y+th-.1,y+th+par,-n,(),style,1.6,0,.95,far); e=np.array([a[0],y+th+par,a[2]]); s.quad(e,[d_[0]*L,0,d_[1]*L],[-n[0]*.3,0,-n[1]*.3],lay,col*.9,max(1,int(L/2)),1,flip=np.cross([d_[0],0,d_[1]],[-n[0],0,-n[1]])[1]<0,far=far)
        if beams and not ceil is not None:      # poles across the shorter side
            sh=(w<l); n_=int((l if sh else w)/.62)
            for k in range(n_): t=(k+.5)/n_; a,b=(P(.02,l*t,y-.1),P(w-.02,l*t,y-.1)) if sh else (P(w*t,.02,y-.1),P(w*t,l-.02,y-.1)); s.beam(a,b,.085+RR.random()*.025,WOOD,WOODC*(.8+RR.random()*.35),6,1,.03)
    def floor(s,ctr,U,w,l,y,layer=EARTH,tint=EARTHC,step=1.,rect=None,far=1):
        U=np.asarray(U,float); V=np.array([-U[1],U[0]]); o=np.asarray(ctr,float)-U*w/2-V*l/2; fl=np.cross([U[0],0,U[1]],[V[0],0,V[1]])[1]<0
        if rect: return s.art([o[0],y,o[1]],[U[0]*w,0,U[1]*w],[V[0]*l,0,V[1]*l],rect,nu=max(1,int(w/step)),nv=max(1,int(l/step)),flip=fl,far=far)
        nu,nv=max(1,int(np.ceil(w/step))),max(1,int(np.ceil(l/step))); A,B=np.meshgrid(np.linspace(0,w,nu+1),np.linspace(0,l,nv+1)); G=np.stack([o[0]+U[0]*A+V[0]*B,np.full(A.shape,float(y)),o[1]+U[1]*A+V[1]*B],-1); s.sheet(G,layer,tint*(.86+.28*fbm(G[...,0],G[...,2],0,.6,3,2)[...,None]),uv=np.stack([G[...,0],G[...,2]],-1)/SC[layer],flip=fl,far=far)
    # ---- columns: drums of soft stone, plastered and fluted to look like one piece
    def column(s,x,y,z,h,r=.32,order='corinth',flutes=20,half=None,tint=LIME,base=True,dado=None):
        seg=flutes*2; a=np.linspace(0,2*np.pi,seg+1) if half is None else np.linspace(half-np.pi/2,half+np.pi/2,flutes+1); hb=r*.55 if base else 0; hc=r*(2.3 if order=='corinth' else .8 if order=='doric' else 1.4)
        ys=np.array([0,.02,.33,.66,.98,1])*(h-hb-hc)+y+hb; rr=r*np.array([1.,.985,.96,.92,.87,.87]); k=1-.055*(np.arange(len(a))%2); rad=rr[:,None]*np.where(k<1,k*1.0,1.)
        G=np.stack([x+rad*np.cos(a),np.repeat(ys[:,None],len(a),1),z+rad*np.sin(a)],-1); T=np.broadcast_to(tint,(len(ys),len(a),3))*(.9+.16*noise(G[...,0]*3,G[...,1]*.8,G[...,2]*3)[...,None])
        if dado is not None: T=np.where((ys<y+h*.3)[:,None,None],dado*np.ones((1,1,3)),T)
        s.sheet(G,PLASTER,T,flip=True)
        at=np.array([x,0,z])
        if base: s.lathe(at+[0,y,0],[(r*1.42,0),(r*1.42,r*.14),(r*1.36,r*.26),(r*1.16,r*.3),(r*1.12,r*.36),(r*1.24,r*.44),(r*1.18,r*.53),(r*1.,r*.55)],PLASTER,tint*.97,16,far=1)
        yt=y+h-hc; q=r*.87
        if order=='doric': s.lathe(at+[0,yt,0],[(q,0),(q*1.06,hc*.1),(q*1.05,hc*.2),(q*1.35,hc*.55),(q*1.35,hc*.6)],PLASTER,tint,16,far=1); e=q*1.45; s.box([x-e,yt+hc*.58,z+e],[2*e,0,0],[0,hc*.42,0],[0,0,-2*e],PLASTER,tint,far=1) if 0 else s.slab(x,yt+hc*.58,z,e,hc*.42,tint)
        else:
            s.lathe(at+[0,yt,0],[(q,0),(q*1.08,hc*.03),(q*.98,hc*.06),(q*1.0,hc*.5),(q*1.25,hc*.84),(q*1.4,hc*.9)],PLASTER,tint,16,far=1); s.slab(x,yt+hc*.88,z,q*1.55,hc*.12,tint)
            if order=='corinth':
                for row,(n_,h0,h1,out,wd) in enumerate(((8,.02,.42,.34,.62),(8,.22,.7,.46,.6),(4,.55,.9,.62,.42))):
                    for i in range(n_):
                        t=(i+(row==1)*.5)/n_*2*np.pi+(np.pi/4 if row==2 else 0); A,B=np.meshgrid(np.linspace(-1,1,5),np.linspace(0,1,6)); w=wd*q*np.sin(np.pi*(.18+.72*(1-B**2*.75)))*.62; ro=q*1.03+out*q*B**3.2; yy=yt+hc*(h0+(h1-h0)*(B-.22*np.clip(B-.8,0,1)*3)); sd=A*w; fold=-np.abs(A)**2*.1*q+.05*q*(np.abs(A)<.1); ca,sa=np.cos(t),np.sin(t); rad=ro+fold; G=np.stack([x+ca*rad-sa*sd,yy,z+sa*rad+ca*sd],-1); s.sheet(G,PLASTER,tint*1.02,flip=True,two=True,far=0)
    def slab(s,x,y,z,e,h,tint,layer=PLASTER,far=1): s.block(x-e,x+e,y,y+h,z-e,z+e,layer,tint,far)
    def block(s,x0,x1,y0,y1,z0,z1,layer,tint,far=1,bot=True):
        for o,u,v in(([x0,y0,z1],[x1-x0,0,0],[0,y1-y0,0]),([x1,y0,z0],[x0-x1,0,0],[0,y1-y0,0]),([x1,y0,z1],[0,0,z0-z1],[0,y1-y0,0]),([x0,y0,z0],[0,0,z1-z0],[0,y1-y0,0]),([x0,y1,z1],[x1-x0,0,0],[0,0,z0-z1]))+((([x0,y0,z0],[x1-x0,0,0],[0,0,z1-z0]),) if bot else ()): s.quad(o,u,v,layer,tint,max(1,int(np.linalg.norm(u)/1.2)),max(1,int(np.linalg.norm(v)/1.2)),far=far)
    # ---- an oriented block: corner o (x,z), U direction, w long, l across (to the left of U), y0..y1
    def ob(s,o,U,w,l,y0,y1,layer=PLASTER,tint=LIME,step=1.2,far=1,top=True):
        o,U=np.asarray(o,float),np.asarray(U,float); V=np.array([-U[1],U[0]]); p=[o,o+U*w,o+U*w+V*l,o+V*l]; k=SC[layer]
        for i in range(4):
            a,b=p[i],p[(i+1)%4]; d=(b-a); L=np.hypot(*d); s.quad([b[0],y0,b[1]],[-d[0],0,-d[1]],[0,y1-y0,0],layer,tint*(.95+.05*(i%2)),max(1,int(L/step)),max(1,int((y1-y0)/step)),far=far)
        if top: s.quad([o[0],y1,o[1]],[V[0]*l,0,V[1]*l],[U[0]*w,0,U[1]*w],layer,tint,max(1,int(l/step)),max(1,int(w/step)),flip=False,far=far)
    def stairs(s,a,b,w,y0,y1,layer=ASHLAR,tint=DOLO,rise=.19,side=True,far=1):   # from a (y0) to b (y1), w wide
        a,b=np.asarray(a,float),np.asarray(b,float); L=np.hypot(*(b-a)); d=(b-a)/L; V=np.array([-d[1],d[0]]); n=max(1,int(round(abs(y1-y0)/rise))); up=y1>y0
        if not up: a,b,d,y0,y1=b,a,-d,y1,y0; V=-V
        r=(y1-y0)/n; g=L/n
        for i in range(n):
            o=a+d*g*i-V*w/2; y=y0+r*(i+1); m=max(1,int(w/.9)); lo=(y0-.4) if side else y-r-.05
            s.ob(o,d,g+.02,w,max(lo,y-r*3),y,layer,tint*(.86+RR.random()*.22),.9,far)
            if side and y-r*3>lo:
                for q,nn in((o,-V),(o+V*w,V)): s.face(q,d,g+.02,lo,y-r*3+.01,nn,(),'mud',1.5,0,.9,far)
    def jar(s,x,y,z,h=.62,tint=None,kind=0):     # storage jars of the period: bag shaped, ribbed, with two small handles
        t=c(178,118,80)*(.8+RR.random()*.35) if tint is None else tint; r=h*.3; p=[(0,0),(r*.42,h*.03),(r*.86,h*.2),(r,h*.42),(r*.98,h*.6),(r*.82,h*.76),(r*.42,h*.86),(r*.3,h*.9),(r*.31,h*.97),(r*.38,h)] if kind==0 else [(0,0),(r*1.1,h*.02),(r*1.35,h*.3),(r*1.42,h*.6),(r*1.15,h*.84),(r*.82,h*.92),(r*.95,h)]
        s.lathe(np.array([x,y,z]),p,CLAY,t,10,far=0); s.lathe(np.array([x,y,z]),[(r*.27,h*.985),(r*.2,h*.8),(0,h*.78)],CLAY,t*.3,8,far=0)
        if kind==0:
            for sg in(1,-1):
                a=RR.random()*.01; pts=[np.array([x+sg*r*q,y+h*e,z]) for q,e in((.8,.72),(1.02,.76),(.98,.82),(.62,.82))]
                for p0,p1 in zip(pts[:-1],pts[1:]): s.beam(p0,p1,.013,CLAY,t*.9,5)

# The two ends of the road and the city around it.
import numpy as np
from kit import *
def build(g):
    M,R,V,X,Y,Z,NO,lime,floor,SEG,wall,backing,room,TERRA,leafy,palmleaf,hill,pave,risers,CREAM,HONEY=[g[k] for k in 'M R V X Y Z NO lime floor SEG wall backing room TERRA leafy palmleaf hill pave risers CREAM HONEY'.split()]
    on=lambda a,b:a<=SEG[1] and b>=SEG[0]
    if on(-90,18): pool(locals()|g)
    if on(556,900): temple(locals()|g)
def pool(g):
    M,R,V,X,Y,Z,NO,lime,wall,backing,pave,palmleaf,leafy=[g[k] for k in 'M R V X Y Z NO lime wall backing pave palmleaf leafy'.split()]
    y0=636.; big=1.25; EARTH_=0
    for a,b in((-12,-7),(-7,-2)): pave(a,b,y0,y0,-35,35,1.3); M.quad(V(-35,a,y0-.05),X*70,NO*5,EARTH,c(120,104,82),6,1)
    for a_,b_ in((-35,-33),(33,35)):
        for s in np.arange(-63,-12,3.4): pave(s,s+3.4,y0,y0,a_,b_,1.4); M.quad(V(a_,s,y0-.05),X*2,NO*3.4,EARTH,c(120,104,82))
    pave(-63,-61,y0,y0,-33,33,1.3); M.quad(V(-33,-63,y0-.05),X*66,NO*2,EARTH,c(120,104,82))
    for x,s_ in((-31,-4),(-24,-3.4),(26,-3.4),(31,-6),(-34.3,-30),(-34.2,-52),(34.1,-40)):
        [g['jar'](V(x+(R.random()-.5)*1.2,s_+(R.random()-.5)*1.6,y0),(g['STORE'],g['TERRA'][R.integers(5)])) for _ in range(3)]; g['basket'](V(x+.4,s_-1.2,y0),g['GOODS'][R.integers(7)])
    # the pool: three flights of five steps with landings between them (Reich and Shukron), on three sides
    x0,x1,s0,s1=-33.,33.,-61.,-12.; y=y0; ins=0
    for f in range(3):
        for i in range(5):
            y-=.21; tr=.32 if i<4 else 1.25
            for (p,u,l,n) in((V(x0+ins,s1-ins,y),X,x1-x0-2*ins,Z),(V(x1-ins,s1-ins,y),Z,s1-s0-ins,-X),(V(x0+ins,s0,y),NO,s1-s0-ins,X)):
                a=0
                while a<l-.05:
                    w=min(1.1+R.random()*1.3,l-a); w=l-a if l-a-w<.5 else w; t=lime(.4)*(.97 if f<2 else .8-.05*i*.3); o=p+u*(a+.003)
                    M.stone(o,u,Y,n,w-.006,.215,0,PAVE,t*.95,.014,.03,(2,1),0,.008); M.stone(o+n*tr,u,-n,Y,w-.006,tr+.01,.215,PAVE,t,.014,.03,(2,1),.004,.008); a+=w
            ins+=tr
    M.quad(V(x0,s0,y-.9),X*(x1-x0),NO*(s1-s0),EARTH,c(120,124,100),24,24,noise=.1)
    for p,u,l,n in((V(x0+ins,s1-ins,y-1),X,x1-x0-2*ins,Z),(V(x1-ins,s1-ins,y-1),Z,s1-s0-ins,-X),(V(x0+ins,s0,y-1),NO,s1-s0-ins,X)): M.quad(p,u*l,Y*1.2,PLASTER,c(150,146,120),20,1,flip=np.cross(u,Y)@n<0)
    wall(V(-33,-61,y-1),X,66,y0-y+.98,'fine',[],n=NO); backing(V(-33,-61,y-1),X,66,y0-y+.98,[],NO)
    # date palms by the water
    for x,s in((-34.2,-4),(-34.3,-17),(-34.1,-42),(-34.3,-57),(30.5,-3.6)):
        h=6+R.random()*3.5; b=V(x,s,y0); t=c(136,112,84); q=[b+Y*h*i/8+np.array([np.sin(i*.4)*.18,0,np.cos(i*.3)*.15]) for i in range(9)]
        for i in range(8): M.beam(q[i],q[i+1],.2-.006*i,THATCH,t*(.85+.2*R.random()),9,.88,0,1)
        for i in range(34): a=i*2.4; e=1.1-i/34*1.5; palmleaf(q[8],[np.cos(a),e,np.sin(a)],2.6+R.random()*.7,[c(104,120,66),c(120,130,74),c(150,140,86)][0 if i<20 else 1 if i<30 else 2],1)
def temple(g):
    M,R,V,X,Y,Z,NO,lime,floor,wall,backing,room,TERRA,leafy=[g[k] for k in 'M R V X Y Z NO lime floor wall backing room TERRA leafy'.split()]
    END=g['END']; SC_=596.4; XW=7.45; P0=732.2; TE=589.7; WH=c(240,232,212)
    def herod(o,u,w,h,n,course=1.1,lo=1.4,hi=3.2,far=1,holes=(),t=1.):   # drafted stones: a smooth margin round a slightly raised face
        v=0; k=0
        while v<h-.05:
            ch=min(course*(.94+R.random()*.12),h-v); ch=h-v if h-v-ch<.4 else ch; x=-R.random()*lo; back=k*.022
            while x<w-.02:
                l=lo+R.random()*(hi-lo); a=max(x,0); b=min(x+l,w); b=w if w-b<.5 else b; x=max(x+l,b)
                if b-a<.05 or any(a+.0<H[1] and b>H[0] and v+.05<H[3] and v+ch-.05>H[2] for H in holes): continue
                T=(lime(.6)*.72+WH*.24)*t*(.84+R.random()*.16)*(c(244,226,198) if R.random()<.14 else 1)*(.86+.14*min(1,(v+1)/6)); p=o+u*(a+.004)+Y*(v+.004)-n*0
                M.stone(p,u,Y,n,b-a-.008,ch-.008,0,ASHLAR,T,.008,.02,(1,1),0,.004,far)
                if ch>.7 and b-a>.5: M.stone(p+u*.1+Y*.1,u,Y,n,b-a-.208,ch-.208,.022,ASHLAR,T*.97,.016,.022,(2,1),0,.004,0)
            v+=ch; k+=1
    # western wall over the street, southern wall to the east
    L=END-SC_; h0=floor(SC_)-1; H=P0-h0
    herod(V(XW,SC_,h0),NO,L,H,-X); backing(V(XW,SC_,h0),NO,L,H,[],-X); herod(V(XW,SC_,P0-11.6),X,46,11.6,Z); backing(V(XW,SC_,h0),X,46,H,[],Z)
    herod(V(XW+.05,TE,h0),NO,SC_-TE,7.05,-X); backing(V(XW+.05,TE,h0),NO,SC_-TE,7.05,[],-X); herod(V(XW+.05,TE,h0),X,46,7.05,Z); backing(V(XW+.05,TE,h0),X,46,7.05,[],Z)     # the terrace before the southern gates
    # upper wall with pilasters, as at Hebron; the Royal Stoa (Ant. 15.411: aisles 50 ft, nave 100 ft)
    T_=2.0
    def upper(o,u,w,h,n,a0=0.):
        M.quad(o-n*.45,u*w,Y*h,ASHLAR,WH*.95,int(w/3)+1,4,flip=np.cross(u,Y)@n<0); M.quad(o-n*T_,u*w,Y*h,ASHLAR,WH*.95,int(w/2)+1,4,flip=np.cross(u,Y)@n>0)
        for a in np.arange(a0,w-1.4,3.1): herod(o+u*a,u,1.5,h-1,n,1.1,.7,1.5,1); M.quad(o+u*(a+1.5)-n*.45,n*.45,Y*h,ASHLAR,WH*.9,1,4,flip=(np.cross(n,Y)@u)<0); M.quad(o+u*a-n*.45,n*.45,Y*h,ASHLAR,WH*.9,1,4,flip=(np.cross(n,Y)@u)>0)
        for y,d,k in((h-1.,.16,.32),(h-.68,.3,.3),(h-.38,.42,.38)): q=o+Y*y-n*(T_+d); l=T_+d+d; M.quad(q+n*l,u*w,Y*k,PAVE,WH,int(w/3)+1,1,flip=np.cross(u,Y)@n<0); M.quad(q,u*w,Y*k,PAVE,WH,int(w/3)+1,1,flip=np.cross(u,Y)@n>0); M.quad(q,u*w,n*l,PAVE,WH*.9,int(w/3)+1,1,flip=np.cross(u,n)[1]>0); M.quad(q+Y*k,u*w,n*l,PAVE,WH,int(w/3)+1,1,flip=np.cross(u,n)[1]<0)
    GA,GB=SC_+15.,SC_+24.2       # the gate at the head of the stairs over the arch
    upper(V(XW,SC_,P0),X,46,5.15,Z); upper(V(XW,SC_,P0),NO,GA-SC_,5.15,-X); upper(V(XW,GB,P0),NO,END-GB,5.15,-X,.6)
    for s_,nn in((GA,NO),(GB,-NO)): herod(V(XW-.02,s_,P0),X,T_+.04,5.15,nn,1.1,1.,2.)
    M.box(V(XW-.05,GB+.6,P0+3.5),Z*-(GB-GA+1.2)*-1,Y*.95,-X*(T_+.1)*-1 if 0 else X*(T_+.1),ASHLAR,WH,.02,1) if 0 else [herod(V(XW-.06,GA-.6,P0+3.5),NO,GB-GA+1.2,1.65,-X,.95,1.6,2.6), herod(V(XW+T_+.06,GA-.6,P0+3.5),NO,GB-GA+1.2,1.65,X,.95,1.6,2.6), M.quad(V(XW-.06,GA-.6,P0+3.5),X*(T_+.12),NO*(GB-GA+1.2),ASHLAR,WH*.9,2,4,flip=True), M.quad(V(XW-.06,GA-.6,P0+5.15),X*(T_+.12),NO*(GB-GA+1.2),PAVE,WH,2,4)]
    g['pave'](SC_,END,P0,P0,XW+.4,XW+2.1,1.4,far=0); M.quad(V(XW-.1,SC_,P0-.03),X*2.3,NO*L,PAVE,WH*.85,1,40)
    g['pave'](GA,GB,P0+.004,P0+.004,XW-.05,XW+.4,1.4)
    # ---- the upper street: 8.5 m between raised curbs, slabs to 3 m long, shops against the wall
    ST=575.5
    TR=g['TR']; risers=g['risers']; bed=lambda a,b,x0,x1,dy=0.: M.quad(V(x0,a,floor(a+.001)-.05+dy),X*(x1-x0),V(0,b,floor(b-.001))-V(0,a,floor(a+.001)),EARTH,c(120,104,82),max(1,int((x1-x0)/5)),1)
    def rows(s0,s1,step=1.7):     # the same steps and landings, cut into short rows
        for i,(a,b,y0,y1) in enumerate(TR):
            a_,b_=max(a,s0),min(b,s1); 
            if b_-a_<.05: continue
            k=max(1,round((b_-a_)/step)); e=np.linspace(a_,b_,k+1); yy=lambda s:y0+(y1-y0)*(s-a)/(b-a)
            for q in range(k): yield e[q],e[q+1],yy(e[q]),yy(e[q+1]),(TR[i-1][3] if i and q==0 and a>=s0 else None)
    for a,b,ya,yb,low in rows(ST,END,1.5):
        up=norm(np.array([[0,yb-ya,a-b]]))[0]; nn=np.cross(X,up); l=np.linalg.norm([b-a,yb-ya])
        for sd in(1,-1):
            x=4.25 if sd>0 else -4.6; M.stone(V(x,a,ya+.24),X,up,nn,.35,l-.008,0,PAVE,lime(.5),.03,.05,(1,2),0,.01); M.stone(V(4.25 if sd>0 else -4.25,a,ya-.25),up,Y,-sd*X,l-.008,.49,0,PAVE,lime(.5)*.95,.02,.03,(2,1),0,.01)
            if low is not None or a==ST: M.stone(V(x,a,ya-.3),X,Y,Z,.35,.54,0,PAVE,lime(.5)*.95,.02,.03)
    # the paved street that runs east below the southern wall, and the foot of the great stairs
    for a,b,ya,yb,low in rows(567.5,TE):     # the open ground below the southern wall climbs with the street
        g['pave'](a,b,ya+.03,yb+.03,4.6 if a>=ST else 4.02,46,1.7); bed(a,b,4.0,46)
        if low is not None: risers(a,low,ya,4.6 if a>=ST else 4.02,46)
    for a,b,ya,yb,low in rows(566.5,ST):
        g['pave'](a,b,ya,yb,-20,-4.02,1.4); bed(a,b,-20,-4.)
        if low is not None: risers(a,low,ya,-20,-4.02)
    for a,b,ya,yb,low in rows(ST,END):
        g['pave'](a,b,ya+.2,yb+.2,-5.35,-4.6,1.3); bed(a,b,-5.4,-4.6,.2); bed(a,b,-4.7,4.7)
        if low is not None or a==ST: risers(a,(low or ya)+.0,ya+.2,-5.35,-4.6)
    for a,b,ya,yb,low in rows(632.2,END): g['pave'](a,b,ya+.2,yb+.2,4.6,7.6,1.4); bed(a,b,4.5,7.6,.2)
    g['pave'](TE,SC_,floor(TE)+.2,floor(TE)+.2,4.6,XW+.1,1.4); M.quad(V(4.5,TE,floor(TE)+.15),X*3,NO*(SC_-TE),EARTH,c(120,104,82),1,3)
    a=625.5; 
    while a<END: w=5.5+R.random()*4; w=END-a if END-a-w<5 else w; g['house'](-1,a,a+w,True,True,x=-5.25); a+=w
    # shops between street and wall
    y=floor(596.5); wall(V(4.62,SC_+1,y-.4),X,2.85,4.0,'fine',[],n=Z); backing(V(4.62,SC_+1,y-.4),X,2.85,4.0,[],Z); g['pave'](SC_-.1,SC_+1,y,y,4.6,7.6,1.4); M.quad(V(4.5,SC_-.3,y-.05),X*3.1,NO*1.5,EARTH,c(120,104,82))
    for i in range(9):
        a=SC_+1+i*3.9; 
        if 597.<a+3.4 and a<614: pass
        y=floor(a+1.9)-.1; u=NO; o=V(4.62,a,y); wall(o,u,3.9,3.7,'fine',[(1.05,2.85,0,2.35)],n=-X); backing(o,u,3.9,3.7,[(1.05,2.85,0,2.35)],-X); M.box(o+u*.8+Y*2.35+X*.32,u*2.3,Y*.42,-X*.36,ASHLAR,lime(1),.012,1); room(o+u*1.05+Y*.12+X*.3,u,-X,1.8,2.5,2.4,c(214,200,172)); M.quad(o+Y*3.7,X*2.85,NO*3.9,PAVE,lime(),3,3)
    # ---- Robinson's Arch: 12 m north of the corner, 15.2 m wide, 12.7 m span, 17.5 m above the street
    a0,a1=SC_+12,SC_+27.2; xa,xb=XW,XW-12.7; ys=floor(a0); r=6.35; crown=ys+14.2; sp=crown-r; mx=(xa+xb)/2; n=21
    for f in range(n):
        t0,t1=np.pi*f/n,np.pi*(f+1)/n; p0=np.array([mx+r*np.cos(t0),sp+r*np.sin(t0)]); p1=np.array([mx+r*np.cos(t1),sp+r*np.sin(t1)]); d=p1-p0; l=np.linalg.norm(d); uu=np.array([d[0]/l,d[1]/l,0]); inn=np.array([-(p0[0]+p1[0])/2+mx,sp-(p0[1]+p1[1])/2,0]); inn/=np.linalg.norm(inn); s=a0
        while s<a1-.02: w=min(1.6+R.random()*1.6,a1-s); w=a1-s if a1-s-w<.8 else w; M.stone(V(p0[0],s,p0[1]),uu,NO,inn,l,w-.01,0,ASHLAR,lime(1)*.96,.02,.04,(1,2),0,.01); s+=w
        for s,nn in((a0,Z),(a1,NO)): o=np.array([p0[0],p0[1],-s]); M.stone(o-inn*1.25+uu*-.0,uu,inn,nn,l*1.0,1.25,.06,ASHLAR,lime(1),.02,.04,(1,1),0,.01)
        for s,nn in((a0,Z),(a1,NO)): pass
    dk=crown+1.3
    def ring(cx,cy,cz,ax,q,w,n_,k=24):     # mortar behind the arch stones
        t=np.linspace(0,np.pi,k+1); e=np.cos(t)[:,None]*ax+np.sin(t)[:,None]*Y; G=np.stack([np.array([cx,cy,cz])+e*(q+.02),np.array([cx,cy,cz])+e*(q+w)],1)-n_*.05; f=np.cross(G[0,1]-G[0,0],G[1,0]-G[0,0])@n_<0; M.sheet(G,EARTH,c(170,150,120),flip=bool(f))
    for s,nn in((a0,Z),(a1,NO)): ring(mx,sp,-s,X,r,1.5,nn)
    for s,nn in((a0,Z),(a1,NO)):   # spandrels up to the stair deck
        for i in range(14):
            xs=xb+12.7*i/14; w=12.7/14; yb=sp+np.sqrt(max(0,(r+1.2)**2-(xs+w/2-mx)**2))-.35; ytop=dk+(P0-dk)*(xs-xb)/12.7+1.1
            q=yb
            while q<ytop-.02: h=min(.75,ytop-q); M.stone(V(xs,s,q),X,Y,nn,w-.006,h-.006,0,ASHLAR,lime(1),.012,.03); q+=h
    k=int((P0-dk)/.2)
    for i in range(k): xs=xb+12.7*i/k; M.stone(V(xs,a0,dk+i*.2),X,NO,Y,12.7/k,a1-a0,0,PAVE,lime(1),.01,.03,(1,8)); M.stone(V(xs,a0,dk+(i-1)*.2),NO,Y,-X,a1-a0,.2,0,PAVE,lime(1)*.95,.01,.03,(8,1))
    # the pier with its four small shops
    px=xb-3.6; holes=[(1.0+i*3.55,3.1+i*3.55,0,2.3) for i in range(4)]; hp=sp-ys+.2; o=V(xb,a0,ys-.1); herod(o,NO,15.2,hp,X,1.1,1.2,2.6,1,holes); backing(o,NO,15.2,hp,holes,X)
    for H_ in holes: M.box(o+NO*(H_[0]-.25)+Y*2.3-X*.6,np.array([0,0,0])+X*.62,Y*.75,Z*0+NO*0-NO*-1*0+(-NO)*0+np.cross(X,Y)*0+Z*-(H_[1]-H_[0]+.5)*-1 if 0 else Z*(H_[1]-H_[0]+.5),ASHLAR,lime(1),.02,1) if 0 else M.stone(o+NO*(H_[0]-.25)+Y*2.3,NO,Y,X,H_[1]-H_[0]+.5,.8,.05,ASHLAR,lime(1),.02,.05,(3,1)); room(o+NO*H_[0]+Y*.1-X*.3,NO,X,H_[1]-H_[0],2.4,2.6,c(206,190,160))
    herod(V(px,a0,ys-.1),X,3.6,dk-ys,Z); herod(V(px-6,a1,ys-1),X,9.6,dk-ys+2.1,NO); herod(V(px-6,a0,ys-1),NO,15.2,dk-ys+2.1,-X); g['pave'](a0,a1,dk,dk,px-6,xb+.1,1.5); M.quad(V(px-6,a0,dk-.05),X*9.7,NO*15.2,EARTH,c(120,104,82),2,3)
    for p,u,l,nn in((V(px-6,a1-.4,dk),X,9.6+12.7,-NO),(V(px-5.6,a0,dk),NO,15.2,X),(V(xb,a0+.35,dk),X,12.7,NO)): wall(p,u,l,2.35 if nn@X==0 and l>13 else 1.1 if l>13 else 2.35,'fine',[],n=nn)
    M.quad(V(px-6,a0,dk+1.1),X*.45,NO*15.2,PAVE,lime(1),1,8); M.quad(V(px-6,a1-.45,dk+1.1),X*9.6,NO*.45,PAVE,lime(1),6,1) 
    # the flight that climbs from the south on six rising vaults, 35 m long, 5 m each
    f0=a0-35; xl=xb-9.6; yb=floor(f0); N=int((dk-yb)/.2)
    for i in range(N):
        s=f0+35*i/N; y=yb+(i+1)*.2; x=xl
        while x<xb-.02: w=min(1.4+R.random()*1.2,xb-x); w=xb-x if xb-x-w<.7 else w; M.stone(V(x,s,y),X,NO,Y,w-.006,35/N+.02,0,PAVE,lime(1),.012,.03,(1,1),0,.006); M.stone(V(x,s,y-.2),X,Y,Z,w-.006,.2,0,PAVE,lime(1)*.95,.012,.03,(1,1),0,.006); x+=w
    top=lambda a:yb+(dk-yb)*np.clip(a/35,0,1)+.95
    v0=0
    for x,nn in((xb,X),(xl,-X)):
        o=V(x,f0,yb-.5); rad=[(2.95+i*5.75,min(2.3,(top(i*5.75+.5)-floor(f0+i*5.75))*.42)) for i in range(6)]; rad=[r_ for r_ in rad if r_[1]>=.7]
        def sk(u_,v_,o=o):
            y=v_+o[1]
            if y>top(u_)-1.0: return True
            for m,q in rad: b=floor(f0+m)+max(0,(top(m)-floor(f0+m)-1.9)*.45 if q>2.2 else .4); 
            for m,q in rad:
                b=spr(m,q)
                if abs(u_-m)<q+.15 and y<b or np.hypot(u_-m,y-b)<q+.2: return True
            return False
        spr=lambda m,q:max(floor(f0+m)+.3,min(floor(f0+m)+2.6,top(m)-q-1.5))
        wall(o,NO,35,dk-yb+2.2,'ashlar',[],n=nn,skip=sk)
        A,B=np.meshgrid(np.linspace(0,35,71),np.linspace(0,1,16)); 
        for m,q in rad:
            b=spr(m,q); ring(x,b,-(f0+m),NO,q,.75,nn); nv=11; yf=floor(f0+m)-.4
            for f in range(nv):
                t0,t1=np.pi*f/nv,np.pi*(f+1)/nv; e0=np.array([0,q*np.sin(t0),-q*np.cos(t0)]); e1=np.array([0,q*np.sin(t1),-q*np.cos(t1)]); d=e1-e0; l=np.linalg.norm(d); uu=d/l; inn=-(e0+e1); inn/=np.linalg.norm(inn); c0=V(x,f0+m,b); M.stone(c0+e0-inn*.62,uu,inn,nn,l*1.04,.64,.05,ASHLAR,lime(1),.018,.06)
                if x==xb: M.quad(c0+e0+nn*.05,uu*l*1.02,-nn*4.5,ASHLAR,lime(1)*.8,1,4,flip=np.cross(uu,-nn)@inn<0)
            for sg in(-1,1):
                M.stone(V(x,f0+m+(sg*q-(0.42 if sg<0 else 0)),yf),NO,Y,nn,.42,b-yf,.05,ASHLAR,lime(1),.015,.06,(1,3))
                if x==xb: M.quad(V(x,f0+m+sg*q,yf)+nn*.05,-nn*4.5,Y*(b-yf),ASHLAR,lime(1)*.8,4,2,flip=(np.cross(-nn,Y)@NO)*sg>0)
            if x==xb: M.quad(V(x-4.4,f0+m-q,yf),NO*2*q,Y*(min(b+q,top(max(m-q,0))-1.25)-yf),PLASTER,c(170,152,124),4,4); M.quad(V(x-4.4,f0+m-q,floor(f0+m)-.02),X*4.6,NO*2*q,EARTH,c(150,132,106),4,4)
        k=(top(30)-top(5))/25; up=norm(np.array([[0,k,-1.]]))[0]; l=(1+k*k)**.5; nu=np.cross(X,up)
        for i in range(35):     # parapet and rounded handrail coping, both following the climb
            y=top(i)-.95; T=lime(1)*(.9+R.random()*.12); M.stone(V(x,f0+i,y-.5),up,Y,nn,l-.008,1.2,.03,ASHLAR,T,.012,.05); M.stone(V(x-nn[0]*.3,f0+i,y-.5),up,Y,-nn,l-.008,1.2,.0,ASHLAR,T,.012,.05)
            M.stone(V(x-(.32 if x==xb else .03),f0+i,y+.68),X,up,nu,.35,l-.008,.17,PAVE,lime(1),.06,.2,(2,1))

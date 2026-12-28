# Buildings known from the excavation, in the frame of the city wall: s = metres down the wall from the round tower, t = metres into the town.
_a=np.radians(40+(35-40)*44/290.5); DS,DT=np.array([np.sin(_a),-np.cos(_a)]),np.array([-np.cos(_a),-np.sin(_a)]); _b=wall(44)
def S(s,t): return _b+DS*(s-44)+DT*t
KIT={}
SYN=[S(28,-8),S(28,42.5),S(55,42.5),S(55,-8)]; B17=[S(55,4),S(55,24.8),S(70,24.8),S(70,4)]
RES=[Polygon(SYN),Polygon(B17)]
def frame(L,E):      # a building plot on the street of height L, where the street passes east coordinate E: front on the street, going west (u) and uphill (n)
    C=curves[L]; i=int(np.abs(C[:,0]-E).argmin()); j=min(i+12,len(C)-1); u=C[j]-C[i]; u/=np.hypot(*u); n=np.array([u[1],-u[0]]); o=C[i]+n*(SW/2+.25); return lambda x,y:o+u*x+n*y
BAS_=frame(238,-262); OIL=frame(228,-226); MANS=frame(253,-118)
RES+=[Polygon([BAS_(-1.2,-.3),BAS_(17.4,-.3),BAS_(17.4,16.5),BAS_(-1.2,16.5)]),Polygon([OIL(-.8,-3),OIL(11.8,-3),OIL(11.8,9.4),OIL(-.8,9.4)]),Polygon([MANS(-.8,-.3),MANS(9.3,-.3),MANS(9.3,10.5),MANS(-.8,10.5)])]
def horiz(a,b,d,y,style,tint,state=0):      # paved rectangle: a->b one edge, a->d the other (d to the left of a->b seen from above)
    a,b,d=[np.array(q,float) for q in(a,b,d)]; u=(b-a);w=np.hypot(*u);u/=w; v=d-a;h=np.hypot(*v);v/=h
    if u[0]*v[1]-u[1]*v[0]<0: a,b=b,a; u=-u
    rect(P3(a,y),[u[0],0,-u[1]],[v[0],0,-v[1]],w,h,style,tint,(),state)
def poly2(a,b,d,e,y): return [P3(a,y),P3(b,y),P3(d,y),P3(e,y)]
def slab(a,b,d,e,y,layer,tint,step=.8,down=None,**k):   # flat sheet, corners counter-clockwise from above; optional underside
    A=np.array([a,b,d,e]); ar=sum(A[i][0]*A[(i+1)%4][1]-A[(i+1)%4][0]*A[i][1] for i in range(4)); A=A if ar>0 else A[::-1]
    quad(*[P3(p,y) for p in A],layer,tint,step,**k)
    if down is not None: quad(*[P3(p,y-.22) for p in A[::-1]],L_THATCH if down is True else down,c(120,98,68) if down is True else BAS,1.,inner=1)
def synagogue():
    f,ld,st=265.4,266.6,262.9; s0,s1,t0,t1=33.,49.1,6.9,26.8; eave=271.7; A=FINEB*1.04; ext=[(99,ASH,A,0)]; inn=[(99,ASH,A*1.03,1)]
    paint([S(29,6),S(29,42),S(54.6,42),S(54.6,6)],lambda x,y:np.minimum(natural(x,y,False),271.5),0)
    paint([S(51,3.5),S(51,42.5),S(54.4,42.5),S(54.4,3.5)],st,1)
    paint([S(s0-.5,t0-.5),S(s0-.5,t1+.5),S(s1+.5,t1+.5),S(s1+.5,t0-.5)],ld,3)
    ns,nt,ne,nw=1.95,0,1.7,1.85                                        # landings: north/south, east, west
    a=[s0+ns,s1-ns,t0+ne,t1-nw]
    for k in range(4):                                                  # four rows of benches down to the floor, on all four sides
        q=[a[0]+.4*k,a[1]-.4*k,a[2]+.4*k,a[3]-.4*k]; y=ld-.3*k; paint([S(q[0],q[2]),S(q[0],q[3]),S(q[1],q[3]),S(q[1],q[2])],y-.3,3)
        for (p,r) in((S(q[0],q[2]),S(q[0],q[3])),(S(q[0],q[3]),S(q[1],q[3])),(S(q[1],q[3]),S(q[1],q[2])),(S(q[1],q[2]),S(q[0],q[2]))): face(r,p,y-.3,y,ASH,A,q=0)
        if k<3:
            i=[q[0]+.4,q[1]-.4,q[2]+.4,q[3]-.4]; T=A*1.06; Y=y-.3
            horiz(S(q[0],q[2]),S(q[0],q[3]),S(i[0],q[2]),Y,ASH,T); horiz(S(i[1],q[2]),S(i[1],q[3]),S(q[1],q[2]),Y,ASH,T); horiz(S(i[0],q[2]),S(i[1],q[2]),S(i[0],i[2]),Y,ASH,T); horiz(S(i[0],i[3]),S(i[1],i[3]),S(i[0],q[3]),Y,ASH,T)
    for q in((s0,a[0],t0,t1),(a[1],s1,t0,t1),(a[0],a[1],t0,a[2]),(a[0],a[1],a[3],t1)): horiz(S(q[0],q[2]),S(q[0],q[3]),S(q[1],q[2]),ld+.004,PAVE,A*.98)
    i=[a[0]+1.6,a[1]-1.6,a[2]+1.6,a[3]-1.6]; cs,ct=(s0+s1)/2,(t0+t1)/2; hs,ht=7.05/2,11.75/2
    for q in((i[0],cs-hs+.45,i[2],i[3]),(cs+hs-.45,i[1],i[2],i[3]),(cs-hs+.45,cs+hs-.45,i[2],ct-ht+.45),(cs-hs+.45,cs+hs-.45,ct+ht-.45,i[3]),(cs-hs+.45,cs+hs-.45,ct-1.6,ct-.6)): horiz(S(q[0],q[2]),S(q[0],q[3]),S(q[1],q[2]),f+.012,PAVE,A)
    yw=np.arctan2(DT[1],DT[0]); cols=[(cs+hs*x,ct+ht*y) for x in(-1,1) for y in(-1,-.6,-.2,.2,.6,1)]+[(cs+hs*x,ct+ht*y) for x in(-1/3,1/3) for y in(-1,1)]
    for (x,y) in cols:
        corner=abs(abs(x-cs)-hs)<.01 and abs(abs(y-ct)-ht)<.01; ion=not corner and y<ct-ht+.1; m='colheart' if corner else 'colion' if ion else 'coldor'
        put(m,S(x,y),f,yw+(0 if not corner else {(-1,-1):0,(-1,1):1.5708,(1,1):3.1416,(1,-1):-1.5708}[(int(np.sign(x-cs)),int(np.sign(y-ct)))])); box(S(x-.22,y),S(x+.22,y),.44)
    top=f+4.9
    # architrave, the raised middle with its windows, low gable roof
    crn=[S(cs-hs,ct-ht),S(cs-hs,ct+ht),S(cs+hs,ct+ht),S(cs+hs,ct-ht)]; W=[]
    for k in range(4):
        p,q=crn[k],crn[(k+1)%4]; l=np.hypot(*(q-p)); d=(q-p)/l; p2,q2=p-d*.25,q+d*.25; thick(p2,q2,top,top+.5,.5,[(99,ASH,A,0)],[(99,ASH,A,0)],solid=False,cap=True)
        slab(p2-[d[1],-d[0]]*np.array(.25),q2-np.array([d[1],-d[0]])*.25,q2+np.array([d[1],-d[0]])*.25,p2+np.array([d[1],-d[0]])*.25,top+.0,L_ASH,A,1.,down=None) if 0 else quad(P3(q2+np.array([d[1],-d[0]])*.25,top),P3(q2-np.array([d[1],-d[0]])*.25,top),P3(p2-np.array([d[1],-d[0]])*.25,top),P3(p2+np.array([d[1],-d[0]])*.25,top),L_ASH,A,1.)
        nw_=5 if l>9 else 3; thick(p,q,top+.5,top+2.5,.5,[(99,LIME,LIMEC,0)],[(99,FINE,FINEB,0)],[(x-.4,x+.4,.55,1.5) for x in np.linspace(0,l,nw_+2)[1:-1]],solid=False)
    ye,yr=top+2.5,top+4.0; ov=.55; ridge=[S(cs,ct-ht-ov),S(cs,ct+ht+ov)]; RT=c(186,166,136)
    for sg in(-1,1):
        e0,e1=S(cs+sg*(hs+ov),ct-ht-ov),S(cs+sg*(hs+ov),ct+ht+ov); q=[P3(e0,ye-.2),P3(e1,ye-.2),P3(ridge[1],yr),P3(ridge[0],yr)]; q=q if sg>0 else q[::-1]
        N=np.cross(q[1]-q[0],q[3]-q[0]); q=q if N[1]>0 else q[::-1]; quad(*q,L_PLA,RT,.8); quad(*[v-[0,.14,0] for v in q[::-1]],L_WOOD,WOODC,1.)
        g0=S(cs,ct+sg*ht); ga,gb=S(cs-hs,ct+sg*(ht+.24)),S(cs+hs,ct+sg*(ht+.24)); g=[P3(ga,ye),P3(gb,ye),P3((ga+gb)/2,yr-.1),P3((ga+gb)/2,yr-.1)]; g=g if np.dot(np.cross(g[1]-g[0],g[2]-g[0]),P3(DT*sg,0))>0 else [g[1],g[0],g[2],g[3]]; quad(*g,L_RUB,FINEB,.8); quad(g[1],g[0],g[3],g[2],L_PLA,LIMEC,.8)
    for k in np.linspace(ct-ht,ct+ht,8): put('truss',S(cs,k),ye-.1,np.arctan2(DS[1],DS[0]),7.1/7)
    # walls of the hall
    d0=(cs-.75)-(s0-.45); thick(S(s0-.45,t1+.45),S(s1+.45,t1+.45),ld-1.5,eave,.9,inn,ext,[(d0,d0+1.5,1.5,4.3),(d0-3.2-.85,d0-3.2,1.5,3.7),(13.2,13.9,3.8,4.7)],floor=ld)
    thick(S(s1+.45,t1+.45),S(s1+.45,t0-.45),st-.3,eave,.9,inn,ext,[(18.6,19.8,ld-st+.3,ld-st+2.6)]+[(x-.35,x+.35,ld-st+2.9,ld-st+3.9) for x in(3.5,7.,10.5,14.)],floor=ld)
    # colliders from thick() count doors by their sill; the south wall stands on the street, so its box is made here
    thick(S(s1+.45,t0-.45),S(s0-.45,t0-.45),ld-1.5,eave,.9,inn,ext,[(1.6,2.7,1.5,3.6),(7.,8.,2.6,3.6)],floor=ld)
    thick(S(s0-.45,t0-.45),S(s0-.45,t1+.45),ld-.3,eave,.9,inn,ext,[(17.6,18.8,.34,2.55)],floor=ld-5)
    box(S(s0-.45,t0-.45),S(s0-.45,t1+.45),.9); n0,n1=S(s0-.45,t0-.45+17.6),S(s0-.45,t0-.45+18.8); face(n0-DS*.3,n1-DS*.3,ld,ld+2.4,ASH,A*.8,inner=1) if 0 else face(n1-DS*.3,n0-DS*.3,ld,ld+2.4,ASH,A*.8,inner=1)
    box(S(s1+.45,t1+.45),S(s1+.45,t1+.45-18.6),.9); box(S(s1+.45,t0-.45+1.),S(s1+.45,t0-.45),.9)
    put('lintel',S(cs,t1+.92),ld+2.8,np.arctan2(DT[1],DT[0])); put('synDoor',S(cs,t1+.3),ld,np.arctan2(DS[1],DS[0]))
    # roofs of the aisles
    for (p,q,r,s_) in((S(s0-.45,t0-.45),S(s0-.45,t1+.45),S(cs-hs,t1+.45),S(cs-hs,t0-.45)),(S(cs+hs,t0-.45),S(cs+hs,t1+.45),S(s1+.45,t1+.45),S(s1+.45,t0-.45)),(S(cs-hs,t0-.45),S(cs-hs,ct-ht),S(cs+hs,ct-ht),S(cs+hs,t0-.45)),(S(cs-hs,ct+ht),S(cs-hs,t1+.45),S(cs+hs,t1+.45),S(cs+hs,ct+ht))): slab(p,q,r,s_,top+.75,L_EARTH,ROOF,.8,down=True)
    for k in np.arange(t0+.6,t1,1.15):
        for sg in(-1,1): put('beam',(S(cs+sg*hs,k)+S(cs+sg*(8.05),k))/2,top+.36,np.arctan2(DS[1],DS[0]),4.6/4)
    for p,q in((S(s1+.8,t1+.8),S(s1+.8,t0-.8)),(S(s1+.8,t1+.8),S(s0-.8,t1+.8))): pass
    put('basin',S(s0+.9,t0+.8),ld,0); put('stand',S(cs,ct+1.2),f,yw); 
    for k in range(5): put('lampstand',S(cs+(-1)**k*hs,ct-ht+2.35*k+1.2),f,k)
    for k in range(6): put('mat',S(i[0]+.5+R.random()*7,ct-4+R.random()*8),f+.02,R.random()*3,1,vary(c(196,170,120)))
    # stairs from Street 1033 to the side door by the wall
    y=st; n=16; a_t,b_t=17.6,9.4
    for k in range(n):
        p,q=a_t+(b_t-a_t)*k/n,a_t+(b_t-a_t)*(k+1)/n; Y=st+(ld-st)*(k+1)/n; face(S(50.05,p),S(51.35,p),Y-.24,Y,STEP,vary(BAS)); horiz(S(50.05,p),S(51.35,p),S(50.05,q),Y,STEP,vary(BAS)*1.05); face(S(51.35,p),S(51.35,q),st-.1,Y,RUB,BAS)
    paint([S(50.05,a_t),S(51.4,a_t),S(51.4,b_t),S(50.05,b_t)],lambda x,y_:st+(ld-st)*np.clip(np.ceil((a_t-((x-_b[0])*DT[0]+(y_-_b[1])*DT[1]))/(a_t-b_t)*n)/n,0,1),4)
    paint([S(49.6,b_t),S(51.4,b_t),S(51.4,6.6),S(49.6,6.6)],ld,5); horiz(S(50.05,b_t),S(51.35,b_t),S(50.05,6.6),ld,PAVE,BAS); face(S(51.35,b_t),S(51.35,6.6),st-.1,ld,RUB,BAS); paint([S(49.,8.8),S(50.2,8.8),S(50.2,7.4),S(49.,7.4)],ld,3); box(S(51.35,b_t),S(51.35,6.6),.2)
    # study room behind the hall, in the thickness of the fortification
    y=267.; paint([S(38,2.2),S(38,6),S(45,6),S(45,2.2)],y,3); paint([S(45,2.2),S(45,6),S(49,6),S(49,2.2)],ld+.1,3); paint([S(47.0,5.5),S(47.0,7.2),S(48.2,7.2),S(48.2,5.5)],ld,3)
    for p,q,dr in((S(38,2.2),S(38,6.),0),(S(45.3,6.),S(45.3,2.2),1),(S(49.2,6.),S(49.2,2.2),0),(S(49.4,2.0),S(37.8,2.0),0)): thick(p,q,ld-.3,270.9,.5,[(99,MUD,MUDC,1)],[(99,MUD,MUDC,1)],[(1.3,2.3,.55,2.6)] if dr else [],floor=ld-(0 if dr else 0))
    slab(S(37.8,2.),S(37.8,6),S(49.4,6),S(49.4,2.),271.0,L_EARTH,ROOF,down=True)
    for k,(p,q,r) in enumerate(((S(38.25,2.4),S(38.25,5.9),DS),(S(38.65,2.4),S(38.65,5.9),DS),(S(45,2.7),S(38.3,2.7),DT))): face(p,q,y-.02,y+(.45 if k!=0 else .85),ASH,A,q=0) if k==9 else (face(q,p,y-.02,y+(.85 if k==0 else .45),ASH,A,q=0),horiz(p,q,p-r*.42,y+(.85 if k==0 else .45),ASH,A*1.05))
    # vestibule, forecourt, lane of steps from the street, the immersion pool
    paint([S(33,27.7),S(33,31.),S(49.1,31.),S(49.1,27.7)],ld,3); paint([S(33,31.),S(33,41.),S(41.6,41.),S(41.6,31.)],ld-.15,5); paint([S(41.6,31.),S(41.6,37.4),S(49.6,37.4),S(49.6,31.)],ld-.15,2)
    paint([S(40.5,t1-.2),S(40.5,t1+1.1),S(42,t1+1.1),S(42,t1-.2)],ld,3)
    X=[(99,RUB,BAS,0)]; M=[(269.6,MUD,MUDC,1),(99,RUB,BAS,0)]
    thick(S(32.7,31.),S(49.5,31.),ld-.4,270.2,.7,M,X,[(6.9,8.7,.4,2.8),(2.5,3.1,1.7,2.4),(12.5,13.1,1.7,2.4)],floor=ld-.2); thick(S(49.5,31.),S(49.5,27.7),st-.3,270.2,.7,M,X,floor=st); thick(S(32.7,27.7),S(32.7,31.),ld-.3,271.,.7,M,X)
    slab(S(32.4,27.7),S(32.4,31.3),S(49.8,31.3),S(49.8,27.7),269.9,L_EARTH,ROOF,down=True)
    thick(S(32.7,31.),S(32.7,41.3),ld-.4,268.6,.6,X,X); thick(S(32.7,41.3),S(41.6,41.3),ld-.4,268.2,.6,X,X)
    stairs(S(51.1,39.2),S(41.6,39.2),st,ld-.15,2.6,BAS); thick(S(41.6,40.8),S(51.,40.8),st-.2,267.2,.5,X,X); thick(S(51.,37.6),S(41.6,37.6),st-.3,268.5,.55,X,X)
    horiz(S(33.1,31.4),S(33.1,41.),S(41.6,31.4),ld-.14,PAVE,BAS)
    m=[43.2,47.7,32.4,36.4]; wy=264.7
    thick(S(m[0]-.45,m[2]-.45),S(m[0]-.45,m[3]+.45),ld-.5,269.0,.9,X,[(99,LIME,LIMEC,1)],[(1.8,2.8,.4,2.4)],floor=ld-.15); thick(S(m[1]+.45,m[3]+.45),S(m[1]+.45,m[2]-.45),st-.3,269.,.9,X,[(99,LIME,LIMEC,1)][:0] or X,[(2.,2.6,5.0,5.5)],floor=st)
    for p,q in((S(m[0],m[2]),S(m[1],m[2])),(S(m[1],m[3]),S(m[0],m[3]))): face(p,q,263.2,268.6,LIME,LIMEC,inner=1); face(q-DT*0+(-DT if p is not None and np.allclose(p,S(m[0],m[2])) else DT)*.6,p+(-DT if np.allclose(p,S(m[0],m[2])) else DT)*.6,ld-.4,269.,RUB,BAS); box(p,q,.7)
    face(S(m[0],m[3]),S(m[0],m[2]),263.2,ld-.15,LIME,LIMEC,inner=1) if 0 else None; face(S(m[1],m[2]),S(m[1],m[3]),263.2,268.6,LIME,LIMEC,inner=1)
    paint([S(m[0],m[2]),S(m[0],m[3]),S(m[1],m[3]),S(m[1],m[2])],264.1,3)
    for k in range(6): a1=m[0]+.05+.42*k; Y=ld-.15-.33*(k+1); horiz(S(a1,m[2]),S(a1,m[3]),S(a1+.44,m[2]),Y,LIME,LIMEC); face(S(a1+.43,m[2]),S(a1+.43,m[3]),Y-.35,Y,LIME,LIMEC); paint([S(a1,m[2]),S(a1,m[3]),S(a1+.43,m[3]),S(a1+.43,m[2])],Y,4)
    slab(S(m[0]-.9,m[2]-.9),S(m[0]-.9,m[3]+.9),S(m[1]+.9,m[3]+.9),S(m[1]+.9,m[2]-.9),269.,L_EARTH,ROOF,down=True); water.append((*(S((m[0]+m[1])/2+.6,34.4)),wy,3.4,4.,float(np.arctan2(DT[1],DT[0]))))
    for p in(S(53.6,16),S(53.4,24)): put('jar',p,st,1,1,vary(c(176,120,84)))
    KIT.update(synagogue=S(cs,ct),synagogueDoor=S(41,33),miqveh=S(41.4,34.6),street=S(52.7,24))
def house1700():
    y0=256.9; paint([S(66,4),S(66,25),S(70,25),S(70,4)],y0,1); A=[]
    for t in((8.5,16.2),(16.2,24.2)):
        hs=[[],[]]; lot(S(66,t[0]),S(66,t[1]),S(56.2,t[0]),S(56.2,t[1]),y0+.35,262.9,'A',False,10,hs); A.append([hs[0][0],hs[1][0]])
    bnd(None,A[0]); bnd(A[0],A[1]); bnd(A[1],None)
    C=curves[263]; i=next(k for k in range(len(C)) if tdist(C[k])[0]>46); road([S(52.7,8),S(52.7,41),C[i]],[262.9,262.9,263],2.9)
    C=curves[258]; i=next(k for k in range(len(C)) if tdist(C[k])[0]>29); road([S(68,6),S(68,24),C[i]],[y0,y0,258],2.9)
    KIT.update(lowerHouse=S(68,16))
def bnd(A,B):
    for z in(0,1):
        qa,qb=A and A[z],B and B[z]; k=qa or qb; p,q=(qb[0],qb[1]) if qb else (qa[9],qa[10]); e=(q-p)/np.hypot(*(q-p))*.295; p,q=(p-e,q) if z==0 else (p,q+e); h=max(qa[2] if qa else 0,qb[2] if qb else 0); side=lambda r:([(r[3]+r[2]-.25,r[6],r[7],1)] if r and r[2]>2.2 else [])+[(99,(r or k)[4],(r or k)[5],0)]; thick(p,q,k[3]-1.,k[3]+h+.5,.6,side(qb),side(qa),ends=(z==0,z==1),floor=k[3]-1)
def basilica():
    f=238.35; F=BAS_; A=FINEB*1.06; X=[(99,ASH,A,0)]; I=[(99,LIME,LIMEC*.96,1)]; up=.7; hgt=4.7; T=f+hgt
    paint([F(-.6,-1.2),F(16.6,-1.2),F(16.6,15.6),F(-.6,15.6)],f,3); paint([F(5.4,5.),F(9.7,5.),F(9.7,15),F(5.4,15)],f+.3,3); paint([F(5.4,9.8),F(9.7,9.8),F(9.7,15),F(5.4,15)],f+.6,3)
    thick(F(-.45,-.45),F(16.45,-.45),f-.6,T+.6,.9,X,I,[(6.9,8.9,.62,3.3),(1.9,2.6,2.6,3.4),(12.6,13.3,2.6,3.4)],floor=f-.1)
    thick(F(16.45,15.45),F(-.45,15.45),f-.3,T+.6,.9,[(248.1,RUB,BAS*.6,0),*X],I,floor=f); thick(F(16.45,-.45),F(16.45,15.45),f-.5,T+.6,.9,X,I,floor=f); thick(F(-.45,15.45),F(-.45,-.45),f-.5,T+.6,.9,X,I,floor=f)
    for x in(4.95,10.1): thick(F(x,0),F(x,15),f-.2,T-.2,.9 if x<5 else 1.,I,I,[(1.4,3.1,.2,3.),(7.,8.7,.2,3.1)],floor=f,cap=False)
    thick(F(0,8.),F(4.5,8.),f-.1,T-.2,.6,I,I,[(1.7,2.8,.12,2.2)],floor=f,cap=False)
    for y,h in((5.,.3),(9.8,.3)): b=f+(0 if y==5. else .3); face(F(5.4,y),F(9.6,y),b,b+h,ASH,A,inner=1) if 0 else face(F(9.6,y),F(5.4,y),b,b+h,ASH,A,inner=1) if 0 else face(F(5.4,y),F(9.6,y),b,b+h,ASH,A); [put('pilaster',F(x,y+.1),b,0,1) for x in(5.6,9.4)]
    horiz(F(5.4,0),F(9.6,0),F(5.4,5.),f+.01,PAVE,A)
    slab(F(-.45,-.45),F(16.45,-.45),F(16.45,15.45),F(-.45,15.45),T,L_EARTH,ROOF,.8,down=True)
    for k in np.arange(.5,15,1.1):
        for a,b in((0,4.5),(5.4,9.6),(10.6,16)): p,q=F(a,k),F(b,k); put('beam',(p+q)/2,T-.38,np.arctan2(*(q-p)[::-1]),(b-a+.4)/4)
    for k in range(3): put('corbel',F(6.3+1.3*k,14.8),f+3.15,0)
    put('roller',F(4,6),T+.16,1); KIT.update(basilica=F(7.5,-1.8))
def oilpress():
    f=228.2; F=OIL; A=FINEB; X=[(99,FINE,A,0)]; I=[(99,LIME,c(168,162,152),1)]; T=f+3.7
    paint([F(-.8,-3.),F(12,-3.),F(12,-.2),F(-.8,-.2)],f-.12,5); horiz(F(-.8,-3.),F(11.8,-3.),F(-.8,-.6),f-.1,PAVE,A)
    paint([F(-.3,-.3),F(11.3,-.3),F(11.3,5.8),F(-.3,5.8)],f,3)
    thick(F(-.35,-.35),F(11.35,-.35),f-.5,T+.7,.7,X,I,[(6.1,7.4,.5,2.7),(2.,2.6,2.4,3.),(9.4,10.,2.4,3.)],floor=f-.1); thick(F(11.35,5.85),F(-.35,5.85),f-.3,T+.7,.7,X,I,[(1.4,2.4,.35,2.3)],floor=f)
    thick(F(11.35,-.35),F(11.35,5.85),f-.5,T+.7,.7,X,I,floor=f); thick(F(-.35,5.85),F(-.35,-.35),f-.5,T+.7,.7,X,I,floor=f)
    for x in(3.4,7.9): put('arch',F(x,2.75),f,np.arctan2(*(F(0,1)-F(0,0))[::-1])); box(F(x,-.1),F(x,.6),.6); box(F(x,4.9),F(x,5.6),.6)
    slab(F(-.35,-.35),F(11.35,-.35),F(11.35,5.85),F(-.35,5.85),T,L_EARTH,ROOF,.8,down=L_PAVE)
    for y in np.arange(.3,5.5,.55):
        for x0,x1 in((0,3.4),(3.4,7.9),(7.9,11)): put('slabbeam',F((x0+x1)/2,y),T-.42,np.arctan2(*(F(1,0)-F(0,0))[::-1]),(x1-x0)/4)
    put('crusher',F(1.7,2.9),f,0); box(F(.7,2.9),F(2.7,2.9),1.9); yw=np.arctan2(*(F(0,1)-F(0,0))[::-1])
    for x in(5.4,9.6): put('press',F(x,3.2),f,yw); box(F(x-.35,2.6),F(x-.35,5.2),.8)
    for k,(x,y) in enumerate(((.4,.4),(.8,.3),(4.2,.5),(8.4,.4),(8.8,.5),(10.6,4.9))): put('jar' if k%2 else 'jar2',F(x,y),f,k,1,vary(c(176,120,84)))
    for x,y in((4.3,1.2),(4.6,1.5),(10.5,1.)): put('basket',F(x,y),f,x)
    # its immersion pool, cut in the chalk behind
    paint([F(8.5,6.),F(11.3,6.),F(11.3,9.),F(8.5,9.)],f-1.6,3)
    for k in range(5): y=5.95+.32*k; Y=f-.3*(k+1); horiz(F(8.6,y),F(11.2,y),F(8.6,y+.34),Y,LIME,LIMEC); face(F(11.2,y+.33),F(8.6,y+.33),Y-.3,Y,LIME,LIMEC); paint([F(8.5,y),F(11.3,y),F(11.3,y+.33),F(8.5,y+.33)],Y,4)
    face(F(8.6,6.),F(8.6,9.),f-2.,f+2.5,LIME,LIMEC,inner=1); face(F(8.6,9.),F(11.2,9.),f-2.,f+2.5,LIME,LIMEC,inner=1); face(F(11.2,9.),F(11.2,6.),f-2.,f+2.5,LIME,LIMEC,inner=1); slab(F(8.2,6.),F(11.6,6.),F(11.6,9.4),F(8.2,9.4),f+2.7,L_EARTH,ROOF,down=L_PLA); water.append((*F(9.9,8.2),f-.95,2.6,1.7,float(np.arctan2(*(F(1,0)-F(0,0))[::-1])))); box(F(8.4,6),F(8.4,9),.4); box(F(11.4,6),F(11.4,9),.4); box(F(8.4,9.2),F(11.4,9.2),.4)
    KIT.update(oilpress=F(6.7,-1.6))
def mansion():
    F=MANS; hs=[[],[]]; lot(F(0,0),F(8.5,0),F(0,9),F(8.5,9),253,258,'C',2,9,hs); me=[hs[0][0],hs[1][0]]; bnd(None,me); bnd([(F(8.5,0),F(8.5,4.5),*me[0][2:]),(F(8.5,4.5),F(8.5,9),*me[1][2:])],None); KIT.update(mansion=F(4,-1.5))
water=[]
def special(): synagogue(); house1700(); basilica(); oilpress(); mansion()

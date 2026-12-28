# What stands and hangs along the streets, and who stands there. Its own dice, so the town itself does not change.
Z=np.random.default_rng(1967); PEOPLE=[]; DYE=[c(196,176,140),c(214,200,170),c(122,66,50),c(66,80,104),c(176,134,62),c(122,112,96),c(110,120,84)]; POT=c(176,120,84); near_=lambda p,q,r:np.hypot(p[0]-q[0],p[1]-q[1])<r
SHOP=[KIT['street'],KIT['gateInside'],KIT['oilpress'],KIT['basilica'],KIT['lowerHouse']]
def look(d): return float(np.arctan2(-d[0],d[1]))                               # a person's turn: faces d (east, north)
def person(p,y,d,a='idle',job=''): PEOPLE.append([round(float(p[0]),2),round(float(p[1]),2),round(float(y),2),round(look(d),2),a,job])
def pick(L): return L[int(Z.integers(len(L)))]
for P0,P1,Q0,Q1,e,n,dx,dw,y0,f,fr,kind,fine in FRONTS:
    w=float(np.hypot(*(P1-P0))); yw=float(np.arctan2(e[1],e[0])); y=y0+.02; m=(P0+P1)/2; at=lambda x,o:P0+e*x+n*(.31+o)
    if abs(Gat(at(w/2,.8))-y0)>.3: continue
    busy=min(np.hypot(m[0]-k[0],m[1]-k[1]) for k in SHOP); spans=sorted([(.35,dx-dw/2-.35),(dx+1.0,w-.35)],key=lambda s:s[0]-s[1]); used=False
    for k,(a,b) in enumerate(spans):
        l=b-a
        if l<.8: continue
        r=Z.random()
        if fr and l>1.9 and r<(.75 if busy<45 else .3 if busy<90 else .12):     # a shop front: awning, table with goods, a seller
            x=a+l/2 if l<3 else a+1.1+(l-2.2)*Z.random(); t=pick(DYE); put(pick(['awning','awning2']),at(x,0),y0+2.32,yw,1,vary(t,.1)); put(pick(['stall','stall2']),at(x,.34),y,yw,1); box(at(x-.72,.34),at(x+.72,.34),.5,0,y0+.8); used=True
            side=1 if x+1.25<b else -1
            if a<x+side*1.05<b: person(at(x+side*1.08,.3),y,n*.9-e*side*.5,'talk' if Z.random()<.5 else 'idle','seller')
            if Z.random()<.65: person(at(x+Z.normal(0,.25),1.12),y,-n+e*Z.normal(0,.3),'talk')
            for _ in range(Z.integers(1,4)):
                q=x-side*(.95+.5*Z.random())
                if a<q<b: g=pick(['jar','basket','sack','jar2']); put(g,at(q,.22+.15*Z.random()),y,Z.random()*6,.85+.3*Z.random(),(1,1,1) if g in('basket','sack') else vary(POT,.18))
        elif r<.55:
            for _ in range(Z.integers(2,5)):
                q=a+.2+(l-.4)*Z.random(); g=pick(['jar','jar2','basket','jar','sack','qalal']); put(g,at(q,.2+.12*Z.random()),y,Z.random()*6,.85+.35*Z.random(),(1,1,1) if g in('basket','sack','qalal') else vary(POT,.18))
        elif r<.7 and l>1.5: put('bench',at(a+l/2,.24),y,yw,1,vary((1,1,1),.1)); box(at(a+l/2-.7,.24),at(a+l/2+.7,.24),.4,0,y0+.45); used=used or (Z.random()<.4 and (person(at(a+l/2+.95,.35),y,n+e*.4,'talk') or person(at(a+l/2+1.6,.8),y,-e-n*.3,'talk') or True))
        elif r<.8 and l>1.2: put('wood',at(a+l/2,.28),y,yw,1)
        elif r<.88: put('tools',at(a+l/2,.06),y,yw,1)
        if fr and l>1.6 and Z.random()<.1: put('rug',at(b-.7,.03),y0+(2.35 if fr<4 else 3.9),yw,1,vary(pick(DYE),.1))
    if fr and Z.random()<.55:                                                 # ends of the roof beams in the front
        k=max(3,int(w/.75))
        for j in range(k): put('beamend',P0+e*((j+.5)*w/k)+n*.31,f+fr-.36,yw+Z.normal(0,.03),.9+.25*Z.random(),vary((1,1,1),.2))
    room=lambda u,v:P0+(P1-P0)*u+(Q0-P0)*(v*(1-u))+(Q1-P1)*(v*u)
    if kind=='B':
        if Z.random()<.4: put('loom',room(.5,.44),f,yw,1,vary(pick(DYE[:2]),.1))
        if Z.random()<.35: put('laundry',room(.55,.25),f,yw,1)
        if Z.random()<.3: person(room(.35,.3),f,n*-1+e*Z.normal(0,1),'idle')
    if fr and fr<4 or kind=='C':
        h=f+(fr or 2.75)
        if fr and Z.random()<.16: put('laundry',room(.5,.25),h,yw,1)
        if fr and Z.random()<.3: put('fruit',room(.25+.5*Z.random(),.15+.2*Z.random()),h+.02,yw+Z.normal(0,.2),1)
        if fr and Z.random()<.06: person(room(.5,.12),h,n,'idle')
# people who stand and talk in the streets, by twos and threes
for pts,ys,w in ROADS:
    s=8.
    while s<len(pts)-8:
        i=int(s); s+=Z.exponential(34)+10; d=pts[i+1]-pts[i-1]; d=d/np.hypot(*d); o=np.array([-d[1],d[0]])*pick([-1,1]); p=pts[i]+o*.45
        if abs(Gat(p)-ys[i])>.15: continue
        person(p,ys[i],d+o*.2,'talk'); person(p+d*.95,ys[i],-d+o*.1,'talk' if Z.random()<.6 else 'idle')
        if Z.random()<.35: person(p+d*.5+o*.35,ys[i],-o,'idle')
# the path from the saddle to the gate
g0,g1=np.array(KIT['gate'],float),np.array([190.,50.]); mid=(g0+g1)/2+np.array([14.,-10.]); t=np.linspace(0,1,40)[:,None]; OUT=((1-t)**2*g0+2*t*(1-t)*mid+t*t*g1)
for i,a,b in((6,'talk','talk'),(15,'talk','idle'),(24,'talk','talk'),(31,'idle','talk')):
    p=OUT[i]; d=OUT[i-1]-p; d/=np.hypot(*d); o=np.array([-d[1],d[0]]); person(p+o*1.5,Gat(p+o*1.5),d,a); person(p+o*1.5+d,Gat(p+o*1.5+d),-d,b)
print('people',len(PEOPLE),'out',OUT[0],OUT[-1],'inst',len(inst))

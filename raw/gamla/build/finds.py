# What the excavations found of the siege, and the other two oil presses and the flour mill. Its own dice, so the town itself does not change.
# Counts after Syon ("Gamla: Portrait of a Rebellion" and the reports): some 2,000 ballista stones, 1,600 arrowheads (most of them outside the
# wall), 100 catapult bolts, about ten roof rollers along the wall. State 2 = the siege only.
from scipy.ndimage import map_coordinates as _mc
Y=np.random.default_rng(1976); BX=np.array([b[:5] for b in boxes if b[5]!=1],float); COLS=np.array([(i[1],-i[3]) for i in inst if i[0].startswith('col')]); FOUND={}
def gridk(p): return KIND[int(np.clip((p[1]-GN0)/GS,0,len(gn)-1)),int(np.clip((p[0]-GX0)/GS,0,len(gx)-1))]
def inside(p): return GX0+1<p[0]<GX0+len(gx)*GS-1 and GN0+1<p[1]<GN0+len(gn)*GS-1
def lie(p):         # height of what one stands on: smooth outdoors, the exact step of a floor or a bank indoors
    if not inside(p): return float(natural(*p))
    g=Gat(p) if gridk(p)>=2 else float(_mc(H,[[(p[1]-GN0)/GS-.5],[(p[0]-GX0)/GS-.5]],order=1)[0]); q=p-wall(61.2,0); s,t=61.2+q@(wall(62.2,0)-wall(61.2,0)),q@(wall(61.2,1)-wall(61.2,0)); return max(g,bank(s,t)) if -46<t<8 else g
def free(p,rooms=False):      # not in a wall, a column or a closed house
    if inside(p) and not rooms and gridk(p) in(3,4): return False
    d=p-BX[:,:2]; c_,s_=np.cos(BX[:,4]),np.sin(BX[:,4]); u,v=np.abs(d[:,0]*c_+d[:,1]*s_),np.abs(-d[:,0]*s_+d[:,1]*c_); return not ((u<BX[:,2]+.14)&(v<BX[:,3]+.14)).any() and np.hypot(*(COLS-p).T).min()>.5
def scatter(name,n,at,drop,rooms=False):
    k=tries=0
    while k<n and tries<n*60:
        p=np.asarray(at(),float); tries+=1
        if free(p,rooms): drop(p,lie(p)); k+=1
    FOUND[name]=k
def ball(p,y): d=float(np.clip(Y.normal(.145,.03),.08,.24)); put('ballista',p,y+d*.42,Y.random()*6,d/.2,vary(BAS2,.16),2)       # 8 to 24 cm, some 4 kg on average
hall=lambda:S(Y.uniform(33.3,48.8),Y.uniform(7.1,26.6))
scatter('synagogue',157,hall,ball,True)
scatter('room by the synagogue',15,lambda:S(Y.uniform(38.9,44.6),Y.uniform(2.7,5.6)),ball,True)
scatter('house below it',17,lambda:S(Y.uniform(57,65.4),Y.uniform(9.2,23.5)),ball,True)
scatter('round tower',130,lambda:TC+Y.normal(0,8,2),ball)
scatter('upper entrance',100,lambda:wall(171.4+Y.normal(0,5),Y.normal(0,6)),ball)
scatter('breach',600,lambda:wall(61.2+Y.normal(0,11),Y.exponential(13) if Y.random()<.6 else -Y.exponential(10)),ball)
scatter('along the wall',700,lambda:wall(Y.uniform(2,180),Y.normal(3,13)),ball)
scatter('lower wall',60,lambda:wall(Y.uniform(180,288),Y.normal(2,9)),ball)
scatter('empty quarter',9,lambda:(-45+Y.normal(0,9),35+Y.normal(0,9)),ball)
scatter('mansion',3,lambda:KIT['mansion']+Y.normal(0,2,2),ball); scatter('basilica',4,lambda:KIT['basilica']+Y.normal(0,3,2),ball)
# the heap on the hillside some 300 m before the wall: a battery, or the place where the balls were cut
HP=wall(100,-300); side=11
for l in range(5):
    m=side-2*l
    for i in range(m):
        for j in range(max(1,m//2)): p=HP+np.array([(i-(m-1)/2),(j-(m//2-1)/2)])*.17+Y.normal(0,.02,2); y=float(natural(*p)); d=.17; put('ballista',p,y+.07+.13*l,Y.random()*6,d/.2,vary(BAS2,.16),2)
# arrows and bolts: those outside came from the town, those inside from the Romans
_in=float(np.arctan2(DT[1],DT[0]))
def shaft(names,inward):
    def f(p,y): put(names[int(Y.random()<.45)],p,y,(_in if inward else _in+np.pi)+Y.normal(0,.5),.92+.16*Y.random(),vary((1,1,1),.12),2)
    return f
near_=lambda sd:61.2+Y.normal(0,16) if Y.random()<.5 else Y.uniform(2,190) if Y.random()<.93 else Y.uniform(190,286)
scatter('arrows outside',1000,lambda:wall(near_(0),-1-Y.exponential(16)),shaft(('arrow','arrowflat'),False))
scatter('arrows inside',600,lambda:wall(near_(0),3+Y.exponential(14)),shaft(('arrow','arrowflat'),True))
scatter('bolts',100,lambda:wall(Y.uniform(2,285),3+Y.exponential(8)),shaft(('bolt','boltflat'),True))
scatter('rollers',10,lambda:wall(Y.uniform(5,175),4+Y.exponential(3)),lambda p,y:put('roller',p,y+.15,Y.random()*3,1,vary(BAS),2))
# fires and pots of those who fled into the synagogue, the ovens on the square by the oil press, and one oven at the basilica
POT_=c(104,84,70)
for s,t in((34.0,11.5),(34.0,17.),(34.1,22.4)):
    y=Gat(S(s,t)); put('hearth',S(s,t),y,Y.random()*6,1,vary(BAS,.1),2)
    for _ in range(3): a=Y.random()*6.3; p=S(s+.1+.35*abs(np.cos(a)),t+.75*np.sign(np.sin(a))); put('jar2',p,Gat(p),a,.7+.2*Y.random(),vary(POT_,.15),2)
F=OIL; y=228.1
for x in(.6,3.2,10.8): put('tabun',F(x,-.95),lie(F(x,-.95)),0,1,(1,1,1),2)
for x in(1.25,1.6,2.5,3.9,4.3,8.6,8.95,10.1): p=F(x,-.75-.3*Y.random()); put('jar2' if Y.random()<.7 else 'jar',p,lie(p),Y.random()*6,.75+.2*Y.random(),vary(POT_,.15),2)
F=BAS_; put('tabun',F(3.6,-1.),lie(F(3.6,-1.)),0,1,(1,1,1),2); put('jar',F(4.4,-.9),lie(F(4.4,-.9)),1,1,vary(POT_,.15),2)
# ---- the other presses, there in peace and war
def plot(e,n): h=min(houses,key=lambda h:np.hypot(h[0]-e,h[1]-n)); P0,P1,Q0,Q1=[np.array(q) for q in h[5:9]]; w=np.hypot(*(P1-P0)); e_=(P1-P0)/w; return h,w,(lambda x,y:P0+e_*x+np.array([e_[1],-e_[0]])*y),float(np.arctan2(e_[1],e_[0]))
def clear(F,x0,x1,y0,y1,f):    # takes away the small things that stood there
    global inst
    A,U,V=F(0,0),F(1,0)-F(0,0),F(0,1)-F(0,0); keep=[]
    for i in inst:
        q=np.array([i[1],-i[3]])-A; u,v=q@U,q@V
        if not(x0<u<x1 and y0<v<y1 and abs(i[2]-f)<.6 and i[0] in('jar','jar2','bowl','basket','mat','mill','tabun','wood','loom')): keep.append(i)
    inst[:]=keep
# west end: a large crushing basin lies on the surface there. The house round it, the lever and the pots are a guess
h,w,F,yw=plot(-387.4,-191.); f=h[2]; clear(F,.2,w-.2,.2,7.6,f); put('crusher',F(1.55,1.55),f,yw); box(F(.6,1.55),F(2.5,1.55),1.9); put('press',F(4.9,5.45),f,yw+np.pi); box(F(3.1,5.45),F(7.3,5.45),.7)
for x,y in((6.2,.7),(6.6,.75),(7.1,.7),(7.6,.8),(8.1,1.4),(8.2,1.9)): put('jar',F(x,y),f,x*3,1,vary(c(176,120,84)))
for x,y in((5.5,2.9),(6.1,3.),(6.7,3.)): put('basket',F(x,y),f,x)
KIT['westPress']=F(4.,-1.5)
# the flour mill in the house above the large press: an hourglass mill of basalt and a hand mill beside it
h,w,F,yw=plot(-217.2,-199.9); f=h[2]; clear(F,.2,w-.2,.2,3.2,f); put('hourmill',F(1.95,1.75),f,yw); box(F(1.4,1.75),F(2.5,1.75),1.1); put('mill',F(6.9,2.5),f,yw+1.57)
for x,y in((.65,.65),(.7,2.85),(6.,.7),(6.5,.65)): put('sack',F(x,y),f,x)
for x,y in((7.2,.7),(7.3,1.2)): put('jar',F(x,y),f,x,1,vary(c(176,120,84)))
KIT['mill']=F(4.3,-1.5)
# the old press of the quarter that was left empty about 10 BCE: a crushing stone, two basins and six weights, among fallen walls
OP=None
for _ in range(4000):
    p=np.array([Y.uniform(-75,-20),Y.uniform(15,60)]); g=[Gat(p+np.array(q)*1.9) for q in((0,0),(1,0),(-1,0),(0,1),(0,-1))]
    if gridk(p)==2 and max(g)-min(g)<.6 and all(free(p+np.array(q)*r) for r in(.5,1.2,1.8) for q in((1,0),(-1,0),(0,1),(0,-1),(.7,.7),(-.7,.7),(.7,-.7),(-.7,-.7))): OP=p; break
print('old press at',OP)
if OP is not None:
    inst[:]=[i for i in inst if not(i[0]=='stone' and i[9]==0 and np.hypot(i[1]-OP[0],-i[3]-OP[1])<2.2)]
    plants[:]=[q for q in plants if np.hypot(q[1]-OP[0],q[2]-OP[1])>3]
    at=lambda x,z:OP+np.array([x,z]); T=vary(BAS,.08)
    put('crushstone',at(.1,1.05),Gat(at(.1,1.05))-.03,.7,1,T); put('pressbed',at(-.95,-.2),Gat(at(-.95,-.2))-.06,0,1,T); put('pressbed',at(.35,-.45),Gat(at(.35,-.45))-.08,2,.8,T)
    for x,z in((1.35,.5),(1.75,-.1),(1.3,-.7),(.9,-1.45),(.1,-1.6),(1.85,-1.)): p=at(x,z); put('weight',p,Gat(p)-.07*Y.random(),Y.random()*6,.9+.2*Y.random(),vary(BAS,.12))
    KIT['oldPress']=at(-.2,-2.3)
print('found',FOUND,'heap at',HP.round(1))
KIT.update({k:[round(float(v[0]),2),round(float(v[1]),2)] for k,v in KIT.items()})

# The city wall as Josephus' men had thickened it: heights of its foot and widths after table 2.1 of the report.
SEG=[(2,31,2.0),(31,56,2.2),(56,59.5,2.1),(59.5,63,2.1),(63,66,2.1),(66,75,4.0),(75,83.5,3.1),(83.5,107.5,2.5),(107.5,143.5,2.1),(143.5,155.5,1.5),(155.5,166,2.0),(177,189.5,2.0),(189.5,212,3.0),(212,235.5,4.2),(235.5,251.5,1.7),(269,290.5,1.7)]
CT=BAS*.98; X_=[(99,CITY,CT,0)]
def wtop(s): return float(np.interp(s,ST[:,0],ST[:,1]))+5.6
from ground import ST
low_=lambda pts:min(min(float(natural(*p,False)),float(natural(*p)),Gat(p)) for p in pts)     # the foot stands on the lowest ground, small dips included
def seg(s0,s1,th,top,state=0,ends=(0,0),low=None,tint=None):
    a,b=wall(s0,th/2),wall(s1,th/2); g=low_([wall(s,t) for s in np.linspace(s0,s1,5) for t in(-.3,0,th,th+.3)]); face_=[(99,CITY,vary(CT if tint is None else tint,.04),0)]; thick(a,b,g-1. if low is None else low,top,th,face_,face_,(),state,ends=(1,1),q=0,cap=True)      # going down the wall the town is on the right
for s0,s1,th in SEG:
    n=max(1,round((s1-s0)/3.6)); br=s0==59.5
    for k in range(n):
        p,q=s0+(s1-s0)*k/n,s0+(s1-s0)*(k+1)/n; top=max(wtop(q),271.9 if 31<=p<54 else 0); seg(p,q,th,top,1 if br else 0)
        seg(p,q,.5,top+1.15,1 if br else 0,low=top)                                   # breastwork on the outer edge
for s0,s1 in((31,37.5),(49.6,53.4)):                                         # rooms behind the synagogue filled with stone: a solid wall 6 m thick
    seg_=S(s0,4.1),S(s1,4.1); thick(*seg_,262,271.9 if s0<40 else 270.5,3.9,X_,X_,ends=(1,1),q=0,cap=True)
# the breach by the synagogue
# the Roman bank of earth: level across for 8 m, steep sides, leaning on the slope; it ends as a heap of rubble inside the breach
BANK=dict(s=61.2,w=4.2,t=[-60,-46,-6,0,3,8],y=[Gat(wall(61.2,-46))-6.5,Gat(wall(61.2,-46))+.1]+[max(Gat(wall(61.2,t)) for t in(-6,-1,0))+1.4]*2+[Gat(wall(61.2,3))+.9,Gat(wall(61.2,8))-1.4],k=1.15)
def bank(s,t): return float(np.interp(t,BANK['t'],BANK['y']))-max(0,abs(s-61.2)-(4.2 if t<=0 else 1.3))*BANK['k']
Gb=lambda s,t:max(Gat(wall(s,t)),bank(s,t))
for k,(p,q,h) in enumerate(((59.5,60.4,2.6),(60.4,61.6,.7),(61.6,63,2.0))): seg(p,q,2.1,Gat(wall(p))+h,2)
for k in range(70): s,t=R.normal(61.2,1.7),R.normal(.3,3.2); put('stone',wall(s,t),Gb(s,t)+.05+max(0,.6-abs(t)*.2)*R.random(),R.random()*6,.7+1.1*R.random(),vary(CT,.15),2)
for k in range(22): s,t=R.normal(61.2,4),R.uniform(-14,9); put('ballista',wall(s,t),Gb(s,t)+.08,0,.6+.9*R.random(),vary(BAS2),2)
# round tower on the crest
TC=wall(-3.6,3.4); n=26; RO,RI=6.2,4.6; TB=287.5
for k in range(n):
    a0,a1=[2*np.pi*(k+z)/n for z in(0,1)]; am=(a0+a1)/2; d=lambda a,r:TC+np.array([np.cos(a),np.sin(a)])*r; outw=np.dot(d(am,1)-TC,-DT)            # 1 = side facing the enemy
    for st,h in((1,301.),(2,301. if outw<-.2 else 291.+2*R.random())):
        g=low_([d(q,RO+.3) for q in(a0,am,a1)])-1; op=[(.45,.95,h-g-4.5,h-g-3.3)] if k%5==0 and h>300 else []
        def drum(ro,ri,y0,y1,op=()):
            face(d(a0,ro),d(a1,ro),y0,y1,CITY,vary(CT,.04),op,st); face(d(a1,ri),d(a0,ri),y0,y1,CITY,vary(CT,.04),[(2*ri*np.sin(np.pi/n)-q[1],2*ri*np.sin(np.pi/n)-q[0],q[2],q[3]) for q in op],st)
            quad(P3(d(a0,ro),y1),P3(d(a1,ro),y1),P3(d(a1,ri),y1),P3(d(a0,ri),y1),L_RUB,CT,1.2,st)
        drum(RO,RI,g,h,op)
        if st==1: box(d(a0,(RO+RI)/2),d(a1,(RO+RI)/2),RO-RI+.1,st,h)
        if k%2==0 and h>300: drum(RO,RO-.5,h,h+.9); face(d(a0,RO-.5),d(a0,RO),h,h+.9,CITY,CT,(),st); face(d(a1,RO),d(a1,RO-.5),h,h+.9,CITY,CT,(),st)
    quad(P3(TC,299.4),P3(d(a0,RI),299.4),P3(d(a1,RI),299.4),P3(TC,299.4),L_EARTH,ROOF,1.5,1)
for k in range(90): a=np.arctan2(*(-DT)[::-1])+R.normal(0,.6); p=TC+np.array([np.cos(a),np.sin(a)])*(6+abs(R.normal(0,7))); put('stone',p,Gat(p)+.05,R.random()*6,.8+1.3*R.random(),vary(CT,.15),2)
# twin towers and the narrow gate between them (Passage 4020, 1.3 m); the closing wall belongs to the siege
def tower(s0,s1,t0,t1,h,door=None):
    g0=low_([wall(s,t) for s in np.linspace(s0-.3,s1+.3,4) for t in np.linspace(t0-.3,t1+.3,4)]); g=min(float(natural(*wall(s,t),False)) for s in(s0,s1) for t in(t0,t1)); q=[wall(s0,t0),wall(s1,t0),wall(s1,t1),wall(s0,t1)]; T=g+h
    for k in range(4):
        a,b=q[k],q[(k+1)%4]; l=np.hypot(*(b-a)); e=(b-a)/l*.395; thick(a-e,b+e,g0-1,T,.8,X_,X_,[(l/2+.195,l/2+.595,h-1.2+g-g0,h-.2+g-g0)],q=0,ends=(1,1)); e*=.55; thick(a-e,b+e,T,T+.9,.45,X_,X_,solid=False,q=0,ends=(1,1))
    slab(*q,T-.15,L_EARTH,ROOF)
    return g
GG=float(natural(*wall(171.4,0),False))
tower(166.3,170.6,-1.6,3.3,9); tower(172.3,176.7,-1.6,3.0,9); seg(166,166.4,2,wtop(166)); seg(176.6,177.2,2,wtop(177)-.3)
road([wall(171.45,-9),wall(171.45,-2),wall(171.45,4.5),wall(171.45,9)],[float(natural(*wall(171.45,-9),False)),GG,GG+.6,float(natural(*wall(171.45,9),False))],2.0,5); horiz(wall(170.75,-1.6),wall(172.15,-1.6),wall(170.75,3.3),GG+.35,PAVE,BAS)
thick(wall(170.6,-1.2),wall(172.3,-1.2),GG+2.6,GG+6.,.8,X_,X_,solid=False); thick(wall(170.7,-1.1),wall(172.2,-1.1),GG-.4,GG+2.6,1.,X_,X_,(),2)
# water gate by the stream
tower(251.6,256.2,-3.4,1.6,7.5); tower(262.4,268.6,-2.2,2.4,7.5); thick(wall(256.2,.2),wall(258.2,.2),195,205.5,1.7,X_,X_,q=0); thick(wall(260.4,.2),wall(262.4,.2),194,204.8,1.7,X_,X_,q=0); thick(wall(258.2,.2),wall(260.4,.2),float(natural(*wall(259,0),False))+2.9,205.2,1.7,X_,X_,solid=False)
road([wall(259.3,-7),wall(259.3,0),wall(259.3,8)],[float(natural(*wall(259.3,t),False)) for t in(-7,0,8)],2.2,1)
# stairs up to the wall walk, and the ramp by the upper wall
for s in(22,72,100,135,198,228):
    th=next(q[2] for q in SEG if q[0]<=s<q[1]); a,b=wall(s+8,th+.75),wall(s,th+.75); ya=Gat(a); yb=wtop(s)-.1; k=int((yb-ya)/.24)
    if yb-ya<14:
        for i in range(k): p,q=a+(b-a)*i/k,a+(b-a)*(i+1)/k; Y=ya+(yb-ya)*(i+1)/k; o=DT*.6; face(p+o,p-o,Y-.26,Y,STEP,CT) if 0 else face(p-o,p+o,Y-.26,Y,STEP,CT); horiz(p-o,p+o,q-o,Y,STEP,CT*1.05); g=min(Gat(p+o),Gat(q+o),Gat((p+q)/2)); face(q+o,p+o,g-.4,Y,CITY,CT) if np.dot(np.array([ (p-q)[1],-(p-q)[0]]),DT)>0 else face(p+o,q+o,g-.4,Y,CITY,CT)
        box(a,b,1.2)
# cisterns east of the wall, 7 x 5 m
CI=wall(26,-30); 
# the Roman side, only in the siege: the bank and the covered ram on it
ts=[*np.arange(-60,-5.9,2.7),-4,-2,-.1]; SS=[-14,-11,-8.5,-6.3,-4.2,0,4.2,6.3,8.5,11,14]
def patch(ts,SS):
    for t0,t1 in zip(ts[:-1],ts[1:]):
        for a,b in zip(SS[:-1],SS[1:]):
            c=[(61.2+a,t0),(61.2+b,t0),(61.2+b,t1),(61.2+a,t1)]; z=[bank(*q) for q in c]
            if all(v<Gat(wall(*q))-.5 for v,q in zip(z,c)): continue
            q=[P3(wall(*q),v) for q,v in zip(c,z)]; q=q if np.cross(q[1]-q[0],q[3]-q[0])[1]>0 else q[::-1]; quad(*q,L_EARTH,vary(DIRT*.92,.03),1.2,2)
patch(ts,SS); patch([-.1,1.5,3,5,8],[-3.2,-2.2,-1.3,1.3,2.2,3.2])
put('ram',wall(61.2,-6),bank(61.2,-6),np.arctan2(-DT[1],-DT[0]),1,(1,1,1),2)          # its head is at -x
RAMP=dict(o=wall(61.2,0).tolist(),s=(wall(62.2,0)-wall(61.2,0)).tolist(),n=(wall(61.2,1)-wall(61.2,0)).tolist(),t=BANK['t'],y=[float(v) for v in BANK['y']],k=BANK['k'])
up=max((h for h in houses if h[3] in'AC' and h[2]>277),key=lambda h:h[2]+R.random(),default=houses[0])
KIT.update(breach=wall(61.2,3.8),breachOutside=wall(61.2,-9),wallTop=wall(50.5,4.3),roundTower=wall(5,5.5),towerFoot=wall(2,-9),upperTown=((np.array(up[5])+np.array(up[6]))/2),roofHouse=up[:2],summit=(-299,-67),ramp=wall(61.2,-40),ram=wall(61.2,-8),gate=wall(171.45,-6),gateInside=wall(171.45,8),waterGate=wall(259.3,-6),north=wall(41,-60),court=S(52.7,30))
KIT={k:[round(float(v[0]),2),round(float(v[1]),2)] for k,v in KIT.items()}

# The two ends of the road and the city around it.
import numpy as np
from kit import *
def build(g):
    M,R,V,X,Y,Z,NO,lime,floor,SEG,wall,backing,room,TERRA,leafy,palmleaf,hill,pave,risers,CREAM,HONEY=[g[k] for k in 'M R V X Y Z NO lime floor SEG wall backing room TERRA leafy palmleaf hill pave risers CREAM HONEY'.split()]
    on=lambda a,b:a<=SEG[1] and b>=SEG[0]
    # ---- hills: the Upper City to the west, the ridge of the City of David to the east
    def ground(x,s):
        b=hill(np.clip(s,-60,590)); w=np.interp(-x,[0,14,100,220,320],[-1,.5,20,52,60]); e=np.interp(x,[0,14,60,110,200],[-1,.5,np.interp(1,[0,1],[0,15]),4,-34]); k=np.clip((s+20)/80,.12,1); r=b+np.where(x<0,w,e)*k
        return np.where((x>0)&(s>570),np.minimum(r,b+2),r)
    def far_house(x,s,w,d,h,y):
        t=lime(.6)*(.9+R.random()*.12); L=[ASHLAR,RUBBLE,PLASTER][R.integers(3)]; o=V(x,s,y-3); H=h+3
        for a,u,l in((o,X,w),(o+X*w,NO,d),(o+X*w+NO*d,-X,w),(o+NO*d,-NO,d)):
            M.quad(a,u*l,Y*H,L,t*(.93+R.random()*.1),3,3,noise=.04)
            for i in range(int(l//2.6)):
                if R.random()<.6: n=np.cross(u,Y); q=a+u*(1+i*2.5+R.random()*.5)+Y*(H-1.9-R.random()*.4)+n*.03; M.quad(q,u*.5,Y*.75,EARTH,c(34,27,21))
        M.quad(o+Y*(H-.75),X*w,NO*d,PLASTER,t*.95,2,2)
        for a,u,l in((o,X,w),(o+X*w,NO,d),(o+X*w+NO*d,-X,w),(o+NO*d,-NO,d)): n=np.cross(u,Y); M.quad(a-n*.25+Y*(H-.8),u*l,Y*.8,PLASTER,t*.95,1,1,flip=True); M.quad(a-n*.25+Y*H,u*l,n*.25,PLASTER,t,1,1,flip=False)
    # terrain
    a,b=np.meshgrid(np.arange(-300,241,9.),np.arange(max(SEG[0]-60,-160),min(SEG[1]+80,760),9.)); hh=ground(a,b)-.6; hh=np.where((np.abs(a)<12)&(b>0),hh-3,hh); hh=np.where((np.abs(a)<37)&(b<9),np.minimum(hh,628),np.where(b<16,np.minimum(hh,636.),hh)); hh=np.where((a>0)&(b>565)&(b<800)&(a<230),np.minimum(hh,716),hh); hh=np.where((a>2)&(a<57)&(b>547)&(b<597),np.minimum(hh,712.8),hh); G=np.stack([a,hh,-b],-1); from scipy.ndimage import gaussian_filter as gf; q=gf(R.normal(size=a.shape),1.5); q=(q/q.std()).clip(-1,1)[...,None]*.5+.5; M.sheet(G,EARTH,c(190,166,124)*(1-q)+c(142,138,92)*q,flip=False)
    def tree(x,s,y,kind):
        if kind: h=5+R.random()*5; [leafy(V(x,s,y+h*(.12+.8*i/7)),Y*.2,(.75*(1-(i/7.)**2.2)+.12),34,c(62,80,48),.2,1) for i in range(8)]; M.beam(V(x,s,y-1),V(x,s,y+h*.3),.13,WOOD,c(110,92,72),6,far=1)
        else:
            h=2.2+R.random()*1.4; M.beam(V(x,s,y-1),V(x+.3,s,y+h),.22,WOOD,c(126,112,92),7,.6,.2,1)
            for i in range(9): an=R.random()*6.3; r=1.6*R.random()**.5; leafy(V(x+np.cos(an)*r,s+np.sin(an)*r,y+h+R.random()*1.5),Y*.5,.95,36,c(122,132,96)*(.85+.3*R.random()),.2,1)
    s=max(SEG[0]-30,-60)
    while s<min(SEG[1]+60,600):
        for sd in(-1,1):
            x=13.5+R.random()*3
            while x<(250 if sd<0 else 95):
                w,d,h=5+R.random()*6,5+R.random()*5,3+R.random()*3.6+(2.5 if R.random()<.2 else 0); q=s+R.random()*4-2; xx=-x-w if sd<0 else x; x+=w+(1+R.random()*2.5 if R.random()<.8 else 7)
                if (q<16 and abs(xx+w/2)<56) or (sd>0 and q>(570 if 52<xx<88 else 556)) or (sd<0 and q>552 and xx+w>-24) or R.random()<.07: continue
                if R.random()<.3: tree(xx-1.2,q+d+1.4,float(ground(np.array(xx-1.2),np.array(q+d+1.4)))-.5,R.random()<.35)
                far_house(xx,q,w,d,h,float(ground(np.array(xx+w/2),np.array(q+d/2))))
        s+=10.5
    if on(-90,18): pool(locals()|g)
    if on(556,700) or SEG[1]>500: temple(locals()|g)
def pool(g):
    M,R,V,X,Y,Z,NO,lime,wall,backing,pave,palmleaf,leafy=[g[k] for k in 'M R V X Y Z NO lime wall backing pave palmleaf leafy'.split()]
    y0=636.; big=1.25
    # esplanade; it narrows from 30 m into the 8 m street
    yt=g['TR'][0][2]; up=lambda s:y0+(yt-y0)*np.clip((s-2)/16,0,1)
    for s in np.arange(-12,18.5,1.17): e=min(s+1.17,18.05); a_,b_=(-34,30) if s<1.4 else (-16,16); pave(s,e,up(s),up(e),a_,b_,1.2); M.quad(V(a_,s,up(s)-.05),X*(b_-a_),V(0,e,up(e))-V(0,s,up(s)),EARTH,c(120,104,82),4,1)
    for s in np.arange(-67,-12,1.5):
        for a_,b_ in((-34,-30),(26,30)): pave(s,s+1.5,y0,y0,a_,b_,1.4); M.quad(V(a_,s,y0-.05),X*4,NO*1.5,EARTH,c(120,104,82))
    for sd in(-1,1):   # walls that close the corner between the open square and the street
        a,b=V(sd*4.1,18.6,0),V(sd*16,2,0); 
        for p,q in((V(sd*4.05,18.9,y0-.6),V(sd*16,18.9,y0-.6)),(V(sd*16,18.9,y0-.6),V(sd*16,1.5,y0-.6)),(V(sd*16,1.5,y0-.6),V(sd*36,1.5,y0-.6))):
            d=q-p; l=np.linalg.norm(d); u=d/l; n=norm(np.cross(u,Y)[None])[0]; n=n if (n@Z>0.5 or (abs(n@X)>.5 and n[0]*sd<0)) else -n; o=p; h=4.2+R.random()*1.6; 
            wall(o,u,l,h,'fine',[],n=n); backing(o,u,l,h,[],n); M.quad(o+Y*h,u*l,-n*.6,PLASTER,lime(1),6,1,flip=np.cross(u,-n)[1]<0)
    for x,s_ in((-31.5,-9),(-31.8,-30),(-31.6,-55),(27.4,-12),(27.2,-36),(-14.2,4),(-14.3,9),(12.2,3.6)):
        g['sukkah'](x-1.3,x+1.3,s_,s_+3,up(s_) if s_>0 else y0); [g['jar'](V(x+(R.random()-.5)*1.8,s_+.5+R.random()*2,up(s_)),(g['STORE'],g['TERRA'][R.integers(5)])) for _ in range(3)]; g['basket'](V(x+.4,s_-.5,up(s_)),g['GOODS'][R.integers(7)])
    for sd in(-1,1):
        for k in range(9): s_=3+k*1.6+R.random(); q=V(sd*(15.5-R.random()*.6),s_,up(s_)); g['jar'](q) if R.random()<.6 else g['basket'](q,g['GOODS'][R.integers(7)])
        g['stall'](sd*15.6,12.5,14.6,sd); g['awning'](sd*15.9,11.8,15.2,up(13)+2.7,sd,1.9,g['CL'][3 if sd>0 else 2],g['CL'][0])
    # the pool: three flights of five steps with landings between them (Reich and Shukron), on three sides
    x0,x1,s0,s1=-30.,26.,-66.,-12.; y=y0; ins=0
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
    # the dam and the city wall south of the pool, with two towers
    def big_wall(p,u,l,h,n,st='fine'): wall(p,u,l,h,st,[],n=n); backing(p,u,l,h,[],n)
    big_wall(V(-60,-67,y-1),X,120,y0-y+1.6,NO); M.quad(V(-60,-73,y0+.55),X*120,NO*6.1,PAVE,lime(),40,3,noise=.04); H=8.5
    big_wall(V(-60,-73,y0),X,120,H,NO,'ashlar')
    for x in np.arange(-60,60,2.2): M.box(V(x,-73.6,y0+H),X*1.2,Y*1.1,Z*-.6*-1,ASHLAR,lime(),.02,1)
    M.quad(V(-60,-75,y0+H),X*120,NO*2,PAVE,lime(),30,1)
    for x in(-34,24):
        for p,u,l,n in((V(x,-70.5,y0),X,8.5,NO),(V(x,-77,y0),NO,6.5,-X),(V(x+8.5,-77,y0),NO,6.5,X)): big_wall(p,u,l,13,n,'ashlar')
        M.quad(V(x,-77,y0+13),X*8.5,NO*6.5,PAVE,lime(),4,4); [M.box(V(x+i*1.95,-71.1,y0+13),X*1.1,Y*1.1,Z*.6,ASHLAR,lime(),.02,1) for i in range(5)]
    for sd,x in((-1,-34.),(1,30.)): u=NO; n=-sd*X; big_wall(V(x,-67,y0-.3),u,69,3.4,n,'side'); M.quad(V(x,-67,y0+3.1),NO*69,X*sd*.6,PLASTER,lime(1),20,1,flip=sd>0)
    for _ in range(26): g['tree'](R.random()*22+(33 if R.random()<.5 else -58),-R.random()*62,y0-3+3,R.random()<.25)
    # date palms by the water
    for x,s in((-31.5,-2),(28,-3),(-32,-20),(28.2,-26),(-32,-44),(28.2,-50),(-25,0),(22,0)):
        h=6+R.random()*3.5; b=V(x,s,y0); t=c(136,112,84); q=[b+Y*h*i/8+np.array([np.sin(i*.4)*.18,0,np.cos(i*.3)*.15]) for i in range(9)]
        for i in range(8): M.beam(q[i],q[i+1],.2-.006*i,THATCH,t*(.85+.2*R.random()),9,.88,0,1)
        for i in range(34): a=i*2.4; e=1.1-i/34*1.5; palmleaf(q[8],[np.cos(a),e,np.sin(a)],2.6+R.random()*.7,[c(104,120,66),c(120,130,74),c(150,140,86)][0 if i<20 else 1 if i<30 else 2],1)
def temple(g):
    M,R,V,X,Y,Z,NO,lime,floor,wall,backing,room,TERRA,leafy,far_house=[g[k] for k in 'M R V X Y Z NO lime floor wall backing room TERRA leafy far_house'.split()]
    SC_=586.; XW=7.45; P0=739.; WH=c(240,232,212)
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
    L=175.; h0=floor(SC_)-1; H=P0-h0
    herod(V(XW,SC_,h0),NO,L,H,-X); backing(V(XW,SC_,h0),NO,L,H,[],-X); herod(V(XW,SC_,h0),X,46,H,Z); backing(V(XW,SC_,h0),X,46,H,[],Z); herod(V(XW+46,SC_,h0-6),X,236,H+6,Z,1.1,1.8,4.); M.quad(V(XW+46,SC_,h0-12)-Z*.05,X*236,Y*(H+12),ASHLAR,WH*.8,50,12)
    # upper wall with pilasters, as at Hebron; the Royal Stoa (Ant. 15.411: aisles 50 ft, nave 100 ft)
    def upper(o,u,w,h,n):
        M.quad(o-n*.45,u*w,Y*h,ASHLAR,WH*.95,int(w/3),4,flip=np.cross(u,Y)@n<0); 
        for a in np.arange(.0,min(w,60),3.1): herod(o+u*a,u,1.5,h-1,n,1.1,.7,1.5,1); M.quad(o+u*(a+1.5)-n*.45,n*.45,Y*h,ASHLAR,WH*.9,1,4,flip=(np.cross(n,Y)@u)<0); M.quad(o+u*a-n*.45,n*.45,Y*h,ASHLAR,WH*.9,1,4,flip=(np.cross(n,Y)@u)>0)
        for a in np.arange(max(0,60//3.1*3.1),w,3.1): M.quad(o+u*a,u*1.5,Y*h,ASHLAR,WH*.97,1,4,flip=np.cross(u,Y)@n<0)
        for y,d,k in((h-1.,.16,.32),(h-.68,.3,.3),(h-.38,.42,.38)): q=o+Y*y-n*.5; M.quad(q+n*(.5+d),u*w,Y*k,PAVE,WH,int(w/3),1,flip=np.cross(u,Y)@n<0); M.quad(q,u*w,n*(.5+d),PAVE,WH*.9,int(w/3),1,flip=np.cross(u,n)[1]>0); M.quad(q+Y*k,u*w,n*(.5+d),PAVE,WH,int(w/3),1,flip=np.cross(u,n)[1]<0)
    upper(V(XW,SC_,P0),X,282,14.6,Z); upper(V(XW,SC_,P0),NO,34,14.6,-X); upper(V(XW,SC_+34,P0),NO,L-34,8.5,-X)
    TL=c(196,120,82)
    for a,b in((0,9),(24,34)): M.quad(V(XW,SC_+a,P0+14.6),X*282,NO*(b-a),CLAY,TL,40,2)
    for s,n in((SC_+9.,Z),(SC_+24.,NO)): M.quad(V(XW,s,P0+14.4),X*282,Y*13,ASHLAR,WH*.96,60,4,flip=n@Z<0); [M.quad(V(XW+4+i*6,s,P0+19)+n*.05,X*1.7,Y*3.6,EARTH,c(60,50,42),flip=n@Z<0) for i in range(45)]
    ap=P0+30.5; 
    for a,b,f in((SC_+8.2,SC_+16.5,0),(SC_+24.8,SC_+16.5,1)): M.quad(V(XW-.6,a,P0+27.2),X*283,V(0,b,ap)-V(0,a,P0+27.2),CLAY,TL,60,3,flip=bool(f))
    M.add([V(XW,SC_+9,P0+14.4),V(XW,SC_+24,P0+14.4),V(XW,SC_+24,P0+27.3),V(XW,SC_+16.5,ap-.1),V(XW,SC_+9,P0+27.3)],np.repeat((-X)[None],5,0),np.array([[0,0],[8,0],[8,7],[4,9],[0,7]]),ASHLAR,WH*.96,[(0,2,1),(0,4,2),(4,3,2)])
    # the Temple itself beyond: 100 cubits high and wide in front, 60 behind (Middot 4:6-7), white stone and gold
    cx,cs=140.,SC_+215.; cu=.5; GO=c(236,190,96)
    for w,d,x in((100*cu,11.,cx+30),(60*cu,45.,cx-15)):
        for o,u,l in((V(x,cs-w/2,P0),X,d),(V(x+d,cs-w/2,P0),NO,w),(V(x+d,cs+w/2,P0),-X,d),(V(x,cs+w/2,P0),-NO,w)): M.quad(o,u*l,Y*51,PAVE,c(250,246,236),8,10); M.quad(o+np.cross(u,Y)*.1+Y*47,u*l,Y*2.2,CLAY,GO,8,1)
        M.quad(V(x,cs-w/2,P0+50),X*d,NO*w,PAVE,WH,4,4)
    # ---- the upper street: 8.5 m between raised curbs, slabs to 3 m long, shops against the wall
    ST=565.
    TR=g['TR']; risers=g['risers']; bed=lambda a,b,x0,x1,dy=0.: M.quad(V(x0,a,floor(a+.001)-.05+dy),X*(x1-x0),V(0,b,floor(b-.001))-V(0,a,floor(a+.001)),EARTH,c(120,104,82),max(1,int((x1-x0)/5)),1)
    def rows(s0,s1,step=1.7):     # the same steps and landings, cut into short rows
        for i,(a,b,y0,y1) in enumerate(TR):
            a_,b_=max(a,s0),min(b,s1); 
            if b_-a_<.05: continue
            k=max(1,round((b_-a_)/step)); e=np.linspace(a_,b_,k+1); yy=lambda s:y0+(y1-y0)*(s-a)/(b-a)
            for q in range(k): yield e[q],e[q+1],yy(e[q]),yy(e[q+1]),(TR[i-1][3] if i and q==0 and a>=s0 else None)
    for a,b,ya,yb,low in rows(ST,684,1.5):
        up=norm(np.array([[0,yb-ya,a-b]]))[0]; nn=np.cross(X,up); l=np.linalg.norm([b-a,yb-ya])
        for sd in(1,-1):
            x=4.25 if sd>0 else -4.6; M.stone(V(x,a,ya+.24),X,up,nn,.35,l-.008,0,PAVE,lime(.5),.03,.05,(1,2),0,.01); M.stone(V(4.25 if sd>0 else -4.25,a,ya-.25),up,Y,-sd*X,l-.008,.49,0,PAVE,lime(.5)*.95,.02,.03,(2,1),0,.01)
            if low is not None or a==ST: M.stone(V(x,a,ya-.3),X,Y,Z,.35,.54,0,PAVE,lime(.5)*.95,.02,.03)
    # the paved street that runs east below the southern wall, and the foot of the great stairs
    for a,b,ya,yb,low in rows(557,586.2):     # the open ground below the southern wall climbs with the street
        g['pave'](a,b,ya,yb,4.6 if a>=ST else 4.02,46,1.7); bed(a,b,4.0,46)
        if low is not None: risers(a,low,ya,4.6 if a>=ST else 4.02,46)
    for p,u,l,n in((V(4.2,556.9,floor(557)-.3),X,42,NO),(V(46,556.9,floor(557)-.3),NO,29.4,-X)):     # low walls close the open ground on the south and east (a guess)
        h=5.2 if n@X else 3.2; wall(p,u,l,h,'fine',[],n=n); backing(p,u,l,h,[],n); M.quad(p+Y*h,u*l,-n*.6,PLASTER,lime(1),12,1,flip=np.cross(u,-n)[1]<0); M.quad(p-n*.6,u*l,Y*h,PLASTER,lime(),12,1,flip=np.cross(u,Y)@n>0)
    for a,b,ya,yb,low in rows(556,ST):
        g['pave'](a,b,ya,yb,-20,-4.02,1.4); bed(a,b,-20,-4.)
        if low is not None: risers(a,low,ya,-20,-4.02)
    for a,b,ya,yb,low in rows(ST,684):
        g['pave'](a,b,ya+.2,yb+.2,-5.35,-4.6,1.3); bed(a,b,-5.4,-4.6,.2); bed(a,b,-4.7,4.7)
        if low is not None or a==ST: risers(a,(low or ya)+.0,ya+.2,-5.35,-4.6)
    for a,b,ya,yb,low in rows(621.9,684): g['pave'](a,b,ya+.2,yb+.2,4.6,7.6,1.4); bed(a,b,4.5,7.6,.2)
    M.quad(V(4.5,684,floor(683)),X*3.2,NO*16,PAVE,lime(.5),2,8)
    a=615.; 
    while a<684: w=5.5+R.random()*4; w=684-a if 684-a-w<5 else w; g['house'](-1,a,a+w,True,True,x=-5.25); a+=w
    # north of the trial: the bridge to the Temple Mount (Wilson's Arch) and roofs beyond
    y=floor(683); o=V(-16,700,y-1); u=X; hs=[(9.,17.,0,6.8)]; herod(o,X,23.4,16,Z,1.1,1.2,2.6,1,hs); backing(o,X,23.4,16,hs,Z); M.quad(o+X*8+NO*14+Y*0,X*10,Y*8,PLASTER,c(196,180,150),3,3); M.quad(V(-20,684,y-.02),X*28,NO*30,PAVE,lime(.5),10,10,noise=.02); M.quad(V(-16,700,y+15),X*23.4,NO*14,PAVE,lime(1),4,4)
    # shops between street and wall
    y=floor(586.5); wall(V(4.62,SC_+1,y-.4),X,2.85,4.0,'fine',[],n=Z); backing(V(4.62,SC_+1,y-.4),X,2.85,4.0,[],Z); g['pave'](SC_-.1,SC_+1,y,y,4.6,7.6,1.4); M.quad(V(4.5,SC_-.3,y-.05),X*3.1,NO*1.5,EARTH,c(120,104,82))
    for i in range(9):
        a=SC_+1+i*3.9; 
        if 597.<a+3.4 and a<614: pass
        y=floor(min(a+1.9,683))-.1; u=NO; o=V(4.62,a,y); wall(o,u,3.9,3.7,'fine',[(1.05,2.85,0,2.35)],n=-X); backing(o,u,3.9,3.7,[(1.05,2.85,0,2.35)],-X); M.box(o+u*.8+Y*2.35+X*.32,u*2.3,Y*.42,-X*.36,ASHLAR,lime(1),.012,1); room(o+u*1.05+Y*.12+X*.3,u,-X,1.8,2.5,2.4,c(214,200,172)); M.quad(o+Y*3.7,X*2.85,NO*3.9,PAVE,lime(),3,3)
    # ---- Robinson's Arch: 12 m north of the corner, 15.2 m wide, 12.7 m span, 17.5 m above the street
    a0,a1=SC_+12,SC_+27.2; xa,xb=XW,XW-12.7; ys=floor(a0); r=6.35; crown=ys+17.5; sp=crown-r; mx=(xa+xb)/2; n=21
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
    herod(V(px,a0,ys-.1),X,3.6,hp+4,Z); herod(V(px,a1,ys-.1),X,3.6,hp+4,NO); M.quad(V(px-6,a0,dk-1),X*9.7,NO*15.2,PAVE,lime(1),8,12); herod(V(px-6,a1,ys-1),NO*0+X,6,hp+7,NO) 
    # the flight that climbs from the south on six rising vaults, 35 m long, 5 m each
    f0=a0-35; xl=xb-9.6; yb=floor(f0); N=int((dk-1-yb)/.2)
    for i in range(N):
        s=f0+35*i/N; y=yb+(i+1)*.2; x=xl
        while x<xb-.02: w=min(1.4+R.random()*1.2,xb-x); w=xb-x if xb-x-w<.7 else w; M.stone(V(x,s,y),X,NO,Y,w-.006,35/N+.02,0,PAVE,lime(1),.012,.03,(1,1),0,.006); M.stone(V(x,s,y-.2),X,Y,Z,w-.006,.2,0,PAVE,lime(1)*.95,.012,.03,(1,1),0,.006); x+=w
    top=lambda a:yb+(dk-1-yb)*np.clip(a/35,0,1)+.95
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
        wall(o,NO,35,dk-yb+1.2,'ashlar',[],n=nn,skip=sk)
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

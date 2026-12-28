# What ties the street to the live city: its line, the gaps for side lanes, ground beside it, lamps, caps on cut houses.
import json,numpy as np
from kit import *
D=json.load(open('../../lv/dump.json')); _f=lambda k:np.array([np.nan if q in('',None,'null') else float(q) for q in (D[k] if isinstance(D[k],list) else D[k].split(','))]).reshape(-1,121)
O=_f('o'); BOX=[tuple(float(a) if a not in('','null') else 0. for a in q.split(',')[:6]) for q in D['s']]
KN=np.array([[-870,0],[-837,0],[-782,-5.96],[-728,-3.1],[-693,0],[-652,2.73],[-586,-1.52],[-547,-5.73],[-498,-5.24],[-432,1.92],[-390,3.67],[-350,0],[-320,0]],float)
_j=json.load(open('shift.json'))   # the game's own curve, every metre from X=-870 to -320
def bend(s):
    s=np.asarray(s,float); b=np.interp(s-866.5,np.arange(-870,-319),_j,left=0,right=0); t=np.clip((s-548)/26,0,1); return b+1.95*t*t*(3-2*t)
GAPS={-1:[(17.5,173.2),(177.8,524.7),(538.3,560)],1:[(19.6,353.9),(365.1,524.7),(538.3,560)]}
R_=17.6
def ground(x,s):     # height of the live ground in street metres
    X=s-866.5+940; Z=x+bend(s)+60; i=np.clip(np.floor(X).astype(int),0,839); j=np.clip(np.floor(Z).astype(int),0,119); a,b=X-i,Z-j; f=lambda p,q:O[p,q]; return (f(i,j)*(1-a)*(1-b)+f(i+1,j)*a*(1-b)+f(i,j+1)*(1-a)*b+f(i+1,j+1)*a*b)+732.2
def strip(g):       # the ground between street and old terrain, and stone edges where no house stands
    M,V,NO,lime,pave,TR,floor=[g[k] for k in 'M V NO lime pave TR floor'.split()]; X,Y,Z=np.eye(3)
    for a,b,x0,x1 in((17.5,546,-R_,R_),(546,589.9,-R_-2,R_),(589.9,803.6,-R_-2,9.)):
        for sg,p,q in((-1,x0,-4.3),(1,4.3,x1)):
            ks=[(a,173.3),(177.7,b)] if sg<0 and a<20 else [(a,354.),(365.,b)] if a<20 else [(a,b)]      # the lanes keep their own paving
            for k0,k1 in ks:
                m=int((k1-k0)/80)+1; e=np.linspace(k0,k1,m+1)
                for s0,s1 in zip(e[:-1],e[1:]):
                    u,w=np.meshgrid(np.linspace(p,q,8),np.linspace(s0,s1,int((s1-s0)/1.6)+2)); h=ground(u,w)-.03
                    if s0<545: t=np.clip((17.6-abs(u))/7,0,1); fl=np.vectorize(lambda z:min(floor(z-.8),floor(z),floor(z+.8)))(w)-.16; h=h*(1-t)+np.minimum(h,fl)*t
                    else: h=np.minimum(h,715.15)
                    M.sheet(np.stack([u,h,-w],-1),EARTH,c(188,166,128),uv=np.stack([u,w-round(s0/16)*16],-1)/SC[EARTH],flip=False)
    H=g['hill']
    for sd in(-1,1): 
        x0,x1=(4.5,17.4) if sd>0 else (-17.4,-4.5); pave(524.7,538.3,H(524.7)+.012,H(538.3)+.012,x0,x1,1.5)
        for a,b,y0,y1 in TR:
            for p,q in(((-2,GAPS[sd][0][0]),(524.7,538.3))+(((560,575.5),) if sd<0 else ((353.9,365.1),(560,567.5)))+(((173.2,177.8),) if sd<0 else ())):
                a_,b_=max(a,p),min(b,q)
                if b_-a_<.05: continue
                f=lambda s:y0+(y1-y0)*(s-a)/(b-a); n=max(1,round((b_-a_)/1.3)); e=np.linspace(a_,b_,n+1); lane=(p in(173.2,353.9,524.7) or a>545)
                for i in range(n):
                    xa=4. if sd>0 else -4.5; k=0. if lane else .1; M.stone(V(xa,e[i],f(e[i])+k),X,NO,Y,.5,e[i+1]-e[i]-.006,0,PAVE,lime(.5),.02,.04,(1,1),0,.01)
                    M.stone(V(4.5 if sd>0 else -4.5,e[i],f(e[i])-.6),NO,Y,sd*X,e[i+1]-e[i]-.006,.6+k,0,PAVE,lime(.5)*.95,.02,.03); 
                    if k: M.stone(V(4.*sd,e[i],f(e[i])-.2),NO,Y,-sd*X,e[i+1]-e[i]-.006,.2+k,0,PAVE,lime(.5)*.95,.02,.03)
                    elif i==0: M.stone(V(xa,e[i],f(e[i])-.4),X,Y,Z,.5,.4,0,PAVE,lime(.5),.02,.03)
def lamps(g):
    M=g['M']
    for x0,z0,x1,z1,y0,y1 in BOX:
        s,z=(x0+x1)/2+866.5,(z0+z1)/2+164.5
        if abs(x1-x0-.24)>.02 or abs(z1-z0-.24)>.02 or not 17<s<595: continue
        x=z-float(bend(s)); 
        if abs(x)>5.2 or y1-y0>1.7: continue
        at=np.array([x,0,-s]); h=y1-.18+732.2; f=min(g['floor'](s),y0+732.2); t=c(150,112,80)
        M.lathe(at,[(.2,f-.05),(.2,f+.06),(.11,f+.1),(.075,f+.3),(.07,h-.2),(.12,h-.1),(.15,h-.03),(.15,h)],CLAY,t,12); M.lathe(at,[(.06,h),(.105,h+.03),(.1,h+.07),(.05,h+.088),(.03,h+.08)],CLAY,c(196,122,82),14); M.beam(at+[0,h+.045,-.06],at+[0,h+.075,-.17],.032,CLAY,c(196,122,82),7,.7)
def caps(g):         # old houses that reach into the street's strip are cut at its edge: close the cut
    M,V,NO,lime=[g[k] for k in 'M V NO lime'.split()]; Y=np.eye(3)[1]; n=0
    for x0,z0,x1,z1,y0,y1 in BOX:
        s0,s1=x0+866.5,x1+866.5
        if x1-x0<5 or z1-z0<5 or s1<17.5 or s0>803 or y1-y0<2: continue
        for sd in(-1,1):
            if sd>0 and s1>546: continue
            a,b=max(s0,17.5),min(s1,803.5); m=(a+b)/2; q=sd*R_; z=q+(float(bend(m)) if m<546 else 0)-164.5
            if not(z0<z-.05 and z1>z+.05): continue
            if sd<0 and 160<m<190: continue
            if m>540: print('cap',x0,x1,z0,z1,y0,y1)
            if m>546: q=q-1.95
            for k in np.arange(a,b,3.): e=min(k+3.,b); M.quad(V(q+sd*.02,k,y0+732.2),NO*(e-k),Y*(y1-y0),RUBBLE,c(206,186,150)*(.92+.1*g['R'].random()),2,4,flip=sd>0,noise=.03)
            n+=1
    print('caps',n)
def proxies(g):      # the rest of the city, only to stop and return light: far=2 is never drawn
    M,V,NO=[g[k] for k in 'M V NO'.split()]; X,Y,Z=np.eye(3); n=0
    for x0,z0,x1,z1,y0,y1 in BOX:
        s0,s1=x0+866.5,x1+866.5; b=float(bend((s0+s1)/2)); a0,a1=z0+164.5,z1+164.5
        if (x1-x0)*(z1-z0)<6 or y1-y0<1.5 or y1-y0>60: continue
        if s1>17 and s0<546 and a1>-R_+b and a0<R_+b:
            if a0<-R_+b and a1<0: a1=-R_+b-.1
            elif a1>R_+b and a0>0: a0=R_+b+.1
            else: continue
        elif s1>546 and a0<11.6 and a1>-R_: continue
        elif s1<-2 and a1>-35 and a0<35: continue
        o=V(a0-b,s0,y0+732.2); u=X*(a1-a0); d=NO*(s1-s0); h=Y*(y1-y0); t=c(206,188,154)
        for p,q,r in((o,u,h),(o+u,d,h),(o+u+d,-u,h),(o+d,-d,h),(o+h,u,d)): M.quad(p,q,r,ASHLAR,t,far=2)
        n+=1
    s=np.arange(-72,804,4.)
    for x0,x1 in((-58,-R_),(R_,58)):
        u,w=np.meshgrid(np.linspace(x0,x1,12),s); h=ground(np.clip(u,-58,58),w)-.1; h=np.where((u>9)&(w>597),732.2-.05,h); M.sheet(np.stack([u,h,-w],-1),EARTH,c(190,168,128),flip=False,far=2)
    M.quad(V(-70,17.4,630),X*140,-NO*110,EARTH,c(190,168,128),8,8,flip=True,far=2); M.quad(V(11.6,597,732.1),X*150,NO*207,PAVE,c(230,220,196),8,8,far=2); print('proxies',n)

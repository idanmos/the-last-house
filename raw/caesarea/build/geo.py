# The plan of Caesarea in 66 CE, in metres from 32.5005 N, 34.8925 E: e = east, n = north, y = height above the sea.
# FACT = measured remains (Porath in NEAEHL, Patrich, Raban; positions from today's ruins and a satellite picture of the sunken moles).
import numpy as np, json, shapely
from shapely.geometry import Polygon, LineString, Point
from scipy.ndimage import distance_transform_edt as edt, map_coordinates as mc, gaussian_filter as gf
class Fr:                                            # local frame: a to the east side, b to the north side, turned deg from north to east
    def __init__(s,e,n,deg): t=np.radians(deg); s.o=np.array([e,n],float); s.ua=np.array([np.cos(t),-np.sin(t)]); s.ub=np.array([np.sin(t),np.cos(t)]); s.A=np.array([s.ua[0],0,-s.ua[1]]); s.B=np.array([s.ub[0],0,-s.ub[1]]); s.deg=deg
    def en(s,a,b): return s.o+np.asarray(a)[...,None]*s.ua+np.asarray(b)[...,None]*s.ub
    def P(s,a,b,y): e=s.en(a,b); return np.array([e[0],y,-e[1]],float)
    def ab(s,e,n): d=np.stack([np.asarray(e)-s.o[0],np.asarray(n)-s.o[1]],-1); return d@s.ua,d@s.ub
    def poly(s,a0,b0,a1,b1): return Polygon([s.en(a,b) for a,b in((a0,b0),(a1,b0),(a1,b1),(a0,b1))])
TEM=Fr(-75,80,31)            # FACT: the temple's place and turn
CITY=Fr(-130,-12,11.6)       # FACT: turn of the street grid; insulae 65 x 95 m
IW,IL,ST=65.,95.,6.          # street width is a guess
AE,BN,BS=390.,699.,-560.     # east wall is a guess; north wall 560 m from the platform (FACT), south wall beyond the theatre (FACT)
HIP=Fr(-149,-92,9.85)        # east edge of the arena; b=0 near the north
HL,HW=301.,50.3; HB1=34.; HB0=HB1-HL       # arena from b=HB0 to HB1, a from -HW to 0
THE=Fr(-134,-489,21.5)      # theatre: centre of its half circle; opens to the west (a<0)
PAL=Fr(-263,-371,9.85)       # palace, upper court in the middle
BAS=(-170.,-30.,-78.,140.)   # inner basin in the temple frame
SM=np.array([(-168,112),(-215,132),(-280,155),(-350,176),(-400,184),(-450,202),(-520,256),(-570,312),(-597,390),(-592,465),(-560,522),(-500,550),(-478,552)],float)  # sunken main mole (satellite)
NM=np.array([(-150,497),(-240,506),(-330,517),(-422,529)],float)
def smooth(P,step=2.):
    from scipy.interpolate import CubicSpline; d=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; t=np.linspace(0,d[-1],400); Q=CubicSpline(d,P)(t); d=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))]; k=int(d[-1]/step)+1; t=np.linspace(0,d[-1],k); return np.stack([np.interp(t,d,Q[:,i]) for i in(0,1)],1)
def _coast():
    o=json.load(open('../geo/ov.json')); L=[]
    for r in o:
        if r['ty']!='water': continue
        g=shapely.from_geojson(r['g'])
        for q in getattr(g,'geoms',[g]):
            if q.geom_type=='Point': continue
            c=np.array((q.exterior if q.geom_type=='Polygon' else q).coords); L.append(np.stack([(c[:,0]-34.8925)*94370,(c[:,1]-32.5005)*111000],1))
    return L
E0,N0,W_,H_,CS=-760.,-760.,1280,1640,1.
def make():
    from PIL import Image,ImageDraw
    big=max(_coast(),key=len); i=np.where((big[:,1]>-1500)&(big[:,1]<1500)&(np.abs(big[:,0])<900))[0]; c=big[i[0]:i[-1]+1]; np.save('coast.npy',c)
    im=Image.new('L',(W_,H_),0); d=ImageDraw.Draw(im); px=lambda P:[((p[0]-E0)/CS,(p[1]-N0)/CS) for p in P]
    d.polygon(px(list(c)+[(3000,c[-1][1]),(3000,c[0][1])]),fill=1)
    d.polygon(px([(-420,140),(-300,130),(-212,96),(-205,122),(-190,300),(-420,300)]),fill=0)          # the modern pier
    d.polygon(px([(-400,410),(-212,425),(-200,300),(-400,300)]),fill=0)                                  # reef: under water, as part of the harbour mouth
    d.polygon(px([(-172,96),(-215,118),(-232,128),(-205,150),(-160,125)]),fill=1)
    d.polygon(px([TEM.en(a,b) for a,b in((BAS[0]-14,BAS[1]-34),(-50,BAS[1]-34),(-50,BAS[1]),(BAS[0]-14,BAS[1]))]),fill=1)      # solid ground behind the southern quay
    d.polygon(px([TEM.en(a,b) for a,b in((BAS[0],BAS[1]),(BAS[2],BAS[1]),(BAS[2],BAS[3]),(BAS[0],BAS[3]))]),fill=0)
    d.polygon(px([TEM.en(a,b) for a,b in((BAS[0]-60,72),(BAS[0]+2,72),(BAS[0]+2,104),(BAS[0]-60,104))]),fill=0)    # its mouth into the middle basin
    L=np.asarray(im).astype(bool); sd=np.where(L,edt(L),-edt(~L))*CS; np.save('land.npy',sd.astype('f4')); return sd
try: SD=np.load('land.npy')
except Exception: SD=make()
def bil(M,e,n):
    e,n=np.broadcast_arrays(np.asarray(e,float),np.asarray(n,float)); return mc(M,[(np.atleast_1d(n)-N0)/CS-.5,(np.atleast_1d(e)-E0)/CS-.5],order=1,mode='nearest').reshape(e.shape)
def shore(e,n): return bil(SD,e,n)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
def rect(fr,e,n,a0,b0,a1,b1):        # signed distance to a rectangle, inside negative
    a,b=fr.ab(e,n); da=np.maximum(a0-a,a-a1); db=np.maximum(b0-b,b-b1); return np.where((da>0)&(db>0),np.hypot(da,db),np.maximum(da,db))
QY=1.7                               # quay height above the sea: a guess
AY=2.2                               # FACT: floor of the arena
PLAT=11.5                            # FACT: top of the temple platform
THY=5.6; UPY=5.2; LPY=2.6            # guesses: theatre orchestra, upper and lower palace
def ground(e,n):
    e,n=np.asarray(e,float),np.asarray(n,float); d=shore(e,n)
    y=np.interp(d,[-60,-8,0,5,30,90,200,330,500],[-5,-1.6,.1,.9,2.6,5.6,8.6,10.4,11.6])
    def lay(y,r,h,w): t=1-ss(0,w,r); return y*(1-t)+h*t
    y=lay(y,rect(HIP,e,n,-HW-6,HB0-6,24,HB1+30),AY+.0,16)
    y=lay(y,np.hypot(e-THE.o[0],n-THE.o[1])-40,THY,18)
    y=lay(y,rect(PAL,e,n,-32,-22,54,22),UPY,14)
    q=rect(TEM,e,n,BAS[0]-10,BAS[1]-12,-40,BAS[3]+12); land=d>-1.5
    y=np.where(land,lay(y,q,QY,26),y)
    y=np.where(d<-1.2,np.minimum(y,np.where(rect(TEM,e,n,BAS[0]-1,BAS[1]-1,BAS[2]+1,BAS[3]+1)<0,-3.5,y)),y)
    return y
if __name__=='__main__':
    make(); import geo; import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    g=np.meshgrid(np.arange(-700,420,2.),np.arange(-700,780,2.)); y=ground(*g); f,ax=plt.subplots(figsize=(13,17)); ax.contourf(*g,y,levels=[-9,-4,-2,0,1,2,3,4,5,6,7,8,9,10,11,12],cmap='terrain')
    def dr(p,c): x=np.array(p.exterior.coords); ax.plot(x[:,0],x[:,1],c=c,lw=1.3)
    for w,P in((30,SM),(22,NM)): dr(LineString(smooth(P)).buffer(w,cap_style=2),'r')
    dr(TEM.poly(-40,-50,50,50),'k'); dr(TEM.poly(-23.1,-14.25,23.1,14.25),'k'); dr(TEM.poly(*BAS),'b'); dr(HIP.poly(-HW,HB0,0,HB1),'k'); dr(CITY.poly(-60,BS,AE,BN),'m'); dr(PAL.poly(-32.5,-21,32.5,21),'k'); dr(PAL.poly(-112,-27,-32.5,27),'k'); dr(Point(*THE.o).buffer(44),'k')
    for i in range(6): 
        for j in range(-6,8): dr(CITY.poly(i*IW,j*IL,i*IW+IW-ST,j*IL+IL-ST),'#777')
    ax.set_aspect('equal'); plt.tight_layout(); plt.savefig('plan.png',dpi=65)

import json,numpy as np,heapq
from numba import njit
from shapely.geometry import LineString,Polygon,shape,mapping
from shapely.ops import unary_union
from shapely import simplify
from rasterio import features
from rasterio.transform import from_origin
from skimage.graph import MCP_Geometric
from scipy import ndimage as nd
A=np.load('dem100.npy');H,Wd=A.shape;water=np.load('water.npy');par=np.load('par.npy');acc=np.load('acc.npy');N,W0=34.0,33.70
ll=lambda y,x,R=.001:(round(W0+(x+.5)*R,4),round(N-(y+.5)*R,4))
# rivers
chi={}
JP=set()
af=acc.ravel()
def ups(i):
    y,x=divmod(i,Wd);b=-1;ba=0
    for a in(-1,0,1):
        for c in(-1,0,1):
            yy,xx=y+a,x+c
            if 0<=yy<H and 0<=xx<Wd:
                j=yy*Wd+xx
                if par[j]==i and af[j]>ba: ba=af[j];b=j
    return b
riv=[]
for l in open('src/rivers.txt'):
    a=l.strip().split('|')
    if len(a)<5:continue
    la,lo=map(float,a[3].split(','));y,x=int((N-la)*1000),int((lo-W0)*1000)
    q=int(a[5]) if len(a)>5 and a[5].isdigit() else 12;s=np.where(water[y-q:y+q+1,x-q:x+q+1]>0,0,acc[y-q:y+q+1,x-q:x+q+1]);k=np.unravel_index(s.argmax(),s.shape);i=(y-q+k[0])*Wd+x-q+k[1]
    top=[i]
    while True:
        j=ups(top[-1])
        if j<0 or af[j]*.0104<(12 if a[4]=='w' else 6):break
        top.append(j)
    dn=[];j=par[i]
    pv=i
    while j>=0 and water.ravel()[j] not in(1,2,4):
        dn.append(j)
        if j in JP: break
        if a[0]!='jordan' and af[j]>1.9*af[pv]: j=-1;break
        pv=j;j=par[j]
    if j>=0: dn.append(j)
    if a[0]=='jordan': JP=set(dn)|set(top)
    pts=[divmod(q,Wd) for q in top[::-1]+dn]
    segs=[];cur=[]
    for p in pts:
        if water[p] in(3,5): 
            cur.append(ll(*p))
            if len(cur)>1:segs.append(cur)
            cur=[]
        else: cur.append(ll(*p))
    if len(cur)>1:segs.append(cur)
    g=[list(LineString(s).simplify(.0006).coords) for s in segs if len(s)>4]
    L=sum(LineString(s).length for s in g)*105;end=ll(*divmod(dn[-1],Wd)) if dn else None
    print(a[0],round(L),'km  acc',round(acc.ravel()[i]*.0104),'end',end)
    riv.append(dict(type='Feature',properties=dict(id=a[0],he=a[1],anc=a[2],kind=a[4],a=round(float(af[i])*.0104)),geometry=dict(type='MultiLineString',coordinates=g)))
json.dump(dict(type='FeatureCollection',features=riv),open('rivers.geojson','w'),ensure_ascii=False)
import sys
if len(sys.argv)>1: sys.exit()
# routes on 200 m grid
R2=.002;Z=A.reshape(H//2,2,Wd//2,2).mean((1,3));wt=water[::2,::2]
gy,gx=np.gradient(Z,222,189);sl=np.hypot(gy,gx)
acc2=acc.reshape(H//2,2,Wd//2,2).max((1,3))
cost=1+60*np.minimum(sl,.6)**1.6*3
cost[(acc2*.0104>900)]+=4
cost[(wt>0)]=60; cost[wt==1]=400
S={s['id']:s for s in json.load(open('sites.json'))}
ix=lambda s:(int((N-s['lat'])/R2),int((s['lon']-W0)/R2))
F=[]
for l in open('src/routes.txt'):
    a=l.rstrip('\n').split('|')
    if len(a)<5:continue
    st=a[3].split(',');co=[]
    for p,q in zip(st,st[1:]):
        P,Q=ix(S[p]),ix(S[q]);pad=90
        y0,y1=max(0,min(P[0],Q[0])-pad),max(P[0],Q[0])+pad;x0,x1=max(0,min(P[1],Q[1])-pad),max(P[1],Q[1])+pad
        m=MCP_Geometric(cost[y0:y1,x0:x1]);m.find_costs([(P[0]-y0,P[1]-x0)],[(Q[0]-y0,Q[1]-x0)])
        t=m.traceback((Q[0]-y0,Q[1]-x0));c=[ll(y+y0,x+x0,R2) for y,x in t];c[0]=(S[p]['lon'],S[p]['lat']);c[-1]=(S[q]['lon'],S[q]['lat']);co+=c if not co else c[1:]
    g=LineString(co)
    from pyproj import Geod
    km=Geod(ellps='WGS84').geometry_length(g)/1000
    F.append(dict(type='Feature',properties=dict(id=a[0],he=a[1],cert=a[2],stops=st,note=a[4],km=round(km)),geometry=mapping(g.simplify(.0012))));print(a[0],round(km),'km')
json.dump(dict(type='FeatureCollection',features=F),open('routes.geojson','w'),ensure_ascii=False)
np.save('cost.npy',cost.astype('f4'));np.save('z200.npy',Z.astype('f4'))
# water polys
T=from_origin(W0,N,.001,.001);wf=[]
for i,(k,he,anc) in {2:('red','ים סוף (מפרץ אילת)','Sinus Aelaniticus'),3:('kinneret','ים כינרת','Gennesar'),4:('dead','ים המלח','Asphaltitis'),5:('hula','ימת סמכו (אגם החולה)','Semechonitis'),6:('phiale','ברכת רם','Phiale')}.items():
    ps=[shape(g) for g,v in features.shapes((water==i).astype('u1'),mask=water==i,transform=T)]
    wf.append(dict(type='Feature',properties=dict(id=k,he=he,anc=anc),geometry=mapping(unary_union(ps).simplify(.0008))))
json.dump(dict(type='FeatureCollection',features=wf),open('water.geojson','w'),ensure_ascii=False)

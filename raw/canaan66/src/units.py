import json,numpy as np,heapq,shapely
from numba import njit
from scipy import ndimage as nd
from rasterio import features
from rasterio.transform import from_origin
from shapely.geometry import shape,mapping,Point,LineString
from shapely.ops import unary_union
R=.002;N,W0=34.0,33.70
Z=np.load('z200.npy');wt=np.load('water.npy')[::2,::2];h,w=Z.shape
gy,gx=np.gradient(Z,222,189);sl=np.hypot(gy,gx)
S=json.load(open('sites.json'))
U={};
for l in open('src/units.txt'):
    a=l.strip().split('|')
    if len(a)<6:continue
    for p in a[5].split(';'):
        k,v=p.split(':');U[k]=v
names=list(U)
for s in S: assert s['unit'] in U,(s['id'],s['unit'])
cost=1+8*np.minimum(sl,.5)
riv=json.load(open('rivers.geojson'))
bar=np.zeros((h,w),bool)
T=from_origin(W0,N,R,R)
for f in riv['features']:
    if f['properties']['id'] in('jordan','yarmouk','arnon','litani'):
        bar|=features.rasterize([shape(f['geometry'])],(h,w),transform=T,all_touched=True)>0
bar=nd.binary_dilation(bar)
cost[bar]+=40;cost[(wt==3)|(wt==5)]+=40
blk=(wt==1)|(wt==2)|(wt==4)
seeds=[(s['lat'],s['lon'],names.index(s['unit']),0 if s['tier']<3 else 6) for s in S]
for l in open('src/anchors.txt'):
    u,p=l.split();la,lo=map(float,p.split(','));seeds.append((la,lo,names.index(u),0))
sd=np.array([(int((N-a)/R),int((b-W0)/R),u,c) for a,b,u,c in seeds],np.int64)
@njit
def go(cost,blk,sd,cap):
    h,w=cost.shape;D=np.full((h,w),1e9);L=np.full((h,w),-1,np.int16);q=[(0.0,0,0,0)];q.pop()
    for i in range(sd.shape[0]):
        y,x,u,c=sd[i]
        for a in range(-3,4):
            for b in range(-3,4):
                yy,xx=y+a,x+b
                if not blk[yy,xx] and D[yy,xx]>c: D[yy,xx]=c;L[yy,xx]=u;heapq.heappush(q,(float(c),yy,xx,u))
    while q:
        d,y,x,u=heapq.heappop(q)
        if d>D[y,x] or d>cap:continue
        for a in(-1,0,1):
            for b in(-1,0,1):
                yy,xx=y+a,x+b
                if (a or b) and 0<=yy<h and 0<=xx<w and not blk[yy,xx]:
                    n=d+(1.414 if a and b else 1)*cost[yy,xx]
                    if n<D[yy,xx] and n<cap: D[yy,xx]=n;L[yy,xx]=u;heapq.heappush(q,(n,yy,xx,u))
    return L
L=go(cost,blk,sd,260.)
# smooth: gaussian argmax
best=np.zeros((h,w),'f4');lab=np.full((h,w),-1,'i2')
for i in range(-1,len(names)):
    g=nd.gaussian_filter((L==i).astype('f4'),4,truncate=2.5)
    m=g>best;best[m]=g[m];lab[m]=i
lab[blk]=-1
P={}
for g,v in features.shapes(lab.astype('i2'),mask=lab>=0,transform=T): P.setdefault(int(v),[]).append(shape(g))
ks=sorted(P);geo=[unary_union([p for p in P[k] if p.area>.0012 or p.area==max(q.area for q in P[k])]) for k in ks]
geo=list(shapely.coverage_simplify(geo,.006))
F=[]
bad=[]
for k,g in zip(ks,geo): F.append(dict(type='Feature',properties=dict(unit=names[k],reg=names[k][:2],he=U[names[k]]),geometry=mapping(shapely.set_precision(g,.0005))))
ge={names[k]:g for k,g in zip(ks,geo)}
for s in S:
    g=ge.get(s['unit'])
    if g is None or not g.buffer(.012).contains(Point(s['lon'],s['lat'])): bad.append((s['id'],s['unit'],round(g.distance(Point(s['lon'],s['lat'])),3) if g else None))
json.dump(dict(type='FeatureCollection',features=F),open('units.geojson','w'),ensure_ascii=False)
regs={}
for f,g in zip(F,geo): regs.setdefault(f['properties']['reg'],[]).append(g)
json.dump(dict(type='FeatureCollection',features=[dict(type='Feature',properties=dict(reg=r),geometry=mapping(shapely.set_precision(shapely.coverage_union_all(g),.0005))) for r,g in regs.items()]),open('regions.geojson','w'))
print(len(F),set(names)-set(ge),'outside own unit:',bad)

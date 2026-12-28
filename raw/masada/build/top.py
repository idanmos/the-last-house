# Makes top.npy again: the ten numbers of the smooth, bare top of the mountain, read from the walking grid of the finished site (game/baked/masada.txt).
# python3 top.py [path to masada.txt]    Run it once, before gen.py.
import sys,json,zlib,base64,numpy as np
from shapely.geometry import Polygon
from shapely import contains_xy
from arch import fbm
import plan as pl
L=open(sys.argv[1] if len(sys.argv)>1 else '../../../game/baked/masada.txt').read().split('\n'); w=json.loads(L[0])['walk']; n=w['n']; X=[]; Y=[]; Z=[]
for j,row in enumerate(w['tiles']):
    for i,t in enumerate(row):
        if t<1: continue
        b=np.frombuffer(zlib.decompress(base64.b64decode(L[t]),-15),'u1').reshape(2,-1).T.copy().view('<i2').reshape(n,n); h=np.cumsum(b.astype('i4'),1).astype('<i2'); q,p=np.where(np.abs(h.astype('i4'))<32767)
        X.append(w['x0']+(i*n+p+.5)*w['z']); Z.append(w['z0']+(j*n+q+.5)*w['z']); Y.append(h[q,p]/50+w['base'])
x,y,z=[np.concatenate(a) for a in(X,Y,Z)]
rim=Polygon([pl.P(*map(float,q.split()[0].split(','))) for q in pl.CASE.split(';')]).buffer(0).buffer(-6); k=contains_xy(rim,x,z); x,y,z=x[k],y[k],z[k]
A=np.stack([(x/300)**i*(z/300)**j for i in range(4) for j in range(4-i)],-1); y=y-(fbm(x,z,0,.05,3,60)-.5)*.7; K=np.linalg.lstsq(A,y,rcond=None)[0]
for r in np.geomspace(3,.05,40): e=y-A@K; g=np.abs(e)<r; K=np.linalg.lstsq(A[g],y[g],rcond=None)[0]      # floors, stairs and roofs drop out, bare ground stays
e=np.abs(y-A@K); print(len(y),'cells; bare ground within 3 cm:',(e<.03).mean().round(3),' K0 =',K.round(3)); np.save('top.npy',K)

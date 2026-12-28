# adds to extra.json: the land under the mesh, and the people of each garrison
import json,numpy as np
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
from scipy.ndimage import map_coordinates as mc
import mount
E_=json.load(open('extra.json')); m=np.load('mesh.npz'); P,F=m['P'],m['F']; sc=rs.EmbreeScene(); TriangleMesh(sc,P[F].astype('f4'))
L=mount.LH.astype(float).copy(); x0,z0=mount.LX[0],mount.LZ[0]; n=len(L)
X,Z=np.meshgrid(np.arange(-300,410,3.),np.arange(-590,415,3.)); q=np.stack([X.ravel(),np.full(X.size,200.),Z.ravel()],1).astype('f4'); D=np.tile(np.array([[0,-1,0]],'f4'),(len(q),1))
t=sc.run(q,D,distance=np.full(len(q),1e4,'f4')) if False else sc.run(q,D,query='DISTANCE'); k=t<1e4
from scipy.ndimage import distance_transform_edt as edt
dist=edt(k.reshape(X.shape)).ravel()*3; MG=np.interp(dist,[12,25,60,130],[.3,1.5,6,11]); k&=dist>12; MG=MG[k]; X,Z,Y=X.ravel()[k],Z.ravel()[k],200-t[k]
# the lowest surface of the mesh matters: under roofs and in cisterns the land must stay below the floor
u,v=(X-x0)/30,(Z-z0)/30; print('points on the mesh',k.sum(), 'lattice',n)
for it in range(1500):
    h=mc(L,[v,u],order=1); d=h-(Y-MG); bad=d>0
    if not bad.any(): break
    i,j=np.floor(v[bad]).astype(int),np.floor(u[bad]).astype(int); a,b=v[bad]-i,u[bad]-j; low=np.zeros_like(L)
    for di,dj,w in((0,0,(1-a)*(1-b)),(0,1,(1-a)*b),(1,0,a*(1-b)),(1,1,a*b)): np.maximum.at(low,(i+di,j+dj),d[bad]*w)
    L-=low*1.05
i,j=np.clip(np.round(v).astype(int),0,n-1),np.clip(np.round(u).astype(int),0,n-1); COV=np.zeros((n,n),int); COV[i,j]=1; COV=COV.ravel() # nodes under the mountain: nothing grows there
low=mount.LH-L; print('rounds',it,'lowered nodes',(low>.1).sum(),'max',low.max())
print('left above',d.max(),(d>0).sum()); ii,jj=np.nonzero(low>.1); print('box x',x0+30*jj.min(),x0+30*jj.max(),'z',z0+30*ii.min(),z0+30*ii.max(),'lattice',x0,z0)
E_['land']=dict(x0=round(float(x0),3),z0=round(float(z0),3),n=n,h=np.round(L*2).astype(int).ravel().tolist(),c=''.join(map(str,COV)))
json.dump(E_,open('extra.json','w'),separators=(',',':'))
# people: standing places on the walking grid, near the spots; the numbers are estimates
w=np.load('walk.npz'); A=w['a']; wz=float(w['z']); wx0,wz0=float(w['x0']),float(w['z0']); base=float(w['base']); from scipy.ndimage import distance_transform_edt as edt
free=edt((A<32767)&(A>-32768))*wz; rr=np.random.default_rng(66); S=E_['spots']
from plan import P as px
cell=lambda x,z:(int((z-wz0)/wz),int((x-wx0)/wz))
def spot(c,R,clear=.5,near=None,tries=400):
    for _ in range(tries):
        a,r=rr.random()*6.283,R*np.sqrt(rr.random()); x,z=c[0]+r*np.cos(a),c[1]+r*np.sin(a); j,i=cell(x,z)
        if free[j,i]>clear and (near is None or abs(A[j,i]/50+base-near)<.5): return x,A[j,i]/50+base,z
def folk(L,c,R,n,job=0,near=None):       # small circles of people in talk, and some alone
    while n>0:
        k=min(n,int(rr.choice([1,1,2,3,4]))); m=spot(c,R,.9 if k>1 else .5,near)
        if m is None: return
        a0=rr.random()*6.283; n-=k
        for q in range(k):
            a=a0+q/k*6.283+rr.random()*.4; x,z=(m[0]+.62*np.cos(a),m[2]+.62*np.sin(a)) if k>1 else (m[0],m[2]); j,i=cell(x,z); y=A[j,i]/50+base
            if abs(y-m[1])>.4: continue
            # yaw as in the Caesarea list: 0 looks to +z, and grows towards +x
            t=np.arctan2(m[0]-x,m[2]-z) if k>1 else a; L.append([round(float(v),2) for v in(x,y,z,t)]+[int(k>1 and (q==0 or rr.random()<.35)),job])
R_,J_=[],[]
folk(R_,S['court'],14,4); folk(R_,S['stores'],9,3); folk(R_,S['pool'],10,3)      # servants while the Romans hold the rock
for nm,r,n in(('court',20,20),('snake',12,8),('stores',14,16),('barracks',14,18),('west',26,22),('syn',9,10),('bath',9,5),('pool',14,8),('palace',12,6),('westgate',10,8),('cistern',18,8)): folk(J_,S[nm],r,n)
for q,t in(((82.9,-371.6),2.2),((86.6,-365.1),-2.4)):       # two men keep the opening in the white wall
    m=spot(q,1.2,.4)
    if m: [K.append([round(float(v),2) for v in(*m,t)]+[0,0]) for K in(J_,)]
posts=[]
for nm,r,n in(('snake',7,4),('westgate',7,4),('court',18,4),('stores',12,3),('west',22,4),('barracks',14,5)):
    for _ in range(n):
        m=spot(S[nm],r,1.)
        if m: posts.append([round(float(m[0]),1),round(float(m[2]),1)])
E_.update(romans=R_,rebels=J_,posts=posts); print('people',len(R_),len(J_),'posts',len(posts))
json.dump(E_,open('extra.json','w'),separators=(',',':'))

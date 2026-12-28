# Holes between neighbouring pieces of a baked site:  python3 holes.py <baked folder> <site id> [step]   -> <id>_holes.npz and a list
# Neighbours are set to different levels (0 near, 1 middle, 2 far) like the squares of a chessboard, and the site is looked at from above and from four sides. A hole = one sees deeper there than with any single level.
import numpy as np, json, zlib, base64, sys, time
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
from multiprocessing import get_context
src,site=sys.argv[1:3]; STEP=float(sys.argv[3]) if len(sys.argv)>3 else .5; T={}
rd=lambda f:T.setdefault(f,open(f'{src}/{f}.txt').read().split('\n')); G=json.loads(rd(site)[0]); C=G['pieces']
def piece(j):
    c,l=C[j//3],j%3; q=c['l'][l]; n,ni=q['n'],q['i']
    if not ni: return np.zeros((0,3,3),'f4')
    z=np.frombuffer(zlib.decompress(base64.b64decode(T[q['f']][q['line']]),-15),'u1'); r=lambda k:np.cumsum(z[k*n:(k+1)*n],dtype='u1').astype('u2')
    P=np.stack([(r(2*a)|r(2*a+1)<<8).astype('i2') for a in range(3)],1)*q.get('sc',c['sc'])+q.get('org',c['org']); o=n*28; d=sum(z[o+k*ni:o+(k+1)*ni].astype('u4')<<8*k for k in range(4)); I=np.cumsum(d.astype('i4'),dtype='i4').reshape(-1,3); return P[I].astype('f4')
S5=np.sin(np.radians(32)); C5=np.cos(np.radians(32)); DIR=[(0,-1,0),(C5,-S5,0),(-C5,-S5,0),(0,-S5,C5),(0,-S5,-C5)]
def look(job):
    even,odd=job; V=np.concatenate([Q[i*3+(even if (int(c['k'].split('_')[0])+int(c['k'].split('_')[1]))%2==0 else odd)] for i,c in enumerate(C)]); s=rs.EmbreeScene(); TriangleMesh(s,V); N=np.cross(V[:,1]-V[:,0],V[:,2]-V[:,0]); out=[]
    for d in DIR:
        d=np.array(d,'f4'); t=np.zeros(len(X),'f4'); o0=np.stack([X,np.full(len(X),Y0,'f4'),Z],1)-d*((TOP-Y0)/-d[1]); act=np.arange(len(X)); res=np.full(len(X),1e4,'f4')
        for _ in range(12):      # the backs of things are not drawn
            h=s.run((o0[act]+d*t[act,None]).astype('f4'),np.repeat(d[None],len(act),0),query='INTERSECT',output=True); p=h['primID']; hit=p>=0; act=act[hit]; p=p[hit]; t[act]+=h['tfar'][hit]; f=N[p]@d<0; res[act[f]]=t[act[f]]; act=act[~f]; t[act]+=.002
            if not len(act): break
        out.append(res)
    return np.stack(out)
if __name__=='__main__':
    t0=time.time()
    for f in {q['f'] for c in C for q in c['l']}: rd(f)
    with get_context('fork').Pool(4) as p: Q=p.map(piece,range(len(C)*3),chunksize=8)
    T.clear(); b=np.array([c['box'] for c in C]); lo,hi=b[:,0].min(0),b[:,1].max(0); Y0=float(np.median(b[:,0,1])); TOP=float(hi[1])+3; print(site,len(C),'pieces',[sum(len(q) for q in Q[l::3]) for l in range(3)],'triangles',lo,hi,round(time.time()-t0))
    x,z=np.meshgrid(np.arange(lo[0],hi[0],STEP),np.arange(lo[2],hi[2],STEP)); X,Z=[a.ravel().astype('f4')+.013 for a in(x,z)]; jobs=[(0,0),(1,1),(2,2),(0,1),(1,0),(1,2),(2,1),(0,2),(2,0)]
    with get_context('fork').Pool(3,maxtasksperchild=1) as p: R=p.map(look,jobs,chunksize=1)
    U=np.maximum(np.maximum(R[0],R[1]),R[2]); print('looked',round(time.time()-t0)); H=[]
    for j,r in zip(jobs[3:],R[3:]):
        g=(r>U+.4)&(U<9e3); print('near middle far'.split()[j[0]],'beside','near middle far'.split()[j[1]],'holes m2 by direction',(g.sum(1)*STEP**2).round(1)); k,i=np.where(g); d=np.array(DIR)[k]; y=U[k,i]; pt=np.stack([X[i],np.full(len(i),Y0),Z[i]],1)-d*((TOP-Y0)/-d[:,1:2])+d*y[:,None]; H.append(np.c_[pt,np.full(len(i),j[0]*3+j[1]),k,np.minimum(r[k,i]-y,99)])
    torn=(R[2]>np.maximum(R[0],R[1])+1.5)&(np.maximum(R[0],R[1])<9e3); print('far version alone, open where the others are closed m2',(torn.sum(1)*STEP**2).round(1)); torn1=(R[1]>R[0]+.4)&(R[0]<9e3); print('middle alone m2',(torn1.sum(1)*STEP**2).round(1))
    H=np.concatenate(H); np.savez(f'{site}_holes.npz',H=H); q=np.round(H[:,[0,2]]/4).astype(int); u,n=np.unique(q,axis=0,return_counts=True); o=np.argsort(-n)[:25]; print(len(u),'places of 4 m; the largest:'); [print(u[i]*4,n[i],'hits','height',H[(q==u[i]).all(1),1].mean().round(1)) for i in o]; print('HOLES DONE')

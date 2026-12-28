import sys,numpy as np
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
from plan import P
m=np.load('mesh.npz'); Pn,F,N,L=m['P'],m['F'],m['N'],m['L']; sc=rs.EmbreeScene(); TriangleMesh(sc,Pn[F].astype('f4')); w=np.load('walk.npz')
for s in sys.argv[1:]:
    q=np.array(list(map(float,s[1:].split(",")))) if s[0]=="@" else P(*map(float,s.split(","))); y=100.; r=[]
    for _ in range(12):
        h=sc.run(np.array([[q[0],y,q[1]]],'f4'),np.array([[0,-1,0]],'f4'),query='INTERSECT',output=True); p=h['primID'][0]
        if p<0: break
        y=y-h['tfar'][0]; r.append(f"{y:.2f}{'^' if N[F[p]].mean(0)[1]>0 else 'v'}{L[F[p][0]]}"); y-=.004
    i,j=[int((a-b)/w['z']) for a,b in((q[0],w['x0']),(q[1],w['z0']))]; print(s,q.round(1),w['a'][j,i]/50,' '.join(r))

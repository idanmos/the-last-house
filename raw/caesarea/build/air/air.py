# The middle and the far version of the whole site, closed also when seen from the air:  python3 air.py <v2 folder> <build folder> <clean theatre folder> <folder with pave_*.json> <the site's main file>   -> mesh.npz, light.npz, see.npy, cell.npy here
#  1 the theatre of its own work folder takes the place of the old one     2 roofs that no walker can see come back in the middle version (see = 200: never near)
#  3 paving gets a flat face under it for the far version, where single stones are dropped     4 the flat faces of the far version (kind 4) are cut on the borders of the pieces, with 2.5 m to spare, as the tiles beside them (3.5 m long) end unevenly
import numpy as np, json, glob, sys
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
from scipy.spatial import cKDTree
from kit import PAVE,CLAY
V2,B,TH,PV,MAIN=sys.argv[1:6]; D=40; OVER=2.5; PARTS='land harbour temple palace circus theatre synagogue agora store city0 city1 city2 city3 walls aqueduct greens'.split()
o=np.cumsum([0]+[len(np.load(f'{B}/p_{p}.npz')['L']) for p in PARTS]); a,b=o[5],o[6]; m=dict(np.load(V2+'/mesh.npz')); l=dict(np.load(V2+'/light.npz')); see=np.load(V2+'/see.npy'); F,far=m['F'],m['far']; first=np.load(B+'/mesh2.npz')['far']
keep=(F[:,0]<a)|(F[:,0]>=b); F,far,see,first=F[keep],far[keep].copy(),see[keep].copy(),first[keep]; tm,tl,ts=dict(np.load(TH+'/local/mesh.npz')),dict(np.load(TH+'/local/light.npz')),np.load(TH+'/local/see.npy'); k0=int(np.load(TH+'/local/k0.npy')); g=tm['F'][:,0]>=k0; n=len(m['L'])
A={k:np.concatenate([m[k],tm[k][k0:]]) for k in('P','N','UV','L','T')}|{k:np.concatenate([l[k],tl[k][k0:]]) for k in l}; F=np.concatenate([F,tm['F'][g]-k0+n]); far=np.concatenate([far,tm['far'][g]]); first=np.concatenate([first,tm['far'][g]]); see=np.concatenate([see,ts[g]]); del m,l,tm,tl
# 2 what the sky sees
P=A['P']; hid=np.isin(first,(1,3))&((far==2)|((far==4)&(first==1))); i=np.where(hid)[0]; s=rs.EmbreeScene(); TriangleMesh(s,P[F[~np.isin(first,(4,5,6))]].astype('f4')); T=P[F[i]].astype('f8'); N=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); ar=np.linalg.norm(N,axis=1); N/=ar[:,None]+1e-12; ok=np.zeros(len(i),bool); rng=np.random.default_rng(1)
for _ in range(40):
    e,z=np.radians(rng.uniform(18,85,len(i))),rng.uniform(0,6.2832,len(i)); d=np.stack([np.cos(e)*np.cos(z),np.sin(e),np.cos(e)*np.sin(z)],1); j=np.where(~ok&((d*N).sum(1)>.02))[0]; w=rng.dirichlet([1,1,1],len(j)); q=(T[j]*w[...,None]).sum(1)+N[j]*.012; h=s.run(q.astype('f4'),d[j].astype('f4'),query='INTERSECT',output=True)['primID']; ok[j[h<0]]=True
far[i[ok]]=first[i[ok]]; see[i[ok]]=200; print('hidden from walkers',len(i),'of them open to the sky',ok.sum(),'m2',round(ar[ok].sum()/2))
# 3 paving
top=np.where(A['L']==PAVE)[0]; top=top[A['N'][top,1]>.9]; tree=cKDTree(P[top]); add={k:[] for k in A}; AF=[]; n=len(P)
for f in sorted(glob.glob(PV+'/pave_*.json')):
    for q in json.load(open(f)):
        C=np.array(q[:4]); u,v=C[1]-C[0],C[3]-C[0]; nu,nv=max(1,int(np.ceil(np.linalg.norm(u)/5))),max(1,int(np.ceil(np.linalg.norm(v)/5))); X,Y=np.meshgrid(np.linspace(0,1,nu+1),np.linspace(0,1,nv+1)); p=C[0]+X.ravel()[:,None]*u+Y.ravel()[:,None]*v; d,j=tree.query(p,k=24); j=top[j]; p=p-[0,.05,0]; I=np.arange((nu+1)*(nv+1)).reshape(nv+1,nu+1); t=np.concatenate([np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:]],-1).reshape(-1,3),np.stack([I[:-1,:-1],I[1:,1:],I[1:,:-1]],-1).reshape(-1,3)])
        if np.cross(p[t[0,1]]-p[t[0,0]],p[t[0,2]]-p[t[0,0]])[1]<0: t=t[:,::-1]
        AF.append(t+n); n+=len(p); add['P'].append(p); add['N'].append(np.repeat([[0,1,0]],len(p),0)); add['UV'].append(p[:,[0,2]]/1.6); add['L'].append(np.full(len(p),PAVE,'u1')); [add[k].append(A[k][j].mean(1)) for k in('T','K','G','W')]
AF=np.concatenate(AF); A={k:np.concatenate([A[k]]+[x.astype(A[k].dtype) for x in add[k]]) for k in A}; F=np.concatenate([F,AF]); far=np.r_[far,np.full(len(AF),4,'u1')]; see=np.r_[see,np.full(len(AF),200,'f4')]; print('flat faces under paving',len(AF))
# 4 borders; tiles beside a border belong to the piece that holds their middle and reach up to 2.3 m out of it
KEYS={c['k'] for c in json.loads(open(MAIN).readline())['pieces']}; P=A['P']; c=np.floor(P[F].mean(1)[:,[0,2]]/D).astype(int); t=P[F][:,:,[0,2]]; m_=np.where(A['L'][F[:,0]]==CLAY,-OVER+.2,.01)[:,None]; x=(far==4)&((np.floor((t.min(1)+m_)/D)!=np.floor((t.max(1)-m_)/D)).any(1)); new=[];nc=[];nf=[];ns=[]; n=len(P); Q={k:[] for k in A}; KEY=[k for k in A if k!='L']
for f,sv in zip(F[x],see[x]):
    V=[{k:A[k][i].astype('f8') for k in KEY} for i in f]; p=np.array([v['P'] for v in V]); m_=-OVER+.2 if A['L'][f[0]]==CLAY else .01; lo,hi=np.floor((p[:,[0,2]].min(0)+m_)/D).astype(int),np.floor((p[:,[0,2]].max(0)-m_)/D).astype(int)
    for ci in range(lo[0],hi[0]+1):
        for cj in range(lo[1],hi[1]+1):
            if f'{ci}_{cj}' not in KEYS: continue      # a sliver: its neighbour's spare strip covers it
            W=V
            for ax,sg,at in((0,1,ci*D-OVER),(0,-1,(ci+1)*D+OVER),(2,1,cj*D-OVER),(2,-1,(cj+1)*D+OVER)):
                O=[]
                for r in range(len(W)):
                    e,g=W[r],W[(r+1)%len(W)]; de,dg=sg*(e['P'][ax]-at),sg*(g['P'][ax]-at)
                    if de>=0: O.append(e)
                    if (de<0)!=(dg<0): u=de/(de-dg); O.append({k:e[k]*(1-u)+g[k]*u for k in KEY})
                W=O
                if len(W)<3: break
            if len(W)<3: continue
            q=np.array([v['P'] for v in W]); 
            if m_>0 and ((q[:,0]<=ci*D).all() or (q[:,0]>=(ci+1)*D).all() or (q[:,2]<=cj*D).all() or (q[:,2]>=(cj+1)*D).all()): continue
            [Q[k].append(np.array([v[k] for v in W])) for k in KEY]; Q['L'].append(np.full(len(W),A['L'][f[0]],'u1')); [(new.append((n,n+r,n+r+1)),nc.append((ci,cj)),ns.append(sv)) for r in range(1,len(W)-1)]; n+=len(W)
A={k:np.concatenate([A[k]]+[q.astype(A[k].dtype) for q in Q[k]]) for k in A}; F=np.concatenate([F[~x],np.array(new)]).astype('i4'); far=np.r_[far[~x],np.full(len(new),4,'u1')]; see=np.r_[see[~x],np.array(ns,'f4')]; c=np.concatenate([c[~x],np.array(nc)]); print('flat faces cut on the borders',x.sum(),'->',len(new))
np.savez('mesh.npz',F=F,far=far,**{k:A[k] for k in('P','N','UV','L','T')}); np.savez('light.npz',**{k:A[k] for k in('K','G','W')}); np.save('see.npy',see.astype('f4')); np.save('cell.npy',c.astype('i4')); print(len(F),'faces')

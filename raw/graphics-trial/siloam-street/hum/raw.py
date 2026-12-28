import numpy as np,json,os
from scipy.spatial import cKDTree
def layer(P,N,A,F,n_):     # the outer cloth is lifted clear of the tunic, the tunic clear of the legs; skin nobody can see is dropped
    K=A[:,2].round().astype(int); idle=32; Y=P[idle,:,1]; X=np.abs(P[idle,:,0]); body=(K==0)&(A[:,0]>=.75)&(A[:,1]>=.46)
    w=np.unique(np.round(P[idle]*4000).astype(int)*0+np.round(P[0]*4000).astype(int),axis=0,return_inverse=True)[1].ravel()
    def lift(o,i,gap,reach,rounds=3):
        o,i=np.where(o)[0],np.where(i)[0]; nb=cKDTree(P[idle][o]).query(P[idle][o],k=9)[1]
        for f in range(len(P)):
            for r in range(rounds):
                t=cKDTree(P[f][i]); d,k=t.query(P[f][o],k=4); g=((P[f][o][:,None]-P[f][i][k])*N[f][i][k]).sum(-1).mean(1); push=np.where((d[:,0]<reach)&(g<gap),gap-g,0); n=N[f][i][k].mean(1); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6); D=n*push[:,None]
                for _ in range(3): q=D[nb].mean(1); D=np.where((np.linalg.norm(q,axis=1)>np.linalg.norm(D,axis=1))[:,None],q,D*.6+q*.4)
                P[f][o]+=D
    tun,man=K==1,K==2; legs=body&(X<.205)&(Y<1.3)&(Y>(.5 if n_=='m0' else 0))
    lift(tun&(P[idle,:,1]<.98),legs,.014,.12,2)
    lift(tun&(P[idle,:,1]>=.98),body&(X<.27)&(Y>.95)&(Y<1.5),.013,.14,4)
    if man.any(): lift(man,tun&~((X>.215)&(Y>.93))|(K==4)&(Y>.8),.022,.13)
    if n_[0]=='f': lift(man,body&(X>.17)&(Y>.95),.016,.09,2); lift(man&(Y>1.3),((K==3)|(K==0)&(A[:,0]<.75))&(Y>1.48),.014,.12,4)
    # welded corners stay together; normals of the moved cloth are computed again
    n=w.max()+1; cnt=np.bincount(w)
    for f in range(len(P)):
        for a in range(3): P[f,:,a]=(np.bincount(w,P[f,:,a],n)/cnt)[w]
    fc=F[np.isin(K[F[:,0]],(1,2))]
    if man.any(): lift(man,tun&~((X>.215)&(Y>.93)),.03,.2,2)
    # free edges are drawn smooth again: neighbours that were lifted by different amounts look torn
    e=np.sort(np.concatenate([w[fc][:,[0,1]],w[fc][:,[1,2]],w[fc][:,[2,0]]]),1); u,c=np.unique(e[e[:,0]!=e[:,1]],axis=0,return_counts=True); b=u[c==1]; b=np.concatenate([b,b[:,::-1]]); u=np.concatenate([u,u[:,::-1]]); db=np.bincount(b[:,0],minlength=n); du=np.maximum(np.bincount(u[:,0],minlength=n),1); r=db==2; cl=np.zeros(n,bool); cl[w[np.isin(K,(1,2))]]=True; cl&=db==0; rep=np.zeros(n,int); rep[w]=np.arange(len(w))
    for f in range(len(P)):
        q=P[f][rep].astype(float); av=lambda e,d:np.stack([np.bincount(e[:,0],q[e[:,1],a],n) for a in range(3)],1)/np.maximum(d,1)[:,None]
        for _ in range(5): q=np.where(r[:,None],q*.5+av(b,db)*.5,q)
        q=np.where(cl[:,None],q*.75+av(u,du)*.25,q); P[f]=np.where((r|cl)[w][:,None],q[w],P[f])
    for f in range(len(P)):
        c=np.cross(P[f][fc[:,1]]-P[f][fc[:,0]],P[f][fc[:,2]]-P[f][fc[:,0]]); o=np.stack([sum(np.bincount(w[fc[:,k]],c[:,a],n) for k in range(3)) for a in range(3)],1)[w]; o/=np.maximum(np.linalg.norm(o,axis=1,keepdims=True),1e-9); m=tun|man; sg=np.sign((o[m]*N[f][m]).sum(1).mean()) or 1; N[f][m]=o[m]*sg
    uf=(A[:,0]-.75)*4; vf=((A[:,1]-.46875)/.234375)%1; hid=body&~((uf>.4)&(uf<.78)&(vf<.18))&(X<.19)&(Y<1.27)&(Y>.5)&(np.hypot(P[::4,:,0],P[::4,:,2]).max(0)<.3); return P,N,F[~hid[F].all(1)]
os.makedirs('raw',exist_ok=True)
import sys
for n in sys.argv[1:] or ('m0','m1','m2','m3','f0','f1'):
    z=np.load(f'p_{n}.npz'); P,N,A,F=[z[k] for k in 'PNAF']; P,N,F=layer(P.astype('f4'),N,A,F,n); m=json.loads(str(z['meta'])); keep=np.unique(F); inv=np.zeros(P.shape[1],int); inv[keep]=np.arange(len(keep)); P,N,A,F=P[:,keep],N[:,keep],A[keep],inv[F]
    N=N/np.maximum(np.linalg.norm(N,axis=-1,keepdims=True),1e-9); a=np.abs(N).sum(-1,keepdims=True); o=N/a; s=lambda v:np.where(v>=0,1,-1); xy=np.where(o[...,2:]<0,(1-np.abs(o[...,1::-1]))*s(o[...,:2]),o[...,:2]); q=np.round((xy*.5+.5)*255).astype(int)
    p=np.round(P*16000).clip(-32767,32767).astype('<i2'); w=(q[...,0]|(q[...,1]<<8)).astype('<u2').view('<i2'); np.concatenate([p,w[...,None]],-1).astype('<i2').tofile(f'raw/{n}_P.bin')
    np.stack([A[:,2],A[:,3]*255*(n[0]=='m'),0*A[:,2],0*A[:,2]],1).round().astype('u1').tofile(f'raw/{n}_A.bin'); C=(A[:,4:7]*255).round().astype(int); H=A[:,2]==3; vv=A[:,1].copy(); c0=.46875; h=.234375; k=c0+h*(n[0]=='f'); vv[H]=2*k+h-vv[H]; B_=(A[:,2]==0)&(A[:,0]>=.75)&(vv>=c0-1e-4) if n!='m3' else (A[:,2]==0)&(A[:,0]>=.75)&(vv>c0+.001); vv[B_]=2*k+h-vv[B_]; q_=(A[:,2]==0)&~B_; r_=c0*(n[0]=='f'); vv[q_]=2*r_+c0-vv[q_]; A=np.concatenate([A[:,:1],vv[:,None],A[:,2:]],1); uv=np.where((A[:,2:3]==0)|(A[:,2:3]==3),A[:,:2],((A[:,:2]+1.1)/4)%1)
    b=np.fromfile(f'raw/{n}_A.bin','u1').reshape(-1,4); b[:,2]=(C.mean(1)); b[:,3]=C[:,2]; b.tofile(f'raw/{n}_A.bin'); (uv*65535).clip(0,65535).round().astype('<u2').tofile(f'raw/{n}_U.bin'); F.astype('<u4').tofile(f'raw/{n}_F.bin'); json.dump(dict(nv=P.shape[1],nf=P.shape[0],clips=m['clips'],stride=m['stride'],rs=m['rs'],hero=n=='m0'),open(f'raw/{n}.json','w'))

# Light for a built site under the game's moving sun:  python3 bake.py   (mesh.npz -> light.npz). Per vertex:
#   K = share of open sky light, then sunlight thrown back by the stones for four places of the sun (parts of the open sunlight)
#   G = how that soft light leans; W = first and last moment of the day (0..1 by the sun's azimuth, 7 to 17) the sun itself reaches the point
import numpy as np, sys, time, json
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
from multiprocessing import Pool
from kit import CLOTH,LEAF,norm
def sun(alt,az): a,z=np.radians(alt),np.radians(az); return np.array([np.cos(a)*np.sin(z),np.sin(a),-np.cos(a)*np.cos(z)])      # x east, z south
SUN=np.array([sun(18,84),sun(50,108),sun(50,252),sun(18,276)])                      # the four suns of the city's light volume
AZ=np.array([90,95,100,106,113,121,131,143,157,173,187,203,217,229,239,247,254,260,265,270.]); lat,dec=np.radians(31.8),np.radians(-2)
def alt_at(az):      # height of the sun over this azimuth near the equinoxes
    a=np.radians(np.linspace(-90,90,721)); s=np.sin(lat)*np.sin(dec)+np.cos(lat)*np.cos(dec)*np.cos(a); z=np.degrees(np.arctan2(np.sin(a)*-1,-(np.cos(a)*np.sin(lat)-np.tan(dec)*np.cos(lat)))); z=np.where(z<0,z+360,z); z=360-z; o=np.argsort(z); return np.interp(az,z[o],np.degrees(np.arcsin(s))[o])
DAY=np.array([sun(max(2.,alt_at(z)),z) for z in AZ])
TURN=int(sys.argv[1]) if len(sys.argv)>1 else 0
def turned(S):      # house (a along the street, b back) in the game: north = a c + b s, east = b c - a s; the mesh has x = b, z = -a
    c,s=[(1,0),(0,1),(-1,0),(0,-1)][TURN]; n,e=-S[...,2],S[...,0]; a=n*c-e*s; b=n*s+e*c; return np.stack([b,S[...,1],-a],-1)
SUN,DAY=turned(SUN),turned(DAY)
LAMP=.26; GB=.34                                                                              # light of the sunlit ground beyond the model
def main():
    global m,scene,Fv,Cn,Al,Lt,Rad,NR,Q,MN
    m=dict(np.load('mesh.npz')); P,N,F,T,L=m['P'],m['N'],m['F'],m['T'],m['L']; n=len(P); t=time.time()
    lin=np.where(T<.04045,T/12.92,((T+.055)/1.055)**2.4)*.92; Al=(lin@[.3,.6,.1]).clip(.03,.72)
    scene=rs.EmbreeScene(); draw=np.zeros(n,bool); draw[F[m['far']!=2]]=True; F=F[m['far']!=4]; TriangleMesh(scene,P[F].astype('f4')); Fv=F;      # 2 = only casts shade, 4 = only seen from afar, casts none
    Cn=norm(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])); Lt=L[F[:,0]]; MN=N; soft=np.isin(L,(CLOTH,LEAF))
    def par(fn,ix,k=60000):
        with Pool(4) as p: r=p.map(fn,np.array_split(ix,max(4,len(ix)//k)),chunksize=1)
        return r
    D=np.zeros((n,5)); allv=np.arange(n)
    for k,s in enumerate(SUN):
        nd=N@s; Q=dict(P=P+N*.012*np.where(soft&(nd<0),-1.6,1.)[:,None],d=s); D[:,1+k]=np.concatenate(par(sunv,allv))*np.maximum(nd,0)
    LM=np.zeros(n)
    for q in json.load(open('parts.json')).values():      # oil lamps of closed rooms ('lamps' in the part's record): their light joins the soft light of the day
        for l in q['meta'].get('lamps',[]):
            at=np.array(l)+q['at']; d=at-P; r=np.linalg.norm(d,axis=1); i=np.where(r<9)[0]; u=d[i]/r[i,None]; hit=scene.run((P[i]+N[i]*.012).astype('f4'),u.astype('f4'),query='INTERSECT',output=True); free=(hit['primID']<0)|(hit['tfar']>r[i]-.1); LM[i]+=LAMP*(.35+.65*np.maximum((N[i]*u).sum(1),0))*((N[i]*u).sum(1)>0)*free/(r[i]**2+1.6)
    D[:,1:]+=LM[:,None]       # as warm as sunlight thrown back
    print('suns',time.time()-t,D[draw].mean(0))
    dv=np.where(draw)[0]; V=np.zeros((len(AZ),len(dv)),bool)
    for k,s in enumerate(DAY): Q=dict(P=P+N*.012,d=s); V[k]=np.concatenate(par(sunv,dv))>.5
    W=np.zeros((n,2)); W[:,0]=1; W[dv]=runs(V); print('day',time.time()-t,W[dv].mean(0))
    Q=dict(P=P+N*.012,N=N); E=np.zeros((n,5)); G=np.zeros((n,3))
    for b,(rays,ix) in enumerate(((16,allv),(24,allv),(112,dv))):
        Rad=(Al[:,None]/np.pi*(D+E)); NR=rays; r=par(gather,ix); E2=np.concatenate([x[0] for x in r]); E[ix]=E2; G[ix]=np.concatenate([x[1] for x in r]); print('bounce',b,time.time()-t,E2.mean(0).round(3))
    E[:,1:]+=LM[:,None]
    from scipy.spatial import cKDTree
    p,nn=P[dv],N[dv]; k=cKDTree(p); d,i=k.query(p,k=10,distance_upper_bound=.45,workers=4); ok=i<len(dv); i=np.where(ok,i,0); w=np.where(ok,np.exp(-(np.where(ok,d,0)/.16)**2),0)*np.clip((nn[i]*nn[:,None]).sum(-1),0,1)**6; w/=np.maximum(w.sum(1,keepdims=True),1e-9)
    E[dv]=(E[dv][i]*w[...,None]).sum(1); G[dv]=(G[dv][i]*w[...,None]).sum(1)
    np.savez(f'light{TURN}.npz',K=E.astype('f4'),G=G.astype('f4'),W=W.astype('f4')); print('done',time.time()-t)
def runs(V):       # longest unbroken stretch of sun
    K,n=V.shape; best=np.zeros(n); b0=np.ones(n); b1=np.zeros(n); st=np.zeros(n); cur=np.zeros(n); x=np.arange(K)
    for k in range(K):
        v=V[k]; st=np.where(v&(cur==0),k,st); cur=np.where(v,cur+1,0); up=cur>best; best=np.where(up,cur,best); b0=np.where(up,st,b0); b1=np.where(up,k,b1)
    none=best==0; a=(b0-.5)/(K-1); b=(b1+.5)/(K-1); a=np.where(b0==0,0,a); b=np.where(b1==K-1,1,b); return np.stack([np.where(none,1,a),np.where(none,0,b)],1)
def sunv(ix):
    o=Q['P'][ix].astype('f4'); d=np.repeat(Q['d'][None].astype('f4'),len(ix),0); h=scene.run(o,d,query='INTERSECT',output=True); return (h['primID']<0).astype('f4')
def gather(ix):
    rng=np.random.default_rng(int(ix[0])+NR); n=Q['N'][ix]; o=Q['P'][ix].astype('f4'); a=np.where(np.abs(n[:,1:2])<.9,[[0,1,0]],[[1,0,0]]); tx=norm(np.cross(a,n)); ty=np.cross(n,tx); E=np.zeros((len(ix),5)); G=np.zeros((len(ix),3)); rot=rng.random((len(ix),2)); up=np.array([GB*SUN[k][1]/np.pi for k in range(4)])
    for r in range(NR):
        u=(r+.5)/NR; v=(r*.618034)%1; u,v=(u+rot[:,0])%1,(v+rot[:,1])%1; rr=np.sqrt(u); ph=2*np.pi*v; d=tx*(rr*np.cos(ph))[:,None]+ty*(rr*np.sin(ph))[:,None]+n*np.sqrt(1-u)[:,None]
        h=scene.run(o,d.astype('f4'),query='INTERSECT',output=True); p=h['primID']; hit=p>=0; c=np.zeros((len(ix),5)); hi=~hit&(d[:,1]>=0); lo=~hit&(d[:,1]<0); c[hi,0]=1/np.pi; c[lo,0]=GB/np.pi; c[lo,1:]=up
        if hit.any():
            q=p[hit]; w=np.stack([1-h['u'][hit]-h['v'][hit],h['u'][hit],h['v'][hit]],1); c0=(Rad[Fv[q]]*w[...,None]).sum(1); nm=np.einsum('ijk,ik->ij',MN[Fv[q]],d[hit]).mean(1); soft=np.isin(Lt[q],(CLOTH,LEAF)); c0[(nm>0)&~soft]=0
            if soft.any():     # sun shining through linen and palm
                k=np.where(soft)[0]; alb=Al[Fv[q[k],0]]; Nk=MN[Fv[q[k]]].mean(1)
                for s in range(4): c0[k,1+s]+=alb*.15*np.maximum(np.abs(Cn[q[k]]@SUN[s]),.15)*(nm[k]*-(Nk@SUN[s])>0)
            c[hit]=c0
        E+=c; G+=d*(c[:,:1]+c[:,1:].sum(1,keepdims=True)*.6)
    E*=np.pi/NR; L=E[:,:1]+E[:,1:].sum(1,keepdims=True)*.6; return E,G*np.pi/NR/np.maximum(L,1e-6)
if __name__=='__main__': main()

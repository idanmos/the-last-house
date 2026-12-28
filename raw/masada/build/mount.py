# The mountain: top, cliffs, talus down to the game's own land.  x east, z south, y metres above sea
import numpy as np, base64
from scipy.ndimage import map_coordinates as mc, gaussian_filter1d as g1, distance_transform_edt as edt
from scipy.spatial import Delaunay, cKDTree
from shapely.geometry import Polygon, Point
from shapely import contains_xy, distance, points
from arch import *
D=np.load('dem.npz'); s_=D['s']; RAW=D['raw']; WX,WZ=float(D['wx']),float(D['wz'])
raw=lambda x,z:mc(RAW,[(np.asarray(z,float)-s_[0])/10,(np.asarray(x,float)-s_[0])/10],order=1,mode='nearest')
# the 30 m lattice of the game's land, holding the unsmoothed heights round Masada
N0=26; ix0,iz0=int(np.round((-N0*30-WX)/30)),int(np.round((-N0*30-WZ)/30)); LX=WX+30*(ix0+np.arange(2*N0+1)); LZ=WZ+30*(iz0+np.arange(2*N0+1)); LH=raw(*np.meshgrid(LX,LZ))
land=lambda x,z:mc(LH,[(np.asarray(z,float)-LZ[0])/30,(np.asarray(x,float)-LX[0])/30],order=1,mode='nearest')
ROCKC=c(206,174,128); REACH=165.
def resample(P,step):
    P=np.asarray(P,float); Q=np.vstack([P,P[:1]]); L=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(Q,axis=0).T))]); n=int(L[-1]/step); t=np.arange(n)*L[-1]/n; return np.stack([np.interp(t,L,Q[:,k]) for k in(0,1)],1),t
class Mountain:
    def __init__(s,rim,top,steep=None,gentle=None):      # rim = list of points clockwise or not, top(x,z) = height of the bare plateau
        P=Polygon(rim); rim=np.array(P.exterior.coords[:-1]); rim=rim if P.exterior.is_ccw else rim[::-1]      # ccw in (x,z)
        s.rim,s.t=resample(rim,1.3); n=len(s.rim); s.rim=np.stack([g1(s.rim[:,k],1.6,mode='wrap') for k in(0,1)],1)
        S=np.stack([g1(s.rim[:,k],22,mode='wrap') for k in(0,1)],1); T=np.roll(S,-1,0)-np.roll(S,1,0); s.nr=norm(np.stack([T[:,1],-T[:,0]],1)); s.poly=Polygon(s.rim)
        if contains_xy(s.poly,*(s.rim+s.nr*4).T).mean()>.5: s.nr=-s.nr
        s.steep=np.ones(len(s.rim)) if steep is None else steep(*s.rim.T); s.top=top; jag=(fbm(s.rim[:,0],s.rim[:,1],0,.22,4,21)-.5)*2.4; s.edge=s.rim+s.nr*(jag*.7)[:,None]; s.poly=Polygon(s.edge).buffer(0); s.yr=top(*s.edge.T)
        a,b=[land(*(s.rim+s.nr*d).T) for d in(58,92)]; a,b=[g1(q,9,mode='wrap') for q in(a,b)]; sl=np.clip((a-b)/34,.45,.8); s.foot=11+5*noise(s.t,0,0,.02,4); s.yf=np.minimum(g1(a+sl*(58-s.foot),6,mode='wrap'),s.yr-9); s.sl=sl; s.gen=np.zeros(len(s.rim)) if gentle is None else g1(gentle(*s.rim.T),6,mode='wrap'); s.foot=s.foot+s.gen*np.clip((s.yr-s.yf)*.75-s.foot,0,60); s.yf=np.minimum(np.where(s.gen>.02,a+sl*(58-np.minimum(s.foot,50)),s.yf),s.yr-6); s.yf=g1(s.yf,3,mode='wrap')
    def slope(s,d,k=None):      # height of the talus at distance d out from the rim, for every column
        x,z=(s.rim+s.nr*np.asarray(d)[...,None]).T; g=land(x,z); w=np.clip((np.asarray(d)-55)/45,0,1); w=w*w*(3-2*w); e=s.yf-s.sl*(d-s.foot); fade=np.clip((REACH-np.asarray(d))/40,0,1); rough=(fbm(x,z,0,.045,5,31)-.5)*9*np.clip(1-(np.asarray(d)-s.foot)/170,0,1)+(fbm(x,z,0,.35,3,35)-.5)*.9
        return e*(1-w)+g*w+rough*fade
    def cliffs(s,M):
        n=len(s.t); per=s.t[-1]+1.3; rows=[]; cols=[]; vs=[]; H=s.yr-s.yf; K=64; hmax=np.maximum(H,1)
        tt=s.t; wav=lambda y,seed:noise(tt*0+np.cos(tt/per*2*np.pi)*per/6.283,y*0,np.sin(tt/per*2*np.pi)*per/6.283,.03,seed); cx,cz=np.cos(tt/per*2*np.pi)*per/6.283,np.sin(tt/per*2*np.pi)*per/6.283
        fis=np.zeros(n); rs=np.random.default_rng(5)
        for _ in range(95): q=rs.random()*per; d=np.abs((tt-q+per/2)%per-per/2); fis+=np.exp(-(d/(.5+rs.random()*1.6))**2)*(.8+rs.random()*3.2)
        but=(fbm(cx,cz,0,.035,3,3)-.5)*9
        for k in range(K+1):
            v=k/K; v=v**1.06; y=s.yr-H*v; ya=y+(noise(cx,cz,0,.012,8)-.5)*14; lay=ya/6.3+.35*np.sin(ya/3.1); f=lay-np.floor(lay); led=np.clip(1-f/.3,0,1)**1.5*np.clip(f/.06,0,1); hard=noise(np.floor(lay)*1.7,0,0,1.,12)
            out=s.foot*(.12*v+.88*v**1.7)+np.clip(v*5,0,1)*(but*v+(hard-.35)*2.6+led*1.6+(fbm(cx,ya*1.5,cz,.16,4,14)-.5)*3.6+(fbm(cx,ya,cz,.8,2,19)-.5)*.7-fis*(1-.35*v)); out=np.maximum(out,-.6+v*2.); lin=s.foot*v+((hard-.35)*2.4+led*1.4+(fbm(cx,ya*1.5,cz,.16,4,14)-.5)*3.)*np.clip(v*4,0,1); out=out*(1-s.gen)+lin*s.gen
            out=np.where(out>0,out*(1-(1-s.steep)*np.clip((.62-v)*6,0,1)),out); e=np.clip((v-.8)/.2,0,1); out=out*(1-e)+s.foot*e; out=g1(out,.7,mode='wrap'); out=out if k==0 else np.maximum(out,last-.25*H/K/1.0); last=out; p=s.edge+s.nr*out[:,None]; rows.append(np.stack([p[:,0],y+(fbm(cx,ya,cz,.5,2,23)-.5)*.5*(k>0),p[:,1]],-1)); band=noise(np.floor(lay),7,0,1.,41); stain=np.clip((noise(cx*1.,y*.05,cz,.35,44)-.55)*2.4,0,1)*np.clip(1-abs(v-.3)*1.2,0,1)
            t=ROCKC*(.8+.26*band+.16*(fbm(cx,ya,cz,.12,3,46)-.5)*2)[:,None]*(1-np.clip(fis,0,2.5)*.1)[:,None]*(1-.38*stain[:,None]*np.array([.75,.95,1.1])); cols.append(t)
        ds=[]; d=0.
        while d<REACH-14: d+=1.1+d*.045; ds.append(d)
        for d in ds: dd=s.foot+(REACH-s.foot)*d/ds[-1]; p=s.rim+s.nr*dd[:,None]; y=s.slope(dd); rows.append(np.stack([p[:,0],y,p[:,1]],-1)); q=fbm(p[:,0],p[:,1],0,.06,4,50); cols.append(c(203,176,134)*(1-np.array([.12,.06,.02])*min(1,.3+1.1*d/ds[-1]))*(.8+.34*q)[:,None])
        p=s.rim+s.nr*(REACH+5); rows.append(np.stack([p[:,0],land(*p.T)-3.5,p[:,1]],-1)); cols.append(cols[-1])
        G=np.array(rows); T=np.array(cols); G=np.concatenate([G,G[:,:1]],1); T=np.concatenate([T,T[:,:1]],1); s.G=G; s.K=K
        L=np.concatenate([[0*tt[0]],np.cumsum(np.linalg.norm(np.diff(G,axis=0),axis=-1).mean(1))]); per9=np.round(per/9); u=np.linspace(0,per9,G.shape[1]); uv=np.stack(np.broadcast_arrays(u[None],(L/9)[:,None]),-1)
        ccw=np.cross(G[1,1]-G[1,0],G[2,0]-G[1,0])@np.array([s.nr[0,0],.2,s.nr[0,1]])
        M.sheet(G[:K+3],ROCK,T[:K+3],uv=uv[:K+3],flip=ccw<0); M.sheet(G[K+2:],GRAVEL,T[K+2:]*1.0,uv=uv[K+2:]*2.8,flip=ccw<0)
        return s
    def plateau(s,M,holes=(),step=1.5,paint=None):      # the ground of the top, with the edge of the cliffs as its border
        x0,z0=s.edge.min(0); x1,z1=s.edge.max(0); X,Z=np.meshgrid(np.arange(x0,x1,step),np.arange(z0,z1,step)); X=X.ravel()+(RR.random(X.size)-.5)*step*.4; Z=Z.ravel()+(RR.random(Z.size)-.5)*step*.4
        inn=s.poly.buffer(-step*.6); k=contains_xy(inn,X,Z); P=np.concatenate([s.edge,np.stack([X[k],Z[k]],1)]); F=Delaunay(P).simplices; m=P[F].mean(1); F=F[contains_xy(s.poly,*m.T)]
        for h in holes: m=P[F].mean(1); F=F[~contains_xy(h,*m.T)]
        u_,v_=P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]; a=u_[:,0]*v_[:,1]-u_[:,1]*v_[:,0]; F[a>0]=F[a>0][:,::-1]      # up in x east, z south
        y=s.top(*P.T); e=.4; N=norm(np.stack([-(s.top(P[:,0]+e,P[:,1])-s.top(P[:,0]-e,P[:,1]))/(2*e),np.ones(len(P)),-(s.top(P[:,0],P[:,1]+e)-s.top(P[:,0],P[:,1]-e))/(2*e)],-1)); T,L=paint(P[:,0],P[:,1]) if paint else (EARTHC*np.ones((len(P),3)),GRAVEL)
        V=np.stack([P[:,0],y,P[:,1]],1)
        if np.ndim(L):  # two kinds of ground: a triangle belongs to the kind of its first corner
            q=L[F[:,0]]
            for l in np.unique(L): f=F[q==l]; u,i=np.unique(f,return_inverse=True); M.add(V[u],N[u],P[u]/SC[l],l,T[u],i.reshape(-1,3))
        else: M.add(V,N,P/SC[L],L,T,F)
def patch():          # what the game's land gets: the true heights, pushed down under the mesh
    return LH
def blob(M,poly,y0,y1,flare=6.,seed=1,top=True,rows=22,tint=ROCKC,step=1.,rough=1.):   # a spur of rock: polygon at height y1 widening down to y0
    P,t=resample(poly,step); P=np.stack([g1(P[:,k],1.2,mode='wrap') for k in(0,1)],1); T=np.roll(P,-1,0)-np.roll(P,1,0); n=norm(np.stack([T[:,1],-T[:,0]],1)); pg=Polygon(P); n=-n if contains_xy(pg,*(P+n*.5).T).mean()>.5 else n; n=norm(np.stack([g1(n[:,k],3,mode='wrap') for k in(0,1)],1)); G=[]; C=[]; rs=np.random.default_rng(seed); per=len(t)*step; fis=sum(np.exp(-(np.abs((t-q+per/2)%per-per/2)/w_)**2)*a_ for q,w_,a_ in zip(rs.random(int(per/11)+1)*per,.5+rs.random(99)*1.4,.6+rs.random(99)*2.4))
    for k in range(rows+1):
        v=k/rows; y=y1-(y1-y0)*v; x,z=P.T; ya=y+(noise(x,z,0,.012,8)-.5)*14; lay=ya/6.3+.35*np.sin(ya/3.1); f=lay-np.floor(lay); led=np.clip(1-f/.3,0,1)**1.5*np.clip(f/.06,0,1); o=flare*v**1.4+np.clip(v*6,0,1)*rough*((fbm(x,ya*1.5,z,.18,4,14+seed)-.5)*3+led*1.3+(fbm(x,ya,z,.9,2,seed)-.5)*.6); o=np.maximum(o,-.3); p=P+n*o[:,None]; G.append(np.stack([p[:,0],np.full(len(p),y),p[:,1]],-1)); C.append(tint*(.78+.26*noise(np.floor(lay),7,0,1.,41)+.3*(fbm(x,ya,z,.12,3,46)-.5))[:,None]*(1-np.clip(fis,0,2.5)*.1)[:,None])
    G=np.array(G); C=np.array(C); G=np.concatenate([G,G[:,:1]],1); C=np.concatenate([C,C[:,:1]],1); fl=np.cross(G[1,1]-G[1,0],G[2,0]-G[1,0])@np.array([n[0,0],.2,n[0,1]])<0; u=np.linspace(0,max(1,np.round(len(t)*step/9)),G.shape[1]); M.sheet(G,ROCK,C,uv=np.stack(np.broadcast_arrays(u[None],(np.linspace(y1,y0,rows+1)/-9)[:,None]),-1),flip=fl)
    if top: q=P.mean(0); M.add(np.concatenate([G[0][:-1],[[q[0],y1,q[1]]]]),np.repeat([[0,1.,0]],len(P)+1,0),np.concatenate([P,[q]])/SC[GRAVEL],GRAVEL,EARTHC,[((i+1)%len(P),i,len(P)) if Polygon(P).exterior.is_ccw else (i,(i+1)%len(P),len(P)) for i in range(len(P))])
    return P

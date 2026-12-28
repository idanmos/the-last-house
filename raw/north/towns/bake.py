# Traces the light of the whole town: share of open sky, sun thrown back for four places of the sun, how it leans, first and last sun of the day.
import numpy as np, pickle, time, sys
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
from multiprocessing import Pool
from scipy.ndimage import map_coordinates
import os; sys.path.insert(0,os.getcwd()); from kit import norm; from hh import grid; os.chdir(sys.argv[1])
def sun(alt,az): a,z=np.radians(alt),np.radians(az); return np.array([np.cos(a)*np.sin(z),np.sin(a),-np.cos(a)*np.cos(z)])
SUN=np.array([sun(18,84),sun(50,108),sun(50,252),sun(18,276)])
AZ=np.array([90,95,100,106,113,121,131,143,157,173,187,203,217,229,239,247,254,260,265,270.]); lat,dec=np.radians(31.8),np.radians(-2)
def alt_at(az):
    a=np.radians(np.linspace(-90,90,721)); s=np.sin(lat)*np.sin(dec)+np.cos(lat)*np.cos(dec)*np.cos(a); z=np.degrees(np.arctan2(np.sin(a)*-1,-(np.cos(a)*np.sin(lat)-np.tan(dec)*np.cos(lat)))); z=np.where(z<0,z+360,z); z=360-z; o=np.argsort(z); return np.interp(az,z[o],np.degrees(np.arcsin(s))[o])
DAY=np.array([sun(max(2.,alt_at(z)),z) for z in AZ]); GB=.3
D=pickle.load(open('town.pkl','rb')); LIBM=pickle.load(open('../models.pkl','rb')); H=D['H']; GX0,GN0,GS=D['grid']; nj,ni=H.shape
def Hat(e,n): return map_coordinates(H,[(np.asarray(n)-GN0)/GS-.5,(np.asarray(e)-GX0)/GS-.5],order=0,mode='nearest')
def lines(L,cuts,step):
    a=sorted({0.,L,*[min(max(k,0),L) for k in cuts]}); out=[]
    for p,q in zip(a[:-1],a[1:]):
        if q-p<.01: continue
        k=max(1,int(np.ceil((q-p)/step-.15))); out+=list(p+(q-p)*np.arange(k)/k)
    return np.array(out+[L])
P,N,T,F,FC,SP=[],[],[],[],[],[]; base=0; FS=[]      # drawn points, normals, tint, faces, state of faces, where light is taken
def add(p,n,t,f,sp,st):
    global base; P.append(p);N.append(n);T.append(np.broadcast_to(t,p.shape));F.append(f+base);SP.append(sp);FS.append(np.full(len(f),st)); a=base; base+=len(p); return a
def gridfaces(a,b,keep=None):
    i=np.arange(a*b).reshape(a,b); p,q,r,s=i[:-1,:-1],i[:-1,1:],i[1:,:-1],i[1:,1:]; k=np.ones(p.shape,bool) if keep is None else keep; p,q,r,s=[x[k] for x in(p,q,r,s)]; return np.concatenate([np.stack([p,q,s],1),np.stack([p,s,r],1)]).reshape(-1,3)
LSTEP=[.8,.6,1.0,1.1,.8,.9,.8,9,9,1.0]
for r in D['rects']:
    st=LSTEP[r['style']]; op=r['open']; xs=lines(r['w'],[k for q in op for k in q[:2]],st); ys=lines(r['h'],[k for q in op for k in q[2:]],st); X,Y=np.meshgrid(xs,ys); n=np.cross(r['u'],r['v'])
    mx,my=(xs[1:]+xs[:-1])/2,(ys[1:]+ys[:-1])/2; keep=np.ones((len(my),len(mx)),bool)
    for x0,x1,y0,y1 in op: keep&=~((mx[None]>x0)&(mx[None]<x1)&(my[:,None]>y0)&(my[:,None]<y1))
    p=r['o']+X[...,None]*r['u']+Y[...,None]*r['v']; e=min(.07,r['w']/4); eh=min(.05,r['h']/4); s=r['o']+np.clip(X,e,r['w']-e)[...,None]*r['u']+np.clip(Y,eh,r['h']-eh)[...,None]*r['v']+n*.035
    if abs(n[1])<.5: g=Hat(s[...,0]+n[0]*.15,-s[...,2]-n[2]*.15); s[...,1]=np.where(s[...,1]<g+.07,np.minimum(g+.07,r['o'][1]+r['h']),s[...,1])
    r['xs'],r['ys'],r['keep']=xs,ys,keep; r['a']=add(p.reshape(-1,3),np.repeat(n[None],p.size//3,0),r['tint'],gridfaces(len(ys),len(xs),keep),s.reshape(-1,3),r['state'])
for q in D['quads']:
    a,b,c_,d=q['P']; nu=max(1,int(round(max(np.linalg.norm(b-a),np.linalg.norm(c_-d))/q['step']))); nv=max(1,int(round(max(np.linalg.norm(d-a),np.linalg.norm(c_-b))/q['step']))); U,V=np.meshgrid(np.linspace(0,1,nu+1),np.linspace(0,1,nv+1)); f=lambda U,V:(a*(1-U)[...,None]+b*U[...,None])*(1-V)[...,None]+(d*(1-U)[...,None]+c_*U[...,None])*V[...,None]
    n=np.cross(b-a+c_-d,d-a+c_-b); n/=max(np.linalg.norm(n),1e-9); p=f(U,V); s=f(U*.96+.02,V*.96+.02)+n*.035; q['nu'],q['nv'],q['n']=nu,nv,n; q['a']=add(p.reshape(-1,3),np.repeat(n[None],p.size//3,0),q['tint'],gridfaces(nv+1,nu+1),s.reshape(-1,3),q['state'])
mod0=base
# placed models: the larger ones throw shadow; each takes the light of one point
I=D['inst']; BIG={'coldor','colion','colheart','arch','press','crusher','booth','door','doorshut','synDoor','truss','slabbeam','pilaster','ram','colred','colcut','colwhite','rock','wattle','stall','cistern','kiln','boat','sailboat','gateleaf','amph','rack','fishstall','stone','ram','awning','awning2','stall2'}; LP=dict(stall=(0,1.25,1.05),gateleaf=(.65,1.4,.35),mooring=(0,.1,.6),wattle=(0,1.2,.5),rack=(0,1.7,.6),boat=(0,1.1,0),sailboat=(0,1.1,.9),kiln=(0,1.0,1.7),tilerow=(0,.25,0),mstone=(.55,.5,.2)); HGT={k:float(m['P'][:,1].max()) for k,m in LIBM.items()}
ip=[]
for m,x,y,z,yaw,s,r_,g_,b_,st in I:
    M=LIBM[m]; ca,sa=np.cos(yaw),np.sin(yaw); 
    if m in BIG:
        p=M['P']*s; p=np.stack([p[:,0]*ca+p[:,2]*sa,p[:,1],-p[:,0]*sa+p[:,2]*ca],1)+[x,y,z]; n=M['N']; add(p,np.stack([n[:,0]*ca+n[:,2]*sa,n[:,1],-n[:,0]*sa+n[:,2]*ca],1),M['T']*[r_,g_,b_],M['F'],p,st)   # its own points are not lit, only its placing
    off=HGT[m]*s; dy=-.13 if m in('beam','slabbeam') else -.5 if m in('awning','awning2') else -.6 if m=='rug' else 0 if m=='beamend' else -.2 if m=='truss' else min(off*.55,1.5)+.02 if 'col' in m or m in('press','crusher','arch','ram') else off+.06
    q=[x,y+dy,z]; 
    if m in('door','doorshut'): q=[x+(-sa)*0+ca*.5-sa*.25*0,y+1.1,z-sa*.5]; q[0]-=sa*.12*0
    if 'col' in m: q[0]+=.42*(-sa+ca); q[2]+=.42*(ca+sa)*-1
    if m in('door','doorshut'): nz=np.array([sa,0,ca]); q=list(np.array(q)-nz*.45)
    if m in('rug','beamend','awning','awning2','tools'): q=[q[0]-sa*(.25 if m!='awning' else .5),q[1],q[2]-ca*(.25 if m!='awning' else .5)]
    if m in LP: a,h_,b=LP[m]; q=[x+a*ca+b*sa,y+h_,z-a*sa+b*ca]
    ip.append(q)
ip=np.array(ip); mod1=base
if 'flat' in sys.argv:      # quick stand-in to look at the shapes
    NN=np.concatenate(N)[:mod0]; K=np.zeros((mod0,5),'f4'); K[:,0]=.45+.35*NN[:,1].clip(-1,1); K[:,1:]=.05; W=np.tile(np.array([0,1],'f4'),(mod0,1)); q=np.ones((nj,ni,5),'f4')*[.8,.04,.04,.04,.04]; w=np.zeros((nj,ni,2),'f4'); w[...,1]=1
    pickle.dump(dict(rects=D['rects'],quads=D['quads'],K=K,G=np.zeros((mod0,3),'f4'),W=W,IK=np.tile([.6,.05,.05,.05,.05],(len(ip),1)),IW=np.tile([0.,1.],(len(ip),1)),gK=q,gW=w),open('light_flat.pkl','wb')); print('flat',mod0); sys.exit()
# ground: town grid, and the wider land
e=GX0+GS*(np.arange(ni)+.5); n_=GN0+GS*(np.arange(nj)+.5); X,Y=np.meshgrid(e,n_); gp=np.stack([X,H,-Y],-1).reshape(-1,3); gF=gridfaces(nj,ni)[:,[0,1,2]]
gy,gxx=np.gradient(H,GS); gn=norm(np.stack([-gxx,np.ones_like(H),gy],-1)).reshape(-1,3); flat=np.abs(gxx)+np.abs(gy)>1.6; gn[flat.ravel()]=[0,1,0]
t0=time.time(); _e,_n,_,_,_W=grid(*D['origin'],-1530,1530,-1530,1530,5.); natural=lambda e,n:map_coordinates(_W,[(np.asarray(n)+1530)/5,(np.asarray(e)+1530)/5],order=1,mode='nearest'); wide=[]
for lo,hi,st in((-1500,1500,24),):
    a=np.arange(lo,hi+1,st); WX,WY=np.meshgrid(a,a); WH=natural(WX,WY); inn=(WX>GX0+st)&(WX<GX0+ni*GS-st)&(WY>GN0+st)&(WY<GN0+nj*GS-st); WH=np.where(inn,WH-25,WH-.5); wide.append(np.stack([WX,WH,-WY],-1).reshape(-1,3))
wF=gridfaces(len(a),len(a))
print('patch points',mod0,'model points',mod1-mod0); town_n=base; P=np.concatenate(P+[gp]+wide).astype('f4'); N=np.concatenate(N+[gn,np.repeat([[0,1.,0]],len(wide[0]),0)]).astype('f4'); T=np.concatenate(T+[np.repeat([[.50,.43,.33]],len(gp),0),np.repeat([[.52,.46,.33]],len(wide[0]),0)]).astype('f4'); F=np.concatenate(F+[gF+town_n,wF+town_n+len(gp)]); FS=np.concatenate(FS+[np.zeros(len(gF)+len(wF))]); SP=np.concatenate(SP+[gp+[0,.06,0],wide[0]+[0,1,0]]).astype('f4')
lin=np.where(T<.04045,T/12.92,((T+.055)/1.055)**2.4); Al=(lin@[.3,.6,.1]).clip(.03,.7).astype('f4')
print('points',len(P),'faces',len(F),'placed',len(ip),time.time()-t0,flush=True)
def build(state):
    global scene,Fv,Cn; FS_=FS.astype(int); k=(FS_==0)|((FS_&state)>0); Fv=F[k]; scene=rs.EmbreeScene(); TriangleMesh(scene,P[Fv]); Cn=norm(np.cross(P[Fv[:,1]]-P[Fv[:,0]],P[Fv[:,2]]-P[Fv[:,0]]))
def par(fn,ix,k=50000):
    with Pool(4) as p: return p.map(fn,[q for q in np.array_split(ix,max(4,len(ix)//k)) if len(q)],chunksize=1)
def sunv(ix):
    h=scene.run(Q['P'][ix].astype('f4'),np.repeat(Q['d'][None].astype('f4'),len(ix),0),query='INTERSECT',output=True); return (h['primID']<0).astype('f4')
def gather(ix):
    rng=np.random.default_rng(int(ix[0])+NR); n=Q['N'][ix]; o=Q['P'][ix].astype('f4'); a=np.where(np.abs(n[:,1:2])<.9,[[0,1,0]],[[1,0,0]]); tx=norm(np.cross(a,n)); ty=np.cross(n,tx); E=np.zeros((len(ix),5),'f4'); G=np.zeros((len(ix),3),'f4'); rot=rng.random((len(ix),2)); up=np.array([GB*SUN[k][1]/np.pi for k in range(4)])
    for r in range(NR):
        u=(r+.5)/NR; v=(r*.618034)%1; u,v=(u+rot[:,0])%1,(v+rot[:,1])%1; rr=np.sqrt(u); ph=2*np.pi*v; d=tx*(rr*np.cos(ph))[:,None]+ty*(rr*np.sin(ph))[:,None]+n*np.sqrt(1-u)[:,None]
        if Q.get('ball'): d=norm(np.stack([np.cos(ph)*2*np.sqrt(u*(1-u)),1-2*u,np.sin(ph)*2*np.sqrt(u*(1-u))],1))
        h=scene.run(o,d.astype('f4'),query='INTERSECT',output=True); p=h['primID']; hit=p>=0; c=np.zeros((len(ix),5),'f4'); hi=~hit&(d[:,1]>=0); lo=~hit&(d[:,1]<0); c[hi,0]=1/np.pi; c[lo,0]=GB/np.pi; c[lo,1:]=up
        if hit.any():
            q=p[hit]; w=np.stack([1-h['u'][hit]-h['v'][hit],h['u'][hit],h['v'][hit]],1); c0=(Rad[Fv[q]]*w[...,None]).sum(1); nm=(N[Fv[q][:,0]]*d[hit]).sum(1); c0[nm>0]=0; c[hit]=c0
        E+=c; G+=d*(c[:,:1]+c[:,1:].sum(1,keepdims=True)*.6)
    E*=np.pi/NR; L=E[:,:1]+E[:,1:].sum(1,keepdims=True)*.6; return E,G*np.pi/NR/np.maximum(L,1e-6)
def runs(V):
    K,n=V.shape; best=np.zeros(n); b0=np.ones(n); b1=np.zeros(n); st=np.zeros(n); cur=np.zeros(n)
    for k in range(K):
        v=V[k]; st=np.where(v&(cur==0),k,st); cur=np.where(v,cur+1,0); up=cur>best; best=np.where(up,cur,best); b0=np.where(up,st,b0); b1=np.where(up,k,b1)
    none=best==0; a=(b0-.5)/(K-1); b=(b1+.5)/(K-1); a=np.where(b0==0,0,a); b=np.where(b1==K-1,1,b); return np.stack([np.where(none,1,a),np.where(none,0,b)],1)
n=len(P); K=np.zeros((n,5),'f4'); K[mod0:mod1]=[.45,.06,.08,.08,.06]; G=np.zeros((n,3),'f4'); W=np.zeros((n,2),'f4'); W[:,0]=1; IK=np.zeros((len(ip),5),'f4'); IW=np.zeros((len(ip),2),'f4'); ist=np.array([i[-1] for i in I]); vs=np.zeros(n); 
for f_,s_ in((F,FS),): vs[f_[:,0]]=s_; vs[f_[:,1]]=s_; vs[f_[:,2]]=s_
isdraw=np.zeros(n,bool); isdraw[:town_n]=True; isdraw[town_n:town_n+len(gp)]=True
fast='fast' in sys.argv
allS=int(np.bitwise_or.reduce(np.r_[vs.astype(int),ist.astype(int)])); vs=vs.astype(int); ist=ist.astype(int); done=np.zeros(n,bool); idone=np.zeros(len(ist),bool); Dn=np.zeros((n,5),'f4')
for state in [b for b in(1,2,4) if b==1 or allS&b]:
    todo=lambda v:(v==0)|((v&state)>0)
    ii=np.where(todo(ist)&~idone)[0]; idone[ii]=True; allv=np.arange(n); allv=allv[((allv<mod0)|(allv>=mod1))&todo(vs)&~done]; done[allv]=True
    if not len(allv): continue
    build(state)
    for k,s in enumerate(SUN):
        nd=N@s; Q=dict(P=SP+N*.01,d=s); lit=allv[nd[allv]>0]; Dn[lit,1+k]=np.concatenate(par(sunv,lit))*nd[lit]
    V=np.zeros((len(AZ),len(allv)),bool)
    for k,s in enumerate(DAY): Q=dict(P=SP+N*.01,d=s); V[k]=np.concatenate(par(sunv,allv))>.5
    W[allv]=runs(V); print('sun',time.time()-t0,flush=True)
    Q=dict(P=SP+N*.01,N=N)
    for b,rays in enumerate((8,12,24 if fast else 72)):
        Rad=(Al[:,None]/np.pi*(Dn+K)).astype('f4'); NR=rays; r=par(gather,allv); K[allv]=np.concatenate([x[0] for x in r]); G[allv]=np.concatenate([x[1] for x in r]); print('bounce',b,time.time()-t0,K[:town_n].mean(0).round(3),flush=True)
    if not len(ii): continue
    Rad=(Al[:,None]/np.pi*(Dn+K)).astype('f4'); NR=96; Q=dict(P=ip,N=np.repeat([[0,1.,0]],len(ip),0),ball=1); r=par(gather,ii); IK[ii]=np.concatenate([x[0] for x in r])*1.0; V=np.zeros((len(AZ),len(ii)),bool)
    for k,s in enumerate(DAY): Q=dict(P=ip,d=s); V[k]=np.concatenate(par(sunv,ii))>.5
    IW[ii]=runs(V)
for k in('rects','quads'):
    for r in D[k]: r.pop('P',None) if False else None
pickle.dump(dict(rects=D['rects'],quads=D['quads'],K=K[:mod0],G=G[:mod0],W=W[:mod0],IK=IK,IW=IW,gK=K[town_n:town_n+len(gp)].reshape(nj,ni,5),gW=W[town_n:town_n+len(gp)].reshape(nj,ni,2)),open('light.pkl','wb')); print('done',time.time()-t0)

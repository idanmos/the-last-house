# Traces light into every vertex: sky + sun bounced between the stones. Linen lets part of the sun through.
# Result per vertex: E = light arriving along the normal (linear rgb, sun and sky included, direct sun left out), G = how it leans.
import numpy as np, sys, time
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
from multiprocessing import Pool
from kit import CLOTH,LEAF,norm
az,el=np.radians(float(sys.argv[2]) if len(sys.argv)>2 else 228),np.radians(float(sys.argv[3]) if len(sys.argv)>3 else 36)
SUN=np.array([np.sin(az)*np.cos(el),np.sin(el),-np.cos(az)*np.cos(el)]); SC=np.array([1.0,.75,.48])*float(sys.argv[4] if len(sys.argv)>4 else 11.5)
SKY=np.load('sky.npy').clip(0,7)
def sky(d):      # the same photographed sky the player sees; under the horizon, sunlit ground
    u=(np.arctan2(d[:,0],-d[:,2])-az)/(2*np.pi)%1; v=np.arccos(np.clip(d[:,1],-1,1))/np.pi*256; c=SKY[np.clip(v.astype(int),0,126),(u*512).astype(int)%512]; return np.where(d[:,1:2]<0,np.array([.62,.5,.34]),c)
def main():
    global m,scene,Fv,Cn,Al,Lt,Rad,NR
    f=sys.argv[1] if len(sys.argv)>1 else 'mesh.npz'; m=dict(np.load(f)); P,N,F,T,L=m['P'],m['N'],m['F'],m['T'],m['L']
    lin=np.where(T<.04045,T/12.92,((T+.055)/1.055)**2.4)*.92
    scene=rs.EmbreeScene(); TriangleMesh(scene,P[F].astype('f4')); Fv=F; Cn=norm(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])); fl=(Cn*N[F].mean(1)).sum(1)<0; print('faces against normals',fl.sum(),'of',len(F)); Al=lin; Lt=L[F[:,0]]
    t=time.time(); n=len(P); eps=.012
    def par(fn,k): 
        with Pool(4) as p: return p.map(fn,np.array_split(np.arange(k),max(4,k//60000)))
    global Q,MN,S; MN=N; S=np.zeros(n)
    sd=np.where(np.isin(L,(CLOTH,LEAF))&((N@SUN)<0),-1.6,1.)[:,None]; Q=dict(P=P+N*eps*sd,N=N)
    old=np.load('light_raw.npz') if len(sys.argv)>5 else None      # argv 5: x0,x1,s0,s1 = trace only this area again
    r=par(sunv,n); S=np.concatenate(r); Q=dict(P=P+N*eps,N=N); D=S[:,None]*np.maximum((N*SUN).sum(1),0)[:,None]*SC; print('sun',time.time()-t)
    if old is not None:
        x0,x1,s0,s1=map(float,sys.argv[5].split(',')); ix=np.where((P[:,0]>x0)&(P[:,0]<x1)&(-P[:,2]>s0)&(-P[:,2]<s1))[0]; assert len(old['E'])==n; E,G=old['E'].copy(),old['G'].copy(); E[ix]=0; print('again',len(ix))
        for rays in(32,112):
            Rad=lin/np.pi*(D+E); NR=rays
            with Pool(4) as p: r=p.map(gather,np.array_split(ix,24))
            E[ix]=np.concatenate([x[0] for x in r]); G[ix]=np.concatenate([x[1] for x in r])
    else:
        E=np.zeros((n,3)); tr=np.where(np.isin(Lt,(CLOTH,LEAF)),.4,0)
        for b,rays in enumerate((16,32,112)):
            Rad=lin/np.pi*(D+E)
            NR=rays; r=par(gather,n); E=np.concatenate([x[0] for x in r]); G=np.concatenate([x[1] for x in r]); print('bounce',b,time.time()-t,E.mean(0))
    np.savez('light_raw.npz',E=E,G=G,S=S); probes()
    # light is soft: smooth it over neighbouring points of like facing
    from scipy.spatial import cKDTree
    k=cKDTree(P); d,i=k.query(P,k=10,distance_upper_bound=.45,workers=4); ok=i<n; i=np.where(ok,i,0); w=np.where(ok,np.exp(-(np.where(ok,d,0)/.16)**2),0)*np.clip((N[i]*N[:,None]).sum(-1),0,1)**6; w/=np.maximum(w.sum(1,keepdims=True),1e-9); E=(E[i]*w[...,None]).sum(1); G=(G[i]*w[...,None]).sum(1); S2=S
    np.savez(f.replace('mesh','light'),E=E.astype('f4'),G=G.astype('f4'),S=S2.astype('f4')); print('done',time.time()-t)
def probes():      # light in open air for the people, and the walking map
    import json; from kit import CLOTH; st=json.load(open('street.json')); bx=lambda s:np.interp(s,np.arange(-100,701,2),st['bend']); lo,hi=-P0(2),-P0(2,1); global Q,NR
    s=np.arange(-72,686,2.); k=np.linspace(-1,1,9); Sg,Kg=np.meshgrid(s,k,indexing='ij'); hw=np.where(s<2,31,np.where(s<18,14,np.where(s<556,3.5,4.6)))[:,None]; x=Kg*hw+bx(Sg); f=down(x.ravel(),Sg.ravel(),np.where(Sg<-10,637.9,down_guess(Sg)+1.95).ravel()); f=np.where(np.isfinite(f),f,down_guess(Sg).ravel()); p=np.stack([x.ravel(),f+1.15,-Sg.ravel()],1); out=[]
    NR=192
    for d in np.concatenate([np.eye(3),-np.eye(3)]): Q=dict(P=p,N=np.repeat(d[None],len(p),0)); out.append(gather(np.arange(len(p)))[0])
    E=np.stack(out,1); bad=np.abs(f-(np.where(Sg<-10,634.5,down_guess(Sg))).ravel())>2.2; print('probes',E.shape,'bad',bad.sum())
    np.save('probe.npy',E.reshape(len(s),9,6,3).astype('f4'))
    # height map: 20 cm cells; 32767 = cannot stand here
    for name,x0,x1,s0,s1,z in(('sq',-19,45,556.5,586,.25),('pool',-34,34,-67,18.2,.2),('street',-5.4,5.4,18,684,.15)):
        X,S_=np.meshgrid(np.arange(x0,x1,z)+z/2,np.arange(s0,s1,z)+z/2); top=(np.where(S_<-10,637.9,down_guess(S_)+1.95)); h=down((X+bx(S_)).ravel(),S_.ravel(),top.ravel()).reshape(X.shape); np.save('walk_'+name+'.npy',np.where(np.isfinite(h),np.round((h-600)*200),32767).clip(-32767,32767).astype('<i2'))
def P0(a,b=0): return 0
def down_guess(s):
    import json; t=np.array(json.load(open('street.json'))['treads']); s=np.asarray(s,float); i=np.clip(np.searchsorted(t[:,0],s,'right')-1,0,len(t)-1); a=t[i]; y=a[...,2]+(a[...,3]-a[...,2])*np.clip((s-a[...,0])/(a[...,1]-a[...,0]),0,1); return np.where(s<18,636+(t[0,2]-636)*np.clip((s-2)/16,0,1),y)
def down(x,s,y):
    o=np.stack([x,y,-s],1).astype('f4'); h=scene.run(o,np.repeat(np.array([[0,-1,0]],'f4'),len(o),0),query='INTERSECT',output=True); return np.where(h['primID']>=0,y-h['tfar'],np.nan)
def sunv(ix):
    O=(Q['P'][ix]).astype('f4'); s=np.ones(len(ix)); cur=np.arange(len(ix)); d=np.repeat(SUN[None].astype('f4'),len(ix),0)
    for _ in range(4):
        h=scene.run(O[cur],d[cur],query='INTERSECT',output=True); hit=h['primID']>=0; cur=cur[hit]; 
        if not len(cur): break
        pr=h['primID'][hit]; soft=np.isin(Lt[pr],(CLOTH,LEAF)); s[cur]*=np.where(soft,0,0); O[cur]+=SUN*(h['tfar'][hit][:,None]+.01); cur=cur[soft]*0+cur[soft]; break
    return s
def gather(ix):
    rng=np.random.default_rng(ix[0]+NR); n=Q['N'][ix]; o=Q['P'][ix].astype('f4'); a=np.where(np.abs(n[:,1:2])<.9,[[0,1,0]],[[1,0,0]]); tx=norm(np.cross(a,n)); ty=np.cross(n,tx); E=np.zeros((len(ix),3)); G=np.zeros((len(ix),3)); rot=rng.random((len(ix),2))
    for r in range(NR):
        u=(r+.5)/NR; v=(r*.618034)%1; u,v=(u+rot[:,0])%1,(v+rot[:,1])%1; rr=np.sqrt(u); ph=2*np.pi*v; d=tx*(rr*np.cos(ph))[:,None]+ty*(rr*np.sin(ph))[:,None]+n*np.sqrt(1-u)[:,None]
        h=scene.run(o,d.astype('f4'),query='INTERSECT',output=True); p=h['primID']; hit=p>=0; c=np.zeros((len(ix),3)); c[~hit]=sky(d[~hit])
        if hit.any():
            q=p[hit]; w=np.stack([1-h['u'][hit]-h['v'][hit],h['u'][hit],h['v'][hit]],1); c0=(Rad[Fv[q]]*w[...,None]).sum(1); facing=(Cn[q]*d[hit]).sum(1); nm=(np.einsum('ijk,ik->ij',MN[Fv[q]],d[hit]).mean(1)); soft=np.isin(Lt[q],(CLOTH,LEAF)); back=(nm>0)&~soft; c0[back]*=.0
            if soft.any(): # sun shining through linen and palm
                k=np.where(soft)[0]; alb=Al[Fv[q[k],0]]; c0[k]+=alb*SC*.16*np.maximum(np.abs(Cn[q[k]]@SUN),.15)[:,None]*(nm[k]*-(MN[Fv[q[k]]].mean(1)@SUN)>0)[:,None]*.9
            c[hit]=c0
        E+=c; G+=d*(c@[.3,.6,.1])[:,None]
    E*=np.pi/NR; L=(E@[.3,.6,.1])[:,None]; G=G*np.pi/NR/np.maximum(L,1e-6); return E,G
if __name__=='__main__': main()

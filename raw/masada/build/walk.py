# The walking grid:  python3 walk.py   (mesh.npz + site.json -> walk.npz).
# Per cell the lowest surface with headroom above it that a person can reach from the seeds; 32767 = cannot stand here, -32768 = nothing of ours here (the game's own land).
import numpy as np, json, time
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
from kit import CLOTH,LEAF
HEAD,STEP,LAYERS=1.85,.42,14
def main():
    site=json.load(open('site.json')); z=site['grid']; m=np.load('mesh.npz'); P,N,F,L=m['P'],m['N'],m['F'],m['L']; t=time.time()
    F=F[~np.isin(L[F[:,0]],(LEAF,))&(m['far']<4)]; up=N[F].mean(1)[:,1]; scene=rs.EmbreeScene(); TriangleMesh(scene,P[F].astype('f4'))
    x0,z0,x1,z1=site.get('area') or [P[:,0].min(),P[:,2].min(),P[:,0].max(),P[:,2].max()]; w,h=int((x1-x0)/z),int((z1-z0)/z); X,Z=np.meshgrid(x0+(np.arange(w)+.5)*z,z0+(np.arange(h)+.5)*z); n=w*h
    o=np.stack([X.ravel()+.0013,np.full(n,P[:,1].max()+5),Z.ravel()+.0017],1).astype('f4'); d=np.repeat(np.array([[0,-1,0]],'f4'),n,0)
    # surfaces under each cell from the top down, as (height, 1 = seen from above / 0 = an underside)
    H=np.full((LAYERS,n),np.nan,'f4'); U=np.zeros((LAYERS,n),bool); S_=np.zeros((LAYERS,n),bool); cur=np.arange(n)
    for k in range(LAYERS):
        r=scene.run(o[cur],d[cur],query='INTERSECT',output=True); hit=r['primID']>=0; cur=cur[hit]
        if not len(cur): break
        y=o[cur,1]-r['tfar'][hit]; H[k,cur]=y; U[k,cur]=up[r['primID'][hit]]>.05; S_[k,cur]=up[r['primID'][hit]]>.62; o[cur,1]=y-.004
    print('rays',round(time.time()-t),n)
    # candidate floors: seen from above, nothing within HEAD over them
    C=np.full((LAYERS,n),np.nan,'f4'); C[0]=np.where(S_[0],H[0],np.nan)
    for k in range(1,LAYERS): C[k]=np.where(S_[k]&(H[k-1]-H[k]>HEAD),H[k],np.nan)
    C=C.reshape(LAYERS,h,w); floor=np.full((h,w),np.nan,'f4'); front=np.zeros((h,w),bool); shut=np.zeros((h,w),bool)
    for sx,sz,*sy in site['seeds']:
        i,j=int((sx-x0)/z),int((sz-z0)/z)
        if not(0<=i<w and 0<=j<h): continue
        c=C[:,j,i]; c=c[np.isfinite(c)]
        if not len(c): print('seed on nothing',sx,sz); continue
        floor[j,i]=c[np.abs(c-sy[0]).argmin()] if sy else c.min(); front[j,i]=True
    it=0
    while front.any():
        it+=1; js,is_=np.where(front); a,b=max(js.min()-1,0),js.max()+2; c0,c1=max(is_.min()-1,0),is_.max()+2; new=np.zeros((h,w),bool)
        for dj,di in((0,1),(0,-1),(1,0),(-1,0)):
            jj,ii=js+dj,is_+di; ok=(jj>=0)&(jj<h)&(ii>=0)&(ii<w); J,I,r=jj[ok],ii[ok],floor[js[ok],is_[ok]]; e=np.isnan(floor[J,I]); J,I,r=J[e],I[e],r[e]
            if not len(J): continue
            c=C[:,J,I]; q=np.where(np.abs(c-r)<=STEP,c,np.inf).min(0); g=np.isfinite(q)&~shut[J,I]; J,I,q=J[g],I[g],q[g]
            if not len(J): continue
            b=np.zeros(len(J),bool); px,pz=x0+(I+.5)*z,z0+(J+.5)*z      # no closer than a shoulder to a wall, so nobody slips through one
            for hh in(.55,1.3):
                for dx,dz in((1,0),(-1,0),(0,1),(0,-1)): r=scene.run(np.stack([px,q+hh,pz],1).astype('f4'),np.repeat(np.array([[dx,0,dz]],'f4'),len(J),0),query='INTERSECT',output=True); b|=(r['primID']>=0)&(r['tfar']<z*.53)
            shut[J[b],I[b]]=True; J,I,q=J[~b],I[~b],q[~b]; floor[J,I]=q; new[J,I]=True
        front=new
    print('reached',np.isfinite(floor).mean().round(3),'rounds',it,round(time.time()-t))
    # joints between paving stones swallow single rays: a cell among floor takes its neighbours' height, unless something stands on it
    K=[(1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)]; Q=np.stack([np.roll(floor,k,(0,1)) for k in K]); top=np.nan_to_num(H[0].reshape(h,w),nan=-1e9)
    fill=np.isnan(floor)&~shut&(np.isfinite(Q).sum(0)>=5); js,is_=np.where(fill); md=np.nanmedian(Q[:,js,is_],0); ok=(top[js,is_]<md+.12)&(np.nanmax(Q[:,js,is_],0)-np.nanmin(Q[:,js,is_],0)<.8); floor[js[ok],is_[ok]]=md[ok]; print('joints filled',ok.sum())
    base=site.get('base',0); np.savez_compressed('walk.npz',a=np.where(np.isfinite(floor),np.round((floor-base)*50),np.where(np.isnan(H[0]).reshape(h,w)&(not site.get('ours',False)),-32768,32767)).astype('<i2'),x0=x0,z0=z0,z=z,base=base)
if __name__=='__main__': main()

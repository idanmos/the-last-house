# Cuts the faces of the theatre and its stage building exactly on the borders between the pieces:  python3 split.py   (local/mesh.npz, light.npz, see.npy, in place)
# A face belongs to the piece its middle lies in. Uncut, the edge of a piece was ragged and other in each version, and holes opened where neighbours showed two versions.
import numpy as np, json
D=json.load(open('site.json')).get('cell',40); m=dict(np.load('local/mesh.npz')); l=dict(np.load('local/light.npz')); see=np.load('local/see.npy'); V=['P','N','UV','L','T']; A={k:m[k] for k in V}|l; F,far=m['F'],m['far']; K0=int(np.load('local/k0.npy')); was=len(F)
def cut(F,far,see,ax,at):
    s=A['P'][F][:,:,ax]-at; s[np.abs(s)<1e-4]=0; own=F[:,0]>=K0; x=own&(s.min(1)<0)&(s.max(1)>0); f,s=F[x],s[x]
    if not len(f): return F,far,see
    k=np.where((s==0).any(1),(s==0).argmax(1),np.where((s>0).sum(1)==1,(s>0).argmax(1),(s<0).argmax(1))); r=np.arange(len(f))[:,None]; o=(k[:,None]+np.arange(3))%3; f,s=f[r,o],s[r,o]; thru=s[:,0]==0      # first the corner that stands alone, or the one on the line
    def mid(a,b,sa,sb):
        t=(sa/(sa-sb)); n=len(A['P'])
        for q in A: u=t.reshape(-1,*[1]*(A[q].ndim-1)); v=A[q][a] if q=='L' else A[q][a]*(1-u)+A[q][b]*u; A[q]=np.concatenate([A[q],v.astype(A[q].dtype)])
        A['P'][n:,ax]=at; return np.arange(n,n+len(a))
    a,b,c=f[thru].T; p=mid(b,c,s[thru,1],s[thru,2]); G=[np.c_[a,b,p],np.c_[a,p,c]]; i=np.where(x)[0]; I=[i[thru],i[thru]]
    a,b,c=f[~thru].T; p=mid(a,b,s[~thru,0],s[~thru,1]); q=mid(a,c,s[~thru,0],s[~thru,2]); G+=[np.c_[a,p,q],np.c_[p,b,c],np.c_[p,c,q]]; I+=[i[~thru]]*3; I=np.concatenate(I)
    return np.concatenate([F[~x],*G]),np.concatenate([far[~x],far[I]]),np.concatenate([see[~x],see[I]])
own=A['P'][F[F[:,0]>=K0]]
for ax in(0,2):
    for g in range(int(np.floor(own[...,ax].min()/D))+1,int(np.ceil(own[...,ax].max()/D))): F,far,see=cut(F,far,see,ax,g*D)
np.savez('local/mesh.npz',F=F.astype('i4'),far=far,**{k:A[k] for k in V}); np.savez('local/light.npz',**{k:A[k] for k in l}); np.save('local/see.npy',see); print('cut on the borders of the pieces: faces',was,'->',len(F))

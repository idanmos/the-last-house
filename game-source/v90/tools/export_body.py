from body import *
from scipy.spatial import cKDTree
z=np.load(O+'stage1.npz'); FCn=z['FC'][:,::-1]; FUn=z['FU'][:,::-1]; headF,mouthF=z['headF'],z['mouthF']; UV=z['uv']; SWt=z['SW']
def corner(fc,fu,v,n,uvr,extra):   # one vertex per (position, uv) pair; quads -> triangles
    key=np.stack([fc.ravel(),fu.ravel()],1); u,inv=np.unique(key,axis=0,return_inverse=True); q=inv.reshape(-1,4)
    tri=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]); tri=tri[(tri[:,0]!=tri[:,1])&(tri[:,1]!=tri[:,2])&(tri[:,0]!=tri[:,2])]
    i=u[:,0]; t=UV[u[:,1]] if uvr is None else (UV[u[:,1]]-[uvr[0],uvr[1]])/[uvr[2]-uvr[0],uvr[3]-uvr[1]]
    r=dict(p=v[i],n=n[i],uv=np.clip(t,0,1),tri=tri,id=i); 
    for k,a in extra.items(): r[k]=a[i]
    return r
def top4(w):
    o=np.argsort(-w,1)[:,:4]; x=np.take_along_axis(w,o,1); x/=x.sum(1,keepdims=True); return o,x
sj,sw=top4(SWt)
CROP=(.632,.14,1.,.84); M={}
def skin(n): return Image.open(D+'skins/textures/'+n+'.png').convert('RGB')
def save(k,m): M[k]=m; np.savez(O+k+'.npz',**m)
for sex in('male','female'):
    v,n=z[sex+'_v'],z[sex+'_n']; c=v[FCn].mean(1); ax=np.abs(c[:,0])
    keep=~headF&~mouthF&((c[:,1]>1.30)|(ax>.24)|(c[:,1]<.70)&~((ax<.05)&(c[:,1]>.55))); uvc=UV[FUn].mean(1); keep&=~((uvc[:,0]>.63)&(uvc[:,1]<.15)|(uvc[:,0]<.16)&(uvc[:,1]>.5)&(uvc[:,1]<.66)&(np.linalg.norm(c-[0,1.6,-.1],axis=1)<.2))
    m=corner(FCn[keep],FUn[keep],v,n,None,dict(j=sj,w=sw)); save('body_'+sex,m); print(sex,len(m['p']),len(m['tri']))
    skin('middleage_lightskinned_male_diffuse' if sex=='male' else 'young_lightskinned_female_diffuse2').resize((512,512),Image.LANCZOS).save(T+f'body_{sex}.webp',quality=80)

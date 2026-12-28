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
for h,(sex,age,ex,sk,brow) in HEADS.items():
    v,n,eyes=z[h+'_v'],z[h+'_n'],z[h+'_eyes']; im=skin(sk); S=im.size[0]
    tex=np.asarray(im).astype(float)/255; F=headF|mouthF
    # beard area: jaw, chin and upper lip; not the lips, from the texture
    vt=np.zeros((len(v),2)); vt[FCn[headF].ravel()]=UV[FUn[headF].ravel()]
    px=tex[np.clip(((1-vt[:,1])*S).astype(int),0,S-1),np.clip((vt[:,0]*S).astype(int),0,S-1)]
    e=eyes.mean(0); x=np.abs(v[:,0]); y=v[:,1]-e[1]; zf=v[:,2]-e[2]    # from the eyes: y up, z back
    line=-.052-.0*x + smooth(.035,.068,x)*.050       # top edge: mouth level in front, up to the ear as a sideburn
    side=1-smooth(.074,.086,zf+0*x)                    # stops in front of the ear
    low=smooth(-.150,-.118,y-zf*-.30)                  # fades out on the neck
    beard=smooth(.008,-.006,y-line)*side*low
    must=smooth(-.066,-.060,y)*smooth(-.043,-.050,y)*smooth(.036,.028,x)*(zf<.03)
    lipc=smooth(1.42,1.62,px[:,0]/np.maximum(px[:,1],.05))*(x<.036)*(np.abs(y+.068)<.016)
    mask=np.clip(np.maximum(beard,must)*(1-lipc),0,1); mask[np.unique(FCn[mouthF])]=0
    m=corner(FCn[F],FUn[F],v,n,CROP,dict(j=sj,w=sw,mask=mask,**{'M_'+s:z[f'{h}_M_{s}'] for s in SHAPES}))
    m['eyes']=eyes; save(h,m)
    # texture: the head island, with the brows painted in
    a=np.asarray(im.crop((int(CROP[0]*S),int((1-CROP[3])*S),S,int((1-CROP[1])*S)))).astype(float)
    H_,W_=a.shape[:2]
    c=co+macro(sex,age)
    for t,w in ex: c=c+w*tgt(t)
    b=co+bodies[sex]; c=c+(jpos(b,'head')-jpos(c,'head')); P,pf,pu,pt=proxy('eyebrows',brow,c); P=frame(b)(P)
    bt=np.asarray(Image.open(D+f'eyebrows/{brow}/{brow}.png').convert('RGBA')).astype(float)/255
    g=(np.arange(26)+.5)/26; gu,gv=[q.ravel() for q in np.meshgrid(g,g)]; ww=np.stack([(1-gu)*(1-gv),gu*(1-gv),gu*gv,(1-gu)*gv],1)
    pp=np.einsum('sk,fkd->fsd',ww,P[pf]).reshape(-1,3); pq=np.einsum('sk,fkd->fsd',ww,pt[pu]).reshape(-1,2)
    al=bt[np.clip(((1-pq[:,1])*bt.shape[0]).astype(int),0,bt.shape[0]-1),np.clip((pq[:,0]*bt.shape[1]).astype(int),0,bt.shape[1]-1),3]
    q=FCn[headF]; qu=FUn[headF]; near=np.linalg.norm(v[q].mean(1)-e,axis=1)<.075; q,qu=q[near],qu[near]
    fp=np.einsum('sk,fkd->fsd',ww,v[q]).reshape(-1,3); ft=np.einsum('sk,fkd->fsd',ww,UV[qu]).reshape(-1,2)
    d,i=cKDTree(pp).query(fp); A=np.where(d<.005,al[i],0); X=((ft[:,0]-CROP[0])/(CROP[2]-CROP[0])*W_).astype(int).clip(0,W_-1); Y=((1-(ft[:,1]-CROP[1])/(CROP[3]-CROP[1]))*H_).astype(int).clip(0,H_-1)
    lay=np.zeros((H_,W_)); np.maximum.at(lay,(Y,X),A); lay=np.asarray(Image.fromarray((lay*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(.8))).astype(float)/255
    lay=np.clip((lay-.1)/.5,0,1); grey=age>60; col=np.array([120,112,104]) if grey else np.array([38,27,20]); k=(lay*.9)[...,None]; a=a*(1-k)+col*k
    r=Image.fromarray(a.clip(0,255).astype('uint8')); r=r.resize((768,1408) if h=='m0' else (512,960),Image.LANCZOS); r.save(T+h+'.webp',quality=84)
    print(h,len(m['p']),len(m['tri']),'brow',lay.sum().round(),'mask',(mask>.3).sum())
for sex in('male','female'):
    v,n=z[sex+'_v'],z[sex+'_n']; c=v[FCn].mean(1); ax=np.abs(c[:,0])
    keep=~headF&~mouthF&((c[:,1]>1.30)|(ax>.24)|(c[:,1]<.70)&~((ax<.05)&(c[:,1]>.55))); uvc=UV[FUn].mean(1); keep&=~((uvc[:,0]>.63)&(uvc[:,1]<.15)|(uvc[:,0]<.16)&(uvc[:,1]>.5)&(uvc[:,1]<.66)&(np.linalg.norm(c-[0,1.6,-.1],axis=1)<.2))
    m=corner(FCn[keep],FUn[keep],v,n,None,dict(j=sj,w=sw)); save('body_'+sex,m); print(sex,len(m['p']),len(m['tri']))
    skin('middleage_lightskinned_male_diffuse' if sex=='male' else 'young_lightskinned_female_diffuse2').resize((512,512),Image.LANCZOS).save(T+f'body_{sex}.webp',quality=80)
# hair, tinted in the game: a grey map with alpha
for k,(kind,name,h) in {'hair_m':('hair','short02','m0'),'hair_m2':('hair','short01','m0'),'hair_f':('hair','ponytail01','f0'),'lash_m':('eyelashes','eyelashes01','m0'),'lash_f':('eyelashes','eyelashes04','f0')}.items():
    sex,age,ex,_,_=HEADS[h]; c=co+macro(sex,age)
    for t,w in ex: c=c+w*tgt(t)
    b=co+bodies[sex]; c=c+(jpos(b,'head')-jpos(c,'head')); P,pf,pu,pt=proxy(kind,name,c); P=frame(b)(P); pf=pf[:,::-1]; pu=pu[:,::-1]
    N=ang_normals(P,pf); UV=pt; m=corner(pf,pu,P,N,None,{}); save(k,m)
    f=[q for q in os.listdir(D+f'{kind}/{name}') if q.endswith('.png') and 'normal' not in q][0]; a=np.asarray(Image.open(D+f'{kind}/{name}/{f}').convert('RGBA')).astype(float)
    if kind=='hair':
        g=a[...,:3].mean(2); al=a[...,3]>128; g=(g/np.maximum(g[al].mean(),1)*140).clip(0,255); a=np.stack([g,g,g,a[...,3]],2)
        Image.fromarray(a.astype('uint8'),'RGBA').resize((512,512),Image.LANCZOS).save(T+k+'.webp',quality=82)
    else: Image.fromarray(a.astype('uint8'),'RGBA').resize((128,128),Image.LANCZOS).save(T+k+'.webp',quality=80)
    print(k,len(m['p']),len(m['tri']))

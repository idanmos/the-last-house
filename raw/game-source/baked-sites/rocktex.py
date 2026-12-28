import numpy as np, base64, io, os
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
os.makedirs('out/baked',exist_ok=True); D=[];Nn=[]
for n,con,nk,sat in(('cliff_side',.8,1,.35),('rocky_trail',1,1,.5)):
    d=np.asarray(Image.open(f'../tex/{n}_diff_1k.jpg').convert('RGB'),float)/255; d=d**2.2
    lo=np.stack([gf(d[...,k],130,mode='wrap') for k in range(3)],-1); d=d/lo; g=d.mean(-1,keepdims=True); d=(g+(d-g)*sat)**con; d/=d.mean((0,1)); d=(np.clip(d/2.2,0,1))**(1/2.2)
    N=np.asarray(Image.open(f'../tex/{n}_nor_1k.jpg').convert('RGB'),float)/255*2-1; r=np.asarray(Image.open(f'../tex/{n}_rough_1k.jpg').convert('L'),float)/255
    b=io.BytesIO(); Image.fromarray((d*255).astype('u1')).save(b,'WEBP',quality=80); D.append(b.getvalue())
    b=io.BytesIO(); Image.fromarray((np.stack([N[...,0]*nk*.5+.5,N[...,1]*nk*.5+.5,r],-1).clip(0,1)*255).astype('u1')).save(b,'JPEG',quality=84,subsampling=0); Nn.append(b.getvalue())
open('out/baked/rock.txt','w').write('\n'.join(base64.b64encode(x).decode() for x in D+Nn)); print([len(x)>>10 for x in D+Nn])

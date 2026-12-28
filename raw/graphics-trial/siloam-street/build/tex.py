import numpy as np
from PIL import Image
L=[('worn_rock_natural_01',.55,.8,.45),('rock_08',.9,1,.5),('rock_boulder_dry',.75,1,.5),('scuffed_cement',.9,.9,.5),('rough_wood',1.,1,.5),('hessian_230',.7,.8,.4),('dirt',1.2,1,.6),('rock_surface',1,.7,.5),('reed_roof_04',1,1,.6),('beige_wall_001',1,.4,.4)]
from scipy.ndimage import gaussian_filter as gf
for i,(n,con,nk,sat) in enumerate(L):
    d=np.asarray(Image.open(f'tex/{n}_diff_1k.jpg').convert('RGB').resize((1024,1024)),float)/255; d=d**2.2
    lo=np.stack([gf(d[...,k],160,mode='wrap') for k in range(3)],-1); d=d/lo; g=d.mean(-1,keepdims=True); d=(g+(d-g)*sat)**con; d/=d.mean((0,1)); d=(np.clip(d/2.2,0,1))**(1/2.2)
    N=np.asarray(Image.open(f'tex/{n}_nor_1k.jpg').convert('RGB').resize((1024,1024)),float)/255*2-1; r=np.asarray(Image.open(f'tex/{n}_rough_1k.jpg').convert('L').resize((1024,1024)),float)/255
    Image.fromarray((d*255).astype('u1')).save(f'../web/t/d{i}.webp',quality=82); o=np.stack([N[...,0]*nk*.5+.5,N[...,1]*nk*.5+.5,r],-1); Image.fromarray((o.clip(0,1)*255).astype('u1')).save(f'../web/t/n{i}.jpg',quality=86,subsampling=0); print(n,r.mean().round(2))

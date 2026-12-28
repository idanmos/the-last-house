# the plants' normals spread out under the see-through edge too, or small copies turn the rim away from the light
import numpy as np;from PIL import Image
n=Image.open('pl_n.png').convert('RGB').resize((1024,1024),Image.LANCZOS);a=np.asarray(Image.open('pl_c.png').convert('RGBA').split()[3].resize((1024,1024),Image.LANCZOS),float)/255
s=np.asarray(n,float);w=(a>.8).astype(float);res=s*w[...,None];done=w.copy();F=res;W=w
while F.shape[0]>4:
  F=F.reshape(F.shape[0]//2,2,-1,2,3).mean((1,3));W=W.reshape(W.shape[0]//2,2,-1,2).mean((1,3));k=1024//F.shape[0];bf=F.repeat(k,0).repeat(k,1);bw=W.repeat(k,0).repeat(k,1);m=(done<.5)&(bw>1e-4);res[m]=bf[m]/bw[m][:,None];done[m]=1
res[done<.5]=(128,160,230);Image.fromarray(res.clip(0,255).astype('u1')).save('plant_n.webp',quality=78)

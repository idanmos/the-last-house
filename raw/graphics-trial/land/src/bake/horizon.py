# how high the hills stand against the sky, seen from every 90 m of the land: 8 directions from north-east over south to north-west, and how much sky is left
import json,glob,base64,numpy as np
from scipy.ndimage import map_coordinates
from PIL import Image
T,S,IX0,IX1,IZ0,IZ1=1920,65,-19,16,-36,30
W,H=(IX1-IX0+1)*64+1,(IZ1-IZ0+1)*64+1;h=np.full((H,W),np.nan,'f4')
for f in glob.glob('../game/land/chunks/*.json'):
  for k,v in json.load(open(f)).items():
    ix,iz=map(int,k.split('_'));a=np.frombuffer(base64.b64decode(v),'<i2').reshape(S,S)/10;r,c=(iz-IZ0)*64,(ix-IX0)*64;h[r:r+S,c:c+S]=a
print(W,H,'missing',np.isnan(h).mean());h=np.nan_to_num(h,nan=0)
w,hh=W//3,H//3;zz,xx=np.mgrid[0:hh,0:w]*3.0+1;h0=map_coordinates(h,[zz,xx],order=1)+1.5   # row = z (south), column = x (east)
D=30*1.18**np.arange(1,33);D=D[D<12000]
def hor(az):
  dx,dz=np.sin(az),-np.cos(az);m=np.zeros_like(h0)
  for d in D:
    y=map_coordinates(h,[zz+dz*d/30,xx+dx*d/30],order=1,mode='nearest')-d*d/12.742e6;m=np.maximum(m,(y-h0)/d)
  return np.arctan(m)
az=np.radians(np.linspace(60,300,8));A=[hor(a) for a in az];full=A+[hor(np.radians(a)) for a in(330,0,30)]
sky=np.mean([np.cos(a)**2 for a in full],0)
print('sky',np.percentile(sky,[0,1,5,50]),'hor deg',np.degrees(np.percentile(A,[50,90,99,100])))
q=[np.clip(np.sqrt(np.degrees(a)/60),0,1)*255 for a in A]+[np.clip((sky-.3)/.7,0,1)*255] # finer steps near the horizon
for i in range(3):Image.fromarray(np.stack(q[i*3:i*3+3],-1).astype('u1')).save(f'hor{i}.webp',quality=86,method=6)
json.dump(dict(w=int(w),h=int(hh),x0=IX0*T+30,z0=IZ0*T+30,st=90),open('hor.json','w'));import os;print(w,hh,[os.path.getsize(f'hor{i}.webp') for i in range(3)])
Image.fromarray((q[8]).astype('u1')).save('hor_sky.png')

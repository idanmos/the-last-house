import numpy as np,os,json,urllib.request as u
from sky import rd,op
from PIL import Image
n='kloofendal_38d_partly_cloudy_puresky'; f=f'sky/{n}_4k.hdr'
if not os.path.exists(f): open(f,'wb').write(op.open(json.load(op.open('https://api.polyhaven.com/files/'+n))['hdri']['4k']['hdr']['url']).read())
a=rd(f)[:1088]; H=a.shape[0]; l=a.mean(-1); y,x=np.unravel_index(l.argmax(),l.shape); print('sun el',90-y/2048*180,'u',x/4096)
a=np.roll(a,-x,1)                                  # sun at u = 0
g=a.mean(-1,keepdims=True); a=g+(a-g)*.92; a*=np.array([1.06,1.,.9]); a=a/np.median(a[300:700].mean(-1))*.62
a=np.minimum(a,16); np.save('sky.npy',np.asarray([[a[j*8:j*8+8,i*8:i*8+8].mean((0,1)) for i in range(512)] for j in range(128)]))
q=(a/8).clip(0,1)**(1/2.4); q=q[:1024]; im=Image.fromarray(((q*255+np.random.random(q.shape)-.5).clip(0,255)).astype('u1')).resize((3072,768),Image.LANCZOS); im.save('../web/t/sky.webp',quality=90); print(os.path.getsize('../web/t/sky.webp'))
s=np.load('sky.npy'); print('horizon by angle',[(int(i/512*360),s[122:127,i].round(2).mean(0).tolist()) for i in range(0,512,64)]); print('zenith',s[:20].mean((0,1)))

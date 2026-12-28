import base64,io,sys
from PIL import Image
L=open('live/street/tex.txt').read().split('\n'); o=[]
for i,t in enumerate(L[:22]):
    b=base64.b64decode(t); m=Image.open(io.BytesIO(b)); f=m.format; w=1024 if i==20 else 1024 if i==21 else 512
    if m.width>w: m=m.resize((w,w*m.height//m.width),Image.LANCZOS); q=io.BytesIO(); m.save(q,'WEBP' if i<10 or i>=20 else 'JPEG',quality=86 if i<10 or i==20 else 88); b=q.getvalue()
    print(i,f,m.size,m.mode,len(t)//1024,len(b)*4//3//1024); o.append(base64.b64encode(b).decode())
open('live/street/tex5.txt','w').write('\n'.join(o))

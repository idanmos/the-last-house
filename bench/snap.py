from PIL import Image
import numpy as np
W=Image.new('RGB',(4*300,300),(46,48,44))
for i,k in enumerate(['horse','camel','donkey','eagle']):
    b=np.asarray(Image.open(f'out/sn_{k}_b.png').convert('RGB')).astype(float)/255; w=np.asarray(Image.open(f'out/sn_{k}_w.png').convert('RGB')).astype(float)/255
    a=np.clip(1-(w-b).mean(2),0,1); c=np.where(a[...,None]>.02,b/np.maximum(a,.02)[...,None],0); im=Image.fromarray((np.dstack([np.clip(c,0,1),a])*255).astype('uint8'),'RGBA')
    im=im.crop(im.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox()); s=max(im.size); q=Image.new('RGBA',(s+8,s+8)); q.paste(im,((s+8-im.width)//2,(s+8-im.height)//2)); q.save(f'out/an_{k}.png'); t=q.resize((290,290),Image.LANCZOS); W.paste(t,(i*300+5,5),t); print(k,im.size)
W.save('out/m.png')

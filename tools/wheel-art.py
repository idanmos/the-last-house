# The wheel of the animals: four stone slices in bronze frames, one lit slice, and the round pictures for its button.
from PIL import Image, ImageFilter
import numpy as np, os
OUT='game/ui/'; N=1280; rng=np.random.default_rng(66)
def noise(cells):
    return np.asarray(Image.fromarray((rng.random((cells,cells))*255).astype('uint8')).resize((N,N),Image.BICUBIC)).astype(float)/255
y,x=np.mgrid[0:N,0:N]+.5; X=(x-N/2)/(N/2); Y=(y-N/2)/(N/2); r=np.hypot(X,Y)
R1,R0,GAP=.94,.40,.016
def slice_d(k): # how deep a point lies inside slice k (0 top, 1 right, 2 bottom, 3 left), and which way is out
    a=k*np.pi/2; u=X*np.cos(a)+Y*np.sin(a); v=-(-X*np.sin(a)+Y*np.cos(a)); s=np.sqrt(.5)
    D=np.stack([R1-r,r-R0,(v-u)*s-GAP,(v+u)*s-GAP]); i=D.argmin(0); d=D.min(0)
    c,q=np.cos(a),np.sin(a); L=[(c*(ux)-q*(-uy),q*(ux)+c*(-uy)) for ux,uy in ((s,-s),(-s,-s))] # outward normals of the two straight sides
    nx=np.choose(i,[X/r,-X/r,L[0][0],L[1][0]]); ny=np.choose(i,[Y/r,-Y/r,L[0][1],L[1][1]]); return d,nx,ny
stone=.5*noise(9)+.3*noise(40)+.2*noise(160)
def paint(ks,lit):
    rgb=np.zeros((N,N,3)); al=np.zeros((N,N))
    for k in ks:
        d,nx,ny=slice_d(k); m=np.clip(d*N/2,0,1); w=.026; t=np.clip(d/w,0,1)
        base=np.array([44,47,43.]) if not lit else np.array([112,88,50.]); S=base*(.72+.62*stone[...,None]); S*=(.62+.38*np.clip((d-w)/.09,0,1))[...,None] # darker under the frame
        if lit: S+=np.array([90,66,26.])*np.exp(-((d-w)/.07))[...,None]
        sl=np.cos(t*np.pi); li=-(nx*-.5+ny*-.86)*-1; sh=.62+.42*sl*li+.18*np.sin(t*np.pi); B=(np.array([176,134,88.]) if not lit else np.array([255,214,132.]))*(sh+.12*(stone-.5))[...,None]
        f=np.clip((d-w)*N/2,0,1)[...,None]; C=B*(1-f)+S*f; ln=np.exp(-((d-w-.014)/.0028)**2)[...,None]*.5; C=C*(1-ln)+(np.array([120,96,66.]) if not lit else np.array([255,226,160.]))*ln
        rgb=rgb*(1-m[...,None])+C*m[...,None]; al=np.maximum(al,m)
    return rgb,al
rgb,al=paint([0,1,2,3],False); im=np.dstack([np.clip(rgb,0,255),al*255]).astype('uint8'); a=Image.fromarray(im,'RGBA')
sh=Image.new('RGBA',(N,N),(0,0,0,0)); sh.putalpha(a.getchannel('A').filter(ImageFilter.GaussianBlur(14)).point(lambda v:int(v*.75))); sh.alpha_composite(a); sh.resize((640,640),Image.LANCZOS).save(OUT+'mounts_w.webp',quality=86)
rgb,al=paint([0],True); g=Image.new('RGBA',(N,N),(255,196,96,0)); g.putalpha(Image.fromarray((al*255).astype('uint8')).filter(ImageFilter.GaussianBlur(20)).point(lambda v:int(v*.9))); g.alpha_composite(Image.fromarray(np.dstack([np.clip(rgb,0,255),al*255]).astype('uint8'),'RGBA')); g.resize((640,640),Image.LANCZOS).save(OUT+'mounts_l.webp',quality=86)
for k in ['horse','camel','donkey','eagle']: q=Image.open(f'bench/out/an_{k}.png'); q=q.crop(q.getchannel('A').getbbox()); f=min(230/q.width,180/q.height); q=q.resize((int(q.width*f),int(q.height*f)),Image.LANCZOS); c=Image.new('RGBA',(230,180)); c.paste(q,((230-q.width)//2,(180-q.height)//2)); c.save(OUT+f'an_{k}.webp',quality=88)
med=Image.open('game/ui/m_dismount.webp').convert('RGBA'); A=np.asarray(med).astype(float); h,w=A.shape[:2]; yy,xx=np.mgrid[0:h,0:w]; rr=np.hypot(xx-w/2+.5,yy-h/2+.5); lum=A[...,:3].mean(2); ang=np.arctan2(yy-h/2,xx-w/2)
flat=A.copy(); inside=rr<56; good=(lum>150)&(rr<56); fill=np.median(A[good][:,:3],0); flat[inside&~(good)]=np.append(fill,255); fl=Image.fromarray(flat.astype('uint8'),'RGBA'); bl=fl.filter(ImageFilter.GaussianBlur(3)); mk=Image.fromarray(((rr<54)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1)); fl.paste(bl,(0,0),mk)
for k in ['camel','donkey']:
    s=Image.open(f'bench/out/an_{k}.png').resize((88,88),Image.LANCZOS); ink=Image.new('RGBA',s.size,(62,42,26,255)); ink.putalpha(s.getchannel('A')); m=fl.copy(); m.alpha_composite(ink,((w-88)//2,(h-88)//2)); m.save(OUT+f'm_{k}.webp',quality=90)
W=Image.new('RGB',(1500,660),(96,88,76))
def put(n,x,y,z=None):
    q=Image.open(OUT+n+'.webp').convert('RGBA'); q=q.resize((z,z)) if z else q; W.paste(q,(x,y),q)
put('mounts_w',10,10); put('mounts_l',10,10)
for k,(cx,cy) in dict(eagle=(0,-.67),horse=(.67,0),donkey=(0,.67),camel=(-.67,0)).items(): put('an_'+k,int(330+cx*320-85),int(330+cy*320-95),170)
put('m_camel',700,20); put('m_donkey',870,20); W.save('wheel-preview.png')
for f in os.listdir(OUT): print(f,os.path.getsize(OUT+f))

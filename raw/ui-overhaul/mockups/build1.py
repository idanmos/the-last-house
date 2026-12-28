from PIL import Image,ImageOps
import numpy as np,base64,io
# city art: clean lettering, rosette on the shield
c=Image.open('mk/city.jpg').convert('RGBA');r=Image.open('w/ui/rosette.webp').convert('RGBA');h=round(76*r.height/r.width);r=r.resize((76,h),Image.LANCZOS);c.alpha_composite(r,(557,347));c.convert('RGB').save('w/ui/map_city.webp',quality=86,method=6)
# land sheet: soft side edges so it melts into the wider map
l=Image.open('w0/map_land.webp' if __import__('os').path.exists('w0/map_land.webp') else 'w/ui/map_land.webp').convert('RGB');l.save('w0/_l.png') if 0 else None
W,H=l.size;x=np.minimum(np.arange(W),W-1-np.arange(W))/110;y=np.minimum(np.arange(H),H-1-np.arange(H))/110
a=(np.clip(np.minimum(x[None,:],y[:,None]),0,1)*255).astype('uint8');l.putalpha(Image.fromarray(a));l.save('w/ui/map_land.webp',quality=88,method=6)
m=Image.open('mk/ui/m_close_b.png').convert('RGBA');m=m.crop(m.getbbox());m.thumbnail((108,108),Image.LANCZOS);b=io.BytesIO();m.save(b,'WEBP',quality=84,method=6);open('close.txt','w').write(base64.b64encode(b.getvalue()).decode());print(m.size,len(b.getvalue()))

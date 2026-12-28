# The medallion of the camera button: the disc of m_focus with a camera pressed into it. Run from the top folder.
import random
from PIL import Image,ImageDraw,ImageFilter,ImageChops
im=Image.open('raw/hud/v2/assets/m_focus.png').convert('RGBA');W,H=im.size;c=(W/2,H/2)
inner=Image.new('L',im.size,0);ImageDraw.Draw(inner).ellipse((19,36,134,116),fill=255);inner=inner.filter(ImageFilter.GaussianBlur(3))
px=im.load();ring=[px[x,y][:3] for x in range(W) for y in range(H) if 50<((x-c[0])**2+(y-c[1])**2)**.5<56 and abs(y-c[1])>42]
m=tuple(sum(r[i] for r in ring)//len(ring) for i in range(3))
random.seed(4);g=Image.new('L',(W//2,H//2));g.putdata([random.randint(90,165) for _ in range((W//2)*(H//2))]);g=g.resize(im.size,3).filter(ImageFilter.GaussianBlur(1.6)).load()
def tex(f):
  o=Image.new('RGBA',im.size);o.putdata([tuple(int(max(0,min(255,v))) for v in f(x,y))+(255,) for y in range(H) for x in range(W)]);return o
base=im.copy();base.paste(tex(lambda x,y:[v+(g[x,y]-127)*.7 for v in m]),(0,0),inner)
S=8;k=Image.new('L',(W*S,H*S),0);d=ImageDraw.Draw(k);q=lambda *a:[v*S for v in a]
d.rounded_rectangle(q(34,54,119,109),radius=9*S,fill=255);d.polygon(q(56,55,62,43,91,43,97,55),fill=255);d.rounded_rectangle(q(41,48,52,56),radius=2*S,fill=255)
for box,f in [((55.5,60,97.5,102),0),((60,64.5,93,97.5),255),((68,72.5,85,89.5),0),((104,60,112,68),0)]: d.ellipse(q(*box),fill=f)
k=k.resize(im.size,Image.LANCZOS)
base.paste(Image.new('RGBA',im.size,(255,244,214,255)),(0,0),ImageChops.offset(k,1,2).point(lambda v:int(v*.75)))
base.paste(tex(lambda x,y:[a+(b-a)*(y-40)/70+(g[x,y]-127)*.35 for a,b in zip((66,42,24),(112,76,46))]),(0,0),k)
base.putalpha(im.getchannel('A'));base.save('game/ui/m_camera.webp',quality=92,method=6)

import numpy as np, cv2
from PIL import Image
K=1.36
def inp(src, rects, out, rad=9):
    a=np.array(Image.open('ref/'+src+'.jpg').convert('RGB')); m=np.zeros(a.shape[:2],np.uint8)
    for x0,y0,x1,y1 in rects: m[int(y0*K):int(y1*K),int(x0*K):int(x1*K)]=255
    r=cv2.inpaint(a,m,rad,cv2.INPAINT_TELEA); Image.fromarray(r).save('ga/'+out+'.jpg',quality=92); return Image.fromarray(r)
# g06: remove texts/eagles/title/map buttons; keep minimap, joystick, action medallions
g=inp('g06',[(50,60,395,138),(405,55,582,140),(55,165,430,255),(785,58,830,98),(955,58,1045,95),(1220,58,1265,98),(1525,52,1952,142),(1725,160,1948,218),
 (1843,486,1917,514),(1815,654,1943,684),(1826,824,1934,854),(1682,884,1764,914),(1606,1050,1719,1080),(1797,1050,1918,1080)],'g06c')
g.crop((int(630*K),int(50*K),int(1370*K),int(150*K))).save('ga/compass.png')
# compass: mask edges handled in css
inp('g01',[(1265,95,1905,258),(1415,338,1755,395),(1345,1055,1995,1120)],'g01c')
print('ok')

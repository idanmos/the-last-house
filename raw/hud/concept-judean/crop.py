import numpy as np, cv2
from PIL import Image, ImageDraw
R='ref/'; O='ga/'
K=1.36
def im(n): return Image.open(R+n+'.jpg').convert('RGB')
def circ(src, cx, cy, r, name, k=K, pad=0):
    cx,cy,r=cx*k,cy*k,r*k+pad
    c=src.crop((int(cx-r),int(cy-r),int(cx+r),int(cy+r))).convert('RGBA')
    m=Image.new('L',c.size,0); ImageDraw.Draw(m).ellipse((1,1,c.size[0]-2,c.size[1]-2),fill=255)
    c.putalpha(m); c.save(O+name+'.png')
def box(src, x0,y0,x1,y1, name, k=K):
    src.crop((int(x0*k),int(y0*k),int(x1*k),int(y1*k))).save(O+name+'.png')
g06=im('g06'); g02=im('g02'); g07=im('g07'); g12=im('g12'); g01=im('g01'); g03=im('g03')
for n,(x,y,r) in {'m_spur':(1878,428,56),'m_dismount':(1878,598,56),'m_whistle':(1878,768,56),'m_focus':(1722,826,56),'m_lamp':(1662,990,56),'m_hand':(1856,968,77),'m_map':(449,96,37),'m_pause':(538,96,37)}.items(): circ(g06,x,y,r,n)
for i,x in enumerate([1570,1655,1740,1825,1905]): circ(g06,x,97,37,f'eagle{i}')
circ(g06,1910,187,26,'coin'); circ(g06,510,970,92,'joy')
box(g06,55,722,408,1068,'minimap')
for n,(x,y,r) in {'m_map3':(97,303,37),'m_scroll3':(190,303,37),'m_cam3':(283,303,37)}.items(): circ(g03,x,y,r,n)
circ(g03,999,84,30,'rosette')
box(g02,50,50,515,106,'bar_hp'); box(g02,50,110,460,164,'bar_st'); box(g02,50,170,392,222,'bar_fo')
box(g02,1345,305,1852,812,'wheel')
box(g07,393,686,1607,1090,'dlg'); box(g07,1538,52,1998,172,'toast'); box(g07,1803,190,1948,247,'skip')
box(g12,0,0,2000,160,'tabbar'); circ(g12,1890,85,72,'m_close'); box(g12,33,28,362,117,'plaque')
box(g12,30,155,1370,1120,'map'); box(g12,1378,343,1933,867,'card')
box(g12,1430,633,1880,714,'btn_blue'); box(g12,1430,728,1880,807,'btn_gold')
for n,x in {'m_index':105,'m_3d':237,'m_center':367}.items(): circ(g12,x,1010,52,n)
box(g12,1740,880,1925,1030,'rose')
box(g01,76,73,600,1058,'menu'); box(g01,1350,260,1830,335,'ornament'); g01.save(O+'bg_menu.jpg',quality=90)
print('ok')

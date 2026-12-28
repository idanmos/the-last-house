import cv2,numpy as np
from PIL import Image
i=cv2.cvtColor(np.array(Image.open('g/ui/map_city.webp').convert('RGB')),cv2.COLOR_RGB2BGR)
R=[(1262,90,1502,122),(594,236,890,270),(250,366,540,434),(670,520,848,554),(1092,392,1226,424),(955,480,1134,510),(1018,733,1208,766),(1556,758,1795,792),(1368,966,1652,1003)]
M=np.zeros(i.shape[:2],'uint8')
for x0,y0,x1,y1 in R:
    g=cv2.cvtColor(i[y0:y1,x0:x1],cv2.COLOR_BGR2GRAY);m=((g<np.percentile(g,85)-22)*255).astype('uint8');M[y0:y1,x0:x1]=cv2.dilate(m,np.ones((5,5)))
x0,y0,x1,y1=355,1020,635,1076
g=cv2.cvtColor(i[y0:y1,x0:x1],cv2.COLOR_BGR2GRAY);m=((cv2.GaussianBlur(g,(0,0),12).astype(int)-g>28)*255).astype('uint8');M[y0:y1,x0:x1]=cv2.dilate(m,np.ones((5,5)))
x0,y0,x1,y1=570,352,648,440
b=i[y0:y1,x0:x1].astype(int);m=((b[...,1]>75)*255).astype('uint8');M[y0:y1,x0:x1]=cv2.dilate(m,np.ones((5,5)))
o=cv2.inpaint(i,M,5,cv2.INPAINT_TELEA)
cv2.imwrite('mk/city.jpg',o[16:1088,14:1823],[1,93]);print(o[16:1088,14:1823].shape)

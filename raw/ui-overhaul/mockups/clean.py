import cv2,numpy as np
i=cv2.imread('g01.jpg');f=1.36
x0,y0,x1,y1=[int(v*f) for v in (1262,92,1912,398)]
r=i[y0:y1,x0:x1].copy();s=cv2.resize(r,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA)
g=cv2.GaussianBlur(cv2.cvtColor(s,cv2.COLOR_BGR2GRAY),(0,0),.6);K=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13))
d=np.maximum(cv2.morphologyEx(g,cv2.MORPH_BLACKHAT,K),cv2.morphologyEx(g,cv2.MORPH_TOPHAT,K))
m=((d>7)*255).astype('uint8');m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((2,2)));m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((17,17)));m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)));m[:3]=m[-3:]=0;m[:,:3]=m[:,-3:]=0
# fill: diffusion from the unmasked sky
o=s.astype('f4').copy();k=(m==0).astype('f4')
for sg in (4,8,16,30,60):
    w=cv2.GaussianBlur(k,(0,0),sg);v=cv2.GaussianBlur(s.astype('f4')*k[...,None],(0,0),sg)/np.maximum(w,1e-6)[...,None]
    if sg==4: acc=v.copy();ok=w>.25
    else: acc[~ok]=v[~ok];ok|=w>.25
acc=cv2.GaussianBlur(acc,(0,0),5)
M=cv2.GaussianBlur(cv2.resize(m,(r.shape[1],r.shape[0])).astype('f4')/255,(0,0),6)[...,None]
M=np.clip(M*1.6,0,1);A=cv2.resize(acc,(r.shape[1],r.shape[0]),interpolation=cv2.INTER_CUBIC)
A+=np.random.default_rng(1).normal(0,1.6,A.shape[:2])[...,None]
i[y0:y1,x0:x1]=np.clip(r*(1-M)+A*M,0,255)
a0,a1,b0,b1=[int(v*f) for v in (1226,1420,120,340)]
B=i[b0:b1,a0:a1].astype('f4');n=a1-a0
L=cv2.GaussianBlur(i[b0:b1,a0:a0+24].astype('f4').mean(1,keepdims=True),(0,0),3);R=cv2.GaussianBlur(i[b0:b1,a1-24:a1].astype('f4').mean(1,keepdims=True),(0,0),3)
t=np.linspace(0,1,n)[None,:,None];t=t*t*(3-2*t);F=L*(1-t)+R*t+np.random.default_rng(2).normal(0,1.6,(b1-b0,n))[...,None]
yy=np.linspace(0,1,b1-b0)[:,None,None];xx=np.linspace(0,1,n)[None,:,None]
w=np.clip(np.minimum(xx,1-xx)*8,0,1)*np.clip(np.minimum(yy,1-yy)*8,0,1);w=w*w*(3-2*w)
i[b0:b1,a0:a1]=np.clip(B*(1-w)+F*w,0,255)
c=i[0:1428,816:2720]
cv2.imwrite('bg_clean.jpg',c,[1,92]);cv2.imwrite('bg_clean_p.jpg',cv2.resize(c,None,fx=.55,fy=.55)[:420]);print(c.shape)

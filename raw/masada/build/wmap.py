import numpy as np,cv2,json
w=np.load('walk.npz'); a=w['a']; z=float(w['z']); im=np.zeros((*a.shape,3),'u1'); im[a==32767]=(40,40,40); im[a==-32768]=(90,60,40); k=(a<32767)&(a>-32768); h=a[k]/50.; im[k]=np.stack([np.clip(h*2.2+90,60,255),255*(np.modf(h/2)[0]%1)*.35+130,np.full(len(h),190)],1)
x0,z0=float(w['x0']),float(w['z0']); f=lambda x,z_:(int((x-x0)/z),int((z_-z0)/z)); A=f(-105,-445); B=f(215,235); im=im[A[1]:B[1],A[0]:B[0]]; cv2.imwrite('wmap.png',im[:1500]); cv2.imwrite('wmap2.png',im[1300:]); print(im.shape)

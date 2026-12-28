# A worn Jerusalem street: hard limestone slabs, every one a little tilted, edges rounded by feet, soil in the joints. Tileable 4.5 m.
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, distance_transform_edt as DT
N=1536; M=4.5; px=M/N; R=np.random.default_rng(66)
src='/mnt/project-files/models/textures/rock_boulder_dry/'
im=lambda f:np.asarray(Image.open(src+f).convert('RGB').resize((N,N),3)).astype(np.float32)/255
A,NR,AR=im('diff.webp'),im('nor.webp'),im('arm.webp'); A=A/ A.mean((0,1))            # colour about 1
low=G(A,(90,90,0),mode='wrap'); A=np.clip(A/low,.35,1.7)
def noise(s): n=G(R.standard_normal((N,N)),s,mode='wrap'); return n/n.std()
wx,wy=noise(26)*2.2+noise(7)*.55,noise(26)*2.2+noise(7)*.55                            # hand-cut edges are not straight
yy,xx=np.mgrid[0:N,0:N].astype(np.float32); X=(xx+wx)%N; Y=(yy+wy)%N
rows=np.array([.92,.70,1.04,.80,1.04]); rows=np.cumsum(rows/rows.sum()*N); ids=np.zeros((N,N),int); edge=np.full((N,N),1e9,np.float32)
tone,tilt,off,hh=[],[],[],[]; k=0; y0=0; cen=[]
for r,y1 in enumerate(rows):
    n=[4,5,3,5,4][r]; w=R.uniform(.7,1.35,n); w=w/w.sum()*N; st=R.uniform(0,N); inrow=(Y>=y0)&(Y<y1); L=(X-st)%N; a=0
    for wi in w:
        m=inrow&(L>=a)&(L<a+wi); ids[m]=k; d=np.minimum(np.minimum(L-a,a+wi-L),np.minimum(Y-y0,y1-Y)); edge[m]=d[m]
        cen.append((L-a-wi/2,Y-(y0+y1)/2)); k+=1; a+=wi
    y0=y1
d=edge*px                                                                                # metres to the joint
H=np.zeros((N,N),np.float32); C=np.zeros((N,N,3),np.float32); Q=np.zeros((N,N),np.float32); MN=np.zeros((N,N,2),np.float32)
for i in range(k):
    m=ids==i; q=R.integers(4); f=lambda t:np.roll(np.rot90(t,q),(R0,R1),(0,1)); R0,R1=R.integers(N,size=2)
    C[m]=f(A)[m]; Q[m]=f(AR[...,1])[m]; nn=NR[...,:2]*2-1; c,s=[(1,0),(0,1),(-1,0),(0,-1)][q]
    t=f(nn); MN[m]=np.stack([t[...,0]*c-t[...,1]*s,t[...,0]*s+t[...,1]*c],-1)[m]
    u,v=cen[i]; ti=R.normal(0,.0075,2); H[m]=(u*ti[0]+v*ti[1])[m]*px+R.normal(0,.0035)
    warm=R.uniform(0,1); C[m]*=(np.array([1.0,.955,.87])*(1-warm)+np.array([1.03,.93,.78])*warm)*np.clip(R.normal(1,.075),.84,1.14)
wear=noise(60); chip=np.clip(noise(5)*.5+noise(14)*.6,0,3); dd=d-.006*chip*(chip>.9)
H+=.0022*wear-.026*np.exp(-np.clip(dd,0,1)/.011)-.004*np.exp(-np.clip(d,0,1)/.05)       # rounded edge, then the joint
pit=noise(2.2)+.5*noise(5); H-=.0018*np.clip(pit-2.1,0,1)
j=1-np.clip((dd-.003)/.009,0,1); j=j*j*(3-2*j)                                           # 1 in the joint
soil=np.array([.66,.55,.42])*(.8+.25*np.clip(noise(3),-1,1))[...,None]
C=(1+(C-1)*.62)*(1-.10*np.exp(-d/.07)[...,None])*(1-.16*np.clip(pit-2.1,0,1)[...,None])
polish=np.clip(.5+.35*wear,0,1)*(1-np.exp(-d/.06)); C*=(1+.05*polish[...,None]); C=C*(1-j[...,None])+soil*j[...,None]
g=lambda a:(np.roll(H,-1,a)-np.roll(H,1,a))/(2*px)
n=np.stack([-g(1)*1.5+MN[...,0]*.5*(1-j),g(0)*1.5+MN[...,1]*.5*(1-j),np.ones((N,N))],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
ao=np.clip(1-.55*j-.18*np.exp(-d/.03),0,1); ro=np.clip(.74+.2*(Q-Q.mean())*2-.2*polish,.42,.95)*(1-j)+.96*j
S=lambda a:(np.clip(a,0,1)*255).astype(np.uint8)
row=lambda c,n,ao,ro:np.concatenate([S(c),S(n*.5+.5),S(np.stack([ao,ro,np.zeros((N,N))],-1))],1)
slabs=row(C*.70,n,ao,ro)
# The same stone without joints, for blocks, steps and columns that already have their own edges: fine tooth-chisel strokes, pits, soft wear
st=np.clip(noise((1.2,16))+.6*noise((1.6,30)),-2,2)*np.clip(.5+.5*noise(70),0,1); H=.0011*wear+.00035*st-.0016*np.clip(pit-2.0,0,1)
C=(1+(A-1)*.42)*np.array([1.0,.95,.85])*(1-.18*np.clip(pit-2.0,0,1)[...,None])*(1+.022*st[...,None])
n=np.stack([-g(1)*1.6+(NR[...,0]*2-1)*.35,g(0)*1.6+(NR[...,1]*2-1)*.35,np.ones((N,N))],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True)
plain=row(C*.70,n,1-.3*np.clip(pit-2.0,0,1),np.clip(.66+.35*(AR[...,1]-AR[...,1].mean())-.1*np.clip(wear,-1,1),.42,.9))
out=np.concatenate([slabs,plain],0); Image.fromarray(out).save('pave/paving.webp',quality=80,method=6)
Image.fromarray(out[::4,::4]).save('vol/k.jpg',quality=90)

import numpy as np,heapq
from numba import njit
from scipy import ndimage as nd
A=np.load('dem100.npy');h,w=A.shape;N,W0=34.0,33.70;R=.001
lat=N-(np.arange(h)+.5)*R;lon=W0+(np.arange(w)+.5)*R
r=lambda la:int((N-la)/R);c=lambda lo:int((lo-W0)/R)
def conn(m,la,lo):
    l,_=nd.label(m);k=l[r(la),c(lo)];assert k,(la,lo);return l==k
sea=conn(A<=0.6,33.0,34.2); 
box=np.zeros_like(sea);box[r(29.60):,:]=1
red=conn((A<=0.6)&box,29.45,34.93)
box[:]=0;box[r(32.93):r(32.68),c(35.5):c(35.67)]=1
v=np.median(A[r(32.82)-20:r(32.82)+20,c(35.59)-20:c(35.59)+20]);print('kinneret',v)
kin=conn(box&(np.abs(A-v)<1.2),32.82,35.59)
box[:]=0;box[r(31.35):r(30.9),c(35.33):c(35.56)]=1
print('S basin elev pct',np.percentile(A[r(31.2):r(31.05),c(35.38):c(35.46)],[5,50,95]))
print('N basin',np.median(A[r(31.5)-20:r(31.5)+20,c(35.47)-10:c(35.47)+10]))
nb=np.zeros_like(sea);nb[r(31.85):r(30.9),c(35.33):c(35.62)]=1
dead=conn(nb&(((A<=-395)|(box&(A<=-384.5)))>0),31.5,35.47)
dead=nd.binary_closing(dead,iterations=3)
ys=np.where(dead.any(1))[0];print('dead sea lat',lat[ys[0]],lat[ys[-1]],'len km',(ys[-1]-ys[0])*.111, 'width max',dead.sum(1).max()*.0948)
hb=A[r(33.12):r(33.02),c(35.56):c(35.66)];print('hula pct',np.percentile(hb,[2,5,10,20,30,50]))
box[:]=0;box[r(33.105):r(33.045),c(35.585):c(35.635)]=1
hul=nd.binary_opening(box&(A<=67),iterations=2);l,n=nd.label(hul);s=np.bincount(l.ravel());s[0]=0;hul=nd.binary_fill_holes(nd.binary_closing(l==s.argmax(),iterations=4));print('hula km2',hul.sum()*.0104)
box[:]=0;box[r(33.245):r(33.22),c(35.755):c(35.775)]=1
rm=np.median(A[r(33.233)-2:r(33.233)+2,c(35.766)-2:c(35.766)+2]);ram=box&(np.abs(A-rm)<1.5);l,n=nd.label(ram);ram=l==l[r(33.233),c(35.766)]
water=np.zeros((h,w),'u1');
for i,m in enumerate([sea,red,kin,dead,hul,ram],1): water[m>0]=i
np.save('water.npy',water);print([int((water==i).sum()) for i in range(7)])
Z=A.copy();Z[hul>0]=66;Z[kin]=v;Z[dead]=-396
@njit
def flood(Z,term):
    h,w=Z.shape;par=np.full(h*w,-1,np.int64);done=np.zeros(h*w,np.uint8);F=Z.copy().ravel();T=term.ravel()
    q=[(np.float32(0),0,0)];q.pop();n=0;order=np.empty(h*w,np.int64);k=0
    for i in range(h*w):
        y,x=divmod(i,w)
        if T[i]:
            done[i]=1;ed=False
            for a in(-1,0,1):
                for b in(-1,0,1):
                    yy,xx=y+a,x+b
                    if 0<=yy<h and 0<=xx<w and not T[yy*w+xx]: ed=True
            if ed: heapq.heappush(q,(F[i],n,i));n+=1
        elif y==0 or x==0 or y==h-1 or x==w-1:
            done[i]=1;heapq.heappush(q,(F[i],n,i));n+=1
    while q:
        z,_,i=heapq.heappop(q);order[k]=i;k+=1;y,x=divmod(i,w)
        for a in(-1,0,1):
            for b in(-1,0,1):
                yy,xx=y+a,x+b
                if (a or b) and 0<=yy<h and 0<=xx<w:
                    j=yy*w+xx
                    if not done[j]:
                        done[j]=1;par[j]=i
                        if F[j]<z:F[j]=z
                        heapq.heappush(q,(F[j],n,j));n+=1
    acc=np.ones(h*w,np.float32)
    for t in range(k-1,-1,-1):
        i=order[t]
        if par[i]>=0: acc[par[i]]+=acc[i]
    return par,acc
T=((water==1)|(water==2)|(water==4))
for la,lo in [(33.48,36.62),(33.31,36.50),(31.83,36.82),(30.28,36.15),(33.62,36.72)]:
    y,x=r(la),c(lo);b=Z[y-30:y+31,x-30:x+31];k=np.unravel_index(b.argmin(),b.shape);T[y-30+k[0]-1:y-30+k[0]+2,x-30+k[1]-1:x-30+k[1]+2]=True;print('sink',la,lo,b.min())
np.save('sinks.npy',T);par,acc=flood(Z,T)
np.save('par.npy',par);np.save('acc.npy',acc.reshape(h,w));print('max acc km2',acc.max()*.0104)

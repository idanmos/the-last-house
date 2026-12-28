import numpy as np,math,os,sys,rasterio
from rasterio.transform import from_bounds
import rasterio.warp as rw
from rasterio.enums import Resampling
from scipy import ndimage as nd
from scipy.interpolate import RBFInterpolator
from PIL import Image
from multiprocessing import Pool
B=(33.7,29.3,37.0,34.0);C=20037508.342789244
RAIN=[(31.78,35.22,540),(31.53,35.10,560),(31.25,34.79,200),(29.55,34.95,25),(31.86,35.46,150),(31.50,34.47,390),(31.30,34.25,240),(32.07,34.78,540),(32.80,35.00,550),(32.96,35.50,690),(33.41,35.86,1300),(32.79,35.54,410),(32.50,35.50,290),(31.95,35.93,380),(31.98,36.0,250),(32.03,35.73,550),(31.18,35.70,330),(30.84,35.61,240),(30.32,35.48,170),(30.19,35.73,45),(33.51,36.30,190),(32.52,36.48,250),(32.71,36.57,340),(31.25,35.21,140),(31.03,35.37,45),(31.46,35.39,75),(30.87,34.79,90),(32.55,35.85,460),(32.33,35.75,600),(32.28,35.89,370),(32.34,36.21,160),(31.83,36.82,60),(33.89,35.50,820),(33.56,35.37,720),(33.27,35.20,630),(33.28,35.58,770),(33.85,35.90,640),(33.13,35.82,750),(32.62,36.10,270),(32.22,35.26,650),(31.90,35.20,640),(32.70,35.30,600),(33.01,35.27,750),(32.65,35.0,680),(30.60,34.80,70),(30.0,34.9,40),(30.7,34.3,80),(31.13,33.8,120),(29.6,35.4,50),(30.5,36.5,40),(31.2,36.5,50),(33.6,36.8,110),(33.0,36.9,150),(32.5,37.0,120),(33.7,36.1,500),(33.95,36.0,560),(33.9,35.75,1100),(33.6,35.65,1000),(31.75,35.0,500),(31.75,35.42,120),(32.1,35.45,190),(31.6,34.75,400),(32.9,36.5,260),(33.3,36.1,300),(29.4,36.5,30),(29.4,34.2,30),(30.95,35.75,300)]
a=np.array(RAIN);rbf=RBFInterpolator(a[:,:2]*[1.17,1],a[:,2],smoothing=.0005,kernel='linear')
gy=np.arange(29.2,34.1,.05);gx=np.arange(33.6,37.1,.05);GG=rbf(np.stack(np.meshgrid(gy,gx,indexing='ij'),-1).reshape(-1,2)*[1.17,1]).reshape(len(gy),len(gx))
P=np.array([[0,222,200,160],[90,214,190,148],[180,201,181,133],[300,180,171,113],[430,150,159,92],[600,120,141,76],[900,96,122,66],[1400,92,112,70]],float)
W=np.load('water.npy');ACC=np.load('acc.npy')
def samp(M,la,lo,o=1):
    y=(34.0-la)/.001-.5;x=(lo-33.7)/.001-.5
    return nd.map_coordinates(M,[y,x],order=o,mode='nearest')
WS={k:nd.gaussian_filter((np.isin(W,v)).astype('f4'),1.3) for k,v in dict(sea=[1,2],dead=[4],hula=[5],kin=[3,6]).items()}
SD=nd.distance_transform_edt(~np.isin(W,[0,3,4,5,6]) ).astype('f4')
LA=nd.maximum_filter(ACC,1)
def go(t):
    z,X,Y=t;n=2**(z-2);S=1024;pad=8;sz=2*C/n;px=sz/S
    x0=-C+X*sz;y1=C-Y*sz
    q=S+2*pad;T=from_bounds(x0-pad*px,y1-sz-pad*px,x0+sz+pad*px,y1+pad*px,q,q)
    A=np.zeros((q,q),'f4');xs=(x0-pad*px)+(np.arange(q)+.5)*px;ys=(y1+pad*px)-(np.arange(q)+.5)*px
    lo=xs/C*180;la=np.degrees(2*np.arctan(np.exp(ys/C*math.pi))-math.pi/2);La,Lo=np.meshgrid(la,lo,indexing='ij')
    if la[0]<B[1] or la[-1]>B[3] or lo[0]>B[2] or lo[-1]<B[0]: return None
    for i in range(29,34):
        for j in range(33,37):
            f=f'data/dem/{i}{j:03d}.tif'
            if not os.path.exists(f) or i>la[0] or i+1<la[-1] or j>lo[-1] or j+1<lo[0]:continue
            with rasterio.open(f) as d:
                V=np.full((q,q),np.nan,'f4');rw.reproject(rasterio.band(d,1),V,dst_transform=T,dst_crs='EPSG:3857',resampling=Resampling.bilinear if z>=12 else Resampling.average,dst_nodata=np.nan)
                A=np.where(np.isnan(V),A,V)
    m=px*math.cos(math.radians(la.mean()));ex={8:3.2,9:2.6,10:2.1,11:1.7,12:1.35}[z]
    dead=samp(WS['dead'],La,Lo)>.5;A=np.where(dead,-395,A)
    gyy,gxx=np.gradient(A,m);gxx*=ex;gyy*=ex;nz=1/np.sqrt(1+gxx**2+gyy**2)
    def hs(az,al):
        az=math.radians(az);al=math.radians(al);return np.clip(nz*(math.sin(al)-(gxx*math.sin(az)-gyy*math.cos(az))*math.cos(al)),0,1)
    h=.62*hs(315,42)+.23*hs(270,50)+.15*hs(0,60);h=h/.70
    R=nd.map_coordinates(GG,[(La-29.2)/.05,(Lo-33.6)/.05],order=1,mode='nearest')+nd.gaussian_filter(np.random.RandomState(X*99+Y).randn(q,q),2)*40
    R=R+np.clip(A-900,0,900)*.12-np.clip(-A,0,400)*.15
    c=np.stack([np.interp(R,P[:,0],P[:,k]) for k in(1,2,3)],-1)
    hi=np.clip((A-1700)/900,0,1)[...,None];c=c*(1-hi)+np.array([214,208,198])*hi
    st=np.clip(np.hypot(gxx,gyy)/ex-.25,0,.6)[...,None]*.55;c=c*(1-st)+np.array([158,132,98])*st
    c=c*np.clip(.36+.66*h,0.25,1.18)[...,None]
    ac=samp(LA,La,Lo,0)*.0104;th={8:900,9:400,10:140,11:45,12:14}[z]
    s=np.clip(np.log(np.maximum(ac,.1)/th)/2.5,0,1)*.62;s=nd.gaussian_filter(s.astype('f4'),{12:1.1,11:.7}.get(z,.5))
    wet=np.clip((R-170)/200,0,1)[...,None];col=wet*np.array([58,104,120])+(1-wet)*np.array([139,116,82]);c=c*(1-s[...,None])+col*s[...,None]
    sea=(samp(WS['sea'],La,Lo)>.5)&(A<2);k=(samp(WS['kin'],La,Lo)>.5);hu=samp(WS['hula'],La,Lo)>.5
    d=np.clip(samp(SD,La,Lo)/140,0,1)[...,None]**.55
    seac=np.array([92,148,150])*(1-d)+np.array([34,82,104])*d;c=np.where(sea[...,None],seac,c)
    c=np.where(dead[...,None],np.array([70,118,128]),c);c=np.where(k[...,None],np.array([52,108,126]),c);c=np.where(hu[...,None],np.array([84,124,104]),c)
    al=((La>B[1])&(La<B[3])&(Lo>B[0])&(Lo<B[2]))[...,None];c=np.where(al,c,np.array([34,82,104]))
    c=c[pad:-pad,pad:-pad];
    if sea[pad:-pad,pad:-pad].all() and z>9: return None
    Image.fromarray(np.clip(c,0,255).astype('u1')).save(f'site/t/{z}_{X}_{Y}.webp',quality=74,method=4);return f'{z}_{X}_{Y}'
J=[]
for z in range(8,13):
    n=2**(z-2);fx=lambda lo:int((lo+180)/360*n);fy=lambda la:int((1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n)
    J+=[(z,x,y) for x in range(fx(B[0]),fx(B[2])+1) for y in range(fy(B[3]),fy(B[1])+1)]
if __name__=='__main__':
    if len(sys.argv)>1: J=[j for j in J if j[0]==int(sys.argv[1])]
    with Pool(min(4,os.cpu_count())) as p: r=[x for x in p.imap_unordered(go,J) if x]
    print(len(J),len(r),sum(os.path.getsize(f'site/t/{x}.webp') for x in r)/1e6)

# Sculpts a dromedary as a smooth distance field, taken from side photographs. Faces -Z, metres.
import numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates, gaussian_filter
H=.009; lo=np.array([-.5,-.03,-2.0]); hi=np.array([.5,2.32,1.06])
n=np.ceil((hi-lo)/H).astype(int)
X,Y,Z=np.meshgrid(*[lo[i]+H*np.arange(n[i]) for i in range(3)],indexing='ij',copy=False)
X=X.astype('f4');Y=Y.astype('f4');Z=Z.astype('f4');AX=np.abs(X)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def ell(c,r,x=None,tilt=0):
    x=AX if x is None else x
    dy,dz=Y-c[1],Z-c[2]
    if tilt: s,co=np.sin(tilt),np.cos(tilt); dy,dz=co*dy-s*dz,s*dy+co*dz   # turn in the side plane
    q=np.sqrt(((x-c[0])/r[0])**2+(dy/r[1])**2+(dz/r[2])**2); return (q-1)*min(r)*np.clip(q,.6,1.4)
def chain(P,k=.03,x=None): # P: (x,y,z, half depth in the side plane, half width)
    x=AX if x is None else x; d=None
    for a,b in zip(P,P[1:]):
        a=np.array(a,'f4');b=np.array(b,'f4');u=b[:3]-a[:3];L=(u**2).sum()
        t=np.clip(((x-a[0])*u[0]+(Y-a[1])*u[1]+(Z-a[2])*u[2])/L,0,1); s=t
        rs=a[3]+(b[3]-a[3])*s; rl=a[4]+(b[4]-a[4])*s
        ox=x-a[0]-u[0]*t; o2=np.sqrt((Y-a[1]-u[1]*t)**2+(Z-a[2]-u[2]*t)**2)
        q=np.sqrt((ox/rl)**2+(o2/rs)**2); e=(q-1)*np.minimum(rs,rl)
        d=e if d is None else smin(d,e,k)
    return d
torso=chain([(0,1.42,-.74,.20,.13),(0,1.45,-.52,.335,.235),(0,1.475,-.22,.385,.325),(0,1.50,.08,.37,.34),(0,1.56,.34,.28,.265),(0,1.58,.58,.215,.17)],.07,X)
d=smin(torso,ell((0,1.83,-.03),(.19,.24,.44),X),.10)
d=smin(d,ell((0,2.00,-.02),(.105,.185,.23),X),.09)
d=smin(d,chain([(0,1.72,.22,.12,.12),(0,1.68,.52,.13,.12),(0,1.56,.70,.09,.08)],.05,X),.08)
d=smin(d,ell((.0,1.72,-.58),(.10,.15,.22),X),.10)                      # withers
d=smin(d,ell((.165,1.45,-.55),(.095,.33,.17),tilt=.30),.05)            # shoulder blade
d=smin(d,ell((.115,1.55,.55),(.135,.27,.205),tilt=-.25),.06)           # haunch
d=smin(d,ell((0,1.075,-.44),(.085,.045,.12),X),.04)                    # breast pad
neck=chain([(0,1.50,-.66,.25,.145),(0,1.355,-.90,.19,.105),(0,1.375,-1.09,.155,.085),(0,1.52,-1.24,.118,.072),(0,1.71,-1.335,.094,.062),(0,1.86,-1.385,.083,.060)],.05,X)
d=smin(d,neck,.07)
head=smin(ell((0,1.895,-1.435),(.078,.085,.125),X),chain([(0,1.875,-1.47,.088,.070),(0,1.850,-1.60,.066,.049),(0,1.832,-1.72,.053,.043),(0,1.818,-1.785,.040,.035)],.03,X),.035)
head=smin(head,ell((.058,1.915,-1.505),(.030,.030,.046)),.022)          # brow
head=smin(head,ell((.045,1.845,-1.52),(.030,.05,.075)),.03)            # cheek
head=smin(head,ell((.016,1.786,-1.800),(.021,.037,.027)),.014)          # split upper lip
jaw=chain([(0,1.80,-1.47,.050,.050),(0,1.778,-1.62,.030,.034),(0,1.758,-1.745,.026,.031),(0,1.752,-1.785,.020,.024)],.02,X)
head=smin(head,jaw,.012)
head=np.maximum(head,-ell((.030,1.838,-1.800),(.010,.006,.026),tilt=-.5)) # nostril
d=smin(d,head,.035)
fore=chain([(.185,1.30,-.56,.17,.085),(.195,1.12,-.485,.115,.080),(.190,.90,-.49,.078,.060),(.178,.68,-.495,.053,.047),(.172,.585,-.50,.064,.060),(.170,.50,-.497,.047,.045),(.166,.32,-.495,.036,.033),(.163,.15,-.50,.043,.041),(.163,.075,-.52,.047,.048)],.03)
hind=chain([(.125,1.50,.52,.215,.10),(.185,1.22,.42,.150,.085),(.190,1.02,.475,.095,.066),(.178,.80,.575,.058,.046),(.172,.64,.655,.060,.044),(.170,.55,.660,.050,.041),(.166,.34,.625,.036,.031),(.163,.15,.600,.043,.040),(.163,.075,.575,.046,.046)],.03)
d=smin(d,fore,.045); d=smin(d,hind,.045)
for z in (-.555,.54):                                                   # the wide two-toed pad
    f=ell((.163,.030,z),(.088,.045,.112)); f=smin(f,ell((.128,.034,z-.055),(.042,.036,.065)),.015); f=smin(f,ell((.198,.034,z-.055),(.042,.036,.065)),.015)
    d=smin(d,f,.035)
ear=ell((.072,1.975,-1.375),(.020,.050,.026),tilt=.35); ear=np.maximum(ear,-ell((.088,1.985,-1.388),(.013,.038,.017),tilt=.35))
d=smin(d,ear,.014)
d=smin(d,chain([(0,1.66,.72,.045,.045),(0,1.50,.825,.028,.03),(0,1.28,.865,.019,.02),(0,1.06,.875,.014,.014)],.02,X),.04)
d=np.maximum(d,-Y-.004)                                                 # flat soles
# small forms: ribs, the hollow of the flank, tendons, folds of the neck
g=lambda c,r:np.exp(-(((AX-c[0])/r[0])**2+((Y-c[1])/r[1])**2+((Z-c[2])/r[2])**2))
d+= .022*g((.30,1.62,.30),(.2,.16,.09)) + .012*g((.24,1.30,-.33),(.15,.25,.05)) + .010*g((.2,1.42,.36),(.2,.2,.05))
d+= .002*np.sin(Z*46+Y*9)*g((.33,1.45,-.02),(.14,.2,.26))
d+= .0018*np.sin((Y*.8-Z)*52)*g((.1,1.4,-1.0),(.2,.22,.25))
d=gaussian_filter(d,.8)
v,f,_,_=marching_cubes(d,0,spacing=(H,)*3); v=v+lo; f=f[:,::-1]
def field(p): return map_coordinates(d,((p-lo)/H).T,order=1,mode='nearest')
e=.006; N=np.stack([field(v+np.eye(3)[i]*e)-field(v-np.eye(3)[i]*e) for i in range(3)],1); N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
if np.mean(np.einsum('ij,ij->i',np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]),N[f[:,0]]))<0: f=f[:,::-1]
ao=np.ones(len(v))
for h,w in ((.02,.9),(.05,.8),(.10,.7),(.2,.55)): ao-=w*np.clip(h-field(v+N*h),0,h)/h*.42
np.savez('sculpt.npz',d=d.astype('f4'),lo=lo,H=H,v=v,f=f,N=N,ao=np.clip(ao,.15,1)); print(len(v),len(f),v.min(0),v.max(0))

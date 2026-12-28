# Sculpts a hen, a cock and a chick from side photographs as smooth distance fields. Faces -Z, metres. python3 sculpt.py hen|cock|chick
import numpy as np,sys
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates,gaussian_filter
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
class Grid:
    def __init__(s,lo,hi,H):
        s.lo=np.array(lo,'f8');s.H=H;n=np.ceil((np.array(hi)-s.lo)/H).astype(int)
        s.X,s.Y,s.Z=np.meshgrid(*[(s.lo[i]+H*np.arange(n[i])).astype('f4') for i in range(3)],indexing='ij');s.A=np.abs(s.X)
    def ell(s,c,r,tilt=0,x=None,yaw=0):
        x=(s.A if c[0] else s.X) if x is None else x; dx,dy,dz=x-c[0],s.Y-c[1],s.Z-c[2]
        if yaw: a,b=np.sin(yaw),np.cos(yaw); dx,dz=b*dx-a*dz,a*dx+b*dz
        if tilt: a,b=np.sin(tilt),np.cos(tilt); dy,dz=b*dy-a*dz,a*dy+b*dz
        q=np.sqrt((dx/r[0])**2+(dy/r[1])**2+(dz/r[2])**2); return (q-1)*min(r)*np.clip(q,.6,1.4)
    def chain(s,P,k=.004,x=None): # x,y,z, half depth in the side plane, half width
        x=(s.A if P[0][0] else s.X) if x is None else x; d=None
        for a,b in zip(P,P[1:]):
            a=np.array(a,'f4');b=np.array(b,'f4');u=b[:3]-a[:3];t=np.clip(((x-a[0])*u[0]+(s.Y-a[1])*u[1]+(s.Z-a[2])*u[2])/(u**2).sum(),0,1)
            rs=a[3]+(b[3]-a[3])*t;rl=a[4]+(b[4]-a[4])*t
            q=np.sqrt(((x-a[0]-u[0]*t)/rl)**2+((s.Y-a[1]-u[1]*t)**2+(s.Z-a[2]-u[2]*t)**2)/rs**2);e=(q-1)*np.minimum(rs,rl);d=e if d is None else smin(d,e,k)
        return d
    def field(s,d): return lambda p: map_coordinates(d,((np.atleast_2d(p)-s.lo)/s.H).T,order=1,mode='nearest')
    def mesh(s,d,blur=.7):
        d=gaussian_filter(d,blur) if blur else d; v,f,_,_=marching_cubes(d,0,spacing=(s.H,)*3);v=v+s.lo;F=s.field(d);n=grad(F,v,s.H)
        if np.mean(np.einsum('ij,ij->i',np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]),n[f[:,0]]))<0: f=f[:,::-1]
        return v,f,n,F
def grad(F,v,e):
    n=np.stack([F(v+np.eye(3)[i]*e)-F(v-np.eye(3)[i]*e) for i in range(3)],1);return n/(np.linalg.norm(n,axis=1)[:,None]+1e-12)
# ---- measures. neck: nodes from the shoulders to the skull with half depth and half width
S=dict(
 hen=dict(H=.0025,torso=[(0,.222,-.082,.040,.036),(0,.212,-.045,.066,.058),(0,.214,.010,.073,.064),(0,.232,.060,.058,.050),(0,.262,.100,.034,.030),(0,.283,.122,.018,.020)],
  neck=[(0,.232,-.072,.046,.040),(0,.268,-.094,.032,.029),(0,.304,-.111,.0225,.0205),(0,.336,-.121,.0175,.0160),(0,.358,-.127,.0165,.0150)],
  thigh=[(.036,.198,.012,.040,.024),(.038,.150,.026,.026,.018),(.037,.112,.040,.0125,.011)],shank=[(.036,.100,.043),(.036,.006,.012)],sr=.0046,toe=1.0,
  wing=dict(c=(.063,.226,.022),r=(.010,.041,.096),tilt=-.20,yaw=.10),head=(0,.366,-.133),hs=1.0,comb=.52,wat=.55,tail='hen'),
 cock=dict(H=.0025,torso=[(0,.300,-.092,.046,.042),(0,.283,-.050,.076,.066),(0,.280,.008,.078,.070),(0,.295,.060,.060,.053),(0,.325,.100,.036,.034),(0,.348,.122,.020,.022)],
  neck=[(0,.312,-.078,.055,.048),(0,.360,-.106,.043,.038),(0,.408,-.122,.032,.029),(0,.448,-.130,.024,.022),(0,.476,-.136,.0195,.0175)],
  thigh=[(.041,.258,.010,.046,.027),(.044,.200,.026,.029,.020),(.043,.150,.044,.014,.0125)],shank=[(.042,.136,.048),(.042,.007,.012)],sr=.0056,toe=1.22,
  wing=dict(c=(.071,.292,.018),r=(.011,.049,.102),tilt=-.20,yaw=.10),head=(0,.486,-.142),hs=1.16,comb=1.25,wat=1.25,tail='cock'),
 chick=dict(H=.001,torso=[(0,.047,-.020,.019,.018),(0,.045,-.004,.0255,.024),(0,.048,.014,.021,.020),(0,.054,.026,.010,.010)],
  neck=[(0,.055,-.017,.017,.016),(0,.062,-.021,.0145,.0140),(0,.068,-.024,.0130,.0125),(0,.073,-.0245,.0112,.0102),(0,.077,-.0245,.0090,.0080)],
  thigh=[(.012,.036,.003,.011,.008),(.0125,.029,.007,.007,.006),(.0125,.024,.010,.0036,.0034)],shank=[(.012,.022,.0105),(.012,.002,.003)],sr=.0016,toe=.40,
  wing=dict(c=(.0225,.049,.004),r=(.0045,.0105,.017),tilt=-.35,yaw=.10),head=(0,.080,-.030),hs=.62,comb=0,wat=0,tail='chick'))
def sculpt(name):
    m=S[name];ch=name=='chick';out={}
    ys=m['neck'][-1][1];H=m['H'];g=Grid((-.115,-.01,-.20) if not ch else (-.04,0,-.06),(.115,ys+.06,.17) if not ch else (.04,.11,.05),H);q=H/.0025
    t=g.chain(m['torso'],.03 if not ch else .012);nk=g.chain(m['neck'],.02 if not ch else .008);d=smin(t,nk,.030 if not ch else .010)
    if not ch:
        d=smin(d,g.ell((0,m['torso'][1][1]-.022,-.055),(.046,.040,.048)),.03)      # the keel and crop
        y0,z0=m['torso'][3][1:3]; d=smin(d,g.ell((0,y0-.046,z0-.022),(.040,.036,.046)),.035) # fluff under the tail
    th=g.chain(m['thigh'],.01*q);d=smin(d,th,.020*q)
    hx,hy,hz=m['head'];s=m['hs'];d=smin(d,g.ell((0,hy+.0005*s,hz+(.0095 if not ch else .0085)*s),(.0127*s,.0142*s,(.0130 if not ch else .0140)*s)),.006*s)
    out['body']=g.mesh(d)
    w=m['wing'];wd=g.ell(w['c'],w['r'],w['tilt'],yaw=w['yaw']); wd=smin(wd,g.ell((w['c'][0]-.004*q,w['c'][1]+w['r'][1]*.10,w['c'][2]-w['r'][2]*.55),(w['r'][0]*1.3,w['r'][1]*.72,w['r'][2]*.42),w['tilt'],yaw=w['yaw']),.012*q)
    v,f,n,F=g.mesh(wd);k=(v[f[:,0],0]>0);u,i=np.unique(f[k],return_inverse=True);out['wing']=(v[u],i.reshape(-1,3),n[u],F)
    # ---- the head in fine detail: bare face, beak, comb, wattles, ear lobes. codes: 9 red skin 10 ear lobe 11 beak 13 iris 14 pupil 16 nostril
    h=Grid((-.021*s,hy-.052*s,hz-.052*s),(.021*s,hy+.060*s,hz+.034*s),.00062*s);Yl,Zl=(h.Y-hy)/s,(h.Z-hz)/s;Xl=h.A/s;XX=h.X/s
    L=lambda c,r,tl=0:h.ell((c[0]*s,hy+c[1]*s,hz+c[2]*s),tuple(a*s for a in r),tl)
    C=lambda P,k:h.chain([(a*s,hy+b*s,hz+c*s,e*s,f*s) for a,b,c,e,f in P],k*s)
    sk=smin(L((0,0,0),(.0130,.0140,.0175)),C([(0,-.001,-.010,.0105,.0098),(0,-.0025,-.0195 if not ch else -.0140,.0072,.0066)],.004),.005*s)
    sk=smin(sk,L((.0085,.0055,-.0075),(.0040,.0026,.0070),.15),.003*s);sk=smin(sk,L((.0085,-.0065,-.004),(.0042,.0052,.0085)),.004*s)
    eye=np.array((.0106,.0012,-.0072));sk=np.maximum(sk,-L(eye+(.0016,0,0),(.0032,.0041,.0044)));lid=L(eye-(.0003,0,0),(.0030,.0050,.0053));lid=np.maximum(lid,-L(eye+(.0016,0,0),(.0038,.0035,.0038)));sk=smin(sk,lid,.0008*s)
    up=C([(0,.0002,-.0185,.0066,.0060),(0,-.0008,-.0255,.0054,.0044),(0,-.0030,-.0315,.0036,.0026),(0,-.0064,-.0352,.0015,.0011)],.0025)
    if ch: up=C([(0,.0002,-.0150,.0062,.0062),(0,-.0008,-.0215,.0042,.0036),(0,-.0032,-.0265,.0016,.0013)],.0025)
    lo=C([(0,-.0058,-.0175,.0040,.0054),(0,-.0060,-.0255,.0030,.0036),(0,-.0056,-.0312,.0019,.0016)],.002)
    if ch: lo=C([(0,-.0050,-.0145,.0040,.0056),(0,-.0056,-.0210,.0024,.0028),(0,-.0056,-.0250,.0012,.0011)],.002)
    cut=np.abs(Yl+.0046+.10*(Zl+.019))-.00035;up=np.maximum(up,-(Yl+.0046+.10*(Zl+.019))*s+.0002*s);lo=np.maximum(lo,(Yl+.0052+.10*(Zl+.019))*s)
    up=np.maximum(up,-L((.0036,.0010,-.0238),(.0011,.0008,.0020),-.25))
    red=sk
    if m['comb']:
        c=m['comb']; Zc=(Zl+.021)/(.012+.030*min(1,c));a=np.clip(Zc,0,1.12) # a single upright comb with five points
        base=.0128*np.sqrt(np.clip(1-((Zl+.002)/.030)**2,0,1));pts=np.abs(((a*5.0-.15)%1)-.5)*2; env=np.maximum(0,np.sin(np.pi*np.clip(a*.86+.10,0,1)))**.7
        top=base+c*.0215*env*(.42+.58*pts**1.25)-np.where(Zc>1.0,(Zc-1.0)*.1,0);under=np.where(Zl>.013,base+(Zl-.013)*.55,base-.006)
        wob=.0007*np.sin(Zl*300+Yl*120)*min(1,c)*np.clip((Yl-.012)/.01,0,1); q2=np.maximum(np.maximum(Yl-top,under-Yl),np.maximum(-.021-.004*c-Zl,Zl-(.012+.012*c)))
        ed=np.clip(q2/.0022+1,0,1);thick=(.0009+.0015*np.clip(1-(Yl-.012)/(.024*c+.004),0,1))*np.sqrt(np.clip(1-ed**2,0,1))+1e-5
        cm=np.maximum(np.abs(XX-wob)-thick,q2*.6)*s;red=smin(red,cm,.0018*s)
        w=m['wat'];red=smin(red,C([(.0038,-.0100,-.0150,.0045,.0022),(.0046,-.0100-.010*w,-.0148,.0040+.0040*w,.0018),(.0050,-.0100-.019*w,-.0135,.0030+.0036*w,.0015)],.004),.0022*s)
        red=smin(red,L((.0112,-.0085,.0050),(.0016,.0058,.0040),.2),.001*s)
    d=np.minimum(smin(red,up,.0009*s),lo);v,f,n,F=h.mesh(d,.6)
    at=lambda a:h.field(a)(v); vl=(v-(0,hy,hz))/s;ax=np.abs(vl[:,0]);code=np.full(len(v),9);bk=np.minimum(at(up),at(lo))<at(red)-.0002*s;code[bk]=11
    lob=((ax-.0112)/.0035)**2+((vl[:,1]+.0085)/.0062)**2+((vl[:,2]-.005)/.0045)**2<1
    if not ch: code[lob&~bk]=10
    code[(((ax-.0036)/.0016)**2+((vl[:,1]-.0010)/.0011)**2+((vl[:,2]+.0238)/.0024)**2)<1]=16
    out['head']=(v,f,n,F,code);out['eye']=(np.array((0,hy,hz))+eye*s,.0044*s)
    # ---- one leg: scaled shank, three toes in front, one behind, claws
    a,b=np.array(m['shank'][0]),np.array(m['shank'][1]);r=m['sr'];T=m['toe'];o=Grid((a[0]-.034*T,-.002*T,b[2]-.066*T),(a[0]+.034*T,a[1]+.016*T,max(b[2]+.034*T,a[2]+.012*T)),.00085*T);x=o.X;x0=a[0]
    lg=o.chain([(*(a+(0,.008*T,-.002)),r*1.35,r*1.25),(*a,r*1.55,r*1.30),(*(a+(b-a)*.18),r*1.02,r*.90),(*(a+(b-a)*.8),r*.98,r*.88),(*b,r*1.25,r*1.25)],.004*T,x)
    for ang,l in((0,.052),(-.62,.041),(.60,.043),(np.pi-.35,.021)):
        dx,dz=np.sin(ang),-np.cos(ang);P=lambda t,y,r1:(x0+dx*l*T*t,y*T,b[2]+dz*l*T*t,r1*T,r1*T*1.05)
        e=o.chain([P(.0,.0056,.0044),P(.30,.0050,.0036),P(.62,.0040,.0031),P(.92,.0034,.0025)],.002*T,x)
        for t in(.33,.63,.88): e=smin(e,o.ell((x0+dx*l*T*t,.0026*T,b[2]+dz*l*T*t),(.0040*T,.0028*T,.0040*T),x=x),.0015*T)
        lg=smin(lg,e,.003*T)
    cl=None
    for ang,l in((0,.052),(-.62,.041),(.60,.043),(np.pi-.35,.021)):
        dx,dz=np.sin(ang),-np.cos(ang);P=lambda t,y,r1:(x0+dx*l*T*t,y*T,b[2]+dz*l*T*t,r1*T,r1*T*.8)
        e=o.chain([P(.95,.0040,.0020),P(1.08,.0034,.0014),P(1.20,.0010,.0005)],.001*T,x);cl=e if cl is None else np.minimum(cl,e)
    if name=='cock': lg=smin(lg,o.chain([(x0,.045,b[2]+.012,.0030,.0030),(x0-.004,.047,b[2]+.024,.0020,.0020),(x0-.007,.053,b[2]+.033,.0008,.0008)],.002,x),.002)
    d=np.minimum(lg,cl);v,f,n,F=o.mesh(d,.5);code=np.where(o.field(cl)(v)<o.field(lg)(v)-1e-4,17,12);out['leg']=(v,f,n,F,code)
    return m,out
if __name__=='__main__':
    for n in sys.argv[1:]:
        m,o=sculpt(n);print(n,{k:(len(a[0]),len(a[1]),a[0].min(0).round(3).tolist(),a[0].max(0).round(3).tolist()) for k,a in o.items() if k!='eye'})

# saddle, harness, loads and hair. Materials: 0 goat-hair cloth, 1 striped wool, 2 leather, 3 wood, 4 rope, 5 palm basket, 6 clay, 7 bronze
class G:
    def __init__(s): s.v=[];s.n=[];s.c=[];s.w=[];s.u=[];s.m=[];s.i=[];s.k=0;s.f=[]
    def add(s,v,i,uv,col,mat,bone,n=None,flip=None,free=0.):
        v=np.asarray(v,float);i=np.asarray(i)
        if n is None:
            n=np.zeros_like(v);f=np.cross(v[i[:,1]]-v[i[:,0]],v[i[:,2]]-v[i[:,0]]);[np.add.at(n,i[:,k],f) for k in range(3)];dead=np.linalg.norm(n,axis=1)<1e-12;n[dead]=(v-v.mean(0))[dead]+(0,1e-9,0);n=norm(n)
            if flip is not None and np.sum(n*(v-flip))<0: n=-n
        cr=np.cross(v[i[:,1]]-v[i[:,0]],v[i[:,2]]-v[i[:,0]]);fl=np.einsum('ij,ij->i',cr,n[i[:,0]]+n[i[:,1]]+n[i[:,2]])<0;i=i.copy();i[fl]=i[fl][:,::-1]
        col=np.array(col,float);col=np.tile(col,(len(v),1)) if col.ndim==1 else col
        if np.ndim(bone)==0: w=np.zeros((len(v),26));w[:,bone]=1
        else: w=bone
        s.v.append(v);s.n.append(n);s.c.append(col);s.w.append(w);s.u.append(uv);s.m.append((mat*16+15*np.clip(np.broadcast_to(free,(len(v),)),0,1)).round()/255);s.i.append(i+s.k);s.k+=len(v)
    def out(s): return pack(np.vstack(s.v),np.vstack(s.n),np.vstack(s.c),np.vstack(s.w),np.vstack(s.i),np.vstack(s.u),np.concatenate(s.m))
def lin(h): return ((np.array([h>>16&255,h>>8&255,h&255])/255)**2.2)
def grid(a,b): # triangles of an (a+1)x(b+1) sheet
    q=np.arange(a)[:,None]*(b+1)+np.arange(b)[None];q=q.ravel();return np.vstack([np.stack([q,q+1,q+b+1],1),np.stack([q+1,q+b+2,q+b+1],1)])
def smooth(P,n):
    P=np.array(P,float);t=np.linspace(0,len(P)-1,n);o=[]
    for x in t:
        i=min(int(x),len(P)-2);f=x-i;p=[P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]]
        o.append(.5*(2*p[1]+(p[2]-p[0])*f+(2*p[0]-5*p[1]+4*p[2]-p[3])*f*f+(3*p[1]-p[0]-3*p[2]+p[3])*f**3))
    return np.array(o)
def tube(g,P,r,col,mat,bone,m=6,uvs=8.,body=None,free=0.): # body: take the bone weights of the hide it lies on
    P=np.array(P,float);r=np.broadcast_to(r,(len(P),));T=norm(np.gradient(P,axis=0));up=np.array((0,0,1.)) if abs(T[:,2]).mean()<.8 else np.array((1.,0,0));A_=norm(np.cross(T,up));B=np.cross(T,A_)
    a=np.linspace(0,2*np.pi,m+1);N_=(A_[:,None]*np.cos(a)[None,:,None]+B[:,None]*np.sin(a)[None,:,None]);v=(P[:,None]+N_*r[:,None,None]).reshape(-1,3)
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];uv=np.stack([np.repeat(L*uvs,m+1),np.tile(a/6.28,len(P))],1)
    g.add(v,grid(len(P)-1,m),uv,col,mat,np.repeat(weights(P),m+1,0) if body else bone,N_.reshape(-1,3),free=np.repeat(np.broadcast_to(free,(len(P),)),m+1))
def out_from(c,dirs,off=.008): # walk outward from inside the body to the hide
    dirs=norm(np.atleast_2d(np.array(dirs,float)));c=np.broadcast_to(np.array(c,float),dirs.shape);t=np.full(len(dirs),.02);
    for _ in range(70): t+=np.clip(np.abs(field(c+dirs*t[:,None]))*.6,.002,.05)*(field(c+dirs*t[:,None])<0)
    lo_=t-.05;hi_=t+.02
    for _ in range(12): mid=(lo_+hi_)/2;s=field(c+dirs*mid[:,None])<0;lo_=np.where(s,mid,lo_);hi_=np.where(s,hi_,mid)
    return c+dirs*(lo_+off)[:,None]
def strap(g,line,width,col,mat,body=True,uvs=6.,thick=0.004): # a flat band along points on the hide; across = where its width goes
    P,A2=line;P=np.array(P);A2=norm(np.array(A2));e=1e-3
    v=np.stack([P-A2*width/2,P,P+A2*width/2],1).reshape(-1,3);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]
    uv=np.stack([np.repeat(L*uvs,3),np.tile([0,.5,1],len(P))],1);n=norm(np.stack([field(v+np.eye(3)[i]*.02)-field(v-np.eye(3)[i]*.02) for i in range(3)],1))
    g.add(v,grid(len(P)-1,2),uv,col,mat,weights(v) if body is True else body,n)
def ring(z,a0,a1,n,c=1.5,off=.012): a=np.linspace(a0,a1,n);return out_from((0,c,z),np.stack([np.sin(a),np.cos(a),0*a],1),off)
BLACK,BROWN,CREAM,RED,INDIGO,OCHRE=map(lin,(0x2e2622,0x5a4030,0xd2c19c,0x8c2f22,0x2f3f58,0xb07a34))
WOOD,HIDE,ROPE,PALM,CLAY=map(lin,(0x7a5836,0x6b4426,0xa88f62,0xb89a5e,0xa06a48))
# ---- the hair: thin cards that carry strands
hg=G()
def hairs(points,dirs,L,wd,bone_w,shade):
    for p,d_,l,w_,bw,sh in zip(points,dirs,L,wd,bone_w,shade):
        d_=d_/np.linalg.norm(d_);sd=np.cross(d_,rng.normal(size=3));sd/=np.linalg.norm(sd);dr=np.array((0,-.35,0))
        a=p-d_*.012;b=p+d_*l*.55;c=p+(d_+dr)*l;v=np.array([a-sd*w_/2,a+sd*w_/2,b-sd*w_/2,b+sd*w_/2,c-sd*w_*.45,c+sd*w_*.45])
        u=rng.integers(0,4)/4;uv=np.array([(u,0),(u+.25,0),(u,.5),(u+.25,.5),(u,1),(u+.25,1)]);nn=norm(np.array([d_*.2+bw[1]]*6))
        hg.add(v,np.array([(0,1,2),(1,3,2),(2,3,4),(3,5,4)]),uv,np.tile(sh,(6,1)),0,np.tile(bw[0],(6,1)),nn)
def pick(mask,k): i=np.flatnonzero(mask);return rng.choice(i,min(k,len(i)),False)
x_,y_,z_=V.T
for mask,k,L0,dirv,lean in(((y_>2.02)&(z_>-.5),260,.05,(0,-.1,.7),.30),((z_<-1.12)&(z_>-1.36)&(y_<1.76)&(np.abs(x_)<.055)&(N0[:,2]<-.2),230,.075,(0,-1,.1),.35),
    ((z_<-.62)&(z_>-1.13)&(N0[:,1]<-.35)&(np.abs(x_)<.09),130,.05,(0,-1,.45),.3),((z_<-1.33)&(z_>-1.47)&(y_>1.945)&(np.abs(x_)<.05),130,.035,(0,.2,.7),.45),
    ((y_>1.55)&(y_<1.84)&(z_<-.55)&(z_>-.82)&(np.abs(x_)<.14)&(N0[:,1]>0),110,.045,(0,-.3,.8),.3),((z_>.8)&(y_<1.25),60,.17,(0,-1,.1),.35)):
    i=pick(mask,k);d_=N0[i]*lean+np.array(dirv)+rng.normal(0,.13,(len(i),3));cc=coat(V[i],N0[i],AO[i]*0+.8)*rng.uniform(.88,1.06,(len(i),1));hairs(V[i],d_,L0*rng.uniform(.6,1.25,len(i)),L0*rng.uniform(.45,.75,len(i)),[(W[j],N0[j]) for j in i],cc)
i=pick((np.abs(y_-1.925)<.006)&(np.abs(z_+1.512)<.03)&(np.abs(x_)>.075),44) # lashes
hairs(V[i],N0[i]+np.array((0,-.35,-.15)),np.full(len(i),.017),np.full(len(i),.007),[(W[j],N0[j]) for j in i],np.tile((.10,.07,.05),(len(i),1)))
out['hair']=hg.out();print('hair',hg.k)
# ---- halter, with a neck rope, a bell and an amulet string; worn by every camel
def head_ring(P,off=.006): # points round the head or the neck, pushed out to the hide
    c=np.mean(P,0);return np.array([out_from(c,[p-c],off)[0] for p in P])
def loop(c,axis,n=18,off=.006):
    axis=np.array(axis,float);axis/=np.linalg.norm(axis);a=np.linspace(0,2*np.pi,n+1);e1=np.array((1.,0,0));e2=np.cross(axis,e1);return out_from(c,np.cos(a)[:,None]*e2+np.sin(a)[:,None]*e1,off)
def halter(g):
    nose=loop((0,1.825,-1.665),(0,.12,1));crown=loop((0,1.90,-1.40),(0,-.75,1.),off=.008);tube(g,nose,.0065,RED,4,5,5,30);tube(g,crown,.0065,RED,4,5,5,30)
    for s in(1,-1): a=out_from((0,1.83,-1.665),[(s,.1,0)],.006)[0];b=out_from((0,1.865,-1.44),[(s,-.15,0)],.006)[0];m=out_from((0,1.85,-1.55),[(s,-.02,0)],.006)[0];tube(g,smooth([a,m,b],7),.006,RED,4,5,5,30);
    nk=loop((0,1.56,-1.255),(0,.75,-.55),off=.008);tube(g,nk,.009,INDIGO,4,None,5,30,body=True)
    q=nk[np.argmin(nk[:,1])];tube(g,[q,q+(0,-.05,-.005)],.004,ROPE,4,4,4)
    prof=[(.012,0),(.022,-.012),(.028,-.045),(.036,-.062)];a=np.linspace(0,2*np.pi,11);v=np.array([(r*np.cos(t),y,r*np.sin(t)) for r,y in prof for t in a])+q+(0,-.05,-.005)
    g.add(v,grid(3,10),np.zeros((len(v),2)),lin(0x8a6a35),7,4,flip=q+(0,-.09,0))
    for k in range(5): # tassels on the brow band
        s=(k-2)/2;p=out_from((0,1.89,-1.46),[(s*.8,1,-.35)],.006)[0];tube(g,[p,p+(s*.006,-.008,-.022),p+(s*.008,-.045,-.03)],[.003,.0045,.006],[RED,OCHRE][k%2],8,5,6,free=(0,0,.07))
# ---- the North Arabian frame saddle: an arch before the hump, one behind it, side bars, stuffed pads
def cloth(g,z0,z1,hang,col,mat,nz=14,na=26,off=.02,fringe=True):
    v=[];uv=[]
    for a in range(na+1):
        t=(a/na*2-1);ang=t*hang
        for z in range(nz+1): zz=z0+(z1-z0)*z/nz;v.append((zz,ang));uv.append((zz*4,t*hang*2.2))
    v=np.array(v);p=out_from(np.stack([0*v[:,0],1.5+0*v[:,0],v[:,0]],1),np.stack([np.sin(v[:,1]),np.cos(v[:,1]),0*v[:,0]],1),off+.006*np.sin(v[:,1]*9)*np.abs(np.sin(v[:,1])));ab=np.abs(v[:,1]);fr=np.clip((ab-1.0)/(hang-1.0),0,1)
    if na>20: p=fall(p,(na+1,nz+1),.9*np.clip((1.15-ab)/.25,0,1),off=lambda q:field(q)-.016)
    w=np.zeros((len(p),26));w[:,0]=1;t=np.clip((p[:,2]-.12)/.3,0,1);w[:,1]=t;w[:,0]=1-t
    g.add(p,grid(na,nz),np.array(uv),col,mat,w,flip=np.array((0,1.4,0)),free=fr**1.5*.8)
    if fringe:
        for e in(0,na):
            for z in range(0,nz+1): q=p[e*(nz+1)+z];s=np.sign(q[0]);tube(g,[q,q+(s*.008,-.018,0),q+(s*.010,-.026,0),q+(s*.013,-.060,0),q+(s*.014,-.125,.004)],[.004,.0085,.0055,.0095,.0115],[RED,CREAM,INDIGO][z%3],8,0,7,free=(.8,.8,.8,.87,1.))
def saddle(g):
    cloth(g,-.54,.52,1.95,lin(0xa58d63),1,30,56)
    for s in(1,-1):
        for z,yy in((-.34,1.80),(.32,1.80)): # stuffed pads under the arches
            c=out_from((0,1.62,z),[(s,.55,0)],.055)[0];q,n,i=sphere((0,0,0),1.,8,12);v=q*(.055,.15,.21);t=s*-.55;v=np.stack([v[:,0]*np.cos(t)-v[:,1]*np.sin(t),v[:,0]*np.sin(t)+v[:,1]*np.cos(t),v[:,2]],1)+c;g.add(v,i,q[:,[2,1]]*.8,BROWN,0,0,flip=c)
    for z,h in((-.40,2.30),(.40,2.22)):
        top=np.array((0,h-.09,z*.95))
        for s in(1,-1):
            foot=out_from((0,1.60,z),[(s,.12,0)],.055)[0];mid=out_from((0,1.70,z),[(s,.9,0)],.05)[0];tube(g,smooth([foot,mid*(1,1,1)+(s*.01,0,0),top+(-s*.05,.10,0)],10),np.linspace(.026,.018,10),WOOD,3,0,7,5)
        tube(g,[top+(-.05,.0,0),top+(.05,.0,0)],.022,HIDE,4,0,6,20);tube(g,[top+(-.045,-.035,0),top+(.045,-.035,0)],.022,HIDE,4,0,6,20)
    for s in(1,-1):
        for y in(1.66,1.88): a=out_from((0,y,-.40),[(s,0,0)],.06)[0];b=out_from((0,y,.40),[(s,0,0)],.06)[0];a[0]=b[0]=s*max(abs(a[0]),abs(b[0]),.33 if y<1.7 else .25);tube(g,[a+(0,0,-.10),(a+b)/2,b+(0,0,.10)],.017,WOOD,3,0,6,5)
    for z in(-.30,.33): r=ring(z,1.25,2*np.pi-1.25,34,1.5,.010);strap(g,(r,np.tile((0,0,1.),(len(r),1))),.055,BROWN,0) # girths
    a=np.linspace(-1.75,1.75,44);dn=norm(np.array([(0,-.62,-.78)]))[0];r=out_from((0,1.40,-.60),np.sin(a)[:,None]*np.array((1.,0,0))+np.cos(a)[:,None]*dn,.012) # breast band, round the foot of the neck
    side=[out_from((0,1.52,z),[(s,0,0)],.012)[0] for s in(-1,1) for z in(-.34,-.44)];r=np.vstack([side[0],side[1],r,side[3],side[2]]);strap(g,(r,np.tile((0,.75,-.66),(len(r),1))),.045,RED,0)
    for k in range(5,45,3): q=r[k];o=np.sign(q)*(.006,0,.006);tube(g,[q,q+(0,-.02,0)+o,q+(0,-.03,0)+o,q+(0,-.07,0)+o,q+(0,-.14,0)+o],[.004,.0095,.006,.0105,.0125],[INDIGO,OCHRE,CREAM][k//3%3],8,None,7,body=True,free=(0,0,.07,.2,.4))
    a=np.linspace(-1.7,1.7,40);r=out_from(np.tile((0,1.53,.42),(40,1)),np.stack([np.sin(a),.10-.25*np.cos(a)*0,np.cos(a)],1),.012);strap(g,(r,np.tile((0,1.,0),(40,1))),.04,BROWN,0) # breeching
S=G();saddle(S);halter(S);SAD=S;out['saddle']=S.out();print('saddle',S.k)
S=G();cloth(S,-.52,.50,1.62,lin(0xa58d63),1,6,12,fringe=False);out['saddleFar']=S.out()
# ---- the loads
def sack(g,c,size,col,mat,seed,lash=3,sag=.12,yaw=0,bone=LOAD,m=12,n=18):
    r=np.random.default_rng(seed);q,_,i=sphere((0,0,0),1.,m,n);q=q[:,[2,0,1]] # poles along its length (z after the turn)
    p=np.stack([q[:,0],q[:,1],q[:,2]],1);L=p[:,2] if False else p[:,1]*0
    ax=q[:,2] if False else None
    t,ph=np.meshgrid(np.linspace(0,np.pi,m+1),np.linspace(0,2*np.pi,n+1),indexing='ij');w=np.sign(np.cos(t))*np.abs(np.cos(t))**.75;R=np.sin(t)**.5;cx,cy=np.cos(ph),np.sin(ph);e=.62;cx=np.sign(cx)*np.abs(cx)**e;cy=np.sign(cy)*np.abs(cy)**e
    pinch=1-.10*sum(np.exp(-((w-l)/.09)**2) for l in np.linspace(-.6,.6,lash));lump=1+.035*np.sin(ph*3+w*5+seed)+.025*np.sin(ph*5-w*9+seed*2)
    low=np.where(cy<0,1+sag*(1-w**2),1);v=np.stack([cx*R*pinch*lump*size[0]*np.where(cy<0,1.05,.95),cy*R*pinch*lump*low*size[1],w*size[2]],-1).reshape(-1,3);cc,ss=np.cos(yaw),np.sin(yaw);rot=np.array([[cc,0,ss],[0,1,0],[-ss,0,cc]]);v=v@rot.T+np.array(c)
    k=n+1;I=grid(m,n);shade=np.clip(.62+.38*(cy*.5+.5),0,1).reshape(-1,1);uv=np.stack([(w*size[2]*4).ravel(),(ph/6.28*(size[0]+size[1])*8).ravel()],1);g.add(v,I,uv,col*shade,mat,bone,flip=np.array(c))
    for l in np.linspace(-.6,.6,lash): # the lashing rope
        a=np.linspace(0,2*np.pi,19);x=np.sign(np.cos(a))*np.abs(np.cos(a))**e;y=np.sign(np.sin(a))*np.abs(np.sin(a))**e;R_=(np.sin(np.arccos(np.clip(abs(l)**1.333,0,1))))**.5;P=np.stack([x*R_*.92*size[0],y*R_*np.where(y<0,1+sag*(1-l*l),1)*.92*size[1],0*a+l*size[2]],1)*(1.03,1.03,1)@rot.T+np.array(c);tube(g,P,.009,ROPE,4,bone,5,30)
def roll(g,a,b,r,col,mat,bone=LOAD,seed=0):
    P=np.linspace(a,b,12);rr=r*(1-.10*(np.abs(np.linspace(-1,1,12))>.55)*(np.abs(np.linspace(-1,1,12))<.72));tube(g,P,rr,col,mat,bone,12,4)
    for e,s in((P[0],P[0]-P[1]),(P[-1],P[-1]-P[-2])):
        d_=s/np.linalg.norm(s);u=norm(np.cross([d_],[(0,1.,.01)]))[0];w=np.cross(d_,u);a_=np.linspace(0,2*np.pi,13);v=np.vstack([e+d_*.012,e+np.outer(np.cos(a_),u)*r+np.outer(np.sin(a_),w)*r]);g.add(v,np.array([(0,k,k+1) for k in range(1,13)]),np.vstack([(0,0),np.stack([np.cos(a_),np.sin(a_)],1)]),col*.55,mat,bone,np.tile(d_,(14,1)))
    for t in(.2,.8): q=P[0]+(P[-1]-P[0])*t;d_=P[-1]-P[0];d_/=np.linalg.norm(d_);u=norm(np.cross([d_],[(0,1.,.01)]))[0];w=np.cross(d_,u);a_=np.linspace(0,2*np.pi,15);tube(g,q+np.outer(np.cos(a_),u)*r*1.03+np.outer(np.sin(a_),w)*r*1.03,.008,ROPE,4,bone,5,30)
def hang(g,s,x,zs,y): # ropes from the load over to the saddle bars
    for z in zs: tube(g,smooth([(s*x*1.0,y,z),(s*x*.98,y+.11,z),(s*x*.88,y+.19,z*.99),(s*.28,1.99,z*.95),(s*.06,2.16,z*.9)],20),.008,ROPE,4,LOAD,6,30)
loads=[]
L=G()                                                            # 0: resins of Arabia in goat-hair sacks
for s in(1,-1): sack(L,(s*.545,1.43,-.02),(.185,.33,.56),lin(0x5b4636)if s>0 else lin(0x7b6650),0,3+s);hang(L,s,.55,(-.33,.32),1.62)
sack(L,(.0,2.215,-.01),(.23,.10,.30),lin(0x8d7656),0,9,2,.02);loads.append(L)
L=G()                                                            # 1: palm baskets of dates and balsam, sewn shut
for s in(1,-1):
    for z in(-.29,.27): sack(L,(s*.535,1.40,z),(.175,.30,.265),PALM*(1 if z<0 else .82),5,int(20+s+z*9),2,.05,.05*s)
    hang(L,s,.53,(-.28,.26),1.60)
roll(L,(-.0,2.24,-.40),(0,2.21,.42),.085,lin(0x8c2f22),1);loads.append(L)
def jar(g,c,s,h=.62,r=.135,lean=0): # a storage jar in its rope sling
    pr=[(.0,0),(.05,.02),(.10,.10),(.128,.24),(.135,.38),(.122,.46),(.075,.515),(.045,.535),(.043,.575),(.055,.59),(.052,.62),(.0,.605)];a=np.linspace(0,2*np.pi,27);pr=np.vstack([pr[:1],smooth(pr[1:8],15),pr[8:]])*(r/.135,h/.62);v=np.array([(q*np.cos(t),y-h/2,q*np.sin(t)) for q,y in pr for t in a]);co,si=np.cos(lean),np.sin(lean);R_=np.array([[co,-si,0],[si,co,0],[0,0,1]])
    g.add(v@R_.T+np.array(c),grid(len(pr)-1,26),np.stack([np.tile(a,len(pr)),np.repeat(pr[:,1]*8,27)],1),CLAY*rng.uniform(.85,1.12),6,LOAD,flip=np.array(c))
    for q in(.10,.36): k=np.interp(q,[0,.10,.24,.38,.46],[.03,.10,.128,.135,.122])*1.05*r/.135;a_=np.linspace(0,2*np.pi,25);tube(g,np.stack([k*np.cos(a_),0*a_+q*h/.62-h/2,k*np.sin(a_)],1)@R_.T+np.array(c),.009,ROPE,4,LOAD,5,30)
L=G()                                                            # 2: jars of wine and oil, bedded in straw mats
for s in(1,-1):
    for z in(-.40,-.13,.14,.41): jar(L,(s*.52,1.42,z),s,lean=-.10*s)
    for y in(1.24,1.56): tube(L,smooth([(s*.40,y,-.58),(s*.665,y,-.45),(s*.675,y,0),(s*.665,y,.46),(s*.40,y,.59)],24),.010,ROPE,4,LOAD,5,30)
    v=np.array([(s*.375,y,z) for y in(1.10,1.70) for z in np.linspace(-.58,.6,6)]);L.add(v,grid(1,5),v[:,[2,1]]*4,PALM*.7,5,LOAD,flip=np.array((0,1.4,0)));hang(L,s,.55,(-.40,.0,.41),1.70)
sack(L,(0,2.21,0),(.21,.09,.28),lin(0x4c3a30),0,31,2,.02);loads.append(L)
L=G()                                                            # 3: bales of cloth and hides, a rolled tent, water skins, a cooking pot
for s in(1,-1):
    for y,c in((1.24,0x7a5a3c),(1.52,0x2f3f58 if s>0 else 0x7c3a28)): sack(L,(s*.53,y,-.10),(.16,.135,.46),lin(c),1 if y>1.4 else 2,int(50+y*9+s),3,.0)
    hang(L,s,.53,(-.38,.20),1.64)
    q,_,i=sphere((0,0,0),1.,10,12);v=q*(.10,.25,.13);v[:,2]*=1-.45*np.clip(q[:,1],0,1);v+=(s*.50,1.36,.56);L.add(v,i,q[:,[0,1]]*.6,lin(0x3e2a1c),2,LOAD,flip=np.array((s*.50,1.36,.56)));tube(L,[(s*.49,1.60,.56),(s*.42,1.76,.50),(s*.30,1.86,.44)],.01,ROPE,4,LOAD,5,30)
roll(L,(-.06,2.23,-.62),(-.06,2.20,.66),.075,BLACK*1.2,0);roll(L,(.10,2.20,-.55),(.10,2.18,.60),.06,lin(0x9a8560),0)
for k in range(3): tube(L,[(.17+.02*k,2.10+.035*k,-.95),(.17+.02*k,2.09+.035*k,.95)],.016,WOOD*.9,3,LOAD,5,5)
q,_,i=sphere((0,0,0),1.,8,12);v=q*(.15,.12,.15)+(-.42,1.80,.42);L.add(v,i,q[:,:2],lin(0x2b2724),7,LOAD,flip=np.array((-.42,1.80,.42)));loads.append(L)
L=G()                                                            # 4: the caravan master's riding camel: fleece, saddle bags with tassels, sword
q,_,i=sphere((0,0,0),1.,8,14);v=q*(.25,.07,.30)+(0,2.19,-.0);v[:,1]-=.5*v[:,0]**2;L.add(v,i,q[:,[2,0]]*1.2,lin(0xcdbb98),0,0,flip=np.array((0,2.05,0)))
for s in(1,-1):
    p=ring(0,1.0,2.05,26,1.5,.055);p[:,0]=np.abs(p[:,0])*s;v=np.array([(a+np.array((0,0,z)))for a in p for z in np.linspace(-.27,.27,16)]);fr=np.repeat(np.linspace(0,1,26),16);v=fall(v,(26,16),.95*np.clip(1-fr*4,0,1),off=lambda q:field(q)-.045,seed=4+s);L.add(v,grid(25,15),np.stack([np.tile(np.linspace(-1,1,16),26),np.repeat(np.linspace(0,2.4,26),16)],1),lin(0xa8402f),1,0,flip=np.array((0,1.4,0)),free=fr**1.4*.85)
    for k in range(0,16): b=v[25*16+k];tube(L,[b,b+(s*.01,-.09,0),b+(s*.0,-.22,.01)],[.005,.010,.013],[RED,OCHRE,INDIGO][k%3],8,0,7,free=(.87,.93,1.))
tube(L,[(.36,1.86,-.45),(.47,1.52,.02),(.52,1.30,.36)],[.022,.024,.014],HIDE,2,0,6,4);tube(L,[(.36,1.86,-.45),(.33,1.97,-.58)],[.014,.016],WOOD,3,0,6,4);loads.append(L)
out['loads']=[l.out() for l in loads];print('loads',[l.k for l in loads],[sum(len(q) for q in l.i) for l in loads])

# Feathers, skeleton weights and three detail levels -> <name>.json. python3 build.py hen|cock|chick
import numpy as np,json,base64,subprocess,sys,os
from scipy.spatial import cKDTree
from sculpt import sculpt,grad
NAME=sys.argv[1];M,O=sculpt(NAME);CH=NAME=='chick';CK=NAME=='cock';q=1 if not CH else .34;q=1.12 if CK else q;rng=np.random.default_rng(4)
norm=lambda a:a/(np.linalg.norm(a,axis=-1)[...,None]+1e-12);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x)-a)/(b-a),0,1))
FB,FW=O['body'][3],O['wing'][3]
NK=np.array([n[:3] for n in M['neck']]);TO=np.array(M['torso'])[:,:3];TH=np.array(M['thigh']);W_=M['wing'];HD=np.array(M['head']);s_=M['hs']
sh=[np.array(a) for a in M['shank']];sx=np.array((-1,1,1.))
wj=np.array((W_['c'][0]-.012*q,W_['c'][1]+W_['r'][1]*.45,W_['c'][2]-W_['r'][2]*.72))      # shoulder joint
leg=[np.array((TH[0,0],TH[0,1],TH[0,2])),sh[0],np.array((sh[1][0],.006*M['toe'],sh[1][2]))]
J=np.array([TO[2],NK[1],NK[2],NK[3],NK[4],HD+np.array((0,-.005,-.012))*s_,TO[-2],wj,wj*sx,*leg,*[a*sx for a in leg]]);NB=15
one=lambda n,b:np.eye(NB)[np.full(n,b)]
def neckS(p): # how far up the neck a point lies, 0..4, and its distance from the neck line
    best=np.full(len(p),9.);S=np.zeros(len(p))
    for i in range(4):
        u=NK[i+1]-NK[i];t=((p-NK[i])@u)/(u@u);t=np.clip(t,0,1);d=np.linalg.norm(p-NK[i]-t[:,None]*u,axis=1);k=d<best;best[k]=d[k];S[k]=i+t[k]
    return S,best
def wBody(p):
    S,_=neckS(p);x=np.interp(S,[.25,1.5,2.5,3.5,3.95],[0,1,2,3,4]);W=np.zeros((len(p),NB));i=np.minimum(x.astype(int),3);f=x-i;W[np.arange(len(p)),i]=1-f;W[np.arange(len(p)),i+1]+=f
    u=TO[-1]-TO[-3];tl=ss(.45,1.1,((p-TO[-3])@u)/(u@u))*(S<.2);W*=1-tl[:,None];W[:,6]+=tl
    for k,b in((1,9),(-1,12)):
        a,e=TH[0,:3]*(k,1,1),TH[2,:3]*(k,1,1);u=e-a;t=np.clip(((p-a)@u)/(u@u),0,1);d=np.linalg.norm(p-a-t[:,None]*u,axis=1)/np.interp(t,[0,.5,1],TH[:,3]);w=ss(.1,.62,((p-a)@u)/(u@u))*ss(1.7,1.05,d)*ss(0,.012*q,k*p[:,0])
        W*=1-w[:,None];W[:,b]+=w
    return W
def wLeg(p,k):
    b=9 if k>0 else 12;y=p[:,1];t=ss(.017*M['toe'],.008*M['toe'],y);W=np.zeros((len(p),NB));W[:,b+2]=t;W[:,b+1]=1-t;return W
def region(p,n): # which plumage: 0 hackle 1 breast 2 back 7 fluff 8 saddle 15 thigh
    S,_=neckS(p);y,z=p[:,1],p[:,2];r=np.full(len(p),1)
    if CH: r[:]=7;r[(np.abs(p[:,0])<.0055)&(n[:,1]>.2)]=2;r[(np.abs(np.abs(p[:,0])-.013)<.0028)&(n[:,1]>.1)&(z>-.012)]=2;return r
    r[(n[:,1]>.25)&(z>-.06*q)]=2;r[(n[:,1]>.05)&(z>.045*q)]=8;r[(n[:,1]<=.05)&(z>.030*q)]=7;r[(n[:,1]<-.35)&(z>-.02)]=7
    th=wBody(p);r[(th[:,9]+th[:,12])>.35]=15;r[S>(.35 if CK else .8)]=0;return r
def flow(p,n,wing):
    if wing: d=np.tile((0.,-.34,1.),(len(p),1))
    else:
        S,_=neckS(p);u=np.stack([np.interp(S,[0,1,2,3,4],[(NK[max(i-1,0)]-NK[min(i+1,4)])[k] for i in range(5)]) for k in range(3)],1);u=norm(u)+np.array((0,0,.12));w=ss(.25,.9,S)[:,None]
        b=np.stack([p[:,0]*1.5,np.where(p[:,2]>.06*q,.25*np.sign(n[:,1]),-.28),np.ones(len(p))],1);th=wBody(p);t=(th[:,9]+th[:,12])[:,None];b=b*(1-t)+t*np.array((0,-1,.45));d=norm(b)*(1-w)+w*u
        if CK: sd=ss(.03,.08,p[:,2])[:,None]*(1-w)*(n[:,1:2]>-.1);d=d*(1-.8*sd)+sd*np.stack([1.4*np.sign(p[:,0]),-1.0+0*S,.55+0*S],1)*.8
    d=d-n*np.einsum('ij,ij->i',d,n)[:,None];return norm(d)
class Bag:
    def __init__(s): s.v=[];s.n=[];s.uv=[];s.r=[];s.w=[];s.a=[];s.i=[];s.k=0
    def add(s,v,n,uv,r,w,a,i): s.v.append(v);s.n.append(n);s.uv.append(uv);s.r.append(np.broadcast_to(r,len(v)));s.w.append(w);s.a.append(a);s.i.append(np.asarray(i)+s.k);s.k+=len(v)
    def mirror(s,o): # the other side of the animal
        P=[0,1,2,3,4,5,6,8,7,12,13,14,9,10,11]
        for v,n,uv,r,w,a in zip(o.v,o.n,o.uv,o.r,o.w,o.a): s.v.append(v*sx);s.n.append(n*sx);s.uv.append(uv);s.r.append(r);s.w.append(w[:,P]);s.a.append(a)
        for i in o.i: s.i.append(i[:,::-1]+s.k)
        s.k+=o.k
def sky(p,n): # open sky round a point, from the body and both wings
    a=np.ones(len(p));f=lambda x:np.minimum(FB(x),np.minimum(FW(x),FW(x*sx)))
    for h,w in((.010,.8),(.022,.7),(.045,.6)): h*=q;a-=w*.45*np.clip(h-np.maximum(f(p+n*h),0),0,h)/h
    return np.clip(a,.15,1)*(.72+.28*np.clip(.5+n[:,1],0,1))
def lay(B,F,p,n,t,L,W,reg,cell,rows,lift,wfn,curl=0.,order=0.): # a feather laid along the skin F from the root p
    N=len(p);L=np.broadcast_to(L,N);W=np.broadcast_to(W,N);lift=np.broadcast_to(lift,N)[:,None];us=np.linspace(0,1,rows);c=p.copy();nn=n.copy();tt=t.copy();C=[];NN=[];TT=[];sub=4
    for j,u in enumerate(us):
        if j:
            for _ in range(sub):
                c=c+tt*(L*(us[1]-us[0])/sub)[:,None];d=F(c);k=(np.abs(d)<.0065*q)[:,None];g=np.where(k,grad(F,c,.002*q),nn);nn=norm(nn*.35+g*.65);c=np.where(k,c-g*d[:,None],c);tt=norm(tt-nn*np.einsum('ij,ij->i',tt,nn)[:,None]+nn*curl*.05)
        C.append(c+nn*((.0004+order)*q+lift*q*u**.8));NN.append(nn);TT.append(tt)
    v=[];no=[];uv=[];ao=[]
    for j,u in enumerate(us):
        sd=norm(np.cross(TT[j],NN[j]))
        for e in(-1,1):
            x=C[j]+sd*(W*.5*e)[:,None];d=F(x);g=grad(F,x,.002*q);k=(d<.0004*q)&(d>-.008*q);x=np.where(k[:,None],x+g*(.0006*q-d)[:,None],x);v.append(x);no.append(norm(NN[j]+sd*e*.13+TT[j]*.08));uv.append(np.tile((cell+.5+e*.48,.01+u*.98),(N,1)));ao.append(sky(x,NN[j])*(.66+.34*u**.7))
    R=rows*2;v=np.stack(v,1).reshape(-1,3);no=np.stack(no,1).reshape(-1,3);uv=np.stack(uv,1).reshape(-1,2);ao=np.stack(ao,1).ravel();i=[]
    for j in range(rows-1): a=2*j;i+=[(a,a+1,a+2),(a+1,a+3,a+2)]
    i=(np.array(i)[None]+np.arange(N)[:,None,None]*R).reshape(-1,3);root=np.repeat(p,R,0);w=wfn(.5*root+.5*v);B.add(v,no,uv,np.repeat(np.broadcast_to(reg,N),R),w,ao,i)
def blade(B,root,dir0,side,L,W,reg,cell,rows,bend,bone,roll=.3): # a free feather: tail and sickles. bend: turn per length in the side plane
    d=norm(np.array(dir0,'f8'));c=np.array(root,'f8');us=np.linspace(0,1,rows);v=[];n=[];uv=[];ao=[];n0=norm(np.array(side,'f8'));sub=4
    for j,u in enumerate(us):
        if j:
            for k in range(sub):
                h=1/(rows-1)/sub;a=bend*h*(.35+1.3*(us[j-1]+k*h));cs,sn=np.cos(a),np.sin(a);d=np.array((d[0],d[1]*cs-d[2]*sn,d[1]*sn+d[2]*cs));c=c+d*L*h
        nn=norm(n0-d*(n0@d));sd=np.cross(d,nn);w=W*(.75+.25*np.sin(np.pi*min(1,u*1.1)))
        for e in(-1,1): v.append(c+sd*w*.5*e-nn*abs(e)*w*.10);n.append(norm(nn+sd*e*roll));uv.append((cell+.5+e*.48,.01+u*.98));ao.append(.55+.45*ss(0,.4,u))
    i=[];
    for j in range(rows-1): a=2*j;i+=[(a,a+1,a+2),(a+1,a+3,a+2)]
    B.add(np.array(v),np.array(n),np.array(uv),reg,one(2*rows,bone),np.array(ao),i)
def seeds(v,r): # evenly scattered points, r apart
    o=rng.permutation(len(v));t=cKDTree(v);dead=np.zeros(len(v),bool);out=[]
    for i in o:
        if dead[i]: continue
        out.append(i)
        dead[t.query_ball_point(v[i],r[i])]=True
    return np.array(out)
def simplify(v,f,n,target,tag):
    if len(f)<=target: return v,f,n,np.arange(len(v))
    t=f's_{NAME}_{tag}';v.astype('<f4').tofile(t+'v');f.astype('<u4').tofile(t+'i');(n*.2).astype('<f4').tofile(t+'n');subprocess.check_call(['node','simp.mjs',t,str(target*3)],stdout=subprocess.DEVNULL);I=np.fromfile(t+'o','<u4').reshape(-1,3);u,i=np.unique(I,return_inverse=True)
    return v[u],i.reshape(-1,3),n[u],u
# plumage by region: spacing, length, width, cell (0 round, 1 pointed, 2 vane, 3 down), lift
PL={0:(.0085,.034,.0105,1,.0035),1:(.0112,.032,.0185,0,.0028),2:(.0108,.032,.0175,0,.0028),7:(.0140,.036,.0270,3,.0060),8:(.0105,.036,.0170,0,.0032),15:(.0100,.025,.0170,3,.0030)}
if CK: PL.update({0:(.0088,.060,.0100,1,.0050),8:(.0088,.066,.0095,1,.0045)})
if CH: PL={r:(.0102,.031,.0170,3,.0130) for r in(2,7)}
def skin(B,part,target,tag,reg,wfn,kind=0): v,f,n,F=O[part][:4];x,i,nn,u=simplify(v,f,n,target,tag);B.add(x,nn,np.tile((8.5,.5),(len(x),1)),reg[u] if np.ndim(reg) else reg,wfn(x),sky(x-nn*.0,nn)*.9 if part!='head' else np.clip(sky(x,nn)*1.25,.3,1),i)
def make(l): # detail level: 0 near, 1 middle, 2 far
    B=Bag();HB=Bag();v,f,n,_=O['body'];rg=region(v+(0 if CH else rng.normal(0,.0035*q,v.shape)),n)
    skin(B,'body',((1500,560,230) if not CH else (700,260,150))[l],f'b{l}',rg,wBody)
    hv,hf,hn,_,hc=O['head'];wh=lambda p:one(len(p),4)
    def whead(x): y=(x-HD)/s_;j=(y[:,2]<-.0165)&(y[:,1]<-.0049+-.10*(y[:,2]+.019));W=one(len(x),4);W[j]=one(1,5);return W
    if CH: hc=np.where(hc==9,7,hc)
    skin(B,'head',(2600,460,110)[l] if not CH else(600,110,60)[l],f'h{l}',hc,whead)
    c,r=O['eye'];H=Bag() # right half of everything that comes in pairs
    if l<2:
        m,k=((7,14) if not CH else (5,10)) if not l else (3,6);T,P=np.meshgrid(np.linspace(0,np.pi*.62,m),np.linspace(0,2*np.pi,k+1),indexing='ij');d=np.stack([np.cos(T),np.sin(T)*np.cos(P),np.sin(T)*np.sin(P)],-1).reshape(-1,3);i=[]
        for a in range(m-1):
            for b in range(k): z=a*(k+1)+b;i+=[(z,z+1,z+k+1),(z+1,z+k+2,z+k+1)]
        H.add(c-np.array((.0006*s_,0,0))+d*r*.98,d,np.stack([np.full(len(d),7.5),T.ravel()/np.pi],1),13,one(len(d),4),np.ones(len(d)),i)
    lv,lf,ln,_,lc=O['leg'];x,i,nn,u=simplify(lv,lf,ln,(900,200,56)[l] if not CH else(360,70,40)[l],f'l{l}');H.add(x,nn,np.tile((8.5,.5),(len(x),1)),lc[u],wLeg(x,1),np.clip(.55+.45*ss(0,.012*M['toe'],x[:,1])+.2*nn[:,1],.3,1),i)
    wv,wf,wn,_=O['wing'];w7=lambda p:one(len(p),7);wx,wi,wnn,u=simplify(wv,wf,wn,(260,140,44)[l],f'w{l}');wr=lambda p:np.where(p[:,1]<W_['c'][1]-W_['r'][1]*.25-.22*(p[:,2]-W_['c'][2]),5,3);H.add(wx,wnn,np.tile((8.5,.5),(len(wx),1)),wr(wx) if not CH else 3,w7(wx),sky(wx,wnn)*.9,wi)
    if l<2:
        g=(1,(1.95,2.7)[CH])[l];rows=(3,2)[l]
        # body feathers
        lim=np.array([PL[r][0] for r in rg])*q*g;S,_=neckS(v);up=ss(2.2,4,S);lim*=1-.52*up
        ok=~((S>3.3)&(v[:,2]<HD[2]+(.0005 if not CH else -.008)*s_));ok&=~((rg==15)&(v[:,1]<TH[2,1]+.004*q))
        if CH: e=np.abs(v)-np.abs(c);ok&=np.linalg.norm(e,axis=1)>.0036;ok&=~((np.abs(e[:,1])<.0030)&(e[:,2]>-.011)&(e[:,2]<.002));O_=None
        hid=(FW(np.abs(v)*np.array((1,1,1)))<-.002*q);ok&=~hid;w=np.flatnonzero(ok);sd=w[seeds(v[w],lim[w])]
        for r in np.unique(rg[sd]):
            k=sd[rg[sd]==r];sp,L,W,cell,lift=PL[r];j=rng.uniform(.78,1.22,len(k));u=up[k];Lk=L*q*g**(.75 if cell!=1 else .2)*j*(1-.62*u*(r==0 or CH)) if not CH else L*q*g**.75*j*(1-.3*u);Wk=W*q*g*(1-.3*u)*rng.uniform(.9,1.1,len(k));t=flow(v[k],n[k],False);t=norm(t+np.cross(n[k],t)*rng.normal(0,.09,len(k))[:,None])
            lay(B,FB,v[k]-n[k]*.0006*q,n[k],t,Lk,Wk,r,cell,rows+(1 if(CK and r in(0,8) and not l) else 0),lift*(1-.6*u) if not CH else lift*.7,wBody)
        # the folded wing: small coverts, then the bar, then the long quills underneath
        cy,cz=W_['c'][1:];ry,rz=W_['r'][1:];ol=wn[:,0]>.15
        if CH: k=np.flatnonzero(ol);k=k[seeds(wv[k],np.full(len(k),.0030*g))];lay(H,FW,wv[k],wn[k],flow(wv[k],wn[k],True),.0085*g,.0062*g,3,3,rows,.002/q,w7)
        else:
            def quill(z0,y0,L,W,down,reg,od):
                P=np.array([[cz+z0*rz,cy+y0*ry]]);k=np.argmin((wv[:,2]-P[0,0])**2+(wv[:,1]-P[0,1])**2+(wn[:,0]<.2)*1.);p=wv[k:k+1];nn=wn[k:k+1];t=np.array([[0.,-down,1.]]);t=norm(t-nn*(t@nn.T));lay(H,FW,p,nn,t,L*q,W*q,reg,2,(5,3)[l],.0015,w7,0,od)
            n1=(9,5)[l]
            for a in range(n1): e=a/(n1-1);quill(.30+.42*e,-.62+.62*e,.088-.018*e,.0190*g**.7,.30-.05*e,5,.0004+.0007*a*g)   # primaries, the lowest first
            for a in range(n1): e=a/(n1-1);quill(-.42+.95*e,-.50+.62*e,.074-.012*e,.0215*g**.7,.34,5,.0016+.0007*a*g)
            yy=(wv[:,1]-cy)/ry+.22*(wv[:,2]-cz)/rz;bar=ol&(yy>-.42)&(yy<-.05)&(wv[:,2]<cz+.55*rz);bow=ol&(yy>=-.05)
            for z,r,sp,L,W,od in((bar,4,.0098,.032,.0170,.0042),(bow,3,.0088,.027,.0150,.0050)):
                k=np.flatnonzero(z);k=k[seeds(wv[k],np.full(len(k),sp*q*g))];lay(H,FW,wv[k],wn[k],flow(wv[k],wn[k],True),L*q*g**.7,W*q*g,r,0,rows,.0030,w7,0,od*.55)
            # the tail: a tent of quills, coverts at its root; the cock's sickles arch over it
            b=TO[5]+np.array((0,-.004,-.010))*q;nt=(10,6)[l]
            for a in range(nt):
                e=a/(nt-1);an=np.radians(20+(58 if CK else 50)*e);o=.013*(1-e)+.0015;blade(H,b+np.array((o*.7,.010*e,-.006*e))*q,(.30*(1-e)+.02,np.sin(an),np.cos(an)),(1,.22,-.1),(.098+.016*e)*q*(1.08 if CK else 1),.024*q*g**.5,6,2,(5,3)[l],-.12,6)
            for a in range((9,5)[l]): e=a/(8,4)[l];an=np.radians(8+64*e);blade(H,b+np.array((.012*(1-.5*e),-.002+.012*e,-.014))*q,(.36*(1-e)+.05,np.sin(an),np.cos(an)),(1,.35,-.1),.052*q,.021*q*g**.5,6 if CK else 8,0,3,-.1,6)
            if CK:
                nn_=(11,6)[l]
                for a in range(nn_): e=a/(nn_-1);an=np.radians(30+48*e);blade(H,b+np.array((.011*(1-.6*e),.004+.014*e,-.004))*q,(.24*(1-e)+.04,np.sin(an),np.cos(an)),(1,.15,0),(.125+.115*e**1.5)*q,.0165*q*g**.85,6,2,(8,6)[l],2.0+.7*e,6,.45)
    else: # far away the tail is a few broad blades
        if not CH:
            b=TO[5]+np.array((0,-.004,-.010))*q
            for a in(0,.5,1): an=np.radians(24+52*a);blade(H,b,(.12*(1-a)+.03,np.sin(an),np.cos(an)),(1,.2,-.1),.105*q,.050*q,6,2,2,0,6)
            if CK:
                for a in(.5,1): an=np.radians(40+38*a);blade(H,b,(.08,np.sin(an),np.cos(an)),(1,.15,0),.20*q,.034*q,6,2,5,2.4,6)
    B.add(np.vstack(H.v),np.vstack(H.n),np.vstack(H.uv),np.concatenate(H.r),np.vstack(H.w),np.concatenate(H.a),np.vstack(H.i));B.mirror(H);return B
b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode();SC=60000 if not CH else 300000
def pack(B):
    v,n,uv,r,w,a,i=np.vstack(B.v),np.vstack(B.n),np.vstack(B.uv),np.concatenate(B.r),np.vstack(B.w),np.concatenate(B.a),np.vstack(B.i)
    o=np.argsort(-w,1)[:,:4];ww=np.take_along_axis(w,o,1);ww/=ww.sum(1)[:,None];k=np.round(ww*255).astype(int);k[:,0]+=255-k.sum(1);assert len(v)<65536 and np.abs(v).max()*SC<32767*2
    cell=np.floor(uv[:,0]);U=np.stack([(uv[:,0]-cell)*255,uv[:,1]*255,cell,r],1)
    return dict(n=len(v),t=len(i),p=b64(np.round((v-np.array((0,.25 if not CH else .05,0)))*SC).astype('<i2')),m=b64(np.round(np.hstack([norm(n),np.clip(a,0,1)[:,None]])*127).astype('i1')),u=b64(np.round(U).astype('u1')),b=b64(o.astype('u1')),w=b64(k.astype('u1')),i=b64(i.astype('<u2')))
L=[pack(make(l)) for l in range(3)];print(NAME,[(a['n'],a['t']) for a in L])
json.dump(dict(scale=SC,y0=.25 if not CH else .05,joints=J.round(5).tolist(),neck=NK.tolist(),lods=L),open(NAME+'.json','w'),separators=(',',':'));print(os.path.getsize(NAME+'.json'))

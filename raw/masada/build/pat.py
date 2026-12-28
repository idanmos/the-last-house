# The two wall patterns: field stones laid in courses with chips between them (13), and white stucco cut to look like drafted blocks (14).
# Writes pat.json (the stones, for baked.js to lay as geometry near the player) and the pictures of the very same stones for further off.
import numpy as np,cv2,json,base64
A='/mnt/project-files/game/assets/'
L=open(A+'street/tex.txt').read().split('\n'); dec=lambda s:cv2.imdecode(np.frombuffer(base64.b64decode(s),'u1'),1)[...,::-1].astype('f4')/255
W,H=8.,4.; S=1024; R=np.random.default_rng(73)
def warp(P,k):      # nothing was laid with a ruler: the whole pattern swims a little, and still meets itself at the edges
    x,y=P[...,0]/W*2*np.pi,P[...,1]/H*2*np.pi; return P+k*np.stack([np.sin(3*y+1.)+.7*np.sin(5*y+2*x),np.sin(2*x+.6)+.8*np.sin(5*x+y)+.5*np.sin(11*x+2*y)],-1)
def quad(x,y,w,h,j,k): q=np.array([[x,y],[x+w,y],[x+w,y+h],[x,y+h]]); m=min(w,h); return warp(q+(R.random((4,2))*j*m)*np.array([[1,1],[-1,1],[-1,-1],[1,-1]]),k).ravel()
def rubble():
    out=[]; hs=[]
    while sum(hs)<H-.2: hs.append(.15+R.random()*.23)
    hs=np.array(hs)*H/sum(hs); y=0
    for h in hs:
        ws=[]
        while sum(ws)<W-.3: ws.append(h*(.85+R.random()**1.4*2.1))
        ws=np.array(ws)*W/sum(ws); x=0
        for w in ws:
            t=.84+R.random()*.28; c=np.array([1,.97+R.random()*.025,.915+R.random()*.05])*t
            if R.random()<.05: c*=np.array([1.02,.95,.86])
            f=R.random()
            if h>.22 and f<.34:
                k=.6+R.random()*.14; out.append([*quad(x,y,w,h*k,.07,.012),.02+R.random()*.03,*c]); m=max(2,int(w/.15)); q=np.r_[0,np.sort((np.arange(1,m)+R.random(m-1)*.6-.3)/m),1]
                for a,b in zip(q[:-1],q[1:]): out.append([*quad(x+a*w,y+h*k,(b-a)*w,h*(1-k),.12,.012),.006+R.random()*.02,*(c*(.84+R.random()*.24))])
            elif h>.24 and f<.5 and w<h*1.8:      # two thin ones over each other
                k=.42+R.random()*.16; out.append([*quad(x,y,w,h*k,.09,.012),.012+R.random()*.03,*c]); out.append([*quad(x,y+h*k,w,h*(1-k),.09,.012),.012+R.random()*.03,*(c*(.9+R.random()*.2))])
            else: out.append([*quad(x,y,w,h,.08,.012),.014+R.random()*.034,*c])
            x+=w
        y+=h
    return np.array(out)
def stucco():
    out=[]; hh=H/8; ww=W/8
    for j in range(8):
        for i in range(8): out.append([*quad(((i+.5*(j%2))*ww),j*hh,ww,hh,.0,0),.013,*(np.array([1,.99,.965])*(.965+R.random()*.07))])
    return np.array(out)
def draw(P,lay,gap,joint,round_):
    src=dec(L[lay]); n0=dec(L[10+lay]); s=src.shape[0]; Q=2; yy,xx=np.mgrid[0:S,0:S]; X=(xx+.5)/S*W; Y=(yy+.5)/S*H; u=(X*s/2.).astype(int)%s; v=(Y*s/2.).astype(int)%s; D=src[v,u]; N=n0[v,u].copy()
    # drawn 128 pixels to the metre with a margin, then squeezed into the square picture
    k=256; M=k; w_,h_=int(W*k),int(H*k); T=np.ones((h_,w_,3),'f4')*joint; Z=np.zeros((h_,w_),'f4')
    for r in P:
        q=r[:8].reshape(4,2)
        for ox in(-W,0,W):
            for oy in(-H,0,H):
                p=(q+[ox,oy])*k; a=np.floor(p.min(0)).astype(int)-2; b=np.ceil(p.max(0)).astype(int)+2
                if b[0]<=0 or b[1]<=0 or a[0]>=w_ or a[1]>=h_: continue
                m=np.zeros((b[1]-a[1],b[0]-a[0]),'u1'); cv2.fillPoly(m,[np.round(p-a).astype(int)],1); e=cv2.distanceTransform(m,cv2.DIST_L2,5)/k; e=cv2.GaussianBlur(e,(0,0),2.2); m=np.clip((e-gap)/round_,0,1); i0,j0,i1,j1=max(a[0],0),max(a[1],0),min(b[0],w_),min(b[1],h_); m=m[j0-a[1]:j1-a[1],i0-a[0]:i1-a[0]]; g=np.clip(m*2.2,0,1)[...,None]
                T[j0:j1,i0:i1]=T[j0:j1,i0:i1]*(1-g)+r[9:]*g; Z[j0:j1,i0:i1]=np.maximum(Z[j0:j1,i0:i1],np.sqrt(np.clip(1-(1-m)**2,0,1))*r[8])
    T=cv2.resize(T,(S,S),interpolation=cv2.INTER_AREA); Z=cv2.resize(Z,(S,S),interpolation=cv2.INTER_AREA)
    dx=(np.roll(Z,-1,1)-np.roll(Z,1,1))/(2*W/S); dy=(np.roll(Z,-1,0)-np.roll(Z,1,0))/(2*H/S); N[...,0]=np.clip(N[...,0]-dx*.4,0,1); N[...,1]=np.clip(N[...,1]-dy*.4,0,1); return np.clip(D*T,0,1),N
r,t=rubble(),stucco(); print(len(r),len(t))
D1,N1=draw(r,2,.005,np.array([.5,.45,.37]),.028); D2,N2=draw(t,3,.02,.88,.012)
enc=lambda im,q:base64.b64encode(cv2.imencode('.webp',(im[...,::-1]*255).round().astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,q])[1].tobytes()).decode()
json.dump(dict(w=W,h=H,p=[np.round(q,3).tolist() for q in(r,t)]),open('pat/pat.json','w'),separators=(',',':'))
K=open(A+'baked/rock.txt').read().split('\n'); print(len(K),[len(k) for k in K])
K=K[:4]+[enc(D1,82),enc(D2,80),enc(N1,86),enc(N2,82),open('pat/pat.json').read()]; open('pat/rock.txt','w').write('\n'.join(K)); print([len(k) for k in K])
cv2.imwrite('pat/v.jpg',(np.hstack([D1,N1,D2])[::1,:,::-1]*255))

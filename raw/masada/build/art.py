# Paints the picture sheet of the site (floors of stone cubes, floors of cut stone, wall paintings) -> art.webp (2048) and art5.webp (1024 for phones)
import numpy as np, cv2
from arch import fbm
W=2048; S=np.zeros((W,W,3),'f4'); rng=np.random.default_rng(8)
RECT={}   # name -> u0,v0,u1,v1
def put(n,x,y,im): h,w=im.shape[:2]; S[y:y+h,x:x+w]=im; e=1.5; RECT[n]=((x+e)/W,(y+e)/W,(x+w-e)/W,(y+h-e)/W)
BL,WH,RED,OCH,GRN,BRN,PNK=[np.array(q,'f4')/255 for q in((44,42,42),(226,219,202),(140,58,44),(196,152,86),(92,108,84),(108,72,52),(196,148,128))]
def cubes(col,n):         # col = picture (float), n = stone cubes along a side; every cube one colour with thin joints
    N=col.shape[0]; H=col.shape[1]; k=N/n; y,x=np.mgrid[0:N,0:H].astype('f4'); wob=(fbm(x/k*.23,y/k*.23,0,1,2,3)-.5)*1.1; gx,gy=x/k+wob,y/k+wob.T if N==H else y/k; i,j=np.floor(gx),np.floor(gy); fx,fy=gx-i,gy-j
    cx=np.clip((i+.5)*k,0,H-1).astype(int); cy=np.clip((j+.5)*k,0,N-1).astype(int); c=col[cy,cx]; r=np.sin(i*12.9898+j*78.233)*43758.5453; r=r-np.floor(r); c=c*(.86+.26*r[...,None]); g=np.clip(np.minimum(np.minimum(fx,1-fx),np.minimum(fy,1-fy))*k/1.1,0,1)[...,None]; return c*g+np.array([.52,.47,.4])*(1-g)
def poly(im,p,c): cv2.fillPoly(im,[np.round(np.asarray(p)*16).astype(np.int32)],[float(v) for v in c],lineType=cv2.LINE_AA,shift=4)
def circ(im,x,y,r,c,t=-1): cv2.circle(im,(int(x*16),int(y*16)),int(r*16),[float(v) for v in c],t,cv2.LINE_AA,4)
# --- the mosaic of the Western Palace: circles cut into petals in the middle, round it bands with a wave, a guilloche and a border of fruit and leaves
def western(N=1024):
    im=np.ones((N,N,3),'f4')*WH; q=N/1024; m=N/2
    def band(a,b,c): im[int(a*q):int(N-a*q),int(a*q):int(N-a*q)]=c; im[int(b*q):int(N-b*q),int(b*q):int(N-b*q)]=WH
    band(14,30,BL); band(40,46,RED)
    # wave band
    for side in range(4):
        L=im.copy(); 
        for t in np.arange(70,960,38):
            x,y=t*q,72*q; poly(L,[(x,y+16*q),(x+38*q,y+16*q),(x+30*q,y-2*q),(x+18*q,y-13*q),(x+8*q,y-8*q),(x+16*q,y-2*q),(x+14*q,y+6*q)],BL)
        im=np.rot90(L).copy()
    band(100,106,RED)
    # border with leaves and fruit: pomegranate, vine leaf, fig leaf
    for side in range(4):
        L=im.copy(); y=168*q
        for k,x in enumerate(np.linspace(170,854,7)*q):
            kind=(k+side)%3
            pts=np.linspace(0,2*np.pi,120)
            if kind==0: circ(L,x,y+6*q,27*q,RED); circ(L,x-7*q,y,10*q,PNK); poly(L,[(x-11*q,y-18*q),(x-15*q,y-38*q),(x-5*q,y-29*q),(x,y-40*q),(x+5*q,y-29*q),(x+15*q,y-38*q),(x+11*q,y-18*q)],BRN)
            else:
                r=(30+(9 if kind==1 else 15)*np.cos(5*pts))*q*(1+.12*np.cos(15*pts)*(kind==1)); poly(L,np.stack([x+r*np.sin(pts),y-r*np.cos(pts)],1),GRN if kind==1 else OCH)
                for a in np.linspace(0,2*np.pi,6)[:-1]: cv2.line(L,(int(x),int(y+8*q)),(int(x+27*q*np.sin(a)),int(y-27*q*np.cos(a))),[float(v) for v in WH],max(1,int(2*q)),cv2.LINE_AA)
            if k<6: x2=x+57*q; circ(L,x2,y,9*q,GRN); circ(L,x2,y,4*q,WH); cv2.ellipse(L,(int(x2),int(y+18*q)),(int(22*q),int(9*q)),0,180,360,[float(v) for v in BRN],max(1,int(3*q)),cv2.LINE_AA)
        im=np.rot90(L).copy()
    band(236,244,RED)
    # guilloche
    for side in range(4):
        L=im.copy()
        for t in np.arange(262,764,40):
            for c_,dy,cc in((RED,0,OCH),): circ(L,(t+20)*q,272*q,19*q,BL,int(3*q) or 1); circ(L,(t+20)*q,272*q,14*q,c_ if int(t/40)%2 else GRN,int(5*q) or 1); circ(L,(t+20)*q,272*q,5*q,cc)
        im=np.rot90(L).copy()
    band(302,310,BL)
    y,x=np.mgrid[0:N,0:N].astype('f4'); x=(x-m)/q; y=(y-m)/q; r=np.hypot(x,y); R=178; box=(np.abs(x)<200)&(np.abs(y)<200); R2=66; cnt=np.zeros((N,N),int); line=np.zeros((N,N),bool)
    for i in range(-4,5):
        for j in range(-5,6):
            cx,cy=(i+(j%2)*.5)*R2,j*R2*.866; d=np.hypot(x-cx,y-cy); cnt+=d<R2; line|=np.abs(d-R2)<2.6
    pet=(cnt>=4); inn=r<R; im[inn&pet]=RED; im[inn&~pet&(cnt<=3)]=WH; im[inn&line]=BL; im[(r>R)&(r<R+9)]=BL; im[(r>R+9)&(r<R+15)]=WH; im[(r>R+15)&(r<R+20)]=RED
    a=np.arctan2(y,x)
    for sx in(-1,1):
        for sy in(-1,1): d=np.hypot(x-sx*172,y-sy*172); th=np.arctan2(y-sy*172,x-sx*172); im[d<24+7*np.cos(4*th)]=GRN; im[d<8]=OCH
    return cubes(im,190)
def honey(N=512):         # black outlined six-sided cells on white, as on the upper terrace of the Northern Palace
    y,x=np.mgrid[0:N,0:N].astype('f4'); s=N/6/1.0; u=x/s; v=y/s*(2/np.sqrt(3))*(np.sqrt(3)/2)*1.1547*.9998; best=np.full((N,N),9.); b2=best.copy()
    for i in range(-1,8):
        for j in range(-1,9):
            cx,cy=i+(j%2)*.5,j*.8571; d=np.hypot(u-cx,(v/1.1547)-cy); b2=np.where(d<best,best,np.minimum(b2,d)); best=np.minimum(best,d)
    im=np.where(((b2-best)<.11)[...,None],BL,WH); return cubes(im.astype('f4'),104)
def border(N=512): # plain white floor inside black bands
    im=np.ones((N,N,3),'f4')*WH
    for a,b in((14,30),(40,46)): im[a:N-a,a:N-a]=BL; im[b:N-b,b:N-b]=WH
    return cubes(im,120)
def sectile(N=512):       # floor of cut stone: black and white triangles
    n=8; k=N/n; y,x=np.mgrid[0:N,0:N].astype('f4'); i,j=np.floor(x/k),np.floor(y/k); f,g=x/k-i,y/k-j; w=np.where((i+j)%2>0,f+g<1,f>g); r=np.sin(i*7.1+j*3.7+w*5)*.5+.5; im=np.where(w[...,None],np.array([.13,.12,.12]),np.array([.85,.8,.72])+0*r[...,None])*(.88+.2*r[...,None]); v=fbm(x/N,y/N,r*3,9,4,4)[...,None]; im=im*(.85+.3*v); e=np.minimum.reduce([f,1-f,g,1-g,np.abs(f+g-1)*.7+(((i+j)%2)==0)*9,np.abs(f-g)*.7+(((i+j)%2)>0)*9]); return np.where((e*k<1.6)[...,None],np.array([.5,.45,.38]),im).astype('f4')
def marble(h,w,base,vein,seed,k=5.):
    y,x=np.mgrid[0:h,0:w].astype('f4'); x/=h; y/=h; q=fbm(x,y,seed,k,4,seed); r=fbm(x+q*.7,y+q*.9,seed+3,k*1.6,4,seed+1); v=np.exp(-((r-.5)/.022)**2)*.8+np.exp(-((q-.47)/.012)**2)*.6; return base*(.8+.42*r[...,None])*(1-np.clip(v,0,1)[...,None]*.65)+vein*np.clip(v,0,1)[...,None]*.65
def panels(h=512,w=1024,cols=((RED,WH),(GRN,WH),(OCH,RED),(RED,OCH)),seed=1,dado=True):     # painted plaster that imitates sheets of marble: dark foot, framed panels, white moulding on top
    im=np.ones((h,w,3),'f4')*np.array([.86,.81,.7]); d=int(h*.2) if dado else 0; n=len(cols)*1; pw=w//n
    if d: im[h-d:]=marble(d,w,np.array([.2,.17,.16]),np.array([.5,.42,.36]),seed); im[h-d-5:h-d]=[.55,.2,.14]
    for i,(b,v) in enumerate(cols):
        x0,x1,y0,y1=i*pw+10,(i+1)*pw-10,int(h*.13),h-d-22; im[y0:y1,x0:x1]=[.16,.13,.12]; im[y0+5:y1-5,x0+5:x1-5]=[.88,.82,.7]; im[y0+11:y1-11,x0+11:x1-11]=marble(y1-y0-22,x1-x0-22,b*1.05,v,seed+i*3+2)
    im[:int(h*.045)]=[.9,.86,.76]; im[int(h*.045):int(h*.06)]=[.5,.44,.36]; im[int(h*.06):int(h*.075)]=[.94,.9,.8]; im[int(h*.1):int(h*.112)]=[.52,.2,.14]
    y,x=np.mgrid[0:h,0:w].astype('f4'); return im*(.86+.24*fbm(x/h,y/h,seed,4,4,seed+9)[...,None])
def stucco(N=512):        # white plaster worked to look like dressed blocks with drafted edges
    im=np.ones((N,N,3),'f4')*np.array([.9,.86,.77]); n=5; k=N/n
    for j in range(n):
        for i in range(-1,4):
            x0=(i+.5*(j%2))*N/3; x1=x0+N/3; y0,y1=j*k,(j+1)*k
            for e,c_ in((0,.62),(3,.97),(12,.74),(15,1.02)): X0,X1=int(max(0,x0+e)),int(min(N,x1-e)); im[int(y0+e):int(y1-e),X0:max(X0,X1)]=np.array([.9,.86,.77])*c_
            X0,X1=int(max(0,x0+12)),int(min(N,x1-12)); im[int(y1-15):int(y1-12),X0:max(X0,X1)]=[.98,.95,.87]
    y,x=np.mgrid[0:N,0:N].astype('f4'); return im*(.86+.24*fbm(x/N,y/N,0,6,4,2)[...,None])
put('western',0,0,western()); put('honey',1024,0,honey()); put('border',1536,0,border()); put('sectile',1024,512,sectile()); put('stucco',1536,512,stucco())
put('fresco',0,1024,panels()); put('fresco2',1024,1024,panels(cols=((GRN,OCH),(RED,WH),(np.array([.26,.3,.34]),WH),(RED,PNK)),seed=21))
put('bath',0,1536,panels(cols=((OCH,WH),(RED,WH),(GRN,WH),(PNK,RED)),seed=41)); put('pink',1024,1536,(lambda a:np.where(a.mean(-1,keepdims=True)<.35,a,a*np.array([1.,.78,.68])))(sectile()))
y,x=np.mgrid[0:512,0:512].astype('f4'); put('plain',1536,1536,(np.ones((512,512,3))*WH*(.86+.2*fbm(x/512,y/512,0,5,4,6)[...,None])).astype('f4'))
if __name__=='__main__':
    im=(S.clip(0,1)*255).astype('u1')[...,::-1]; cv2.imwrite('art.webp',im,[cv2.IMWRITE_WEBP_QUALITY,82]); cv2.imwrite('art5.webp',cv2.resize(im,(1024,1024),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,82]); cv2.imwrite('art_view.jpg',cv2.resize(im,(1200,1200),interpolation=cv2.INTER_AREA)); import os,json; json.dump(RECT,open('rect.json','w')); print(os.path.getsize('art.webp')>>10,os.path.getsize('art5.webp')>>10)

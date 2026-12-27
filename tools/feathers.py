# The feathers of the vulture (game/bird.js), painted from nothing: grey, so that the model gives each its colour; the edge is cut by alpha.
# Sheet 1024 x 1024: top row four cells of 256 x 512 (body feather, covert with a pale edge, plume of the ruff, down); below, two flight feathers lying down, 1024 x 256 each.
from PIL import Image, ImageFilter
import numpy as np
rng=np.random.default_rng(3); K=2
def n1(x,seed,f): # smooth noise along one line
    r=np.random.default_rng(seed).random(4096); q=x*f; i=np.floor(q).astype(int); u=q-i; u=u*u*(3-2*u); return r[i%4096]*(1-u)+r[(i+1)%4096]*u
def feather(w,h,prof,shaft=.5,barb=.55,edge=0.,dark=.0,split=.5,seed=1,fluff=0.,tipfade=0.):
    W,H=w*K,h*K; y,x=np.mgrid[0:H,0:W]; t=1-(y+.5)/H; s=(x+.5)/W*2-1; c=(shaft*2-1)*(1-t*.6); d=s-c; side=np.where(d<0,-1,1); room=np.where(d<0,1+c,1-c); a=np.abs(d)/room # a: 0 at the shaft, 1 at the edge of the cell
    p=prof(t,side); lay=t-barb*a*.35*(1-.5*t)+(side>0)*13.7 # barbs run from the shaft outwards and towards the tip
    q=lay+side*.0; fine=n1(q+5,seed,170)*.5+n1(q+5,seed+20,64)*.3+n1(q+5,seed+40,420)*.2
    cut=n1(q+9,seed+60,26); gap=np.clip((cut-.80)/.05,0,1)*split*np.clip((a/p-.45)/.4,0,1)
    rag=(n1(q+3,seed+80,90)-.5)*(.10+fluff)+(n1(q+3,seed+90,300)-.5)*(.05+fluff*.8)
    e=p*(1+rag)*(1-gap*.75)-a; al=np.clip(e*W*.35,0,1)
    g=.66+.34*fine; e2=np.clip(a/np.maximum(p,.02),0,1); g*=1-dark*(1-np.clip((e2-.42)/.42,0,1))*(1-np.clip((t-.80)/.12,0,1)) # a dark heart
    g+=edge*np.clip((np.maximum(e2,(t-.80)/.18)-.62)/.3,0,1)
    g*=np.where(d<0,1.0,.93); sh=np.exp(-(np.abs(d)*W/2/(2.6*K*(1.15-t)+.8))**2); g=g*(1-sh*.55)+sh*.55*(.95 if dark<.3 else .8)
    g*=.80+.20*np.clip(t/.35,0,1); al*=np.clip(1-(1-np.clip((1-t)/max(tipfade,1e-3),0,1)),0,1) if tipfade else 1
    return np.clip(g,0,1.0),al
def ell(t0,wmax,pw=2.2,base=.10): # broad, round at the tip
    def f(t,side):
        up=np.clip((t-t0)/(1-t0),0,1); lo=np.clip(t/t0,0,1); return np.where(t>t0,wmax*np.clip(1-up**pw,0,1)**.5,wmax*(base+(1-base)*np.sin(lo*np.pi/2)**.8))
    return f
def flight(lead,trail,cutin): # narrow vane in front, broad behind; the long fingers are cut in towards the tip
    def f(t,side):
        tip=np.clip(1-np.clip((t-.90)/.10,0,1)**2.2,0,1)**.5; root=np.clip(t/.10,0,1)**.7; n=1-cutin*np.clip((t-.42)/.10,0,1); return np.where(side<0,lead*(1-.25*cutin*np.clip((t-.5)/.1,0,1)),trail*n)*tip*root
    return f
G=np.zeros((1024*K,1024*K)); A=np.zeros_like(G)
def put(c,x,y,turn=False):
    g,a=c
    if turn: g=np.rot90(g,-1); a=np.rot90(a,-1) # the tip to the right
    G[y*K:y*K+g.shape[0],x*K:x*K+g.shape[1]]=g; A[y*K:y*K+a.shape[0],x*K:x*K+a.shape[1]]=a
put(feather(256,512,ell(.55,.90),dark=.18,edge=.05,split=.6,seed=11,fluff=.05),0,0)
put(feather(256,512,ell(.60,.92,2.6),dark=.34,edge=.30,split=.35,seed=23),256,0)
put(feather(256,512,lambda t,s:.62*np.clip(t/.25,0,1)**.6*np.clip(1-t,0,1)**.62*(1+.0*s),dark=.10,edge=.15,split=.8,seed=37,fluff=.10),512,0)
# down: opaque, soft, running one way
y,x=np.mgrid[0:512*K,0:256*K]/(1.0*K); v=np.zeros(x.shape)
for f,a in ((70,.25),(150,.4),(256,.35)): 
    im=Image.fromarray((rng.random((int(f*1.0),f))*255).astype('uint8')).resize((256*K,512*K),Image.BICUBIC); v+=a*np.asarray(im)/255
G[0:512*K,768*K:1024*K]=.86+.42*(v-.5); A[0:512*K,768*K:1024*K]=1
put(feather(256,1024,flight(.62,.92,.52),shaft=.36,dark=.10,split=.35,seed=51),0,512,True)
put(feather(256,1024,flight(.72,.94,.0),shaft=.42,dark=.12,edge=.10,split=.45,seed=67),0,768,True)
g=Image.fromarray((np.clip(G,0,1)*255).astype('uint8')).resize((1024,1024),Image.LANCZOS); a=Image.fromarray((np.clip(A,0,1)*255).astype('uint8')).resize((1024,1024),Image.LANCZOS)
# the colour goes on under the cut edge, or small sizes would show a dark rim
gg=np.asarray(g).astype(float); aa=np.asarray(a).astype(float)/255; B=gg*aa; Wt=aa.copy(); out=gg.copy()
for r in (2,6,18,50):
    b=np.asarray(Image.fromarray(B.astype('float32')).filter(ImageFilter.GaussianBlur(r)) if False else Image.fromarray(np.clip(B,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float); w=np.asarray(Image.fromarray((Wt*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)/255; m=(aa<.6)&(w>.02)&(out*0+1>0)
    if r==2: done=aa>=.6
    m=m&~done; out[m]=(b/np.maximum(w,.02))[m]; done=done|m
c=Image.fromarray(np.clip(out,0,255).astype('uint8')); im=Image.merge('RGBA',(c,c,c,a)); O='game/ui/feathers.webp'; im.save(O,quality=80,alpha_quality=80,exact=True)
import os; print(os.path.getsize(O)); W=Image.new('RGB',(1024,1024),(90,120,150)); W.paste(im,(0,0),im); W.save('feathers-preview.jpg',quality=85)

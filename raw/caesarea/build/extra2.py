# people of scene2.json put on the walking grid -> extra.json; seeds and a picture of where one can walk
import json,numpy as np
from PIL import Image
s=json.load(open('scene2.json')); w=np.load('../v2/walk.npz'); a=w['a'].astype(int); x0,z0,z=float(w['x0']),float(w['z0']),float(w['z']); J=['local','seller','sailor','soldier']; o=[]; lost=0; seen=set()
# a seller stands behind a counter, where nobody can walk: the floor height comes from the nearest free place, and rays tell whether the body has room
import sys; sys.path.insert(0,'../v2'); from embreex import rtcore_scene as rs; from embreex.mesh_construction import TriangleMesh; m=np.load('../v2/mesh.npz'); sc=rs.EmbreeScene(); F_=m['F'][m['far']<4]; P_=m['P'].astype('f4'); TriangleMesh(sc,P_[F_]); del F_,P_,m; base=float(w['base'])
def behind(x,zz,j,i):
    J_,I_=np.mgrid[max(j-6,0):j+7,max(i-6,0):i+7]; J_,I_=J_.ravel(),I_.ravel(); v=a[J_,I_]; k=(v>-32768)&(v<32767)
    if not k.any(): return None
    e=np.hypot(J_[k]-j,I_[k]-i); y=v[k][e.argmin()]/50+base; an=np.arange(8)*np.pi/4; o_=[]; d_=[]
    o_+= [[x,y+2.6,zz]]; d_+=[[0,-1,0]]; o_+=[[x,y+h,zz] for h in(.5,1.,1.5) for q in an]; d_+=[[np.cos(q),0,np.sin(q)] for h in(.5,1.,1.5) for q in an]
    R_=sc.run(np.array(o_,'f4'),np.array(d_,'f4'),query='INTERSECT',output=True); t=np.where(R_['primID']>=0,R_['tfar'],99); f=y+2.6-t[0]
    return f if abs(f-y)<.45 and t[1:].min()>.24 else None
QU=s['kit']['quay']
for x,zz,yaw,clip,job in s['people']:
    if np.hypot(x-QU[0],zz-QU[1])<4.5: continue      # nobody stands in the picture where the player arrives
    i,j=int((x-x0)/z),int((zz-z0)/z); q=(i//2,j//2)
    if not(0<=i<a.shape[1] and 0<=j<a.shape[0]) or q in seen or a[j,i]==-32768: lost+=1; continue
    y=a[j,i]/50 if a[j,i]<32767 else None
    if y is None:
        for dx,dz in((0,0),(.35,0),(-.35,0),(0,.35),(0,-.35),(.6,.6),(-.6,.6),(.6,-.6),(-.6,-.6),(.9,0),(-.9,0),(0,.9),(0,-.9)):
            y=behind(x+dx,zz+dz,j,i)
            if y is not None: x,zz,y=round(x+dx,2),round(zz+dz,2),y-base; break
        else: lost+=1; continue
    seen.add(q); o.append([x,round(float(y),2),zz,yaw,int(clip=='talk'),J.index(job)])
# lamps on stands against walls round the main places; the rest of the town was dark at night (a guess)
R=np.random.default_rng(3); lamps=[]; b=(a==32767); base=float(w['base']); near=np.zeros_like(b); near[2:-2,2:-2]=b[:-4,2:-2]|b[4:,2:-2]|b[2:-2,:-4]|b[2:-2,4:]; free=(~b)&(a>-32768)&near
for k,(x,zz) in s['kit'].items():
    if k in('mouth','seats','synagogue','lower') or 'gate_' in k[:5]: continue
    J_,I_=np.nonzero(free); d=np.hypot(x0+(I_+.5)*z-x,z0+(J_+.5)*z-zz); c=np.nonzero((d<60)&(d>4))[0]; R.shuffle(c); n=0
    for q in c:
        X,Z_=x0+(I_[q]+.5)*z,z0+(J_[q]+.5)*z
        if all((X-l[0])**2+(Z_-l[2])**2>20**2 for l in lamps): lamps.append([round(X,2),round(a[J_[q],I_[q]]/50+base,2),round(Z_,2)]); n+=1
        if n>=7: break
print(len(lamps),'lamps')
json.dump(dict(lamps=lamps,people=o),open('../v2/extra.json','w'),separators=(',',':')); print(len(o),'people stand,',lost,'left out')
im=np.zeros(a.shape+(3,),'u1'); im[a==32767]=(150,60,50); m=(a>-32768)&(a<32767); im[m]=np.stack([60+a[m]//5,150+a[m]//10,90+0*a[m]],1).clip(0,255); im[a==-32768]=(40,70,110); Image.fromarray(im).save('walk.png'); print(im.shape)
for k,(x,zz) in s['kit'].items():
    j,i=int((zz-z0)/z),int((x-x0)/z); v=a[j,i]; print(k,'BLOCKED' if v==32767 else 'none' if v==-32768 else v/50,end='; ')

# Bakes the people of the game from MakeHuman's CC0 base mesh, targets, skins and hair: shared bodies, seven heads, 23 bones, 4 face shapes.
import numpy as np, json, os, sys
from PIL import Image, ImageFilter
D=os.path.join(os.path.dirname(__file__),'../mh/x/usr/share/makehuman/data/'); O=os.path.dirname(os.path.abspath(__file__))+'/out/'; T=os.path.dirname(os.path.abspath(__file__))+'/tex/'
B=np.load(D+'3dobjs/base.npz',allow_pickle=True); TG=np.load(D+'targets.npz',allow_pickle=True)
co=B['coord'].astype(float); fv=B['fvert'].astype(int); fuv=B['fuvs'].astype(int); uv=B['texco'].astype(float); grp=B['group']
s=B['fgstr'].tobytes().decode(); ix=list(B['fgidx']); names=[s[i:(ix[k+1] if k+1<len(ix) else None)] for k,i in enumerate(ix)]
def tgt(name):
    d=np.zeros_like(co); n='targets/'+name; d[TG[n+'.index'].astype(int)]=TG[n+'.vector']*1e-3; return d
def macro(sex,age,muscle='averagemuscle',weight='averageweight',race=(.72,.16,.12)):
    d=np.zeros_like(co); o=np.clip((age-25)/65,0,1); 
    for a,w in (('young',1-o),('old',o)):
        if w==0: continue
        for r,rw in zip(('caucasian','african','asian'),race): d+=w*rw*tgt(f'macrodetails/{r}-{sex}-{a}')
        d+=w*tgt(f'macrodetails/universal-{sex}-{a}-{muscle}-{weight}')
        d+=w*.5*tgt(f'macrodetails/proportions/{sex}-{a}-{muscle}-{weight}-idealproportions')
    return d
R=json.load(open(D+'rigs/default.mhskel')); W=json.load(open(D+'rigs/default_weights.mhw'))['weights']
def jpos(c,b,end='head'): return c[R['joints'][R['bones'][b][end]]].mean(0)
# ---- 23 bones. Index 5..7 and 11..13 sit at +x, as in the old rig.
SK=[('root',None),('spine04',0),('spine02',1),('neck01',2),('head',3),('upperarm01.L',2),('lowerarm01.L',5),('wrist.L',6),('upperarm01.R',2),('lowerarm01.R',8),('wrist.R',9),
 ('upperleg01.L',0),('lowerleg01.L',11),('foot.L',12),('upperleg01.R',0),('lowerleg01.R',14),('foot.R',15),('finger3-1.L',7),('finger3-2.L',17),('finger1-2.L',7),('finger3-1.R',10),('finger3-2.R',20),('finger1-2.R',10)]
def bone_of(n):
    b,_,side=n.partition('.'); R_=side=='R'
    if b in('root','pelvis','spine05'): return 0
    if b in('spine04','spine03'): return 1
    if b in('spine02','spine01','breast','clavicle','shoulder01'): return 2
    if b.startswith('neck'): return 3
    if b.startswith('upperarm'): return 8 if R_ else 5
    if b.startswith('lowerarm'): return 9 if R_ else 6
    if b=='wrist' or b.startswith('metacarpal') or b=='finger1-1': return 10 if R_ else 7
    if b in('finger1-2','finger1-3'): return 22 if R_ else 19
    if b.startswith('finger'): return (20 if R_ else 17)+(0 if b.endswith('-1') else 1)
    if b.startswith('upperleg'): return 14 if R_ else 11
    if b.startswith('lowerleg'): return 15 if R_ else 12
    if b.startswith('foot') or b.startswith('toe'): return 16 if R_ else 13
    return 4
SW=np.zeros((len(co),23))
for b,l in W.items():
    if l: l=np.array(l); np.add.at(SW,(l[:,0].astype(int),bone_of(b)),l[:,1])
SW/=np.maximum(SW.sum(1,keepdims=True),1e-9)
body=grp==names.index('body')
FC=fv[body]; FU=fuv[body]; cuv=uv[FU].mean(1)
headF=(cuv[:,0]>.632)&(cuv[:,1]>.14)&(cuv[:,1]<.84)    # the head and neck island of the UV map (v up)
mouthF=(cuv[:,0]>.74)&(cuv[:,1]<=.14)
HEADV=np.unique(FC[headF|mouthF])
def frame(c):  # decimetres facing +z -> metres facing -z, feet on the ground, neck joint at 1.48
    sc=1.48/(jpos(c,'neck01')[1]-c[np.unique(FC)][:,1].min()); y0=c[np.unique(FC)][:,1].min()
    return lambda q:(q-[0,y0,0])*[sc,sc,-sc]
def ang_normals(v,f):
    a,b,c,d=(v[f[:,i]] for i in range(4)); n=np.cross(c-a,d-b); o=np.zeros_like(v)
    for i in range(4): np.add.at(o,f[:,i],n)
    return o/np.maximum(np.linalg.norm(o,axis=1,keepdims=True),1e-12)
def smooth(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
EX='expression/units/caucasian/'
SHAPES={'blink':[(EX+'eye-left-closure',1),(EX+'eye-right-closure',1)],'open':[(EX+'mouth-open',.62)],
 'smile':[(EX+'mouth-corner-puller',.7),(EX+'eye-left-slit',.35),(EX+'eye-right-slit',.35)],'brow':[(EX+'eyebrows-left-up',.7),(EX+'eyebrows-right-up',.7),(EX+'eyebrows-left-inner-up',.4),(EX+'eyebrows-right-inner-up',.4)]}
bodies={'male':macro('male',34,'averagemuscle'),'female':macro('female',30)}
# each head: sex, age, extra shape targets, skin, eyebrow
two=lambda n,w:[(n.replace('#','l'),w),(n.replace('#','r'),w)]
HEADS={
 'm0':('male',33,[('nose/nose-hump-incr',.35),('nose/nose-scale-vert-incr',.25),('chin/chin-width-incr',.3),('head/head-rectangular',.35)]+two('cheek/#-cheek-bones-incr',.35),'young_lightskinned_male_diffuse2','eyebrow006'),   # the player
 'm1':('male',44,[('nose/nose-hump-incr',.7),('nose/nose-width2-incr',.4),('nose/nose-point-down',.4),('head/head-fat-incr',.25)]+two('eyes/#-eye-bag-incr',.4),'middleage_lightskinned_male_diffuse','eyebrow010'),
 'm2':('male',27,[('nose/nose-scale-depth-incr',.4),('nose/nose-width3-incr',.4),('chin/chin-triangle',.4),('mouth/mouth-lowerlip-volume-incr',.4)]+two('cheek/#-cheek-inner-decr',.4),'middleage_lightskinned_male_diffuse2','eyebrow006'),
 'm3':('male',70,[('nose/nose-hump-incr',.6),('nose/nose-scale-vert-incr',.6),('nose/nose-point-down',.5),('head/head-age-incr',.4)]+two('cheek/#-cheek-volume-decr',.5),'old_lightskinned_male_diffuse','eyebrow010'),
 'f0':('female',24,[('nose/nose-hump-incr',.25)]+two('eyes/#-eye-scale-incr',.15),'young_lightskinned_female_diffuse2','eyebrow001'),
 'f1':('female',40,[('nose/nose-hump-incr',.4),('nose/nose-width2-incr',.3),('head/head-fat-incr',.35)],'middleage_lightskinned_female_diffuse','eyebrow001'),
 'f2':('female',68,[('nose/nose-point-down',.4),('head/head-age-incr',.4)],'old_lightskinned_female_diffuse2','eyebrow010')}
def proxy(kind,name,c):   # places a MakeHuman proxy (hair, eyebrow, lash) on the shape c
    z=np.load(D+f'{kind}/{name}/{name}.npz',allow_pickle=True); rows=[];sc={}
    on=False
    for l in open(D+f'{kind}/{name}/{name}.mhclo'):
        q=l.split()
        if not q or q[0].startswith('#'): continue
        if q[0] in('x_scale','y_scale','z_scale'): a,b=int(q[1]),int(q[2]); k='xyz'.index(q[0][0]); sc[k]=abs(c[a][k]-c[b][k])/float(q[3])
        elif q[0]=='verts': on=True
        elif on:
            try: v=[float(x) for x in q]
            except ValueError: continue
            rows.append(v if len(v)>=9 else [v[0]]*3+[1,0,0,0,0,0])
    r=np.array([x[:9] for x in rows]); i=r[:,:3].astype(int); S=np.array([sc.get(k,1) for k in range(3)])
    p=(c[i]*r[:,3:6,None]).sum(1)+r[:,6:9]*S
    return p,z['fvert'].astype(int),z['fuvs'].astype(int) if 'fuvs' in z.files else z['fvert'].astype(int),z['texco'].astype(float)
if __name__=='__main__':
    out={}
    for sex,d in bodies.items():
        c=co+d; F=frame(c); v=F(c); n=ang_normals(v,FC[:,::-1])
        J=np.array([F(jpos(c,b)) for b,_ in SK]); J[0]=[0,(J[11][1]+J[14][1])/2+.006,J[11][2]]; J[:5,0]=0
        out[sex]=dict(v=v,n=n,J=J); print(sex,'height',v[np.unique(FC)][:,1].max().round(3)); print(J.round(3)[:20].tolist())
    heads={}
    nb=co+bodies['male']
    for h,(sex,age,ex,skin,brow) in HEADS.items():
        c=co+macro(sex,age,weight='averageweight'); 
        for t,w in ex: c=c+w*tgt(t)
        b=co+bodies[sex]
        # sit the head on the shared body: same head joint, blended into the neck
        c=c+(jpos(b,'head')-jpos(c,'head')); y=b[:,1]; j0=jpos(b,'neck01')[1]; j1=jpos(b,'head')[1]
        k=smooth(j0+.25*(j1-j0),j1+.02,y)[:,None]; c=b*(1-k)+c*k
        F=frame(b); v=F(c); m={s:sum(w*tgt(t) for t,w in l) for s,l in SHAPES.items()}
        sc=F(np.array([0,1.,0]))[1]-F(np.zeros(3))[1]
        M={s:dv*[sc,sc,-sc] for s,dv in m.items()}
        eyes=[F(jpos(c,'eye.L')),F(jpos(c,'eye.R'))]
        heads[h]=dict(sex=sex,v=v,n=ang_normals(v,FC[:,::-1]),M=M,eyes=np.array(eyes),raw=c,F=F,skin=skin,brow=brow)
    np.savez_compressed(O+'stage1.npz',FC=FC,FU=FU,uv=uv,headF=headF,mouthF=mouthF,SW=SW,**{f'{s}_{k}':v for s,d in out.items() for k,v in d.items()},**{f'{h}_{k}':d[k] for h,d in heads.items() for k in('v','n','eyes')},**{f'{h}_M_{s}':d['M'][s] for h,d in heads.items() for s in d['M']})
    print('faces',len(FC),'head',headF.sum(),'mouth',mouthF.sum(), 'eyes', heads['m0']['eyes'])

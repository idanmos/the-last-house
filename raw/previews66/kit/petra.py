import sys;sys.path.insert(0,'/tmp/ar')
from lib import *
SC=int(sys.argv[1]);SP=int(sys.argv[2]);OUT=sys.argv[3]
s=reset();random.seed(4)
def strata(k=1.,fresh=0):
    def f(N,c,col):
        o=c.outputs['Object'];w=N.n('ShaderNodeTexNoise',{'Vector':N.n('ShaderNodeMapping',{'Vector':o,'Scale':(.05,.05,.03)}),'Scale':1.,'Detail':4.})
        sp=N.n('ShaderNodeSeparateXYZ',{'Vector':o});h=N.math('ADD',N.math('MULTIPLY',sp.outputs[2],.045),N.math('MULTIPLY',w.outputs[0],1.7))
        b=N.n('ShaderNodeTexNoise',{'Vector':N.n('ShaderNodeCombineXYZ',{'X':h}),'Scale':5.,'Detail':7.,'Roughness':.62})
        a=(.60,.33,.25,1),(.82,.52,.40,1),(.95,.80,.62,1),(.68,.36,.29,1),(.92,.68,.52,1)
        r=N.ramp(b.outputs[0],[(.32,a[0]),(.42,a[1]),(.5,a[2]),(.57,a[3]),(.68,a[4])])
        return N.mix(col,r,.82*k,'MULTIPLY') if not fresh else N.mix(N.mix(col,(.86,.60,.46,1),.42,'MIX'),r,.62,'MULTIPLY')
    return f
rock=pbr('rock','rock_face_03',.11,val=1.75,sat=.8,extra=strata(),bump=1.6)
cut=pbr('cut','old_sandstone_02',.30,val=1.9,sat=.55,extra=strata(1,1),bump=.5)
sand=pbr('sand','sandy_gravel_02',.35,tint=(1,.88,.74,1),val=1.45,sat=.8,bump=1)
pave=pbr('pave','seaworn_stone_tiles',.42,tint=(1,.86,.74,1),val=1.4,sat=.8,bump=1)
dark=flat('dark',(.02,.013,.01));water=flat('water',(.02,.03,.03),.03)
# --- facade
G=Geo();C=Geo()
G.box(-13.2,13.2,-1.7,5,0,.62);G.box(-12.9,12.9,-1.3,5,.62,1.25)
for i in range(6):G.box(-3.6,3.6,-1.7-.36*(6-i),-1.3,.208*i,.208*(i+1))
z0=1.25;H=12.1
for x in(-11.6,-6.5,-2.75,2.75,6.5,11.6):column(C,(x,0,z0),.74,H)
for a in(-1,1):
    x0,x1=sorted((a*6.5,a*13.2));G.box(x0,x1,1.0,5,z0,z0+H)   # walls beside the porch
    x0,x1=sorted((a*7.75,a*10.4));G.box(x0-.25,x1+.25,.72,1.1,2.2,2.6);G.box(x0-.25,x0,.75,1.1,2.6,9.4);G.box(x1,x1+.25,.75,1.1,2.6,9.4);G.box(x0-.35,x1+.35,.62,1.1,9.4,9.9)
    for yy in(1.6,3.2):pass
# porch back wall with the great door
G.box(-6.6,-2.3,4.6,6,z0,z0+H);G.box(2.3,6.6,4.6,6,z0,z0+H);G.box(-2.3,2.3,4.6,6,z0+9.2,z0+H)
for x0,x1 in((-2.9,-2.3),(2.3,2.9)):G.box(x0,x1,4.3,4.7,z0,z0+9.2)
cornice(G,-3.0,3.0,4.4,4.8,z0+9.2,.9,.4)
D0=Geo();D0.box(-2.4,2.4,7.4,7.6,z0,z0+9.3);D0.obj('door',dark)
z=z0+H
G.box(-12.55,12.55,-.72,5,z,z+.45);G.box(-12.62,12.62,-.79,5,z+.45,z+.95);G.box(-12.5,12.5,-.66,5,z+.95,z+1.85)
for i in range(31):  # frieze: vases and griffins read as small raised shapes
    x=-12+i*.8;C.lathe([(.05,0),(.16,.12),(.2,.32),(.09,.5),(.13,.62)],(x,-.68,z+1.05),10)
cornice(G,-12.5,12.5,-.66,5,z+1.85,.75,.6,dent=.42);z+=2.6
G.box(-12.6,12.6,-.2,5,z,z+1.75)
pediment(G,-7.4,7.4,-.75,1,z-.02,2.35,.55,.42);z1=z+1.75
cornice(G,-12.6,12.6,-.2,5,z1,.45,.35);z1+=.45       # base of the upper storey
G.box(-12.4,12.4,.1,5,z1,z1+1.1);G.lathe([(3.75,0),(3.75,.25),(3.5,.4),(3.5,1.1)],(0,1.9,z1),48);zu=z1+1.1;HU=8.2
# round pavilion
G.lathe([(2.35,0),(2.35,HU)],(0,1.9,zu),48)
for a in(-90-62,-90-21,-90+21,-90+62):
    q=math.radians(a);column(C,(3.0*math.cos(q),1.9+3.0*math.sin(q),zu),.44,HU,n=24)
t=zu+HU;G.lathe([(3.42,0),(3.42,.35),(3.48,.35),(3.48,.7),(3.38,.7),(3.38,1.3),(3.6,1.4),(3.75,1.6),(4.05,1.65),(4.1,1.95),(3.9,2.0)],(0,1.9,t),64)
for i in range(44):
    q=math.pi+math.pi*i/43;C.lathe([(.1,0),(.13,.3),(.05,.42)],(3.42*math.cos(q),1.9+3.42*math.sin(q),t+.78),6)
t+=2.0;G.lathe([(3.85,0),(3.1,.95),(2.1,1.95),(1.1,2.75),(.62,3.0)],(0,1.9,t),64);t+=3.0
capital(C,(0,1.9,t),.62,1.15);t+=1.15
C.lathe([(.62,0),(.62,.15),(.36,.3),(.27,.5),(.4,.7),(.72,1.0),(.98,1.5),(1.12,2.1),(1.13,2.45),(.95,2.7),(.6,2.85),(.5,3.05),(.62,3.2),(.74,3.35),(.7,3.5),(.4,3.7),(.2,4.0),(.24,4.2),(.05,4.5)],(0,1.9,t),40);print('top',t+3.5)
for a in(-1,1):  # the two halves of the broken pediment
    X=sorted((a*6.0,a*12.35));G.box(X[0]+.35,X[1]-.35,1.35,5,zu,zu+HU)
    for x in(6.6,11.75):column(C,(a*x,.75,zu),.5,HU,n=28)
    column(C,(a*6.6,3.2,zu),.46,HU,n=20)
    e=zu+HU;G.box(X[0],X[1],.15,5,e,e+.35);G.box(X[0]-.05,X[1]+.05,.1,5,e+.35,e+.7);G.box(X[0],X[1],.18,5,e+.7,e+1.35);cornice(G,X[0],X[1],.18,5,e+1.35,.6,.45,dent=.36)
    b=e+1.95;xo,xi=a*12.35,a*6.0
    G.prism([(xo,b),(xi,b),(xi,b+2.45)],.3,5);G.prism([(xo+a*.5,b),(xo+a*.5,b+.35),(xi-a*.25,b+3.05),(xi-a*.25,b+2.4)],-.35,5)
    C.lathe([(.5,0),(.5,.5),(.3,.6),(.5,1.),(.3,1.5),(.05,1.6)],(xo-a*.4,.5,b+.3),16)
G.box(-6.3,6.3,4.5,6,z1,zu+HU+3)
G.obj('facade',cut,bevel=.035);C.obj('columns',cut,smooth=True)
# --- sculpture
st=pbr('statue','old_sandstone_02',.9,val=1.8,sat=.6,extra=strata(1,1),bump=.2)
W=person('w2',st);A=person('point',st);B=person('w1',st);M=person('stand2',st)
for k in(W,A,B,M):k.name+='_st'
inst(W,0,-1.45,zu,math.pi,1.95)
for x,c in((-1.95,B),(1.95,A)):inst(c,x,-.75,zu,math.pi+x*.3,1.75)
for a in(-1,1):inst(A if a>0 else B,a*9.2,1.0,zu,math.pi,2.0);inst(B,a*4.6,3.6,zu,math.pi-a*.4,1.7)
bpy.ops.import_scene.gltf(filepath=D+'horse/horse_statue_01_1k.gltf')
hs=[o for o in bpy.context.selected_objects if o.type=='MESH'];hz=max((o.dimensions.z for o in hs));print('horse',[tuple(o.dimensions) for o in hs])
hm=hs[0].data;hm.materials.clear();hm.materials.append(st);vs=np.array([v.co for v in hm.vertices]);print(vs.min(0),vs.max(0))
for o in list(bpy.context.selected_objects):bpy.data.objects.remove(o)
k=4.2/(vs.max(0)-vs.min(0)).max()
for a in(-1,1):
    ax=0 if np.ptp(vs[:,0])>np.ptp(vs[:,1]) else 1;o=obj(hm,(a*9.35,1.0,2.6-vs[:,2].min()*k),rz=(0 if ax==0 else math.pi/2)+(math.pi if a>0 else 0),sc=k)
    inst(M,a*8.5,.62,2.6,math.pi,2.3)
# --- cliff behind and around: a height field in x,z
def sheet(name,U,V,fn,mat,flip=False):
    nu,nv=len(U),len(V);P=np.array([fn(u,v) for v in V for u in U],'f4');i=np.arange((nu-1)*(nv-1));r=i//(nu-1);c=i%(nu-1);a=r*nu+c
    F=np.stack([a,a+1,a+nu+1,a+nu],1);F=F[:,::-1] if flip else F;return obj(mesh(name,P,F,mat,True))
def rough(a,b,c,k=1):
    v=fbm(a*.045,b*.045,c*.02+3,4)*3.2+fbm(a*.16,b*.16,c*.05,5)*1.0+abs(fbm(a*.42+9,b*.42,c*.16,4))*.55
    led=math.sin(c*.55+fbm(a*.05,b*.05,c*.05,2)*4);return k*(v+.28*max(0,led)**6)
def cliff(x,z):
    top=39.3+.8*math.sin(x*.5)+fbm(x*.3,1,2,3)*.7
    if abs(x)<13.25+.12*fbm(z*.4,x,5,2) and z<top:return(x,8.2 if abs(x)<6 and z<14 else 4.95,z)
    d=min(1,max(0,(math.hypot(max(0,abs(x)-13.2),max(0,z-39)))/7));return(x,-2.0-rough(x,0,z,.25+.75*d)-max(0,z-41)*.0+max(0,z-58)*.35,z)
sheet('cliff',np.arange(-48,48.1,.24 if SC>45 else .4),np.arange(-1,74,.24 if SC>45 else .4),cliff,rock,True)
for a in(-1,1):  # side cliffs of the open place, then the mouth of the Siq
    sheet('side',np.arange(-40,2,.4),np.arange(-1,60,.4),lambda y,z:(a*(23+ .5*(y+20)*0+rough(y,a*20,z,1.)),y,z),rock,a<0)
    def wall(y,z,a=a):
        t=max(0,(y+37.5)/3.0);ex=(t**2)*4.2;w=3.0+.25*math.sin(y*.5+a)+(.75 if a>0 else -.1);lean=.9*math.sin(z*.13+a*1.2+y*.05)+.03*z*(.5 if a>0 else .4)
        return(a*(w+ex)+a*(.55*rough(y*1.3,a*7,z,1)*min(1,.35+z/6))*1.-a*max(-1.2,lean*min(1,z/7))*.55,y,z)
    sheet('siq',np.concatenate([np.arange(-56,-30,.13)]),np.arange(-.3,27,.16),wall,rock,a<0)
G=Geo();G.box(-30,-6,-56,-37,0,26);G.box(6,30,-56,-37,0,26);G.obj('mass',rock)
# --- ground
def gz(x,y):return .10*fbm(x*.12,y*.12,0,4)+.02*fbm(x*.9,y*.9,1,3)-.02
sheet('ground',np.arange(-40,40.1,.25),np.arange(-37.6,3,.25),lambda x,y:(x,y,gz(x,y)*min(1,(y+37.6)/2.)),sand)
sheet('floor',np.arange(-6,6.1,.12),np.arange(-58,-35.5,.12),lambda x,y:(x,y,.035+.02*fbm(x*.5,y*.5,2,3)),pave)
G=Geo()  # water channel along the left wall
for i in range(26):
    y=-57+i*.85;G.box(-2.62,-2.48,y,y+.83,0,.62+.02*random.random());G.box(-3.4,-3.05,y,y+.83,0,.70)
G.box(-3.2,-2.5,-57,-35,0,.40);G.obj('channel',pave,bevel=.015);G=Geo();G.box(-3.1,-2.6,-57,-35.1,.4,.52);G.obj('w',water)
# --- life
P={n:person(n) for n in('walk1','walk2','walk3','walk4','stand1','stand2','stand3','talk1','talk2','point','w1','w2','w3','sit1')};K={n:camel(n) for n in('c_walk1','c_walk2','c_walk3','c_stand','c_sit','c_sit2')}
def p(n,x,y,h,z=None):inst(P[n],x,y,(gz(x,y) if z is None else z)+.01,h,1.0)
def c(n,x,y,h):inst(K[n],x,y,gz(x,y)-.02,h)
# a caravan has just come out of the gorge
p('walk1',.75,-33.6,.12);c('c_walk1',1.05,-30.2,.16);
p('walk3',-1.9,-27.6,.35);c('c_walk2',-2.6,-23.9,.42);c('c_walk3',-4.7,-19.6,.5)
c('c_stand',8.6,-12.2,1.35);c('c_sit',12.0,-9.0,2.2);c('c_sit2',-11.6,-9.8,-1.9);p('sit1',-9.4,-10.6,2.4);p('stand1',7.3,-13.6,-.6);p('talk1',-8.3,-12.0,.9);p('talk2',-7.4,-11.2,-2.2)
p('stand2',1.7,-6.4,.1);p('point',2.7,-6.1,.35);p('w1',-3.3,-8.2,.4);p('w3',-4.2,-8.8,.35);p('walk4',4.9,-9.3,-2.7);p('stand3',-1.5,-2.0,3.0,z0);p('walk2',5.2,-15.2,2.4);p('w2',10.0,-5.0,2.);p('walk4',-13,-5.4,1.5)
p('stand2',-6.0,-4.4,.6)
G=Geo();cl=flat('sack',(.42,.30,.17),.9,var=.4);ob=bpy.data.objects
for i in range(9):
    x,y=10+random.uniform(-1.6,1.6),-7+random.uniform(-.8,.8);G.lathe([(.2,0),(.36,.12),(.4,.35),(.3,.6),(.1,.72),(.14,.8)],(x,y,0),14)
for i in range(7):
    x,y=-10.4+random.uniform(-1.3,1.3),-7.6+random.uniform(-.7,.7);G.lathe([(.12,0),(.26,.2),(.28,.45),(.12,.75),(.1,.9),(.15,.95)],(x,y,0),16)
G.obj('goods',cl,smooth=True)
# dusty air
v=NT('air');v.t.nodes.remove(v.b);sc=v.n('ShaderNodeVolumeScatter');sc.inputs['Density'].default_value=.0011;sc.inputs['Color'].default_value=(1,.86,.72,1);sc.inputs['Anisotropy'].default_value=.55;v.t.links.new(sc.outputs[0],v.t.nodes['Material Output'].inputs['Volume'])
if 0:G=Geo();G.box(-40,40,-57,2,-1,60);o=G.obj('air',v.m)
world('qwantani_morning_puresky',2.2,1.7);sunlamp(205,50,4.6,(1,.93,.83),.7)
camera((.35,-46.5,1.75),(.1,0,1.75),58,1600,2000,shift=(0,.30));s.view_settings.exposure=.45
render(OUT,SC,SP)

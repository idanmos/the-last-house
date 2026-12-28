import sys;sys.path.insert(0,'/tmp/ar')
from lib import *
SC=int(sys.argv[1]);SP=int(sys.argv[2]);OUT=sys.argv[3]
s=reset();random.seed(8);np.random.seed(8)
stone=pbr('stone','white_sandstone_blocks_02',.10,tint=(1,.90,.76,1),val=1.02,sat=.8,bump=1.2)
lime=pbr('lime','marble_01',.25,tint=(1,.93,.82,1),val=1.0,sat=.5,bump=.2,rough=.6)
gran=pbr('granite','old_sandstone_02',.3,tint=(.75,.42,.34,1),val=1.3,bump=.3,rough=.5)
rock=pbr('rock','coast_sand_rocks_02',.06,val=1.0,sat=.6,bump=1.5)
wood=pbr('wood','raw_plank_wall',.9,tint=(.62,.44,.30,1),val=1.3,bump=.6);pitch=pbr('pitch','raw_plank_wall',.45,tint=(.16,.11,.08,1),bump=.6)
red=flat('red',(.33,.05,.03),.6);dark=flat('dark',(.02,.015,.012));rope=flat('rope',(.22,.16,.09));tile=flat('tile',(.42,.17,.09),.85,var=.3,nscale=.5);bronze=flat('bronze',(.42,.26,.10),.35,1)
def tube(G,p,q,r,n=6,r2=None):
    p,q=Vector(p),Vector(q);d=(q-p).normalized();a=d.orthogonal().normalized();b=d.cross(a);v=[]
    for c,rr in((p,r),(q,r2 or r)):v+=[tuple(c+a*rr*math.cos(2*math.pi*i/n)+b*rr*math.sin(2*math.pi*i/n)) for i in range(n)]
    G.add(v,[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]+[tuple(range(n))[::-1],tuple(range(n,2*n))])
def grid(name,V,nu,mat,smooth=True,solid=0,uv=None):
    nv=len(V)//nu;i=np.arange((nu-1)*(nv-1));a=(i//(nu-1))*nu+i%(nu-1);o=obj(mesh(name,V,np.stack([a,a+1,a+nu+1,a+nu],1),mat,smooth))
    if solid:m=o.modifiers.new('s','SOLIDIFY');m.thickness=solid
    return o
root=lambda n,x,y,z,h,k=1:(lambda e:(setattr(e,'location',(x,y,z)),setattr(e,'rotation_euler',(0,0,h)),setattr(e,'scale',(k,)*3),link(e),e)[-1])(bpy.data.objects.new(n,None))
def under(e,before):
    for o in list(bpy.context.scene.collection.objects):
        if o not in before and o is not e and not o.parent:o.parent=e
# ---------- the Pharos
PX,PY,PZ=112,330,7.
e=root('pharos',PX,PY,PZ,.35);b4=set(bpy.context.scene.collection.objects)
G=Geo();D0=Geo()
def frus(w0,w1,z0,z1,n=4,rot=math.pi/4):
    k=1/math.cos(math.pi/n);G.lathe([(w0/2*k,z0),(w1/2*k,z1)],(0,0,0),n,rot,rot+2*math.pi)
frus(38,38,0,4);frus(30.5,27.5,4,58);frus(29.2,30.6,58,59.4);frus(30.6,30.6,59.4,60.2)
for a in range(4):       # parapet
    q=a*math.pi/2;c,ss=round(math.cos(q)),round(math.sin(q))
    for i in range(-7,8):
        x,y=c*14.8-ss*i*2,ss*14.8+c*i*2;G.box(x-.55,x+.55,y-.55,y+.55,60.2,62.0)
    for z in range(12,56,7):  # slit windows, set slightly proud as dark panels
        w=(30.5-3*(z-4)/54)/2+.03
        for i in range(-2,3):
            u=i*4.6;x0,y0=c*w-ss*u,ss*w+c*u;D0.box(x0-(.06 if c else .55),x0+(.06 if c else .55),y0-(.06 if ss else .55),y0+(.06 if ss else .55),z,z+2.1)
frus(17.4,15.4,60.2,88,8,math.pi/8);frus(16.6,17.6,88,89.2,8,math.pi/8);frus(17.6,17.6,89.2,90.6,8,math.pi/8)
for i in range(8):
    q=i*math.pi/4
    for z in(66,74,81):w=(17.4-2*(z-60)/28)/2+.02;x,y=w*math.cos(q),w*math.sin(q);D0.lathe([(.7,0),(.7,1.9)],(x*.96,y*.96,z),10)
G.lathe([(4.6,90.6),(4.2,101),(4.9,101.6),(4.9,102.4)],n=40)
for i in range(8):q=i*math.pi/4;column(G,(3.9*math.cos(q),3.9*math.sin(q),102.4),.42,6.2,n=14)
G.lathe([(4.9,108.6),(5,109.6),(4.5,109.8),(3.2,111.2),(1,112.3),(.9,113.2)],n=40)
G.box(-3.0,3.0,-60,-15,0,5.);  # ramp on arches toward the harbour
for i in range(6):G.box(-3,3,-52+i*6.3,-49+i*6.3,5,5.6)
D0.box(-1.6,1.6,-15.35,-15.0,5.4,11)
# court with colonnade
for x0,x1,y0,y1 in((-52,52,-54,-51),(-52,52,51,54),(-54,-51,-54,54),(51,54,-54,54)):G.box(x0,x1,y0,y1,-3,9);G.box(x0-.6,x1+.6,y0-.6,y1+.6,9,10)
for x in(-52,52):
    for y in(-52,52):G.box(x-5,x+5,y-5,y+5,-3,14);G.box(x-5.6,x+5.6,y-5.6,y+5.6,14,15)
G.obj('tower',stone,bevel=.12);D0.obj('slits',dark)
st=person('point',bronze);inst(st,0,0,113.2,math.pi,3.3)
tr=person('talk1',bronze)
for x,y in((-14,-14),(14,-14),(-14,14),(14,14)):inst(tr,x,y,60.2,math.atan2(-x,y),2.4)
f=NT('fire');f.b.inputs['Emission Color'].default_value=(1,.35,.06,1);f.b.inputs['Emission Strength'].default_value=14;F=Geo();F.lathe([(.8,0),(1.3,.6),(.9,1.8),(.1,3.6)],(0,0,103),12);F.obj('fire',f.m,smooth=True)
under(e,b4)
# island
def isl(cx,cy,rx,ry,h,n=150,sd=0):
    V=[]
    for j in range(n):
        for i in range(n):
            u,v=i/(n-1)*2-1,j/(n-1)*2-1;r=math.hypot(u,v)+.13*fbm(u*2.4+sd,v*2.4,sd,4);k=max(0,min(1,(1-r)/.16))
            V.append((cx+u*rx*1.2,cy+v*ry*1.2,-3+(h+3)*k**.6+(1-abs(k-.5)*2)*1.6*fbm(u*rx*.12,v*ry*.12,sd,4)+.4*fbm(u*rx*.3,v*ry*.3,1,3)))
    grid('isl',np.array(V),n,rock)
isl(PX+18,PY+5,105,88,7);isl(PX+380,PY+160,330,120,8,sd=5)
# ---------- city
cols=[(.80,.70,.55),(.86,.78,.64),(.72,.58,.42),(.78,.62,.46),(.88,.84,.76)];CM=[pbr(f'p{i}','white_plaster_rough_01',.2,tint=c+(1,),val=1.25,bump=.3) for i,c in enumerate(cols)]
CG=[Geo() for _ in cols];TG=Geo();W=Geo();LG=Geo()
def shore(x):return 800+60*math.sin(x*.004)+.00012*(x+100)**2*-1
def house(x,y,z):
    w,d,h=random.uniform(9,24),random.uniform(9,18),random.choice([5,6.5,8,9.5,12,14]);g=random.choice(CG);g.box(x-w/2,x+w/2,y-d/2,y+d/2,z-4,z+h)
    if random.random()<.45:TG.prism([(x-w/2-.6,z+h),(x+w/2+.6,z+h),(x,z+h+w*.2)],y-d/2-.5,y+d/2+.5)
    else:
        g.box(x-w/2,x+w/2,y-d/2,y-d/2+.4,z+h,z+h+.9)
        if random.random()<.4:g.box(x-w/2,x,y-d/2+3,y+d/2,z+h,z+h+3)
    for k in range(int(h//3.2)):
        for i in range(int(w//3.4)):
            if random.random()<.7:xx=x-w/2+1.7+i*3.4;W.box(xx-.45,xx+.45,y-d/2-.06,y-d/2,z+k*3.2+1.2,z+k*3.2+2.5)
def busy(x,y):return -160<x<80 and y<950
for r in range(17):
    x=-900
    while x<1000:
        y=shore(x)+34+r*21+random.uniform(-4,4)
        if not busy(x,y):house(x,y,4+r*1.35+7*math.exp(-((x-40)/160)**2)*r/6)
        x+=random.uniform(16,29)
def stoa(x0,x1,y,z,h=9,r=.55):
    n=int((x1-x0)/4.2)
    for i in range(n+1):LG.lathe([(r*1.3,0),(r*1.3,.4),(r,.5),(r*.86,h-1),(r*1.35,h-.2),(r*1.35,h)],(x0+i*(x1-x0)/n,y,z),10)
    LG.box(x0-1,x1+1,y-1,y+9,z+h,z+h+1.6);LG.box(x0-1,x1+1,y+8,y+9,z,z+h);TG.prism([(x0-1.5,z+h+1.6),(x1+1.5,z+h+1.6),(x1+1.5,z+h+2.0),(x0-1.5,z+h+3.)],y-1.5,y+9.5)
stoa(-880,-190,shore(-600)+12,4);stoa(100,330,shore(100)+8,4);stoa(350,760,shore(500)+10,4)
def temple(cx,y,z,n,sp,H,L):  # hexastyle or octastyle front seen from the harbour
    w=(n-1)*sp;r=H/19
    LG.box(cx-w/2-3,cx+w/2+3,y-3,y+L+3,z-6,z)
    for i in range(6):LG.box(cx-w/2-3,cx+w/2+3,y-3-(6-i)*.8,y,z-6+i,z-5+i)
    for i in range(n):column(LG,(cx-w/2+i*sp,y,z),r,H,n=16)
    for j in range(1,int(L/sp)):
        for x in(-w/2,w/2):LG.lathe([(r*1.4,0),(r,.6),(r*.86,H-2),(r*1.4,H)],(cx+x,y+j*sp,z),12)
    LG.box(cx-w/2+sp*.8,cx+w/2-sp*.8,y+sp*1.8,y+L-sp,z,z+H);cornice(LG,cx-w/2-1.2,cx+w/2+1.2,y-1.2,y+L,z+H,3,.9);pediment(LG,cx-w/2-1.2,cx+w/2+1.2,y-1.2,y+1,z+H+3,w*.17,.8,.8)
    TG.prism([(cx-w/2-2,z+H+3.2),(cx+w/2+2,z+H+3.2),(cx,z+H+3.6+w*.17)],y+.8,y+L)
ys=shore(-40);temple(-40,ys+62,13,8,6.2,17,75);stoa(-155,-92,ys+42,6);stoa(12,75,ys+42,6)
LG.box(-160,80,ys+6,ys+160,-3,6)
O=Geo()
for x in(-66,-14):
    LG.box(x-2.6,x+2.6,ys+22.4,ys+27.6,6,8.2);O.lathe([(1.65,0),(1.12,19.2),(.02,21)],(x,ys+25,8.2),4,math.pi/4,math.pi/4+2*math.pi)
O.obj('obelisks',gran);temple(420,shore(420)+130,24,6,5,13,40)
# quays and the Heptastadion
Q=Geo()
for x in range(-900,1000,20):yy=shore(x+10);Q.box(x,x+20,yy-7,yy+45,-4,3.6)
hx0,hy0,hx1,hy1=PX+330,PY+230,430,810
for i in range(36):
    t=i/36;x=hx0+(hx1-hx0)*t;y=hy0+(hy1-hy0)*t;L=(hy1-hy0)/36
    if i in(6,7,28,29):Q.box(x-6,x+6,y,y+L,6,8);[Q.box(x-6,x+6,y+k,y+k+2,-4,6) for k in(0,L-2)]
    else:Q.box(x-9,x+9,y,y+L,-4,6)
Q.obj('quay',stone)
for g,m in zip(CG,CM):g.obj('houses',m)
TG.obj('tiles',tile);W.obj('win',dark);LG.obj('temples',lime)
P=[]
n=120
for j in range(40):
    for i in range(n):
        x=-1100+i*2400/(n-1);y=820+j*30;P.append((x,y+0,-6+min(1,j/2)*9+j*1.25))
grid('land',np.array(P),n,pbr('land','sand_03',.03,val=.9,sat=.7))
# ---------- ships
SH=bpy.data.collections.new('ship')
def ship():
    b4=set(bpy.context.scene.collection.objects);L=15.;nu=61;nv=17
    def hb(t):return 4.1*max(0,1-abs(t)**(2.7 if t>0 else 3.1))**.72+.08
    def top(t):return 2.5+1.9*max(0,t)**2.6+2.7*max(0,-t)**2.4
    def kl(t):return -1.7+3.9*max(0,abs(t)-.62)**1.55*2.4
    def P(t,v):  # v 0 keel..1 rail
        z=kl(t)+(top(t)-kl(t))*v;y=hb(t)*min(1,(v*1.28)**.5)*(1-.05*max(0,v-.7));return y,z
    ts=np.linspace(-1,1,nu)
    for sd in(-1,1):
        V=[(t*L+ (1.4*max(0,t)*v if t>0 else 1.0*t*v),sd*P(t,v)[0],P(t,v)[1]) for v in np.linspace(0,1,nv) for t in ts]
        grid('hull',np.array(V),nu,pitch if False else wood)
        G=Geo()
        for v,r,m in((.62,.13,1),(.76,.13,1),(1.,.12,0)):
            q=[(t*L+(1.4*max(0,t)*v if t>0 else 1.0*t*v),sd*(P(t,v)[0]+.05),P(t,v)[1]) for t in ts]
            for a,b in zip(q,q[1:]):tube(G,a,b,r)
        G.obj('wale',red if sd else red)
        R=Geo();a=(-12.6,sd*3.0,3.6);b=(-14.6,sd*4.3,-1.6);tube(R,a,b,.13);tube(R,(-13.7,sd*3.75,.8),b,.36,8,.42);tube(R,(-12.6,sd*3,3.6),(-11.6,sd*1.6,4.3),.06);R.obj('oar',wood)
    V=[(t*L*.97,y*hb(t)*.95,(top(t)-.95)) for y in np.linspace(-1,1,5) for t in ts];grid('deck',np.array(V),nu,wood)
    G=Geo();G.box(-11.6,-7.4,-1.9,1.9,1.4,4.0);G.obj('cabin',wood,bevel=.04);G=Geo();G.prism([(-12,4.0),(-7,4.0),(-7,4.15),(-9.5,4.7),(-12,4.15)],-2.3,2.3);G.obj('croof',tile)
    G=Geo();pts=[(-15.6,0,4.6),(-16.6,0,6.2),(-16.7,0,7.6),(-16.0,0,8.6),(-15.0,0,8.7),(-14.4,0,8.1)]  # goose-neck stern ornament
    for i,(a,b) in enumerate(zip(pts,pts[1:])):tube(G,a,b,.42-.06*i,10,.36-.06*i)
    tube(G,pts[-1],(-13.7,0,7.7),.16,8,.05);G.obj('goose',flat('gild',(.55,.36,.10),.4,.7),smooth=True)
    M=Geo();tube(M,(.8,0,0),(.8,0,17.5),.27,12,.17);tube(M,(1.05,-8.2,14.6),(1.05,0,14.9),.1,8,.17);tube(M,(1.05,0,14.9),(1.05,8.2,14.6),.17,8,.1);tube(M,(12.2,0,3),(17.4,0,8.4),.16,10,.1);tube(M,(16.6,-2.6,7.7),(16.6,2.6,7.7),.07);M.obj('mast',wood)
    def sail(x0,w,z0,z1,bel,m,nn=33):
        V=[]
        for b in np.linspace(0,1,nn):
            for a in np.linspace(-1,1,nn):
                q=(1-abs(a)**2.4)*(math.sin(math.pi*(.12+.80*(1-b)))**.8);sc=.05*abs(math.sin(a*math.pi*4))*(math.sin(math.pi*b)**.5)
                V.append((x0+bel*q+sc,a*w*(1-.05*(1-b)),z0+(z1-z0)*b+.35*(1-b)*(abs(a)**2-1)*-1))
        return grid('sail',np.array(V),nn,m)
    sm=NT('sail');o=sm.n('ShaderNodeTexCoord').outputs['Object'];sp=sm.n('ShaderNodeSeparateXYZ',{'Vector':o})
    def seam(c,k):return sm.math('GREATER_THAN',sm.math('ABSOLUTE',sm.math('SUBTRACT',sm.math('FRACT',sm.math('MULTIPLY',c,k)),.5)),.475)
    ns=sm.n('ShaderNodeTexNoise',{'Vector':o,'Scale':.7,'Detail':6.});cc=sm.mix((.80,.70,.52,1),(.62,.50,.34,1),ns.outputs[0]);cc=sm.mix(cc,(.36,.26,.16,1),sm.math('MAXIMUM',seam(sp.outputs[1],.62),seam(sp.outputs[2],.55)))
    sm.set(sm.b.inputs['Base Color'],cc);sm.b.inputs['Roughness'].default_value=.95;tl=sm.n('ShaderNodeBsdfTranslucent',{'Color':cc});mx=sm.n('ShaderNodeMixShader',{0:.38,1:sm.b.outputs[0],2:tl.outputs[0]});sm.t.links.new(mx.outputs[0],sm.t.nodes['Material Output'].inputs[0])
    sail(1.3,7.8,4.6,14.5,2.6,sm.m);sail(16.8,2.4,4.9,7.6,.7,sm.m,17)
    R=Geo()
    for sd in(-1,1):
        for x in(-3.5,-1.6,.2,2.):tube(R,(.8,0,16.4),(x,sd*4.0,2.4),.035,5)
        tube(R,(1.05,sd*8.1,14.6),(-8,sd*2.9,3.2),.03,5);tube(R,(1.5,sd*7.4,4.6),(-5,sd*3.7,2.6),.035,5)
        for y in(2,4,6):tube(R,(.8,0,16.6),(1.05,sd*y,14.75),.025,4)
    tube(R,(.8,0,17),(16.6,0,7.6),.045,5);tube(R,(.8,0,17),(-14.,0,5.2),.045,5);R.obj('ropes',rope)
    C=Geo();
    for i in range(16):C.lathe([(.12,0),(.2,.25),(.2,.7),(.1,.9),(.13,1.05)],(4+(i%8)*.55,-.8+(i//8)*1.2,1.55),10)
    C.obj('jars',flat('clay',(.5,.25,.13),.85),smooth=True)
    for n_,x,y,h in(('stand1',-6,2.4,-1.),('stand2',-5.2,1.6,-1.7),('point',9.2,.9,-1.5),('w1',8.2,1.6,-1.4),('talk1',-13,.4,-1.6),('walk2',3,2.6,-1.6),('stand3',2,2.9,-2.8),('talk2',7.3,2.0,1.)):
        c=PP[n_];inst(c,x,y,1.62+1.9*max(0,x/15)**2.6+2.7*max(0,-x/15)**2.4,h,1.0)
    for o in list(bpy.context.scene.collection.objects):
        if o not in b4:bpy.context.scene.collection.objects.unlink(o);SH.objects.link(o)
PP={k:person(k) for k in('stand1','stand2','stand3','point','w1','talk1','talk2','walk2')};ship()
inst(SH,-17,72,-.1,.98);inst(SH,-175,300,0,.6);inst(SH,34,420,0,2.6);inst(SH,-190,560,0,.3,.9);inst(SH,-330,640,0,1.9);inst(SH,250,700,0,1.2,.9)
for i in range(16):inst(SH,-640+i*62+random.uniform(-9,9),shore(-640+i*62)-24,0,1.57,.8)
# ---------- sea
wm=NT('sea');o=wm.n('ShaderNodeTexCoord').outputs['Object'];nz=wm.n('ShaderNodeTexNoise',{'Vector':wm.n('ShaderNodeMapping',{'Vector':o,'Scale':(1.,1.7,1)}),'Scale':.9,'Detail':7.,'Roughness':.6})
wm.b.inputs['Base Color'].default_value=(.008,.055,.075,1);wm.b.inputs['Roughness'].default_value=.07;wm.b.inputs['IOR'].default_value=1.33;wm.set(wm.b.inputs['Normal'],wm.n('ShaderNodeBump',{'Height':nz.outputs[0],'Strength':.35,'Distance':.25}))
sea=obj(mesh('sea',[(-1,-1,0),(1,-1,0),(1,1,0),(-1,1,0)],[(0,1,2,3)],wm.m));m=sea.modifiers.new('o','OCEAN');m.geometry_mode='GENERATE';m.spatial_size=90;m.resolution=m.viewport_resolution=11 if SC>45 else 8;m.repeat_x=14;m.repeat_y=16;m.wave_scale=.75;m.choppiness=1.;m.wind_velocity=7;m.wave_scale_min=.05;m.time=2.3;sea.location=(-600,-90,0)
bpy.context.view_layer.update();bb=[sea.matrix_world@Vector(c) for c in sea.bound_box];print('sea',min(b.x for b in bb),max(b.x for b in bb),min(b.y for b in bb),max(b.y for b in bb),min(b.z for b in bb),max(b.z for b in bb))
v=NT('air');v.t.nodes.remove(v.b);sc=v.n('ShaderNodeVolumeScatter');sc.inputs['Density'].default_value=.00017;sc.inputs['Color'].default_value=(.90,.94,1,1);sc.inputs['Anisotropy'].default_value=.3;v.t.links.new(sc.outputs[0],v.t.nodes['Material Output'].inputs['Volume']);G=Geo();G.box(-1500,1500,-60,1900,-1,170);G.obj('air',v.m)
world('qwantani_morning_puresky',2.6,.75);sunlamp(236,24,5.2,(1,.80,.56),.7)
camera((0,0,6.5),(16,330,43),35,1920,1080);s.view_settings.exposure=.1
render(OUT,SC,SP)

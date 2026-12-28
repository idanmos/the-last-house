import bpy,bmesh,json,base64,math,random,os,sys
import numpy as np
from mathutils import Vector,Matrix,noise
D='/tmp/ar/'
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.use_denoising=True;s.cycles.denoiser='OPENIMAGEDENOISE'
    s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.03;s.cycles.max_bounces=6;s.cycles.diffuse_bounces=4;s.cycles.glossy_bounces=3;s.cycles.transparent_max_bounces=12
    s.cycles.sample_clamp_indirect=6;s.render.threads_mode='AUTO';s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.cycles.caustics_reflective=False;s.cycles.caustics_refractive=False
    return s
def lin(h):
    c=[((h>>k)&255)/255 for k in(16,8,0)];return tuple(x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
class NT:
    def __init__(s,name):
        s.m=bpy.data.materials.new(name);s.m.use_nodes=True;s.t=s.m.node_tree;s.b=s.t.nodes['Principled BSDF']
    def n(s,ty,inp={},**k):
        x=s.t.nodes.new(ty)
        for a,v in k.items():setattr(x,a,v)
        for a,v in inp.items():s.set(x.inputs[a],v)
        return x
    def set(s,i,v):
        if isinstance(v,bpy.types.NodeSocket):s.t.links.new(v,i)
        elif isinstance(v,bpy.types.Node):s.t.links.new(v.outputs[0],i)
        else:i.default_value=v
    def mix(s,a,b,f,mode='MIX'):
        x=s.t.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type=mode;s.set(x.inputs[0],f);s.set(x.inputs[6],a);s.set(x.inputs[7],b);return x.outputs[2]
    def math(s,op,a,b=0.,clamp=False):
        x=s.t.nodes.new('ShaderNodeMath');x.operation=op;x.use_clamp=clamp;s.set(x.inputs[0],a);s.set(x.inputs[1],b);return x.outputs[0]
    def ramp(s,f,pts):
        x=s.t.nodes.new('ShaderNodeValToRGB');s.set(x.inputs[0],f);e=x.color_ramp.elements
        while len(e)<len(pts):e.new(.5)
        for q,(p,c) in zip(e,pts):q.position=p;q.color=c if len(c)==4 else tuple(c)+(1,)
        return x.outputs[0]
_img={}
def img(p,data=False):
    k=(p,data)
    if k not in _img:
        i=bpy.data.images.load(p,check_existing=False)
        if data:i.colorspace_settings.name='Non-Color'
        _img[k]=i
    return _img[k]
def pbr(name,tex,scale=.25,tint=None,mode='MULTIPLY',tf=1.,bump=1.,rough=None,extra=None,val=1.,sat=1.,coord='Object',rot=(0,0,0)):
    """box-projected scan material; scale = repeats per metre"""
    N=NT(name);c=N.n('ShaderNodeTexCoord');mp=N.n('ShaderNodeMapping',{'Vector':c.outputs[coord],'Scale':(scale,)*3,'Rotation':rot})
    def T(k,data):return N.n('ShaderNodeTexImage',{'Vector':mp},image=img(f'{D}tex/{tex}_{k}_2k.jpg',data),projection='BOX',projection_blend=.25)
    col=T('diff',False).outputs[0]
    if val!=1 or sat!=1:col=N.n('ShaderNodeHueSaturation',{'Color':col,'Value':val,'Saturation':sat}).outputs[0]
    if tint:col=N.mix(col,tint,tf,mode)
    if extra:col=extra(N,c,col)
    N.set(N.b.inputs['Base Color'],col)
    r=T('rough',True).outputs[0];N.set(N.b.inputs['Roughness'],rough if rough is not None else r)
    if bump:  # height from the scan luminance: safe on every projected side
        g=N.n('ShaderNodeRGBToBW',{'Color':T('diff',True).outputs[0]});b=N.n('ShaderNodeBump',{'Height':g,'Strength':min(1,.55*bump),'Distance':.04/scale*.25});N.set(N.b.inputs['Normal'],b)
    N.b.inputs['Specular IOR Level'].default_value=.3
    return N.m
def flat(name,col,rough=.8,metal=0,var=.0,nscale=6):
    N=NT(name);c=col if len(col)==4 else tuple(col)+(1,)
    if var:
        t=N.n('ShaderNodeTexNoise',{'Vector':N.n('ShaderNodeTexCoord').outputs['Object'],'Scale':nscale,'Detail':6.});N.set(N.b.inputs['Base Color'],N.mix(c,tuple(x*(1-var) for x in c[:3])+(1,),t.outputs[0]))
    else:N.b.inputs['Base Color'].default_value=c
    N.b.inputs['Roughness'].default_value=rough;N.b.inputs['Metallic'].default_value=metal;return N.m
def link(o,col=None):(col or bpy.context.scene.collection).objects.link(o);return o
def mesh(name,v,f,mat=None,smooth=False,uv=None,col=None):
    m=bpy.data.meshes.new(name);v=np.asarray(v,'f4');
    if isinstance(f,np.ndarray):
        n=len(f);k=f.shape[1];m.vertices.add(len(v));m.vertices.foreach_set('co',v.ravel());m.loops.add(n*k);m.loops.foreach_set('vertex_index',f.ravel().astype('i4'));m.polygons.add(n);m.polygons.foreach_set('loop_start',np.arange(0,n*k,k,dtype='i4'));m.update(calc_edges=True)
    else:m.from_pydata(v.tolist(),[],f);m.update()
    if smooth:m.shade_smooth()
    li=np.empty(len(m.loops),'i4');m.loops.foreach_get('vertex_index',li)
    if uv is not None:u=m.uv_layers.new(name='UVMap');u.data.foreach_set('uv',np.asarray(uv,'f4')[li].ravel())
    if col is not None:a=m.color_attributes.new('Col','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.asarray(col,'f4').ravel())
    if mat:m.materials.append(mat)
    return m
def obj(m,loc=(0,0,0),rz=0,sc=1,name=None,col=None):
    o=bpy.data.objects.new(name or m.name,m);o.location=loc;o.rotation_euler=(0,0,rz);o.scale=(sc,)*3 if np.isscalar(sc) else sc;return link(o,col)
class Geo:
    """collects many simple solids into one mesh"""
    def __init__(s):s.v=[];s.f=[];s.n=0
    def add(s,v,f):
        s.v.append(np.asarray(v,'f4'));s.f+= [tuple(i+s.n for i in q) for q in f];s.n+=len(v);return s
    def box(s,x0,x1,y0,y1,z0,z1):
        return s.add([(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
    def lathe(s,prof,c=(0,0,0),n=32,a0=0,a1=2*math.pi,flute=0):
        full=abs(a1-a0-2*math.pi)<1e-6;N=n if full else n+1;v=[]
        for r,z in prof:
            for i in range(N):
                a=a0+(a1-a0)*i/n;q=r
                v.append((c[0]+q*math.cos(a),c[1]+q*math.sin(a),c[2]+z))
        f=[]
        for j in range(len(prof)-1):
            for i in range(n):
                k=(i+1)%N;f.append((j*N+i,j*N+k,(j+1)*N+k,(j+1)*N+i))
        f.append(tuple(range(N))[::-1]);f.append(tuple((len(prof)-1)*N+i for i in range(N)));return s.add(v,f)
    def prism(s,poly,y0,y1):  # polygon in x,z pushed along y
        n=len(poly);v=[(x,y0,z) for x,z in poly]+[(x,y1,z) for x,z in poly];return s.add(v,[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)])
    def obj(s,name,mat,bevel=0,smooth=False,**k):
        m=mesh(name,np.concatenate(s.v),s.f,mat);bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(m);bm.free()
        if smooth:m.shade_smooth();m.set_sharp_from_angle(angle=math.radians(38))
        o=obj(m,**k)
        if bevel:b=o.modifiers.new('b','BEVEL');b.width=bevel;b.segments=2;b.limit_method='ANGLE';b.angle_limit=.6
        return o
def capital(G,c,r,h):  # Corinthian: bell, two rows of acanthus leaves, corner volutes, abacus
    x,y,z=c;G.lathe([(r*.86,0),(r*.9,h*.3),(r*1.05,h*.7),(r*1.3,h*.88)],c,24)
    def leaf(a,z0,hh,w,out):
        v=[];f=[];K=7
        for k in range(K+1):
            t=k/K;rr=r*(.9+.12*t)+out*(t**3.2);zz=z0+hh*(math.sin(min(t*1.12,1.12)*math.pi/2.1));ww=w*(math.sin(math.pi*(.18+.8*t))**.7)*(1+.12*math.cos(k*math.pi))
            for q,d in((-1,-.05*r),(0,.05*r),(1,-.05*r)):
                v.append((x+(rr+d)*math.cos(a)-q*ww*math.sin(a),y+(rr+d)*math.sin(a)+q*ww*math.cos(a),z+zz))
        for k in range(K):
            for q in(0,1):f.append((k*3+q,k*3+q+1,k*3+q+4,k*3+q+3))
        G.add(v,f)
    for i in range(8):leaf(i*math.pi/4,0,h*.42,r*.36,r*.38);leaf((i+.5)*math.pi/4,h*.12,h*.58,r*.36,r*.42)
    for i in range(4):
        a=math.pi/4+i*math.pi/2;v=[];f=[];K=16;b=r*.09
        for k in range(K+1):
            t=k/K
            if t<.55:rr=r*(1+.75*(t/.55)**1.5);zz=h*(.45+.43*(t/.55))
            else:u=(t-.55)/.45*5;q=r*.2*(1-u/6.5);rr=r*1.72+q*math.sin(u)-0;zz=h*.80+q*math.cos(u)
            for sx,dz in((-1,0),(1,0)):v.append((x+rr*math.cos(a)-sx*b*math.sin(a),y+rr*math.sin(a)+sx*b*math.cos(a),z+zz))
        for k in range(K):f.append((2*k,2*k+1,2*k+3,2*k+2))
        G.add(v,f)
    s=r*1.42;v=[]
    for zz in(h*.88,h):
        for i in range(4):
            a=math.pi/4+i*math.pi/2;b=a+math.pi/2;p=(s*1.38*math.cos(a),s*1.38*math.sin(a));q=(s*1.38*math.cos(b),s*1.38*math.sin(b))
            for t in(0.04,.27,.5,.73,.96):
                k=1-.16*math.sin(math.pi*t);v.append((x+(p[0]+(q[0]-p[0])*t)*k,y+(p[1]+(q[1]-p[1])*t)*k,z+zz))
    G.add(v,[tuple(range(20))[::-1],tuple(range(20,40))]+[(i,(i+1)%20,(i+1)%20+20,i+20) for i in range(20)])
def column(G,c,r,H,capG=None,n=36):  # attic base, tapered shaft, capital
    x,y,z=c;b=r*1.0;G.box(x-r*1.42,x+r*1.42,y-r*1.42,y+r*1.42,z,z+r*.34)
    p=[(r*1.38,r*.34)];p+=[(r*(1.2+.19*math.sin(t)),r*(.34+.2*(1-math.cos(t)))) for t in np.linspace(.1,3.0,7)];p+=[(r*1.1,r*.86)];p+=[(r*(1.08+.12*math.sin(t)),r*(.86+.12*(1-math.cos(t)))) for t in np.linspace(.1,3.0,6)]
    hc=r*2.3;p+=[(r*(1-.14*t**1.7),r*1.15+(H-hc-r*1.15)*t) for t in np.linspace(0,1,9)];p+=[(r*.95,H-hc),(r*.95,H-hc+r*.1),(r*.86,H-hc+r*.1)]
    G.lathe(p,c,n);capital(capG or G,(x,y,z+H-hc+r*.08),r*.95,hc-r*.08)
def cornice(G,x0,x1,y0,y1,z,h,out,ends=True,dent=0):  # stepped mouldings that stand out toward -y
    st=[(0,.28,.25),(.28,.42,.45),(.42,.7,.85),(.7,.82,.95),(.82,1,1.1)]
    for a,b,o in st:e=out*o if ends else 0;G.box(x0-e,x1+e,y0-out*o,y1,z+h*a,z+h*b)
    if dent:
        n=int((x1-x0)/dent)
        for i in range(n):xx=x0+(i+.25)*(x1-x0)/n;G.box(xx,xx+dent*.5,y0-out*.68,y0,z+h*.28,z+h*.42)
def pediment(G,x0,x1,y0,y1,z,rise,out,th):  # raking cornices and back wall
    m=(x0+x1)/2;G.prism([(x0,z),(x1,z),(m,z+rise)],y0+out*.35,y1)
    for q,o in((1,1),(.6,1.25)):
        G.prism([(x0-out*o,z),(x0-out*o,z+th*q*.9),(m,z+rise+th*1.5*(1 if o>1 else .8)),(m,z+rise-th*.1)],y0-out*o,y1);G.prism([(x1+out*o,z),(m,z+rise-th*.1),(m,z+rise+th*1.5*(1 if o>1 else .8)),(x1+out*o,z+th*q*.9)],y0-out*o,y1)
def dec(s,t):return np.frombuffer(base64.b64decode(s),t)
_mc={}
def figmat(tex,color,rough,metal,kind,hascol):
    key=(tex,tuple(round(c,3) for c in color),kind,metal>.3)
    if key in _mc:return _mc[key]
    N=NT('fig_'+kind);c=tuple(min(1,x) for x in color)+(1,);col=c
    vc=N.n('ShaderNodeVertexColor',layer_name='Col').outputs[0] if hascol else None
    if tex and tex!='cloth':
        p=D+'people/'+tex
        if os.path.exists(p):
            im=N.n('ShaderNodeTexImage',image=img(p));col=N.mix(im.outputs[0],c,1.,'MULTIPLY')
            if kind=='hair':N.set(N.b.inputs['Alpha'],N.math('GREATER_THAN',im.outputs[1],.42))
    if vc is not None:col=N.mix(col,vc,1.,'MULTIPLY')
    if kind in('tunic','x') and metal<.3:
        t=N.n('ShaderNodeTexNoise',{'Vector':N.n('ShaderNodeTexCoord').outputs['Object'],'Scale':9.,'Detail':8.});col=N.mix(col,N.mix(col,(.72,.66,.58,1),1.,'MULTIPLY'),t.outputs[0])
        N.b.inputs['Sheen Weight'].default_value=.15
    if kind in('body','head'):N.b.inputs['Subsurface Weight'].default_value=.08;N.b.inputs['Subsurface Radius'].default_value=(.01,.004,.002)
    N.set(N.b.inputs['Base Color'],col);N.b.inputs['Roughness'].default_value=rough or .8;N.b.inputs['Metallic'].default_value=metal;_mc[key]=N.m;return N.m
def Yup(P):return np.stack([P[:,0],-P[:,2],P[:,1]],1)  # y-up, facing -z  ->  z-up, facing +y
def join(ms,name):
    c=bpy.data.collections.new(name)
    for m in ms:c.objects.link(bpy.data.objects.new(m.name,m))
    return c
def person(name,stone=None):
    ms=[]
    for q in json.load(open(f'{D}ex/{name}.json')):
        P=Yup(dec(q['p'],'f4').reshape(-1,3));I=dec(q['i'],'u4').reshape(-1,3)[:, [0,1,2]]
        if stone and q['name'] in('eyes','beard'):
            if q['name']=='eyes':continue
        uv=dec(q['uv'],'f4').reshape(-1,2) if q['uv'] else None
        if uv is not None:uv=np.stack([uv[:,0],1-uv[:,1]],1) if q['tex'].endswith('.jpgx') else uv
        c=dec(q['c'],'f4').reshape(-1,3) if q['c'] else None
        if c is not None:c=np.concatenate([c,np.ones((len(c),1),'f4')],1)
        mt=stone or figmat(q['tex'],q['color'],q['rough'],q['metal'],q['name'],c is not None)
        ms.append(mesh(name+q['name'],P,I,mt,True,uv,c))
    return join(ms,name)
def rugimg():
    if 'rug' in bpy.data.images:return bpy.data.images['rug']
    n=512;Y,X=np.mgrid[0:n,0:n]/n;red,blue,dark,cream,base=[np.array(q) for q in((.27,.035,.022),(.03,.05,.10),(.035,.025,.02),(.50,.40,.26),(.42,.33,.22))]
    k=np.tile(base,(n,n,1)).astype(float);x=np.abs((X*2)%1-.5);z=x*.12
    def b(c,a,e):
        k[(Y>=a)&(Y<e)]=c
    b(dark,0,.07);b(red,.07,.24);lz=np.abs(Y-.155)/.06+np.abs((X*4)%1-.5)*2.4;k[lz<.55]=cream;k[lz<.22]=dark;k[(Y>=.24)&(Y<.28+z)]=dark;b(dark,.46,.5);b(base*.72,.5,.62);b(blue,.62,.66);b(red*1.3,.84,.9)
    im=bpy.data.images.new('rug',n,n,float_buffer=True);im.colorspace_settings.name='Linear Rec.709';im.pixels.foreach_set(np.concatenate([k,np.ones((n,n,1))],2).astype('f4').ravel());im.pack();return im
def camel(name):
    ms=[]
    for q in json.load(open(f'{D}ex/{name}.json')):
        P=Yup(dec(q['p'],'f4').reshape(-1,3));I=dec(q['i'],'u4').reshape(-1,3);C=dec(q['c4'],'f4').reshape(-1,4).copy();ao=dec(q['ao'],'f4');uv=dec(q['uv'],'f4').reshape(-1,2) if q['uv'] else None
        k=q['name'];t=np.array(q['tint'])
        if k.startswith('body'):
            C2=np.where(C[:,3:]>.9,C[:,:3],C[:,:3]*1.6*t*.98);N=_mc.get('fur')
            if not N:
                Q=NT('fur');v=Q.n('ShaderNodeVertexColor',layer_name='Col').outputs[0];nz=Q.n('ShaderNodeTexNoise',{'Vector':Q.n('ShaderNodeMapping',{'Vector':Q.n('ShaderNodeTexCoord').outputs['Object'],'Scale':(60,60,16)}),'Scale':1.6,'Detail':5.});Q.set(Q.b.inputs['Base Color'],Q.mix(v,Q.mix(v,(.45,.42,.4,1),1.,'MULTIPLY'),nz.outputs[0]));Q.set(Q.b.inputs['Normal'],Q.n('ShaderNodeBump',{'Height':nz.outputs[0],'Strength':.5,'Distance':.012}));Q.b.inputs['Roughness'].default_value=.9;Q.b.inputs['Sheen Weight'].default_value=.25;N=_mc['fur']=Q.m
            ms.append(mesh(name+k,P,I,N,True,None,np.concatenate([C2,np.ones((len(C),1))],1)));continue
        if k=='hair':continue
        ids=np.floor((C[:,3]*255+.5)/16).astype(int);tri=ids[I[:,0]]
        N=_mc.get('gear')
        if not N:
            Q=NT('gear');v=Q.n('ShaderNodeVertexColor',layer_name='Col').outputs[0];w=Q.n('ShaderNodeTexNoise',{'Vector':Q.n('ShaderNodeTexCoord').outputs['Object'],'Scale':45.,'Detail':4.});Q.set(Q.b.inputs['Base Color'],Q.mix(v,Q.mix(v,(.45,.45,.45,1),1.,'MULTIPLY'),w.outputs[0]));Q.b.inputs['Roughness'].default_value=.85;N=_mc['gear']=Q.m
            Q=NT('rug');u=Q.n('ShaderNodeUVMap');mp=Q.n('ShaderNodeMapping',{'Vector':u,'Scale':(1,.9,1)});Q.set(Q.b.inputs['Base Color'],Q.n('ShaderNodeTexImage',{'Vector':mp},image=rugimg()));Q.b.inputs['Roughness'].default_value=.95;_mc['rug']=Q.m
        cc=np.concatenate([C[:,:3]*1.6,np.ones((len(C),1))],1)
        for r,mt in((tri==1,_mc['rug']),(tri!=1,N)):
            if r.any():ms.append(mesh(name+k,P,I[r],mt,True,uv,cc))
    return join(ms,name)
def inst(col,x,y,z,h=0,s=1):  # h: heading, 0 looks to +y
    o=bpy.data.objects.new(col.name,None);o.instance_type='COLLECTION';o.instance_collection=col;o.location=(x,y,z);o.rotation_euler=(0,0,h);o.scale=(s,)*3;return link(o)
def world(hdr,rot=0,strength=1.,bgmul=None):
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;t=w.node_tree;b=t.nodes['Background'];c=t.nodes.new('ShaderNodeTexCoord');m=t.nodes.new('ShaderNodeMapping');m.inputs['Rotation'].default_value=(0,0,rot);e=t.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(D+'tex/'+hdr+'.hdr')
    t.links.new(c.outputs['Generated'],m.inputs[0]);t.links.new(m.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],b.inputs[0]);b.inputs[1].default_value=strength;return w
def sunlamp(az,el,st,col=(1,.9,.76),ang=.6):  # az: direction the light comes from, degrees from +y clockwise
    l=bpy.data.lights.new('sun','SUN');l.energy=st;l.color=col;l.angle=math.radians(ang);o=link(bpy.data.objects.new('sun',l));a=math.radians(az);e=math.radians(el);d=Vector((math.sin(a)*math.cos(e),math.cos(a)*math.cos(e),math.sin(e)));o.rotation_euler=d.to_track_quat('Z','Y').to_euler();return o
def camera(eye,at,fov,W,H,shift=(0,0),dof=None):
    c=bpy.data.cameras.new('c');o=link(bpy.data.objects.new('c',c));o.location=eye;o.rotation_euler=(Vector(at)-Vector(eye)).to_track_quat('-Z','Y').to_euler();c.sensor_fit='VERTICAL';c.angle=math.radians(fov);c.shift_x,c.shift_y=shift;c.clip_end=60000
    s=bpy.context.scene;s.camera=o;s.render.resolution_x=W;s.render.resolution_y=H;return o
def render(path,scale=100,spp=64):
    s=bpy.context.scene;s.render.resolution_percentage=scale;s.cycles.samples=spp;s.render.filepath=path;s.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True)
def fbm(x,y,z,oct=5,H=.9,lac=2.1):return noise.fractal(Vector((x,y,z)),H,lac,oct)

# Run with blender -b --factory-startup --python-exit-code 1 -P offline/charger.py
# Sculpted surfaces in metres. The renderer supplies limb weights and gait at runtime.
import bpy,subprocess,json,math
from math import exp,sin,cos,sqrt
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
src="""const fs=require('fs');new Function(fs.readFileSync('dist/sculpt.js','utf8')+'; console.log(JSON.stringify([bayHorse,faceSculpt].map(({b,ix})=>[Array.from(b),Array.from(ix)])))')()"""
for n,(a,ix) in enumerate(json.loads(subprocess.check_output(['node','-e',src]))):
    name=['Bay','Pilgrim'][n]
    verts=[];colors=[]
    for i in range(0,len(a),9):
        x,y,z,nx,ny,nz,r,g,b=a[i:i+9]
        d=0
        if n==0:
            def region(u,v,w):return exp(-u*u-v*v-w*w)
            # Raised triceps, flank, cheek, and gluteus, recessed jugular groove.
            u=abs(x)
            d+=.031*region((u-.29)/.105,(y-1.115)/.28,(z+.535-.34*(y-1.1))/.118)
            d+=.026*region((u-.27)/.15,(y-1.19)/.28,(z-.635+.28*(y-1.21))/.17)
            d-=.016*region((u-.305)/.082,(y-1.126)/.22,(z-.408)/.071)
            d+=.012*region((u-.126)/.07,(y-1.783)/.093,(z+1.15)/.093)
            d-=.009*region((u-.175)/.101,(y-1.578)/.244,(z+.858+.69*(y-1.578))/.052)
            # Irregular star and tapered stripe, darker muzzle and lower legs
            front=(-z-1.28)+.71*(y-1.82)
            w=.008+.029*exp(-((y-1.938)/.054)**2)+.004*sin(87*y)
            mark=max(0,min(1,(w-abs(x+.006*sin(29*y)))*130))*max(0,min(1,(front+.023)*50))*max(0,min(1,(y-1.66)*20))
            glow=.94+.07*cos(11*z+7*y)+.014*sin(157*y-77*z+28*x)
            r,g,b=[max(0,min(255,k*glow*(1-mark)+s*mark)) for k,s in zip((r,g,b),(233,212,180))]
        else:
            # Soften the cheek to temple transition before subdivision.
            d=.002*exp(-((abs(x)-.05)**2+(y-1.589)**2)/.00055)
        verts.append((x+d*nx,-z-d*nz,y+d*ny))
        colors.append((r/255,g/255,b/255,1.0))
    me=bpy.data.meshes.new(name)
    me.from_pydata(verts,[],[ix[j:j+3] for j in range(0,len(ix),3)])
    me.update()
    ob=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(ob)
    bpy.context.view_layer.objects.active=ob
    attr=me.color_attributes.new('Albedo','FLOAT_COLOR','POINT')
    for j,c in enumerate(colors):attr.data[j].color=c
    me.color_attributes.active_color=attr
    mat=bpy.data.materials.new(name);mat.use_nodes=True
    node=mat.node_tree.nodes.new('ShaderNodeVertexColor');node.layer_name='Albedo'
    bs=mat.node_tree.nodes.get("Principled BSDF")
    mat.node_tree.links.new(node.outputs['Color'],bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value=.42 if n==0 else .63
    ob.data.materials.append(mat)
    for f in me.polygons:f.use_smooth=True
    sm=ob.modifiers.new('Clay polish','SMOOTH');sm.factor=.21;sm.iterations=2
    bpy.ops.object.modifier_apply(modifier=sm.name)
    sub=ob.modifiers.new("Finish","SUBSURF");sub.levels=1
    bpy.ops.object.modifier_apply(modifier=sub.name)
    # Retain extra detail at the face and hocks.
    dec=ob.modifiers.new('Riding LOD','DECIMATE');dec.ratio=.295 if n==0 else .48
    bpy.ops.object.modifier_apply(modifier=dec.name)
    print(name,len(ob.data.vertices),len(ob.data.polygons))
bpy.ops.export_scene.gltf(filepath=__import__('os').path.abspath('dist/rider.glb'),export_format='GLB',export_yup=True,export_animations=False)

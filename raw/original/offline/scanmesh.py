"""Blender 4.3, invoked by scans.py. Reduce source glTFs with their UVs intact."""
import bpy,json,sys
from pathlib import Path
path=Path(sys.argv[-1]).resolve()
for k,budget in json.loads((path/'budgets.json').read_text()).items():
 bpy.ops.wm.read_factory_settings(use_empty=True)
 data=json.loads((path/(k+'.gltf')).read_text())
 # Geometry only. Bind the base colours separately in the atlas packing pass.
 for a in ['images','samplers','textures','materials']:data.pop(a,None)
 for m in data['meshes']:
  for p in m['primitives']:p.pop('material',None)
 data['buffers'][0]['uri']=k+'.bin'
 scratch=path/'geometry.gltf'
 scratch.write_text(json.dumps(data))
 bpy.ops.import_scene.gltf(filepath=str(scratch),merge_vertices=True)
 obj=next(o for o in bpy.context.scene.objects if o.type=='MESH')
 bpy.context.view_layer.objects.active=obj
 obj.select_set(True)
 mod=obj.modifiers.new('Phone mesh','DECIMATE')
 mod.ratio=min(1,budget/len(obj.data.polygons))
 bpy.ops.object.modifier_apply(modifier=mod.name)
 M=obj.data
 M.calc_loop_triangles()
 vertices={}
 idx=[]
 def encode(c):return [round(float(n),6) for n in c]
 for tri in M.loop_triangles:
  for i in tri.loops:
   v=M.vertices[M.loops[i].vertex_index]
   p=obj.matrix_world@v.co
   n=obj.matrix_world.to_3x3()@v.normal
   u,t=M.uv_layers.active.data[i].uv
   attrs=tuple(encode([p.x,p.z,-p.y,n.x,n.z,-n.y,u,1-t]))
   idx.append(vertices.setdefault(attrs,len(vertices)))
 (path/(k+'.mesh')).write_text(json.dumps([list(vertices),idx]))
 print(k,len(vertices),len(idx)//3,flush=True)

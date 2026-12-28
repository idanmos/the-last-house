"""Run python offline/scans.py path/to/cache from the repo root. Uses CC0 glTF 1k assets from Poly Haven."""
import sys,subprocess,hashlib,urllib.request,json,base64,struct
from pathlib import Path
import numpy as np
from PIL import Image
cache=Path(sys.argv[1]).resolve()
cache.mkdir(exist_ok=True,parents=True)
assets={'food_pomegranate_01':442,'food_apple_01':296,'wicker_basket_01':4260,'planter_pot_clay':743,'tree_stump_01':1640,'rock_07':680}
walls=['old_sandstone_02','clay_plaster','weathered_brown_planks','brown_leather']
for k in list(assets)+walls:
 f=cache/(k+'.json')
 if not f.exists():urllib.request.urlretrieve('https://api.polyhaven.com/files/'+k,f)
 g=json.loads(f.read_text())['gltf']['1k']['gltf']
 def get(name,value):
  fn=cache/(k+name)
  if not fn.exists(): urllib.request.urlretrieve(value['url'],fn)
  assert hashlib.md5(fn.read_bytes()).hexdigest()==value['md5']
 if k in assets:get('.gltf',g)
 for file,v in g['include'].items():
  if file.endswith('.bin') and k in assets:get('.bin',v)
  if 'diff' in file:get('.jpg',v)
  if 'nor_gl' in file and k in walls:get('-n.jpg',v)
(cache/'budgets.json').write_text(json.dumps(assets))
subprocess.run(['blender','-t','3','-b','--factory-startup','--disable-autoexec','--python-exit-code','2','--python','offline/scanmesh.py','--',str(cache)],check=True)
def packed(data):
 return base64.b64encode(data).decode()
def tile(name):
 return Image.open(cache/(name+'.jpg')).convert('RGB').resize((256,256),Image.Resampling.LANCZOS)
result={}
for k in assets:
 v,i=json.loads((cache/(k+'.mesh')).read_text())
 pos=np.array(v)
 vertices=np.column_stack((pos[:,:3]*30000,pos[:,3:6]*32767,pos[:,6:8]*32767))
 assert np.abs(vertices).max()<=32767
 pal=tile(k).quantize(colors=256,dither=Image.Dither.NONE)
 result[k]=[packed(np.round(vertices).astype('<i2')),packed(np.array(i,'<u2')),packed(bytes(pal.getpalette())+pal.tobytes())]
relief={}
for k in walls:
 n=np.asarray(tile(k+'-n')).astype(float)
 if k=='brown_leather':d=(n[:,:,0]-128)*.28+196
 else:
  d=np.asarray(tile(k).convert('L')).astype(float)
  d=(d-d.mean())*{'old_sandstone_02':1.8,'clay_plaster':1.3,'weathered_brown_planks':1.14}[k]+(186 if k=='weathered_brown_planks' else 209)
 # PNG/JPEG normal y is upward. GPU UV derivatives follow rows of the map.
 layer=np.stack((d,128+(128-n[:,:,0])*1.85,128+(n[:,:,1]-128)*1.85),axis=2)
 if k=='weathered_brown_planks':
  layer=layer.transpose(1,0,2)[:,:,[0,2,1]]
 relief[k]=packed(np.clip(layer,0,255).astype('u1').tobytes())
out='// Original CC0 meshes & materials via Poly Haven. See offline/scans.py and CREDITS.md.\n'
Path('dist/scans.js').write_text(out+'const recoveredModels='+json.dumps(result,indent=1)+';\nconst studyMaterials='+json.dumps(relief,indent=1)+';\n')

import json,urllib.request,os,sys
from concurrent.futures import ThreadPoolExecutor
op=urllib.request.build_opener();op.addheaders=[('User-Agent','asset-fetch')]
J=[]
for a in sys.argv[1:]:
  d=json.load(op.open('https://api.polyhaven.com/files/'+a))['gltf']['1k']['gltf']
  os.makedirs('src/'+a,exist_ok=True);J.append((d['url'],f'src/{a}/m.gltf',d['size']))
  for k,v in d['include'].items():
    os.makedirs(os.path.dirname(f'src/{a}/{k}'),exist_ok=True);J.append((v['url'],f'src/{a}/{k}',v['size']))
print(len(J),sum(x[2] for x in J)/1e6,'MB')
def g(x):
  if not os.path.exists(x[1]):open(x[1],'wb').write(op.open(x[0]).read())
list(ThreadPoolExecutor(8).map(g,J))

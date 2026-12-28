# writes caesarea.js: the ground round the town for the game's land, the places, and the hand-over to baked.js
import json,zlib,base64
from geo import *
Z=8.; e=np.arange(-760,520+Z,Z); n=np.arange(-760,860+Z,Z); E_,N_=np.meshgrid(e,n); y=np.round(ground(E_,N_)*50).astype('<i2'); by=np.diff(y.astype('i4'),axis=1,prepend=0).astype('<i2').reshape(-1).view('u1').reshape(-1,2).T.tobytes()
s=json.load(open('scene2.json')); k={a:[round(80192-z),round(-32335+x)] for a,(x,z) in s['kit'].items()}; k['north']=k['court']=k['quay']
q=CITY.en(-IW,5*IL); F=Fr(q[0],q[1],CITY.deg); fires=[[-477,33.7,-560,3]]+[[round(float(v[0]),2),5.42,round(float(-v[1]),2),.45] for v in(F.en(28.4,57),F.en(33.6,57))]
js=open('caesarea.tpl.js').read().replace('@GRID@',base64.b64encode(zlib.compress(by,9)).decode()).replace('@W@',str(len(e))).replace('@H@',str(len(n))).replace('@KIT@',json.dumps(k)).replace('@FIRES@',json.dumps(fires)).replace('@WATER@',json.dumps(s['water']))
import hashlib; js=js.replace('@V@',hashlib.md5(open('../v2/out/baked/caesarea.txt','rb').read()).hexdigest()[:8])      # new data, new address
open('caesarea.js','w').write(js); print(len(js))

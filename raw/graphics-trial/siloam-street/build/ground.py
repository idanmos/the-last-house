import numpy as np,json,zlib,base64
G=dict(sq=(-19,556.5,.25),pool=(-34,-67,.2),street=(-5.4,18,.15)); h=[]; b=b''
for n,(x,s,z) in G.items(): a=np.load(f'walk_{n}.npy'); d=np.diff(a.astype(int),axis=1,prepend=0).astype('<i2'); b+=d.view('u1').reshape(-1,2)[:,0].tobytes()+d.view('u1').reshape(-1,2)[:,1].tobytes(); h.append(dict(x=x,s=s,z=z,w=a.shape[1],h=a.shape[0])); print(n,a.shape,(a==32767).mean())
E=np.load('probe.npy'); b+=(np.sqrt(E.clip(0,16)/16)*255).round().astype('u1').tobytes(); st=json.load(open('street.json'))
open('../web/w/ground.txt','w').write(base64.b64encode(zlib.compress(b,9,-15)).decode()); json.dump(dict(grids=h,probe=[E.shape[0],9,-72,2],**st),open('../web/w/street.json','w'))
print(len(b),E.mean((0,1)).round(2))

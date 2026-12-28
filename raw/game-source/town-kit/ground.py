import numpy as np,json,zlib,base64
G=dict(street=(-5.4,-2,.15),sq=(-19.6,560,.25),pool=(-35,-63,.2)); h=[]; b=b''
for n,(x,s,z) in G.items(): a=np.load(f'walk_{n}.npy'); d=np.diff(a.astype(int),axis=1,prepend=0).astype('<i2'); q=d.view('u1').reshape(-1,2); b+=q[:,0].tobytes()+q[:,1].tobytes(); h.append(dict(x=x,s=s,z=z,w=a.shape[1],h=a.shape[0]))
st=json.load(open('street.json')); a=[t[0] for t in st['treads'] if t[1]-t[0]>2.5 and t[0]>187.5][0]+.1; print(json.dumps(dict(grids=h,podium=[.9,4,round(a-.05,2),round(a+3.65,2)],**st))); print(base64.b64encode(zlib.compress(b,9)[2:-4]).decode())

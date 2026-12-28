# The whole city from far away: only the large faces of every pack, one flat colour each. Appended to the light file.
import numpy as np,base64,gzip,json,struct,glob
exec(open('repack.py').read().split('def do(t)')[0].split('st=[0,0,0.]')[0].split('A=np.fromfile')[0])
def dec(raw):
    h=struct.unpack('<I',raw[:4])[0]; d=np.frombuffer(raw,'u1',offset=4+h); n=len(d)//27; b=np.full((n,28),255,'u1'); ch=[c for c in range(28) if c!=23]; s=0
    for i in range(0,n,1024): m=min(1024,n-i); b[i:i+m,ch]=np.cumsum(d[s:s+27*m].reshape(27,m),1,dtype='u1').T; s+=27*m
    return b
MEAN={1:.42,2:.52,3:.52,4:.42,5:.5,7:.2,9:.45,10:.55,28:.5}; ids=[];cnt=[];PP=[];CC=[]
for f in sorted(glob.glob('packs6/b1_*.txt')):
    for l in open(f).read().split('\n'):
        if '\t' not in l: continue
        i,t=l.split('\t'); b=dec(gzip.decompress(base64.b64decode(t))); P=b[:,:12].copy().view('<f4').reshape(-1,3,3); x=b[::3,24]; n=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); a=np.linalg.norm(n,axis=1)/2; tall=np.ptp(P[:,:,1],axis=1)
        k=((a>5)|((a>1.6)&(tall>2.5)))&np.isin(x,list(MEAN)); 
        if not k.any(): continue
        c=np.minimum(b[:,20:23].reshape(-1,3,3)[k].mean(1)*1.3125/255,1)**2*np.array([MEAN[v] for v in x[k]])[:,None]
        ids.append(i); cnt.append(int(k.sum())); PP.append(P[k]); CC.append(c)
P=np.concatenate(PP); C=(np.sqrt(np.concatenate(CC))*255).round().astype('u1'); q=(P.reshape(-1,3)*np.array([25,100,20])).round().astype('<i2'); print('far tris',len(P),'pages',len(ids),P.reshape(-1,3).min(0),P.reshape(-1,3).max(0))
d=np.diff(q,axis=0,prepend=np.zeros((1,3),'<i2')).astype('<i2').T; b=d.copy().view('u1').reshape(3,-1,2); planes=np.concatenate([b[:,:,0].ravel(),b[:,:,1].ravel()]); dc=np.diff(C,axis=0,prepend=np.zeros((1,3),'u1')).astype('u1').T.ravel()
meta=json.dumps(dict(ids=ids,n=cnt)).encode(); far=struct.pack('<I',len(meta))+meta+planes.tobytes()+dc.tobytes()
L=gzip.decompress(base64.b64decode(open('../gnew/regions/light.bin.txt').read())); nx,nz,K,_=np.frombuffer(L[:16],'<i4'); base=16+nx*nz*2+nx*nz*K*8; out=L[:base]+far; z=gzip.compress(out,9); open('../gnew/regions/light.bin.txt','wb').write(base64.b64encode(z)); print('MB',len(z)/1e6,'far alone',len(gzip.compress(far,9))/1e6)

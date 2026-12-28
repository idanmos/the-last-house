# Takes the old corner darkening out of the phone packs: the traced light does that work now. Same triangles, new colours.
import numpy as np, base64, gzip, json, glob, os, sys, struct
A=np.fromfile('city_ao.bin','f4').reshape(-1,7); N=np.fromfile('city.bin','f4').reshape(-1,7); assert len(A)==len(N) and (A[:,:3]==N[:,:3]).all()
key=lambda x,y,z,t:(np.round(x*50).astype('i8')+200000)*(1<<42)+(np.round(z*50).astype('i8')+200000)*(1<<22)+(np.round(y*25).astype('i8')+30000)*64+t
K=key(A[:,0],A[:,1],A[:,2],A[:,6].round().astype('i8')); o=np.argsort(K,kind='stable'); K=K[o]; ca=(A[o,3:6]*255/1.3125); cn=(N[o,3:6]*255/1.3125)
st=[0,0,0.]
def fix(raw):
    h=struct.unpack('<I',raw[:4])[0]; meta=json.loads(raw[4:4+h]); d=np.frombuffer(raw,'u1',offset=4+h); n=len(d)//27; b=np.full((n,28),255,'u1'); ch=[c for c in range(28) if c!=23]; s=0
    for i in range(0,n,1024):
        m=min(1024,n-i); b[i:i+m,ch]=np.cumsum(d[s:s+27*m].reshape(27,m),1,dtype='u1').T; s+=27*m
    v=b[:,:12].copy().view('<f4').reshape(-1,3); c=b[:,20:23].astype('f4'); k=key(v[:,0],v[:,1],v[:,2],b[:,24].astype('i8')); lo=np.searchsorted(K,k); best=np.full(n,9e9); at=np.full(n,-1)
    for j in range(24):
        q=np.minimum(lo+j,len(K)-1); e=np.where(K[q]==k,np.abs(ca[q]-c).max(1),9e9); w=e<best; best[w]=e[w]; at[w]=q[w]
    ok=best<3; st[0]+=n; st[1]+=ok.sum(); new=c.copy(); new[ok]=cn[at[ok]]; near=(best<9e8)&~ok; r=cn[at[near]]/np.maximum(ca[at[near]],1); new[near]=c[near]*np.clip(r,1,2.9); st[2]+=near.sum()
    b[:,20:23]=new.round().clip(0,255).astype('u1'); out=[]
    for i in range(0,n,1024): x=b[i:i+1024,ch].T; out.append(np.diff(x,axis=1,prepend=np.zeros((27,1),'u1')).astype('u1').tobytes())
    return raw[:4+h]+b''.join(out)
def do(t): return base64.b64encode(gzip.compress(fix(gzip.decompress(base64.b64decode(t))),9,mtime=0)).decode()
R='../gnew/regions/'; os.makedirs('packs',exist_ok=True)
for f in sorted(glob.glob(R+'b[12]_*.txt'))+[R+'start.bin.txt']:
    s=open(f).read(); a=list(st)
    if 'start' in f: r=do(s)
    else: r='\n'.join((l[:l.index('\t')+1]+do(l[l.index('\t')+1:])) if '\t' in l else l for l in s.split('\n'))
    open('packs/'+os.path.basename(f),'w').write(r); d=st[0]-a[0]; 
    if d and ((st[1]-a[1])/d<.9): print(os.path.basename(f),d,'same',round((st[1]-a[1])/d,3),'near',round((st[2]-a[2])/d,3))
print('all',st,st[1]/st[0],(st[1]+st[2])/st[0])

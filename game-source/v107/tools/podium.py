# The podium at the foot of the southern wall wears the wall's ashlar, not the paving, in the phone packs too
import numpy as np,base64,gzip,struct,glob,os
ch=[c for c in range(28) if c!=23]; tot=0
def fix(raw):
    global tot
    h=struct.unpack('<I',raw[:4])[0]; dd=np.frombuffer(raw,'u1',offset=4+h); n=len(dd)//27; b=np.full((n,28),255,'u1'); s=0
    for k in range(0,n,1024): m=min(1024,n-k); b[k:k+m,ch]=np.cumsum(dd[s:s+27*m].reshape(27,m),1,dtype='u1').T; s+=27*m
    f=b[:,:20].copy().view('<f4').reshape(-1,5); t=f.reshape(-1,3,5); q=(b[::3,24]==1)&(t[:,:,0].min(1)>-276.7)&(t[:,:,0].max(1)<-269.9)&(t[:,:,1].min(1)>-17.1)&(t[:,:,1].max(1)<-10.9)&(t[:,:,2].min(1)>-155.1)&(t[:,:,2].max(1)<125.1)
    if not q.any(): return raw
    q=np.repeat(q,3); tot+=int(q.sum()); f[q,3:]*=4.5/8; b[:,:20]=f.copy().view('u1').reshape(-1,20); b[q,24]=3; out=[]
    for i in range(0,n,1024): x=b[i:i+1024,ch].T; out.append(np.diff(x,axis=1,prepend=np.zeros((27,1),'u1')).astype('u1').tobytes())
    return raw[:4+h]+b''.join(out)
for f in sorted(glob.glob('packs6/*')):
    s=open(f).read(); L=[]; ch_=False
    for l in s.split('\n'):
        if not l: L.append(l); continue
        head,_,body=l.rpartition('\t'); a=gzip.decompress(base64.b64decode(body)); z=fix(a)
        if z is not a and z!=a: ch_=True; body=base64.b64encode(gzip.compress(z,9,mtime=0)).decode()
        L.append(head+('\t' if head else '')+body)
    if ch_:
        r='\n'.join(L); p='../gnew/regions/'+os.path.basename(f); os.remove(p); open(p,'w').write(r); print(f,'changed')
print('vertices',tot)

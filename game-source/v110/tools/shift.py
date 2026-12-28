# The slope east of the Temple Mount went down to the foot of the wall: move what stands on it in the phone packs by the same amount
import numpy as np,json,base64,gzip,struct,glob,os
h=lambda f:np.array(json.load(open(f))['o'],'f4').reshape(-1,422)/20
D=h('ground.json')-h('ground_old.json'); ch=[c for c in range(28) if c!=23]; cnt=[0]
def d(x,z):
    u=np.clip((x+938)/3,0,420.999); v=np.clip((z+980)/3,0,843.999); i,j=u.astype(int),v.astype(int); a,b=u-i,v-j; q=D.copy(); return (D[j,i]*(1-a)+D[j,i+1]*a)*(1-b)+(D[j+1,i]*(1-a)+D[j+1,i+1]*a)*b
def fix(raw):
    h_=struct.unpack('<I',raw[:4])[0]; dd=np.frombuffer(raw,'u1',offset=4+h_); n=len(dd)//27; b=np.full((n,28),255,'u1'); s=0
    for k in range(0,n,1024): m=min(1024,n-k); b[k:k+m,ch]=np.cumsum(dd[s:s+27*m].reshape(27,m),1,dtype='u1').T; s+=27*m
    v=b[:,:12].copy().view('<f4').reshape(-1,3); t=v.reshape(-1,3,3); tex=b[::3,24]; ok=(t[:,:,2].min(1)>=np.where(t[:,:,0].min(1)>=-271,159.9,124.9))&~((t[:,:,0].max(1)>200)&np.isin(tex,(1,3,4,10))); ok=np.repeat(ok,3); e=d(v[:,0],np.maximum(v[:,2],161)); e[~ok]=0
    if abs(e).max()<.02: return raw
    cnt[0]+=int((abs(e)>.02).sum()); v[:,1]+=e; b[:,4:8]=v[:,1:2].copy().view('u1'); out=[]
    for i in range(0,n,1024): x=b[i:i+1024,ch].T; out.append(np.diff(x,axis=1,prepend=np.zeros((27,1),'u1')).astype('u1').tobytes())
    return raw[:4+h_]+b''.join(out)
do=lambda t:base64.b64encode(gzip.compress(fix(gzip.decompress(base64.b64decode(t))),9,mtime=0)).decode()
os.makedirs('packs6',exist_ok=True); ch_=[]
for f in sorted(glob.glob('packs/*')):
    s=open(f).read(); r=do(s) if 'start' in f or 'first' in f else '\n'.join((l[:l.index('\t')+1]+do(l[l.index('\t')+1:])) if '\t' in l else l for l in s.split('\n'))
    c=cnt[0]; n='packs6/'+os.path.basename(f)
    old=gzip.decompress(base64.b64decode(s)) if 'start' in f or 'first' in f else None
    open(n,'w').write(r); 
print('moved vertices',cnt)

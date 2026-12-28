# the same change inside the phone packs: recolour the cloth of the four awnings (textures 6 and 21), keeping each vertex's light
import numpy as np,base64,gzip,struct,glob,os,sys
src,out=sys.argv[1:3]; ch=[c for c in range(28) if c!=23]; tot=0; X=-506.85
A=[((X-4.6,X-2.0,-163.9,-156.7),0x9d3d32,0x9a8468),((X+2.1,X+4.6,-163.9,-160.8),0xcc9141,0xcdb58a),((X+2.1,X+4.6,-159.4,-156.7),0xcc9141,0xb79f78),((X-4.6,X+4.6,-156.69,-152.6),0x265572,0xc4ad84)]
rgb=lambda c:np.array([c>>16,c>>8&255,c&255],'f4')
def fix(raw):
    global tot
    h=struct.unpack('<I',raw[:4])[0]; dd=np.frombuffer(raw,'u1',offset=4+h); n=len(dd)//27; b=np.full((n,28),255,'u1'); s=0
    for k in range(0,n,1024): m=min(1024,n-k); b[k:k+m,ch]=np.cumsum(dd[s:s+27*m].reshape(27,m),1,dtype='u1').T; s+=27*m
    v=b[:,:12].copy().view('<f4').reshape(-1,3); q=0
    for (x0,x1,z0,z1),old,new in A:
        c=b[:,20:23].astype('f4'); o=rgb(old); f=(c@o)/(o@o); same=np.abs(c-f[:,None]*o).max(1)<9
        k=np.isin(b[:,24],(6,21))&(v[:,0]>x0)&(v[:,0]<x1)&(v[:,2]>z0)&(v[:,2]<z1)&same&(f>.12); k=np.repeat(k.reshape(-1,3).all(1),3)
        b[k,20:23]=np.clip(f[k,None]*rgb(new),0,255).round().astype('u1'); q+=int(k.sum())
    if not q: return raw
    tot+=q; o=[]
    for i in range(0,n,1024): x=b[i:i+1024,ch].T; o.append(np.diff(x,axis=1,prepend=np.zeros((27,1),'u1')).astype('u1').tobytes())
    return raw[:4+h]+b''.join(o)
for f in sorted(glob.glob(src+'/*.txt')):
    s=open(f).read(); n0=tot
    if 'light' in f or not s: continue
    try:
        L=s.split('\n') if '\t' in s else None
        do=lambda t:(lambda raw:(lambda r:t if r is raw else base64.b64encode(gzip.compress(r,9,mtime=0)).decode())(fix(raw)))(gzip.decompress(base64.b64decode(t)))
        r='\n'.join((l[:l.index('\t')+1]+do(l[l.index('\t')+1:])) if '\t' in l else l for l in L) if L else do(s)
    except Exception as e: print('skipped',os.path.basename(f),repr(e)[:80]); continue
    if tot>n0: os.makedirs(out,exist_ok=True); open(out+'/'+os.path.basename(f),'w').write(r); print(os.path.basename(f),tot-n0)
print('vertices',tot)

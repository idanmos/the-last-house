# Joins the packed pieces into the site's files in out/baked/:  <id>.txt (map of the pieces, far level, walking grid, pictures), <id>_m0.. (middle level), <id>_n0.. (finest level)
import json,glob,os,zlib,base64,numpy as np
site=json.load(open('site.json')); id=site['id']; os.makedirs('out/baked',exist_ok=True); L=sum((json.load(open(f)) for f in glob.glob('w/list_*.json')),[]); L.sort(key=lambda r:[int(v) for v in r['k'].split('_')])
rd=lambda r,l:open(f"w/{r['k']}_{l}.txt").read(); b64=lambda b:base64.b64encode(b).decode(); defl=lambda b:(lambda c:c.compress(b)+c.flush())(zlib.compressobj(9,zlib.DEFLATED,-15))
main=[]
def line(s): main.append(s); return len(main)      # line 0 is the map
for r in L: r['l'][2]['line']=line(rd(r,2)); r['l'][2]['f']=id
files={}
for lv,n,ch in((0,site.get('near',3),'n'),(1,site.get('mid',1),'m')):      # neighbouring pieces share a file; the host allows few files, so each holds many
    L2=sorted(L,key=lambda r:(int(r['k'].split('_')[1]),int(r['k'].split('_')[0]))); tot=sum(r['l'][lv]['kb'] for r in L); s=0
    for r in L2: q=min(n-1,int(s/tot*n)); s+=r['l'][lv]['kb']; f=f'{id}_{ch}{q}'; r['l'][lv]['f']=f; T=files.setdefault(f,[]); r['l'][lv]['line']=len(T); T.append(rd(r,lv))
for r in L:
    for q in r['l']: q.pop('kb',0)
w=np.load('walk.npz'); a=w['a']; TS=int(site.get('tile',64)/float(w['z'])); tiles=[]
for j in range(0,a.shape[0],TS):
    row=[]
    for i in range(0,a.shape[1],TS):
        t=np.full((TS,TS),-32768,'<i2'); q=a[j:j+TS,i:i+TS]; t[:q.shape[0],:q.shape[1]]=q
        if (t==t[0,0]).all() and abs(int(t[0,0]))>=32767: row.append(0 if t[0,0]>0 else -1); continue     # 0 = blocked, -1 = not ours
        d=np.diff(t.astype('i4'),axis=1,prepend=0).astype('<i2').reshape(-1); by=d.view('u1').reshape(-1,2).T; row.append(line(b64(defl(by.tobytes()))))
    tiles.append(row)
m=np.load('mesh.npz'); q=m['N'][:,1]>.8; P=m['P'][q]; K0=np.load('light.npz')['K'][q,0]; z=float(w['z']); i=((P[:,0]-float(w['x0']))/z).astype(int); j=((P[:,2]-float(w['z0']))/z).astype(int); ok=(i>=0)&(j>=0)&(i<a.shape[1])&(j<a.shape[0]); P,K0,i,j=P[ok],K0[ok],i[ok],j[ok]; h=a[j,i]; ok=(np.abs(h)<32767)&(np.abs(h/50+float(w['base'])-P[:,1])<.35)
sw=int(np.ceil(a.shape[1]*z/3)); c=((P[ok,2]-float(w['z0']))/3).astype(int)*sw+((P[ok,0]-float(w['x0']))/3).astype(int); M=sw*int(np.ceil(a.shape[0]*z/3)); n=np.bincount(c,minlength=M); s=np.bincount(c,K0[ok],minlength=M)/np.maximum(n,1); sky=line(b64(defl(np.where(n>0,1+np.sqrt(s.clip(0,1))*254,0).astype('u1').tobytes()))); print('sky map',(n>0).sum())      # the sky each 3 m of floor sees
meta=dict(id=id,gx=site['gx'],gz=site['gz'],pieces=L,walk=dict(x0=float(w['x0']),z0=float(w['z0']),z=float(w['z']),n=TS,sw=sw,sky=sky,base=float(w['base']),tiles=tiles),extra=json.load(open('extra.json')) if os.path.exists('extra.json') else {})
for k in('art','art5'):
    if os.path.exists(k+'.webp'): meta[k]=line(b64(open(k+'.webp','rb').read()))
open(f'out/baked/{id}.txt','w').write('\n'.join([json.dumps(meta,separators=(',',':'))]+main))
for f,T in files.items(): open(f'out/baked/{f}.txt','w').write('\n'.join(T))
for f in sorted(glob.glob(f'out/baked/{id}*')): print(f,os.path.getsize(f)>>10,'KB')

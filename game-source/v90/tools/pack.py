import numpy as np,json,base64,subprocess,os,sys
os.makedirs('raw',exist_ok=True)
PLAN={'m0':[8066,3600,800],**{k:[3000,750] for k in('m1','m2','m3','f0','f1','f2')},'body_male':[9999,5200,1500],'body_female':[5200,1500],'tunic_m':[9000,4400,1600],'tunic_ml':[4800,1700],'tunic_f':[4800,1700],'tallit':[4200,2200,700],'veil_f':[3200,1100],'hair_m':[3344,1500,600],'hair_f':[3200,900],'lash_m':[400],'lash_f':[400]}
M={}
def hands(m):   # one hand's skin was cut away with the face; mirror the other
    X=m['p'][m['tri']][:,:,0]; a=m['tri'][~(X>.3).any(1)]; b=m['tri'][(X<-.3).any(1)]; n=len(m['p']); f=np.array([-1,1,1]); R=np.array([0,1,2,3,4,8,9,10,5,6,7,14,15,16,11,12,13,20,21,22,17,18,19])
    for k,v in dict(p=m['p']*f,n=m['n']*f,uv=m['uv'],w=m['w'],j=R[m['j']],id=m['id']).items(): m[k]=np.concatenate([m[k],v])
    u,i=np.unique(np.concatenate([a,b[:,[0,2,1]]+n]),return_inverse=True); m['tri']=i.reshape(-1,3)
    for k in('p','n','uv','w','j','id'): m[k]=m[k][u]
def edge(m,k_):   # rounds the stepped edges the cloth grid leaves
    t=m['tri']; e=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]); k=np.sort(e,1); _,i,c=np.unique(k,axis=0,return_index=True,return_counts=True); b=k[i[c==1]]; n=len(m['p']); P=m['p'].copy(); from scipy.sparse import coo_matrix
    A=coo_matrix((np.ones(2*len(b)),(np.r_[b[:,0],b[:,1]],np.r_[b[:,1],b[:,0]])),(n,n)).tocsr(); d=np.asarray(A.sum(1)).ravel(); on=d==2; neck=on&(P[:,1]>1.3)&(abs(P[:,0])<.2)
    F=coo_matrix((np.ones(6*len(t)),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)).tocsr(); F.data[:]=1; fd=np.asarray(F.sum(1)).ravel(); P0=P.copy()
    for r in range(60):
        for l in(.5,-.51): P[on]+=l*(A@P/np.maximum(d,1)[:,None]-P)[on]
    for r in range(30): P[neck]+=.5*(A@P/np.maximum(d,1)[:,None]-P)[neck]
    ring=(F@on.astype(float)>0)&~on
    for r in range(6): P[ring]+=.5*(F@P/np.maximum(fd,1)[:,None]-P)[ring]
    from scipy.spatial import cKDTree; sx='female' if k_=='tunic_f' else 'male'; z=np.load('out/stage1.npz'); u=np.unique(z['FC']); V,N=z[sx+'_v'][u],z[sx+'_n'][u]; T=cKDTree(V)
    for r in range(4):
        q=np.where(on|ring|neck)[0]; q=q[P[q,1]>1.2]; d_,i=T.query(P[q],k=4); w=1/(d_+1e-3); w/=w.sum(1,keepdims=True); nn=(N[i]*w[...,None]).sum(1); h=((P[q]-(V[i]*w[...,None]).sum(1))*nn).sum(1); P[q]+=nn*np.clip(.009-h,0,.03)[:,None]
    m['p']=P
for k in PLAN:
    m=dict(np.load(f'out/{k}.npz')); M[k]=m
    if k[0] in 'mf' and len(k)==2: m['tri']=m['tri'][(abs(m['p'][m['tri']][:,:,0])<.3).all(1)]; u,i=np.unique(m['tri'],return_inverse=True); m['tri']=i.reshape(-1,3); [m.__setitem__(q_,m[q_][u]) for q_ in m if q_ not in('tri','eyes')]
    if k[:4]=='body': hands(m)
    if k[:5]=='tunic': edge(m,k)
    for a in('p','n','uv'): m[a].astype('<f4').tofile(f'raw/{k}.{a}.f32')
    m['tri'].astype('<u4').tofile(f'raw/{k}.tri.u32'); json.dump({},open(f'raw/{k}.json','w'))
json.dump(PLAN,open('plan.json','w')); print(subprocess.run(['node','lod.mjs'],capture_output=True,text=True).stdout)
z=np.load('out/stage1.npz'); buf=bytearray(); man={}
def put(a):
    while len(buf)%4: buf.append(0)
    o=len(buf); buf.extend(a.tobytes()); return o
for k,q in PLAN.items():
    m=M[k]; man[k]=[]
    for l in range(len(q)):
        t=np.fromfile(f'raw/{k}.lod{l}.u32','<u4').reshape(-1,3); u,inv=np.unique(t,return_inverse=True); e={'nv':len(u),'ni':t.size}
        e['i']=put(inv.astype('<u2')); e['p']=put((m['p'][u]*12000).round().astype('<i2')); e['n']=put((m['n'][u]*127).round().astype('i1')); 
        uv=m['uv'][u]; s=float(np.abs(uv).max()); s=max(s,1); e['us']=s; e['uv']=put((uv/s*32767).round().astype('<i2'))
        if 'j' in m: 
            w=(m['w'][u]*255).round().astype(int); w[:,0]+=255-w.sum(1); e['j']=put(m['j'][u].astype('u1')); e['w']=put(w.clip(0,255).astype('u1'))
        if 'ao' in m: a=m['ao'][u]; a=a if a.ndim==2 else np.stack([a]*3,1); e['c']=put((a/1.1*255).clip(0,255).round().astype('u1'))
        if 'mask' in m: e['mask']=put((m['mask'][u]*255).round().astype('u1')); e['m']=[put((m['M_'+s_][u]/ .03*127).round().clip(-127,127).astype('i1')) for s_ in('blink','open','smile','brow')]; e['eyes']=m['eyes'].round(5).tolist()
        man[k].append(e)
P=[-1,0,1,2,3,2,5,6,2,8,9,0,11,12,0,14,15,7,17,7,10,20,10]
js='window.__THREE_HUMANS__='+json.dumps({'parents':P,'male':{'bones':z['male_J'].round(5).tolist()},'female':{'bones':z['female_J'].round(5).tolist()},'mesh':man,'b64':''},separators=(',',':'))[:-3]+'"'+base64.b64encode(bytes(buf)).decode()+'"};\n'
open('three_humans_data.js','w').write('// People: MakeHuman base mesh, targets, skins and hair (CC0, makehumancommunity.org); clothes simulated for this game. Baked by hum/*.py.\n'+js); print('js',len(js)>>10,'KB')

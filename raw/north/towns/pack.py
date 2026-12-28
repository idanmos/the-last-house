# Writes gamla.txt: line 0 a JSON head, then one base64 line for each squeezed block.
import numpy as np, pickle, json, zlib, base64, subprocess, os, sys
from scipy.ndimage import gaussian_filter, minimum_filter, maximum_filter
sys.path.insert(0,os.getcwd()); from hh import grid; TOWN=sys.argv[1]; os.chdir(TOWN)
D=pickle.load(open('town.pkl','rb')); L=pickle.load(open(sys.argv[2] if len(sys.argv)>2 else 'light.pkl','rb')); LIBM=pickle.load(open('../models.pkl','rb')); KS,GS_,WS=L['K'],L['G'],L['W']
ZERO=int(D['H'].min())-80; blocks=[]; head=dict(zero=ZERO,origin=D['origin'],az=[90,95,100,106,113,121,131,143,157,173,187,203,217,229,239,247,254,260,265,270])
def cols(A):        # integer columns: differences down each column, split into bytes
    A=np.asarray(A,dtype=np.int64); A=A.reshape(len(A),-1); d=np.diff(A,axis=0,prepend=0); d=(d<<1)^(d>>63); out=[]                       # zigzag
    for c in range(A.shape[1]):
        k=4 if d[:,c].max(initial=0)>65535 else 2 if d[:,c].max(initial=0)>255 else 1; out.append((k,d[:,c].astype('<u4').view('u1').reshape(-1,4)[:,:k].T.tobytes()))
    return [k for k,_ in out],b''.join(b for _,b in out)
def block(name,A): k,b=cols(A); z=zlib.compressobj(9,zlib.DEFLATED,-15); z=z.compress(b)+z.flush(); head.setdefault('b',{})[name]=[len(blocks),len(A),k]; blocks.append(base64.b64encode(z).decode()); print(name,len(A),len(blocks[-1])//1024,'KB')
# light squeezed: sky 0..63, four suns as roots 0..63, lean -15..15, first and last sun in twentieths
def light(K,G,W): return np.concatenate([np.round(np.sqrt(np.clip(K,0,1))*63),np.round(np.clip(G,-1,1)*12),np.round(np.clip(W,0,1)*38)],1).astype(int)
def cell(x,z): return int(np.floor(x/24))*1000+int(np.floor(z/24))
# masonry in order of place; what no light reaches is left out
def seen(r,n): k=KS[r['a']:r['a']+n]; m=.0004 if r['inner'] else .012; return k.max()>m     # the walls of a dark room stay: without them one sees through the house
rows=[]; op=[]; lt=[]; kept=0
R_=[r for r in L['rects'] if seen(r,len(r['xs'])*len(r['ys']))]; mid=lambda r:r['o']+r['u']*r['w']/2+r['v']*r['h']/2
R_.sort(key=lambda r:(cell(mid(r)[0],mid(r)[2]),r['style'],round(float(np.arctan2(-r['u'][2],r['u'][0])),1)))
for r in R_:
    flat=int(abs(r['v'][1])<.5); n=len(r['xs'])*len(r['ys']); t=np.round(np.clip(r['tint'],0,1)*255); rows.append([*np.round(r['o']*1000),round(float(np.arctan2(-r['u'][2],r['u'][0]))*20000),round(r['w']*1000),round(r['h']*1000),r['style']+16*flat+32*r['inner']+64*r['state'],r['q'],*t,len(r['open']),r['seed']&65535])
    for q in r['open']: op.append(np.round(np.array(q)*1000))
    a=r['a']; lt.append(light(KS[a:a+n],GS_[a:a+n],WS[a:a+n]))
block('rects',rows); block('open',op); block('rlight',np.concatenate(lt))
Q_=[]; 
for q in L['quads']:
    n=(q['nu']+1)*(q['nv']+1)
    if seen(q,n): Q_.append((q,n))
Q_.sort(key=lambda z:(cell(*z[0]['P'].mean(0)[[0,2]]),z[0]['layer']))
block('quads',[[*np.round(q['P'].ravel()*1000),q['nu'],q['nv'],q['layer']+16*q['inner']*1+32*q['state'],*np.round(np.clip(q['tint'],0,1)*255)] for q,n in Q_]); block('qlight',np.concatenate([light(KS[q['a']:q['a']+n],GS_[q['a']:q['a']+n],WS[q['a']:q['a']+n]) for q,n in Q_]))
print('rects',len(L['rects']),'->',len(R_),'quads',len(L['quads']),'->',len(Q_),'vertices',sum(len(x) for x in lt)+sum(n for _,n in Q_))
# models with their own shade
from embreex import rtcore_scene as rs; from embreex.mesh_construction import TriangleMesh
used={i[0] for i in D['inst']}; names=[k for k in LIBM if k in used]; head['models']=[]; rngs=np.random.default_rng(1)
MP=[];MF=[]
for k in names:
    m=LIBM[k]; P,N,F=m['P'],m['N'],m['F']; g=np.array([[-30,-.005,-30],[30,-.005,-30],[30,-.005,30],[-30,-.005,30]],'f4')*[1,0 if k in('beam','truss','slabbeam','lintel','corbel','awning','awning2','rug','beamend','tilerow','boat','sailboat','mooring','gateleaf','pole') else 1,1]; sc=rs.EmbreeScene(); gf=[] if k in('beam','truss','slabbeam','lintel','corbel','awning','awning2','rug','beamend','tilerow','boat','sailboat','mooring','gateleaf','pole') else [[0,2,1],[0,3,2]]; TriangleMesh(sc,np.concatenate([P[F].reshape(-1,3),g[np.array(gf,int).ravel()] if gf else np.zeros((0,3))]).reshape(-1,3,3).astype('f4')); occ=np.zeros(len(P)); nr=48
    for r in range(nr): d=rngs.normal(size=P.shape); d/=np.linalg.norm(d,axis=1,keepdims=True); d=d+N; d/=np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-6); h=sc.run((P+N*.006).astype('f4'),d.astype('f4'),query='INTERSECT',output=True); occ+=((h['primID']<0)|(h['tfar']>2.5))
    ao=occ/nr; ao=ao/max(np.quantile(ao,.95),.01); s=max(np.abs(P).max(),.1)/32000; uv=m['UV']-np.floor(m['UV'].min(0)); MP.append(np.concatenate([np.round(P/s),np.round(N*127),np.round(uv*1000).clip(-32000,32000),m['L'][:,None],np.round(m['T']*255),np.round(ao.clip(0,1)*255)[:,None]],1)); MF.append(m['F'].reshape(-1,1)); head['models'].append([k,len(P),F.size,s,round(float(np.linalg.norm(P,axis=1).max()),2)])
os.makedirs('raw',exist_ok=True); np.concatenate([LIBM[k]['P'] for k in names]).astype('<f4').tofile('raw/lodp.bin'); np.concatenate([LIBM[k]['N'] for k in names]).astype('<f4').tofile('raw/lodn.bin'); np.concatenate([LIBM[k]['F'].ravel() for k in names]).astype('<u4').tofile('raw/lodf.bin')
o1=np.cumsum([0]+[len(LIBM[k]['P']) for k in names]); o2=np.cumsum([0]+[LIBM[k]['F'].size for k in names]); open('raw/lod.json','w').write(json.dumps([[int(o1[i]),len(LIBM[k]['P']),int(o2[i]),int(LIBM[k]['F'].size),int('boat' in k)] for i,k in enumerate(names)])); subprocess.run(['node','../lod.mjs'],check=True)
for m,q in zip(head['models'],json.load(open('raw/lodc.json'))): m.append(q); print(m[0],m[2]//3,'->',q//3,end='; ')
block('mfar',np.fromfile('raw/lodo.bin','<u4').reshape(-1,1)); block('mverts',np.concatenate(MP)); block('mfaces',np.concatenate(MF))
I=D['inst']; o=sorted(range(len(I)),key=lambda i:(names.index(I[i][0]),cell(I[i][1],I[i][3])))
block('inst',np.concatenate([[[names.index(I[i][0]),round(I[i][1]*1000),round(I[i][2]*1000),round(I[i][3]*1000),round(((I[i][4]+np.pi)%(2*np.pi)-np.pi)*1000),round(I[i][5]*1000),*[min(255,round(v*200)) for v in I[i][6:9]],I[i][9]] for i in o],light(L['IK'][o],np.zeros((len(o),3)),L['IW'][o])[:,[0,1,2,3,4,8,9]]],1))
block('boxes',[[round(b[0]*1000),round(b[1]*1000),round(b[2]*1000),round(b[3]*1000),round(b[4]*10000),b[5],round(min(b[6],400)*1000)] for b in D['boxes']])
# ground
H,KIND=D['H'],D['KIND']; GX0,GN0,GS=D['grid']; nj,ni=H.shape; head['grid']=[GX0,GN0,GS,ni,nj]
def raster(name,A): d=np.diff(A.astype(np.int64),axis=1,prepend=0); d[1:,0]=np.diff(A[:,0].astype(np.int64)); d=(d<<1)^(d>>63); b=d.ravel().astype('<u4').view('u1').reshape(-1,4); k=1 if d.max()<256 else 2 if d.max()<65536 else 3; z=zlib.compressobj(9,zlib.DEFLATED,-15); z=z.compress(b[:,:k].T.tobytes())+z.flush(); head['b'][name]=[len(blocks),A.size,k,'raster']; blocks.append(base64.b64encode(z).decode()); print(name,A.shape,len(blocks[-1])//1024,'KB')
raster('height',np.round((H-ZERO)*50)); raster('kind',KIND)
gK,gW=L['gK'],L['gW']; vis=gK[...,0]>.012
def soft(a): w=gaussian_filter(vis.astype('f4'),.9); return np.where(vis,gaussian_filter(np.where(vis,a,0),.9)/np.maximum(w,1e-3),0)
raster('g0',np.round(np.sqrt(soft(gK[...,0]).clip(0,1))*48))
for k in range(4): raster('g%d'%(k+1),np.round(np.sqrt(soft(gK[...,k+1]).clip(0,1))*32))
raster('gw0',np.round(gW[...,0]*19)); raster('gw1',np.round(gW[...,1]*19))
WS_=5.; E0,E1,N0,N1=GX0-60,GX0+ni*GS+60,GN0-60,GN0+nj*GS+60; e=np.arange(E0,E1+1,WS_); n=np.arange(N0,N1+1,WS_); WH=grid(*D['origin'],N0,N1+1,E0,E1+1,WS_)[4]; head['wide']=[E0,N0,WS_,len(e),len(n)]; raster('wide',np.round((WH-ZERO)*50))
# drawn ground: where the level jumps inside a wall the lower side is drawn, the streets lie on top as sheets of their own
lo=minimum_filter(H,3); jump=(maximum_filter(H,3)-lo)>np.where(KIND>=2,.16,.75); street=np.isin(KIND,(1,5)); V=np.where(jump,lo,H)-np.where(street,.06,0)-np.where(KIND==3,.02,0); V=np.where(KIND==4,lo-.12,V)
os.makedirs('raw',exist_ok=True); V.astype('<f4').tofile('raw/ground.bin'); (maximum_filter((KIND>0).astype('u1'),3)!=minimum_filter((KIND>0).astype('u1'),3)).astype('u1').tofile('raw/lock.bin'); open('raw/ground.json','w').write(json.dumps(dict(ni=ni,nj=nj,gs=GS)))
subprocess.run(['node','../ground.mjs'],check=True); gi=np.fromfile('raw/gv.bin','<u4'); gf=np.fromfile('raw/gf.bin','<u4'); block('gverts',np.stack([gi%ni,gi//ni,np.round((V.ravel()[gi]-ZERO)*50)],1)); block('gfaces',gf.reshape(-1,1))
head['kit']=D['KIT']; head['people']=D['extra']['PEOPLE']; head['out']=[[round(float(q[0]),1),round(float(q[1]),1)] for q in D['extra']['OUT']]; head['roads']=[[[round(float(q[0]),1),round(float(q[1]),1)] for q in r[0][::5]] for r in D['ROADS'] if len(r[0])>30]; head['plants']=[[p[0],round(float(p[1]),1),round(float(p[2]),1),None if p[3] is None else round(float(p[3]),2),round(float(p[4]),2)] for p in D['plants']]; head['water']=[[round(float(v),3) for v in w] for w in D['water']]; head['ramp']=D['extra'].get('ramp'); head['houses']=[[round(float(h[0]),1),round(float(h[1]),1),round(float(h[2]),2),h[3],h[4]] for h in D['houses']]
text='\n'.join([json.dumps(head,separators=(',',':'),default=float),*blocks]); open(TOWN+'.txt','w').write(text); print('total %.2f MB'%(len(text)/1e6))

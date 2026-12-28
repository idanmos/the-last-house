# real leaves for the plants nearest the player: scanned bushes with fewer, larger leaves, and the light traced through them
import json,numpy as np,trimesh
from PIL import Image
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from kit import trace,plane,norm,u8
R=np.random.default_rng(7);T={'5126':'<f4','5123':'<u2','5125':'<u4'}
SRC=[('searsia_lucida','_f_',2000,1.35),('wild_rooibos_bush','_a',2000,1.4),('grass_medium_01','_mid_a',420,1.5),('grass_medium_01','_tall_b',260,1.25)]
TX=512;atl=Image.new('RGBA',(TX*2,TX*2));cell={'searsia_lucida':0,'wild_rooibos_bush':1,'grass_medium_01':2}
import glob
for f,c in cell.items():
  d=Image.open(glob.glob(f'src/{f}/textures/*diff*')[0]).convert('RGB').resize((TX,TX),3);a=Image.open(f'src/{f}/a.png').convert('L').resize((TX,TX),3);x=np.asarray(d).astype(float);m=np.asarray(a)/255.;mean=(x*m[...,None]).sum((0,1))/max(m.sum(),1);
  x=np.where(m[...,None]>.4,x,mean);im=Image.fromarray(np.dstack([x,m*255]).astype('u1'),'RGBA');atl.paste(im,((c%2)*TX,(c//2)*TX))
  if f=='grass_medium_01': # the dry grass has a colour sheet of its own
    y=np.asarray(Image.open(f'src/{f}/dry.jpg').convert('RGB').resize((TX,TX),3)).astype(float);y=np.where(m[...,None]>.4,y,(y*m[...,None]).sum((0,1))/m.sum());atl.paste(Image.fromarray(np.dstack([y,m*255]).astype('u1'),'RGBA'),(TX,TX))
atl.save('nplant.webp',quality=82,method=6,exact=True,alpha_quality=80)
out=[];bufs=[];off=0
def put(a):
  global off
  b=a.tobytes();b+=b'\0'*(-len(b)%4);bufs.append(b);o=off;off+=len(b);return o
for f,nm,want,grow in SRC:
  g=json.load(open(f'src/{f}/m.gltf'));bn=open(glob.glob(f'src/{f}/*.bin')[0],'rb').read();n=[n for n in g['nodes'] if 'mesh' in n and nm in n['name']][0]
  def acc(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];return np.frombuffer(bn,T[str(a['componentType'])],a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
  P=[];N=[];U=[];F=[];o=0
  for p in g['meshes'][n['mesh']]['primitives']:
    q=acc(p['attributes']['POSITION']);P.append(q);N.append(acc(p['attributes']['NORMAL']));U.append(acc(p['attributes']['TEXCOORD_0']));F.append(acc(p['indices']).reshape(-1,3).astype(int)+o);o+=len(q)
  P,N,U,F=map(np.concatenate,(P,N,U,F));_,w=np.unique(np.round(P,5),axis=0,return_inverse=True);w=w.ravel();E=w[F];m=w.max()+1
  nc,lab=connected_components(coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,2]])),(m,m)),False);fl=lab[E[:,0]];cnt=np.bincount(fl,minlength=nc)
  print(f,nm,'tris',len(F),'parts',nc,'sizes',np.percentile(cnt,[5,50,95,100]))
  big=cnt>np.percentile(cnt,97)*1.01 if nc>40 else np.zeros(nc,bool)
  A=np.linalg.norm(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]),axis=1);ar=np.bincount(fl,A,minlength=nc)
  pr=ar/ar.sum();order=np.argsort(-np.log(R.random(nc))/np.maximum(pr**.6,1e-9)) # broad parts are likelier to stay
  keep=np.zeros(nc,bool);tot=0
  for c in order:
    if tot+cnt[c]>want*1.0:continue
    keep[c]=True;tot+=cnt[c]
  F2=F[keep[fl]];use=np.unique(F2);mp=np.zeros(len(P),int);mp[use]=np.arange(len(use));Fk=mp[F2];Pk=P[use].astype(float).copy();Nk=N[use];Uk=U[use];lk=lab[w[use]]
  for c in np.unique(lk): # what stays grows a little, from its lowest point
    s=lk==c;q=Pk[s];r=q[np.argmin(np.linalg.norm(q-np.array([P[:,0].mean(),P[:,1].min(),P[:,2].mean()]),axis=1))];Pk[s]=r+(q-r)*grow
  Pk-=[P[:,0].mean(),P[:,1].min(),P[:,2].mean()];s1,b1=trace(Pk,Nk,Fk,[plane(0)],96);s2,b2=trace(Pk,-Nk,Fk,[plane(0)],96);s=(np.maximum(s1,s2)+(s1+s2)/2)/2;b=(b1+b2)/2;H=np.ptp(Pk,0).max()
  k=np.abs(Pk).max();p=np.zeros((len(Pk),4),'<i2');p[:,:3]=np.round(Pk/k*32700);q=np.zeros((len(Pk),4),'i1');q[:,:3]=np.round(norm(Nk)*127);c=cell[f];uv=(np.clip(Uk%1.0001,.004,.996)+[c%2,c//2])/2
  out.append({'n':f+nm,'size':[round(float(x),2) for x in np.ptp(Pk,0)],'lod':[[len(Pk),Fk.size,put(p),put(q),put(np.round(uv*65535).astype('<u2')),put(Fk.astype('<u2').ravel()),put(np.stack([u8(s),u8(b),u8(s*0+.5),u8(s*0)],1)),round(float(k),4)]]});print(out[-1]['size'],'tris',len(Fk),'verts',len(Pk),'sky %.2f'%s.mean(), 'uv',Uk.min(0),Uk.max(0))
open('nplants.bin','wb').write(b''.join(bufs));json.dump(out,open('nplants.json','w'));import os;print(off/1e3,'KB tex',os.path.getsize('nplant.webp')/1e3)

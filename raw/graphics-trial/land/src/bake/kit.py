# builds the dry-stone terrace walls, stone verges and pebble patches out of the scanned rocks, and traces the light into them and into the rocks themselves
import json,numpy as np
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
R=np.random.default_rng(66);meta=json.load(open('rocks.json'));raw=open('rocks.bin','rb').read()
norm=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def lod(i,l):
  L=[x for x in meta[i]['lod'] if x[1]];nv,ni,a,b,c,d=L[min(l,len(L)-1)];g=lambda t,o,n:np.frombuffer(raw,t,n,o)
  return dict(P=g('<i2',a,nv*4).reshape(-1,4)[:,:3]/32700.,N=norm(g('i1',b,nv*4).reshape(-1,4)[:,:3]/127.),U=g('<u2',c,nv*2).reshape(-1,2).copy(),F=g('<u2',d,ni).reshape(-1,3).astype(int))
def normals(P,F): # smooth across the seams of the texture, sharp over 50 degrees
  fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);_,k=np.unique(np.round(P,4),axis=0,return_inverse=True);k=k.ravel();n=np.zeros((k.max()+1,3))
  for j in range(3):np.add.at(n,k[F[:,j]],fn)
  return norm(n[k])
def dirs(n):i=np.arange(n)+.5;r=np.sqrt(i/n);t=i*2.39996323;return np.stack([r*np.cos(t),r*np.sin(t),np.sqrt(1-r*r)],1)
def frame(n):
  a=np.where(np.abs(n[:,:1])<.9,[[1.,0,0]],[[0.,1,0]]);t=norm(np.cross(a,n));return t,np.cross(n,t)
def trace(P,N,F,occ,rays=192,two=False): # occ: list of (P,F) standing round it. returns sky seen, light thrown back by stone and soil (white sky, ground .5)
  Ps=[P]+[o[0] for o in occ];off=np.cumsum([0]+[len(p) for p in Ps]);A=np.concatenate(Ps);Fs=np.concatenate([F]+[o[1]+off[i+1] for i,o in enumerate(occ)])
  sc=rs.EmbreeScene();TriangleMesh(sc,A[Fs].astype('f4'));D=dirs(rays);t,b=frame(N);O=P+N*.006*max(1,np.ptp(P,0).max()/2)
  def go(rad,only=None):
    sky=np.zeros(len(P));bn=np.zeros(len(P))
    for j in range(rays):
      d=t*D[j,0]+b*D[j,1]+N*D[j,2];h=sc.run(O.astype('f4'),d.astype('f4'),query='INTERSECT',output=True);hit=h['primID']>=0;sky+=(~hit)&(d[:,1]>0);bn+=np.where(hit,rad[np.maximum(h['primID'],0)],np.where(d[:,1]<=0,.5,0))
    return sky/rays,bn/rays
  n0=len(F);rad=np.full(len(Fs),.5);sky,bn=go(np.concatenate([np.full(n0,.2),rad[n0:]]));v=(sky+bn)*.5;rad[:n0]=v[F].mean(1);return go(rad)
plane=lambda y,s=30,z0=-30,z1=30:(np.array([[-s,y,z0],[s,y,z0],[s,y,z1],[-s,y,z1]],float),np.array([[0,2,1],[0,3,2]]))
out=[];bufs=[];off=[0]
def put(a):
  b=a.tobytes();b+=b'\0'*(-len(b)%4);bufs.append(b);o=off[0];off[0]+=len(b);return o
u8=lambda v:np.clip(np.round(v*255),0,255).astype('u1')
def main():
  # 1. light for the rocks that are already in the pack: one pair of bytes a point, every level
  rl=[]
  for i,m in enumerate(meta):
    r=[]
    for l,L in enumerate(x for x in m['lod'] if x[1]):
      g=lod(i,l);P,N,F=g['P'],g['N'],g['F'];cliff=m['s'] in(4,6);base=P[:,1].min();y=max(base+.02,-.14)
      s,b=trace(P,N,F,[] if cliff else [plane(y)],128);low=P[:,1]<y+.03
      if not cliff and low.any() and (~low).any(): # points under the soil copy the nearest one above it, or they would leak dark
        up=np.where(~low)[0];q=np.argmin(((P[low][:,None]-P[up][None])**2).sum(-1),1);s[low]=s[up][q]*.8;b[low]=b[up][q]
      r.append(put(np.stack([u8(s),u8(b)],1)))
    rl.append(r);print(i,m['s'],'sky %.2f bounce %.2f'%(s.mean(),b.mean()))
  # 2. stones laid by hand
  SRC=[i for i,m in enumerate(meta) if m['s']==5]+[i for i,m in enumerate(meta) if m['s']==3];PEB=[i for i,m in enumerate(meta) if m['s']==7]
  def stone(i,l,size,pos,rot,box): # box 0..1: how squared the stone is
    g=block(i) if l==9 else lod(i,l);P=g['P'].copy();P-=(P.min(0)+P.max(0))/2;P/=np.abs(P).max(0);o=np.argsort(-np.array(meta[i]['size']));Q=P
    if box>0:
      r=np.linalg.norm(P,axis=1,keepdims=True);m=np.abs(P).max(1,keepdims=True);Q=P*(1+box*(np.clip(r/np.maximum(m,1e-6),1,1.7)-1)*.62) # push the round shoulders outward
      Q/=np.abs(Q).max(0)
    Q=Q*np.array(size)/2;a,b,c=rot;ca,sa,cb,sb,cc,s_=np.cos(a),np.sin(a),np.cos(b),np.sin(b),np.cos(c),np.sin(c)
    M=np.array([[cb,0,sb],[0,1,0],[-sb,0,cb]])@np.array([[1,0,0],[0,ca,-sa],[0,sa,ca]])@np.array([[cc,-s_,0],[s_,cc,0],[0,0,1]]);Q=Q@M.T+np.array(pos)
    return Q,g['U'],g['F']
  def block(i):
    g=lod(i,1);u=np.median(g['U'].astype(float),0);P=[];U=[];F=[]
    for ax,sg in((2,1),(1,1),(0,1),(0,-1)):
      o=len(P);a,b=[j for j in range(3) if j!=ax]
      for x,y in((-1,-1),(1,-1),(1,1),(-1,1)):
        p=np.zeros(3);p[ax]=sg;p[a]=x*(.9 if ax==2 else 1);p[b]=y*(.9 if ax==2 else 1);P.append(p);U.append(u+np.array([x,y])*900)
      f=[[o,o+1,o+2],[o,o+2,o+3]];n=np.cross(P[f[0][1]]-P[f[0][0]],P[f[0][2]]-P[f[0][0]]);F+=f if n[ax]*sg>0 else [q[::-1] for q in f]
    return dict(P=np.array(P),U=np.clip(U,0,65535).astype('u2'),F=np.array(F))
  def assemble(st,l,occ,name,rays=160,low=None):
    P=[];U=[];F=[];K=[];n=0
    for (i,size,pos,rot,box,tint) in st:
      p,u,f=stone(i,l,size,pos,rot,box);P.append(p);U.append(u);F.append(f+n);K.append(np.full(len(p),tint));n+=len(p)
    P=np.concatenate(P);U=np.concatenate(U);F=np.concatenate(F);K=np.concatenate(K);N=normals(P,F);reps=[(P+np.array([d,0,0]),F) for d in occ.get('reps',[])]
    s,b=trace(P,N,F,reps+occ['P'],rays);
    dead=(s+b<.035)|((P[:,2]<-.42)&(N[:,2]<.2)&(N[:,1]<.5) if name=='wall' else (P[:,1]<-.01));F=F[~dead[F].all(1)] # what no eye reaches is left out
    use=np.unique(F);mp=np.zeros(n,int);mp[use]=np.arange(len(use));P,N,U,K,s,b,F,n=P[use],N[use],U[use],K[use],s[use],b[use],mp[F],len(use)
    k=np.abs(P).max();p=np.zeros((n,4),'<i2');p[:,:3]=np.round(P/k*32700);q=np.zeros((n,4),'i1');q[:,:3]=np.round(N*127)
    return [n,F.size,put(p),put(q),put(U.astype('<u2')),put(F.astype('<u2').ravel()),put(np.stack([u8(s),u8(b),u8(K/2),u8(K*0)],1)),round(float(k),4)],s,b
  def wall(L=2.4,H=1.1,seed=0): # x along, y up, z outward (downhill); the soil behind reaches near the top
    st=[];y=-.22
    while y<H-.05:
      h=R.uniform(.17,.30)*(1.15 if y<.1 else 1);x=-L/2+R.uniform(-.28,.16);E=L/2+R.uniform(-.1,.3);top=y+h>=H-.05
      while x<E-.02:
        w=min(R.uniform(.24,.62)*(1.1 if y<.1 else 1),E-x);
        if E-x-w<.16:w=E-x
        if not(top and R.random()<.12):
          hh=h*R.uniform(.88,1.12);d=R.uniform(.34,.5);z=-.22-.10*max(y,0)+R.uniform(-.035,.045) # leans back into the slope
          st.append((int(R.choice(SRC)),(w*1.13,hh*1.17,d),(x+w/2,y+hh/2+R.uniform(-.015,.015),z),(R.uniform(-.09,.09),R.uniform(-.12,.12)+(np.pi if R.random()<.5 else 0),R.uniform(-.07,.07)),R.uniform(.55,1),R.uniform(.72,1.22)))
          if R.random()<.35:st.append((int(R.choice(SRC)),(R.uniform(.07,.13),R.uniform(.05,.09),.12),(x+w,y+R.uniform(0,.05),z+d/2-.07),(R.uniform(-.4,.4),R.uniform(0,6),0),.3,R.uniform(.7,1.2)))
        x+=w
      y+=h*.96
    for _ in range(5):s=R.uniform(.08,.2);st.append((int(R.choice(SRC)),(s*1.3,s,s),(R.uniform(-L/2,L/2),s*.25,R.uniform(.08,.45)),(R.uniform(-.3,.3),R.uniform(0,6),R.uniform(-.3,.3)),.2,R.uniform(.7,1.2))) # fallen at the foot
    return st
  kit={'wall':[],'verge':[],'litter':[]}
  for k in range(5):
    st=wall(H=[1.15,1.0,1.25,.85,.6][k]);H=[1.15,1.0,1.25,.85,.6][k];occ={'P':[plane(0,30,-.45,30),plane(H-.12,30,-30,-.4)],'reps':[-2.4,2.4]};M={'h':H,'lod':[]}
    for l in(1,2):r,s,b=assemble(st,l,occ,'wall');M['lod'].append(r)
    far=[x for x in st if x[1][0]>.16];r,s,b=assemble([(x[0],x[1],x[2],x[3],1,x[5]) for x in far],9,occ,'wall');M['lod'].append(r)
    kit['wall'].append(M);print('wall',k,len(st),'stones tris',[x[1]//3 for x in M['lod']],'sky %.2f'%s.mean())
  for k in range(3):
    st=[];x=-1
    while x<1:
      s=R.uniform(.13,.34);st.append((int(R.choice(SRC)),(s*1.25,s*R.uniform(.6,.9),s),(x+s/2,s*.18,R.uniform(-.09,.09)),(R.uniform(-.2,.2),R.uniform(0,6),R.uniform(-.2,.2)),R.uniform(.1,.6),R.uniform(.75,1.25)));x+=s*R.uniform(.9,1.7)
      if R.random()<.6:q=s*.45;st.append((int(R.choice(SRC)),(q,q*.7,q),(x+R.uniform(-.1,.1),q*.15,R.uniform(-.3,.3)),(0,R.uniform(0,6),0),.1,R.uniform(.75,1.2)))
    M={'lod':[assemble(st,l,{'P':[plane(0)]},'verge')[0] for l in(1,2)]};kit['verge'].append(M);print('verge',k,len(st),[x[1]//3 for x in M['lod']])
  for k in range(3):
    st=[]
    for _ in range(26):
      s=.02+.085*R.random()**2.6;a=R.uniform(0,6.28);r=.75*np.sqrt(R.random());st.append((int(R.choice(PEB)),(s*1.3,s*.75,s),(r*np.cos(a),s*.16,r*np.sin(a)),(R.uniform(-.2,.2),R.uniform(0,6),R.uniform(-.2,.2)),.2,R.uniform(.6,1.3)))
    M={'lod':[assemble(st,l,{'P':[plane(0)]},'litter')[0] for l in(1,2)]};kit['litter'].append(M);print('litter',k,[x[1]//3 for x in M['lod']])
  open('kit.bin','wb').write(b''.join(bufs));json.dump({'rocks':rl,**kit},open('kit.json','w'));print(off[0]/1e3,'KB')
if __name__=='__main__':main()

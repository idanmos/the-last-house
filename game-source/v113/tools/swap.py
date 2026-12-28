import numpy as np,json
J=json.load(open('new.json')); C=np.fromfile('../vol/city.bin','f4').reshape(-1,7); n=len(C)//3*3; T=C[:n].reshape(-1,3,7); tex=T[:,0,6].round().astype(int); P=T[:,:,:3]; cand=np.isin(tex,(3,4,10))&(P[:,:,0].min(1)>-270)&(P[:,:,0].max(1)<216)&(P[:,:,2].min(1)>-153)&(P[:,:,2].max(1)<146)
x,y,z=P[...,0],P[...,1],P[...,2]; S=((x>-268)&(x<-239.2)&(z>-152)&(z<122)&(y>10.7)&(y<17.2)).all(1)&cand; gone=S.copy(); I=np.where(cand&(tex==4)&~S&(y>-.1).all(1)&(y<15.05).all(1))[0]
for a,b,h,r,ro in J['cols']:
    k=(abs(x[I]-a)<r*1.56).all(1)&(abs(z[I]-b)<r*1.56).all(1)&(y[I]<(15.05 if ro else h+.02)).all(1); gone[I[k]]=True
tint=dict(stone=(.74,.69,.6),wood=(.42,.29,.2),tile=(1,1,1),col=(.74,.69,.6))
def part(k,r=1,h=1,a=0,b=0): p=np.array(J[k][0],'f4').reshape(-1,3)*[r,h,r]+[a,0,b]; c=np.sqrt(np.clip(np.array(J[k][1],'f4').reshape(-1,3)*tint[k[:-1]],0,1)); return np.concatenate([p,c,np.full((len(p),1),4)],1)
N=np.concatenate([part(n+str(i)) for n in('stone','wood','tile') for i in range(4)]+[part('col'+str(int(ro)),r,h/14.8,a,b) for a,b,h,r,ro in J['cols']]).astype('f4'); print('removed',gone.sum(),'of them stoa',S.sum(),'added',len(N)//3); np.concatenate([T[~gone].reshape(-1,7),N]).astype('f4').tofile('city.bin')

# top.py <baked folder> <site>: heights seen from straight above at each level alone -> <site>_top.png (near | middle missing red | far missing red, deeper = blue)
import sys; src,site=sys.argv[1:3]; out=sys.argv[3] if len(sys.argv)>3 else site
sys.argv=['holes.py',src,site]; exec(open('holes.py').read().split("if __name__")[0]); from PIL import Image
for f in {q['f'] for c in C for q in c['l']}: rd(f)
Q=[piece(j) for j in range(len(C)*3)]; b=np.array([c['box'] for c in C]); lo,hi=b[:,0].min(0),b[:,1].max(0); Y0=float(np.median(b[:,0,1])); TOP=float(hi[1])+3; xs,zs=np.arange(lo[0],hi[0],.5),np.arange(lo[2],hi[2],.5); x,z=np.meshgrid(xs,zs); X,Z=[a.ravel().astype('f4')+.013 for a in(x,z)]; DIR[1:]=[]
H=[TOP-look((l,l))[0].reshape(x.shape) for l in range(3)]; np.savez(out+'_top.npz',H=np.array(H),lo=lo)
best=np.maximum(H[0],H[1]); g=((best-lo[1])/(np.percentile(best[best>-100],99.5)-lo[1])).clip(0,1)*200+30; g[best<-100]=0; T3=[]
for l in range(3):
    im=np.stack([g]*3,-1); miss=(H[l]<-100)&(best>-100); deep=(H[l]<best-1.5)&~miss; im[miss]=[255,0,0]; im[deep]=[0,90,255]; T3.append(im); print('near middle far'.split()[l],'nothing at all m2',miss.sum()/4,'deeper by 1.5 m',deep.sum()/4)
Image.fromarray(np.concatenate(T3,1).astype('u1')).save(out+'_top.png')

# steps in the ground that no wall covers: they would show as smeared earth
import pickle,numpy as np
from scipy import ndimage as nd
D=pickle.load(open('town.pkl','rb')); H=D['H']; X0,N0,G=D['grid']; K=D['KIND']; cov=np.zeros(H.shape,bool); 
st=np.zeros(H.shape,'f4'); dx=np.abs(np.diff(H,axis=1)); dy=np.abs(np.diff(H,axis=0)); st[:,:-1]=np.maximum(st[:,:-1],dx); st[:-1]=np.maximum(st[:-1],dy)
LO=np.full(H.shape,1e9); HI=np.full(H.shape,-1e9)
for r in D['rects']:
    if abs(r['v'][1])<.5 or r['state'] and not r['state']&1: continue
    o=r['o']; n=int(r['w']/.2)+2
    for a in np.linspace(0,r['w'],n):
        q=o+np.array(r['u'])*a; i=int((q[0]-X0)/G); j=int((-q[2]-N0)/G)
        if 1<=i<H.shape[1]-1 and 1<=j<H.shape[0]-1:
            b=np.s_[j-1:j+2,i-1:i+2]; LO[b]=np.minimum(LO[b],o[1]); HI[b]=np.maximum(HI[b],o[1]+r['h'])
lo=-nd.maximum_filter(-H,3); hi=nd.maximum_filter(H,3); cov=(LO<lo+.6)&(HI>hi-.8); bad=(st>.9)&~cov; gap=np.where(LO>1e8,hi-lo,np.maximum(0,LO-lo)+np.maximum(0,hi-HI)); gap[~bad]=0; l,n=nd.label(bad,np.ones((3,3))); s=nd.sum(bad,l,range(1,n+1)); print('exposed cells',bad.sum(),'groups',n)
for k in np.argsort(-s)[:25]: j,i=np.where(l==k+1); print(int(s[k]),'E %.0f..%.0f N %.0f..%.0f'%(i.min()*G+X0,i.max()*G+X0,j.min()*G+N0,j.max()*G+N0),'bare %.1f'%gap[l==k+1].max(),'step %.1f'%st[l==k+1].max(),'kinds',np.unique(K[l==k+1]))

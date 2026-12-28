import numpy as np,sys
from PIL import Image
def draw(names,rot,S=520,cy=.85,sc=1.85,K=9):
    im=np.full((S,S,3),.45);zb=np.full((S,S),1e9);L=np.array([.4,.6,-.7]);L/=np.linalg.norm(L)
    for nm,col in names:
        m=np.load('out/'+nm+'.npz');c,s=np.cos(rot),np.sin(rot);R=np.array([[c,0,s],[0,1,0],[-s,0,c]]);p=m['p']@R.T;n=m['n']@R.T;t=m['tri']
        ao=m['ao'] if 'ao' in m.files else np.ones(len(p)); ao=ao if ao.ndim==2 else np.stack([ao]*3,1)
        X=np.stack([S/2-p[:,0]*S/sc,S/2-(p[:,1]-cy)*S/sc],1); g=[(a,b,K-a-b) for a in range(K+1) for b in range(K+1-a)]
        for a,b,c_ in g:
            w=np.array([a,b,c_])/K; q=np.einsum('k,tkd->td',w,X[t]);d=np.einsum('k,tk->t',w,p[t][:,:,2]);nn=np.einsum('k,tkd->td',w,n[t]);nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9;A=np.einsum('k,tkd->td',w,ao[t])
            u=q.round().astype(int);ok=(u>=0).all(1)&(u<S).all(1);o=np.argsort(-d[ok]);u=u[ok][o];dd=d[ok][o];N=nn[ok][o];A=A[ok][o]
            N=np.where((N[:,2]>0)[:,None],-N,N); l=(.35+.75*np.clip(N@L,0,1))[:,None]*A
            m2=dd<zb[u[:,1],u[:,0]]; u,dd,l=u[m2],dd[m2],l[m2]; zb[u[:,1],u[:,0]]=dd; im[u[:,1],u[:,0]]=np.array(col)*l
    return (im.clip(0,1)*255).astype('uint8')
sk=(.8,.6,.47); cl=(.85,.8,.7)
if __name__=='__main__':
    v=[([('body_male',sk),('m0',sk),('tunic_m',cl)],0),([('body_male',sk),('m0',sk),('tunic_m',cl)],2.4),([('body_male',sk),('m3',sk),('tunic_ml',cl)],.5),([('body_female',sk),('f0',sk),('tunic_f',(.6,.7,.8))],.4)]
    if len(sys.argv)>1: v=[([('body_male',sk),('m0',sk),('tunic_m',cl),('tallit',(.95,.95,.95))],r) for r in(0,1,2.6)]+[([('body_female',sk),('f1',sk),('tunic_f',(.6,.7,.8)),('veil_f',cl)],r) for r in(.3,2.4)]
    Image.fromarray(np.concatenate([draw(*q) for q in v],1)).save('../v.jpg')

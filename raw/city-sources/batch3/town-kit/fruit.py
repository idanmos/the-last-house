# fruit.py in out: gives the tips of round things their light back, and takes the etrogs and the fresh grapes out of baked files, by colour. The same balls become cheeses and dried dates, and fresh figs become dried ones.
# Works on the town kit (town/*.txt), the sample street (street/*.txt) and baked sites (baked/*.txt). Only the tint bytes change.
import sys, json, zlib, base64, re, os, numpy as np
CLAY=7; ETROG=np.array([[226,196,70],[212,184,64],[190,186,80]])/255; GRAPE=np.array([[92,58,84],[70,50,78]])/255; CHEESE=np.array([232,220,188])/255; DATE=np.array([112,66,40])/255; FIG=np.array([[92,62,74],[74,54,62]])/255; DRIED=np.array([134,98,66])/255; SWAP=((ETROG,CHEESE),(GRAPE,DATE*1.05),(FIG,DRIED),(FIG*1.3,DRIED*1.2))
def near(t,cols):      # the same hue as one of the colours, at a brightness the generator could give it
    ok=np.zeros(len(t),bool); k=np.zeros(len(t))
    for q in cols:
        s=(t@q)/(q@q); e=np.abs(t-s[:,None]*q).max(1); g=(e<.011)&(s>.83)&(s<1.17); ok|=g; k=np.where(g,s,k)
    return ok,k
from scipy.spatial import cKDTree
TREE=[None]
def tips(z,n,rows,tint,P,lay):      # the tip of a round thing had no direction and was drawn black: it takes direction and light from its neighbours
    dir_,cp=(8,[8,9,10,11,15,*range(20,28)]) if tint==12 else (12,[*range(12,18),*range(21,46)]); R={k:np.cumsum(z[k*n:(k+1)*n],dtype='u1') for k in cp}; o=(R[dir_]==0)&(R[dir_+1]==0)&(R[dir_+2]==0)
    if not o.any() or o.all(): return 0
    i=np.where(o)[0]; g=np.where(~o)[0]; S=P*1.; S=np.c_[S,lay*50.]; d,j=cKDTree(S[g]).query(S[i]); ok=d<.3; i,j=i[ok],g[j[ok]]
    for k in cp: R[k][i]=R[k][j]; z[k*n:(k+1)*n]=np.diff(R[k],prepend=np.uint8(0))
    return len(i)
def fix(z,n,rows,tint,q=None,l=0):      # rows: the two rows of the layer, tint: the first of the three rows of the tint
    z=np.frombuffer(z,'u1').copy(); row=lambda k:np.cumsum(z[k*n:(k+1)*n],dtype='u1')
    lay=row(rows[0]).astype(int)|row(rows[1]).astype(int)<<8; t=np.stack([row(tint+a) for a in range(3)],1); f=t/255.; clay=lay==CLAY; m=np.where(clay)[0]
    P=np.stack([(row(2*k).astype(int)|row(2*k+1).astype(int)<<8).astype('u2').astype('i2') for k in range(3)],1)*q['sc']+np.array(q['org']); tip=tips(z,n,rows,tint,P,lay); hits=[]
    if l and TREE[0] and len(m): d,j=TREE[0][0].query(P[m])
    was=f.copy(); on=[]
    for i,(cols,new) in enumerate(SWAP):
        a,k=near(was,cols); a&=clay
        if l:      # the lighter versions have mixed colours: there a ball is known by its place
            a[:]=False; k=np.clip(was.max(1)/cols.mean(0).max(),.7,1.15)
            if TREE[0] and len(m): a[m]=(d<.03)&TREE[0][1][i][j]
        f[a]=(new*k[a,None]).clip(0,1); on.append(a[m]); hits.append(int(a.sum()))
    if l==0: TREE[0]=(cKDTree(P[m]),on) if len(m) else None
    if not sum(hits): return (z.tobytes() if tip else None),np.array(hits+[tip])
    a=np.abs(f-was).max(1)>0; t=np.where(a[:,None],np.round(f*255/4)*4,t).clip(0,255).astype('u1')
    for k in range(3): z[(tint+k)*n:(tint+k+1)*n]=np.diff(t[:,k],prepend=np.uint8(0))
    return z.tobytes(),np.array(hits+[tip])
def line(t,n,rows,tint,p,l):
    d=zlib.decompressobj(-15); z=d.decompress(base64.b64decode(t)); q,a=fix(z,n,rows,tint,p,l)
    if q is None: return t,a
    c=zlib.compressobj(9,8,-15); return base64.b64encode(c.compress(q)+c.flush()).decode(),a
src,out=sys.argv[1:3]; ST=(6,7),12; TK=(6,7),18; F={}; hit={}; read=lambda p:F.setdefault(p,open(os.path.join(src,p)).read().split('\n'))
def do(p,i,n,how,q,k):
    if n: L=read(p); L[i],a=line(L[i],n,*how,q,k); h=hit.setdefault(p,np.zeros(5,int)); h+=a
for p in sorted(os.listdir(src+'/town')) if os.path.isdir(src+'/town') else []:
    if p=='p.txt': continue                       # made anew by the generator (its vine keeps its grapes)
    for q in json.loads(read('town/'+p)[0]).values(): [do('town/'+p,l[2],l[0],TK,q,k) for k,l in enumerate(q['l'])]
if os.path.exists(src+'/street/base.txt'):
    for i,q in enumerate(json.loads(read('street/base.txt')[0])['cells']):
        do(f'street/c{i}.txt',0,q['l'][0]['n'],ST,q,0); do(f'street/half{i//6}.txt',i%6,q['l'][1]['n'],ST,q,1)
for s in('caesarea','masada'):
    if os.path.exists(f'{src}/baked/{s}.txt'):
        for c in json.loads(read(f'baked/{s}.txt')[0])['pieces']: [do(f"baked/{q['f']}.txt",q['line'],q['n'],ST,{**c,**q},k) for k,q in enumerate(c['l'])]
for p,h in hit.items():
    if sum(h): os.makedirs(os.path.dirname(os.path.join(out,p)),exist_ok=True); open(os.path.join(out,p),'w').write('\n'.join(F[p])); print(p,'points of etrogs, grapes, figs, figs on roofs:',*h[:4],'black tips:',h[4])

# Dresses the people: skins the bodies by the recorded motion, lets the clothes fall and swing over them, packs the result as textures.
import numpy as np, json, base64, ctypes, zlib, sys, os
from concurrent.futures import ThreadPoolExecutor
s=open('three_humans_data.js').read(); H=json.loads(s[s.index('{'):s.rindex('}')+1]); B=base64.b64decode(H['b64']); BN=json.load(open('bones.json')); PAR=H['parents']
lib=ctypes.CDLL('./cloth.so'); fp=lambda a:a.ctypes.data_as(ctypes.c_void_p)
def geo(n,l):
    e=H['mesh'][n][l]; k=e['nv']; g=lambda o,t,c:np.frombuffer(B,t,k*c,o).reshape(k,c)
    r=dict(p=g(e['p'],'i2',3)/12000,n=g(e['n'],'i1',3)/127,uv=g(e['uv'],'i2',2)/32767*e['us'],F=np.frombuffer(B,'u2',e['ni'],e['i']).reshape(-1,3).astype(int)); r['name']=n
    if e.get('j') is not None: r['j']=g(e['j'],'u1',4).astype(int); r['w']=g(e['w'],'u1',4)/255
    else: r['j']=np.tile([4,0,0,0],(k,1)); r['w']=np.tile([1.,0,0,0],(k,1))
    r['mask']=np.frombuffer(B,'u1',k,e['mask'])/255 if 'mask' in e else np.zeros(k); r['c']=(g(e['c'],'u1',3)/255*1.1) if e.get('c') is not None else np.ones((k,3)); return r
def skinp(g,M,nrm=False):   # M frames x 23 x 4 x 4 (column vectors)
    X=np.concatenate([g['n' if nrm else 'p'],np.full((len(g['p']),1),0. if nrm else 1.)],1); w=g['w']/g['w'].sum(1,keepdims=True); return np.stack([np.einsum('vk,vkij,vj->vi',w,m[g['j']],X)[:,:3] for m in M])
def welds(p): u,i=np.unique(np.round(p*4000).astype(int),axis=0,return_inverse=True); return i.ravel()
def rim(F): E=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1); u,c=np.unique(E[E[:,0]!=E[:,1]],axis=0,return_counts=True); return u,u[c==1]
def tidy(g,cut):   # cut: trim the torn edge of a cloak and draw it smooth; otherwise close the open side seams of a tunic
    g=dict(g); wi=welds(g['p']); n=wi.max()+1; c=np.bincount(wi)[:,None]; p=np.stack([np.bincount(wi,g['p'][:,k],n) for k in range(3)],1)/c; F=wi[g['F']]; ok=np.ones(len(F),bool)
    if cut:
        for _ in range(4):
            _,b=rim(F[ok]); B=set(map(tuple,b)); e=lambda f:sum((min(f[i],f[i-1]),max(f[i],f[i-1])) in B for i in range(3)); k=np.where(ok)[0]; bad=[t for t in k if e(F[t])>1]
            if not bad: break
            ok[bad]=False
        u,b=rim(F[ok]); deg=np.bincount(b.ravel(),minlength=n); r=deg==2; near=np.zeros(n,bool); near[b]=True; near[u[near[u].any(1)]]=True; near&=deg==0
        def avg(e): o=np.zeros_like(p); w=np.zeros((n,1)); np.add.at(o,e[:,0],p[e[:,1]]); np.add.at(o,e[:,1],p[e[:,0]]); np.add.at(w,e[:,0],1); np.add.at(w,e[:,1],1); return o/np.maximum(w,1)
        for _ in range(14): p=np.where(r[:,None],p*.5+avg(b)*.5,p); p=np.where(near[:,None],p*.6+avg(u)*.4,p)
        if g['name']=='tallit':   # the outer back panel came crumpled under the arm: iron it flat
            t=lambda a,b,x:np.clip((x-a)/(b-a),0,1); h=(t(1.25,1.1,p[:,1])*t(.1,.16,np.abs(p[:,0]))*(p[:,2]>-.02))[:,None]
            for _ in range(60): p=np.where(r[:,None],p*(1-.5*h)+avg(b)*.5*h,p); p=np.where((deg==0)[:,None],p*(1-.6*h)+avg(u)*.6*h,p)
        g['F']=g['F'][ok]
    else:
        from scipy.spatial import cKDTree
        low=np.quantile(p[:,1],.02)+.03
        for _ in range(4):
            w2=welds(p); G=w2[F]; b=rim(G)[1]; adj=set(map(tuple,b)); m=w2.max()+1; q=np.zeros((m,3)); q[w2]=p; v=np.unique(b); v=v[(q[v,1]<1.2)&(q[v,1]>low)&(np.abs(q[v,0])<.27)]
            if len(v)<3: break
            D,I=cKDTree(q[v]).query(q[v],k=min(6,len(v))); used=set()
            for t in np.argsort(D[:,1]):
                for d,k in zip(D[t,1:],I[t,1:]):
                    x,y=v[t],v[k]
                    if d>(.03 if len(p)>4000 else .055): break
                    if (min(x,y),max(x,y)) in adj or x in used or y in used: continue
                    q[x]=q[y]=(q[x]+q[y])/2; used|={x,y}; break
            p=q[w2]
    g['p']=p[wi]; return g
# capsules: bone from, bone to, radii
CAP=[(11,12,.082,.056),(12,13,.056,.042),(14,15,.082,.056),(15,16,.056,.042),(5,6,.052,.044),(6,7,.044,.032),(8,9,.052,.044),(9,10,.044,.032)]
def caps(M,bones):
    J=np.array(bones); P=np.einsum('fbij,bj->fbi',M,np.concatenate([J,np.ones((23,1))],1))[...,:3]; c=[np.stack([P[:,a],P[:,b]],1) for a,b,_,_ in CAP]; c+=[np.stack([P[:,11]*.72+P[:,14]*.28,P[:,14]*.72+P[:,11]*.28],1)]
    return np.stack(c,1).astype('f4'),np.array([[a,b] for _,_,a,b in CAP]+[[.105,.105]],'f4')
def drape(g,M,bones,fps,wind,kind,extra=0,loops=5):
    T=skinp(g,M); wi=welds(g['p']); n=wi.max()+1; cnt=np.bincount(wi)[:,None]; av=lambda a:np.stack([np.bincount(wi,a[:,k],n) for k in range(a.shape[1])],1)/cnt; rp=av(g['p']); Tw=np.stack([av(t) for t in T]).astype('f4')
    F=wi[g['F']]; E=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1); E=E[E[:,0]!=E[:,1]]; E=np.unique(E,axis=0)
    # bending threads: the far corners of two triangles that share an edge
    d={}; Bn=[]
    for f in F:
        for a,b,c in((0,1,2),(1,2,0),(2,0,1)):
            k=(min(f[a],f[b]),max(f[a],f[b])); 
            if k in d and d[k]!=f[c]: Bn.append((d[k],f[c]))
            else: d[k]=f[c]
    Bn=np.array(Bn); R_=np.random.default_rng(1); E=E[R_.permutation(len(E))]; e=np.concatenate([E,Bn]).astype('i4'); L=np.linalg.norm(rp[e[:,0]]-rp[e[:,1]],axis=1).astype('f4'); ke=np.concatenate([np.full(len(E),.9),np.full(len(Bn),.06)]).astype('f4')
    y=rp[:,1]; sm=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1)); ax=np.abs(rp[:,0]); belt=1.0
    if kind=='tunic': pull=.0+.5*sm(belt-.05,belt,y)*sm(.33,.2,ax)+.05*sm(.2,.33,ax)*sm(1.,1.1,y)
    elif kind=='mantle': pull=.55*sm(1.36,1.46,y)*sm(.27,.16,ax)+.012*sm(.8,1.3,y)
    else: pull=.6*sm(1.52,1.6,y)+.06*sm(1.25,1.5,y)
    pin=dict(tunic=sm(1.2,1.3,y)*sm(.27,.2,ax),mantle=sm(1.36,1.42,y)*sm(.24,.18,ax),veil=sm(1.54,1.6,y))[kind]; pull=np.maximum(pull,pin)   # collar, shoulders and crown never slip
    pull=pull.astype('f4'); C,cr=caps(M,bones); cr[[1,3]]*=.05 if wind==.7 else 1.;   # running: a heel kicked back must not carry the hem up
    cr=np.ascontiguousarray(cr); Tw=np.ascontiguousarray(Tw); fr=len(M); skin=np.full(n,.008+extra,'f4'); out=np.zeros((2*fr,n,3),'f4'); nc=C.shape[1]
    if kind!='tunic':  # outer cloth also rides over the trunk: keep it from sinking under the worn position near the body
        pull=np.maximum(pull,.02).astype('f4')
    C=np.ascontiguousarray(C); lib.sim(int(n),int(fr),loops,ctypes.c_int(max(4,int(48/fps*7))),9,ctypes.c_float(1/fps),fp(Tw),fp(pull),len(e),fp(e),fp(L),fp(ke),int(nc),fp(C),fp(cr),fp(skin),ctypes.c_float(wind),ctypes.c_float(1.6),fp(out))
    w=(np.arange(fr)/fr)[:,None,None]; Q=out[fr:]*(1-w)+out[:fr]*w; return Q[:,wi]
def normals(P,F,wi):
    n=wi.max()+1; f=np.cross(P[:,F[:,1]]-P[:,F[:,0]],P[:,F[:,2]]-P[:,F[:,0]]); o=np.zeros((len(P),n,3))
    for q in range(len(P)):
        for k in range(3): 
            for a in range(3): o[q,:,a]+=np.bincount(wi[F[:,k]],f[q,:,a],n)
    o/=np.maximum(np.linalg.norm(o,axis=-1,keepdims=True),1e-9); return o[:,wi]
KIND=dict(skin=0,tunic=1,mantle=2,hair=3,leather=4,eye=5)
def sphere(c,r):
    t,p=np.meshgrid(np.linspace(0,np.pi,9),np.linspace(0,2*np.pi,13)); d=np.stack([np.sin(t)*np.cos(p),np.cos(t),np.sin(t)*np.sin(p)],-1).reshape(-1,3); d=d[:,[0,2,1]]*[1,1,-1]; i=np.arange(13*9).reshape(13,9); F=np.concatenate([np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:]],-1).reshape(-1,3),np.stack([i[:-1,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,3)]); n=d; f=np.cross(d[F[:,1]]-d[F[:,0]],d[F[:,2]]-d[F[:,0]]); F=np.where(((f*d[F[:,0]]).sum(1)<0)[:,None],F[:,::-1],F)
    k=-d[:,2]; col=np.where(k[:,None]>.93,[.05,.04,.03],np.where(k[:,None]>.78,[.25,.15,.08],[.86,.82,.76])); return dict(p=d*r+c,n=n,uv=np.zeros((len(d),2)),F=F,j=np.tile([4,0,0,0],(len(d),1)),w=np.tile([1.,0,0,0],(len(d),1)),c=col,mask=np.zeros(len(d)))
SLOT={'m0':0,'m1':1,'m2':2,'m3':3,'f0':4,'f1':5}
def person(name,parts,hero=False):
    sex='female' if name[0]=='f' else 'male'; b=BN[name]; clips=[('walk',26/1),('idle',2.),('run',44.) if hero else ('talk',5.)]
    MM={k:np.array(b[k]).reshape(len(b[k]),23,4,4).transpose(0,1,3,2) for k,_ in clips}; l=0 if hero else 1
    G=[]
    def put(g,kind,rect=(0,0,1,1),drp=None): g=dict(g); g['uv']=np.stack([rect[0]+g['uv'][:,0]*rect[2],rect[1]+g['uv'][:,1]*rect[3]],1) if kind in('skin','hair') else g['uv']; G.append((g,kind,drp))
    s=SLOT[name]; hd=geo(name,0); m=hd['mask'].copy(); hd=dict(hd); 
    if sex=='male': hd['p']=hd['p']+hd['n']*(np.clip((m-.15)/.7,0,1)*(.011 if hero else .02 if name=='m3' else .014))[:,None]*[1,1,1]
    put(hd,'skin',((s%4)/4,(s//4)*.46875,.25,.46875))
    bd=geo('body_'+sex,min(l,0 if sex=='female' else 1) if hero else (1 if sex=='male' else 0)); put(bd,'skin',(.75,.46875+(.234375 if sex=='female' else 0),.25,.234375))
    for e in H['mesh'][name][0]['eyes']: put(sphere(np.array(e)+[0,0,.0015],.0118),'eye')
    hr=dict(geo('hair_'+sex[0],0 if hero else 1)); hr['p']=(hr['p']-[0,1.63,-.03])*(1 if name in('m0','f0') else 1.035)+[0,1.63,-.03]
    if 'veil' in parts: k=(hr['p'][:,2]<-.03)&(hr['p'][:,1]>1.58); hr['F']=hr['F'][k[hr['F']].all(1)]
    put(hr,'hair',(.5,.46875+(.234375 if sex=='female' else 0),.25,.234375))
    q=b['belt']; be={k:np.array(v,float).reshape(-1,dict(p=3,n=3,c=3,j=4,w=4,F=3)[k]) for k,v in q.items()}; be['j']=be['j'].astype(int); be['F']=be['F'].astype(int); be['uv']=be['p'][:,:2]*4; be['mask']=np.zeros(len(be['p'])); put(be,'leather')
    put(tidy(geo(parts[0],0 if hero else 0 if parts[0]!='tunic_m' else 1),False),'tunic',drp='tunic')
    if 'tallit' in parts:
        t=tidy(geo('tallit',0 if hero else 1),True); mi=dict(t); mi['p']=t['p']*[-1,1,1]; mi['n']=t['n']*[-1,1,1]; mi['F']=t['F'][:,::-1]; mp=np.array([0,1,2,3,4,8,9,10,5,6,7,14,15,16,11,12,13,20,21,22,17,18,19]); mi['j']=mp[t['j']]; put(t,'mantle',drp='mantle'); put(mi,'mantle',drp='mantle')
    if 'veil' in parts: put(tidy(geo('veil_f',0),True),'mantle',drp='veil')
    P,N,A,F=[],[],[],[]; o=0
    def one(x):
        g,kind,drp=x; Ps,Ns=[],[]; wi=welds(g['p'])
        for k,fps in clips:
            M=MM[k]
            if drp: w={'walk':1.25,'run':.7}.get(k,0.); p=drape(g,M,b['bones'],{'walk':28.,'run':40.}.get(k,fps),w,drp,extra={'tunic':0,'mantle':.02,'veil':.012}[drp],loops=5 if k in('walk','run') else 2); n=normals(p,g['F'],wi); n=-n if (n[0]*skinp(g,M[:1],True)[0]).sum()<0 else n
            else: p=skinp(g,M); n=skinp(g,M,True)
            Ps.append(p); Ns.append(n)
        return np.concatenate(Ps),np.concatenate(Ns)
    with ThreadPoolExecutor(4) as ex: R_=list(ex.map(one,G))
    for (g,kind,drp),(p,n) in zip(G,R_):
        k=len(g['p']); P.append(p); N.append(n); A.append(np.concatenate([g['uv'],np.full((k,1),KIND[kind]),g['mask'][:,None],np.clip(g['c'],0,1)],1)); F.append(g['F']+o); o+=k
    return dict(P=np.concatenate(P,1),N=np.concatenate(N,1),A=np.concatenate(A),F=np.concatenate(F),clips=[[k,len(MM[k])] for k,_ in clips],stride=b['stride'][0],rs=b['rs'])
LOOK={'m0':(['tunic_m','tallit'],True),'m1':(['tunic_ml'],False),'m2':(['tunic_m','tallit'],False),'m3':(['tunic_ml','tallit'],False),'f0':(['tunic_f','veil'],False),'f1':(['tunic_f','veil'],False)}
if __name__=='__main__':
    from PIL import Image
    at=Image.new('RGBA',(2048,2048)); 
    for n,s in SLOT.items(): at.paste(Image.open(f'people/{n}.webp').convert('RGBA').resize((512,960)),((s%4)*512,(s//4)*960))
    for i,sx in enumerate(('male','female')): at.paste(Image.open(f'people/body_{sx}.webp').convert('RGBA').resize((512,480)),(1536,960+480*i)); at.paste(Image.open(f'people/hair_{sx[0]}.webp').convert('RGBA').resize((512,480)),(1024,960+480*i))
    rgb=at.convert('RGB'); rgb.save('../web/t/skin.webp',quality=85); at.getchannel('A').resize((1024,1024)).save('../web/t/skina.png',optimize=True)
    for n,(parts,hero) in LOOK.items():
        if len(sys.argv)>1 and n not in sys.argv[1]: continue
        r=person(n,parts,hero); np.savez(f'p_{n}.npz',**{k:r[k] for k in 'PNAF'},meta=json.dumps(dict(clips=r['clips'],stride=r['stride'],rs=r['rs']))); print(n,r['P'].shape,len(r['F']),r['clips'],r['P'].min((0,1)).round(2),r['P'].max((0,1)).round(2),flush=True)

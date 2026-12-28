g=open('gen.py').read()
def rg(a,b):
    global g; assert g.count(a)==1,(g.count(a),a[:70]); g=g.replace(a,b)
rg("""    if a>=18 and b<END: 
        pave(a,b,y0,y1,-W,W,.95 if b-a>.6 else 1.15)
    if i and a<END-1: risers(a,TR[i-1][3],y0,-W,W)""","""    W_=4.26 if b>565 else W
    if a>=18: pave(a,b,y0,y1,-W_,W_,.95 if b-a>.6 else 1.7 if b>=END else 1.15)
    if i and a<END-1: risers(a,TR[i-1][3],y0,-W_,W_)""")
open('gen.py','w').write(g)
s=open('site_ends.py').read()
def rep(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
rep("(c(236,212,176) if R.random()<.14 else 1)","(c(244,226,198) if R.random()<.14 else 1)")
rep("for i in range(6)]\n","for i in range(6)]; rad=[r_ for r_ in rad if r_[1]>=.7]\n")
rep("            if q<.7: continue\n","")
rep("    dk=crown+1.3\n","""    dk=crown+1.3
    def ring(cx,cy,cz,ax,q,w,n_,k=24):     # mortar behind the arch stones
        t=np.linspace(0,np.pi,k+1); e=np.cos(t)[:,None]*ax+np.sin(t)[:,None]*Y; G=np.stack([np.array([cx,cy,cz])+e*(q+.02),np.array([cx,cy,cz])+e*(q+w)],1)-n_*.05; f=np.cross(G[0,1]-G[0,0],G[1,0]-G[0,0])@n_<0; M.sheet(G,EARTH,c(170,150,120),flip=bool(f))
    for s,nn in((a0,Z),(a1,NO)): ring(mx,sp,-s,X,r,1.5,nn)
""")
rep("            b=spr(m,q); nv=11;","            b=spr(m,q); ring(x,b,-(f0+m),NO,q,.75,nn); nv=11;")
rep("    # shops between street and wall\n","""    # shops between street and wall
    y=floor(586.5); wall(V(4.62,SC_+1,y-.4),X,2.85,4.0,'fine',[],n=Z); backing(V(4.62,SC_+1,y-.4),X,2.85,4.0,[],Z); g['pave'](SC_-.1,SC_+1,y,y,4.6,7.6,1.4); M.quad(V(4.5,SC_-.3,y-.05),X*3.1,NO*1.5,EARTH,c(120,104,82))
""")
open('site_ends.py','w').write(s)
b=open('bake.py').read()
b=b.replace("    # light is soft:","""    probes()
    # light is soft:""")
b=b.replace("def sunv(ix):","""def probes():      # light in open air for the people, and the walking map
    import json; from kit import CLOTH; st=json.load(open('street.json')); bx=lambda s:np.interp(s,np.arange(-100,701,2),st['bend']); lo,hi=-P0(2),-P0(2,1); global Q,NR
    s=np.arange(-72,686,2.); k=np.linspace(-1,1,9); Sg,Kg=np.meshgrid(s,k,indexing='ij'); hw=np.where(s<2,31,np.where(s<18,14,np.where(s<556,3.5,4.6)))[:,None]; x=Kg*hw+bx(Sg); f=down(x.ravel(),Sg.ravel(),np.where(Sg<-10,637.9,down_guess(Sg)+1.95).ravel()); p=np.stack([x.ravel(),f+1.15,-Sg.ravel()],1); out=[]
    NR=192
    for d in np.concatenate([np.eye(3),-np.eye(3)]): Q=dict(P=p,N=np.repeat(d[None],len(p),0)); out.append(gather(np.arange(len(p)))[0])
    E=np.stack(out,1); bad=np.abs(f-(np.where(Sg<-10,634.5,down_guess(Sg))).ravel())>2.2; print('probes',E.shape,'bad',bad.sum())
    np.save('probe.npy',E.reshape(len(s),9,6,3).astype('f4'))
    # height map: 20 cm cells; 32767 = cannot stand here
    for name,x0,x1,s0,s1,z in(('pool',-34,34,-67,18.2,.2),('street',-5.4,5.4,18,684,.15)):
        X,S_=np.meshgrid(np.arange(x0,x1,z)+z/2,np.arange(s0,s1,z)+z/2); top=(np.where(S_<-10,637.9,down_guess(S_)+1.95)); h=down((X+bx(S_)).ravel(),S_.ravel(),top.ravel()).reshape(X.shape); np.save('walk_'+name+'.npy',np.where(np.isfinite(h),np.round((h-600)*200),32767).clip(-32767,32767).astype('<i2'))
def P0(a,b=0): return 0
def down_guess(s):
    import json; t=np.array(json.load(open('street.json'))['treads']); s=np.asarray(s,float); i=np.clip(np.searchsorted(t[:,0],s,'right')-1,0,len(t)-1); a=t[i]; y=a[...,2]+(a[...,3]-a[...,2])*np.clip((s-a[...,0])/(a[...,1]-a[...,0]),0,1); return np.where(s<18,636+(t[0,2]-636)*np.clip((s-2)/16,0,1),y)
def down(x,s,y):
    o=np.stack([x,y,-s],1).astype('f4'); h=scene.run(o,np.repeat(np.array([[0,-1,0]],'f4'),len(o),0),query='INTERSECT',output=True); return np.where(h['primID']>=0,y-h['tfar'],np.nan)
def sunv(ix):""")
open('bake.py','w').write(b)

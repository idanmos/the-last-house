# ---- lighter copies of the loads for camels farther away
def lighter(g,target,scale=1,ao=None):
    v=np.vstack(g.v);n=np.vstack(g.n);i=np.vstack(g.i);v.astype('<f4').tofile('s_v.bin');i.astype('<u4').tofile('s_i.bin');(n*.12 if ao is None else np.hstack([n*.12])*1.).astype('<f4').tofile('s_n.bin')
    subprocess.check_call(['node','simp.mjs',str(target*3),'1']);I=np.fromfile('s_o.bin','<u4').reshape(-1,3);u,q=np.unique(I,return_inverse=True)
    r=pack(v[u]/scale,n[u],np.vstack(g.c)[u],np.vstack(g.w)[u],q.reshape(-1,3),np.vstack(g.u)[u],np.concatenate(g.m)[u],None if ao is None else ao[u]);r['s']=scale;return r
# ---- the camp: a black goat-hair tent open to the fire, goods, saddles, hearth. Ground is y = 0, the fire is at the origin
K=G()
def tent_y(u,w): # three rows of three poles; the cloth hangs between them
    prof=np.interp(w,[0,1.5,3.],[1.62,1.95,1.05]);e=np.clip((np.abs(u)-1.9)/1.0,0,1)
    return prof-.13*np.sin(np.pi*np.clip((u+1.9)/1.9%1,0,1))**2*(np.abs(u)<1.9)-.10*np.sin(np.pi*(w/1.5%1))**2-.55*e**1.2
nu,nw=52,28;U,Q=np.meshgrid(np.linspace(-2.9,2.9,nu+1),np.linspace(0,3.,nw+1),indexing='ij');TZ=2.1
roof=np.stack([U,tent_y(U,Q),Q+TZ],-1).reshape(-1,3);pn=np.zeros(U.shape)
for u in(-1.9,0,1.9):
    for w in(0,1.5,3.): pn=np.maximum(pn,np.clip(1.4-np.hypot(U-u,Q-w)/.09,0,1))
pn[0]=pn[-1]=1;pn[:,-1]=1;roof=fall(roof,(nu+1,nw+1),pn.ravel(),180,loose=1.012,puff=.002);fr=np.minimum(np.minimum((2.9-np.abs(U))/.9,(3.-Q)/.9),1.)*(1-pn);fr=np.clip(fr,0,1).ravel()
K.add(roof,grid(nu,nw),np.stack([U.ravel()*1.1,Q.ravel()*1.1],1),BLACK*1.15,0,0,flip=np.array((0,.6,TZ+1.5)),free=fr)
LIN=G();LIN.add(roof-(0,.012,0),grid(nu,nw),np.stack([U.ravel()*1.1,Q.ravel()*1.1],1),BLACK*1.3,0,0,flip=np.array((0,9.,TZ+1.5)),free=fr) # its under side, which gets its own light
bw=np.linspace(-2.9,2.9,31);R1=np.linspace(0,1,7) # the back wall, pinned under the roof edge, and the two ends
wall=np.array([(b+.0,tent_y(b,3.)*(1-r),TZ+3.+.22*r+.05*np.sin(b*5)*r) for b in bw for r in R1]);K.add(wall,grid(30,6),np.stack([np.repeat(bw,7)*1.1,np.tile(R1,31)*1.2],1),BROWN*.75,0,0,flip=np.array((0,.5,TZ)))
for s in(1,-1):
    ew=np.linspace(.0,3.,15);wall=np.array([(s*(2.9+.25*r+.04*np.sin(w*6)*r),tent_y(s*2.9,w)*(1-r),TZ+w) for w in ew for r in R1]);K.add(wall,grid(14,6),np.stack([np.repeat(ew,7)*1.1,np.tile(R1,15)*1.1],1),BLACK*1.3,0,0,flip=np.array((0,.5,TZ+1.5)))
    for w in(0,1.5,3.): tube(K,smooth([(s*2.9,tent_y(2.9,w),TZ+w),(s*3.7,.42,TZ+w+(w-1.5)*.2),(s*4.4,-.05,TZ+w+(w-1.5)*.4)],7),.011,ROPE,4,0,4,20)
for u in(-1.9,0,1.9):
    for w in(0,1.5,3.): tube(K,[(u,-.1,TZ+w),(u+.02,.9,TZ+w),(u,tent_y(u*.999,w)+.02,TZ+w)],[.032,.03,.024],WOOD*.8,3,0,6,4)
    if u: tube(K,smooth([(u,tent_y(u*.999,0.),TZ),(u*1.1,.75,TZ-.75),(u*1.2,-.05,TZ-1.35)],7),.011,ROPE,4,0,4,20)
gx,gz=np.meshgrid(np.linspace(-2.2,.7,15),np.linspace(.3,2.2,9),indexing='ij');K.add(np.stack([gx,.035+.012*np.sin(gx*7+gz*3),gz+TZ],-1).reshape(-1,3),grid(14,8),np.stack([gz.ravel()*1.1,gx.ravel()*1.1],1),lin(0xa03a2a),1,0,flip=np.array((0,-1,TZ)))
def ground(items): # (maker, x, z, lift, turn): builds a thing in the camel's space and sets it down
    for f,x,z,dy,a in items:
        q=G();f(q);v=np.vstack(q.v);lo=v[:,1].min();c,s=np.cos(a),np.sin(a);mid=(v.max(0)+v.min(0))/2
        for k in range(len(q.v)):
            w=q.v[k]-np.array((mid[0],lo,mid[2]));w=np.stack([c*w[:,0]-s*w[:,2]+x,w[:,1]+dy,s*w[:,0]+c*w[:,2]+z],1);n=q.n[k];n=np.stack([c*n[:,0]-s*n[:,2],n[:,1],s*n[:,0]+c*n[:,2]],1)
            K.v.append(w);K.n.append(n);K.c.append(q.c[k]);K.w.append(q.w[k]);K.u.append(q.u[k]);K.m.append(q.m[k]);K.i.append(q.i[k]+K.k)
        K.k+=len(v)
bale=lambda c,m,sd,sz=(.30,.24,.48):lambda g:sack(g,(0,1.4,0),sz,lin(c),m,sd,3,.05)
pot=lambda sd:lambda g:jar(g,(0,1.4,0),1,h=.66)
def big_pot(g): q,_,i=sphere((0,0,0),1.,10,14);v=q*(.16,.14,.16);v=v[:];g.add(v,i,q[:,:2],lin(0x2b2724),7,0,flip=np.zeros(3))
ground([(saddle,2.35,2.95,-.42,.4),(bale(0x3a3029,0,1),1.55,4.4,0,.1),(bale(0x51402f,0,2),2.2,4.5,0,-.1),(bale(0x4a392c,0,3),1.85,4.45,.44,.05),(bale(0xa58d63,1,4,(.2,.13,.42)),-1.9,4.55,.03,1.5),(bale(0xa58d63,1,5,(.2,.13,.42)),-.8,4.6,.03,1.6),
 (bale(0x54402e,0,6),-3.6,-1.9,0,.5),(bale(0x3a3029,0,7),-3.1,-2.5,0,.8),(bale(0x463529,0,8),-3.35,-2.15,.44,.6),(bale(0x5c4937,0,9),-4.1,-2.6,0,.2),(saddle,3.7,-2.0,-.42,-.7),
 (pot(1),3.2,-3.1,-.07,0),(pot(2),3.55,-3.3,-.07,1),(pot(3),2.9,-3.4,-.07,2),(pot(4),3.3,-3.6,-.07,2.5),(big_pot,.62,-.18,0,0)])
for k in range(11): # hearth
    a=k/11*6.283;q,_,i=sphere((0,0,0),1.,6,8);r_=rng.uniform(.10,.15);v=q*(r_*1.2,r_*.8,r_);v+=np.array((np.cos(a)*.48,.05,np.sin(a)*.48));K.add(v,i,q[:,:2]*.4,lin(0x8a8074)*rng.uniform(.6,1.),6,0,flip=np.array((np.cos(a)*.48,.05,np.sin(a)*.48)))
for k in range(6): a=k*1.05+.3;tube(K,[(np.cos(a)*.40,.05,np.sin(a)*.40),(np.cos(a+.2)*.06,.16+.02*k,np.sin(a+.2)*.06)],[.036,.026],WOOD*(.25+.1*(k%3)),3,0,6,4)
q=np.linspace(0,2*np.pi,17);r=np.array([0,.25,.46]);K.add(np.array([(a*np.cos(b),.03-.05*a,a*np.sin(b)) for a in r for b in q]),grid(2,16),np.zeros((51,2)),(.03,.028,.026),0,0,flip=np.array((0,-1,0)))
for k in range(5): a=k*1.3;tube(K,[(-1.7+.25*np.cos(a)-.3,.05+.05*(k//2),1.15+.05*k),(-1.7+.5,.06+.05*(k//2),1.0+.09*k)],.028,WOOD*.7,3,0,5,4) # firewood
for k in range(len(LIN.v)): K.v.append(LIN.v[k]);K.n.append(LIN.n[k]);K.c.append(LIN.c[k]);K.w.append(LIN.w[k]);K.u.append(LIN.u[k]);K.m.append(LIN.m[k]);K.i.append(LIN.i[k]+K.k)
K.k+=LIN.k;print('camp',K.k,sum(len(q) for q in K.i))

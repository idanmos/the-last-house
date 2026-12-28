# cloth that falls over things: a sheet of threads pulled down by its weight, kept off whatever lies under it
def fall(P,shape,pin,steps=260,rest=None,off=None,loose=1.02,g=9.8,dt=1/90,seed=1,puff=.004):
    a,b=shape;P=P.reshape(a,b,3).copy();R=(P if rest is None else rest.reshape(a,b,3)).copy();home=P.copy();pin=pin.reshape(a,b,1);r_=np.random.default_rng(seed);P+=r_.normal(0,puff,P.shape)*(1-pin);Q=P.copy()
    S=[]
    for da,db,k in((1,0,.95),(0,1,.95),(1,1,.25),(1,-1,.25),(2,0,.10),(0,2,.10),(4,0,.03),(0,4,.03)):
        for ph in range(2):
            A=np.zeros((a,b),bool);i,j=np.mgrid[:a,:b];ok=(i+da<a)&(j+db<b)&(j+db>=0);sel=ok&((((i//da) if da else (j//abs(db)))%2)==ph);I,Jx=np.where(sel);S.append((I,Jx,I+da,Jx+db,np.linalg.norm(R[I,Jx]-R[I+da,Jx+db],axis=1)*loose,k))
    for s in range(steps):
        v=(P-Q)*.975;Q=P.copy();P=P+v+np.array((0,-g*dt*dt,0))
        for it in range(14):
            for I,Jx,K,L,l,k in S:
                d=P[K,L]-P[I,Jx];n=np.linalg.norm(d,axis=1)+1e-9;w1=1-pin[I,Jx,0]*.999;w2=1-pin[K,L,0]*.999;c=d*((n-l)/n*k/(w1+w2+1e-9))[:,None];P[I,Jx]+=c*w1[:,None];P[K,L]-=c*w2[:,None]
            P=P*(1-pin**2)+home*pin**2
        if off is not None:
            q=P.reshape(-1,3);e=2e-3;f=off(q);m=f<0
            if m.any(): n=norm(np.stack([off(q[m]+np.eye(3)[i]*e)-off(q[m]-np.eye(3)[i]*e) for i in range(3)],1));q[m]-=n*f[m][:,None];Q.reshape(-1,3)[m]=Q.reshape(-1,3)[m]*.3+q[m]*.7
            P=q.reshape(a,b,3)
    return P.reshape(-1,3)

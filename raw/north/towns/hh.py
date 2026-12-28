import sys,json,numpy as np
sys.path.insert(0,'/home/user/w/build'); import land_io
D,X0,Z0=land_io.load('/home/user/w/build/out')
def grid(LA,LO,n0,n1,e0,e1,s=1.):
    ax,az=(LO-35.2354)*94370,-(LA-31.7781)*111000; n=np.arange(n0,n1,s); e=np.arange(e0,e1,s); E,N=np.meshgrid(e,n); c=(ax+E-X0)/30; r=(az-N-Z0)/30; i,j=r.astype(int),c.astype(int); f,g=r-i,c-j; a,b,c_,d=D[i,j],D[i,j+1],D[i+1,j],D[i+1,j+1]
    return e,n,E,N,np.where(f+g<=1,a+g*(b-a)+f*(c_-a),d+(1-g)*(c_-d)+(1-f)*(b-d)).astype(float)
if __name__=='__main__':
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    f,ax=plt.subplots(1,2,figsize=(17,12))
    for a,(LA,LO,b,pl) in zip(ax,((32.83227,35.27762,(-420,220,-190,190),'/home/user/w/yod/plan.json'),(32.8253,35.5163,(-260,260,-320,90),'/home/user/w/mag/plan.json'))):
        e,n,E,N,H=grid(LA,LO,*b); c=a.contour(E,N,H,levels=np.arange(H.min()//1,H.max(),2 if LA>32.83 else 1),linewidths=.6,cmap='viridis'); a.clabel(c,fontsize=6); P=json.load(open(pl)); a.set_aspect(1); a.grid(alpha=.3)
        for q in P['houses']: a.plot(q[2],q[1],'rs' if q[0] else 'b.',ms=5)
        if 'wall' in P: w=np.array(P['wall']); a.plot(np.r_[w[:,1],w[0,1]],np.r_[w[:,0],w[0,0]],'k'); [a.plot([q[1] for q in L],[q[0] for q in L],'orange',lw=3) for L in P['lanes']]; print(P['fix'])
        else: [a.plot([s[2],s[4]],[s[1],s[3]],'orange',lw=2) for s in P['streets']]
    plt.tight_layout(); plt.savefig('/tmp/hh.png',dpi=70)

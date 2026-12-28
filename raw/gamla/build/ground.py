# Natural ground, corrected to the heights measured by the excavation along the city wall; then the wall's own line and frame.
from terrain import *
E0,E1,N0,N1=-720,440,-500,500                                        # the ridge patch, metres
rng=np.random.default_rng(67)
# --- the wall: tower on the crest just west of the saddle, then down to the cliff over Nahal Daliyyot
s_=np.linspace(0,290.5,582); a_=np.radians(40+(35-40)*s_/290.5); ds=s_[1]; WE=np.concatenate([[0],np.cumsum(np.sin(a_))[:-1]*ds]); WN_=112-np.concatenate([[0],np.cumsum(np.cos(a_))[:-1]*ds])
def wall(s,t=0):       # s metres down the wall from the tower, t metres into the town
    s=np.asarray(s,float); a=np.interp(s,s_,a_); return np.stack([np.interp(s,s_,WE)+np.minimum(s,0)*np.sin(a_[0])-t*np.cos(a),np.interp(s,s_,WN_)-np.minimum(s,0)*np.cos(a_[0])-t*np.sin(a)],-1)
def noise(e,n,cell,seed):
    g=np.random.default_rng(seed).random((128,128))*2-1; return map_coordinates(g,[np.asarray(n)/cell%128,np.asarray(e)/cell%128],order=3,mode='grid-wrap')
def _fix():
    C=[(*wall(s),h) for s,h in ST]+[(*wall(s,22),h+1.0) for s,h in ST[1:8]]   # stations, repeated a little inside the town
    P=np.array([c[:2] for c in C]); r=np.array([c[2] for c in C])-dem(P[:,0],P[:,1]); K=np.exp(-((P[:,None]-P[None])**2).sum(-1)/2/32**2)+np.eye(len(P))*.08; return P,np.linalg.solve(K,r)
FP,FW=_fix()
def natural(e,n,detail=True):
    if np.ndim(e)==0: return float(natural(np.array([float(e)]),np.array([float(n)]),detail)[0])
    e,n=np.asarray(e,float),np.asarray(n,float); h=dem(e,n)
    k=0
    for p,w in zip(FP,FW): k=k+w*np.exp(-((e-p[0])**2+(n-p[1])**2)/2/32**2)
    h=h+k
    u=(e+299)*.86+(n+67)*.5; v=-(e+299)*.5+(n+67)*.86; h=h+15*np.exp(-(u/70)**2-(v/16)**2)                    # the peak: 330 m on the maps, flattened by the 30 m model
    h=h+4*np.exp(-((e+150)*-.5+(n-14)*.86)**2/14**2)*np.clip((e+260)/60,0,1)*np.clip((10-e)/60,0,1)            # the sharp crest
    if detail: h=h+noise(e,n,38,1)*1.6+noise(e,n,13,2)*.7+noise(e,n,4.5,3)*.25+noise(e,n,1.9,4)*.08
    return h
if __name__=='__main__':
    print([ (round(float(natural(*wall(s),False)),1),h) for s,h in ST])
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    e,n=np.arange(E0,E1,4),np.arange(N0,N1,4); X,Y=np.meshgrid(e,n); H=natural(X,Y,False); f,ax=plt.subplots(figsize=(14,12)); c=ax.contour(X,Y,H,levels=range(80,420,5),linewidths=.5,colors='k'); ax.clabel(c,range(80,420,20),fontsize=7); w=wall(np.arange(0,291)); ax.plot(w[:,0],w[:,1],'r'); ax.set_aspect(1); ax.grid(alpha=.3); plt.tight_layout(); plt.savefig('ground.png',dpi=75)

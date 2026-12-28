# A wall of field stones in front of every step in the ground that no wall covers yet; without it the earth itself would show, stretched.
import contourpy, scipy.ndimage as nd
def retain():
    LO=np.full(H.shape,1e9); HI=np.full(H.shape,-1e9); st=np.zeros(H.shape); st[:,:-1]=np.abs(np.diff(H,axis=1)); st[:-1]=np.maximum(st[:-1],np.abs(np.diff(H,axis=0)))
    for r in rects:
        if abs(r['v'][1])<.5 or r['state'] and not r['state']&1: continue
        for a in np.linspace(0,r['w'],int(r['w']/.2)+2):
            q=np.array(r['o'])+np.array(r['u'])*a; i,j=int((q[0]-GX0)/GS),int((-q[2]-GN0)/GS)
            if 1<=i<H.shape[1]-1 and 1<=j<H.shape[0]-1: b=np.s_[j-1:j+2,i-1:i+2]; LO[b]=np.minimum(LO[b],r['o'][1]); HI[b]=np.maximum(HI[b],r['o'][1]+r['h'])
    lo,hi=nd.minimum_filter(H,3),nd.maximum_filter(H,3); bad=(st>.9)&~((LO<lo+.6)&(HI>hi-.8))&(KIND!=4); lb,k=nd.label(bad,np.ones((3,3))); size=np.bincount(lb.ravel()); bad&=size[lb]>3
    lo5,hi5=nd.minimum_filter(H,5),nd.maximum_filter(H,5); near=nd.binary_dilation(bad,np.ones((3,3))); F_=np.ma.array(H-(lo5+hi5)/2,mask=~nd.binary_dilation(bad,np.ones((5,5)))); n=0
    for line in contourpy.contour_generator(gx,gn,F_).lines(0.):
        if len(line)<3: continue
        L=LineString(line).simplify(.3); m=max(1,round(L.length/2.4)); pts=[]
        c=np.array(L.coords)
        for a,b in zip(c[:-1],c[1:]):
            l=np.hypot(*(b-a)); m=max(1,round(l/2.4))
            for t in range(m):
                p,q=a+(b-a)*t/m,a+(b-a)*(t+1)/m; s=[p+(q-p)*w for w in np.linspace(0,1,5)]; ij=[(int(np.clip((v[1]-GN0)/GS,2,H.shape[0]-3)),int(np.clip((v[0]-GX0)/GS,2,H.shape[1]-3))) for v in s]
                if sum(near[v] for v in ij)<2 or np.hypot(*(q-p))<.25: continue
                y0,y1=min(lo[v] for v in ij)-.6,min(max(hi[v] for v in ij),float(np.median([hi[v] for v in ij]))+.5)+.12
                if y1-y0<1.2: continue
                X=[(99,RUB,vary(T.stone),0)]; thick(p,q,y0,y1,.8,X,X,solid=False,ends=(1,1),q=0); n+=1
    return n
print('retaining walls',retain())
# Two faces in one plane looking the same way flicker: the smaller one goes away when it is covered, otherwise it steps back into the wall.
def undouble():
    from collections import defaultdict
    B=defaultdict(list); drop,back=set(),set(); opened=0
    for i,r in enumerate(rects):
        if i<globals().get('FIXED',0) or abs(r['v'][1])<.5: continue             # FIXED: the public buildings come first; their painted panels lie on the wall on purpose
        u=np.array(r['u']); n=np.cross(u,r['v']); a=np.arctan2(n[2],n[0]); s=float(u@r['o']); t=(s,s+r['w'],r['o'][1],r['o'][1]+r['h'],i,a,float(n@r['o']))
        for ka in{int(a//.02),int((a+.01)//.02)}:
            for kd in{int(t[6]//.05),int((t[6]+.025)//.05)}:
                for ks in range(int(s//8),int((s+r['w'])//8)+1): B[ka,kd,ks].append(t)
    for L in B.values():
        for x in range(len(L)):
            for y in range(x):
                p,q=sorted((L[x],L[y]),key=lambda k:(k[1]-k[0])*(k[3]-k[2])); P_,Q_=rects[p[4]],rects[q[4]]
                if p[4]==q[4] or P_['state'] and Q_['state'] and not P_['state']&Q_['state'] or abs(p[5]-q[5])>.01 or abs(p[6]-q[6])>.02: continue
                A=max(0,min(p[1],q[1])-max(p[0],q[0]))*max(0,min(p[3],q[3])-max(p[2],q[2])); full=(p[1]-p[0])*(p[3]-p[2])
                if A<.05: continue
                if P_['open'] or Q_['open']: opened+=1
                if P_['open'] and not Q_['open']: back.add(q[4])                 # keep the one with the door in front
                elif A>.97*full and P_['state']==Q_['state'] and not P_['open']: drop.add(p[4])
                else: back.add(p[4])
    for i in back-drop: r=rects[i]; r['o']=np.array(r['o'])-np.cross(r['u'],r['v'])*.09
    rects[:]=[r for i,r in enumerate(rects) if i not in drop]; return len(drop),len(back-drop),opened
print('doubled faces: dropped, moved back, with openings',undouble())

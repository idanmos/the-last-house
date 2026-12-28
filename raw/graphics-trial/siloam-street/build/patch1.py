s=open('site_ends.py').read()
def rep(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
i=s.index("    for sd,(a,b) in((1,(ST,700)),(-1,(ST,700))):"); j=s.index("    # the paved street that runs east below")
s=s[:i]+'''    TR=g['TR']; risers=g['risers']; bed=lambda a,b,x0,x1,dy=0.: M.quad(V(x0,a,floor(a+.001)-.05+dy),X*(x1-x0),V(0,b,floor(b-.001))-V(0,a,floor(a+.001)),EARTH,c(120,104,82),max(1,int((x1-x0)/5)),1)
    def rows(s0,s1,step=1.7):     # the same steps and landings, cut into short rows
        for i,(a,b,y0,y1) in enumerate(TR):
            a_,b_=max(a,s0),min(b,s1); 
            if b_-a_<.05: continue
            k=max(1,round((b_-a_)/step)); e=np.linspace(a_,b_,k+1); yy=lambda s:y0+(y1-y0)*(s-a)/(b-a)
            for q in range(k): yield e[q],e[q+1],yy(e[q]),yy(e[q+1]),(TR[i-1][3] if i and q==0 and a>=s0 else None)
    for a,b,ya,yb,low in rows(ST,684,1.5):
        up=norm(np.array([[0,yb-ya,a-b]]))[0]; nn=np.cross(X,up); l=np.linalg.norm([b-a,yb-ya])
        for sd in(1,-1):
            x=4.25 if sd>0 else -4.6; M.stone(V(x,a,ya+.24),X,up,nn,.35,l-.008,0,PAVE,lime(.5),.03,.05,(1,2),0,.01); M.stone(V(4.25 if sd>0 else -4.25,a,ya-.25),up,Y,-sd*X,l-.008,.49,0,PAVE,lime(.5)*.95,.02,.03,(2,1),0,.01)
            if low is not None or a==ST: M.stone(V(x,a,ya-.3),X,Y,Z,.35,.54,0,PAVE,lime(.5)*.95,.02,.03)
'''+s[j:]
i=s.index("    ye=floor(SC_)-.02"); j=s.index("    a=615.; \n")
s=s[:i]+'''    for a,b,ya,yb,low in rows(557,586.2):     # the open ground below the southern wall climbs with the street
        g['pave'](a,b,ya,yb,4.6 if a>=ST else 4.02,46,1.7); bed(a,b,4.0,46)
        if low is not None: risers(a,low,ya,4.6 if a>=ST else 4.02,46)
    for a,b,ya,yb,low in rows(556,ST):
        g['pave'](a,b,ya,yb,-20,-4.02,1.4); bed(a,b,-20,-4.)
        if low is not None: risers(a,low,ya,-20,-4.02)
    for a,b,ya,yb,low in rows(ST,684):
        g['pave'](a,b,ya+.2,yb+.2,-5.35,-4.6,1.3); bed(a,b,-5.4,-4.6,.2); bed(a,b,-4.7,4.7)
        if low is not None or a==ST: risers(a,(low or ya)+.0,ya+.2,-5.35,-4.6)
'''+s[j:]
rep("if y>top(u_)+.1: return True","if y>top(u_)-1.0: return True")
i=s.index("        for i in range(35): M.stone(V(x-(0.3 if x==xb"); 
s=s[:i]+'''        k=(top(30)-top(5))/25; up=norm(np.array([[0,k,-1.]]))[0]; l=(1+k*k)**.5; nu=np.cross(X,up)
        for i in range(35):     # parapet and rounded handrail coping, both following the climb
            y=top(i)-.95; T=lime(1)*(.9+R.random()*.12); M.stone(V(x,f0+i,y-.5),up,Y,nn,l-.008,1.2,.03,ASHLAR,T,.012,.05); M.stone(V(x-nn[0]*.3,f0+i,y-.5),up,Y,-nn,l-.008,1.2,.0,ASHLAR,T,.012,.05)
            M.stone(V(x-(.32 if x==xb else .03),f0+i,y+.68),X,up,nu,.35,l-.008,.17,PAVE,lime(1),.06,.2,(2,1))
'''
rep("T=(lime(1)*.45+WH*.5)*t*(.9+R.random()*.1)","T=(lime(.6)*.72+WH*.24)*t*(.84+R.random()*.16)*(c(236,212,176) if R.random()<.14 else 1)*(.86+.14*min(1,(v+1)/6))")
# life on the pool square: pilgrims' booths and wares along the walls
rep("    # the pool: three flights","""    for x,s_ in((-31.5,-9),(-31.8,-30),(-31.6,-55),(27.4,-12),(27.2,-36),(-14.2,4),(-14.3,9),(12.2,3.6)):
        g['sukkah'](x-1.3,x+1.3,s_,s_+3,up(s_) if s_>0 else y0); [g['jar'](V(x+(R.random()-.5)*1.8,s_+.5+R.random()*2,up(s_)),(g['STORE'],g['TERRA'][R.integers(5)])) for _ in range(3)]; g['basket'](V(x+.4,s_-.5,up(s_)),g['GOODS'][R.integers(7)])
    for sd in(-1,1):
        for k in range(9): s_=3+k*1.6+R.random(); q=V(sd*(15.5-R.random()*.6),s_,up(s_)); g['jar'](q) if R.random()<.6 else g['basket'](q,g['GOODS'][R.integers(7)])
        g['stall'](sd*15.6,12.5,14.6,sd); g['awning'](sd*15.9,11.8,15.2,up(13)+2.7,sd,1.9,g['CL'][3 if sd>0 else 2],g['CL'][0])
    # the pool: three flights""")
open('site_ends.py','w').write(s)
g=open('gen.py').read()
def rg(a,b):
    global g; assert g.count(a)==1,(g.count(a),a[:70]); g=g.replace(a,b)
rg("def stall(x,s0,s1,side):    # low table before a shop\n","VEND=[]\ndef stall(x,s0,s1,side):    # low table before a shop\n    VEND.append([round(float(v),2) for v in(x-side*.45,(s0+s1)/2,side)])\n")
rg("R.bit_generator.state=st0\n","""R.bit_generator.state=st0
# ---- the stepped podium found beside the street: ashlar, steps on three sides (its exact place and size here are a guess), and covers over the drain
def podium(s,side):
    y=max(floor(s),floor(s+3.2)); 
    for i in range(4):
        q=.36*i; x0=side*3.95-(0 if side<0 else 3.0-q); x1=x0+3.0-q; a,b=s+q,s+3.6-q; h=y+.2*(i+1); lo=(floor(a)-.1 if i==0 else h-.2)
        for p,u,l,n in((V(x0,a,lo),X,x1-x0,Z),(V(x0,b,lo),X,x1-x0,NO),(V(x1 if side<0 else x0,a,lo),NO,b-a,-side*X)):
            e=np.linspace(0,l,max(2,round(l/.9))+1); [M.stone(p+u*(e[k]+.003),u,Y,n,e[k+1]-e[k]-.006,h-lo,0,ASHLAR,lime(1),.014,.03,(1,1),0,.008) for k in range(len(e)-1)]
        if i<3: pave(a,b,h,h,x0,x1,.9)
        else: pave(a,b,h,h,x0,x1,1.3)
if inside(102): podium([t[0] for t in TR if t[1]-t[0]>2.5 and t[0]>98][0]+.1,-1)
for s in range(40,560,37):
    t=[t for t in TR if t[1]-t[0]>1.3 and t[0]>s]
    if t and inside(s): a,b,y0,y1=t[0]; m=(a+b)/2; [M.lathe(V(q,m,floor(m)+.012),[(.055,0),(0,.001)],EARTH,c(16,12,9),10) for q in(-.2,.2)]
""")
rg("s_=-1.; m=M.done();","""m=M.done();
    # dust and foot traffic: brown where few walk and by the walls, paler down the middle
    from scipy.ndimage import gaussian_filter as gf; P=m['P']; x,s=P[:,0],-P[:,2]; k=[np.asarray(gf(R.normal(size=(600,800)),q,mode='wrap')) for q in(1.2,5)]; k=[q/q.std() for q in k]; f=lambda q,z:q[(x/z).astype(int)%600,(s/z).astype(int)%800]
    pv=(m['L']==PAVE)&(m['N'][:,1]>.8); hw=np.where(s>18,4.,np.where(s>1.4,16,31)); edge=np.clip((np.abs(x)-hw+1.3)/1.3,0,1); d=np.clip(.32+.2*f(k[0],.22)+.26*f(k[1],.35)+.5*edge,0,1)*pv; m['T']*=1-d[:,None]*(1-c(176,150,114))*np.array([.8,.9,1.])
    st=np.isin(m['L'],(ASHLAR,RUBBLE,PLASTER)); d=np.clip(.12+.16*f(k[1],.5)+.1*f(k[0],.3),0,.6)*st; m['T']*=1-d[:,None]*(1-c(196,166,126))
   """)
rg("treads=[[round(float(q),3) for q in t] for t in TR])","treads=[[round(float(q),3) for q in t] for t in TR],vend=VEND)")
open('gen.py','w').write(g)

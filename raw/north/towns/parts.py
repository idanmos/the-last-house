# Buildings the two towns share. A frame F(x, y): x along the front, y inward (to the right of x), both in metres from the front corner.
def frame(o,u): o=np.array(o,float); u=np.array(u,float)/np.hypot(*u); n=np.array([u[1],-u[0]]); return lambda x,y:o+u*x+n*y
def yaw(F): d=F(1,0)-F(0,0); return float(np.arctan2(d[1],d[0]))
def plot(F,x0,x1,y0,y1): return [F(x0,y0),F(x1,y0),F(x1,y1),F(x0,y1)]
def flatF(F,x0,x1,y0,y1,y,style,tint,state=0,inner=0): u=F(1,0)-F(0,0); n=F(0,1)-F(0,0); flat(F(x0,y1),u,-n,x1-x0,y1-y0,y,style,tint,state,inner)
def beams(F,x0,x1,y0,y1,y,step=.8,m='beam',state=0):
    for x in np.arange(x0+step/2,x1,step): put(m,(F(x,y0)+F(x,y1))/2,y,yaw(F)+np.pi/2,(y1-y0+.3)/4,(1,1,1),state)
def shell(F,w,d,f,h,ext,inn,front=(),back=(),left=(),right=(),th=.6,base=None,par=.45,roof=True):
    # four walls round x 0..w, y 0..d on their centre lines, openings with heights above the floor f; flat roof on beams
    b=f-.5 if base is None else base; o=lambda L:[(x0,x1,y0+f-b,y1+f-b) for x0,x1,y0,y1 in L]; T1=f+h; X=[ext]; I=[(T1-.25,*inn),ext]; e=th/2-.005
    thick(F(-e,0),F(w+e,0),b,T1+par,th,X,I,o(front),floor=f,ends=(1,1)); thick(F(w,0),F(w,d),b,T1+par,th,X,I,o(right),floor=f); thick(F(w+e,d),F(-e,d),b,T1+par,th,X,I,o(back),floor=f,ends=(1,1)); thick(F(0,d),F(0,0),b,T1+par,th,X,I,o(left),floor=f)
    if roof: slab(*plot(F,0,w,0,d),T1,L_EARTH,vary(T.roof),.8,down=L_THATCH)
    if roof: beams(F,.2,w-.2,.2,d-.2,T1-.36)
RED,YEL,WHI,BLK,GRN=c(142,40,28),c(198,146,50),c(226,218,200),c(44,38,36),c(58,84,72)
def panels(a,b,y,holes=(),cols=(RED,YEL),dado=GRN,high=1.75):
    # painted plaster on the inner face from a to b (the room is on the right): a low band, framed panels in turn, white above
    a,b=np.array(a,float),np.array(b,float); l=np.hypot(*(b-a)); d=(b-a)/l; n=np.array([d[1],-d[0]]); k=max(1,int(round(l/1.05))); w=l/k
    def q(x0,x1,y0,y1,t,off): p,r=a+d*x0+n*off,a+d*x1+n*off; quad(P3(p,y+y0),P3(r,y+y0),P3(r,y+y1),P3(p,y+y1),L_PLA,t,.6,0,1)
    for i in range(k):
        x0,x1=i*w,(i+1)*w
        if any(x0<h1+.05 and x1>h0-.05 for h0,h1 in holes): continue
        q(x0,x1,0,.42,vary(dado,.05),.006); q(x0,x1,.42,high+.62,WHI,.006); q(x0+.05,x1-.05,.48,high+.42,BLK,.010); q(x0+.085,x1-.085,.515,high+.385,WHI,.013); q(x0+.12,x1-.12,.55,high+.35,vary(cols[i%len(cols)],.05),.016); q(x0,x1,high+.5,high+.56,cols[0],.010)
def bath(F,f,ext,pool=(LIME,None),h=2.5,base=None,name=None):
    # a roofed room 5 x 4.2 m with a stepped pool: a landing by the door, six steps down, water to the third
    w,d=5.2,4.4; st,pt=pool[0],T.lime if pool[1] is None else pool[1]; paint(plot(F,-.3,w+.3,-.3,d+.3),f,3); shell(F,w,d,f,h,ext,(LIME,T.lime,1),front=[(.55,1.5,.05,2.05)],right=[(2.,2.5,1.5,2.0)],base=base)
    flatF(F,.3,1.75,.3,d-.3,f+.01,PAVE,T.fine)
    for k in range(6): x=1.75+.36*k; Y=f-.3*(k+1); flatF(F,x,x+.38,.3,d-.3,Y,st,pt); face(F(x,.3),F(x,d-.3),Y,Y+.3,st,pt) ; paint(plot(F,x,x+.36,.2,d-.2),Y,4)
    B=f-1.8; paint(plot(F,3.91,w-.2,.2,d-.2),B,3); flatF(F,3.91,w-.3,.3,d-.3,B,st,pt)
    face(F(1.75,.31),F(w-.3,.31),B-.05,f+.01,st,pt,inner=1); face(F(w-.31,.3),F(w-.31,d-.3),B-.05,f+.01,st,pt,inner=1); face(F(w-.3,d-.31),F(1.75,d-.31),B-.05,f+.01,st,pt,inner=1)
    water.append((*F(3.6,d/2),f-.78,w-.3-2.45,d-.62,yaw(F))); put('jar',F(.6,3.7),f,1,1,vary(T.pot))
    if name: KIT[name]=F(1.,-1.3)
def bpaint(x): return x

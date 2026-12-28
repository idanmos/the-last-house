# Turns the trial's builders into the version that stands inside the live city.
# live X = s-866.5, live Z = x-164.5 (x already bent), live y = y-732.2
import re
def sub(f,L):
    s=open('../build/'+f).read()
    for a,b,*n in L:
        k=s.count(a); assert k==(n[0] if n else 1),(f,k,a[:90]); s=s.replace(a,b)
    open(f,'w').write(s)
sub('gen.py',[
("END=684; S0=0","END=803.5; S0=-2; S1=17.5       # S1: houses begin, south of it lies the market square"),
("HS=np.array([-80,0,18,250,420,520,585,690]); HY=np.array([636,636,637,672,699,711.5,717,719.5])     # street profile (ends estimated from the terrain)","HS=np.array([-80,-3.5,546.5,900]); HY=np.array([636,636,715.2,715.2])     # the ground of the game's city"),
("out=[]; s=18.; y=hill(18.); r=.17\n    while s<590:","out=[]; s=-2.; y=636.; r=.17\n    while s<545.5:"),
("y+(719.5-717)*(END-s)/100","y+.0001"),
("if s<TS[0]: return 636+max(0,s)*0+(0 if s<0 else (TR[0][2]-636-.0)*min(1,s/18))","if s<TS[0]: return 636."),
("def bend(s): return 7*np.sin((s-40)/95.)*np.clip((s-20)/60,0,1)*np.clip((560-s)/60,0,1)","from live import bend,GAPS,strip,lamps,caps,proxies"),
("def width(s): return 4.0 if s<560 else 4.25","def width(s): return 4.0 if s<570 else 4.25"),
("W_=4.26 if b>565 else W\n    if a>=18: pave","W_=4.26 if b>575.5 else W\n    if 1: pave"),
("    if a>=18 and b<END: M.quad","    if b<END: M.quad"),
("D=5.5+R.random()*2; x=side*W if x is None else x","x=side*W if x is None else x; D=min(8.5+R.random()*4,17.1-abs(x)); D=min(D,5.5) if side<0 and s1>160 and s0<188 else D"),
("    if q<.42 and w>4.5: sukkah(x+side*1.0,x+side*3.4,s0+1,s0+4,top+ylo)\n    elif q<.6:","    if q<.4:"),
("    s=19.+(side>0)*2.3; prev=None; run=0\n    while s<551:\n        w=min(5+R.random()*4.5,556-s); w=556-s if 556-s-w<5 else w; run+=1; al=run>=4+R.integers(3) or s+w>=556; \n        BLD.append((side,s,s+w,prev is None,al)); s+=w; prev=1\n        if al and s<549: BLD.append((side,s,s+2.1,'alley',0)); s+=2.1; prev=None; run=0",
"""  for q0,q1 in GAPS[side]:
    s=q0; prev=None; run=0
    while s<q1-.1:
        w=min(5+R.random()*4.5,q1-s); w=q1-s if q1-s-w<5 else w; run+=1; al=run>=4+R.integers(3) or s+w>=q1-.1; 
        BLD.append((side,s,s+w,prev is None,al)); s+=w; prev=1
        if al and s<q1-7.2: BLD.append((side,s,s+2.1,'alley',0)); s+=2.1; prev=None; run=0"""),
("if a>560 or not inside","if a>572 or not inside"),
("if inside(102): podium([t[0] for t in TR if t[1]-t[0]>2.5 and t[0]>98][0]+.1,-1)","if inside(191): podium([t[0] for t in TR if t[1]-t[0]>2.5 and t[0]>187.5][0]+.1,1)"),
("    m=M.done();","    strip(globals()); lamps(globals()); caps(globals()); proxies(globals()); m=M.done();"),
("hw=np.where(s>18,4.,np.where(s>1.4,16,31))","hw=np.where(s>-2,4.,35)"),
("m['P'][:,0]+=bend(-m['P'][:,2]);","m['P'][:,0]+=np.where(m['far']>=0,1,1)*0 if 0 else bend(-m['P'][:,2]);"),
("range(-100,701,2)","range(-100,821,2)"),
])
s=open('../build/site_ends.py').read()
i=s.index("    # ---- hills: the Upper City"); j=s.index("def pool(g):"); s=s[:i]+"    if on(-90,18): pool(locals()|g)\n    if on(556,900): temple(locals()|g)\n"+s[j:]
i=s.index("    # esplanade; it narrows"); j=s.index("    # the pool: three flights"); s=s[:i]+"""    for a,b in((-12,-7),(-7,-2)): pave(a,b,y0,y0,-35,35,1.3); M.quad(V(-35,a,y0-.05),X*70,NO*5,EARTH,c(120,104,82),6,1)
    for a_,b_ in((-35,-33),(33,35)):
        for s in np.arange(-63,-12,3.4): pave(s,s+3.4,y0,y0,a_,b_,1.4); M.quad(V(a_,s,y0-.05),X*2,NO*3.4,EARTH,c(120,104,82))
    pave(-63,-61,y0,y0,-33,33,1.3); M.quad(V(-33,-63,y0-.05),X*66,NO*2,EARTH,c(120,104,82))
    for x,s_ in((-31,-4),(-24,-3.4),(26,-3.4),(31,-6),(-34.3,-30),(-34.2,-52),(34.1,-40)):
        [g['jar'](V(x+(R.random()-.5)*1.2,s_+(R.random()-.5)*1.6,y0),(g['STORE'],g['TERRA'][R.integers(5)])) for _ in range(3)]; g['basket'](V(x+.4,s_-1.2,y0),g['GOODS'][R.integers(7)])
"""+s[j:]
s=s.replace("x0,x1,s0,s1=-30.,26.,-66.,-12.;","x0,x1,s0,s1=-33.,33.,-61.,-12.;")
i=s.index("    # the dam and the city wall south"); j=s.index("    # date palms by the water"); s=s[:i]+"    wall(V(-33,-61,y-1),X,66,y0-y+.98,'fine',[],n=NO); backing(V(-33,-61,y-1),X,66,y0-y+.98,[],NO)\n"+s[j:]
s=s.replace("for x,s in((-31.5,-2),(28,-3),(-32,-20),(28.2,-26),(-32,-44),(28.2,-50),(-25,0),(22,0)):","for x,s in((-34.2,-4),(-34.3,-17),(-34.1,-42),(-34.3,-57),(30.5,-3.6)):")
s=s.replace(",far_house=[g[k]","=[g[k]").replace("leafy far_house'","leafy'").replace("    SC_=586.;","    END=g['END']; SC_=586.;").replace("    y0=636.; big=1.25","    y0=636.; big=1.25; EARTH_=0")
def r(a,b,n=1):
    global s; k=s.count(a); assert k==n,(k,a[:100]); s=s.replace(a,b)
r("SC_=586.; XW=7.45; P0=739.","SC_=596.4; XW=7.45; P0=732.2; TE=589.7")
# walls
i=s.index("    L=175.; h0="); j=s.index("    # upper wall with pilasters"); s=s[:i]+"""    L=END-SC_; h0=floor(SC_)-1; H=P0-h0
    herod(V(XW,SC_,h0),NO,L,H,-X); backing(V(XW,SC_,h0),NO,L,H,[],-X); herod(V(XW,SC_,P0-11.6),X,46,11.6,Z); backing(V(XW,SC_,h0),X,46,H,[],Z)
    herod(V(XW+.05,TE,h0),NO,SC_-TE,7.05,-X); backing(V(XW+.05,TE,h0),NO,SC_-TE,7.05,[],-X); herod(V(XW+.05,TE,h0),X,46,7.05,Z); backing(V(XW+.05,TE,h0),X,46,7.05,[],Z)     # the terrace before the southern gates
"""+s[j:]
i=s.index("    def upper(o,u,w,h,n):"); j=s.index("    # ---- the upper street: 8.5 m"); s=s[:i]+"""    T_=2.0
    def upper(o,u,w,h,n,a0=0.):
        M.quad(o-n*.45,u*w,Y*h,ASHLAR,WH*.95,int(w/3)+1,4,flip=np.cross(u,Y)@n<0); M.quad(o-n*T_,u*w,Y*h,ASHLAR,WH*.95,int(w/2)+1,4,flip=np.cross(u,Y)@n>0)
        for a in np.arange(a0,w-1.4,3.1): herod(o+u*a,u,1.5,h-1,n,1.1,.7,1.5,1); M.quad(o+u*(a+1.5)-n*.45,n*.45,Y*h,ASHLAR,WH*.9,1,4,flip=(np.cross(n,Y)@u)<0); M.quad(o+u*a-n*.45,n*.45,Y*h,ASHLAR,WH*.9,1,4,flip=(np.cross(n,Y)@u)>0)
        for y,d,k in((h-1.,.16,.32),(h-.68,.3,.3),(h-.38,.42,.38)): q=o+Y*y-n*(T_+d); l=T_+d+d; M.quad(q+n*l,u*w,Y*k,PAVE,WH,int(w/3)+1,1,flip=np.cross(u,Y)@n<0); M.quad(q,u*w,Y*k,PAVE,WH,int(w/3)+1,1,flip=np.cross(u,Y)@n>0); M.quad(q,u*w,n*l,PAVE,WH*.9,int(w/3)+1,1,flip=np.cross(u,n)[1]>0); M.quad(q+Y*k,u*w,n*l,PAVE,WH,int(w/3)+1,1,flip=np.cross(u,n)[1]<0)
    GA,GB=SC_+15.,SC_+24.2       # the gate at the head of the stairs over the arch
    upper(V(XW,SC_,P0),X,46,5.15,Z); upper(V(XW,SC_,P0),NO,GA-SC_,5.15,-X); upper(V(XW,GB,P0),NO,END-GB,5.15,-X,.6)
    for s_,nn in((GA,NO),(GB,-NO)): herod(V(XW-.02,s_,P0),X,T_+.04,5.15,nn,1.1,1.,2.)
    M.box(V(XW-.05,GB+.6,P0+3.5),Z*-(GB-GA+1.2)*-1,Y*.95,-X*(T_+.1)*-1 if 0 else X*(T_+.1),ASHLAR,WH,.02,1) if 0 else [herod(V(XW-.06,GA-.6,P0+3.5),NO,GB-GA+1.2,1.65,-X,.95,1.6,2.6), herod(V(XW+T_+.06,GA-.6,P0+3.5),NO,GB-GA+1.2,1.65,X,.95,1.6,2.6), M.quad(V(XW-.06,GA-.6,P0+3.5),X*(T_+.12),NO*(GB-GA+1.2),ASHLAR,WH*.9,2,4,flip=True), M.quad(V(XW-.06,GA-.6,P0+5.15),X*(T_+.12),NO*(GB-GA+1.2),PAVE,WH,2,4)]
    g['pave'](SC_,END,P0,P0,XW+.4,XW+2.1,1.4,far=0); M.quad(V(XW-.1,SC_,P0-.03),X*2.3,NO*L,PAVE,WH*.85,1,40)
    g['pave'](GA,GB,P0+.004,P0+.004,XW-.05,XW+.4,1.4)
"""+s[j:]
r("ST=565.","ST=575.5"); r("rows(ST,684,1.5)","rows(ST,END,1.5)"); r("rows(557,586.2)","rows(567.5,TE)")
r("g['pave'](a,b,ya,yb,4.6 if a>=ST else 4.02,46,1.7);","g['pave'](a,b,ya+.03,yb+.03,4.6 if a>=ST else 4.02,46,1.7);")
i=s.index("    for p,u,l,n in((V(4.2,556.9"); j=s.index("    for a,b,ya,yb,low in rows(556,ST):"); s=s[:i]+s[j:]
r("rows(556,ST)","rows(566.5,ST)"); r("rows(ST,684)","rows(ST,END)"); r("rows(621.9,684)","rows(632.2,END)")
r("    M.quad(V(4.5,684,floor(683)),X*3.2,NO*16,PAVE,lime(.5),2,8)\n    a=615.; \n    while a<684: w=5.5+R.random()*4; w=684-a if 684-a-w<5 else w;","    g['pave'](TE,SC_,floor(TE)+.2,floor(TE)+.2,4.6,XW+.1,1.4); M.quad(V(4.5,TE,floor(TE)+.15),X*3,NO*(SC_-TE),EARTH,c(120,104,82),1,3)\n    a=625.5; \n    while a<END: w=5.5+R.random()*4; w=END-a if END-a-w<5 else w;")
i=s.index("    # north of the trial: the bridge"); j=s.index("    # shops between street and wall"); s=s[:i]+s[j:]
r("floor(586.5)","floor(596.5)"); r("floor(min(a+1.9,683))","floor(a+1.9)")
r("crown=ys+17.5","crown=ys+14.2")
r("herod(V(px,a0,ys-.1),X,3.6,hp+4,Z); herod(V(px,a1,ys-.1),X,3.6,hp+4,NO); M.quad(V(px-6,a0,dk-1),X*9.7,NO*15.2,PAVE,lime(1),8,12); herod(V(px-6,a1,ys-1),NO*0+X,6,hp+7,NO)",
"herod(V(px,a0,ys-.1),X,3.6,dk-ys,Z); herod(V(px-6,a1,ys-1),X,9.6,dk-ys+2.1,NO); herod(V(px-6,a0,ys-1),NO,15.2,dk-ys+2.1,-X); g['pave'](a0,a1,dk,dk,px-6,xb+.1,1.5); M.quad(V(px-6,a0,dk-.05),X*9.7,NO*15.2,EARTH,c(120,104,82),2,3)\n    for p,u,l,nn in((V(px-6,a1-.4,dk),X,9.6+12.7,-NO),(V(px-5.6,a0,dk),NO,15.2,X),(V(xb,a0+.35,dk),X,12.7,NO)): wall(p,u,l,2.35 if nn@X==0 and l>13 else 1.1 if l>13 else 2.35,'fine',[],n=nn)\n    M.quad(V(px-6,a0,dk+1.1),X*.45,NO*15.2,PAVE,lime(1),1,8); M.quad(V(px-6,a1-.45,dk+1.1),X*9.6,NO*.45,PAVE,lime(1),6,1)")
r("dk-1-yb","dk-yb",2)
r("wall(o,NO,35,dk-yb+1.2","wall(o,NO,35,dk-yb+2.2")
open('site_ends.py','w').write(s)

# plain boxes in place of the four sets of houses that are too big to be read here, with the true sizes. For the test bench only.
import json,zlib,base64,struct
P={'f0':([[-1.77,-3.4,-5.09],[5.65,7.5,5.1]],5.8,5.6,6.55),'f1':([[-1.64,-3.4,-5.09],[5.65,3.95,5.1]],3.05,5.6,3.8),'f2':([[-1.66,-3.4,-5.11],[5.65,3.93,5.05]],3.05,5.6,3.8),'f3':([[-1.62,-3.4,-5.07],[5.65,6.7,5.08]],5.8,5.6,6.55),'f4':([[-.85,-3.4,-5.05],[5.65,4.02,5.09]],3.15,5.6,3.9),'f5':([[-.74,-3.4,-5.09],[5.66,6.77,5.11]],5.8,5.6,6.55),'f6':([[-.77,-3.4,-5.1],[5.65,4.98,5.07]],2.9,5.6,3.65),'f7':([[-.68,-3.4,-5.08],[5.65,4.13,5.11]],3.3,5.6,4.05),'b0':([[-.86,-3.4,-5.06],[4.45,3.86,5.09]],2.8,4.4,3.55),'b1':([[-.76,-3.4,-5.05],[4.45,4.65,5.1]],2.95,4.4,3.7),'b2':([[-.75,-3.4,-5.1],[4.45,7.63,5.06]],5.55,4.4,6.3),'w0':([[-.52,-3.4,-2.81],[3.45,4.73,2.75]],2.65,3.4,3.4),'w1':([[-.55,-3.4,-2.75],[3.45,3.86,2.81]],2.8,3.4,3.55),'u0':([[-.87,-.6,-2.35],[3.25,4,2.34]],2.3,3.2,3.05),'y0':([[-.05,-3.4,-2.74],[.5,2.36,2.74]],None,.45,2.1)}
F=[((1,0,0),(0,1,0),(0,0,1)),((0,1,0),(0,0,1),(1,0,0)),((0,0,1),(1,0,0),(0,1,0))]
def piece(lo,hi,sc,org):
    rows=[];I=[]
    for n,u,v in F:
        for s in (0,1):
            o=len(rows)
            for a,b in ((0,0),(1,0),(1,1),(0,1)):
                p=[(hi if (n[i]*s+u[i]*a+v[i]*b) else lo)[i] for i in range(3)]
                q=[round((p[i]-org[i])/sc) for i in range(3)]; nn=[127*(1 if s else -1)*n[i] for i in range(3)]
                uv=[int(sum(p[i]*u[i] for i in range(3))*1000)%30000,int(sum(p[i]*v[i] for i in range(3))*1000)%30000]
                g=[n[2]*127,0,0] if False else [-u[i]*127 for i in range(3)]
                rows.append(struct.pack('<hhhhhh',*q,0,*uv)+struct.pack('bbb',*nn)+struct.pack('bbb',*g)+bytes([230,225,215,230])+bytes([110,60,40,110,90,150])*4)
            I+= [o,o+1,o+2,o,o+2,o+3] if s else [o,o+2,o+1,o,o+3,o+2]
    n=len(rows);out=bytearray()
    for k in range(46):
        prev=0
        for r in rows: out.append((r[k]-prev)&255); prev=r[k]
    d=[];prev=0
    for i in I: d.append((i-prev)&0xffffffff); prev=i
    for k in range(4): out+=bytes((x>>(8*k))&255 for x in d)
    c=zlib.compressobj(9,zlib.DEFLATED,-15); z=c.compress(bytes(out))+c.flush(); return base64.b64encode(z).decode(),n,len(I)
def make(name,parts):
    H={};L=['']
    for k,(box,top,deep,h) in parts.items():
        lo=[0,box[0][1],box[0][2]+.05] if deep else box[0]; hi=[deep or box[1][0],h or box[1][1],box[1][2]-.05]
        org=[(lo[i]+hi[i])/2 for i in range(3)]; sc=max(hi[i]-lo[i] for i in range(3))/2/32000
        t,n,ni=piece(lo,hi,sc,org); q={'sc':sc,'org':org,'box':box,'c':[.51,.41,.27],'l':[[n,ni,len(L)]]*3}; L.append(t)
        if top: q['top']=top
        if deep: q['deep']=deep
        if h: q['h']=h
        H[k]=q
    L[0]=json.dumps(H); open('/root/lh/town-stand/town/%s.txt'%name,'w').write('\n'.join(L))
for s in ('lime','bas','mud','city'): make(s,P)
g=lambda r,h,d=None:([[-r if not d else -.4,-3.4,-r],[r if not d else d,h,r]],None,d,h)
make('m',{**{k:g(3,4) for k in 'c0 c1 k0 k1 k2 k3 o0 o1 s0 s1 v0 a0 a1 d0 e0 h0 l0 n0 r0 w0 x0 z0'.split()},'g0':g(5,7),'m0':g(5,4,6),'q0':g(10,5,20),'t0':g(8,9)})
make('mt2',{'t':([[-.5,-3.4,-20],[30,12,20]],None,29,11)}); make('mt4',{'t':([[-.5,-3.4,-20],[30,12,20]],None,29,11)})

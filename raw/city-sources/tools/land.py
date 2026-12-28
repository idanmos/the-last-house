import json,base64,numpy as np,os,sys
G=os.path.expanduser('~/g'); M=json.load(open(G+'/assets/land/meta.json')); _p={}; _t={}
def tile(ix,iz):
    if (ix,iz) in _t: return _t[ix,iz]
    k=((ix+5)//10,(iz+5)//10)
    if k not in _p:
        f=f'{G}/assets/land/packs/{k[0]}_{k[1]}.json'; _p[k]=json.load(open(f)) if os.path.exists(f) else {}
    s=_p[k].get(f'{ix}_{iz}'); 
    if s is None: _t[ix,iz]=None; return None
    if s[0]=='=': a=np.full((65,65),float(s[1:])/10); 
    else:
        b=base64.b64decode(s); d=[]; i=0
        while i<len(b) and len(d)<4225:
            v=b[i]; i+=1
            if v==128: v=int.from_bytes(b[i:i+2],'little',signed=True); i+=2
            elif v>128: v-=256
            d.append(v)
        a=np.cumsum(np.cumsum(np.array(d).reshape(65,65),0),1)/10.
    _t[ix,iz]=a; return a
def H(x,z):   # x east, z south of the Temple, metres
    ix,iz=int(x//1920),int(z//1920); t=tile(ix,iz)
    if t is None: return None
    u,v=(x-ix*1920)/30,(z-iz*1920)/30; i,j=min(int(u),63),min(int(v),63); a,b=u-i,v-j
    return (t[j,i]*(1-a)+t[j,i+1]*a)*(1-b)+(t[j+1,i]*(1-a)+t[j+1,i+1]*a)*b
def at(la,lo,n=0,e=0): return H((lo-35.2354)*94370+e, -((la-31.7781)*111000+n))
def grid(la,lo,half=800,step=100):
    print('E '+' '.join(f'{e:5d}' for e in range(-half,half+1,step)))
    for n in range(half,-half-1,-step): print(f'N{n:+5d}',' '.join('    .' if (h:=at(la,lo,n,e)) is None else f'{h:5.0f}' for e in range(-half,half+1,step)))
if __name__=='__main__': grid(*map(float,sys.argv[1:3]),*map(int,sys.argv[3:]))

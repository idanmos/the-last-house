# finds every base64 run in a text file that is a deflate/gzip stream and packs it tighter (same bytes after unpacking)
import re,base64,zlib,sys,os,json
from concurrent.futures import ProcessPoolExecutor
def comp(raw,w):
    import zopfli
    if w==31: import zopfli.gzip as g; return g.compress(raw,numiterations=5)
    import zopfli.zlib as q; c=q.compress(raw,numiterations=5); return c[2:-4] if w==-15 else c
def one(m):
    s=m
    try: b=base64.b64decode(s+'='*(-len(s)%4))
    except Exception: return s
    for w in (31,-15,15):
        if w==31 and b[:2]!=b'\x1f\x8b' or w==15 and b[:1]!=b'\x78': continue
        try:
            d=zlib.decompressobj(w); raw=d.decompress(b)
            if not d.eof or d.unused_data: continue
        except Exception: continue
        n=comp(raw,w); assert zlib.decompress(n,w)==raw
        if len(n)<len(b): r=base64.b64encode(n).decode(); return r if s.endswith('=') or len(s)%4==0 else r.rstrip('=')
        return s
    return s
if __name__=='__main__':
    import glob
    for f in sys.argv[2:]:
        t=open(f,encoding='utf8',newline='').read(); P=re.split(r'([A-Za-z0-9+/]{200,}={0,2})',t)
        with ProcessPoolExecutor() as x: P[1::2]=list(x.map(one,P[1::2],chunksize=1))
        r=''.join(P); o=sys.argv[1]+'/'+f; os.makedirs(os.path.dirname(o) or '.',exist_ok=True); open(o,'w',encoding='utf8',newline='').write(r); print(f,len(t),len(r),round(len(r)/len(t),3),flush=True)

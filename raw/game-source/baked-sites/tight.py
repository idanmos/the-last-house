# The same lines, packed tighter (about 4 percent smaller, nothing else changes; the browser unpacks them the same way):  python3 tight.py <folder> <file> [<file>..]
import sys,zlib,base64,zopfli.zlib as Z
from multiprocessing import Pool
def one(t):
    try: d=zlib.decompress(base64.b64decode(t,validate=True),-15)
    except Exception: return t
    if len(d)<200: return t
    q=Z.compress(d,numiterations=5)[2:-4]; assert zlib.decompress(q,-15)==d; q=base64.b64encode(q).decode(); return q if len(q)<len(t) else t
if __name__=='__main__':
    with Pool(4) as p:
        for f in sys.argv[2:]:
            f=f'{sys.argv[1]}/{f}.txt'; L=open(f).read().split('\n'); a=sum(map(len,L)); L=L[:1]*(L[0][:1]=='{')+p.map(one,L[1:] if L[0][:1]=='{' else L,chunksize=2); open(f,'w').write('\n'.join(L)); print(f,a,'->',sum(map(len,L)),flush=True)

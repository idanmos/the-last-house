import re,base64,zlib,glob,os,sys
def u(s):
    try: b=base64.b64decode(s+'='*(-len(s)%4))
    except Exception: return s
    for w in (31,-15,15):
        try:
            d=zlib.decompressobj(w); r=d.decompress(b)
            if d.eof: return r
        except Exception: pass
    return b
R=re.compile(r'([A-Za-z0-9+/]{200,}={0,2})')
for f in sorted(glob.glob('rz/baked/'+sys.argv[1])):
    a=R.split(open('dist114/baked/'+os.path.basename(f)).read()); b=R.split(open(f).read())
    print(os.path.basename(f),len(a)==len(b) and a[::2]==b[::2] and all(u(x)==u(y) for x,y in zip(a[1::2],b[1::2])),os.path.getsize(f))

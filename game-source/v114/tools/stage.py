import json,hashlib,os,shutil,sys
v,old=sys.argv[1:3]; d='dist'+v; L=json.load(open(old))
D={os.path.relpath(r+'/'+f,d):r+'/'+f for r,_,fs in os.walk(d) for f in fs}; sha=lambda p:hashlib.sha256(open(p,'rb').read()).hexdigest()
M=('.webp','.jpg','.png','.mp3','.ogg','.wav','.svg','.glb','.woff2','.ttf')
new=[k for k in D if k not in L and k.endswith(M)]; pub=[k for k in D if not k.endswith(M) and L.get(k)!=sha(D[k])]; rm=[k for k in L if k not in D]
shutil.rmtree('/home/user/g',ignore_errors=True)
for k in pub: os.makedirs(os.path.dirname('/home/user/g/'+k) or '.',exist_ok=True); shutil.copy(D[k],'/home/user/g/'+k)
W={k:h for k,h in L.items() if k not in rm}; W.update({k:sha(D[k]) for k in pub}); json.dump(W,open(f'live{v}.json','w'),indent=0)
print('new media',new,'remove',rm,len(W)); print(json.dumps([{'as':k,'path':'/home/user/g/'+k} for k in pub]))

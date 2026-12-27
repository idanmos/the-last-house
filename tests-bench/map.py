import json,hashlib,os,shutil
L=json.load(open('/root/lh/live-files.json')); L=L if isinstance(L,list) else L.get('files',L)
by={}
for f in L: by.setdefault(f['sha256'],[]).append(f['path'])
D='/tmp/claude-tool-results/4d173191-aa48-5ad9-9ae8-f90dbf5ea212'
n=0
for x in os.listdir(D):
    p=os.path.join(D,x)
    if not os.path.isfile(p): continue
    h=hashlib.sha256(open(p,'rb').read()).hexdigest()
    for q in by.get(h,[]):
        t='/root/lh/live/'+q; os.makedirs(os.path.dirname(t),exist_ok=True); shutil.copy(p,t); n+=1
miss=[(f['path'],f['size']) for f in L if not os.path.exists('/root/lh/live/'+f['path'])]
print(n,'mapped; missing',len(miss)); 
for m in miss: print(*m)

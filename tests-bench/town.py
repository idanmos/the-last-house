import json,os,re,hashlib
D='/tmp/claude-tool-results/4d173191-aa48-5ad9-9ae8-f90dbf5ea212'
st=json.load(open('/root/lh/v122/store.json')); by={v['sha256']:k for k,v in st.items()}
for f in os.listdir(D):
    if 'read_asset' not in f: continue
    for t in json.load(open(D+'/'+f)):
        x=re.sub(r'^<untrusted-document-\w+>|</untrusted-document-\w+>$','',t.get('text',''))
        for c in (x,x+'\n',x.strip('\n'),x.lstrip('\n')):
            k=by.get(hashlib.sha256(c.encode()).hexdigest())
            if k: os.makedirs('/root/lh/town/'+os.path.dirname(k),exist_ok=True); open('/root/lh/town/'+k,'w').write(c); print(k); break

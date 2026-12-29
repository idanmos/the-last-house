# changed.py <version> <list>: the built files that differ from what is live, copied to ../publish-<version>/ beside the repository, and printed as the list the publishing tool takes.
# <list>: the saved answer of the artifact tool list_files. First: node make.mjs --artifact
import json,hashlib,os,sys,shutil
G=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'))+'/'
v=sys.argv[1]; live={f['path']:f['sha256'] for f in json.loads(json.load(open(sys.argv[2]))[0]['text'])['files'] if 'sha256' in f}; store=set(json.load(open(G+'store.json')))
out=os.path.abspath(G+f'../publish-{v}')+'/'; shutil.rmtree(out,ignore_errors=True); L=[]
for r,_,fs in os.walk(G+'game'):
    for f in fs:
        p=os.path.join(r,f); k=os.path.relpath(p,G+'game')
        if k in store: continue
        src=G+'dist-artifact/index.html' if k=='index.html' else p
        if live.get(k)!=hashlib.sha256(open(src,'rb').read()).hexdigest(): os.makedirs(os.path.dirname(out+k),exist_ok=True); shutil.copy(src,out+k); L.append({'as':k,'path':out+k})
print(json.dumps(L))

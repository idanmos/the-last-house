# compare.py <list>: after publishing, every live file against the built one. <list>: the saved answer of list_files. Only the five amb_*.mp3 may be missing here.
import json,hashlib,os,sys
G=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..'))+'/'
L=json.loads(json.load(open(sys.argv[1]))[0]['text'])['files']; bad=[]
for f in L:
    p=G+('dist-artifact/index.html' if f['path']=='index.html' else 'game/'+f['path'])
    if not os.path.exists(p): bad.append(('missing',f['path']))
    elif hashlib.sha256(open(p,'rb').read()).hexdigest()!=f['sha256']: bad.append(('differs',f['path']))
print(len(L),'live files,',len(bad),'not the same:',bad)

# Puts the newly packed middle and far pieces into the site's files; the finest level stays as it is, byte for byte:  python3 put.py <live baked folder> <out folder> [list of pieces whose middle version changes; none = all]
import json,sys,os,glob
src,out=sys.argv[1:3]; ID=json.load(open('site.json'))['id']; os.makedirs(out,exist_ok=True); mids=set(json.load(open(sys.argv[3]))) if len(sys.argv)>3 else None; new={r['k']:r for p in glob.glob('w/list_*.json') for r in json.load(open(p))}; T={}; rd=lambda f:T.setdefault(f,open(f'{src}/{f}.txt').read().split('\n')); G=json.loads(rd(ID)[0]); X=[]
for c in G['pieces']:
    r=new.pop(c['k']); c['box'][0]=[min(a,b) for a,b in zip(c['box'][0],r['box'][0])]; c['box'][1]=[max(a,b) for a,b in zip(c['box'][1],r['box'][1])]; c['r']=max(c['r'],r['r'])
    for l in(1,2):
        q,o=r['l'][l],c['l'][l]; t=open(f"w/{r['k']}_{l}.txt").read()
        if l==2: rd(o['f'])[o['line']]=t
        elif mids is None: rd(o['f'])[o['line']]=t
        elif c['k'] in mids: o['f'],o['line']=ID+'_x0',len(X); X.append(t)
        else: continue
        o.update({k:v for k,v in q.items() if k!='kb'})
assert not new,list(new)[:5]; T[ID][0]=json.dumps(G,separators=(',',':'))
if X: T[ID+'_x0']=X
for f,t in T.items(): open(f'{out}/{f}.txt','w').write('\n'.join(t)); print(f,os.path.getsize(f'{out}/{f}.txt'))

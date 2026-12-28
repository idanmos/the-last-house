# Puts the packed pieces of the theatre into the site's current files:  python3 splice.py <baked folder> <out folder>. Every other line stays as it is, byte for byte.
import json,sys,os
src,out=sys.argv[1:3]; os.makedirs(out,exist_ok=True); new={r['k']:r for r in json.load(open('local/w/list_0.json'))}; T={}; rd=lambda f:T.setdefault(f,open(f'{src}/{f}.txt').read().split('\n')); G=json.loads(rd('caesarea')[0])
for i,c in enumerate(G['pieces']):
    if c['k'] not in new: continue
    r=new.pop(c['k'])
    for l,(q,o) in enumerate(zip(r['l'],c['l'])): t=rd(o['f']); a=len(t[o['line']]); t[o['line']]=open(f"local/w/{r['k']}_{l}.txt").read(); print(r['k'],l,o['f'],'triangles',o['i']//3,'->',q['i']//3,'KB',a>>10,'->',len(t[o['line']])>>10); q.pop('kb',0); q.update(line=o['line'],f=o['f'])
    G['pieces'][i]=r
assert not new,new; T['caesarea'][0]=json.dumps(G,separators=(',',':'))
for f,t in T.items(): open(f'{out}/{f}.txt','w').write('\n'.join(t))

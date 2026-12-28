# The year-round goods and the light on round things, on the new middle and far versions:  bash fruit.sh <baked folder from put.py> <near lines before fruit.py: main site> <the theatre's own> <fruit.py> <out>
set -e; rm -rf fr_in fr_out; mkdir -p fr_in/baked fr_out $5
python3 - $1 $2 $3 <<'P'
import json,sys
new,old,th=sys.argv[1:4]; T={}; rd=lambda d,f:T.setdefault((d,f),open(f'{d}/{f}.txt').read().split('\n')); G=json.loads(rd(new,'caesarea')[0])['pieces']; O={c['k']:c for c in json.loads(rd(old,'caesarea')[0])['pieces']}; H={c['k']:c for c in json.loads(rd(th,'caesarea')[0])['pieces']}; N={}
for c in G:
    q=c['l'][0]; d,o=(th,H[c['k']]) if c['k'] in H else (old,O[c['k']]); r=o['l'][0]; assert (q['n'],q['i'],c['sc'])==(r['n'],r['i'],o['sc']),c['k']; N.setdefault(q['f'],{})[q['line']]=rd(d,r['f'])[r['line']] if r['i'] else ''
for f in {q['f'] for c in G for q in c['l'][1:]}: open(f'fr_in/baked/{f}.txt','w').write('\n'.join(rd(new,f)))
for f,L in N.items(): open(f'fr_in/baked/{f}.txt','w').write('\n'.join(L.get(i,'') for i in range(max(L)+1)))
P
python3 $4 fr_in fr_out
for f in fr_in/baked/caesarea.txt fr_in/baked/caesarea_m*.txt; do b=$(basename $f); if [ -f fr_out/baked/$b ]; then cp fr_out/baked/$b $5/; else cp $f $5/; fi; done

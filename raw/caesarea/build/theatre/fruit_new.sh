# The year-round goods and the light on round things (city-sources/batch3/town-kit/fruit.py), on the new pieces only:  sh fruit_new.sh <out> <fruit.py>
set -e; rm -rf ./fr_in ./fr_out; mkdir -p fr_in/baked fr_out; cp $1/*.txt fr_in/baked/
python3 - $1 <<'P'
import json; f='fr_in/baked/caesarea.txt'; t=open(f).read().split('\n'); G=json.loads(t[0]); k=json.load(open('local/only.json')); G['pieces']=[c for c in G['pieces'] if c['k'] in k]; t[0]=json.dumps(G); open(f,'w').write('\n'.join(t))
P
python3 $2 fr_in fr_out
python3 - $1 <<'P'
import sys,os
o=sys.argv[1]
for f in os.listdir('fr_out/baked') if os.path.isdir('fr_out/baked') else []:
    t=open('fr_out/baked/'+f).read().split('\n')
    if f=='caesarea.txt': t[0]=open(f'{o}/{f}').readline().rstrip('\n')
    open(f'{o}/{f}','w').write('\n'.join(t))
P

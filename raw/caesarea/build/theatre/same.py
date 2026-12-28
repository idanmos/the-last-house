import json,sys
a,b=sys.argv[1:3]; k=json.load(open('local/only.json')); import os
G=json.loads(open(a+'/caesarea.txt').readline()); ok={(q['f'],q['line']) for c in G['pieces'] if c['k'] in k for q in c['l']}|{('caesarea',0)}
for f in sorted(os.listdir(b)):
    x=open(f'{a}/{f}').read().split('\n'); y=open(f'{b}/{f}').read().split('\n'); d=[i for i in range(len(x)) if x[i]!=y[i]]; print(f,len(x)==len(y),'changed lines',len(d),'all ours',all((f[:-4],i) in ok for i in d))

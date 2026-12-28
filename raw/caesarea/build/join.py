import numpy as np,sys
P='land harbour temple palace circus theatre synagogue agora store city0 city1 city2 city3 walls aqueduct greens'.split(); L=[dict(np.load(f'p_{p}.npz')) for p in P]; o={}; n=0; F=[]
for m in L: F.append(m['F']+n); n+=len(m['P'])
o={k:np.concatenate([m[k] for m in L]) for k in L[0] if k!='F'}; o['F']=np.concatenate(F); np.savez('mesh2.npz',**o); print({k:v.shape for k,v in o.items()})
import json
s=dict(kit={},water=[],people=[])
for p in P: q=json.load(open(f'p_{p}.json')); s['kit'].update(q['kit']); s['water']+=q['water']; s['people']+=q['people']
json.dump(s,open('scene2.json','w')); print(len(s['people']),'people',len(s['kit']),'places')

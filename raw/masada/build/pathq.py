import json,numpy as np
e=json.load(open('extra.json')); w=np.load('walk.npz')
for k in('snake','water','west'):
    r=''
    for x,z,y in e['paths'][k]:
        i,j=int((x-w['x0'])/w['z']),int((z-w['z0'])/w['z']); 
        if not(3<j<w['a'].shape[0]-4 and 3<i<w['a'].shape[1]-4): r+='-'; continue
        v=w['a'][j-3:j+4,i-3:i+4]/50; r+='o' if (np.abs(v-y)<.5).any() else '.' if (v>600).all() else 'x'
    print(k,r); 
    pass

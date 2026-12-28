import json,sys,math
P=json.loads(open(sys.argv[1]).readline())['pieces']; b=lambda q:q['n']*28+q['i']*(2 if q['n']<65536 else 4)
print('all MB',[round(sum(b(p['l'][l]) for p in P)/1e6,1) for l in range(3)],'triangles',[sum(p['l'][l]['i'] for p in P)//3 for l in range(3)])
def near(x,z,R,l): 
    d=lambda p:math.hypot(max(p['box'][0][0]-x,0,x-p['box'][1][0]),max(p['box'][0][2]-z,0,z-p['box'][1][2])); return sum(b(p['l'][l]) for p in P if d(p)<R)/1e6
for x,z in((72,0),(-115,-148),(-60,-460),(0,-250),(-130,480),(100,250)): print((x,z),'mid 280 m: %.0f MB, 360 m: %.0f MB, near 50 m: %.0f MB, 70 m: %.0f'%(near(x,z,280,1),near(x,z,360,1),near(x,z,50,0),near(x,z,70,0)))

# uv.py id u v up  tu tv tup -> "n,e,up" "tn,te,tup" (town metres)
import json,math,sys
d=json.load(open('/root/g/src/engine/sites/city-plans.json')).get(sys.argv[1]); a=list(map(float,sys.argv[2:])); r=d['r']; c,s=math.cos(r),math.sin(r); o=d['o']
f=lambda u,v:(o[0]+u*c+v*s,o[1]+v*c-u*s)
p=f(a[0],a[1]);q=f(a[3],a[4]);print(f"{p[0]:.1f},{p[1]:.1f},{a[2]} {q[0]:.1f},{q[1]:.1f},{a[5]}")

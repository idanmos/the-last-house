# runs one part of gen.py and writes down where paving() lays its stones
import sys,json,runpy,numpy as np, parts
L=[]; real=parts.paving
def paving(fr,a0,b0,a1,b1,y,tint,*a,**k): L.append([[float(v) for v in fr.P(*q,y)] for q in((a0,b0),(a1,b0),(a1,b1),(a0,b1))]+[[float(v) for v in tint]]); return real(fr,a0,b0,a1,b1,y,tint,*a,**k)
parts.paving=paving; p=sys.argv[1]; runpy.run_path('gen.py',run_name='__main__'); json.dump(L,open(f'pave_{p}.json','w')); print(p,len(L))

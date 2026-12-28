import sys; sys.argv=[sys.argv[0]]+sys.argv[1:]
import numpy as np, town as T; from kit import *
T.monuments(); nm=sys.argv[1]; T.new(); T.LIST[nm](); m=T.M().done(); print(nm,len(m['P']),len(m['F']),m['P'].min(0).round(1),m['P'].max(0).round(1),dict(T.META)); G=Mesh(); G.quad([-60,-.02,60],[140,0,0],[0,0,-120],EARTH,c(196,172,132),8,8); q=G.done(); q['F']+=len(m['P']); np.savez(sys.argv[2],**{k:np.concatenate([m[k],q[k]]) for k in m})

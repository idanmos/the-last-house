import sys; from geo import *
# pts.py FRAME a,b,dy a,b,dy ... -> e,n,y above the ground
for q in sys.argv[2:]: a,b,y=map(float,q.split(',')); e=globals()[sys.argv[1]].en(a,b); print('%.1f,%.1f,%.1f'%(e[0],e[1],float(ground(*e))+y),end=' ')

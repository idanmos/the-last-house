import sys; sys.path.insert(0,__file__.rsplit('/',1)[0] if '/' in __file__ else '.')
import numpy as np; from bvh import read
k,a,b,s=sys.argv[1],*map(int,sys.argv[2:5])
N,P,R=read(f'raw/motion/{k}.bvh'); I={x:i for i,x in enumerate(N)}
h=P[:,I['RightHand']]; c=P[:,I['Spine1']]; r=h-c; hip=P[:,I['LeftUpLeg']]-P[:,I['RightUpLeg']]; H=P[:,I['Hips']]
for f in range(a,b,s): print(f, 'arm%4.0f ext%.2f y%.2f'%(np.degrees(np.arctan2(r[f,0],r[f,2])),np.hypot(r[f,0],r[f,2]),h[f,1]),'hips%4.0f'%np.degrees(np.arctan2(-hip[f,2],hip[f,0])),'pelv %.2f %.2f %.2f'%tuple(H[f]),'LF %.2f %.2f %.2f'%tuple(P[f,I['LeftFoot']]),'RF %.2f %.2f %.2f'%tuple(P[f,I['RightFoot']]))

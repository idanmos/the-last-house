import sys; sys.path.insert(0,__file__.rsplit('/',1)[0] if '/' in __file__ else '.')
import numpy as np; from bvh import read
for k in sys.argv[1:]:
    N,P,R=read(f'raw/motion/{k}.bvh'); I={x:i for i,x in enumerate(N)}
    h=P[:,I['RightHand']]; c=P[:,I['Spine1']]; r=h-c; v=np.linalg.norm(np.gradient(h,axis=0),axis=1)*30
    hip=P[:,I['LeftUpLeg']]-P[:,I['RightUpLeg']]; face=np.degrees(np.arctan2(-hip[:,2],hip[:,0])) # 0: faces +z, turning left +
    az=np.degrees(np.arctan2(r[:,0],r[:,2])); ext=np.linalg.norm(r[:,[0,2]],axis=1); H=P[:,I['Hips']]
    print(k)
    for f in range(1,len(P)-1):
        if v[f]>2.2 and v[f]>=v[f-1] and v[f]>v[f+1] or (k=='02_05' and ext[f]>.62 and ext[f]>=ext[f-1] and ext[f]>ext[f+1]): print(f'  f{f} v{v[f]:.1f} arm{az[f]:.0f} ext{ext[f]:.2f} y{h[f,1]:.2f} hips{face[f]:.0f} hipy{H[f,1]:.2f} root({H[f,0]:.2f},{H[f,2]:.2f})')

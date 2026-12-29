import sys; sys.path.insert(0,__file__.rsplit('/',1)[0] if '/' in __file__ else '.')
import numpy as np; from bvh import read; from PIL import Image, ImageDraw
def sheet(k,a,b,n,out,cols=12,yaw=None):
    N,P,R=read(f'raw/motion/{k}.bvh'); I={x:i for i,x in enumerate(N)}
    par=[('Hips','Spine1'),('Spine1','Head_end'),('LeftArm','LeftForeArm'),('LeftForeArm','LeftHand'),('LeftHand','LeftHandIndex1_end'),('RightArm','RightForeArm'),('RightForeArm','RightHand'),('RightHand','RightHandIndex1_end'),('LeftArm','RightArm'),('LeftUpLeg','LeftLeg'),('LeftLeg','LeftFoot'),('LeftFoot','LeftToeBase'),('RightUpLeg','RightLeg'),('RightLeg','RightFoot'),('RightFoot','RightToeBase'),('LeftUpLeg','RightUpLeg')]
    fs=np.linspace(a,min(b,len(P)-1),n).astype(int); W,H=120,150; im=Image.new('RGB',(cols*W,-(-n//cols)*H*2),'white'); d=ImageDraw.Draw(im)
    # facing: mean across hips
    v=(P[fs][:,I['LeftUpLeg']]-P[fs][:,I['RightUpLeg']]).mean(0); th=np.arctan2(v[2],v[0]) # left axis angle
    for q,f in enumerate(fs):
        c=P[f]-P[f,I['Hips']]*[1,0,1]; L=np.array([np.cos(th),0,np.sin(th)]); B=np.array([np.sin(th),0,-np.cos(th)]) 
        for view in (0,1):
            ax=L if view==0 else B; ox=(q%cols)*W+W/2; oy=(q//cols)*2*H+view*H+H-8
            for s,e in par:
                col='red' if s.startswith('Right') and e.startswith('Right') else 'blue' if s.startswith('Left') and e.startswith('Left') else 'black'
                p=[(ox+ (c[I[z]]@ax)*68*(1 if view else -1), oy-c[I[z]][1]*68) for z in (s,e)]; d.line(p,fill=col,width=2)
            d.text((ox-55,oy-140),str(f),fill='gray')
    im.save(out)
if __name__=='__main__': sheet(sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5])

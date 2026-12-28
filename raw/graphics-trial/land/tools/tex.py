import glob,numpy as np
from PIL import Image,ImageFilter
SL=['namaqualand_boulder_03','namaqualand_boulder_05','namaqualand_boulder_04','namaqualand_boulders_01','namaqualand_cliff_01','namaqualand_rocks_01','rock_face_02','namaqualand_stones_01']
def f(s,k):
  for p in glob.glob(f'src/{s}/textures/*{k}*'):
    try:return Image.open(p).convert('RGB')
    except Exception:pass
def neutral(im,chroma,flat=0,mean=.5):
  a=np.asarray(im,float)/255; y=a@[.3,.59,.11]
  if flat: b=np.asarray(im.resize((flat,flat),Image.BOX).resize(im.size,Image.BICUBIC),float)/255@[.3,.59,.11]; a=a*(y.mean()/np.maximum(b,.05))[...,None]; y=a@[.3,.59,.11]
  w=(a.reshape(-1,3).mean(0)); a=a/w*y.mean(); y=a@[.3,.59,.11]
  a=y[...,None]*(1-chroma)+a*chroma; a*=mean/y.mean(); return Image.fromarray((np.clip(a,0,1)*255).astype('uint8'))
S=512;D=Image.new('RGB',(S*4,S*2));N=Image.new('RGB',(S*4,S*2))
for i,s in enumerate(SL):
  p=(i%4*S,i//4*S);m=round(S*.008);q=S-2*m
  for A,k in((D,'diff'),(N,'nor')):
    im=f(s,k); im=neutral(im,.3) if k=='diff' else im
    A.paste(im.resize((S,S),Image.LANCZOS),p);A.paste(im.resize((q,q),Image.LANCZOS),(p[0]+m,p[1]+m))
D.save('rock_d.webp',quality=84);N.save('rock_n.webp',quality=84)
G=['cliff_side','rocky_trail','coast_sand_01','dry_ground_rocks','rock_boulder_dry'];T='/mnt/project-files/models/textures/';W=1024
D=Image.new('RGB',(W,W*5));N=Image.new('RGB',(W,W*5))
for i,g in enumerate(G):
  D.paste(neutral(Image.open(T+g+'/diff.webp').convert('RGB').resize((W,W)),.5,8),(0,i*W));N.paste(Image.open(T+g+'/nor.webp').convert('RGB').resize((W,W)),(0,i*W))
D.save('ground_d.webp',quality=80);N.save('ground_n.webp',quality=80)
D.resize((409,2048)).rotate(90,expand=True).save('g.jpg')
# plants: colour spread under the transparent edge; normal map packed as x,y
c=Image.open('pl_c.png').convert('RGBA');n=Image.open('pl_n.png').convert('RGB');a=c.split()[3]
b=c.convert('RGBa');out=c.convert('RGB');acc=None
base=np.zeros((2048,2048,3));al=np.asarray(a,float)/255;src=np.asarray(c.convert('RGB'),float)
fill=src*(al>.5)[...,None];w=(al>.5).astype(float)
res=fill.copy();done=w.copy();F=fill;W2=w
while F.shape[0]>8:
  F=F.reshape(F.shape[0]//2,2,-1,2,3).mean((1,3));W2=W2.reshape(W2.shape[0]//2,2,-1,2).mean((1,3));k=2048//F.shape[0]
  bf=F.repeat(k,0).repeat(k,1);bw=W2.repeat(k,0).repeat(k,1);m=(done<.5)&(bw>1e-4);res[m]=(bf[m]/bw[m][:,None]);done[m]=1
Image.merge('RGBA',(*Image.fromarray(res.clip(0,255).astype('uint8')).split(),a)).save('plant_d.webp',quality=86,alpha_quality=90,exact=True)
n.resize((1024,1024),Image.LANCZOS).save('plant_n.webp',quality=70)

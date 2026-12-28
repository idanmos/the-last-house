import sys
from PIL import Image
a,b=sys.argv[1:3];n=range(3) if len(sys.argv)<4 else map(int,sys.argv[3].split(','))
I=[(Image.open(f'{a}_{i}.jpg'),Image.open(f'{b}_{i}.jpg')) for i in n];w,h=1000,562
s=Image.new('RGB',(w*2,h*len(I)))
for k,(x,y) in enumerate(I):s.paste(x.resize((w,h)),(0,k*h));s.paste(y.resize((w,h)),(w,k*h))
s.save('pair.jpg',quality=88)

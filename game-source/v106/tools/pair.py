import sys; from PIL import Image
out,n=sys.argv[1],int(sys.argv[2]); a=Image.open(f'vol/{out}_0_0.png'); w,h=a.size; o=Image.new('RGB',(w*2,h*n))
for i in range(n):
    for k in(0,1): o.paste(Image.open(f'vol/{out}_{i}_{k}.png').convert('RGB'),(k*w,i*h))
o.save(f'vol/{out}.jpg',quality=88)

import sys
from PIL import Image
o,c,*f=sys.argv[1:]; c=int(c); im=[Image.open(x).convert('RGB') for x in f]; w=1920//c; h=int(im[0].height*w/im[0].width); O=Image.new('RGB',(w*c,h*((len(f)+c-1)//c)))
for i,q in enumerate(im): O.paste(q.resize((w,h)),((i%c)*w,(i//c)*h))
O.save(o)

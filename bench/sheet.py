from PIL import Image, ImageDraw; import glob,sys
f=sorted(glob.glob('out/eg_*.jpg')); n=(len(f)+1)//2; W=Image.new('RGB',(n*290,2*476))
for i,q in enumerate(f):
    im=Image.open(q).resize((290,476)); ImageDraw.Draw(im).text((6,6),q[-8:-4],fill=(255,0,0)); W.paste(im,((i%n)*290,(i//n)*476))
W.save('out/m.jpg',quality=85)

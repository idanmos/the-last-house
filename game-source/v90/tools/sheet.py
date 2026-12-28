from PIL import Image
im=Image.new('RGB',(7*220,420),(70,90,70))
for i,h in enumerate(['m0','m1','m2','m3','f0','f1','f2']): a=Image.open(f'tex/{h}.webp').resize((215,404));im.paste(a,(i*220,0))
im.save('../v.jpg')

cd $(dirname $0); V='xz,300:250,=1.2,.05,6 xz,250:1100,=.3,.05,6 xz,60:1650,=.9,.05,6 xz,20:420,=2.6,.02,6'
timeout 380 node v.js k_a ${P:-8767} 393 700 1 9 $V; python3 -c "
from PIL import Image
o=Image.new('RGB',(4*393,700))
for i in range(4): o.paste(Image.open(f'k_a_{i}.jpg').resize((393,700)),(i*393,0))
o.save('k.jpg')"

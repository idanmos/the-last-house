# views.sh port site : lines "name u v up tu tv tup" on stdin -> s/<name>.png and one sheet s/<site>.png
cd ~/w; N=(); while read n a; do N+=($n); W=${W:-13} bash fly.sh $1 $2 $n $(python3 uv.py $2 $a) | tail -2 | head -1; done
python3 - $2 "${N[@]}" <<'P'
import sys
from PIL import Image
n=sys.argv[2:];I=[Image.open(f'/root/w/s/{k}.png').convert('RGB') for k in n];o=Image.new('RGB',(2000,560*((len(I)+1)//2)))
for i,m in enumerate(I):o.paste(m,(i%2*1000,i//2*560))
o.save(f'/root/w/s/{sys.argv[1]}.png')
P

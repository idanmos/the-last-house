#!/bin/bash
# four.sh port "view args" x4 : four pictures on one sheet /tmp/all.jpg
P=$1; shift; i=0; for a in "$@"; do i=$((i+1)); $(dirname $0)/view.sh $P v$i $a >/dev/null; done
python3 -c "
from PIL import Image
o=Image.new('RGB',(2000,1120))
for i in range($i):o.paste(Image.open(f'/tmp/v{i+1}.png').convert('RGB').resize((1000,560)),(i%2*1000,i//2*560))
o.save('/tmp/all.jpg',quality=88)"

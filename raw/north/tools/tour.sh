#!/bin/bash
# tour.sh port "lat lon" x4 : travels to four places and takes a picture of each, one sheet /tmp/all.jpg
P=$1; shift; i=0; for a in "$@"; do i=$((i+1)); set -- $a; ./go.sh $P "(()=>{chooseTime(600);travelLand('m',$1,$2);return 1})()" >/dev/null; sleep 22; ./go.sh $P @/tmp/v$i.png >/dev/null; done
python3 -c "
from PIL import Image
o=Image.new('RGB',(2000,1120))
for i in range($i):o.paste(Image.open(f'/tmp/v{i+1}.png').convert('RGB').resize((1000,560)),(i%2*1000,i//2*560))
o.save('/tmp/all.jpg',quality=85)"

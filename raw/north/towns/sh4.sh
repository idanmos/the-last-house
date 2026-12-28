sh4 () 
{ 
    python3 -c "
from PIL import Image
import sys
n=sys.argv[2:];o=Image.new('RGB',(2000,560*((len(n)+1)//2)))
for i,k in enumerate(n):o.paste(Image.open(f'/tmp/v_{k}.png').convert('RGB').resize((1000,560)),(i%2*1000,i//2*560))
o.save(sys.argv[1],quality=85)" "$@"
}

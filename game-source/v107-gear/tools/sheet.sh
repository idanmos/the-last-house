#!/bin/bash
# sheet.sh out n : joins s_1..s_n
python3 - "$@" <<'P'
import sys
from PIL import Image
n=int(sys.argv[2]);a=[Image.open(f's_{i}.jpg') for i in range(1,n+1)];W,H=a[0].size;c=min(n,4);r=-(-n//c)
w=Image.new('RGB',(W*c,H*r))
for i,x in enumerate(a):w.paste(x,(i%c*W,i//c*H))
w.save(sys.argv[1])
P

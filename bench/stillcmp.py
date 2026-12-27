from PIL import Image
import numpy as np
a,b=[np.asarray(Image.open(f'out/s{i}.jpg').convert('RGB').resize((160,100))).astype(float) for i in (1,2)]
d=abs(a-b).mean(); print('PASS' if d<6 else 'FAIL','still pose is stable',round(d,2))

import json,sys,urllib.request as u,os
from concurrent.futures import ThreadPoolExecutor
op=u.build_opener();op.addheaders=[('User-Agent','asset-fetch/1.0')]
res=sys.argv[1];maps=sys.argv[2].split(',')
def one(n):
    try:
        d=json.load(op.open('https://api.polyhaven.com/files/'+n))
        for m in maps:
            k=next((k for k in d if k.lower()==m or (m=='nor' and k=='nor_gl')or(m=='rough' and k=='Rough')or(m=='disp' and k=='Displacement') or (m=='ao' and k=='AO') or (m=='diff' and k in('Diffuse','diff'))),None)
            if not k: print(n,'no',m,list(d));continue
            f=f'tex/{n}_{m}_{res}.jpg'
            if not os.path.exists(f): open(f,'wb').write(op.open(d[k][res]['jpg']['url']).read())
    except Exception as e: print(n,e)
list(ThreadPoolExecutor(8).map(one,sys.argv[3:]))

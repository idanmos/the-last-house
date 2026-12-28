import shutil,os
G='game/';s=open('base109/index.html').read()
def R(a,b):
  global s
  assert s.count(a)==1,a;s=s.replace(a,b)
R('<script src="terrain_regions.js?v=106" defer></script>','<script src="wild.js?v=1" defer></script>\n<script src="terrain_regions.js?v=106t2" defer></script>')
for f,v in(('three_engine',109),('three_post',107),('country',99),('sky',91),('life',106)):R(f'{f}.js?v={v}"',f'{f}.js?v={v}t2"')
open(G+'index.html','w').write(s)
# publish folder: the artifact holds 512 files, so wild.js rides in terrain_regions.js and access.css in ui2.css
shutil.rmtree('pub',ignore_errors=True)
shutil.copytree('game','pub',ignore=lambda d,n:[x for x in n if x in('wild.js','access.css','src','node_modules')])
open('pub/terrain_regions.js','w').write(open(G+'wild.js').read()+'\n'+open(G+'terrain_regions.js').read())
open('pub/ui2.css','w').write(open(G+'ui2.css').read()+'\n'+open(G+'access.css').read())
R('<script src="wild.js?v=1" defer></script>\n','');R('<link rel="stylesheet" href="access.css?v=108">','');R('ui2.css?v=109','ui2.css?v=109t2');R('<title>The Last House','<title>Trial · The Last House') if '<title>The Last House' in s else None
open('pub/index.html','w').write(s)

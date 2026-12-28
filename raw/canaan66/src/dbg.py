import json,numpy as np,matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
from shapely.geometry import shape
Z=np.load('z200.npy');gy,gx=np.gradient(Z,222,189);hs=np.clip(.6+(gy-gx)*1.2,0,1)
C=dict(ju='#c33',id='#b73',sa='#a63',gl='#d55',gu='#e77',pe='#c55',ag='#73a',de='#38a',ph='#2aa',co='#1a9',na='#ca3',ch='#777')
fig,ax=plt.subplots(1,1,figsize=(13,19));ax.imshow(hs,cmap='gray',extent=[33.7,37,29.3,34],aspect=1.18,vmin=0,vmax=1.1)
for f in json.load(open('units.geojson'))['features']:
    g=shape(f['geometry'])
    for p in getattr(g,'geoms',[g]): x,y=p.exterior.xy;ax.fill(x,y,color=C[f['properties']['reg']],alpha=.3);ax.plot(x,y,color='k',lw=.5)
    q=g.representative_point();ax.text(q.x,q.y,f['properties']['unit'],fontsize=7)
for fn,c in(('rivers','b'),('routes','r')):
  for f in json.load(open(fn+'.geojson'))['features']:
    g=shape(f['geometry'])
    for p in getattr(g,'geoms',[g]): x,y=p.xy;ax.plot(x,y,c,lw=.8)
for f in json.load(open('water.geojson'))['features']:
    g=shape(f['geometry'])
    for p in getattr(g,'geoms',[g]): x,y=p.exterior.xy;ax.fill(x,y,'#47c')
for s in json.load(open('sites.json')): ax.plot(s['lon'],s['lat'],'k.',ms=3)
ax.set_xlim(33.9,37);ax.set_ylim(29.4,34);plt.tight_layout();plt.savefig('dbg.png',dpi=75)

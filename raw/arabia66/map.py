import rasterio,glob,numpy as np,matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.colors import LightSource,LinearSegmentedColormap
W,E,S,N=33,41,24,34; k=300
A=np.zeros(((N-S)*k,(E-W)*k),'f4')
for f in glob.glob('*COG_30*.tif'):
    la=int(f.split('_N')[1][:2]); lo=int(f.split('_E')[1][:3])
    with rasterio.open(f) as d: a=d.read(1,out_shape=(k,k),resampling=rasterio.enums.Resampling.average)
    A[(N-la-1)*k:(N-la)*k,(lo-W)*k:(lo-W+1)*k]=a
sea=np.abs(A)<0.5
cm=LinearSegmentedColormap.from_list('d',['#b9a27a','#dcc79c','#c9a26d','#a8754a','#8a5d40','#efe6d8'])
rgb=LightSource(315,45).shade(np.clip(A,-420,2300),cmap=cm,vert_exag=0.02,blend_mode='soft',dx=.33,dy=.33,vmin=-420,vmax=2300)
rgb[sea]=(.43,.62,.68,1)
fig,ax=plt.subplots(figsize=(9,12.4),dpi=170)
ax.imshow(rgb,extent=[W,E,S,N],aspect=1/np.cos(np.radians(29)))
P={'ירושלים':(31.777,35.235),'עזה':(31.5,34.46),'פטרה':(30.329,35.444),'חוורה':(29.958,35.322),'אילה':(29.53,35.0),'מקדש ואדי רם':(29.578,35.415),'תבוך':(28.383,36.566),"חגרא":(26.792,37.953),'דדן':(26.65,37.914),'תימא':(27.63,38.55),'עינונה':(28.087,35.19)}
def rt(ns,**kw): ax.plot([P[n][1] for n in ns],[P[n][0] for n in ns],**kw)
rt(['ירושלים','פטרה','חוורה','תבוך','חגרא','דדן'],color='#8d1f1f',lw=2.4,ls=(0,(5,2)))
rt(['פטרה','עזה'],color='#8d1f1f',lw=1.6,ls=(0,(2,2)));rt(['חגרא','תימא'],color='#8d1f1f',lw=1.4,ls=(0,(2,2)));rt(['עינונה','חוורה'],color='#8d1f1f',lw=1.4,ls=(0,(2,2)))
B=dict(boxstyle='round,pad=.22',fc='#fffaf0',ec='#6b4a2b',lw=.7,alpha=.93)
off={'דדן':(10,-20),'חוורה':(-62,-4),'חגרא':(-62,6),'אילה':(-52,-4),'עזה':(-42,4),'עינונה':(-20,-24)}
for n,(la,lo) in P.items():
    big=n in('ירושלים','פטרה','חגרא'); ax.plot(lo,la,'o',ms=9 if big else 6,mfc='#fff',mec='#5a1414',mew=2)
    ax.annotate(n,(lo,la),xytext=off.get(n,(10,5)),textcoords='offset points',fontsize=14 if big else 11,fontweight='bold' if big else None,bbox=B,family='DejaVu Sans')
# border of present-game map
ax.plot([W,37,37],[29.3,29.3,34],color='#1d3f5e',lw=2); ax.text(36.93,33.7,'קצה מפת המשחק היום',ha='right',fontsize=10,color='#1d3f5e',family='DejaVu Sans',bbox=dict(fc='#fffaf0',ec='none',alpha=.8,pad=1.5))
ax.text(35.0,26.2,'ים סוף',fontsize=17,color='#17404a',rotation=-48,family='DejaVu Sans')
km=200/(111.32*np.cos(np.radians(24.5)));ax.plot([33.3,33.3+km],[24.35]*2,color='k',lw=3);ax.text(33.3+km/2,24.42,'200 ק״מ',ha='center',fontsize=10,family='DejaVu Sans')
ax.set_xlim(W,E);ax.set_ylim(S,N);ax.axis('off');fig.savefig('map.png',bbox_inches='tight',pad_inches=.05);
import math
def d(a,b):
    a,b=P[a],P[b];r=math.radians;h=math.sin(r(b[0]-a[0])/2)**2+math.cos(r(a[0]))*math.cos(r(b[0]))*math.sin(r(b[1]-a[1])/2)**2;return 12742*math.asin(h**.5)
for a,b in [('ירושלים','פטרה'),('פטרה','חגרא'),('ירושלים','חגרא'),('חגרא','דדן'),('חגרא','תימא'),('ירושלים','אילה')]:print(a,b,round(d(a,b)))

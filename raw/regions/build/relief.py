import numpy as np, tifffile, json, math, sys
from scipy import ndimage
from PIL import Image
D=sys.argv[1]; OUT=sys.argv[2]
t=lambda n: tifffile.imread(f'{D}/{n}.tif')
top=np.hstack([t('N32_00_E034_00'),t('N32_00_E035_00')]); bot=np.hstack([t('N31_00_E034_00'),t('N31_00_E035_00')])
a=np.vstack([top,bot]).astype(np.float32)          # lat 33 -> 31, lon 34 -> 36, 1" per px
LAT0,LAT1,LON0,LON1=31.20,32.60,34.60,35.65
r0,r1=int((33-LAT1)*3600),int((33-LAT0)*3600); c0,c1=int((LON0-34)*3600),int((LON1-34)*3600)
a=a[r0:r1,c0:c1]
H=2048; f=H/a.shape[0]; W=round(a.shape[1]*f*math.cos(math.radians(31.9)))   # true-proportion width
h=ndimage.zoom(ndimage.gaussian_filter(a,0.6/f),(H/a.shape[0],W/a.shape[1]),order=1)
py=(LAT1-LAT0)*110860/H; px=(LON1-LON0)*math.cos(math.radians(31.9))*111320/W
gy,gx=np.gradient(h,py,px); ex=2.0                  # mild vertical exaggeration for a readable map
slope=np.arctan(ex*np.hypot(gx,gy)); aspect=np.arctan2(-gx,gy)
az,alt=math.radians(315),math.radians(40)
shade=np.clip(np.sin(alt)*np.cos(slope)+np.cos(alt)*np.sin(slope)*np.cos(az-aspect- math.pi/2),0,1)
stops=[(-430,(150,140,110)),(-200,(196,178,132)),(0,(186,184,140)),(200,(170,176,128)),(500,(196,182,140)),(800,(222,208,176)),(1100,(240,234,222))]
hs,cs=np.array([s[0] for s in stops]),np.array([s[1] for s in stops],float)
rgb=np.stack([np.interp(h,hs,cs[:,i]) for i in range(3)],-1)
# dry east: blend toward desert sand by longitude-ish (rain shadow east of watershed ~35.25)
lon=np.linspace(LON0,LON1,W)[None,:]; dry=np.clip((lon-35.28)/0.18,0,1)[...,None]
rgb=rgb*(1-dry*0.5)+np.array([214,192,150])*dry*0.5
img=rgb*(0.35+0.75*shade[...,None])
sea=(h<=0.5)&(lon<35.0); dead=(h<-395)&(np.hypot(gx,gy)<0.02)
img[sea]=(166,200,214); img[dead]=(120,170,190)
Image.fromarray(np.clip(img,0,255).astype(np.uint8)).save(f'{OUT}/relief_judea_samaria.jpg',quality=88)
json.dump(dict(file='relief_judea_samaria.jpg',width=W,height=H,bounds=dict(north=LAT1,south=LAT0,west=LON0,east=LON1),
  projection='equirectangular, width scaled by cos(31.9 deg) so 1 px is about the same distance both ways',
  metres_per_px=[round(px,1),round(py,1)],source='Copernicus DEM GLO-30, hillshade sun NW 40 deg, x2 relief exaggeration for shading only',
  notes='Dead Sea drawn at its modern level; the 66 CE shoreline was higher and the southern basin was full.'),open(f'{OUT}/relief_judea_samaria.json','w'),indent=1)
print(W,H,px,py)

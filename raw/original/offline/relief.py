"""Generate the Kidron / Olivet terrain and skyline. Python 3, numpy, scipy, Pillow.
Run from repo root with a cache folder. No elevation service at runtime."""
from pathlib import Path
import sys,urllib.request,gzip,json
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates,gaussian_filter,gaussian_filter1d
cache=Path(sys.argv[1]);cache.mkdir(exist_ok=True,parents=True)
def get(name,url):
 f=cache/name
 if not f.exists(): urllib.request.urlretrieve(url,f)
 return f
path='Copernicus_DSM_COG_10_N31_00_E035_00_DEM'
dem=np.asarray(Image.open(get('cop30.tif','https://copernicus-dem-30m.s3.amazonaws.com/'+path+'/'+path+'.tif')))
srtm=np.frombuffer(gzip.open(get('SRTM.hgt.gz','https://s3.amazonaws.com/elevation-tiles-prod/skadi/N31/N31E035.hgt.gz')).read(),'>i2').reshape(3601,3601)
# Only use a local patch. Approximate scene anchor and grid axis directions.
# Local Y=0 is the model platform, an artistic datum near 740 m.
assert dem.shape==(3600,3600)
def sample(data,x,z):
 r=(32-31.7780-x/110875)*3600-700
 c=(.2354+z/94700)*3600-800
 return map_coordinates(data[700:900,800:1000].astype(float),np.broadcast_arrays(r,c),order=3)
xx=np.arange(-1600,1201,10)[:,None]
zz=np.arange(-200,2201,10)[None,:]
a,b=sample(dem,xx,zz),sample(srtm,xx,zz)
print('Central patch median absolute difference (m)',np.median(abs(a-b)[58:200,35:115]))
assert np.isfinite(a+b).all() and min(a.min(),b.min())>150
# Retain broad landforms, suppress roof and tree spikes. Keep the centre of
# the reconstructed crossing at the same Z as the earlier route and ford.
h=gaussian_filter(.79*a+.21*b,(2.45,1.65))
channel=gaussian_filter1d(zz[0,29+h[:,29:67].argmin(1)],6)
offset=channel[:,None]-333
s=np.clip((zz-333)/445,0,1)
q=zz+offset*(1-s*s*(3-2*s))
H=map_coordinates(h,np.broadcast_arrays((xx+1600)/10,(q+200)/10),order=3)-740
# The reconstructed channel is constrained to flow downhill to the south.
# Slight incision represents an interpretation, not a surveyed ancient bed.
bed=gaussian_filter1d(np.maximum.accumulate(H[:,53]-.015*xx[:,0]),4)+.015*xx[:,0]-3
H+=(bed-H[:,53])[:,None]*np.exp(-((zz-333)/83)**2)
# Export 20 m sampling of the interpolant plus a shared thalweg. Decimal metres.
grid=np.rint(H[::2,16:221:2]*10).astype(int)
print('N,E grid',grid.shape, 'channel bounds',channel.min(),channel.max())
print('Olivet section',[(z,round(H[80+80,(z+200)//10])) for z in [160,333,526,744,860,940,1040]])
notice='produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.'
Path('dist/relief.js').write_text('// '+notice+'\n// Also uses NASA SRTM via AWS Terrain Tiles. See offline/relief.py.\nconst eastRelief='+json.dumps(grid.tolist(),separators=(',',':'))+';\nconst kidronBed='+json.dumps(np.rint(bed[::2]*10).astype(int).tolist())+';\n')

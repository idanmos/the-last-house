import rasterio,numpy as np,glob
from rasterio.merge import merge
from rasterio.enums import Resampling
fs=[]
import rasterio.warp as rw
from rasterio.transform import from_bounds
W,S,E,N=33.70,29.30,37.00,34.00
# working grid 0.001 deg (~100m)
w,h=int(round((E-W)/.001)),int(round((N-S)/.001))
T=from_bounds(W,S,E,N,w,h)
A=np.zeros((h,w),'f4')
for f in sorted(glob.glob('data/dem/*.tif')):
    with rasterio.open(f) as d:
        B=np.full((h,w),np.nan,'f4')
        rw.reproject(rasterio.band(d,1),B,dst_transform=T,dst_crs='EPSG:4326',resampling=Resampling.average,dst_nodata=np.nan)
        A=np.where(np.isnan(B),A,B)
np.save('dem100.npy',A);print(A.shape,A.min(),A.max())

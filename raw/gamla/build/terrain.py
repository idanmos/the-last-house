# Ground of the ridge. Metres: E east, N north of the origin (the south-west corner of the synagogue is near it); heights above sea level.
import numpy as np, rasterio, json, sys
from scipy.ndimage import map_coordinates, gaussian_filter, zoom
from scipy.optimize import minimize
LA0,LO0=32.9019,35.7406; KX,KZ=94370.,111000.                      # the game's own metres per degree
from rasterio.windows import from_bounds
d=rasterio.open('../dem/n32e035.tif'); WN=from_bounds(35.715,32.88,35.765,32.925,d.transform).round_offsets().round_lengths(); DEM=d.read(1,window=WN).astype(float); inv=~d.window_transform(WN)
def dem(E,N,o=3):
    lo,la=LO0+np.asarray(E,float)/KX,LA0+np.asarray(N,float)/KZ; c,r=inv*(lo,la); return map_coordinates(DEM,[np.asarray(r)-.5,np.asarray(c)-.5],order=o,mode='nearest')
# the excavated wall: metres along it from the round tower, height of its foot (Gamla II, table 2.1)
ST=np.array([[0,290],[29,272.55],[56,259.21],[66,255.16],[75,252],[83.5,249.9],[107.5,239.85],[143.5,231.5],[155.5,226],[189.5,216],[235.5,203.5],[290.5,193.9]])
if __name__=='__main__':
    def f(q,full=False):
        E,N,a0,a1=q; s=np.linspace(0,ST[-1,0],292); a=np.radians(a0+(a1-a0)*s/290); e=E+np.concatenate([[0],np.cumsum(np.sin(a))[:-1]]); n=N-np.concatenate([[0],np.cumsum(np.cos(a))[:-1]]); h=dem(np.interp(ST[:,0],s,e),np.interp(ST[:,0],s,n)); r=h-ST[:,1]; return (r,e,n) if full else (r**2).mean()+((a0/60)**2+(a1/60)**2)*2
    best=min((minimize(f,[E,N,a0,a0],method='Nelder-Mead',options=dict(maxiter=400)) for E in range(-100,101,50) for N in(0,60) for a0 in(5,40)),key=lambda r:r.fun)
    r,e,n=f(best.x,True); print(best.x,best.fun,r.round(1)); print('tower lat lon',LA0+n[0]/KZ,LO0+e[0]/KX,'end',LA0+n[-1]/KZ,LO0+e[-1]/KX)

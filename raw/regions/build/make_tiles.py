# Build terrain tiles + sites/roads for the 3 regions from Copernicus GLO-30.
import json, math, os, base64, sys
import numpy as np, tifffile
from scipy import ndimage

DEM = sys.argv[1]; OUT = sys.argv[2]
LAT0, LON0 = 31.7781, 35.2354          # origin: Temple Mount
KX = math.cos(math.radians(LAT0)) * 111320.0
KZ = 110860.0
STEP, N = 30.0, 64                       # 30 m spacing, 64 cells -> 1920 m tile
T = STEP * N

def to_xz(lat, lon):                     # x east, z south (Three.js: north = -z)
    return (lon - LON0) * KX, -(lat - LAT0) * KZ

t = lambda n: tifffile.imread(f'{DEM}/Copernicus_{n}.tif' if os.path.exists(f'{DEM}/Copernicus_{n}.tif') else f'{DEM}/{n}.tif')
a = np.vstack([np.hstack([t('N32_00_E034_00'), t('N32_00_E035_00')]),
               np.hstack([t('N31_00_E034_00'), t('N31_00_E035_00')])]).astype(np.float32)  # lat 33 -> 31, lon 34 -> 36
# DSM -> rough DTM: remove buildings/trees (< ~150 m wide), then soften
a = ndimage.grey_opening(a, size=(3, 3))
a = ndimage.gaussian_filter(a, 0.8)

def h_at(lat, lon):
    lat = np.asarray(lat, float); lon = np.asarray(lon, float)
    r = (33.0 - lat) * 3600.0; c = (lon - 34.0) * 3600.0
    return ndimage.map_coordinates(a, [r, c], order=1, mode='nearest')

LAT_MIN, LAT_MAX, LON_MIN, LON_MAX = 31.25, 32.40, 34.85, 35.58
x0, _ = to_xz(LAT0, LON_MIN); x1, _ = to_xz(LAT0, LON_MAX)
_, z0 = to_xz(LAT_MAX, LON0); _, z1 = to_xz(LAT_MIN, LON0)
ix0, ix1 = math.floor(x0 / T), math.ceil(x1 / T) - 1
iz0, iz1 = math.floor(z0 / T), math.ceil(z1 / T) - 1

os.makedirs(f'{OUT}/tiles', exist_ok=True)
lo, hi, count = 1e9, -1e9, 0
k = np.arange(N + 1) * STEP
for iz in range(iz0, iz1 + 1):
    for ix in range(ix0, ix1 + 1):
        X, Z = np.meshgrid(ix * T + k, iz * T + k)        # row = z, col = x
        lat = LAT0 - Z / KZ; lon = LON0 + X / KX
        h = h_at(lat.ravel(), lon.ravel()).reshape(X.shape)
        dm = np.round(h * 10).astype('<i2')               # decimetres, int16
        open(f'{OUT}/tiles/{ix}_{iz}.txt', 'w').write(base64.b64encode(dm.tobytes()).decode())
        lo, hi, count = min(lo, h.min()), max(hi, h.max()), count + 1

# coarse overview grid (120 m) for the far ring and minimap
C = 240.0
xs = np.arange(ix0 * T, (ix1 + 1) * T + 1, C); zs = np.arange(iz0 * T, (iz1 + 1) * T + 1, C)
X, Z = np.meshgrid(xs, zs)
hc = h_at((LAT0 - Z / KZ).ravel(), (LON0 + X / KX).ravel()).reshape(X.shape)
open(f'{OUT}/overview.txt', 'w').write(base64.b64encode(np.round(hc * 10).astype('<i2').tobytes()).decode())

sites = json.load(open(os.path.join(os.path.dirname(__file__), 'sites_src.json')))
for s in sites['sites']:
    s['x'], s['z'] = [round(v, 1) for v in to_xz(s['lat'], s['lon'])]
    s['y'] = round(float(h_at([s['lat']], [s['lon']])[0]), 1)
for r in sites['roads']:
    pts = []
    for (la, lo_) in r['path']:          # densify every ~60 m and drape on terrain
        pts.append((la, lo_))
    dense = []
    for (a1, b1), (a2, b2) in zip(pts, pts[1:]):
        xa, za = to_xz(a1, b1); xb, zb = to_xz(a2, b2)
        n = max(1, int(math.hypot(xb - xa, zb - za) / 60))
        for i in range(n):
            t = i / n; la = a1 + (a2 - a1) * t; lo2 = b1 + (b2 - b1) * t
            x, z = to_xz(la, lo2)
            dense.append([round(x, 1), round(float(h_at([la], [lo2])[0]), 1), round(z, 1)])
    x, z = to_xz(*pts[-1]); dense.append([round(x, 1), round(float(h_at([pts[-1][0]], [pts[-1][1]])[0]), 1), round(z, 1)])
    r['xyz'] = dense
json.dump(sites, open(f'{OUT}/sites.json', 'w'), ensure_ascii=False, indent=1)

meta = dict(origin=dict(lat=LAT0, lon=LON0, name='Temple Mount'), units='metres; x east, z south, y up (height above sea level)',
            tile=dict(size_m=T, samples=N + 1, spacing_m=STEP, encoding='base64 little-endian int16, decimetres, row-major (rows = +z)',
                      file='tiles/{ix}_{iz}.txt', origin_of_tile='(ix*size_m, iz*size_m) = sample [0,0]'),
            ix=[ix0, ix1], iz=[iz0, iz1],
            overview=dict(file='overview.txt', spacing_m=C, cols=len(xs), rows=len(zs), x0=float(xs[0]), z0=float(zs[0])),
            height_range_m=[round(float(lo), 1), round(float(hi), 1)], tiles=count,
            source='Copernicus DEM GLO-30 (DSM, opened 90 m + smoothed to remove modern buildings)')
json.dump(meta, open(f'{OUT}/meta.json', 'w'), indent=1)
print(json.dumps(meta, indent=1))

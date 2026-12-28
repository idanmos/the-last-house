# The land of the game as packs of tiles: the old land (32.40 N and south, taken over unchanged) and the north
# (32.40-33.05 N, 34.85-35.90 E) from Copernicus GLO-30.   python3 land.py <dem folder> <old land folder> <out folder>
# North of 32.45 a place lies exactly where the game's own formula puts it: x = (lon-35.2354)*94370, z = -(lat-31.7781)*111000.
import json, math, os, sys, glob, base64, io
import numpy as np, tifffile
from scipy import ndimage
from PIL import Image
DEM, OLD, OUT = sys.argv[1:4]
LAT0, LON0, T, S, ST = 31.7781, 35.2354, 1920, 65, 30
KIN = -209.0                                   # Sea of Galilee: the mooring stones of Magdala stand in place at -208.1 to -208.3 m, over a basin floor 1.2 m lower
t = lambda n: tifffile.imread(f'{DEM}/{n}.tif').astype('f4')
a = np.vstack([np.hstack([np.zeros((3600, 3600), 'f4'), t('N33_00_E035_00'), t('N33_00_E036_00')]), np.hstack([t('N32_00_E034_00'), t('N32_00_E035_00'), t('N32_00_E036_00')])])  # 34 -> 32 N, 34 -> 37 E
raw = a.copy()
a = ndimage.gaussian_filter(ndimage.grey_opening(a, size=(3, 3)), 0.8)       # as in the old land: no buildings, softened
ss = lambda p, q, v: (lambda u: u * u * (3 - 2 * u))(np.clip((v - p) / (q - p), 0, 1))
def ll(x, z):                                  # the old tiles were cut with slightly other constants: slide over in the first 5.8 km
    k = ss(69120, 74880, -z)
    return LAT0 - z / (110860 + 140 * k), LON0 + x / (94632 - 262 * k)
# the seas: a bed that slopes down from the shore
la = 34 - np.arange(a.shape[0]) / 3600; lo = 34 + np.arange(a.shape[1]) / 3600; LA, LO = np.meshgrid(la, lo, indexing='ij')
def body(mask, seed):
    lab, _ = ndimage.label(mask); return lab == lab[int((34 - seed[0]) * 3600), int((seed[1] - 34) * 3600)]
med = body((raw <= 0.05) & (LO < 35.2), (32.6, 34.86)); med = ndimage.binary_opening(med, iterations=2)
kin = body((raw < KIN) & (LA > 32.703) & (LA < 32.905) & (LO > 35.49) & (LO < 35.665), (32.8, 35.6))
flat = body((raw < -214.0) & (LA > 32.703), (32.8, 35.6)); print('lake km2', kin.sum() * 30.8 * 26 / 1e6, 'today', flat.sum() * 30.8 * 26 / 1e6)
dm = ndimage.distance_transform_edt(med, sampling=(30.8, 26)); dk = ndimage.distance_transform_edt(flat, sampling=(30.8, 26))
a = np.where(med, -np.minimum(0.4 + dm * 0.018, 30), a); a = np.where(~med & (raw <= 0.05) & (LO < 35.2), np.maximum(a, 0.3), a)
a = np.where(flat, -214.4 - np.minimum(dk * 0.055, 28), a)
a = np.where(med | flat, a, a); H = lambda A, la, lo: ndimage.map_coordinates(A, [(34 - la) * 3600, (lo - 34) * 3600], order=1, mode='nearest')
tiles = {}
for f in glob.glob(OLD + '/packs/*.json'):
    for k, b in json.load(open(f)).items(): tiles[k] = np.frombuffer(base64.b64decode(b), '<i2').reshape(S, S).astype(int)
n0 = len(tiles); u = np.arange(S) * ST
for iz in range(-36, -30):                     # the coast at the old land's corner was flat at 0: give it the same sea bed
    for ix in (-19, -18):
        X, Z = np.meshgrid(ix * T + u, iz * T + u); h = tiles[f'{ix}_{iz}']; tiles[f'{ix}_{iz}'] = np.where(h <= 0, np.minimum(h, np.round(H(np.where(med, a, 0), *ll(X, Z)) * 10).astype(int)), h)
IX0, IX1, IZ0, IZ1 = -19, 32, -74, 30
for iz in range(IZ0, -36):
    for ix in range(IX0, IX1 + 1):
        X, Z = np.meshgrid(ix * T + u, iz * T + u); g = H(a, *ll(X, Z)); h = np.round(g * 10).astype(int)
        s = tiles.get(f'{ix}_{iz+1}') if iz == -37 else None
        if s is not None: d = s[0] - h[-1]; w = np.linspace(0, 1, S)[:, None] ** 2; h = np.round(h + d[None] * w).astype(int); h[-1] = s[0]; print('seam', abs(d).max() / 10, end=' ') if abs(d).max() > 20 else 0
        tiles[f'{ix}_{iz}'] = h
# neighbours share their edge points exactly
for k in list(tiles):
    ix, iz = map(int, k.split('_')); e = tiles.get(f'{ix+1}_{iz}'); 
    if iz < -36 and e is not None: e[:, 0] = tiles[k][:, -1]
for iz in range(IZ0, -36):
    for ix in range(IX0, IX1 + 1):
        s = tiles.get(f'{ix}_{iz+1}')
        if s is not None: tiles[f'{ix}_{iz}'][-1] = s[0]
def enc(h):  # what differs from the plane through three neighbours: one byte a point, or 128 and two bytes. A flat tile is just "=height"
    if (h == h[0, 0]).all(): return f'={h[0,0]}'
    p = np.zeros_like(h); p[0, 1:] = h[0, :-1]; p[1:, 0] = h[:-1, 0]; p[1:, 1:] = h[1:, :-1] + h[:-1, 1:] - h[:-1, :-1]; o = bytearray()
    for v in (h - p).ravel():
        v = int(v)
        if -127 <= v <= 127: o.append(v & 255)
        else: o.append(128); o += (v & 65535).to_bytes(2, 'little')
    return base64.b64encode(bytes(o)).decode()
def dec(s):
    if s[0] == '=': return np.full((S, S), int(s[1:]))
    b = base64.b64decode(s); h = np.zeros((S, S), int); j = 0
    for r in range(S):
        for q in range(S):
            v = b[j]; j += 1
            if v == 128: v = b[j] | b[j + 1] << 8; j += 2; v -= 65536 if v > 32767 else 0
            elif v > 127: v -= 256
            h[r, q] = v + (h[r, q-1] + h[r-1, q] - h[r-1, q-1] if r and q else h[r, q-1] if q else h[r-1, q] if r else 0)
    return h
SIDE, SHIFT = 10, 5; packs = {}
for k, h in tiles.items():
    s = enc(h); ix, iz = map(int, k.split('_')); packs.setdefault(f'{(ix+SHIFT)//SIDE}_{(iz+SHIFT)//SIDE}', {})[k] = s
import random
for k in random.sample(list(tiles), 60): p = '_'.join(str((int(v) + SHIFT) // SIDE) for v in k.split('_')); assert (dec(packs[p][k]) == tiles[k]).all()
os.makedirs(OUT + '/packs', exist_ok=True)
for f in glob.glob(OUT + '/packs/*'): os.remove(f)
for k, p in packs.items(): json.dump(p, open(f'{OUT}/packs/{k}.json', 'w'), separators=(',', ':'))
m = json.load(open(OLD + '/meta.json')); m['ix'], m['iz'], m['tiles'] = [IX0, IX1], [IZ0, IZ1], len(tiles); m.pop('overview', None)
m['tile']['encoding'] = 'base64 bytes: difference from left+up-upleft in decimetres, int8, or 128 then int16 (little endian); "=n" is a flat tile'
m['chunk'] = dict(tiles_per_side=SIDE, shift=SHIFT, file='packs/{cx}_{cz}.json', key=f'cx=floor((ix+{SHIFT})/{SIDE}), same for iz', list=sorted(packs))
m['formula'] = 'north of 32.45: x=(lon-35.2354)*94370, z=-(lat-31.7781)*111000; south: 94632 and 110860'
json.dump(m, open(OUT + '/meta.json', 'w'), indent=1)
sz = [os.path.getsize(f) for f in glob.glob(OUT + '/packs/*')]; print(n0, 'old +', len(tiles) - n0, 'new tiles,', len(sz), 'packs', sum(sz) / 1e6, 'MB, largest', max(sz) / 1e6)
# depth of the water for the look of the sea: one pixel 60 m, an eighth of a metre a step
W = {}
for n, lev, x0, x1, z0, z1 in [('med', 0, -36480, -8000, -142080, -57600), ('kin', KIN, 22500, 41500, -125800, -102600)]:
    xs, zs = np.arange(x0, x1, 60) + 30, np.arange(z0, z1, 60) + 30; X, Z = np.meshgrid(xs, zs); la1, lo1 = ll(X, Z); hh = H(a, la1, lo1); mk = H((med if n == 'med' else kin).astype('f4'), la1, lo1)
    d = np.where(mk > 0.3, np.clip(lev - hh, 0, 31.8), 0); b = io.BytesIO(); Image.fromarray((d * 8).astype('u1')).save(b, 'PNG', optimize=True)
    W[n] = dict(level=lev, x=x0, z=z0, w=len(xs) * 60, h=len(zs) * 60, depth='data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()); print(n, d.shape, len(b.getvalue()))
json.dump(W, open(OUT + '/waters.json', 'w'))
np.save(OUT + '/../a.npy', a)

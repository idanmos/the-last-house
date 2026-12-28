import json, glob, base64, zlib, numpy as np
def tiles(f):  # a pack: {tile: text}, or the newer kind, the bytes of all tiles deflated in one run, with their lengths (a flat tile is '=height' in the list)
    p = json.load(open(f))
    if 'z' not in p: return p
    t = zlib.decompress(base64.b64decode(p['z']), -15); o = {}; a = 0
    for k, n in p['list']:
        if isinstance(n, str): o[k] = n
        else: o[k] = t[a:a+n]; a += n
    return o
def dec(s, S=65):
    if s[:1] == '=': return np.full((S, S), int(s[1:]))
    b = base64.b64decode(s) if isinstance(s, str) else s; v = []; j = 0
    while j < len(b):
        k = b[j]; j += 1
        if k == 128: k = int.from_bytes(b[j:j+2], 'little', signed=True); j += 2
        elif k > 127: k -= 256
        v.append(k)
    return np.cumsum(np.cumsum(np.array(v).reshape(S, S), 0), 1)  # undoing left + up - upleft is a double sum
def load(land):
    m = json.load(open(land + '/meta.json')); ix0, ix1, iz0, iz1 = *m['ix'], *m['iz']; D = np.full(((iz1 - iz0 + 1) * 64 + 1, (ix1 - ix0 + 1) * 64 + 1), np.nan, 'f4')
    for f in glob.glob(land + '/packs/[-0-9]*.json'):
        for k, s in tiles(f).items(): ix, iz = map(int, k.split('_')); D[(iz-iz0)*64:(iz-iz0)*64+65, (ix-ix0)*64:(ix-ix0)*64+65] = dec(s) / 10
    return D, ix0 * 1920.0, iz0 * 1920.0

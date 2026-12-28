import json, glob, base64, numpy as np
def dec(s, S=65):
    if s[0] == '=': return np.full((S, S), int(s[1:]))
    b = base64.b64decode(s); v = []; j = 0
    while j < len(b):
        k = b[j]; j += 1
        if k == 128: k = int.from_bytes(b[j:j+2], 'little', signed=True); j += 2
        elif k > 127: k -= 256
        v.append(k)
    return np.cumsum(np.cumsum(np.array(v).reshape(S, S), 0), 1)  # undoing left + up - upleft is a double sum
def load(land):
    m = json.load(open(land + '/meta.json')); ix0, ix1, iz0, iz1 = *m['ix'], *m['iz']; D = np.full(((iz1 - iz0 + 1) * 64 + 1, (ix1 - ix0 + 1) * 64 + 1), np.nan, 'f4')
    for f in glob.glob(land + '/packs/*.json'):
        for k, s in json.load(open(f)).items(): ix, iz = map(int, k.split('_')); D[(iz-iz0)*64:(iz-iz0)*64+65, (ix-ix0)*64:(ix-ix0)*64+65] = dec(s) / 10
    return D, ix0 * 1920.0, iz0 * 1920.0

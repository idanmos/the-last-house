# Places, small villages and roads of the north, from the 66 CE map (canaan66), on the land of land.py.  python3 places.py <game assets/land> <out>
import json, re, math, random, sys, time, collections, numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
LAND, OUT = sys.argv[1:3]
import land_io; D, X0, Z0 = land_io.load(OUT); H_, W = D.shape; ST = 30.0
code = open('/mnt/project-files/game-source/v99/tools/roads2.py').read().split('MOV=')[1].split("la0,lo0=")[0]; H = H_; exec('MOV=' + code.replace('np.minimum(E[a],E[b])<-393.5', 'WM[r0:r1+1,c0:c1+1][a]|WM[r0:r1+1,c0:c1+1][b]'))
xy = lambda la, lo: ((lo - 35.2354) * 94370, -(la - 31.7781) * 111000); geo = lambda x, z: (31.7781 - z / 111000, 35.2354 + x / 94370)
WT = json.load(open(OUT + '/waters.json')); WM = np.zeros(D.shape, bool)
for w in WT.values(): sl = np.s_[max(0, int((w['z'] - Z0) / ST)):int((w['z'] + w['h'] - Z0) / ST), max(0, int((w['x'] - X0) / ST)):int((w['x'] + w['w'] - X0) / ST)]; WM[sl] = D[sl] < w['level'] + 1.6
def wet(x, z):
    for w in WT.values():
        if x < w['x'] + w['w'] and w['z'] < z < w['z'] + w['h'] and (x > w['x']): return h(x, z) < w['level'] + 1.2
    return False
def slope(x, z):
    r, c = int(round((z - Z0) / ST)), int(round((x - X0) / ST)); w = D[r-2:r+3, c-2:c+3]
    return float(w.max() - w.min()) / 85 if w.shape == (5, 5) and np.isfinite(w).all() else 9
def spur(x, z):
    r, c = int(round((z - Z0) / ST)), int(round((x - X0) / ST)); w = D[r-10:r+11, c-10:c+11]
    return float(D[r, c] - w.mean()) if w.shape == (21, 21) and np.isfinite(w).all() else -99
if __name__ == '__main__':
    random.seed(67); d = json.load(open(LAND + '/sites.json')); hm = json.load(open(LAND + '/hamlets.json')); C = json.load(open('/mnt/project-files/canaan66/data/sites.json')); C = C if isinstance(C, list) else C['sites']
    have = {s['id'] for s in d['sites']}
    d['regions'] += [dict(id='galilee', he='הגליל', en='Galilee'), dict(id='lake', he='הכינרת והגולן', en='Sea of Galilee and the Golan'), dict(id='coast', he='החוף והכרמל', en='The coast and Carmel'), dict(id='valleys', he='העמק הגדול ובית שאן', en='The Great Plain and Scythopolis')]
    # houses: an estimate from excavated size where there is one, else by rank
    HN = dict(caesarea=0, jotapata=0, magdala=0, gamala=0, sepphoris=320, tiberias=320, scythopolis=320, ptolemais=320, hippos=260, gadara=260, pella=260, abila_d=220, dora=200, japha=220, gabara=180, capernaum=130, nazareth=45, gischala=130, chabulon=150, cana=70, arbela=70, hamam=60, besara=110, gaba=130, sycaminum=90, ecdippa=90, bethsaida=110, ginae=120, narbata=90, chorazin=60, rekhesh=8, hanadiv=8)
    PE = dict(J=('judean', 'יהודים'), G=('greek', 'עיר יוונית/נוכרית'), S=('samaritan', 'שומרונים'), M=('greek', 'יהודים ונוכרים יחד'))
    new = []; ref = {}
    for s in C:
        if not (32.402 < s['lat'] < 33.045 and 34.862 < s['lon'] < 35.885): 
            continue
        if s['id'] == 'bethsaida': s['lat'], s['lon'] = 32.9100, 35.6305 # et-Tell: the rival mound by the shore lies lower than the lake level taken here
        i = s['id']; x, z = xy(s['lat'], s['lon'])
        if i == 'magdala': s['lat'], s['lon'] = 32.8253, 35.5163; x, z = xy(32.8253, 35.5163)
        if i in ('tabor', 'asamon', 'crocodile', 'memnon', 'tabgha', 'gennesar', 'reina', 'arbelcaves', 'hammath', 'emmatha', 'bersabe'): n, t = 0, 'hill'
        else: n = HN.get(i, 45 if s['tier'] <= 3 else 30); t = 'city' if s['type'] == 'city' else 'town' if s['type'] in ('town', 'port') else 'village'
        if n and i not in ('jotapata', 'gamala', 'caesarea', 'magdala'): # to the nearest gentle, dry ground
            _, x, z = min((slope(x + a, z + b) + math.hypot(a, b) / 3000 + (9 if wet(x + a, z + b) else 0), x + a, z + b) for a in range(-240, 241, 60) for b in range(-240, 241, 60)); s['lat'], s['lon'] = geo(x, z)
        i = {'jotapata': 'yodfat', 'gamala': 'gamla'}.get(i, i); p = PE[s['people']]
        if i in ('hippos', 'gadara', 'pella', 'abila_d', 'scythopolis', 'ptolemais', 'dora', 'caesarea', 'sycaminum', 'ecdippa'): p = PE['G']
        elif s['people'] == 'M': p = ('judean', PE['M'][1])
        la, lo = s['lat'], s['lon']; reg = 'coast' if lo < 35.12 else 'lake' if lo > 35.5 and la > 32.68 else 'valleys' if la < 32.66 else 'galilee'
        new.append(dict(id=i, region=reg, type='settlement' if i in ('yodfat', 'gamla', 'magdala', 'caesarea') else t, he=re.sub(r'\s*\(.*?\)', '', s['he']), en=s['anc'], lat=round(la, 5), lon=round(lo, 5), note66=s['note'], src='; '.join(s['src'][:2]), houses=n, people=p[0], people_he=p[1], pos_src='canaan66 ' + s['cert'], x=round(x, 1), z=round(z, 1), y=round(h(x, z), 1)))
    print(len(new), 'places', collections.Counter(s['people'] for s in new)); d['sites'] += [s for s in new if s['id'] not in have]; at = {s['id']: (s['x'], s['z']) for s in d['sites'] if 'x' in s}
    # roads, by least effort over the hills
    R = [('caes_joppa', 'דרך הים אל קיסריה', 'Coast road to Caesarea', ['x-34000,-60000', 'caesarea', 'dora', 'sycaminum']), ('ptol_coast', 'דרך החוף לעכו', 'Coast road to Ptolemais', ['sycaminum', 'ptolemais']), ('ptol_seph', 'דרך עכו־ציפורי', 'Ptolemais to Sepphoris', ['ptolemais', 'chabulon', 'asochis', 'sepphoris']), ('seph_tib', 'דרך ציפורי־טבריה', 'Sepphoris to Tiberias', ['sepphoris', 'rimmon_g', 'hittaya', 'arbela', 'tiberias']), ('yodfat', 'הדרך ליודפת', 'Road to Jotapata', ['asochis', 'cana', 'yodfat']), ('yodfat_n', 'שביל יודפת־סכנין', 'Path from Jotapata to Sogane', ['yodfat', 'sogane', 'gabara', 'selame', 'magdala']),
         ('lake', 'דרך הכינרת', 'Lake road', ['scythopolis', 'sennabris', 'tiberias', 'magdala', 'capernaum', 'bethsaida']), ('gamla', 'הדרך לגמלא', 'Road to Gamla', ['bethsaida', 'gamla']), ('gischala', 'דרך גוש חלב', 'Road to Gischala', ['magdala', 'acchabaron', 'gischala']), ('pilgrim', 'דרך עולי הרגל', 'Pilgrims’ road', ['ginae', 'jezreel', 'xaloth', 'nazareth', 'sepphoris']), ('caes_scyth', 'קיסריה־בית שאן', 'Caesarea to Scythopolis', ['caesarea', 'kefarotnai', 'jezreel', 'scythopolis']), ('ridge_nn', 'דרך ההר לגינאי', 'Ridge road to Ginae', ['sebaste', 'dothan', 'ginae']), ('hippos', 'דרך סוסיתא', 'Hippos road', ['sennabris', 'hippos', 'aqabia', 'bethsaida']), ('dabaritta', 'דרך תבור', 'Tabor road', ['xaloth', 'dabaritta', 'hittaya'])]
    jobs = []
    for i, he, en, st in R:
        P = [tuple(map(float, q[1:].split(','))) if q[0] == 'x' and ',' in q else at.get(q) for q in st]; 
        if None in P: print('missing', i, st, P); P = [p for p in P if p]
        jobs.append((i, he, en, [(x, z, 90) for x, z in P]))
    t0 = time.time()
    with ProcessPoolExecutor(4) as ex: res = list(ex.map(route, [j[3] for j in jobs]))
    for (i, he, en, P), q in zip(jobs, res):
        xyz = [[round(x, 1), round(h(x, z), 1), round(z, 1)] for x, z in q]; g = [abs(b[1] - a[1]) / max(1, math.hypot(b[0] - a[0], b[2] - a[2])) for a, b in zip(xyz, xyz[1:])]
        print(i, 'km', round(len(q) * .024, 1), 'steep>15%', round(float(np.mean(np.array(g) > .15)), 2), 'wet', sum(wet(x, z) for x, z in q)); d['roads'].append(dict(id='r_' + i, he=he, en=en, path=[[round(v, 5) for v in geo(p[0], p[1])] for p in P], xyz=xyz))
    print('roads', round(time.time() - t0), 's')
    # the small villages between them: Josephus (Life 235) counts 204 towns and villages in Galilee
    old = [(s['x'], s['z'], s['houses']) for s in d['sites'] if s.get('z', 0) < -66000]; RP = np.array([(p[0], p[2]) for r in d['roads'][-len(R):] for p in r['xyz'][::4]]); out = []
    for iz in range(int(-141000 // 2000), int(-69200 // 2000)):
        for ix in range(int(-36000 // 2000), int(62000 // 2000)):
            cx, cz = (ix + .5) * 2000, (iz + .5) * 2000; la, lo = geo(cx, cz)
            if not (X0 + 500 < cx < X0 + (W - 20) * ST and Z0 + 500 < cz) or wet(cx, cz): continue
            h0 = h(cx, cz); gal = la > 32.66 and 35.13 < lo < 35.56; dens = (.095 if h0 > 100 else .06) if gal else .07 if lo > 35.6 else .05 if h0 > 60 else .035
            k = dens * 4; k = int(k) + (random.random() < k % 1)
            for _ in range(k):
                best = None
                for t in range(40):
                    x, z = cx + random.uniform(-1000, 1000), cz + random.uniform(-1000, 1000)
                    if any(math.hypot(x - a, z - b) < 700 + 18 * math.sqrt(n) for a, b, n in old if abs(x - a) < 1100 and abs(z - b) < 1100) or wet(x, z): continue
                    s = slope(x, z); dr = float(np.min(np.hypot(RP[:, 0] - x, RP[:, 1] - z)))
                    if s > .24 or dr < 90: continue
                    q = spur(x, z) / 12 - abs(s - .09) * 9 - min(dr, 3000) / 4000 + random.random() * .4
                    if best is None or q > best[0]: best = (q, x, z)
                if not best: continue
                _, x, z = best; la, lo = geo(x, z); u = random.random(); n = random.randint(2, 4) if u < .2 else random.randint(8, 24) if u < .55 else random.randint(28, 58) if u < .9 else random.randint(66, 95)
                out.append([f'n{len(out)}', round(la, 5), round(lo, 5), n, 0 if gal or lo > 35.55 or la > 32.55 else 2]); old.append((x, z, n))
    print('small villages', len(out), 'in Galilee', sum(o[1] > 32.66 and 35.13 < o[2] < 35.56 for o in out)); d['roads'] = d['roads']
    json.dump(hm + out, open(OUT + '/hamlets.json', 'w'), ensure_ascii=False, separators=(',', ':')); json.dump(d, open(OUT + '/sites.json', 'w'), ensure_ascii=False, separators=(',', ':'))

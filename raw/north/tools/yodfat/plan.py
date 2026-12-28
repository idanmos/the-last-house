# Lays out Yodfat on the real hill: the wall line, lanes, terraced houses and courtyard houses.  python3 plan.py -> plan.json, plan.png
# Coordinates: n = metres north of the site's middle, e = metres east. Heights in metres above the sea.
import sys, json, math, random, numpy as np
sys.path.insert(0, '../build'); import land_io
D, X0, Z0 = land_io.load('../build/out'); LA, LO = 32.83227, 35.27762; ax, az = (LO - 35.2354) * 94370, -(LA - 31.7781) * 111000
def h(n, e):
    c, r = (ax + e - X0) / 30, (az - n - Z0) / 30; i, j = int(r), int(c); f, g = r - i, c - j; a, b, c_, d = D[i, j], D[i, j+1], D[i+1, j], D[i+1, j+1]
    return a + g * (b - a) + f * (c_ - a) if f + g <= 1 else d + (1 - g) * (c_ - d) + (1 - f) * (b - d) # the two triangles of the game's ground
WALL = [(100, -72), (109, -25), (105, 28), (92, 78), (52, 112), (0, 122), (-52, 108), (-112, 88), (-172, 74), (-232, 60), (-292, 48), (-335, 32), (-350, -4), (-346, -44), (-318, -78), (-268, -92), (-205, -88), (-142, -96), (-80, -108), (-20, -116), (40, -110), (80, -96)]
LANES = [[(92, -38), (50, -52), (0, -56), (-60, -42), (-150, -22), (-250, -12), (-335, -14)], [(-60, -42), (-52, 98)], [(-150, -22), (-160, 66)], [(-150, -22), (-146, -88)], [(-245, -12), (-240, 52)], [(-245, -12), (-262, -84)], [(0, -56), (-14, -108)], [(92, -38), (70, 60), (20, 84), (-52, 90)]]
# the dig's own measure: about 50 dunams inside a wall of about a kilometre
WALL = [(round(n * .9 if n < 0 else n * .95), round(e * .76)) for n, e in WALL]; LANES = [[(round(n * .89 if n < 0 else n * .93), round(e * .76)) for n, e in L] for L in LANES]
random.seed(67)
def inside(n, e, P=WALL):
    r = False
    for (a, b), (c, d) in zip(P, P[1:] + P[:1]):
        if (b > e) != (d > e) and n < (c - a) * (e - b) / (d - b) + a: r = not r
    return r
def seg(n, e, a, b, c, d): t = max(0, min(1, ((n - a) * (c - a) + (e - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return math.hypot(n - a - t * (c - a), e - b - t * (d - b))
N0, E0, NN, NE = -370, -140, 500, 290; busy = np.zeros((NN, NE), bool)
for i in range(NN):
    for j in range(NE):
        n, e = N0 + i, E0 + j
        busy[i, j] = not inside(n, e) or min(seg(n, e, *a, *b) for a, b in zip(WALL, WALL[1:] + WALL[:1])) < 6.5 or min(seg(n, e, *a, *b) for L in LANES for a, b in zip(L, L[1:])) < 1.6 or ((n - 8) / 46) ** 2 + ((e - 4) / 22) ** 2 < 1
def foot(n, e, r, box, m=0): # cells of a house: box = (u0, u1, v0, v1), u along the slope, v up the hill
    c, s = math.cos(r), math.sin(r); us = np.arange(box[0] - m, box[1] + m + .01, .8); vs = np.arange(box[2] - m, box[3] + m + .01, .8); U, V = np.meshgrid(us, vs)
    return np.round(n + U * c + V * s - N0).astype(int), np.round(e - U * s + V * c - E0).astype(int)
# places kept for what the dig found
FIX = dict(fresco=(-28, 50), bath1=(18, 76), bath2=(-176, -32), kiln=(-88, 66), hide=(-203, -57))
for k, (n, e) in FIX.items():
    R = 7.5 if k != 'hide' else 5; I, J = np.ogrid[:NN, :NE]; busy |= (I + N0 - n) ** 2 + (J + E0 - e) ** 2 < R * R
cand = []
for n in range(-345, 110, 2):
    for e in range(-115, 122, 2):
        if busy[n - N0, e - E0]: continue
        gn, ge = h(n + 6, e) - h(n - 6, e), h(n, e + 6) - h(n, e - 6); sl = math.hypot(gn, ge) / 12; cand.append((round(h(n, e) / 3.1), n if e > 0 else -n, n, e, math.atan2(gn, ge), sl))
cand.sort(key=lambda q: (-q[0], q[1])); H = []
def put(kind, box, n, e, r, sl):
    a, b = foot(n, e, r, box); 
    if a.min() < 0 or b.min() < 0 or a.max() >= NN or b.max() >= NE or busy[a, b].any(): return False
    c, s = math.cos(r), math.sin(r); W = lambda u, v: h(n + u * c + v * s, e - u * s + v * c)
    f = min(W(u, box[2]) for u in (box[0], 0, box[1])) + .1; top = max(W(u, box[3]) for u in (box[0], box[1])); lo = min(W(u, v) for u in box[:2] for v in box[2:])
    if top - f > (3.4 if kind == 'T' else 2.6): return False
    a, b = foot(n, e, r, box, 1.1 if random.random() < .5 else .4); ok = (a >= 0) & (b >= 0) & (a < NN) & (b < NE); busy[a[ok], b[ok]] = True
    H.append([0 if kind == 'T' else 1, n, e, round(r, 3), round(box[1] - box[0], 1), round(box[3] - box[2], 1), round(float(f), 2)]); return True
for want in (1, 0):
    for _, _, n, e, r, sl in cand:
        if want: 
            if sl < .2: put('Q', (-9.8, 7.2, -4, 9), n, e, r, sl)
        else: w = random.choice((7.5, 8.5, 9.5, 10.5)); d = random.choice((6, 7, 8)); put('T', (-w / 2, w / 2, -d / 2, d / 2), n, e, r, sl)
json.dump(dict(wall=[[a, b, round(float(h(a, b)), 1)] for a, b in WALL], lanes=LANES, houses=H, fix={k: [*v, round(float(h(*v)), 1)] for k, v in FIX.items()}), open('plan.json', 'w'), separators=(',', ':'), default=lambda v: round(float(v), 2))
print(len(H), 'houses', sum(q[0] for q in H), 'with yards;', 'built over', round(sum(q[4] * q[5] for q in H) / 1000, 1), 'dunams; wall', round(sum(math.dist(a, b) for a, b in zip(WALL, WALL[1:] + WALL[:1]))), 'm; town', round(abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(WALL, WALL[1:] + WALL[:1]))) / 2000, 1), 'dunams')
from PIL import Image, ImageDraw
S = 2; im = Image.new('RGB', (NE * S, NN * S), '#cdbf98'); d = ImageDraw.Draw(im); P = lambda n, e: ((e - E0) * S, (NN - (n - N0)) * S)
for L in LANES: d.line([P(*q) for q in L], fill='#efe6c8', width=6)
d.line([P(*q) for q in WALL + WALL[:1]], fill='#5a4630', width=5)
for k, n, e, r, w, dd, f in H:
    c, s = math.cos(r), math.sin(r); b = (-w / 2, w / 2, -dd / 2, dd / 2) if not k else (-9.8, 7.2, -4, 9); d.polygon([P(n + u * c + v * s, e - u * s + v * c) for u, v in ((b[0], b[2]), (b[1], b[2]), (b[1], b[3]), (b[0], b[3]))], fill='#b98' if k else '#a75', outline='#432')
for k, (n, e) in FIX.items(): d.text(P(n, e), k, fill='#00f')
im.save('plan.png')

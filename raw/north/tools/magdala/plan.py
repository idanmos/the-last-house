# Lays out Magdala: blocks of houses between straight streets, on the real shore.  python3 plan.py -> plan.json
import sys, json, math, random, numpy as np
sys.path.insert(0, '../build'); import land_io
D, X0, Z0 = land_io.load('../build/out'); LA, LO = 32.8253, 35.5163; ax, az = (LO - 35.2354) * 94370, -(LA - 31.7781) * 111000
def h(n, e):
    c, r = (ax + e - X0) / 30, (az - n - Z0) / 30; i, j = int(r), int(c); f, g = r - i, c - j; a, b, c_, d = map(float, (D[i, j], D[i, j+1], D[i+1, j], D[i+1, j+1]))
    return a + g * (b - a) + f * (c_ - a) if f + g <= 1 else d + (1 - g) * (c_ - d) + (1 - f) * (b - d)
random.seed(66); COLS = [(-45, -17), (-78, -50.5), (-109, -82), (-140, -113), (-171, -144), (-202, -175)]; ROWS = [-176 + 39 * k for k in range(10)]
KEEP = {(0, 2), (0, 3), (0, 6), (2, 7), (1, 7), (3, 4)} # tower, porticus, baths, synagogue, market, second synagogue
H = []; blocks = []
for ci, (w, e) in enumerate(COLS):
    for ri, n0 in enumerate(ROWS):
        far = math.hypot((n0 + 18 - 20) / 215, (w + 60) / 170)
        if (ci, ri) in KEEP: blocks.append((n0, w, e)); continue
        if far > 1.02: continue
        lo = [h(n0 + a, w + b) for a in (0, 18, 36) for b in (0, 14, 28)]
        if max(lo) - min(lo) > 7: continue
        blocks.append((n0, w, e))
        for r, e0, ns in ((0, w + 4.2, (n0 + 10.3, n0 + 28.3)), (math.pi, e - 4.2, (n0 + 7.7, n0 + 25.7))):
            for n in ns:
                s = 1 if r == 0 else -1; g = h(n, e0 - 4 * s); top = max(h(n - 9, e0 + 8 * s), h(n + 7, e0 + 8 * s))
                if random.random() < .06 + .25 * max(0, far - .6): continue
                if random.random() < .72 and top - g < 2.8: H.append([1, round(n, 1), e0, round(r, 4), 0, 0, round(max(g, -208.4) + .05, 2)])
                else:
                    for q in (-4.6, 4.4): H.append([0, round(n + q, 1), round(e0 + .3 * s, 1), round(r, 4), 8.4, 7.4, round(max(h(n + q, e0 - 4 * s), -208.4) + .05, 2)])
used = {b[0] for b in blocks}; ST = [] # streets only where there are houses beside them
for k, e in enumerate((-14, -47.7, -80, -111, -142, -173)):
    ns = [b[0] for b in blocks if b[1] in (e + 2.2, e + 3) or abs(b[2] - e) < 4 or abs(b[1] - e) < 4]
    if ns: ST.append([k, min(ns) - 2, e, max(ns) + 38, e])
for n0 in ROWS:
    ws = [b[1] for b in blocks if b[0] in (n0, n0 - 39)]
    if ws: ST.append([9, n0 - 1.5, min(ws), n0 - 1.5, -14])
json.dump(dict(houses=H, streets=ST), open('plan.json', 'w'), separators=(',', ':'))
print(len(H), 'houses', sum(q[0] for q in H), 'with yards;', len(blocks), 'blocks =', round(len(blocks) * 39 * 31 / 1000), 'dunams;', len(ST), 'streets; quay ground', [round(h(n, 14), 1) for n in range(-110, 81, 38)])

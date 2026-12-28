# the large buildings of city-plan.js now come from the kit (mon2.py: mt1_t..mt6_t); runs after apply.py
import re; f='/root/g/src/engine/sites/city-plan.js'; s=open(f).read()
def cut(name,new):      # replaces one builder in MON, up to the next one
    global s
    i=s.index('\n      '+name+'(F, y'); e=[m.start() for m in re.finditer(r'\n      (//|[a-z]+\(F, y)|\n    };',s) if m.start()>i][0]; s=s[:i]+'\n      '+new+s[e:]
cut('gate',"""gate(F, y, s, kind = 'rr') { const w = 3.4; part(F, 'mt3_t', 0, 0, 0, y); for (const g of [-1, 1]) { solid(F, g < 0 ? -w - 0.4 : w / 2, g < 0 ? -w / 2 : w + 0.4, -1.5, 1.5); solid(F, g < 0 ? -w / 2 : w / 2 - 0.12, g < 0 ? -w / 2 + 0.12 : w / 2, 0.5, 2.1); const a = g * (w / 2 + 5.1); if (kind[g < 0 ? 0 : 1] === 'r') { const [x, z] = F(a, -0.8); part(F, 'm_k2', a, -0.8, 0, y, 1, 1, 1.15); cols.push({ t: 'c', x, z, r: 4.1 }); } else { part(F, 'm_k1', a, -4.4, 0, y, 7.6 / 6.8, 7.4 / 6.8, 1.15); solid(F, a - 3.8, a + 3.8, -4.4, 3); } } floor(F, -w / 2, w / 2, -6, 6, y + 0.12); },""")
cut('theatre',"""theatre(F, y0, [W]) { const y = y0 + 0.35, k = (W - 2) / 28, R = W - 2, P = (t, r) => F(Math.cos(t) * r, Math.sin(t) * r - 4); part(F, 'mt1_t', 0, -16 * k, 0, y, k, k, k); solid(F, -17 * k, 17 * k, -16 * k, -11 * k); solid(F, -15 * k, 15 * k, -11 * k, -7.2 * k); floor(F, -8, 8, -7, -4, y + 0.09);
        /* where one stands: the round floor, the rows of seats, and the five stairs between them */
        { const O = F(0, -4 * k), A = F.dir(1, 0, 0), B = F.dir(0, 0, 1), dr = 20 / 13; floors.push({ t: 'g', floor(x, z) { const dx = (x - O[0]) / k, dz = (z - O[1]) / k, a = dx * A[0] + dz * A[2], b = dx * B[0] + dz * B[2], r = Math.hypot(a, b); if (b < 0 || r > 28) return null; if (r < 8) return y + 0.09; const j = Math.min(12, Math.floor((r - 8) / dr)), t = (r - 8) / dr - j, top = 0.85 + 0.46 * dr * j, low = j ? top - 0.46 * dr : 0, n = Math.PI / 6, q = Math.atan2(b, a) / n, i = Math.round(q);
          return y + k * (i > 0 && i < 6 && Math.abs(q - i) * n * r < 0.46 ? Math.min(top, low + (top - low) * t + 0.17) : top); } }); }
        for (let i = 0; i < 24; i++) { const t = Math.PI * (i + 0.5) / 24, G = F.dir(Math.cos(t), 0, Math.sin(t)), g = Math.atan2(G[2], G[0]); for (const [r, h] of [[R + 0.35, 0.4], [8 * k, 0.12]]) { const [x, z] = P(t, r); cols.push({ t: 'b', x, z, hw: h, hd: r * Math.PI / 48 + 0.1, c: Math.cos(-g), s: Math.sin(-g) }); } } for (const s of [-1, 1]) solid(F, s < 0 ? -R - 0.7 : 8 * k, s < 0 ? -8 * k : R + 0.7, -4.1, -3.5); },""")
cut('bath',"""bath(F, y, [W, D]) { const k = W / 15.4, q = D / 12; part(F, 'mt5_t', 0, -D, 0, y, k, q, 1, bas ? [0.96, 0.95, 0.93] : null); solid(F, -15 * k, 1 * k, -D, D); solid(F, 1 * k, 12 * k, -D + q, -D + 23.4 * q); solid(F, 14.6 * k, 15 * k, -D + q, -D + 23.4 * q); },""")
cut('hall',"""hall(F, y, [W, D]) { const k = (W - 0.4) / 32, q = 2 * D / 33.4; part(F, 'mt2_t', 0, -D, 0, y, k, q, Math.min(1, 0.55 + 0.45 * k), bas ? [0.96, 0.95, 0.93] : null); solid(F, -32 * k, 32 * k, -D + 5 * q, -D + 33 * q); floor(F, -32 * k, 32 * k, -D, -D + 5 * q, y + 0.34); for (let i = 0; i < 20; i++) { const [x, z] = F((-30.8 + 61.6 * i / 19) * k, -D + q); cols.push({ t: 'c', x, z, r: 0.42 * k }); } const at = F(0, -D + 5 * q - 0.1), e = F.dir(0, 0, -1); kit.doors.push({ x: at[0], y: y + 0.34, z: at[1], nx: e[0], nz: e[2] }); },
      // long stores of cut stone with buttresses, two or more side by side round a yard: the granaries of the queen's estate at Besara
      store(F, y, [W, D]) { for (const [b, q] of [[D - 11, 0], [-D + 11, 2]]) { part(F, 'mt6_t', 0, b, q, y); solid(F, -15.4, 15.4, q ? b - 11.75 : b - 0.75, q ? b + 0.75 : b + 11.75); for (const a of [-8, 8]) { const s = q ? -1 : 1, A = F(a, b - s * 4.6), B = F(a, b - s * 2.6), C = F(a, b); floors.push({ t: 'r', x0: A[0], z0: A[1], y0: y, x1: B[0], z1: B[1], y1: y + 0.88, w: 3.4 }, { t: 'r', x0: B[0], z0: B[1], y0: y + 0.88, x1: C[0], z1: C[1], y1: y + 0.88, w: 3.4 }); } }
        for (const [k, a, b, q] of [['cart', -4, 1.5, 1], ['cart', 9, -1, 0], ['grain', 2.5, D - 14, 0], ['grain', -1.5, -D + 14, 2], ['mill', -11, 0, 1]]) { house(F, 'p_' + k, a, b, q, hy(F, a, b) ?? y); solid(F, a - 1.2, a + 1.2, b - 0.9, b + 0.9); } for (const [a, b, ta, tb] of [[2.5, D - 12.6, 2.5, 0], [2, 0.5, 2.5, D], [-1.5, -D + 12.6, -1.5, 0], [-4.6, 3.4, -4, 0], [10.6, 0, 9, 0]]) person(F, a, b, y, ta, tb, 'talk', b > 3 || b < -3 ? 'seller' : undefined); },""")
cut('palace',"""palace(F, y, [W, D]) { const k = W / 27, q = 2 * D / 52, A = 14.8 * k, b = (x) => -D + x * q; part(F, 'mt4_t', 0, -D, 0, y, k, q, 1, bas ? [0.96, 0.95, 0.93] : null); /* plastered and marble-clad: white in the basalt towns too */ for (const s of [-1, 1]) { solid(F, s < 0 ? -W : 18 * k, s < 0 ? -18 * k : W, -D, b(43)); solid(F, s < 0 ? -18 * k : 1.7 * k, s < 0 ? -1.7 * k : 18 * k, b(-0.5), b(1.3)); } solid(F, -W, W, b(43), D); solid(F, -3.6 * k, 3.6 * k, b(16), b(28)); floor(F, -18 * k, 18 * k, -D, b(43), y + 0.3);
        for (let i = 0; i < 8; i++) for (const [x, z] of [F(-A + 2 * A * i / 7, b(39.8)), F((i < 4 ? -1 : 1) * (2.6 * k + (A - 2.6 * k) * (i % 4) / 3), b(4.2))]) cols.push({ t: 'c', x, z, r: 0.4 }); for (let i = 1; i < 8; i++) for (const s of [-1, 1]) { const [x, z] = F(s * A, b(4.2 + 35.6 * i / 8)); cols.push({ t: 'c', x, z, r: 0.4 }); } },""")
s=s.replace("// a palace round a columned court; at Tiberias the ridge was partly gilded","// a palace round a columned court, the ridge of its roof partly gilded, as Josephus tells of Tiberias").replace("// a small theatre: benches in half a circle, a low stage building","// a theatre: thirteen rows on the slope of the hill, a painted stage house").replace("// a great hall lit from above: the prayer house of Tiberias","// a great hall lit from above: a basilica by a forum, and the prayer house of Tiberias")
s=s.replace("temenos: [24, 43], track","store: [16, 23], temenos: [24, 43], track",1).replace("'syn', 'mikveh', 'press'].includes(m[0])","'syn', 'mikveh', 'press', 'store'].includes(m[0])")
# DEAD helpers of the old flat buildings go
L=s.split('\n'); out=[]; skip=False
for l in L:
    m=re.match(r'    const (\w+) = \(',l)
    if m or not l.startswith('      '): skip=bool(m) and m.group(1) in('long','arch','crown','slope','gable','window_','door','plate')
    if l.startswith('       ') and skip: continue
    if not skip: out.append(l)
s='\n'.join(out)
open(f,'w').write(s)
import subprocess
g='/root/g/tools/city-grades.mjs'; t=open(g).read(); t=t if 'store:' in t else t.replace("temenos: [24, 43], track","store: [16, 23], temenos: [24, 43], track"); open(g,'w').write(t)
for name in('long','arch','crown','slope','gable','window_','door','column','lathe','plate'): print(name,len(re.findall(r'(?<![\w.])'+name+r'\(',s)),end='; ')

# round 2
import os
q=os.path.expanduser('~/g/src/engine/sites/city-plan.js'); t=open(q).read(); a="Ptolemais: Herod's gymnasium (J, War 1.422), the harbour and its mole, a wall (F in part)."; assert a in t
t=t.replace(a,"Ptolemais: Herod's gymnasium (J, War 1.422), the harbour and its mole, a wall (F in part), the bath of Aphrodite (Mishnah Avodah Zarah 3:4, told a generation later).",1); open(q,'w').write(t)
t=open(q).read(); assert t.count('[0.22, 0.21, 0.2]')==2; open(q,'w').write(t.replace('[0.22, 0.21, 0.2]','[0.2, 0.205, 0.21]'))     # limestone parts in basalt towns: a neutral dark
t=open(q).read(); assert t.count("'m_k2'")==2; open(q,'w').write(t.replace("'m_k2'","'mt8_k2'"))     # the round tower without the stones that came out brown

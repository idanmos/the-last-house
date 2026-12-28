# all corrections of batch 1, from the shared originals (~/w/orig) into ~/g
import json,sys; sys.path.insert(0,'/root/w'); import land
O='/root/w/orig/'; G='/root/g/'
s=open(O+'city-plan.js').read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
SZ="syn: [8, 10], temenos: [24, 43], track: [115, 30], "
sub("syn: [8, 10], ",SZ)
sub("p.m ||= [];","p.m ||= []; p.cv ||= 0; const far = p.far = p.hv + Math.abs(p.cv);")
sub("b = Math.abs(v / p.hv); return a ** 3","b = Math.abs((v - p.cv) / p.hv); return a ** 3")
sub("R = Math.hypot(p.hu, p.hv) +","R = Math.hypot(p.hu, far) +")
sub("Math.abs(v) < p.hv + 10)","Math.abs(v) < far + 10)")
sub("Math.abs(v) > p.hv + 30 ? null","Math.abs(v) > far + 30 ? null")
sub("p.m.forEach((m, i) => { if (G.m[i] == null) return;","""p.m.forEach((m, i) => { if (G.m[i] == null) return;
        if (m[0] === 'theatre') { const [a, b, r, R] = bowl(m, u, v); if (b > -4) { const d = r - R; if (d < 9) h += (G.m[i] - 0.35 + seat(Math.min(r, R)) - h) * (1 - ss(d / 9)); return; } /* the seats lean on the hill */ }""")
sub("rect = (m) =>","seat = (r) => Math.max(0, r - 8) * 0.46, bowl = (m, u, v) => { const co = [1, 0, -1, 0][m[3] & 3], si = [0, 1, 0, -1][m[3] & 3], x = u - m[1], y = v - m[2], a = x * co - y * si, b = x * si + y * co; return [a, b, Math.hypot(a, b + 4), (m[4] || SIZE.theatre)[0] - 2]; }, rect = (m) =>")
# monuments
sub("      gym(F, y, s) {","""      // a temple in a court of its own, with covered walks round it
      temenos(F, y, s, T) { MON.agora(F, y, s, 'court'); const G = frame(...F.at(0, s[1] - 7 - T[1]), F.q); MON.temple(G, y + 0.2, T); },
      // a running track with covered walks on its four sides, as at Sebaste
      track(F, y, [W, D]) { MON.agora(F, y, [W, D], true); for (const g of [-1, 1]) { box('cut', F, g * (W - 16) - 0.25, g * (W - 16) + 0.25, -D + 8, D - 8, y, y + 0.32, LIME); for (let i = 0; i < 3; i++) { const [x, z] = F(g * (W - 12), (i - 1) * 6); part(F, 'm_c0', g * (W - 12), (i - 1) * 6, 0, y + 0.2, 1, 1, 0.62); cols.push({ t: 'c', x, z, r: 0.45 }); } } },
      gym(F, y, s) {""")
sub("if (gym) { flat('paint'","if (gym === true) { flat('paint'")
sub("else for (const s of [-1, 1]) { house(F, 'p_bench'","else if (!gym) for (const s of [-1, 1]) { house(F, 'p_bench'")
sub("F.u = u0; F.v = v0;","F.u = u0; F.v = v0; F.q = q; F.at = (a, b) => [u0 + a * co + b * si, v0 + b * co - a * si];")
# streets, blocks, wall, walkers follow the shifted middle
sub("street(true, p.cross, p.hv, p.cu)","street(true, p.cross, Math.ceil(p.far / 5) * 5, p.cu)")
sub("nv = Math.ceil(p.hv / BV)","nv = Math.ceil(p.far / BV)")
sub("if (rnd(id, 40) < 0.05 + 0.4 * e * e) continue;","""const F0 = p.core; if (F0 && Math.abs((u - F0[0]) / F0[2]) ** 3 + Math.abs((vm - F0[1]) / F0[3]) ** 3 > 1 && rnd(id, 41) > 0.1 && !taken.some(([a, bb, c, d]) => u + w / 2 > a - 3 && u - w / 2 < bb + 3 && vm + dp / 2 > c - 3 && vm - dp / 2 < d + 3)) { if (id % 3 === 0) { const [x, z] = frame(u, vm)(0, 0), y = H(x, z); if (y != null && !window.__regions.onRoad(x, z, 3)) plants.push([[0, 7, 0, 5][id % 4], id % 3, x, y, z, 0.7 + 0.4 * rnd(id, 93), id]); } continue; } /* gardens and orchards inside the wall */
        if (rnd(id, 40) < 0.05 + 0.4 * e * e) continue;""")
sub("Math.abs(vm / p.hv) ** 3;","Math.abs((vm - p.cv) / p.hv) ** 3;")
sub("yield; if (p.wall) { const N = 24, L = Array.from({ length: N + 1 }, (_, i) => { const a = (i + 0.5) / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = 1.06 / (Math.abs(c) ** 3 + Math.abs(s) ** 3) ** (1 / 3); return [c * k * p.hu, s * k * p.hv]; })",
    "yield; for (const [wu, wv, wa, wb] of p.wall === true ? [[0, p.cv, p.hu, p.hv]] : p.wall || []) { const N = 24, L = Array.from({ length: N + 1 }, (_, i) => { const a = (i + 0.5) / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = 1.06 / (Math.abs(c) ** 3 + Math.abs(s) ** 3) ** (1 / 3); return [wu + c * k * wa, wv + s * k * wb]; })")
sub("const out = (M[0] * ou + M[1] * ov) > 0 ? 1 : -1","const out = ((M[0] - wu) * ou + (M[1] - wv) * ov) > 0 ? 1 : -1")
sub("Math.sin(a) * p.hv * q), y = H(x, z)","p.cv + Math.sin(a) * p.hv * q), y = H(x, z)")
sub("r: Math.max(p.hu, p.hv) + 40","r: Math.max(p.hu, p.far) + 40")
sub("for (let v = -p.hv + 14; v < p.hv - 14; v += 17)","for (let v = -p.far + 14; v < p.far - 14; v += 17)")
sub("'temple', 'gym',","'temple', 'temenos', 'gym',")
# header
sub("//  Sebaste: Herod's wall with round towers and a west gate, the main street from west to east, the forum with its basilica (F). Its stadium, in the valley to the north-east, is not built yet.\n//    The columns along the street and the theatre are later, so they are left out. The temple of Augustus is a site of its own.",
"""//  Sebaste, at its true size since v119: Herod's wall of 20 stadia (J, War 1.403) round some 70 hectares, with round towers and a west gate; the main street south of the hilltop, the forum
//    of 128 x 72 m with a basilica at its west end, the temple of the Maiden north of the temple of Augustus, the running track with covered walks in the north-eastern valley (F). Gardens
//    and orchards on the slopes inside the wall (Mishnah Arakhin 3:2). The columns along the street and the theatre are later and left out. The temple of Augustus is a site of its own.""")
sub("//  Tiberias: the south gate with two round towers, standing free, and the paved street north of it (F); the great prayer house, the stadium, the palace\n//    of Antipas with its gilded roof (J, Life 65, 92, 277). Its wall and its columned street are later.",
"""//  Tiberias: the south gate with two round towers, standing free, and the theatre on the hill (F; both stand at their real place since v119, the city lay 1.3 km too far north); the great prayer
//    house, the stadium, the palace of Antipas with its gilded roof (J, Life 65, 92, 277). No wall yet: Josephus built one that winter (War 2.573, 3.465). The columned street is later.""")
sub("//  Hippos: a street along the ridge, the east gate with one round tower and one square one,","//  Hippos: a street along the ridge, a gate to the lake in the west, the east gate with one round tower and one square one,")
sub("//  Gadara: the old wall round the hilltop, the temple of Zeus,","//  Gadara: the old wall round the hilltop only, the temple of Zeus in its court at the foot of the hill,")
sub("Dora: open, on a grid, by its bay (F); its small temple is a guess.","Dora: open, on a grid, by its bay (F), with a prayer house (J, Ant. 19.300); its great temples are later.")
sub("Japha and Gischala had walls (J).","Japha had two walls (J, War 3.289), Gischala one (J). Chabulon had houses\n//    like those of Tyre and Sidon (J, War 2.504). Capernaum had a prayer house (Luke 7:5), of basalt; its walls may be those under the white one (F, disputed). Besara had the queen's granaries (J, Life 119).")
sub("the cities are drawn at about half their true ground.","all cities but Sebaste and Dora are drawn smaller than their true ground.")
open(G+'src/engine/sites/city-plan.js','w').write(s)

P=json.load(open(O+'city-plans.json')); S=json.load(open(O+'sites.json')); R={q['id']:q for q in S['sites']}
P['sebaste']={"r":-1.5708,"o":[0,0],"hu":480,"hv":390,"cv":-110,"cu":468,"main":12,"rich":.8,"wall":True,"tower":"round","core":[90,-20,380,105],"keep":[[-60,-121,42,56]],"start":[-300,0],"folk":120,
 "m":[["gate",-508,0,1,None,"rr"],["agora",377,-60,2,[64,36]],["basilica",293,-60,3,[34,17]],["temenos",-60,-262,2,[24,43],[11.3,18]],["track",255,-425,0,[115,30]]]}
P['tiberias']={"sea":1,"r":.185,"o":[0,0],"hu":400,"hv":130,"main":8,"pave":"bas","stone":"bas","rich":.88,"palms":1,"folk":110,"start":[-370,0],
 "m":[["gate",-408,0,1,None,"rr"],["agora",60,-27,2,[27,21]],["hall",140,26,0,[13,19]],["palace",-20,38,0,[27,26],True],["theatre",-166,-112,3,[30,30]],["stadium",318,44,0,[80,17]]]}
P['sepphoris']['m']=[["gate",201,0,3,None,"ss"],["agora",78,32,0,[30,20]],["hall",24,-36,2,[20,30]],["mikveh",-52,-14,2],["mikveh",-104,14,0],["market",-140,-19,2]]
P['hippos'].update(o=[-33,56],hu=230,hv=75,m=[["gate",246,0,3,None,"sr"],["gate",-246,0,1,None,"ss"],["temple",-20,-31,2,[12,20]],["agora",-70,27,0,[21,17]]])
P['gadara'].update(o=[-40,110],hu=360,start=[-330,0],wall=[[220,108,122,88]],m=[["gate",-378,0,1,None,"rr"],["gate",200,15,0,None,"ss"],["temenos",230,-52,2,[40,44],[11,15]],["agora",-60,-31,2,[27,22]]])
P['dora'].update(hv=210,m=[["agora",40,26,0,[23,18]],["syn",-70,-18,2,[10,12]]])
P['antipatris']['m']=[["agora",60,30,0,[32,24]],["market",-60,-20,2,[20,14]]]
P["thamna"]["m"].append(["mikveh",46,-11,2])
P["ptolemais"]["m"].append(["bath",-150,-26,2])     # the bath of Aphrodite, Mishnah Avodah Zarah 3:4
P["besara"]["m"]=[["market",0,17,0],["syn",-34,-14,2],["store",62,32,1]]
P["tiberias"]["m"][2]=["hall",140,24,0,[19,14]]
P['japha'].update(wall=[[0,0,140,95],[0,0,155,110]],m=[["gate",148,0,3,None,"ss"],["gate",164,0,3,None,"ss"],["market",0,17,0],["syn",-34,-14,2],["mikveh",46,-11,2]])
P['chabulon'].update(fam='city')
P['capernaum']['m']=[["market",0,17,0],["syn",-38,-18,2,[9.85,14.4]]]
def move(k,la,lo,**kw):
    r=R[k]; r['lat'],r['lon']=round(la,6),round(lo,6); x,z=(r['lon']-35.2354)*94370,-(r['lat']-31.7781)*111000; r['x'],r['z']=round(x,1),round(z,1); r['y']=round(float(land.H(x,z)),1); r.update(kw)
move('sebaste',32.2765-190/111000,35.1935-330/94370,r=640,note66='עיר נוכרית שבנה הורדוס, בחומה של עשרים ריס; מקדש לאוגוסטוס בפסגה, פורום ואצטדיון; מכאן גויסו חיילי עזר לרומאים',src='Josephus, War 1.403; 2.52, 2.236; Mishnah Arakhin 3:2; excavations of 1908-10 and 1931-35')
move('augusteum',32.2765-70/111000,35.1935-390/94370)
move('tiberias',32.7785-241/111000,35.5405+389/94370,r=500,note66='עיר שייסד אנטיפס סביב שנת 19, עם שער, תיאטרון, ארמון ובית תפילה גדול. עוד אין לה חומה. בממלכת אגריפס, קרועה בין המורדים לנאמני המלך.',src='יוספוס, מלחמת היהודים 2.252, 2.573; יוספוס, חיי יוסף 32, 65, 92, 277; חפירות השער והתיאטרון')
move('besara',32.7008+30/111000,35.1291-20/94370)
R['japha']['r']=190; R['dora']['r']=250
for k in P: R[k]['file']='cities.js?v=6'
# the lake road now goes through the real Tiberias, by its south gate
road=next(r for r in S['roads'] if r['id']=='r_lake'); X0,Z0=R['tiberias']['x'],R['tiberias']['z']; import math; c,si=math.cos(.185),math.sin(.185); xyz=road['xyz']
near=lambda n,e:min(range(len(xyz)),key=lambda i:math.hypot(-(xyz[i][2]-Z0)-n,xyz[i][0]-X0-e)); at=lambda u:(u*c,-u*si); A,B=at(-440),at(430); i0,i1=near(A[0]-130,A[1]+190),near(B[0]+150,B[1]+20)
def seg(a,b): n=max(1,round(math.hypot(a[0]-b[0],a[1]-b[1])/24)); return [(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n)]
pt=lambda i:(-(xyz[i][2]-Z0),xyz[i][0]-X0); L=seg(pt(i0),A)+seg(A,B)+seg(B,pt(i1)); road['xyz']=xyz[:i0]+[[round(X0+e,1),round(float(land.H(X0+e,Z0-n)),1),round(Z0-n,1)] for n,e in L]+xyz[i1:]
road['path'][2:3]=[[round(R['tiberias']['lat']+u*c/111000,5),round(R['tiberias']['lon']-u*si/94370,5)] for u in(-440,0,430)]
print('road',i0,i1,len(L),'lowest',min(p[1] for p in road['xyz'][i0:i0+len(L)]))
other=next(r for r in S['roads'] if r['id']=='r_seph_tib'); q=other['xyz'][-1]; e0=min(road['xyz'],key=lambda p:math.hypot(p[0]-q[0],p[2]-q[2])); other['xyz']+=[[round(q[0]+(e0[0]-q[0])*t,1),round(q[1]+(e0[1]-q[1])*t,1),round(q[2]+(e0[2]-q[2])*t,1)] for t in(.5,1)]; other['path'][-1]=[round(31.7781-e0[2]/111000,5),round(35.2354+e0[0]/94370,5)]; print('sepphoris road ends',-(q[2]-Z0),q[0]-X0,'nearest lake road',min(math.hypot(p[0]-q[0],p[2]-q[2]) for p in road['xyz']))
raw=open(O+'sites.json').read(); json.dump(S,open(G+'assets/land/sites.json','w'),ensure_ascii=False,separators=(', ',': ') if '": ' in raw[:300] else (',',':'))
json.dump(P,open('/tmp/p.json','w')); open(G+'src/engine/sites/city-plans.json','w').write('{\n'+',\n'.join(json.dumps(k)+': '+json.dumps(v,ensure_ascii=False) for k,v in P.items())+'\n}\n')

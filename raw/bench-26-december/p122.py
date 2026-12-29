import io
B='/root/lh/v122/src/'
def ed(f,subs):
    s=open(B+f,encoding='utf8').read()
    for a,b in subs:
        assert s.count(a)==1,(f,s.count(a),a[:80]); s=s.replace(a,b)
    open(B+f,'w',encoding='utf8').write(s); print(f,len(s.encode()))
ed('game/start.js',[(" if(location.hash==='#jug'){"," if(location.hash==='#mansion'){chooseTime(565);visit(15)}\n if(location.hash==='#jug'){")])
ed('city/houses.js',[
("lane = (q) => Math.abs(Math.abs(q[0] + 55) - 13.4) < 0.1; // lone","row = (q) => q[2] > 6 && q[2] < 11.3 && (q[1] < -325 && q[1] > -368 && Math.abs(q[0] + 55) < 11.6 ? -55 : Math.abs(q[0] + 691) < 6 && Math.abs(q[1] + 182.4) < 1 ? -691 : 0), /* row: the shops of the upper street and the pair on the side passage; gives the x of their street */ lane = (q) => Math.abs(Math.abs(q[0] + 55) - 13.4) < 0.1 || !!row(q); // lone"),
("b[0] - OUT < x1 && b[2]","b[0] - OUT - (row(b[5]) ? 1.6 : 0) < x1 && b[2]"),
("    const great = (x, y, z)","""    const shopfront = (L, id, x, y, z) => L.some((b) => { const road = b[5][4] === 'house' && row(b[5]); if (!road || !(z > b[1] - 0.15 && z < b[3] + 0.15) || y < height(road, z) + 0.12) return false; const s = Math.sign(road - b[5][0]), f = s > 0 ? b[2] : b[0], o = (x - f) * s; // the old fronts, with their portals and pergolas
      if (o < -(b[2] - b[0]) - 0.3 || road !== -55) return false; if (s < 0) return o < 2.4; return o < 0.02 || o < 1.8 && y > height(road, z) + 4.2 || o < 1 && (id !== 5 && OLD.has(id) || id === 28 || id === 5 && !(z > -343 && z < -338 && y < b[4] + 2)); }); // west: the stalls and their cloth stay
    const great = (x, y, z)"""),
("{ if (!OLD.has(id)) continue; const P = b.pos, keep = []; for (let i = 0; i < P.length; i += 9) if (!within(L, (P[i] + P[i + 3] + P[i + 6]) / 3, (P[i + 1] + P[i + 4] + P[i + 7]) / 3, (P[i + 2] + P[i + 5] + P[i + 8]) / 3)) keep.push(i / 9);","{ const P = b.pos, keep = []; for (let i = 0; i < P.length; i += 9) { const x = (P[i] + P[i + 3] + P[i + 6]) / 3, y = (P[i + 1] + P[i + 4] + P[i + 7]) / 3, z = (P[i + 2] + P[i + 5] + P[i + 8]) / 3; if (!(OLD.has(id) && within(L, x, y, z)) && !shopfront(L, id, x, y, z)) keep.push(i / 9); }"),
("const L = blocks(); if (gridN","const L = blocks(); if (z > -369 && z < -324 && x > -70 && x < -38 && shopfront(L, 2, x, y, z)) return true; if (gridN"),
("      const sq = new Map(), doors = [];","      for (const s of solids) if (s[0] > -53.2 && s[2] < -51 && s[2] - s[0] < 0.2 && s[1] > -372 && s[3] < -325) s[4] = s[5] = -999; // the posts of the old pergolas\n      const sq = new Map(), doors = [];"),
("face = lane(q), one = lone(q)","face = lane(q), road = row(q) || -55, own = road === -55 && cx < -60 && !!row(q), one = lone(q)"),
("Math.round(run / 11)","Math.round(run / (row(q) ? 9 : 11))"),
("face ? [cx < -55 ? 1 : -1]","face ? [cx < road ? 1 : -1]"),
("shop: face ? 0.55","shop: own ? 0 : face ? 0.55"),
])
ed('shared/sail.js',[("  const want = go ? deltaTurn(b.h, yaw + Math.atan2(a, f)) : 0, astern = go && Math.abs(want) > 2.5 && b.v < 0.6;",
"""  const ahead = go && f > 0 && Math.abs(Math.atan2(a, f)) < 0.125; b.course = !ahead ? null : b.course == null || drag || turnBy || !autoLook ? yaw : b.course; // straight on: the way the player looked, for the camera itself goes back behind the boat
  const want = go ? deltaTurn(b.h, ahead ? b.course : yaw + Math.atan2(a, f)) : 0, astern = go && f < 0 && Math.abs(want) > 2.5 && b.v < 0.6;""")])
ed('shared/sail.js',[("{ if (o.root) hide(o); continue; } show(o, dt); crew(o, d < 70 && !(window.__room && window.__room.on)); }","{ if (o.root) hide(o); continue; } crew(o, d < 70 && !(window.__room && window.__room.on)); show(o, dt); } // the men first: show() gives them their place")])
ed('people/human.js',[
("this.head = isFemale ? 'f0' : isHero ? 'm0' : 'm1';","this.head = isFemale ? 'f0' : isHero ? 'm0' : 'm1'; this.headMat.map = tex(this.head); // from the start: a shader made without a picture keeps the face white"),
("if (head !== this.head || !this.headMat.map) { this.head = head;","if (head !== this.head || !this.fitted) { this.fitted = true; this.head = head;"),
("this.px === null || Math.hypot(x - this.px, z - this.pz) > 2)","this.px === null || !(Math.hypot(x - this.px, z - this.pz) <= 2))")])
import json,hashlib
p='/root/lh/v122/store.json'; d=json.load(open(p))
for k,i,h in [('lime','6ec7b8f65c2e79e009915bbac398dfa4','5ce213f5d6a9468469786938e36275b658e021d833d34ac9ea87c151ddc1696a'),('bas','acfc521f0270b1feac83abbb0b138a27','64788d258a6cce65f7949ff5546e2f507e360c51761dcf7901ff1f7064242f9f'),('mud','57cdafafad5266cfdd75ce21e03278f0','c570cc48f263ab643bee92113026ba5b4228b3d48053f8fb7fcfda2ef962c3f7'),('city','765541ec824733b09e9dd000db4804e6','c2ed1ac85a1adf025b57d9e5ae3f9cb70c66db2026a120e324f38fe5fe819806')]:
    d['town/'+k+'.txt']={'id':i,'sha256':h}
open(p,'w').write(json.dumps(d,indent=1)); print('store',len(open(p,'rb').read()))
s=open(B+'index.html',encoding='utf8').read(); import re
print(re.findall(r'data-version="?\d+"?',s)); s=s.replace('data-version="121"','data-version="122"'); open(B+'index.html','w',encoding='utf8').write(s)

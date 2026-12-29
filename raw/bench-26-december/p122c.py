B='/root/lh/v122/src/'
def ed(f,subs):
    s=open(B+f,encoding='utf8').read()
    for a,b in subs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(B+f,'w',encoding='utf8').write(s)
ed('engine/sites/hill-fort.js',[
("  function buildHillFort(grp","""  function stair(add, H, x, z, y, dx, dz, w, c) { // steps from a raised floor down to the ground, 20 cm each, wherever the ground meets them
    const ground = (d) => Math.min(...[-0.5, 0, 0.5].map((k) => H(x + dx * d - dz * w * k, z + dz * d + dx * w * k) ?? 1e9)), rot = Math.atan2(-dz, dx); let n = 0;
    while (n < 120 && ground(n * 0.4) < y - 0.2 * n - 0.1) n++; if (!n) return;
    for (let k = 1; k <= n; k++) { const d = (k - 0.5) * 0.4, top = y - 0.2 * k + 0.1, hh = Math.max(0.3, top - ground(d) + 0.4), b = stoneBox(0.42, hh, w); b.userData.box = null; add(b, x + dx * d, top - hh / 2, z + dz * d, c, rot); }
    curFloors.push({ t: 'r', x0: x, z0: z, y0: y, x1: x + dx * n * 0.4, z1: z + dz * n * 0.4, y1: y - 0.2 * n, w });
  }
  function buildHillFort(grp"""),
("const PL = [0.82, 0.76, 0.64], DARK = [0.14, 0.11, 0.08], N = 40, R = [];","""const S = { machaerus: [30, 22, 4], cypros: [22, 16, 2], alexandrium: [24, 18, 2], hyrcania: [24, 20, 4], doq: [12, 10, 2] }[id] || [20, 16, 2], [A, B, towers] = S, h = 5;
    const PL = [0.82, 0.76, 0.64], DARK = [0.14, 0.11, 0.08], N = 40, R = [];"""),
("R.push(Math.max(14, r - 2)); }","const c = Math.cos(a), s = Math.abs(Math.sin(a)), box = Math.min((c < 0 ? A + 17 : A + 7) / Math.max(1e-6, Math.abs(c)), (B + 7) / Math.max(1e-6, s)); R.push(Math.max(box + 2, r - 2)); } // the wall goes round the palace, never through it"),
("const gate = Math.floor(rnd(id.length, 5) * N); let since = 0;","const wide = B - 13.45, out = wide > 1.5 ? [tx - A - 1, tz + B - 6 - wide / 2, Math.min(4, wide)] : [tx - A - 0.6, tz + B + 1, 1.5]; // where one leaves the court\n    const gate = Math.floor(((Math.atan2(out[1] - tz, wide > 1.5 ? -A - 18 : -A) / Math.PI / 2 + 1) % 1) * N); let since = 0; // the gate lies in front of it"),
("""    { const [gx, gz] = pt(gate); for (const s of [-1, 1]) { const a = gate / N * Math.PI * 2 + Math.PI / 2; add(stoneBox(5, 6, 5), gx + Math.cos(a) * 4 * s, (H(gx, gz) ?? top) + 2.8, gz + Math.sin(a) * 4 * s, PL); }
    }""","""    const [ga, gb] = [pt(gate), pt(gate + 1)], gm = [(ga[0] + gb[0]) / 2, (ga[1] + gb[1]) / 2], gl = Math.hypot(gb[0] - ga[0], gb[1] - ga[1]);
    for (const s of [-1, 1]) { const k = s * (0.5 + 2.2 / gl); add(stoneBox(5, 6, 5), gm[0] + (gb[0] - ga[0]) * k, (H(gm[0], gm[1]) ?? top) + 2.8, gm[1] + (gb[1] - ga[1]) * k, PL, Math.atan2(-(gb[1] - ga[1]), gb[0] - ga[0])); }"""),
("    const S = { machaerus: [30, 22, 4], cypros: [22, 16, 2], alexandrium: [24, 18, 2], hyrcania: [24, 20, 4], doq: [12, 10, 2] }[id] || [20, 16, 2];\n    const [A, B, towers] = S, h = 5;\n",""),
("    curFloors.push({ t: 'q', x: tx, z: tz, hw: A + 1, hd: B + 1, c: 1, s: 0, y: py + 0.17 });","""    curFloors.push({ t: 'q', x: tx, z: tz, hw: A + 1, hd: B + 1, c: 1, s: 0, y: py + 0.17 });
    { const fl = stoneBox(13.5, 0.3, 15); fl.userData.box = null; add(fl, tx - A - 7.7, py + 0.02, tz, [0.8, 0.74, 0.62]); add(stoneBox(13, 1, 14.6), tx - A - 7.7, py - 0.6, tz, PL); curFloors.push({ t: 'q', x: tx - A - 7.7, z: tz, hw: 6.75, hd: 7.5, c: 1, s: 0, y: py + 0.17 }); } // under the bath
    { const d = Math.hypot(gm[0] - out[0], gm[1] - out[1]), side = wide > 1.5; stair(add, H, out[0], out[1], py + 0.17, side ? (gm[0] - out[0]) / d : 0, side ? (gm[1] - out[1]) / d : 1, out[2], PL); }"""),
("add(new THREE.CylinderGeometry(0.3, 0.34, 4.2, 12), tx - cA + k * cA / 2, py + 2.1, tz + sd * cB, C.lime);","{ add(new THREE.CylinderGeometry(0.3, 0.34, 4.2, 12), tx - cA + k * cA / 2, py + 2.1, tz + sd * cB, C.lime); curCols.push({ t: 'c', x: tx - cA + k * cA / 2, z: tz + sd * cB, r: 0.34 }); }"),
])
ed('engine/sites/hippodrome.js',[
("    curFloors.push({ t: 'q', x: sx, z: cz, hw: 157.5, hd: 42.5, c: 1, s: 0, y: y0 + 0.3 });","""    curFloors.push({ t: 'q', x: sx, z: cz, hw: 157.5, hd: 42.5, c: 1, s: 0, y: y0 + 0.3 });
    const front = add(stoneBox(15, 1.2, 85), cx - 6, y0 - 0.3, cz, SAND); front.userData.soil = true; // between the track and the theatre
    curFloors.push({ t: 'q', x: cx - 6, z: cz, hw: 7.5, hd: 42.5, c: 1, s: 0, y: y0 + 0.3 }, { t: 'd', x: cx + 0.5, z: cz, r: 13.5, y: y0 + 0.3 });
    stair(add, H, sx - 157.5, cz, y0 + 0.3, -1, 0, 11, WALL); // out through the south gate"""),
("add(stoneBox(26, 0.4, 26), cx + 0.5, y0 + 0.05, cz, [0.82, 0.78, 0.7]); orch.geometry.userData.box = null;","add(stoneBox(26, 0.4, 26), cx + 0.5, y0 + 0.12, cz, [0.82, 0.78, 0.7]); orch.geometry.userData.box = null;"),
("cz, C.earth); mound.userData.soil = true;","cz, C.earth); mound.userData.soil = true; curCols.pop(); // one walks on it\n    curFloors.push({ t: 'q', x: mx, z: cz, hw: 39, hd: 39, c: 1, s: 0, y: top }); stair(add, H, mx - 36.8, cz + 39, top, 0, 1, 3, WALL);"),
("add(new THREE.CylinderGeometry(0.4, 0.46, 5.4, 10), mx + u, top + 2.7, cz + v, LIME); // peristyle","{ add(new THREE.CylinderGeometry(0.4, 0.46, 5.4, 10), mx + u, top + 2.7, cz + v, LIME); curCols.push({ t: 'c', x: mx + u, z: cz + v, r: 0.46 }); } // peristyle"),
])
ed('ui/map.js',[
(" const [gx,gz]=landGame(la,lo),trip=++landTrip;window.__arriveName=name;"," let [gx,gz]=landGame(la,lo);const trip=++landTrip;window.__arriveName=name;\n if(name==='מערת המכפלה'){gx-=34;yaw=p.heading=PI/2} // its wall has no gate, so one arrives in front of it"),
])
ed('game/start.js',[("if(s&&window.travelLand){","if(s&&!s.outside_terrain&&window.travelLand){")])

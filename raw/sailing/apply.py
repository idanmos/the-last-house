#!/usr/bin/env python3
# apply.py <game tree> : sailing from the quays. Run after north/towns/apply2.sh (shared/boat.js). Running it twice does no harm; it stops if a place it edits has changed
import sys, os, shutil, json
R = sys.argv[1]; H = os.path.dirname(os.path.realpath(__file__))
def ed(f, *pairs):
    p = R + '/' + f; s = open(p, encoding='utf8').read()
    for a, b in pairs:
        if b in s: continue
        assert s.count(a) == 1, (f, a[:80], s.count(a)); s = s.replace(a, b)
    open(p, 'w', encoding='utf8').write(s)
for f in ('shared/sail.js', 'content/berths.js'):
    if os.path.exists(H + '/src/' + f): shutil.copy(H + '/src/' + f, R + '/src/' + f)
ed('src/shared/boat.js',
   ("    window.__boat.floor = 0.12;", "    window.__boat.part = (THREE, i) => geos['part' + i] ||= build(THREE, [DATA[i]]); // for sail.js: 0 hull, 1 rigging and nets, 2 oars out, 3 furled sail, 4 oars laid in, 5 open sail\n    window.__boat.placed = []; // every boat put down by at(): [x, z, heading, length, width]\n    window.__boat.floor = 0.12;"),
   ("window.__boat.afloat(x, z, angle) ? window.__boat(THREE, sail).map(", "window.__boat.afloat(x, z, angle) ? (window.__boat.placed.push([x, z, Math.PI / 2 - angle, 8.4, 2.3]), window.__boat(THREE, sail)).map("))
ed('src/engine/sites/city-plan.js', ("        for (let t = len - 7, k = 0; t > 7 && k < 4; t -= 11)", "        { const [x, , z] = V(len / 2, w / 2 + 2.3, 0), A = V(0, 0, 0), B = V(len, 0, 0); window.__boat.placed.push([x, z, Math.atan2(B[0] - A[0], A[2] - B[2]), len, 4.4]); } // no boat goes through the rubble\n        for (let t = len - 7, k = 0; t > 7 && k < 4; t -= 11)"))
ed('src/core/motion.js', (" if(p.fall)return; // knocked down in a fight\n", " if(p.fall)return; // knocked down in a fight\n if(window.__sail?.aboard&&__sail.move(dt)){sounds(false,false,dt);return} // shared/sail.js\n"),
   ("home=first?-.009:p.riding?", "home=first?-.009:window.__sail?.aboard?-.13:p.riding?"))
ed('src/game/camera.js', ("return valid(x,z,y-.37,.14)&&y>=height(x,z,p.y)+.16}", "return window.__sail?.boats.size?__sail.open(x,z,y):valid(x,z,y-.37,.14)&&y>=height(x,z,p.y)+.16}"))
ed('src/game/input.js', ("p.riding?2.82:2.12,8)", "p.riding?2.82:2.12,window.__sail?.aboard?18:8)"))
ed('src/people/neighbours.js', (" if(n.combat==='gone')return false;\n", " if(n.combat==='gone')return false;\n if(n.combat==='boat')return true; // the men at the oars\n"))
ed('src/story/journey.js', (" $('ride').hidden=footOnly(p.x,p.z);", " $('ride').hidden=footOnly(p.x,p.z)||!!window.__sail?.aboard;"))
ed('src/sound/ambience.js', ("const nearWater=current===24", "const nearWater=!!window.__sail?.aboard||current===24"))
ed('src/game/save-and-settings.js', ("window.__room.out : { x: p.x", "window.__room.out : window.__sail && window.__sail.aboard ? { x: window.__sail.shore[0], y: window.__sail.shore[1], z: window.__sail.shore[2] } : { x: p.x"),
   ("num(s.pos.x, -60000, 60000)", "num(s.pos.x, -60000, 160000)"), ("num(s.pos.y, -500, 2000)", "num(s.pos.y, -1500, 2000)")) # the north lies 80 to 135 km up the x axis, and the lakes 950 to 1130 m below the Temple: places there were never kept
ed('src/people/human.js', ("}[h.act] || 0, sway =", "}[h.act] || h.lean || 0, sway ="),
   ("    else if (h.act === 'rest') hands(", "    else if (h.act === 'row') hands(0.2, h.up - y, -h.far, -0.2, h.up - y, -h.far, 1.1); // sail.js moves the oars and says where the handles are\n    else if (h.act === 'helm') hands(0.17, 0.1, -0.32, -0.62, 0.24, 0.24, 0.9); // one hand on the knee, one on the steering oar\n    else if (h.act === 'rest') hands("))
ed('src/game/start.js', ("  else if(at){let n=0;const go", "  else if(/^sail-/.test(at))window.__sail?.go(at.slice(5));\n  else if(at){let n=0;const go"))
ed('src/index.html', ("/^(caravan|market|huldah|pools)$/.test(h)", "/^(caravan|market|huldah|pools|sail-[a-z]+)$/.test(h)"))
ed('src/land/country.js', ("  const g = new THREE.PlaneGeometry(1, 1), P = g.attributes.position, [ax, az]", "  const g = new THREE.BufferGeometry(), [ax, az]"),
   ("  [[ax, az, u0, 0], [ax, bz, 1, 0], [bx, az, u0, 1], [bx, bz, 1, 1]].forEach(([x, z, u, v], i) => { P.setXYZ(i, x - mx, 0, z - mz); g.attributes.uv.setXY(i, u, v); }); g.computeBoundingSphere();",
    """  // The sheet is 70 to 85 km long. Drawn as two triangles its height came out wrong by up to a metre near the eye, a little different from every side, so it is cut finer round the player.
  const cuts = [-20000, -3000, -400, -50, 0, 50, 400, 3000, 20000], N = cuts.length + 2, P = new THREE.BufferAttribute(new Float32Array(N * N * 3), 3), V = new THREE.BufferAttribute(new Float32Array(N * N * 2), 2), ix = []; g.setAttribute('position', P); g.setAttribute('uv', V);
  for (let i = 1; i < N; i++) for (let j = 1; j < N; j++) { const a = (i - 1) * N + j - 1; ix.push(a, a + 1, a + N, a + N, a + 1, a + N + 1); } g.setIndex(ix); let cx = NaN, cz = NaN;
  const lay = (x, z) => { if (Math.hypot(x - cx, z - cz) < 25) return; cx = x; cz = z; const line = (a, b, c) => [a, ...cuts.map((d) => Math.min(Math.max(a, b), Math.max(Math.min(a, b), c + d))).sort((q, r) => (a < b ? q - r : r - q)), b], X = line(ax, bx, x), Z = line(az, bz, z);
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const k = i * N + j; P.setXYZ(k, X[i] - mx, 0, Z[j] - mz); V.setXY(k, u0 + (1 - u0) * (Z[j] - az) / (bz - az), (X[i] - ax) / (bx - ax)); } P.needsUpdate = V.needsUpdate = true; }; lay(ax, az);"""),
   ("sheet.position.set(mx, Y, mz);", "sheet.userData.lay = lay; sheet.position.set(mx, Y, mz);"),
   ("if (sea) sea.visible = moab.visible = on;", "if (sea) sea.visible = moab.visible = on; if (on && sea) sea.userData.lay(player.x, player.z);"),
   ("if (w.sheet) w.sheet.visible = see;", "if (w.sheet) w.sheet.visible = see; if (see && w.sheet) w.sheet.userData.lay(player.x, player.z);"))
p = R + '/src/content/english.json'; J = json.load(open(p, encoding='utf8')); J.update({
  'הפלגה בסירה': 'Sail in the boat', 'ירידה לחוף': 'Go ashore', 'קודם יורדים לחוף.': 'Go ashore first.', 'שבת היום. בשבת הסירות נשארות קשורות.': 'Today is the Sabbath. On the Sabbath the boats stay tied up.',
  'הפלגה · קדימה כדי לצאת, לצדדים כדי לפנות. כשהרוח נושבת מאחור נפתח המפרש.': 'Sailing · forward to set out, sideways to turn. With the wind behind you the sail opens.'}); open(p, 'w', encoding='utf8').write(json.dumps(J, indent=1, ensure_ascii=False) + '\n')
p = R + '/files.json'; J = json.load(open(p)); J['files']['sail.js'] = 'content/berths.js'; json.dump(J, open(p, 'w'), indent=1, ensure_ascii=False); open(p, 'a').write('\n')
ed('src/index.html', ('<script src="play.js', '<script src="sail.js?v=1" defer></script>\n<script src="play.js'))

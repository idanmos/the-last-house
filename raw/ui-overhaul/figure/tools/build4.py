import re
V='/mnt/project-files/game-source/v109/'
J=open('/mnt/project-files/game-live/v109/judean.js').read(); s=open(V+'ui2.js').read(); c=open(V+'ui2.css').read(); en=open('/mnt/project-files/game-live/v109/lang_en.js').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)

# every place of the city, not only the ten painted ribbons
r("    for (const [n, la, lo, rank] of landPlaces) {\n      const [x, z] = ll2w(la, lo), J",
"""    const painted = new Set(RB.map((b) => siteOf(b[3])));
    sites.forEach((q, i) => {
      if (painted.has(i) || !inPaint(q[1], q[2])) return;
      const a = q[0].split(' · ')[0], [x, z] = pins[a] = art2w(...g2art(q[1], q[2]));
      addRibbon(a, '', 'spot', x, z, 4, () => pick(citySite(i, a)), () => city);
    });
    for (const [n, la, lo, rank] of landPlaces) {
      const [x, z] = ll2w(la, lo), J""")
# names of the city's places give way to the painted ribbons; the chosen one always shows
r("for (const r of [...ribbons].sort((a, b) => b.prio - a.prio)) {","const chosen = (r) => (!!(sel || T) && __src(r.b).startsWith((sel || T).name) ? 20 : 0);\n    for (const r of [...ribbons].sort((a, b) => b.prio + chosen(b) - a.prio - chosen(a))) {")
r("r.b.classList.toggle('on', !!(sel || T) && __src(r.b).startsWith((sel || T).name));","r.b.classList.toggle('on', !!chosen(r));")
s=s.replace("K_CITY() * 1.8","K_CITY() * 2.4")

# the figure
r("const here = el('div', 'jHere', '<i></i><b>אתם כאן</b>'), aim","const here = el('div', 'jHere', '<i></i><button aria-label=\"הדמות שלכם\"></button><b>אתם כאן</b>'), drop = el('div', 'jDrop'), aim")
r("labels.append(aim, here);","labels.append(drop, aim, here); drop.hidden = true;")
r("""    const [px, py] = toScreen(hx, hz); here.style.transform = `translate(${px}px,${py}px)`; here.hidden = !!flying;
    here.classList.toggle('up', py >""","""    // on the city painting the player is a small figure; when his spot is out of view he waits at the edge of it
    let [px, py] = toScreen(hx, hz); const foot = $id('jCard').getBoundingClientRect(), low = foot.top + (parseFloat(getComputedStyle($id('jCard')).paddingTop) || 0) - view.getBoundingClientRect().top;
    const away = city && (px < 24 || px > W - 24 || py < 130 || py > low); if (away) { px = Math.max(84, Math.min(W - 40, px)); py = Math.max(140, Math.min(low - 26, py)); }
    if (held) [px, py] = held.at; stood = [px, py]; here.style.transform = `translate(${px}px,${py}px)`; here.hidden = !!flying; here.classList.toggle('man', city); here.classList.toggle('held', !!held); here.classList.toggle('away', away);
    drop.hidden = !(held && held.to); if (!drop.hidden) { const [dx, dy] = toScreen(...spot(held.to[0], held.to[1])); drop.style.transform = `translate(${dx}px,${dy}px)`; }
    here.classList.toggle('up', py >""")
r("  let markR = 60;\n","""  let markR = 60;

  // ---------- Placing the player: drag the figure to any spot of the city, or tap the spot ----------
  let held = null, grid = null, stood = [0, 0]; // stood: where the figure is drawn now
  const noStand = (x, z) => innerBounds(x, z) || (x < -879 && x > -928 && Math.abs(z - roadZ) < 34) || (x > 221 && x < 270 && z > 41 && z < 95); // the priests' court and the pools
  const free = (x, z) => !noStand(x, z) && valid(x, z, height(x, z), .45);
  // Is there room to walk from here? A spot shut in a yard or on a roof is no good.
  const roomy = (x0, z0) => {
    const seen = new Set(['0,0']), q = [[0, 0, height(x0, z0)]];
    for (let h = 0; h < q.length && q.length < 400; h++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const i = q[h][0] + a, j = q[h][1] + b, key = i + ',' + j; if (seen.has(key)) continue; seen.add(key);
      const x = x0 + i * 1.2, z = z0 + j * 1.2, y = height(x, z, q[h][2]); if (Math.abs(y - q[h][2]) <= .8 && valid(x, z, y, .45)) q.push([i, j, y]);
    }
    return q.length >= 400;
  };
  // The free spot painted nearest to a point of the art: first on a 12 m grid, then every 3 m around the best ones.
  const standAt = (u, v) => {
    if (!grid) { grid = []; for (let x = -930; x < 320; x += 12) for (let z = -970; z < 760; z += 12) if (!(x < -538 && z < -318)) grid.push([x, z, ...g2art(x, z)]); }
    const d = (g) => (g[2] - u) ** 2 + (g[3] - v) ** 2, near = grid.map((g) => [d(g), g]).sort((a, b) => a[0] - b[0]).slice(0, 12), fine = [];
    for (const [, g] of near) for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const x = g[0] + i * 3, z = g[1] + j * 3; if (free(x, z)) fine.push([x, z, ...g2art(x, z)]); }
    fine.sort((a, b) => d(a) - d(b)); return fine.slice(0, 40).find((f) => Math.sqrt(d(f)) * AS * k < 90 && roomy(f[0], f[1])) || null; // not far from the finger
  };
  const nearName = (x, z) => 'ליד ' + sites[locationAt(x, z)][0].split(' · ')[0];
  const settle = (x, z) => { // walls stream in after the arrival: step to the nearest spot with room to walk
    for (let r = 0; r <= 60; r += 2) for (let a = 0; a < (r ? 16 : 1); a++) { const X = x + r * Math.sin(a * Math.PI / 8), Z = z + r * Math.cos(a * Math.PI / 8); if (free(X, Z) && roomy(X, Z)) return [X, Z]; }
    return [x, z];
  };
  const placeAt = (x, z) => {
    triggerTravelFade(nearName(x, z)); endThread(); cancelRelay(); stopScan(); sealTarget = ''; stopTour(); resetMotion(); dismount(false); endChat();
    running = false; $id('run').classList.remove('on'); p.pace = p.gait = p.phase = 0; pitch = .05; distance = 4.45; if (first) changeView(false);
    const stand = () => { [p.x, p.z] = settle(p.x, p.z); p.y = height(p.x, p.z); at = [p.x, p.z];
      // look down the longest open way, with room for the camera behind, rather towards the Temple
      const home = Math.atan2(-p.x, p.z) , look = (a) => clearRun(a, 30) + Math.min(3, clearRun(a + Math.PI, 3)) * 4 + 5 * Math.cos(a - home); let best = home;
      for (let i = 1; i < 24; i++) { const a = home + i * Math.PI / 12; if (look(a) > look(best)) best = a; } yaw = p.heading = best; }; let at;
    p.x = x; p.z = z; stand(); for (const ms of [1500, 4000, 9000, 15000]) setTimeout(() => { if (p.x === at[0] && p.z === at[1] && !p.riding && !(free(...at) && roomy(...at))) stand(); }, ms);
    if (panel.open) panel.close(); updatePlace(); paintHUD();
  };
  const toArt = (sx, sy) => [((sx - vw() / 2) / k + cx - AX) / AS, ((sy - vh() / 2) / k + cz - AZ) / AS];
  const man = here.querySelector('button');
  man.addEventListener('pointerdown', (e) => {
    if (!city || flying) return; e.stopPropagation(); e.preventDefault(); man.setPointerCapture(e.pointerId);
    held = { id: e.pointerId, from: [e.clientX, e.clientY], lift: e.pointerType === 'mouse' ? -34 : 26, at: stood, to: null }; held.p = held.from; carry(); // his feet stay above the finger, or he hangs from the mouse
  });
  const carry = () => { // runs while he is held; near an edge the map moves along
    if (!held || view.hidden) return; const b = view.getBoundingClientRect(), x = held.p[0] - b.left, y = held.p[1] - b.top;
    if (!held.moved && Math.hypot(held.p[0] - held.from[0], held.p[1] - held.from[1]) < 8) { return void requestAnimationFrame(carry); }
    held.moved = true; const e = 56, pan = (v, a, z) => (v < a ? v - a : v > z ? v - z : 0) / 6; cx += pan(x, e, vw() - e) / k; cz += pan(y, e + 60, vh() - e - 40) / k; clampView();
    const fx = x, fy = y - held.lift; held.at = [fx, fy]; const s = [Math.round(fx), Math.round(fy), Math.round(cx), Math.round(cz)].join();
    if (s !== held.s) {
      held.s = s; const [u, v] = toArt(fx, fy), tabs = $id('jTabs').getBoundingClientRect().bottom - b.top;
      const f = fy > tabs && fy < vh() && u > 0 && u < ART[0] && v > 0 && v < ART[1] ? standAt(u, v) : null; held.to = f;
      window.jSelect({ name: held.to ? nearName(held.to[0], held.to[1]) : 'אי אפשר לעמוד כאן', note: held.to ? 'שחררו כדי לעמוד כאן.' : 'שחררו כדי לבטל.' }); draw();
    }
    requestAnimationFrame(carry);
  };
  man.addEventListener('pointermove', (e) => { if (held && e.pointerId === held.id) { held.p = [e.clientX, e.clientY]; } });
  const letGo = (e) => { if (!held || e.pointerId !== held.id) return; const { to, moved } = held; held = null; if (moved && to && e.type === 'pointerup') return placeAt(to[0], to[1]); sel = null; window.jSelect.rest(); draw(); };
  man.addEventListener('pointerup', letGo); man.addEventListener('pointercancel', letGo);
  const tapSpot = (e) => {
    const b = cv.getBoundingClientRect(), f = standAt(...toArt(e.clientX - b.left, e.clientY - b.top)); if (!f) return false;
    pick({ name: nearName(f[0], f[1]), at: [f[0], f[1]], free: true, ll: gone(f[0], f[1]), note: 'נקודה שבחרתם במפה.', goText: 'לעמוד כאן', go: () => placeAt(f[0], f[1]) }); return true;
  };
""")
# a tap on the painting chooses that spot; on the land it lets go of the chosen place
r("{ const s = window.jSelect.rest; if (sel && s) {","{ const s = window.jSelect.rest; if (city && $id('destinations').hidden && tapSpot(e)); else if (sel && s) {")
r("aim.hidden = flying || !goal","aim.hidden = !!held || flying || !goal")
r("if (goal && !flying) {","if (goal && !flying && !held) {")
r("if (!on) return;\n    if (!built)","if (!on) return; held = null;\n    if (!built)")
r("sel = null; window.jSelect.rest(); city = inPaint(p.x, p.z); flights++; flying = 0; tag(); listPlaces();","sel = null; city = inPaint(p.x, p.z); flights++; flying = 0; tag(); window.jSelect.rest(); listPlaces();")
r("cx = x1; cz = z1; tag(); draw(); };","cx = x1; cz = z1; tag(); if (!sel) window.jSelect.rest(); draw(); };")
s=s.replace(", free: true, ll: gone",", ll: gone")
open('w/ui2.js','w').write(s)

peg=open('peg.b64').read()
a="#jWorld .jHere.up b{top:-38px}"; assert c.count(a)==1
c=c.replace(a,a+"""
/* the player's figure on the city painting (a picture of the game's own character): drag it to a place */
#jWorld .jHere{z-index:4;--man:clamp(58px,10.5vh,86px)}
#jWorld .jHere button{display:none;position:absolute;box-sizing:content-box;width:calc(var(--man)*.375);height:var(--man);left:calc(var(--man)*-.1875 - 12px);top:calc(var(--man)*-.96 - 8px);padding:8px 12px;border:0;cursor:grab;pointer-events:auto;touch-action:none;transform-origin:50% 12%;transition:transform .16s;
 background:url(data:image/webp;base64,"""+peg+""") center/auto var(--man) no-repeat;filter:drop-shadow(0 0 1px #1d1711) drop-shadow(0 0 1px #1d1711) drop-shadow(0 4px 4px rgba(20,12,5,.55))}
#jWorld .jHere.man button{display:block}
#jWorld .jHere.man i{width:26px;height:12px;left:-13px;top:-6px;border-width:2px;background:rgba(38,75,115,.55)}
#jWorld .jHere.man i:after{inset:-7px -12px}
#jWorld .jHere.man b{top:9px}#jWorld .jHere.man.up b{top:calc(var(--man)*-.96 - 24px)}
#jWorld .jHere.held button{cursor:grabbing;transform:scale(1.22) rotate(-7deg)}
#jWorld .jHere.held i,#jWorld .jHere.held b,#jWorld .jHere.away i,#jWorld .jHere.away b{display:none}
#jWorld .jHere button:focus-visible{outline:2px solid #264B73}
#jWorld .jDrop{position:absolute;left:0;top:0;pointer-events:none;z-index:3}
#jWorld .jDrop[hidden]{display:none}
#jWorld .jDrop:after{content:'';position:absolute;left:-23px;top:-12px;width:46px;height:24px;box-sizing:border-box;border-radius:50%;border:3px solid #fff3d6;background:rgba(38,75,115,.6);box-shadow:0 0 0 2px #264B73,0 2px 8px rgba(0,0,0,.5)}""")
a="#jWorld .rb.land.capital{"; assert c.count(a)==1
c=c.replace(a,"""#jWorld .rb.spot{padding:6px 8px 0;font-size:14.5px;text-shadow:0 0 3px #f3e6c8,0 0 5px #f3e6c8,0 0 8px #f3e6c8,0 0 8px #f3e6c8}
#jWorld .rb.spot:after{content:'';width:9px;height:9px;margin-top:2px;box-sizing:border-box;border-radius:50%;background:#8E2F2A;border:1.5px solid #fff3d6;box-shadow:0 1px 2px rgba(0,0,0,.5)}
#jWorld .rb.spot.on{color:#1d4a7c}#jWorld .rb.spot.on:after{background:#264B73}
"""+a)
open('w/ui2.css','w').write(c)
a="'הקישו על מקום במפה כדי לרכוב אליו או לסמן מסלול.'"; assert J.count(a)==1
open('w/judean.js','w').write(J.replace(a,"document.querySelector('#jWorld.city') ? 'גררו את הדמות לכל מקום בעיר, או הקישו על מקום במפה.' : "+a))
import json
new={"עיר דוד":"City of David","לשכת הגזית":"Chamber of Hewn Stone","שער המים":"Water Gate","ברכת ישראל":"Pool of Israel","בית זיתא":"Beth Zetha","החומה הרחבה":"The Broad Wall","מעיין הגיחון":"Gihon Spring","גת שמנים":"Gethsemane","עין רוגל":"En Rogel","ארמון החשמונאים":"Hasmonean Palace","שוק העצים":"The timber market","ליד":"Near","גררו את הדמות לכל מקום בעיר, או הקישו על מקום במפה.":"Drag the figure to any spot in the city, or tap a place on the map.","אי אפשר לעמוד כאן":"You cannot stand here","שחררו כדי לעמוד כאן.":"Let go to stand here.","שחררו כדי לבטל.":"Let go to cancel.","נקודה שבחרתם במפה.":"A spot you chose on the map.","לעמוד כאן":"Stand here","הדמות שלכם":"Your character"}
a="window.__EN={"; assert en.count(a)==1
open('w/lang_en.js','w').write(en.replace(a,a+json.dumps(new,ensure_ascii=False)[1:-1]+","))

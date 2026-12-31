'use strict';
// Makeover v3: title screen, sorted settings, parchment pages and the illustrated city map.
// Runs after street.js and judean.js; it only moves existing controls, so their handlers stay as they are.
(() => {
  const $id = (id) => document.getElementById(id);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  // ---------- Settings: one card per subject ----------
  const opt = $id('options');
  const sec = (title, cls = '') => { const s = el('div', 'jStone ' + cls, `<div class="jSecT">${title}</div>`); return s; };
  const move = (box, ...ids) => { for (const id of ids) { const e = typeof id === 'string' ? $id(id) : id; if (e) box.append(e); } };
  const row = (...ids) => { const r = el('div', 'jTiles'); move(r, ...ids); return r; };
  const sRole = sec('הדמות שלך'), sWalk = sec('מסעות וסיורים בעיר'), sRide = sec('רכיבה'), sTemple = sec('במקדש'),
    sView = sec('מצלמה ותצוגה'), sSound = sec('צליל'), sCal = sec('לוח השנה · שנת 66'), sHelp = sec('עזרה, שחזור ומקורות', 'jWide jHelp');
  move(sRole, 'roles', 'identity', 'access');
  sWalk.append($id('travelMenu'), $id('westWalk'), row('roofWalk', 'fountainWalk', 'toTemple', 'pilgrimWalk', 'houseWalk', 'northWalk', 'alleyWalk', 'home', 'openMap', 'questMenu'));
  sRide.append($id('guidedRide'), row('vineRide', 'meetHorse', 'riderStart', 'lookHorse', 'diary'), $id('livery')?.closest('label') || el('i'));
  sTemple.append($id('facade'), row('olivet'), $id('comparison') || el('i'));
  const produce = opt.querySelector('[data-spot=produce]'); if (produce) sTemple.querySelector('.jTiles').prepend(produce);
  move(sView, $id('cameraSelect')?.closest('label'), $id('quality')?.closest('label'), $id('sensitivity')?.closest('label'), 'compatInfo', 'streamInfo', $id('showFPS')?.closest('label'));
  move(sSound, 'volume', 'musicStatus', $id('score')?.closest('label'), $id('foley')?.closest('label'));
  move(sCal, $id('calMonth')?.closest('label'), $id('calDay')?.closest('label'), 'calLabel', $id('season')?.closest('label'), $id('festival')?.closest('label'));
  // whatever is left (help lines, details with sources) goes to the help card
  for (const n of [...opt.children]) if (!n.classList.contains('sub')) sHelp.append(n);
  for (const r of sHelp.querySelectorAll('.menurow')) if (!r.children.length) r.remove();
  for (const r of [...opt.querySelectorAll('.menurow')]) if (!r.children.length) r.remove();
  opt.append(sRole, sWalk, sRide, sTemple, sView, sSound, sCal, sHelp);
  opt.classList.add('jSorted');
  // the comparison block is moved around by openPanel; keep it in the temple card when settings open
  const comp = $id('comparison');

  // ---------- Parchment pages ----------
  for (const id of ['information', 'quests', 'journal']) $id(id).classList.add('jParch');
  const head = el('div', 'jPlaceHead', '<b></b><small></small>');
  $id('information').prepend(head);

  // ---------- One map: the whole land at a fixed scale, dragged around; the illustrated city at Jerusalem ----------
  // World units are metres from the Temple Mount: x east, z south (as land/meta.json). The land sheet is ui/map_land.webp,
  // rendered from the real relief at 50 m a pixel over 34.70–35.62 E, 31.22–32.55 N.
  const LAND = { x0: (34.70 - 35.2354) * 94370, z0: -(32.55 - 31.7781) * 111000, mpp: 50, w: 1736 * 50, h: 2952 * 50 };
  // Close up, 512 px tiles at 25 m a pixel (ui/land/tx_ty.webp, 7×12) are drawn over the overview as they load.
  const TILE = 512 * 25, tiles = new Map();
  const tile = (tx, ty) => {
    const key = tx + '_' + ty; let t = tiles.get(key);
    if (!t) { t = new Image(); t.onload = () => draw(); t.onerror = () => { tiles.delete(key); console.warn('picture not loaded', 'ui/land/' + key); window.__faults?.note('picture not loaded: ui/land/' + key + '.webp'); }; t.src = 'ui/land/' + key + '.webp?v=88'; tiles.set(key, t); if (tiles.size > 48) tiles.delete(tiles.keys().next().value); }
    else { tiles.delete(key); tiles.set(key, t); } // most recently used last
    return t;
  };
  const ll2w = (la, lo) => [(lo - 35.2354) * 94370, -(la - 31.7781) * 111000];
  const g2w = (gx, gz) => [gz - 25, 6 - gx]; // game (x north, z east) -> world
  // The city art (1809×1072) is placed by two points: the Temple and the Pool of Siloam.
  const ART = [1809, 1072], A1 = [1463, 266], A2 = [1308, 1068], W2 = ll2w(31.7706, 35.2353);
  const AS = Math.hypot(...W2) / Math.hypot(A2[0] - A1[0], A2[1] - A1[1]);
  const art2w = (u, v) => [AS * (u - A1[0]), AS * (v - A1[1])];
  // The art is a painting, not a survey: these points tie the game's ground (x north, z east) to the spot painted for it.
  const TIES = [[0, -11, 1463, 234], [-48, 104, 1590, 330], [-251, 76, 1490, 415], [-312, -56, 1372, 500], [-506, -161, 1330, 650], [-693, -164, 1205, 820], [-876, -164, 1265, 1040],
    [136, -78, 1040, 250], [-55, -272, 1235, 330], [-55, -356, 1010, 480], [-55, -418, 800, 500], [-181, -869, 560, 690], [-44, 333, 1735, 560], [0, 744, 1800, 420], [245, 44, 1410, 130], [261, -294, 900, 180], [-859, -155, 1150, 1000], [0, -950, 390, 520], [-1000, -500, 620, 1010]];
  const flat = (x, z) => [1332.8 - .0132 * x + .9582 * z, 363 - .6682 * x - .0933 * z];
  const g2art = (x, z) => {
    const [u, v] = flat(x, z); let du = 0, dv = 0, w = 0;
    for (const [a, b, c, d] of TIES) { const f = flat(a, b), q = 1 / ((x - a) ** 2 + (z - b) ** 2 + 25); du += q * (c - f[0]); dv += q * (d - f[1]); w += q; }
    return [Math.max(20, Math.min(ART[0] - 20, u + du / w)), Math.max(60, Math.min(ART[1] - 20, v + dv / w))];
  };
  // Where a spot of the game stands on the sheet: on the painting when the city is open, by its true place on the land.
  const spot = (x, z) => (city ? art2w(...g2art(x, z)) : g2w(x, z));
  // The empty ribbons painted on the art: name, centre in art pixels, the street.js place it opens.
  const RB = [['הר הבית', 1368, 92, 'הר הבית'], ['מצודת אנטוניה', 728, 235, 'מצודת אנטוניה'], ['הבית האחרון|סיפור ראשי', 377, 383, '#story'], ['העיר העליונה', 744, 521, 'העיר העליונה'], ['אורוות', 1145, 391, '#horse'],
    ['מסתור', 1030, 478, 'בית בעיר העליונה'], ['העיר התחתונה', 1098, 733, 'גיא הטירופיאון'], ['נחל קדרון', 1655, 757, 'נחל קדרון'], ['בריכת השילוח', 1500, 966, 'הבריכות בדרום העיר'], ['גיא בן הינום', 480, 1032, 'גיא בן הינום']];
  const siteOf = (k) => sites.findIndex((s) => s[0] === k || s[0].startsWith(k));

  const view = el('div', '', '<canvas></canvas><div class="labels"></div><i class="shade"></i>');
  view.id = 'jWorld'; view.hidden = true; $id('mapFrame').append(view);
  const cv = view.querySelector('canvas'), cx2 = cv.getContext('2d'), labels = view.querySelector('.labels');
  const calmly = (f) => { const go = () => ($id('load')?.hidden && !window.__arriving) || panel.open ? f() : setTimeout(go, 400); go(); }; // the sheets of the map wait until the first place stands
  const land = new Image(); land.onload = () => draw(); land.onerror = () => { console.warn('picture not loaded', 'ui/map_land.webp'); window.__faults?.note('picture not loaded: ui/map_land.webp'); }; calmly(() => { land.src = 'ui/map_land.webp?v=107'; });
  // The whole land in 66 CE: a 200 m a pixel sheet over 33.70–37.00 E, 29.30–34.00 N (Copernicus relief, same colours),
  // with the regions, districts, roads, streams and sites of the canaan66 gazetteer drawn on it.
  const WORLD = { x0: (33.70 - 35.2354) * 94370, z0: -(34.00 - 31.7781) * 111000, w: 1557 * 200, h: 2608 * 200 };
  const world = new Image(); world.onload = () => draw(); world.onerror = () => { console.warn('picture not loaded', 'ui/map_world.webp'); window.__faults?.note('picture not loaded: ui/map_world.webp'); }; calmly(() => { world.src = 'ui/map_world.webp'; });
  const COL = { ju: '#b3202f', id: '#c2662a', sa: '#8a5a2b', gl: '#d2453f', gu: '#a93a5e', pe: '#cf5a72', ag: '#6b3fa0', de: '#1f6fa8', ph: '#0f8278', co: '#3d8f4a', na: '#c79a12', ch: '#5d6670' };
  const PPL = { J: 'יהודים', S: 'שומרונים', I: 'אדומים שהתגיירו', G: 'יוונים־סורים', M: 'יהודים ונכרים', N: 'נבטים', R: 'ותיקי לגיונות', P: 'פיניקים', T: 'יטורים וערבים' };
  const TY = { city: 'עיר', town: 'עיירה', village: 'כפר', fort: 'מבצר', palace: 'ארמון', port: 'נמל', sanctuary: 'מקום קדוש', settlement: 'יישוב', estate: 'אחוזה', works: 'מחצבה או מלאכה', station: 'תחנת דרכים', ruin: 'חורבה', battle: 'שדה קרב', water: 'מקור מים', spring: 'מעיין', bath: 'מעיינות חמים', mount: 'הר', monument: 'מבנה', pass: 'מעבר' };
  const CERT = { A: 'זיהוי ודאי', B: 'זיהוי סביר', C: 'זיהוי משוער' };
  let M66 = null;
  const path = (rings, close) => { const p = new Path2D(); for (const r of rings) { r.forEach(([lo, la], i) => { const [x, z] = ll2w(la, lo); i ? p.lineTo(x, z) : p.moveTo(x, z); }); if (close) p.closePath(); } return p; };
  fetch('land66/map66.json?v=88').then((r) => r.json()).then((d) => {
    d.regions.forEach((r) => { r.path = path(r.p, true); });
    d.units.forEach((u) => { u.path = path(u.p, true); });
    d.routes.forEach((r) => { r.path = path(r.l); });
    d.rivers.forEach((r) => { r.path = path(r.l); });
    d.byReg = Object.fromEntries(d.info.map((i) => [i.id, i])); M66 = d; window.__map66 = d;
    if (built) addSites(); draw();
  }).catch((e) => console.warn('map66', e));
  const site66Card = (s) => () => {
    if (!window.jShowCard) return;
    const reg = M66.byReg[(s.unit || '').split('.')[0]];
    window.jShowCard(s.he, s.lat, s.lon, { sub: [TY[s.type] || '', PPL[s.people] || ''].filter(Boolean).join(' · '),
      note: (reg ? reg.he + ', ' + reg.ruler + '. ' : '') + s.note + (s.anc ? ' (' + s.anc + ')' : '') + ' ' + (CERT[s.cert] || '') + (s.src && s.src.length ? '. מקורות: ' + s.src.join('; ') : '') + '.' });
  };
  let sitesAdded = false;
  const addSites = () => {
    if (sitesAdded || !M66) return; sitesAdded = true;
    const near = (la, lo) => allLandPlaces().some(([, a, o]) => Math.hypot((a - la) * 111, (o - lo) * 94.4) < 2.5);
    const minK = [0, 0, 0.006, 0.014, 0.03];
    for (const s of M66.sites) {
      if (near(s.lat, s.lon)) continue;
      const [x, z] = ll2w(s.lat, s.lon), t = s.tier;
      addRibbon(s.he, '', 'land r' + Math.max(0, 3 - t) + ' s66', x, z, 5 - t, site66Card(s), () => !city && k > minK[t]);
    }
  };
  const draw66 = (g, W, H) => {
    if (!M66) return;
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    const fa = Math.max(0, Math.min(1, 1.6 - k * 250)) * 0.07; // region tints fade out close up
    for (const r of M66.regions) {
      const c = COL[r.reg] || '#666';
      if (fa > 0) { g.globalAlpha = fa; g.fillStyle = c; g.fill(r.path); }
      g.globalAlpha = 0.5; g.strokeStyle = c; g.lineWidth = 2.2 / k; g.setLineDash([10 / k, 5 / k]); g.stroke(r.path);
    }
    if (k > 0.009) { g.globalAlpha = Math.min(0.45, (k - 0.009) * 40); g.strokeStyle = '#6b5236'; g.lineWidth = 1 / k; g.setLineDash([2 / k, 4 / k]); for (const u of M66.units) g.stroke(u.path); }
    g.globalAlpha = 0.85; g.setLineDash([]);
    for (const r of M66.rivers) { const per = r.kind === 'r'; g.strokeStyle = per ? '#3f7f92' : '#6d93a0'; g.lineWidth = (per ? 2 : 1.1) / k; g.setLineDash(per ? [] : [5 / k, 3 / k]); g.stroke(r.path); }
    for (const r of M66.routes) { g.strokeStyle = 'rgba(110,47,18,.8)'; g.lineWidth = (r.cert === 'A' ? 2.6 : 2) / k; g.setLineDash(r.cert === 'C' ? [2 / k, 5 / k] : [9 / k, 7 / k]); g.stroke(r.path); }
    g.restore();
    // names of regions, seas and mountains, in screen space
    const dpr = Math.min(2, devicePixelRatio || 1);
    g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
    for (const l of M66.labels) {
      const [sx, sy] = toScreen(...ll2w(l.lat, l.lon)); if (sx < -200 || sx > W + 200 || sy < -50 || sy > H + 50) continue;
      if (l.k === 'reg') { if (k > 0.008) continue; g.globalAlpha = 0.8; g.font = '700 ' + Math.round(Math.max(13, Math.min(22, k * 2600))) + 'px Frank, serif'; g.fillStyle = COL[l.c] || '#5a4630'; }
      else if (l.k === 'sea') { g.globalAlpha = 0.85; g.font = 'italic 600 15px David, serif'; g.fillStyle = '#2f5f6e'; }
      else { if (k < 0.004) continue; g.globalAlpha = 0.75; g.font = 'italic 500 12px David, serif'; g.fillStyle = '#5a4630'; }
      g.lineWidth = 3; g.strokeStyle = 'rgba(240,228,200,.7)'; g.strokeText(l.t, sx, sy); g.fillText(l.t, sx, sy);
    }
    g.restore();
  };
  const art = new Image(); art.src = 'ui/map_city.webp?v=107';
  let mark = null; // Jerusalem on the map of the land: the Temple Mount cut from the city art, with soft edges
  art.onerror = () => { console.warn('picture not loaded', 'ui/map_city.webp'); window.__faults?.note('picture not loaded: ui/map_city.webp'); };
  art.onload = () => {
    mark = document.createElement('canvas'); mark.width = 500; mark.height = 360; const g = mark.getContext('2d');
    g.drawImage(art, 1200, 150, 500, 360, 0, 0, 500, 360); g.globalCompositeOperation = 'destination-in'; g.scale(1, .72);
    const f = g.createRadialGradient(250, 250, 170, 250, 250, 250); f.addColorStop(0, '#000'); f.addColorStop(1, '#0000'); g.fillStyle = f; g.fillRect(0, 0, 500, 500); draw();
  };
  // view: centre (world metres) and k = screen pixels per metre. The map is either the city painting or the land;
  // zooming past the end of one flies to the other, so the painting is never seen as a small island.
  let cx = 0, cz = 0, k = 0.5, city = true, flying = 0, sel = null;
  const AW = ART[0] * AS, AH = ART[1] * AS, [AX, AZ] = art2w(0, 0);
  const vw = () => view.clientWidth, vh = () => view.clientHeight;
  const K_CITY = () => Math.max(vw() / AW, Math.min(vh() * .8 / AH, 1500 / AW)); // fills the width, and on a tall phone the height above the strip
  const K_LAND = () => Math.min(0.018, Math.max(0.0085, vw() / 92000)), K_LAND_MAX = 0.05;
  const K_MIN = () => Math.max(vw() / WORLD.w, vh() / WORLD.h);
  const mid = (v, a, b) => (a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)));
  const clampView = () => {
    if (flying) return;
    k = city ? mid(k, K_CITY(), K_CITY() * 2.4) : mid(k, K_MIN(), K_LAND_MAX);
    const w = vw() / k / 2, h = vh() / k / 2;
    if (city) { cx = mid(cx, AX + w, AX + AW - w); cz = Math.max(AZ + h, Math.min(Math.max(AZ + h, AZ + AH - h + vh() * (vh() > vw() ? .27 : .15) / k), cz)); } // the foot of the art may rise above the bottom strip
    else { cx = mid(cx, WORLD.x0 + w, WORLD.x0 + WORLD.w - w); cz = mid(cz, WORLD.z0 + h, WORLD.z0 + WORLD.h - h); }
  };
  const toScreen = (x, z) => [(x - cx) * k + vw() / 2, (z - cz) * k + vh() / 2];

  // ribbons: land places and the city ribbons, built once and placed on every draw
  const ribbons = [], pins = {}; // pins: name -> where its ribbon is painted, so the line to it ends there
  const addRibbon = (text, sub, cls, x, z, prio, onTap, show) => {
    const b = el('button', 'rb ' + cls, text + (sub ? `<small>${sub}</small>` : '')); b.onclick = onTap; labels.append(b);
    ribbons.push({ b, x, z, prio, show });
  };
  window.jShowCard = (name, la, lo, info) => pick(window.jPlace(name, la, lo, info)); // judean.js fills in the text
  let built = false;
  const build = () => {
    built = true;
    for (const [t, u, v, key] of RB) {
      const [a, sub] = t.split('|'), n = siteOf(key), [x, z] = pins[a] = art2w(u, v);
      addRibbon(a, sub, 'city', x, z, 10, () => pick(key === '#story' ? { name: a, note: 'שבעה פרקים של מסע המרד, מן העיר ועד בית חורון.', goText: 'אל המשימות', go: () => openPanel('quests') }
        : key === '#horse' ? { name: a, note: 'כאן מחכה הסוס שלכם.', goText: 'אל הסוס', go: () => { panel.close(); $id('meetHorse')?.click(); } } : citySite(n, a)), () => city);
      ribbons[ribbons.length - 1].city = true;
    }
    const painted = new Set(RB.map((b) => siteOf(b[3])));
    sites.forEach((q, i) => {
      if (painted.has(i) || !inPaint(q[1], q[2])) return;
      const a = q[0].split(' · ')[0], [x, z] = pins[a] = art2w(...g2art(q[1], q[2]));
      addRibbon(a, '', 'spot', x, z, 4, () => pick(citySite(i, a)), () => city);
    });
    for (const [n, la, lo, rank] of landPlaces) {
      const [x, z] = ll2w(la, lo), J = n === 'ירושלים';
      addRibbon(n, '', J ? 'land capital' : 'land r' + rank, x, z, J ? 9 : rank + 2, () => (J ? pick(jerusalem()) : jShowCard(n, la, lo)), () => !city && (rank >= 2 || k > 0.0095));
    }
    for (const [n, la, lo] of landExtras()) { const [x, z] = ll2w(la, lo); addRibbon(n, '', 'land small', x, z, 1, () => jShowCard(n, la, lo), () => !city && k > 0.03 && Math.hypot(x, z) > 2500); }
    addSites();
  };
  const here = el('div', 'jHere', '<i></i><button aria-label="הדמות שלכם"></button><b>אתם כאן</b>'), drop = el('div', 'jDrop'), aim = el('div', 'jAim', '<i></i><b></b>'); labels.append(drop, aim, here); drop.hidden = true;

  // ---------- The strip at the foot of the map: the chosen place and what can be done there ----------
  const gone = (x, z) => [31.7781 + (x - 6) / 111000, 35.2354 + (z - 25) / 94370]; // game -> lat, lon
  const citySite = (n, name) => (sites[n] ? { name: name || sites[n][0], at: [sites[n][1], sites[n][2]], ll: gone(sites[n][1], sites[n][2]), note: sites[n][5], go: () => { panel.close(); visit(n); } } : { name, note: '' });
  const jerusalem = () => ({ name: 'ירושלים', ll: [31.778, 35.235], note: 'העיר והמקדש בשיאם, ערב המרד.', goText: 'למפת העיר', go: () => fly(true) });
  const pick = (s) => { sel = s; window.jSelect(s); draw(); };
  const jump = (s) => { // from the list of places: choose it and bring it into view
    pick(s); const near = s.at && inPaint(...s.at);
    if (s.at && near) fly(true, spotIn(true, ...s.at)); else if (s.ll) fly(false, ll2w(...s.ll), 0.03);
    if (innerWidth < 1000) $id('destinations').hidden = true;
  };
  const inPaint = (x, z) => Math.abs(x) < 1050 && z > -1000 && z < 760;
  const spotIn = (c, x, z) => (c ? art2w(...g2art(x, z)) : g2w(x, z));

  // Fly between the city and the land, or to a place: k moves evenly on a log scale.
  function fly(toCity, to, kk) {
    const k0 = k, x0 = cx, z0 = cz, k1 = toCity ? (city ? k : K_CITY()) : kk || K_LAND(), [x1, z1] = to || (toCity ? spotIn(true, ...(inPaint(p.x, p.z) ? [p.x, p.z] : [-200, -200])) : [-9000, 1500]);
    const same = city === toCity, t0 = performance.now(), T = window.__calm ? 1 : same ? 380 : 620, id = ++flights; pull = 1;
    const end = () => { flying = 0; city = toCity; k = k1; cx = x1; cz = z1; tag(); if (!sel) window.jSelect.rest(); draw(); };
    flying = 1;
    const step = (now) => {
      if (id !== flights) return; const t = Math.min(1, Math.max(0, (now - t0) / T)); if (t >= 1 || view.hidden) return end();
      const e = t * t * (3 - 2 * t); k = k0 * (k1 / k0) ** e;
      const f = Math.abs(k1 / k0 - 1) < .01 ? e : (1 / k0 - 1 / k) / (1 / k0 - 1 / k1); cx = x0 + (x1 - x0) * f; cz = z0 + (z1 - z0) * f;
      fade = same ? (city ? 1 : 0) : toCity ? e * e : (1 - e) ** 2; draw(); requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  let flights = 0, fade = 0, pull = 1, pullT = 0;
  const tag = () => { view.classList.toggle('city', city); const b = $id('jMapTools')?.querySelector('[data-k=land]'); if (b) b.lastChild.nodeValue = city ? 'כל הארץ' : 'מפת העיר'; };

  function draw() {
    if (view.hidden) return;
    const dpr = Math.min(2, devicePixelRatio || 1), W = view.clientWidth, H = view.clientHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    clampView();
    const g = cx2, base = () => g.setTransform(dpr * k, 0, 0, dpr * k, dpr * (W / 2 - cx * k), dpr * (H / 2 - cz * k)), aa = flying ? fade : city ? 1 : 0;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#d9c7a0'; g.fillRect(0, 0, cv.width, cv.height); base(); g.imageSmoothingQuality = 'high';
    if (aa < 1) {
      if (world.complete && world.naturalWidth) g.drawImage(world, WORLD.x0, WORLD.z0, WORLD.w, WORLD.h);
      if (k > 0.004 && land.complete && land.naturalWidth) g.drawImage(land, LAND.x0, LAND.z0, LAND.w, LAND.h);
      if (k > 0.018 && !flying) { // sharper tiles in view; the outer ring is left to the sheet, whose edges are soft
        const vx0 = cx - W / 2 / k, vz0 = cz - H / 2 / k, vx1 = cx + W / 2 / k, vz1 = cz + H / 2 / k;
        for (let ty = Math.max(1, Math.floor((vz0 - LAND.z0) / TILE)); ty <= Math.min(10, Math.floor((vz1 - LAND.z0) / TILE)); ty++)
          for (let tx = Math.max(1, Math.floor((vx0 - LAND.x0) / TILE)); tx <= Math.min(5, Math.floor((vx1 - LAND.x0) / TILE)); tx++) {
            const t = tile(tx, ty); if (t.complete && t.naturalWidth) g.drawImage(t, LAND.x0 + tx * TILE, LAND.z0 + ty * TILE, t.naturalWidth * 25, t.naturalHeight * 25);
          }
      }
      draw66(g, W, H); // regions, roads and streams of 66 CE
      if (mark) { const r = Math.max(48, Math.min(105, W * .07)) * Math.min(1.25, Math.max(.4, k / K_LAND())); g.setTransform(dpr, 0, 0, dpr, 0, 0); const [jx, jy] = toScreen(0, 0); g.globalAlpha = 1 - aa; g.drawImage(mark, jx - r, jy - r * .72, 2 * r, r * 1.44); g.globalAlpha = 1; markR = r; }
      base();
    }
    if (aa > 0 && art.complete && art.naturalWidth) { g.globalAlpha = aa; g.drawImage(art, AX, AZ, AW, AH); g.globalAlpha = 1; }
    if (city && !flying) { // the foot of the painting sinks into the strip
      const y = toScreen(0, AZ + AH)[1]; g.setTransform(dpr, 0, 0, dpr, 0, 0); const f = g.createLinearGradient(0, y - 60, 0, y); f.addColorStop(0, '#1d171100'); f.addColorStop(1, '#1d1711'); g.fillStyle = f; g.fillRect(0, y - 60, W, Math.max(60, H - y + 60));
    }
    // the way from the player to the chosen place, or to the one already marked
    const [hx, hz] = spot(p.x, p.z), T = window.jTarget, goal = city && (sel || T) && (!sel || sel.at) && pins[(sel || T).name] || sel && (sel.at ? spot(...sel.at) : sel.ll && !city ? ll2w(...sel.ll) : null) || (!sel && T ? (city ? (inPaint(...landGame(T.la, T.lo)) ? spot(...landGame(T.la, T.lo)) : null) : ll2w(T.la, T.lo)) : null);
    if (goal && !flying && !held) {
      const [ax, ay] = toScreen(hx, hz), [bx, by] = toScreen(...goal), d = Math.hypot(bx - ax, by - ay);
      if (d > 30) { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo((ax + bx) / 2 + (by - ay) * .1, (ay + by) / 2 - (bx - ax) * .1, bx, by); g.lineCap = 'round'; g.setLineDash([]); g.strokeStyle = 'rgba(255,243,214,.75)'; g.lineWidth = 7; g.stroke(); g.setLineDash([9, 9]); g.strokeStyle = '#8E2F2A'; g.lineWidth = 3.5; g.stroke(); g.setLineDash([]); }
    }
    // place ribbons: highest priority first, skip any that would overlap one already placed
    const used = [], pad = 4;
    if (!city) used.push([0, 0, W, 50], (({ left, top, right, bottom }) => [left - 4, top - 4, right + 4, bottom + 4])($id('jMapTools').getBoundingClientRect())); // land names keep off the tabs and the tools
    const chosen = (r) => (!!(sel || T) && __src(r.b).startsWith((sel || T).name) ? 20 : 0);
    for (const r of [...ribbons].sort((a, b) => b.prio + chosen(b) - a.prio - chosen(a))) {
      let on = !flying && r.show(), [sx, sy] = toScreen(r.x, r.z);
      if (on && (sx < -240 || sx > W + 240 || sy < -20 || sy > H + 20)) on = false;
      if (on) {
        const cap = r.b.classList.contains('capital'); r.b.style.display = '';
        if (r.city) r.b.style.fontSize = AW * k * .0171 + 'px';
        const w = r.b.offsetWidth, h = r.b.offsetHeight, top = r.city ? sy - h / 2 : cap ? sy - markR * .72 - h + 4 : sy - h + 5; // on the land the dot under the name marks the place
        r.b.style.transform = `translate(${sx - w / 2}px,${top}px)`;
        const bx = [sx - w / 2 - pad, top - pad, sx + w / 2 + pad, top + h + pad]; if (cap) bx[3] = sy + markR * .6;
        if (!r.city && used.some((u) => bx[0] < u[2] && bx[2] > u[0] && bx[1] < u[3] && bx[3] > u[1])) on = false; else used.push(bx);
        r.b.classList.toggle('on', !!chosen(r));
      }
      if (!on) r.b.style.display = 'none';
    }
    // on the city painting the player is a small figure; when his spot is out of view he waits at the edge of it
    let [px, py] = toScreen(hx, hz); const foot = $id('jCard').getBoundingClientRect(), low = foot.top + (parseFloat(getComputedStyle($id('jCard')).paddingTop) || 0) - view.getBoundingClientRect().top;
    const away = city && (px < 24 || px > W - 24 || py < 130 || py > low); if (away) { px = Math.max(84, Math.min(W - 40, px)); py = Math.max(140, Math.min(low - 26, py)); }
    if (held) [px, py] = held.at; stood = [px, py]; here.style.transform = `translate(${px}px,${py}px)`; here.hidden = !!flying; here.classList.toggle('man', city); here.classList.toggle('held', !!held); here.classList.toggle('away', away);
    drop.hidden = !(held && held.to); if (!drop.hidden) { const [dx, dy] = toScreen(...spot(held.to[0], held.to[1])); drop.style.transform = `translate(${dx}px,${dy}px)`; }
    here.classList.toggle('up', py > H * .68 || (!!goal && toScreen(...goal)[1] > py)); // the label keeps off the line
    aim.hidden = !!held || flying || !goal || (sel && !sel.at && !city) || (city && !!pins[(sel || T).name]);
    if (!aim.hidden) { const [ax, ay] = toScreen(...goal); aim.style.transform = `translate(${ax}px,${ay}px)`; const t = sel ? sel.name : T.name; if (__src(aim.lastChild) !== t) aim.lastChild.textContent = t; }
  }
  let markR = 60;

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
    pick({ name: nearName(f[0], f[1]), at: [f[0], f[1]], ll: gone(f[0], f[1]), note: 'נקודה שבחרתם במפה.', goText: 'לעמוד כאן', go: () => placeAt(f[0], f[1]) }); return true;
  };
  const centerOn = (x, z, kk) => { cx = x; cz = z; if (kk) { k = kk; city = kk > 0.1; tag(); } draw(); };
  const centerPlayer = () => { const c = inPaint(p.x, p.z); fly(c, spotIn(c, p.x, p.z)); };
  // Zoom about a point. Past the end of the city or of the land, keep pulling a little and the map flies to the other.
  const zoomAt = (f, sx = vw() / 2, sy = vh() / 2) => {
    if (flying) return;
    const now = performance.now(); if (now - pullT > 500) pull = 1; pullT = now;
    if (city && k * f < K_CITY() * .999) { pull *= f; k = K_CITY(); draw(); if (pull < .8) fly(false); return; }
    const wx = cx + (sx - vw() / 2) / k, wz = cz + (sy - vh() / 2) / k;
    if (!city && k * f > K_LAND_MAX) { pull *= f; if (pull > 1.25 && Math.hypot(wx, wz) < 9000) return fly(true); f = K_LAND_MAX / k; } else pull = 1;
    k = Math.max(K_MIN(), Math.min(K_CITY() * 2.4, k * f)); cx = wx - (sx - vw() / 2) / k; cz = wz - (sy - vh() / 2) / k; draw();
  };
  addEventListener('keydown', (e) => { if (!view.hidden && !e.target.closest('input')) { if (/^(\+|=)$/.test(e.key)) zoomAt(1.6); else if (e.key === '-') zoomAt(1 / 1.6); } });
  // drag with one finger or the mouse, pinch with two, wheel on desktop
  const ptrs = new Map(); let pinch = 0, moved = 0;
  cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  cv.addEventListener('pointermove', (e) => {
    const o = ptrs.get(e.pointerId); if (!o || flying) return;
    if (ptrs.size === 1) { cx -= (e.clientX - o[0]) / k; cz -= (e.clientY - o[1]) / k; moved += Math.abs(e.clientX - o[0]) + Math.abs(e.clientY - o[1]); ptrs.set(e.pointerId, [e.clientX, e.clientY]); draw(); return; }
    ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = cv.getBoundingClientRect();
    if (pinch > 0) zoomAt(d / pinch, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); pinch = d;
  });
  const up = (e) => { if (ptrs.size === 1 && moved < 6 && e.type === 'pointerup') { const s = window.jSelect.rest; if (city && $id('destinations').hidden && tapSpot(e)); else if (sel && s) { sel = null; s(); draw(); } $id('destinations').hidden = true; } ptrs.delete(e.pointerId); pinch = 0; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', (e) => { e.preventDefault(); const r = cv.getBoundingClientRect(); zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  cv.addEventListener('dblclick', (e) => { const r = cv.getBoundingClientRect(); zoomAt(2.2, e.clientX - r.left, e.clientY - r.top); });
  addEventListener('resize', () => draw());
  setInterval(() => { if (!view.hidden && !ptrs.size) draw(); }, 1000);

  // The map tab shows only this map. It opens on the player: the city painting, or the land when outside the city.
  const showMap = (on) => {
    view.hidden = !on; if (!on) return; held = null;
    if (!built) build();
    sel = null; city = inPaint(p.x, p.z); flights++; flying = 0; tag(); window.jSelect.rest(); listPlaces();
    requestAnimationFrame(() => { [cx, cz] = spot(p.x, p.z); k = city ? K_CITY() : K_LAND() * 1.6; draw(); });
  };
  window.jWorldMap = { centerOn, draw, fly, get view() { return { cx, cz, k, city }; } };
  $id('jMapTools').addEventListener('click', (e) => {
    const b = e.target.closest('button')?.dataset.k;
    if (b === 'center') centerPlayer();
    else if (b === 'land') { if (city) { pick(jerusalem()); fly(false); } else { sel = null; window.jSelect.rest(); fly(true); } }
    else if (b === 'index') { const d = $id('destinations'); d.hidden = !d.hidden; }
  });
  // The list of places: the city first, then the land. A tap shows the place on the map; travel is on the strip.
  const list = el('div'), search = $id('mapSearch'); list.id = 'jPlaces'; $id('destinations').append(list);
  const listPlaces = () => {
    if (list.children.length) return;
    const add = (name, s) => { const b = el('button', '', name); b.onclick = () => jump(s()); list.append(b); };
    list.append(el('h3', '', 'בעיר ובסביבתה')); sites.forEach((s, i) => add(s[0], () => citySite(i)));
    list.append(el('h3', '', 'בכל הארץ')); for (const [n, la, lo] of landPlaces) add(n, () => (n === 'ירושלים' ? jerusalem() : window.jPlace(n, la, lo)));
  };
  search.addEventListener('input', () => { const q = search.value.trim(); for (const b of list.children) b.hidden = !!q && (b.tagName === 'H3' || !(b.textContent.includes(q) || __src(b).includes(q))); });
  const baseOpen = window.openPanel;
  window.openPanel = function (tab) {
    const r = baseOpen.apply(this, arguments);
    if (tab === 'chart') { $id('destinations').hidden = true; showMap(true); }
    if (tab === 'information') { head.querySelector('b').textContent = $id('panelTitle').textContent; head.querySelector('small').textContent = 'ירושלים · 66 לספירה'; }
    if (tab === 'options' && comp && !sTemple.contains(comp)) sTemple.append(comp);
    return r;
  };
  new MutationObserver(() => { if ($id('chart').hidden || !panel.open) view.hidden = true; }).observe(panel, { attributes: true, attributeFilter: ['class', 'open'] });
  panel.addEventListener('close', () => { if (!panel.open) view.hidden = true; });

  // ---------- Title screen ----------
  const pause = $id('jPause'), load = $id('load');
  const hide = ['jhud', 'mini', 'zone', 'place', 'toolbar', 'actions', 'adventure', 'radar', 'clock', 'speak'];
  let titled = false;
  const setTitle = (on) => {
    pause.classList.toggle('title', on);
    for (const id of hide) { const e = $id(id); if (e) e.style.visibility = on ? 'hidden' : ''; }
    if (!on && window.__reveal) window.__reveal(); // the painting opens onto the city
  };
  new MutationObserver(() => { if (pause.hidden && pause.classList.contains('title')) setTitle(false); }).observe(pause, { attributes: true, attributeFilter: ['hidden'] });
  const showTitle = () => {
    if (titled || __at() || /notitle|story[=-]/.test(location.search + location.hash)) return;
    titled = true; pause.querySelector('.panel').append(el('p', 'jCredit', 'הבית האחרון - מאת עידן משה'));
    if (typeof window.hudPause === 'function' && pause.hidden) { window.hudPause(); setTitle(true); } // the same painting, so loading turns into the menu in place
  };
  if (load.hidden) showTitle(); else new MutationObserver(() => { if (load.hidden || load.classList.contains('done')) showTitle(); }).observe(load, { attributes: true, attributeFilter: ['hidden', 'class'] });
})();

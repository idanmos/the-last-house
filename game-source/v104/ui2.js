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
  const parentRow = (id) => $id(id)?.closest('.menurow');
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
    if (!t) { t = new Image(); t.src = 'ui/land/' + key + '.webp?v=88'; t.onload = () => draw(); tiles.set(key, t); if (tiles.size > 48) { const old = tiles.keys().next().value; tiles.delete(old); } }
    else { tiles.delete(key); tiles.set(key, t); } // most recently used last
    return t;
  };
  const ll2w = (la, lo) => [(lo - 35.2354) * 94370, -(la - 31.7781) * 111000];
  const g2w = (gx, gz) => [gz - 25, 6 - gx]; // game (x north, z east) -> world
  // The city art (1823×1129) is placed by two points: the Temple and the Pool of Siloam.
  const A1 = [1477, 282], A2 = [1322, 1084], W1 = [0, 0], W2 = ll2w(31.7706, 35.2353);
  const aAng = Math.atan2(A2[1] - A1[1], A2[0] - A1[0]), wAng = Math.atan2(W2[1] - W1[1], W2[0] - W1[0]);
  const AS = Math.hypot(W2[0] - W1[0], W2[1] - W1[1]) / Math.hypot(A2[0] - A1[0], A2[1] - A1[1]), AR = 0; // kept upright so the Hebrew ribbons sit square on it
  const art2w = (u, v) => { const dx = u - A1[0], dy = v - A1[1], c = Math.cos(AR), s = Math.sin(AR); return [W1[0] + AS * (c * dx - s * dy), W1[1] + AS * (s * dx + c * dy)]; };
  // Ribbons on the city art: name, spot in % of the art, the street.js place it opens, width in % of the art.
  const RB = [['הר הבית', 75.5, 9.2, 'הר הבית', 16.3], ['מצודת אנטוניה', 41.3, 22.1, 'מצודת אנטוניה', 18.4], ['העיר העליונה', 41.4, 47.2, 'העיר העליונה', 14.5],
    ['העיר התחתונה', 60.7, 66.0, 'גיא הטירופיאון', 14.5], ['עמק קדרון', 91.6, 68.3, 'נחל קדרון', 16.3], ['בריכת השילוח', 82.6, 86.9, 'הבריכות בדרום העיר', 18.4],
    ['גיא בן הינום', 26.9, 91.6, 'גיא בן הינום', 17], ['מסתור', 57.0, 43.5, 'בית בעיר העליונה', 11.7], ['אורוות', 63.2, 35.7, '#horse', 9.9],
    ['הבית האחרון|סיפור ראשי', 21.5, 34.9, '#story', 18.7]];
  const cityOn = () => artAlpha() > 0.6 && AW * k > 520; // the city ribbons cover the art's own labels, so they grow with it
  const siteOf = (k) => sites.findIndex((s) => s[0] === k || s[0].startsWith(k));

  const view = el('div', '', '<canvas></canvas><div class="labels"></div><div class="zoom"><button data-z="1" aria-label="התקרבות">+</button><button data-z="-1" aria-label="התרחקות">−</button></div>');
  view.id = 'jWorld'; view.hidden = true; $id('mapFrame').append(view);
  const cv = view.querySelector('canvas'), cx2 = cv.getContext('2d'), labels = view.querySelector('.labels');
  const land = new Image(); land.src = 'ui/map_land.webp?v=88'; land.onload = () => draw();
  // The whole land in 66 CE: a 200 m a pixel sheet over 33.70–37.00 E, 29.30–34.00 N (Copernicus relief, same colours),
  // with the regions, districts, roads, streams and sites of the canaan66 gazetteer drawn on it.
  const WORLD = { x0: (33.70 - 35.2354) * 94370, z0: -(34.00 - 31.7781) * 111000, w: 1557 * 200, h: 2608 * 200 };
  const world = new Image(); world.src = 'ui/map_world.webp'; world.onload = () => draw();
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
    jShowCard(s.he, s.lat, s.lon, { sub: [TY[s.type] || '', PPL[s.people] || ''].filter(Boolean).join(' · '),
      note: (reg ? reg.he + ', ' + reg.ruler + '. ' : '') + s.note + (s.anc ? ' (' + s.anc + ')' : '') + ' ' + (CERT[s.cert] || '') + (s.src && s.src.length ? '. מקורות: ' + s.src.join('; ') : '') + '.' });
    const go = $id('jCard')?.querySelector('.go'); if (go) go.hidden = !landReachable(s.lat, s.lon);
  };
  let sitesAdded = false;
  const addSites = () => {
    if (sitesAdded || !M66) return; sitesAdded = true;
    const near = (la, lo) => allLandPlaces().some(([, a, o]) => Math.hypot((a - la) * 111, (o - lo) * 94.4) < 2.5);
    const minK = [0, 0, 0.006, 0.014, 0.03];
    for (const s of M66.sites) {
      if (near(s.lat, s.lon)) continue;
      const [x, z] = ll2w(s.lat, s.lon), t = s.tier;
      addRibbon(s.he, '', 'land r' + Math.max(0, 3 - t) + ' s66', x, z, 5 - t, site66Card(s), () => k > minK[t]);
    }
  };
  const draw66 = (g, W, H) => {
    if (!M66) return;
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    const fa = Math.max(0, Math.min(1, 1.6 - k * 250)) * 0.07; // region tints fade out close up
    for (const r of M66.regions) {
      const c = COL[r.reg] || '#666';
      if (fa > 0) { g.globalAlpha = fa; g.fillStyle = c; g.fill(r.path); }
      g.globalAlpha = 0.75; g.strokeStyle = c; g.lineWidth = 2.2 / k; g.setLineDash([10 / k, 5 / k]); g.stroke(r.path);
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
      if (l.k === 'reg') { if (k > 0.03) continue; g.globalAlpha = 0.8; g.font = '700 ' + Math.round(Math.max(13, Math.min(22, k * 2600))) + 'px Frank, serif'; g.fillStyle = COL[l.c] || '#5a4630'; }
      else if (l.k === 'sea') { g.globalAlpha = 0.85; g.font = 'italic 600 15px David, serif'; g.fillStyle = '#2f5f6e'; }
      else { if (k < 0.004) continue; g.globalAlpha = 0.75; g.font = 'italic 500 12px David, serif'; g.fillStyle = '#5a4630'; }
      g.lineWidth = 3; g.strokeStyle = 'rgba(240,228,200,.7)'; g.strokeText(l.t, sx, sy); g.fillText(l.t, sx, sy);
    }
    g.restore();
  };
  const art = new Image(); art.src = 'ui/map_city.webp';
  let artSheet = null; // the art with soft edges so it melts into the land around it
  art.onload = () => {
    const c = document.createElement('canvas'); c.width = art.width; c.height = art.height; const g = c.getContext('2d');
    g.drawImage(art, 0, 0); g.globalCompositeOperation = 'destination-in';
    const f = 90, m = (x0, y0, x1, y1) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, '#0000'); gr.addColorStop(1, '#000'); return gr; };
    for (const [gr, x, y, w, h] of [[m(0, 0, f, 0), 0, 0, f, c.height], [m(c.width, 0, c.width - f, 0), c.width - f, 0, f, c.height], [m(0, 0, 0, f), 0, 0, c.width, f], [m(0, c.height, 0, c.height - 140), 0, c.height - 140, c.width, 140]]) {
      const t = document.createElement('canvas'); t.width = c.width; t.height = c.height; const tg = t.getContext('2d');
      tg.fillStyle = '#000'; tg.fillRect(0, 0, c.width, c.height); tg.clearRect(x, y, w, h); tg.fillStyle = gr; tg.fillRect(x, y, w, h);
      g.drawImage(t, 0, 0);
    }
    artSheet = c; draw();
  };
  // view: centre (world metres) and k = screen pixels per metre
  let cx = 0, cz = 0, k = 0.5;
  // the art's box in the world, and the scale at which it fills the view (the city close-up)
  const AB = (() => { const c = [art2w(0, 0), art2w(1823, 0), art2w(0, 1129), art2w(1823, 1129)]; return [Math.min(...c.map((q) => q[0])), Math.min(...c.map((q) => q[1])), Math.max(...c.map((q) => q[0])), Math.max(...c.map((q) => q[1]))]; })();
  const AW = 1823 * AS, AH = 1129 * AS;
  const K_CITY = () => Math.max(view.clientWidth / AW, Math.min(view.clientHeight / AH, 900 / AW)); // phone portrait: the art ~900 px wide, as before
  const K_MIN = () => Math.min(view.clientWidth / WORLD.w, view.clientHeight / WORLD.h) * 0.95, K_MAX = () => K_CITY() * 1.8;
  const clampView = () => {
    k = Math.max(K_MIN(), Math.min(K_MAX(), k));
    if (k >= K_CITY() * 0.98) { // close up the map is the illustrated city: keep the view on the art
      const e = 70 / k, w = view.clientWidth / k / 2, h = view.clientHeight / k / 2, mx = (AW + 2 * e - 2 * w) / 2, mz = (AH + 2 * e - 2 * h) / 2, ox = (AB[0] + AB[2]) / 2, oz = (AB[1] + AB[3]) / 2;
      cx = Math.max(ox - Math.max(0, mx), Math.min(ox + Math.max(0, mx), cx)); cz = Math.max(oz - Math.max(0, mz), Math.min(oz + Math.max(0, mz), cz)); return;
    }
    const w = view.clientWidth / k / 2, h = view.clientHeight / k / 2, X0 = WORLD.x0, X1 = X0 + WORLD.w, Z0 = WORLD.z0, Z1 = Z0 + WORLD.h;
    cx = X1 - X0 > 2 * w ? Math.max(X0 + w, Math.min(X1 - w, cx)) : (X0 + X1) / 2;
    cz = Z1 - Z0 > 2 * h ? Math.max(Z0 + h, Math.min(Z1 - h, cz)) : (Z0 + Z1) / 2;
  };
  const toScreen = (x, z) => [(x - cx) * k + view.clientWidth / 2, (z - cz) * k + view.clientHeight / 2];
  const artAlpha = () => Math.max(0, Math.min(1, (k - 0.05) / 0.08));

  // ribbons: land places and the city ribbons, built once and placed on every draw
  const ribbons = [];
  const addRibbon = (text, sub, cls, x, z, prio, onTap, show) => {
    const b = el('button', 'rb ' + cls, text + (sub ? `<small>${sub}</small>` : '')); b.onclick = onTap; labels.append(b);
    ribbons.push({ b, x, z, prio, show });
  };
  let built = false;
  const build = () => {
    built = true;
    for (const [t, ux, uy, key, wd] of RB) {
      const [a, sub] = t.split('|'), n = key === '#story' ? -1 : key === '#horse' ? -2 : siteOf(key), [x, z] = art2w(ux / 100 * 1823, uy / 100 * 1129);
      addRibbon(a, sub, 'city', x, z, 5, () => { panel.close(); if (n >= 0) visit(n); else if (n === -1) openPanel('quests'); else $id('meetHorse')?.click(); }, cityOn);
      Object.assign(ribbons[ribbons.length - 1], { n, wd, two: !!sub, prio: 10 });
    }
    const card = (n, la, lo) => () => { if (!window.jShowCard) return travelLand(n, la, lo); jShowCard(n, la, lo); const go = $id('jCard')?.querySelector('.go'); if (go) go.hidden = !(n === 'ירושלים' || landReachable(la, lo)); };
    for (const [n, la, lo, rank] of landPlaces) {
      const [x, z] = ll2w(la, lo);
      if (n === 'ירושלים') addRibbon(n, '', 'land capital', x, z, 9, () => { k = K_CITY(); cx = 0; cz = 350; draw(); }, () => !cityOn());
      else addRibbon(n, '', 'land r' + rank, x, z, rank + 2, card(n, la, lo), () => rank >= 2 || k > 0.03);
    }
    for (const [n, la, lo] of landExtras()) { const [x, z] = ll2w(la, lo); addRibbon(n, '', 'land small', x, z, 1, card(n, la, lo), () => k > 0.06 && Math.hypot(x, z) > 2500); }
    addSites();
  };
  const here = el('div', 'jHere', '<i></i><b>אתם כאן</b>'); labels.append(here);

  function draw() {
    if (view.hidden) return;
    const dpr = Math.min(2, devicePixelRatio || 1), W = view.clientWidth, H = view.clientHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    clampView();
    const g = cx2; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#e9dcbf'; g.fillRect(0, 0, cv.width, cv.height);
    g.setTransform(dpr * k, 0, 0, dpr * k, dpr * (W / 2 - cx * k), dpr * (H / 2 - cz * k));
    g.imageSmoothingQuality = 'high';
    if (world.complete && world.naturalWidth) g.drawImage(world, WORLD.x0, WORLD.z0, WORLD.w, WORLD.h);
    if (k > 0.004 && land.complete && land.naturalWidth) g.drawImage(land, LAND.x0, LAND.z0, LAND.w, LAND.h);
    if (k > 0.022) { // sharper tiles in view
      const vx0 = cx - W / 2 / k, vz0 = cz - H / 2 / k, vx1 = cx + W / 2 / k, vz1 = cz + H / 2 / k;
      for (let ty = Math.max(0, Math.floor((vz0 - LAND.z0) / TILE)); ty <= Math.min(11, Math.floor((vz1 - LAND.z0) / TILE)); ty++)
        for (let tx = Math.max(0, Math.floor((vx0 - LAND.x0) / TILE)); tx <= Math.min(6, Math.floor((vx1 - LAND.x0) / TILE)); tx++) {
          const t = tile(tx, ty); if (t.complete && t.naturalWidth) g.drawImage(t, LAND.x0 + tx * TILE, LAND.z0 + ty * TILE, t.naturalWidth * 25, t.naturalHeight * 25);
        }
    }
    draw66(g, W, H); // regions, roads and streams of 66 CE
    g.setTransform(dpr * k, 0, 0, dpr * k, dpr * (W / 2 - cx * k), dpr * (H / 2 - cz * k));
    const aa = artAlpha();
    const veil = Math.max(0, Math.min(1, (k - 0.045) / 0.05)) * 0.93; // close up, the land around the city fades to parchment
    if (veil > 0) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = veil; g.fillStyle = '#e9dcbf'; g.fillRect(0, 0, cv.width, cv.height); g.restore(); }
    if (aa > 0 && artSheet) {
      g.save(); g.globalAlpha = aa; const [ox, oz] = art2w(0, 0);
      g.transform(AS * Math.cos(AR), AS * Math.sin(AR), -AS * Math.sin(AR), AS * Math.cos(AR), ox, oz); g.drawImage(artSheet, 0, 0); g.restore();
    }
    // place ribbons: highest priority first, skip any that would overlap one already placed
    const used = [], pad = 4;
    const [hx, hz] = g2w(p.x, p.z);
    let nearCity = null, nd = 1e9;
    for (const r of ribbons) if (r.n >= 0 && sites[r.n]) { const [sx, sz] = g2w(sites[r.n][1], sites[r.n][2]), d = Math.hypot(sx - hx, sz - hz); if (d < nd) { nd = d; nearCity = r; } }
    for (const r of [...ribbons].sort((a, b) => b.prio - a.prio)) {
      r.b.classList.toggle('here', r === nearCity && nd < 420);
      let on = r.show();
      let [sx, sy] = toScreen(r.x, r.z);
      if (r.b.classList.contains('capital')) sy -= 30;
      if (r.wd && on) { const aw = AW * k; Object.assign(r.b.style, { fontSize: aw * .0195 + 'px', height: aw * (r.two ? .055 : .034) + 'px', padding: '0 ' + aw * .016 + 'px', minWidth: aw * r.wd / 100 + 'px' }); }
      const ex = r.wd ? AW * k * r.wd / 100 : 0, ey = r.wd ? AW * k * .03 : 0; // city ribbons show while any of them is on the sheet
      if (on && (sx < -ex || sx > W + ex || sy < -ey || sy > H + ey)) on = false;
      if (on) {
        if (!r.wd) { const hw = r.b.offsetWidth / 2 + 6; sx = Math.max(hw, Math.min(W - hw, sx)); } // keep the whole ribbon on the sheet
        r.b.style.transform = `translate(${sx}px,${sy}px) translate(-50%,-50%)`; r.b.style.display = '';
        const w = r.b.offsetWidth, h = r.b.offsetHeight, bx = [sx - w / 2 - pad, sy - h / 2 - pad, sx + w / 2 + pad, sy + h / 2 + pad];
        if (!r.wd && used.some((u) => bx[0] < u[2] && bx[2] > u[0] && bx[1] < u[3] && bx[3] > u[1])) on = false; else used.push(bx);
      }
      if (!on) r.b.style.display = 'none';
    }
    const [px, py] = toScreen(hx, hz); here.style.transform = `translate(${px}px,${py}px)`;
    here.hidden = aa > 0.6 && nearCity && nd < 420; // in the city the ribbon itself says "you are here"
  }
  const centerOn = (x, z, kk) => { cx = x; cz = z; if (kk) k = kk; draw(); };
  const centerPlayer = () => { const [x, z] = g2w(p.x, p.z), inC = Math.hypot(x, z) < 1500; centerOn(x, z, inC ? K_CITY() : 0.04); };
  const zoomAt = (f, sx = view.clientWidth / 2, sy = view.clientHeight / 2) => {
    const wx = cx + (sx - view.clientWidth / 2) / k, wz = cz + (sy - view.clientHeight / 2) / k;
    k = Math.max(K_MIN(), Math.min(K_MAX(), k * f)); cx = wx - (sx - view.clientWidth / 2) / k; cz = wz - (sy - view.clientHeight / 2) / k; draw();
  };
  view.querySelector('.zoom').onclick = (e) => { const z = e.target.closest('button')?.dataset.z; if (z) zoomAt(z > 0 ? 2.2 : 1 / 2.2); };
  // drag with one finger or the mouse, pinch with two, wheel on desktop
  const ptrs = new Map(); let pinch = 0, moved = 0;
  cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  cv.addEventListener('pointermove', (e) => {
    const o = ptrs.get(e.pointerId); if (!o) return;
    if (ptrs.size === 1) { cx -= (e.clientX - o[0]) / k; cz -= (e.clientY - o[1]) / k; moved += Math.abs(e.clientX - o[0]) + Math.abs(e.clientY - o[1]); ptrs.set(e.pointerId, [e.clientX, e.clientY]); draw(); return; }
    ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = cv.getBoundingClientRect();
    if (pinch > 0) zoomAt(d / pinch, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); pinch = d;
  });
  const up = (e) => { ptrs.delete(e.pointerId); pinch = 0; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', (e) => { e.preventDefault(); const r = cv.getBoundingClientRect(); zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  cv.addEventListener('dblclick', (e) => { const r = cv.getBoundingClientRect(); zoomAt(2.2, e.clientX - r.left, e.clientY - r.top); });
  addEventListener('resize', () => draw());
  setInterval(() => { if (!view.hidden && !ptrs.size) draw(); }, 1000);

  // The map tab shows only this map: no area tabs, no 2D/3D switch; "מרכז" centres on the player.
  const showMap = (on) => {
    view.hidden = !on; if (!on) return;
    if (!built) build();
    requestAnimationFrame(() => { centerPlayer(); });
  };
  window.jWorldMap = { centerOn, draw, get view() { return { cx, cz, k }; } };
  const tools = $id('jMapTools');
  if (tools) {
    tools.querySelector('[data-k=view]')?.remove();
    tools.addEventListener('click', (e) => { if (e.target.closest('[data-k=center]')) { e.stopImmediatePropagation(); centerPlayer(); } }, true);
  }
  const baseOpen = window.openPanel;
  window.openPanel = function (tab) {
    const r = baseOpen.apply(this, arguments);
    if (tab === 'chart') { $id('destinations').hidden = true; showMap(true); }
    if (tab === 'information') { head.querySelector('b').textContent = $id('panelTitle').textContent; head.querySelector('small').textContent = 'ירושלים · 66 לספירה'; }
    if (tab === 'options' && comp && !sTemple.contains(comp)) sTemple.append(comp);
    return r;
  };
  new MutationObserver(() => { if ($id('chart').hidden || !panel.open) view.hidden = true; }).observe(panel, { attributes: true, attributeFilter: ['class', 'open'] });
  panel.addEventListener('close', () => { view.hidden = true; });

  // ---------- Title screen ----------
  const pause = $id('jPause'), load = $id('load');
  const hide = ['jhud', 'mini', 'zone', 'place', 'toolbar', 'actions', 'adventure', 'radar', 'clock', 'speak'];
  let titled = false, spin = 0;
  const setTitle = (on) => {
    pause.classList.toggle('title', on);
    for (const id of hide) { const e = $id(id); if (e) e.style.visibility = on ? 'hidden' : ''; }
    if (on) { const t0 = performance.now(); const turn = (now) => { if (!pause.classList.contains('title')) return; yaw += 0.0011; spin = requestAnimationFrame(turn); }; spin = requestAnimationFrame(turn); }
    else cancelAnimationFrame(spin);
  };
  new MutationObserver(() => { if (pause.hidden && pause.classList.contains('title')) setTitle(false); }).observe(pause, { attributes: true, attributeFilter: ['hidden'] });
  const showTitle = () => {
    if (titled || __at() || /notitle/.test(location.search + location.hash)) return;
    titled = true;
    setTimeout(() => { if (typeof window.hudPause === 'function' && pause.hidden) { window.hudPause(); setTitle(true); } }, 400);
  };
  if (load.hidden) showTitle(); else new MutationObserver(() => { if (load.hidden || load.classList.contains('done')) showTitle(); }).observe(load, { attributes: true, attributeFilter: ['hidden', 'class'] });
})();

'use strict';
// "אבן, קלף וברונזה" UI v2. Runs after street.js and uses its globals (p, yaw, trip, revolt, persona, panel...).
(() => {
  const $id = (id) => document.getElementById(id);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const img = (n, cls = '') => `<img class="${cls}" src="ui/${n}.webp" alt="" draggable="false">`;
  const world = $id('world');
  const hud = el('div'); hud.id = 'jhud'; world.append(hud);

  // ---------- Elements ----------
  const eagles = el('div', 'a', ''); eagles.id = 'jEagles';
  const coins = el('div', 'a jt', `${img('coin')}<span><span id="jCoinN">0</span> <small>פרוטות</small></span>`); coins.id = 'jCoins';
  const when = el('div', 'a jt'); when.id = 'jWhen';
  const bar = (n, id) => { const b = el('div', 'a jbar', `${img(n)}<i></i>`); b.id = id; return b; };
  const hp = bar('bar_hp_m', 'jHp'), st = bar('bar_st_m', 'jSt'), fo = bar('bar_fo_m', 'jFo');
  const comp = el('div', 'a', `<div id="jTicks"></div><div id="jDirs"></div>${img('rosette', 'jRose')}`); comp.id = 'jComp';
  const dist = el('div', 'a jt'); dist.id = 'jDist';
  const quest = el('div', 'a jt', '<b></b><small></small>'); quest.id = 'jQuest';
  const small = el('div', 'a', ''); small.id = 'jSmall';
  const med = (n, label, id, key) => { const b = el('button', 'a med', `${img(n)}<span>${label}</span><kbd>${key}</kbd>`); b.id = id; b.setAttribute('aria-label', label); return b; };
  const mSpur = med('m_spur', 'דרבן', 'jSpur', 'Shift'), mDis = med('m_dismount', 'ירידה מהסוס', 'jDis', 'H'), mWhistle = med('m_dismount', 'סוס', 'jWhistle', 'H');
  const mFocus = med('m_focus', 'מיקוד', 'jFocus', 'Q'), mLamp = med('m_lamp', 'נר שמן', 'jLamp', 'L'), mHand = med('m_hand', 'שיחה', 'jHand', 'E');
  const sub = el('div', 'a', '<span class="jt"></span>'); sub.id = 'jSub'; sub.hidden = true;
  const keys = el('div', 'a', '<span><kbd>[E]</kbd>שיחה</span><span><kbd>[M]</kbd>מפה</span><span><kbd>[Tab]</kbd>גלגל</span><span><kbd>[Q]</kbd>מיקוד</span><span><kbd>[L]</kbd>נר</span><span><kbd>[Esc]</kbd>תפריט</span>'); keys.id = 'jKeys';
  for (const [n, t, f, k] of [['m_map', 'מפה (M)', () => openPanel('chart'), 'M'], ['m_scroll3', 'משימות (J)', () => openPanel('quests'), 'J'], ['m_pause', 'תפריט (Esc)', () => openPause(), 'Esc']]) {
    const b = el('button', '', img(n) + `<kbd>${k}</kbd>`); b.title = t; b.setAttribute('aria-label', t); b.onclick = f; small.append(b);
  }
  hud.append(eagles, coins, when, hp, st, fo, comp, dist, quest, small, mSpur, mDis, mWhistle, mFocus, mLamp, mHand, sub, keys);
  const mini = $id('mini'), zone = $id('zone');

  // ---------- Layout ----------
  // Positions in mockup pixels: l/r/t/b offsets, w/h sizes, cx = centred horizontally.
  // Top left reads top-down: pursuit, vitals, then purse and place. Bars share one height and keep
  // the art's own proportions. Top right: the quest, with the three small medallions on its right edge.
  const LAND = {
    eagles: { l: 16, t: 12 }, hp: { l: 16, t: 40, w: 92 }, st: { l: 16, t: 55, w: 83 }, fo: { l: 16, t: 70, w: 73 },
    coins: { l: 16, t: 88 }, when: { l: 16, t: 107 },
    comp: { cx: 1, t: 8, w: 260, h: 30 }, dist: { cx: 1, t: 40, w: 260 },
    quest: { r: 18, t: 12 }, small: { r: 18, t: 58 },
    mini: { l: 20, b: 20, w: 150, h: 150 }, zone: { l: 182, b: 26, w: 80, h: 80 },
    mSpur: { r: 27, t: 71, w: 48 }, mDis: { r: 27, t: 144, w: 48 }, mWhistle: { r: 27, t: 216, w: 48 },
    mFocus: { r: 93, t: 241, w: 48 }, mLamp: { r: 119, t: 311, w: 48 }, mHand: { r: 27, t: 286, w: 65 },
    sub: { l: 262, r: 190, b: 16 }, keys: { r: 24, b: 18 },
  };
  const PORT = {
    eagles: { l: 12, t: 46 }, hp: { l: 12, t: 74, w: 92 }, st: { l: 12, t: 89, w: 83 }, fo: { l: 12, t: 104, w: 73 },
    coins: { l: 12, t: 122 }, when: { l: 12, t: 141 },
    comp: { cx: 1, t: 6, w: 200, h: 28 }, dist: { cx: 1, t: 32, w: 150 }, // compass along the top edge, clear of the view
    quest: { r: 14, t: 46 }, small: { r: 14, t: 92 },
    mini: { l: 14, b: 128, w: 112, h: 112 }, zone: { l: 22, b: 22, w: 96, h: 96 },
    mSpur: { r: 96, b: 176, w: 48 }, mDis: { r: 20, b: 186, w: 48 }, mWhistle: { r: 20, b: 186, w: 48 },
    mFocus: { r: 96, b: 104, w: 48 }, mLamp: { r: 170, b: 30, w: 48 }, mHand: { r: 20, b: 30, w: 65 },
    sub: { l: 12, r: 12, b: 262 }, keys: { r: 14, b: 14 },
  };
  // Desktop: the same medallions in one row at the bottom right, each with its key.
  const DESK = Object.assign({}, LAND, {
    mini: { l: 20, b: 20, w: 136, h: 136 }, sub: { l: 200, r: 200, b: 44 },
    mHand: { r: 22, b: 30, w: 46 }, mFocus: { r: 80, b: 30, w: 46 }, mLamp: { r: 138, b: 30, w: 46 },
    mWhistle: { r: 196, b: 30, w: 46 }, mDis: { r: 196, b: 30, w: 46 }, mSpur: { r: 254, b: 30, w: 46 },
  });
  const nodes = { eagles, coins, when, hp, st, fo, comp, dist, quest, small, mini, zone, mSpur, mDis, mWhistle, mFocus, mLamp, mHand, sub, keys };
  const U = (n) => `calc(var(--u) * ${n})`;
  let mode = '';
  function layout() {
    const W = innerWidth, H = innerHeight, touch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 1;
    mode = !touch && W > 900 ? 'desk' : H > W ? 'port' : 'land';
    const u = mode === 'port' ? Math.min(W / 390, H / 844) : mode === 'desk' ? Math.min(1.35, Math.min(W / 844, H / 390) * 0.78) : Math.min(W / 844, H / 390);
    document.documentElement.style.setProperty('--u', u.toFixed(4) + 'px');
    hud.className = mode; pauseBox.className = mode;
    const T = mode === 'port' ? PORT : mode === 'desk' ? DESK : LAND;
    const inset = (side) => `env(safe-area-inset-${side},0px)`;
    for (const [k, n] of Object.entries(nodes)) {
      const s = T[k], st = n.style; if (!s) continue;
      st.left = s.cx ? `calc(50% - ${U(s.w / 2)})` : s.l != null ? `calc(${inset('left')} + ${U(s.l)})` : 'auto';
      st.right = s.r != null ? `calc(${inset('right')} + ${U(s.r)})` : 'auto';
      st.top = s.t != null ? `calc(${inset('top')} + ${U(s.t)})` : 'auto';
      st.bottom = s.b != null ? `calc(${inset('bottom')} + ${U(s.b)})` : 'auto';
      st.width = s.w ? U(s.w) : ''; st.height = s.h ? U(s.h) : '';
      if (k === 'mini' || k === 'zone') { st.setProperty('width', U(s.w), 'important'); st.setProperty('height', U(s.h), 'important'); st.setProperty('left', st.left, 'important'); st.setProperty('bottom', st.bottom, 'important'); st.setProperty('top', 'auto', 'important'); st.setProperty('right', 'auto', 'important'); }
    }
    zone.style.display = mode === 'desk' ? 'none' : '';
  }

  // ---------- State ----------
  let stamina = 1, focus = 1, focusUntil = 0, hood = false, lampOn = false, lamp = null;
  window.hudTired = false;
  const HEB = ['צ', 'צמז', 'מז', 'דמז', 'ד', 'דמע', 'מע', 'צמע'];
  const dirs = $id('jDirs');
  dirs.innerHTML = HEB.map((t) => `<b>${t}</b>`).join('') + '<i class="goal" hidden></i>';
  const dirEls = [...dirs.querySelectorAll('b')], goalMark = dirs.querySelector('.goal'), ticks = $id('jTicks');
  window.jTarget = null;
  const inCity = () => !(p.x > 325 || p.x < -937 || p.z > 1550 || p.z < -980);
  const ammot = (m) => { const a = Math.round(m / 0.5); return a < 4000 ? a + ' אמה' : (a / 2000).toFixed(1).replace('.0', '') + ' מיל'; };
  const dayWord = (t) => { const h = +t.split(':')[0]; return h < 5 ? 'לילה' : h < 7 ? 'שחר' : h < 11 ? 'בוקר' : h < 14 ? 'צהריים' : h < 17 ? 'אחר הצהריים' : h < 19 ? 'ערב' : 'לילה'; };
  const cache = {};
  const set = (k, v, f) => { if (cache[k] !== v) { cache[k] = v; f(v); } };
  let last = performance.now();

  function tick(now) {
    const dt = Math.min(0.2, (now - last) / 1000); last = now;
    // Stamina really limits sprinting on foot. Focus drains while it is on.
    if (window.hudSprint) stamina = Math.max(0, stamina - dt / 14); else stamina = Math.min(1, stamina + dt / 9 * (window.__prog ? __prog.k.rest : 1));
    if (stamina <= 0) window.hudTired = true; else if (stamina > 0.35) window.hudTired = false;
    const focusing = now < focusUntil; if (!focusing) focus = Math.min(1, focus + dt / 20);
    set('st', Math.round(stamina * 100), (v) => { st.querySelector('i').style.width = (100 - v) * 0.86 + '%'; });
    set('fo', Math.round(focus * 100), (v) => { fo.querySelector('i').style.width = (100 - v) * 0.86 + '%'; });
    set('hp', Math.round((window.hudHP ?? 1) * 100), (v) => { hp.querySelector('i').style.width = (100 - v) * 0.86 + '%'; }); // health falls only in a fight (combat.js)
    // Purse and pursuit.
    set('coins', typeof trip !== 'undefined' && trip.state ? trip.state.coins : 0, (v) => { $id('jCoinN').textContent = v; });
    const fighter = typeof persona !== 'undefined' && persona === 'fighter', step = typeof revolt !== 'undefined' ? revolt.step : 0;
    const lvl = Math.max(0, (fighter ? Math.min(5, Math.ceil(step * 5 / 7)) : 0) - (hood ? 1 : 0));
    set('lvl', lvl, (v) => { eagles.innerHTML = [4, 3, 2, 1, 0].map((i) => img(i < v ? 'eagle0' : 'eagle' + Math.max(1, i))).join(''); });
    // Place, time, quest.
    const here = __src($id('here')).replace(/^בדרך ל/, ''), clock = $id('clockValue').textContent || '';
    set('when', here + ' · ' + (window.calShort ? window.calShort() + (window.sabbathNow && window.sabbathNow() ? ' · שבת' : '') + ' · ' : '') + dayWord(clock), (v) => { when.textContent = v; });
    const goalOn = !$id('goal').hidden, label = __src($id('goalLabel'));
    const qTitle = goalOn ? (typeof revoltTracking !== 'undefined' && revoltTracking ? 'מסע המרד · 66' : typeof tracking !== 'undefined' && tracking ? 'מסע הסוחר' : 'משימה') : (window.jTarget ? window.jTarget.name : '');
    const qStep = goalOn ? '— ' + label.replace(/\s*·\s*[\d.,]+\s*(מ׳|ק״מ)\s*$/, '') : window.jTarget ? '— בדרך לשם' : inCity() ? 'ירושלים · 66 לספירה' : 'ארץ יהודה · 66 לספירה';
    set('qt', qTitle, (v) => { quest.querySelector('b').textContent = v; });
    set('qs', qStep, (v) => { quest.querySelector('small').textContent = v; });
    // Compass: Hebrew directions slide with the view, the goal is a tekhelet diamond.
    const heading = ((yaw * 180 / Math.PI + 270) % 360 + 360) % 360, span = 150;
    set('hd', Math.round(heading * 2), () => {
      const tw = comp.clientWidth / 10; ticks.style.backgroundSize = `${tw}px 100%, ${tw * 3}px 100%`; ticks.style.backgroundPosition = `${comp.clientWidth / 2 - heading / 15 * tw}px 0, ${comp.clientWidth / 2 - heading / 15 * tw}px 0`;
      dirEls.forEach((d, i) => { let a = ((i * 45 - heading + 540) % 360) - 180; d.style.left = (50 + a / span * 100) + '%'; d.style.display = Math.abs(a) < 70 ? '' : 'none'; d.style.fontSize = i % 2 ? U(9) : ''; d.style.opacity = 1 - Math.abs(a) / 85; });
    });
    let rel = null, m = null;
    if (window.jTarget) { const [tx, tz] = landGame(window.jTarget.la, window.jTarget.lo); rel = deltaTurn(yaw, Math.atan2(tx - p.x, p.z - tz)); m = Math.hypot(tx - p.x, tz - p.z); if (m < 60) window.jTarget = null; }
    else if (goalOn) { const r = /rotate\(([-\d.e]+)rad\)/.exec($id('goalArrow').style.transform); rel = r ? +r[1] : null; const d = /([\d.,]+)\s*מ׳/.exec(label); m = d ? +d[1].replace(',', '') : null; }
    if (rel != null) { const a = rel * 180 / Math.PI; goalMark.hidden = Math.abs(a) > 70; goalMark.style.left = (50 + a / span * 100) + '%'; } else goalMark.hidden = true;
    set('dist', m != null ? ammot(m) : '', (v) => { dist.textContent = v; });
    // Context medallions.
    const riding = !!p.riding;
    mSpur.hidden = mDis.hidden = !riding; mWhistle.hidden = riding;
    mSpur.classList.toggle('on', typeof running !== 'undefined' && running);
    mHand.classList.toggle('hot', !$id('speak').hidden);
    mFocus.classList.toggle('on', focusing); mLamp.classList.toggle('on', lampOn);
    if (lamp) { lamp.position.set(p.x, p.y + 1.5, p.z); }
    requestAnimationFrame(tick);
  }

  // ---------- Actions ----------
  function talk() { if (!$id('speak').hidden) $id('speak').click(); else openPanel('information'); }
  function doFocus() {
    if (focus < 0.25) { toast('צריך לנוח רגע לפני שמתרכזים שוב'); return; }
    focusUntil = performance.now() + 5000; focus = Math.max(0, focus - 0.6);
    const goal = !$id('goal').hidden ? __src($id('goalLabel')) : '';
    toast(goal ? 'מיקוד · ' + goal : 'מיקוד · ' + __src($id('here')));
  }
  function toggleLamp() {
    lampOn = !lampOn;
    if (lampOn && !lamp && window.THREE && window.__scene) { lamp = new THREE.PointLight(0xffa956, 6, 16, 1.5); window.__scene.add(lamp); }
    if (lamp) lamp.visible = lampOn;
    toast(lampOn ? 'נר השמן דולק' : 'נר השמן כבה');
  }
  const whistle = () => { if (!p.riding) toggleRide(); };
  mHand.onclick = talk; mFocus.onclick = doFocus; mWhistle.onclick = whistle; mDis.onclick = () => toggleRide(); mSpur.onclick = () => $id('run').click();
  // נר שמן: tap toggles the light, a long press opens the wheel.
  let pressT = 0, pressed = false;
  mLamp.addEventListener('pointerdown', (e) => { pressed = false; clearTimeout(pressT); pressT = setTimeout(() => { pressed = true; openWheel(e); }, 450); });
  mLamp.addEventListener('pointerup', () => { clearTimeout(pressT); });
  mLamp.addEventListener('click', (e) => { if (pressed) { e.preventDefault(); return; } toggleLamp(); });

  // ---------- Radial wheel ----------
  const ITEMS = [
    ['נר שמן', 'מאיר סמטאות ובורות', toggleLamp],
    ['נאד מים', 'לגימה מחזירה כוח', () => { stamina = 1; window.hudTired = false; toast('לגימת מים · הכוח חזר'); }],
    ['קלע', 'של רועים, לא נגד לגיון', () => toast('הקלע נשאר בתרמיל')],
    ['פגיון', 'שמור לשעת סכנה', () => toast(persona === 'fighter' ? 'הפגיון מוסתר תחת הבגד, עד שעת המרד' : 'עולה רגל אינו נושא נשק בעיר הקודש')],
    ['מגילה', 'יומן המסע', () => openPanel('journal')],
    ['ברדס', 'מסתיר את הפנים', () => { hood = !hood; toast(hood ? 'הברדס על הראש · קשה יותר לזהות אותך' : 'הברדס הוסר'); }],
    ['שריקה', 'קורא לסוס', whistle],
    ['ארנק', 'הפרוטות והסחורה', () => openPanel('quests')],
  ];
  const wheel = el('div', '', `<div class="wheel">${img('wheel_m')}<i class="glow"></i><div class="center"><b></b><small></small></div></div><div class="hint">גרור כדי לבחור · שחרר כדי להשתמש</div>`);
  wheel.id = 'jWheel'; wheel.hidden = true; document.body.append(wheel);
  let sel = 0;
  function pick(i) {
    sel = (i + 8) % 8; const a = sel * Math.PI / 4, g = wheel.querySelector('.glow');
    g.style.left = (50 + Math.sin(a) * 39) + '%'; g.style.top = (50 - Math.cos(a) * 39) + '%';
    wheel.querySelector('.center b').textContent = ITEMS[sel][0];
    wheel.querySelector('.center small').textContent = sel === 7 ? (trip?.state?.coins ?? 0) + ' פרוטות' : ITEMS[sel][1];
  }
  function aim(x, y) {
    const r = wheel.querySelector('.wheel').getBoundingClientRect(), dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2);
    if (Math.hypot(dx, dy) > r.width * 0.12) pick(Math.round(((Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360) / 45));
  }
  function openWheel() { pick(sel); wheel.hidden = false; }
  window.__wheel = openWheel;
  function closeWheel(use) { if (wheel.hidden) return; wheel.hidden = true; if (use) ITEMS[sel][2](); }
  wheel.addEventListener('pointermove', (e) => aim(e.clientX, e.clientY));
  wheel.addEventListener('pointerdown', (e) => aim(e.clientX, e.clientY));
  wheel.addEventListener('pointerup', (e) => { aim(e.clientX, e.clientY); closeWheel(true); });
  addEventListener('pointerup', (e) => { if (!wheel.hidden && pressed && e.target.closest('#jLamp')) closeWheel(true); });
  addEventListener('pointermove', (e) => { if (!wheel.hidden && pressed) aim(e.clientX, e.clientY); });

  // ---------- Pause menu ----------
  const pauseBox = el('div', '');
  const ROWS = [
    ['המשך', () => closePause()],
    ['משימות', () => { closePause(); openPanel('quests'); }],
    ['מפה', () => { closePause(); openPanel('chart'); }],
    ['מגילות ומקורות', () => { closePause(); $id('codexBtn')?.click(); }],
    ['הגדרות', () => { closePause(); openPanel('options'); }],
    ['סטודיו צילום', () => { closePause(); $id('photoBtn')?.click(); }],
  ];
  const TOPS = [66, 115, 154, 192, 231, 269];
  const pause = el('div', '', `<div class="panel a"></div><div id="jLogo" class="a"><b>הבית האחרון</b>${img('ornament_a')}<span>ירושלים · 66 לספירה</span></div><div class="a jt" id="jPauseHint" style="font:500 calc(var(--u)*12) Heebo"></div>`);
  pause.id = 'jPause'; pause.hidden = true; pause.append(pauseBox); document.body.append(pause);
  const pnl = pause.querySelector('.panel');
  ROWS.forEach(([t, f], i) => { const b = el('button', i ? '' : 'first', t + (i ? '' : '<small id="jProg"></small>')); b.style.top = U(TOPS[i]); b.onclick = f; pnl.append(b); });
  function placePause() {
    const port = mode === 'port', ps = pnl.style, lg = $id('jLogo').style, hint = $id('jPauseHint');
    ps.width = U(228); ps.height = U(370);
    if (port) { ps.left = `calc(50% - ${U(114)})`; ps.top = U(300); lg.left = '0'; lg.right = '0'; lg.top = U(70); lg.width = ''; }
    else { ps.left = U(28); ps.top = U(10); lg.left = U(330); lg.right = '0'; lg.top = U(40); lg.width = ''; }
    hint.style.right = U(16); hint.style.bottom = U(10); hint.textContent = mode === 'desk' ? 'מקלדת ועכבר' : 'מגע או בקר';
  }
  function openPause() {
    if (!wheel.hidden) closeWheel(false);
    if (panel.open) panel.close();
    const prog = typeof revoltTracking !== 'undefined' && revoltTracking ? `מסע המרד · פרק ${revolt.step + 1} מתוך 7` : typeof tracking !== 'undefined' && tracking ? `מסע הסוחר · שלב ${trip.step + 1} מתוך 7` : __src($id('here'));
    $id('jProg').textContent = prog; placePause(); pause.hidden = false; pnl.querySelector('button').focus();
  }
  function closePause() { pause.hidden = true; }
  pause.addEventListener('click', (e) => { if (e.target === pause) closePause(); });
  window.hudPause = () => { if (!wheel.hidden) return closeWheel(false); if (!pause.hidden) closePause(); else openPause(); };

  // ---------- Keys ----------
  addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input,textarea,select')) return;
    if (e.code === 'Tab' && !panel.open && pause.hidden) { e.preventDefault(); if (wheel.hidden) openWheel(); }
    else if (!wheel.hidden && /^Digit[1-8]$/.test(e.code)) { pick(+e.code.slice(5) - 1); closeWheel(true); }
    else if (e.repeat || panel.open || !pause.hidden) return;
    else if (e.code === 'KeyQ') doFocus();
    else if (e.code === 'KeyL') toggleLamp();
    else if (e.code === 'KeyJ') openPanel('quests');
    else if (e.code === 'KeyE' && !$id('speak').hidden) $id('speak').click();
  });
  addEventListener('keyup', (e) => { if (e.code === 'Tab' && !wheel.hidden) closeWheel(true); });
  addEventListener('mousemove', (e) => { if (!wheel.hidden && mode === 'desk') aim(e.clientX, e.clientY); });
  wheel.addEventListener('click', () => { if (mode === 'desk') closeWheel(true); });

  // ---------- Panels: Gemini tab bar, map tools and the place card ----------
  const tabs = el('div', '', `<div class="plaque"><b>הבית האחרון</b><small>ירושלים · 66 לספירה</small></div><button class="close" aria-label="סגירה"></button>`);
  tabs.id = 'jTabs';
  const TABS = [['עולם', 'chart', 63.3], ['משימות', 'quests', 50.5], ['ציוד', 'gear', 37.7], ['מגילות', 'codex', 24.9]];
  for (const [t, k, x] of TABS) { const b = el('button', '', t); b.dataset.k = k; b.style.left = x + '%'; tabs.append(b); }
  $id('inner').prepend(tabs);
  tabs.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('close')) return panel.close();
    const k = b.dataset.k;
    if (k === 'gear') window.__prog ? __prog.page() : openWheel(); else if (k === 'codex') { panel.close(); $id('codexBtn')?.click(); } else openPanel(k);
  });
  new MutationObserver(() => { for (const b of tabs.querySelectorAll('[data-k]')) b.classList.toggle('on', panel.classList.contains(b.dataset.k)); }).observe(panel, { attributes: true, attributeFilter: ['class'] });
  const tools = el('div', '', [['m_index', 'אינדקס', 'index'], ['m_3d', '2D/3D', 'view'], ['m_center', 'מרכז', 'center']].map(([n, t, k]) => `<button data-k="${k}">${img(n)}${t}</button>`).join(''));
  tools.id = 'jMapTools'; $id('mapWrap').append(tools);
  tools.addEventListener('click', (e) => {
    const k = e.target.closest('button')?.dataset.k; if (!k) return;
    if (k === 'index') { const d = $id('destinations'); d.hidden = !d.hidden; }
    else if (k === 'view') $id(mapArea === 'land' ? 'area-all' : 'area-land').click();
    else $id(inCity() ? 'area-all' : 'area-land').click();
  });
  const card = el('div', '', '<button class="x" aria-label="סגירה"></button><b></b><small></small><hr><p></p><button class="route">סמן מסלול</button><button class="go">רכיבה מהירה</button>');
  card.id = 'jCard'; card.hidden = true; $id('mapFrame').append(card);
  let cardPlace = null;
  window.jShowCard = (name, la, lo, info) => {
    cardPlace = [name, la, lo];
    const [gx, gz] = landGame(la, lo), s = (window.__landSites || []).find((s) => s.he === name || s.he.startsWith(name) || name.startsWith(s.he));
    card.querySelector('b').textContent = name;
    card.querySelector('small').textContent = (s ? ((window.__siteHolder && window.__siteHolder(s.id)) || s).people_he + ' · ' : '') + ammot(Math.hypot(gx - p.x, gz - p.z)) + ' ממך';
    card.querySelector('p').textContent = s ? s.note66 : name === 'ירושלים' ? 'העיר והמקדש בשיאם, ערב המרד.' : '';
    if (info) { card.querySelector('small').textContent = info.sub; card.querySelector('p').textContent = info.note; }
    card.querySelector('p').scrollTop = 0;
    card.style.right = '3%'; card.style.top = '50%'; card.style.transform = 'translateY(-50%)'; card.hidden = false;
  };
  card.querySelector('.x').onclick = () => { card.hidden = true; };
  card.querySelector('.route').onclick = () => { const [name, la, lo] = cardPlace; window.jTarget = { name, la, lo }; card.hidden = true; panel.close(); toast('המסלול סומן · ' + name); };
  card.querySelector('.go').onclick = () => { const [name, la, lo] = cardPlace; card.hidden = true; travelLand(name, la, lo); };
  new MutationObserver(() => { if (!panel.open) card.hidden = true; }).observe(panel, { attributes: true, attributeFilter: ['open'] });

  addEventListener('resize', () => { layout(); if (!pause.hidden) placePause(); });
  layout();
  requestAnimationFrame(tick);
})();

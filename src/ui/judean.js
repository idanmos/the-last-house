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
  const coins = el('div', 'a jt', `${img('coin')}<span><span id="jCoinN">0</span> <small>איסרים</small></span>`); coins.id = 'jCoins';
  const when = el('div', 'a jt'); when.id = 'jWhen';
  const bar = (n, id) => { const b = el('div', 'a jbar', `${img(n)}<i></i>`); b.id = id; return b; };
  const hp = bar('bar_hp_m', 'jHp'), st = bar('bar_st_m', 'jSt'), fo = bar('bar_fo_m', 'jFo');
  const comp = el('div', 'a', `<div id="jTicks"></div><div id="jDirs"></div>${img('rosette', 'jRose')}`); comp.id = 'jComp';
  const dist = el('div', 'a jt'); dist.id = 'jDist';
  const quest = el('div', 'a jt', '<b></b><small></small>'); quest.id = 'jQuest';
  const small = el('div', 'a', ''); small.id = 'jSmall';
  const med = (n, label, id, key) => { const b = el('button', 'a med', `${img(n)}<span>${label}</span><kbd>${key}</kbd>`); b.id = id; b.setAttribute('aria-label', label); return b; };
  const mSpur = med('m_spur', 'דרבן', 'jSpur', 'Shift'), mMount = med('m_dismount', 'חיות', 'jMount', 'H'); // the wheel of the animals (ui/wheel.js)
  const mFocus = med('m_focus', 'מיקוד', 'jFocus', 'Q'), mLamp = med('m_lamp', 'נר שמן', 'jLamp', 'L'), mHand = med('m_hand', 'שיחה', 'jHand', 'E');
  const sub = el('div', 'a', '<span class="jt"></span>'); sub.id = 'jSub'; sub.hidden = true;
  const keys = el('div', 'a', '<span><kbd>[E]</kbd>שיחה</span><span><kbd>[M]</kbd>מפה</span><span><kbd>[Tab]</kbd>גלגל</span><span><kbd>[Q]</kbd>מיקוד</span><span><kbd>[L]</kbd>נר</span><span><kbd>[Esc]</kbd>תפריט</span>'); keys.id = 'jKeys';
  for (const [n, t, f, k] of [['m_map', 'מפה (M)', () => openPanel('chart'), 'M'], ['m_scroll3', 'משימות (J)', () => openPanel('quests'), 'J'], ['m_pause', 'תפריט (Esc)', () => openPause(), 'Esc']]) {
    const b = el('button', '', img(n) + `<kbd>${k}</kbd>`); b.title = t; b.setAttribute('aria-label', t); b.onclick = f; small.append(b);
  }
  hud.append(eagles, coins, when, hp, st, fo, comp, dist, quest, small, mSpur, mMount, mFocus, mLamp, mHand, sub, keys);
  const mini = $id('mini'), zone = $id('zone');

  // ---------- Layout ----------
  // Positions in mockup pixels: l/r/t/b offsets, w/h sizes, cx = centred horizontally.
  // The joystick is under the right thumb, in both ways of holding the phone. Upright, that one thumb does everything: the buttons stand
  // in an arc round the stick, clear of its rim. Held sideways, the left thumb is free, so the buttons are under it.
  // The settings can put the stick on the left (house.stick): then the buttons are on the right. What is only read is at the top.
  const READ = (l, t, w) => ({ eagles: { l, t }, hp: { l, t: t + 28, w }, st: { l, t: t + 43, w: w * 0.9 }, fo: { l, t: t + 58, w: w * 0.79 }, coins: { l, t: t + 76 }, when: { l, t: t + 95 } });
  const LAND = { ...READ(16, 12, 92),
    comp: { cx: 1, t: 8, w: 210, h: 30 }, dist: { cx: 1, t: 40, w: 210 },
    mini: { r: 16, t: 10, w: 104, h: 104 }, quest: { r: 128, t: 12, w: 134 }, small: { r: 128, t: 66 },
    sub: { l: 176, r: 226, b: 16 }, keys: { r: 24, b: 18 },
  };
  const PORT = { ...READ(12, 46, 92),
    comp: { cx: 1, t: 4, w: 200, h: 28 }, dist: { cx: 1, t: 33, w: 150 }, // compass along the top edge, clear of the view
    mini: { r: 12, t: 46, w: 104, h: 104 }, quest: { r: 124, t: 46, w: 146 }, small: { r: 124, t: 100 },
    sub: { l: 12, r: 12, b: 306 }, keys: { r: 14, b: 14 },
  };
  const THUMB = {
    land: { right: { zone: { r: 36, b: 32, w: 122, h: 122 }, mHand: { l: 26, b: 34, w: 70 }, mFocus: { l: 108, b: 28, w: 50 }, mMount: { l: 100, b: 94, w: 50 }, mSpur: { l: 32, b: 122, w: 50 }, mLamp: { l: 170, b: 28, w: 46 }, sub: { l: 226, r: 176, b: 16 }, act: { l: 20, b: 200 } },
      left: { zone: { l: 36, b: 32, w: 122, h: 122 }, mHand: { r: 26, b: 34, w: 70 }, mFocus: { r: 108, b: 28, w: 50 }, mMount: { r: 100, b: 94, w: 50 }, mSpur: { r: 32, b: 122, w: 50 }, mLamp: { r: 170, b: 28, w: 46 }, act: { r: 20, b: 200 } } },
    port: { right: { zone: { r: 34, b: 44, w: 124, h: 124 }, mHand: { r: 141, b: 153, w: 72 }, mFocus: { r: 181, b: 89, w: 50 }, mMount: { r: 75, b: 191, w: 50 }, mSpur: { r: 13, b: 174, w: 50 }, mLamp: { r: 170, b: 24, w: 46 }, act: { r: 74, b: 254 } },
      left: { zone: { l: 24, b: 36, w: 124, h: 124 }, mHand: { r: 20, b: 40, w: 72 }, mFocus: { r: 104, b: 34, w: 50 }, mMount: { r: 98, b: 100, w: 50 }, mSpur: { r: 30, b: 130, w: 50 }, mLamp: { r: 168, b: 34, w: 46 }, act: { r: 20, b: 200 } } },
  };
  // Desktop: the same places, and the medallions in one row at the bottom right, each with its key.
  const DESK = { ...LAND, zone: { r: 36, b: 32, w: 122, h: 122 },
    mini: { r: 16, t: 12, w: 124, h: 124 }, quest: { r: 150, t: 12, w: 170 }, small: { r: 150, t: 66 }, sub: { l: 200, r: 200, b: 44 },
    mHand: { r: 22, b: 30, w: 46 }, mFocus: { r: 80, b: 30, w: 46 }, mLamp: { r: 138, b: 30, w: 46 },
    mMount: { r: 196, b: 30, w: 46 }, mSpur: { r: 254, b: 30, w: 46 },
  };
  const nodes = { eagles, coins, when, hp, st, fo, comp, dist, quest, small, mini, zone, mSpur, mMount, mFocus, mLamp, mHand, sub, keys };
  const U = (n) => `calc(var(--u) * ${n})`;
  let mode = '', side = 'right'; try { if (localStorage.getItem('house.stick') === 'left') side = 'left'; } catch {}
  window.__stickSide = (v) => { if (v) { side = v; try { localStorage.setItem('house.stick', v); } catch {} layout(); } return side; };
  function layout() {
    const W = innerWidth, H = innerHeight, touch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 1;
    mode = !touch && W > 900 ? 'desk' : H > W ? 'port' : 'land';
    const u = mode === 'port' ? Math.min(W / 390, H / 844) : mode === 'desk' ? Math.min(1.35, Math.min(W / 844, H / 390) * 0.78) : Math.min(W / 844, H / 390);
    document.documentElement.style.setProperty('--u', u.toFixed(4) + 'px');
    hud.className = mode; pauseBox.className = mode;
    const T = mode === 'desk' ? DESK : { ...(mode === 'port' ? PORT : LAND), ...THUMB[mode][side] };
    const inset = (edge) => `env(safe-area-inset-${edge},0px)`;
    if (T.act) for (const [k, v] of [['--act-l', T.act.l], ['--act-r', T.act.r], ['--act-b', T.act.b]]) hud.style.setProperty(k, v == null ? 'auto' : k === '--act-b' ? `calc(${inset('bottom')} + ${U(v)})` : `calc(${inset(k === '--act-l' ? 'left' : 'right')} + ${U(v)})`); // the button of what can be done here (missions.js, rooms.js)
    for (const [k, n] of Object.entries(nodes)) {
      const s = T[k], st = n.style; if (!s) continue;
      st.left = s.cx ? `calc(50% - ${U(s.w / 2)})` : s.l != null ? `calc(${inset('left')} + ${U(s.l)})` : 'auto';
      st.right = s.r != null ? `calc(${inset('right')} + ${U(s.r)})` : 'auto';
      st.top = s.t != null ? `calc(${inset('top')} + ${U(s.t)})` : 'auto';
      st.bottom = s.b != null ? `calc(${inset('bottom')} + ${U(s.b)})` : 'auto';
      st.width = s.w ? U(s.w) : ''; st.height = s.h ? U(s.h) : '';
      if (k === 'mini' || k === 'zone') { for (const e of ['width', 'height', 'left', 'right', 'top', 'bottom']) st.setProperty(e, st[e], 'important'); }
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
    const qStep = goalOn ? '— ' + label.replace(/\s*·\s*[\d.,]+\s*(מ׳|ק״מ)\s*$/, '') : window.jTarget ? '— בדרך לשם' : inCity() ? 'ירושלים · 66 לספירה' : window.__year === 67 ? 'הגליל · 67 לספירה' : 'ארץ יהודה · 66 לספירה';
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
    const flying = !!window.__flight?.on; mSpur.hidden = !riding;
    set('mount', flying ? 'eagle' : riding ? p.mount || 'horse' : '', (v) => { const [n, t] = { eagle: ['m_eagle', 'נחיתה'], donkey: ['m_donkey', 'חמור'], camel: ['m_camel', 'גמל'], horse: ['m_dismount', 'סוס'] }[v] || ['m_dismount', 'חיות']; mMount.querySelector('img').src = `ui/${n}.webp`; mMount.querySelector('span').textContent = t; mMount.setAttribute('aria-label', t); mMount.classList.toggle('on', flying); });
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
  mHand.onclick = talk; mFocus.onclick = doFocus; mSpur.onclick = () => $id('run').click();
  // נר שמן: tap toggles the light, a long press opens the wheel.
  let pressT = 0, pressed = false;
  mLamp.addEventListener('pointerdown', (e) => { pressed = false; clearTimeout(pressT); pressT = setTimeout(() => { pressed = true; openWheel(e); }, 450); });
  mLamp.addEventListener('pointerup', () => { clearTimeout(pressT); });
  mLamp.addEventListener('click', (e) => { if (pressed) { e.preventDefault(); return; } toggleLamp(); });

  // ---------- Radial wheel ----------
  const ITEMS = [
    ['נר שמן', 'מאיר סמטאות ובורות', toggleLamp],
    ['נאד מים', 'לגימה מחזירה כוח', () => { stamina = 1; window.hudTired = false; toast('לגימת מים · הכוח חזר'); }],
    ['ציוד', 'נשק, שריון ובגדים', () => window.__gear.page()],
    ['פגיון', 'שמור לשעת סכנה', () => toast('הנשק יוצא מן הנדן רק בקרב')],
    ['מגילה', 'יומן המסע', () => openPanel('journal')],
    ['ברדס', 'מסתיר את הפנים', () => { hood = !hood; toast(hood ? 'הברדס על הראש · קשה יותר לזהות אותך' : 'הברדס הוסר'); }],
    ['שריקה', 'קורא לחיות', () => window.__mounts.open()],
    ['ארנק', 'המטבעות והסחורה', () => openPanel('quests')],
  ];
  const wheel = el('div', '', `<div class="wheel">${img('wheel_m')}<i class="glow"></i><div class="center"><b></b><small></small></div></div><div class="hint">גרור כדי לבחור · שחרר כדי להשתמש</div>`);
  wheel.id = 'jWheel'; wheel.hidden = true; document.body.append(wheel);
  let sel = 0;
  function pick(i) {
    sel = (i + 8) % 8; const a = sel * Math.PI / 4, g = wheel.querySelector('.glow');
    g.style.left = (50 + Math.sin(a) * 39) + '%'; g.style.top = (50 - Math.cos(a) * 39) + '%';
    wheel.querySelector('.center b').textContent = ITEMS[sel][0];
    wheel.querySelector('.center small').textContent = sel === 7 ? (trip?.state?.coins ?? 0) + ' איסרים' : ITEMS[sel][1];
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
    if (port) { ps.left = `calc(50% - ${U(114)})`; ps.right = 'auto'; ps.top = U(300); lg.left = '0'; lg.right = '0'; lg.top = U(70); lg.width = ''; }
    else { ps.left = 'auto'; ps.right = `calc(env(safe-area-inset-right,0px) + ${U(28)})`; ps.top = U(10); lg.left = '0'; lg.right = U(330); lg.top = U(40); lg.width = ''; }
    hint.style.left = U(16); hint.style.bottom = U(10); hint.textContent = mode === 'desk' ? 'מקלדת ועכבר' : 'מגע או בקר';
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

  // ---------- Panels: the tabs, map tools and the place strip ----------
  const tabs = el('div', '', '<button class="close" aria-label="סגירה"></button>');
  tabs.id = 'jTabs';
  const TABS = [['עולם', 'chart'], ['משימות', 'quests'], ['ציוד', 'gear'], ['מגילות', 'codex']];
  for (const [t, k] of TABS) { const b = el('button', '', t); b.dataset.k = k; tabs.append(b); }
  $id('inner').prepend(tabs);
  tabs.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('close')) return panel.close();
    const k = b.dataset.k;
    if (k === 'gear') window.__prog ? __prog.page() : openWheel(); else if (k === 'codex') { panel.close(); $id('codexBtn')?.click(); } else openPanel(k);
  });
  new MutationObserver(() => { for (const b of tabs.querySelectorAll('[data-k]')) b.classList.toggle('on', panel.classList.contains(b.dataset.k)); }).observe(panel, { attributes: true, attributeFilter: ['class'] });
  const tools = el('div', '', [['m_center', 'מרכז', 'center'], ['m_map', 'כל הארץ', 'land'], ['m_index', 'מקומות', 'index']].map(([n, t, k]) => `<button data-k="${k}">${img(n)}${t}</button>`).join(''));
  tools.id = 'jMapTools'; $id('mapWrap').append(tools);
  // The strip at the foot of the map. A place is { name, sub, note, ll: [lat, lon], go, goText }; ui2.js chooses it.
  const card = el('div', '', '<div class="txt"><b></b><small></small><p></p></div><button class="route">סמן מסלול</button><button class="go"></button>');
  card.id = 'jCard'; $id('mapFrame').append(card);
  const [cName, cSub, cNote, cRoute, cGo] = ['b', 'small', 'p', '.route', '.go'].map((q) => card.querySelector(q));
  let place = null;
  const steps = (la, lo) => { const [gx, gz] = landGame(la, lo); return ammot(Math.hypot(gx - p.x, gz - p.z)) + ' ממך'; };
  window.jPlace = (name, la, lo, info) => {
    const s = (window.__landSites || []).find((s) => s.he === name || s.he.startsWith(name) || name.startsWith(s.he));
    const sub = info ? info.sub : s ? ((window.__siteHolder && window.__siteHolder(s.id)) || s).people_he : '';
    return { name, sub, note: info ? info.note : s ? s.note66 : '', ll: [la, lo], go: landReachable(la, lo) ? () => travelLand(name, la, lo) : null };
  };
  window.jSelect = (s) => {
    place = s; cName.textContent = s.name; cSub.textContent = [s.sub, s.ll && steps(...s.ll)].filter(Boolean).join(' · '); cNote.textContent = s.note || ''; cNote.scrollTop = 0;
    cRoute.hidden = !s.ll; cGo.hidden = !s.go; cGo.textContent = s.goText || 'רכיבה מהירה';
  };
  window.jSelect.rest = () => { // nothing chosen: where you are, and what to do
    place = null; cName.textContent = __src($id('here')).replace(/^בדרך ל/, ''); cSub.textContent = ''; cNote.textContent = window.jTarget ? 'המסלול מסומן אל ' + window.jTarget.name + '.' : document.querySelector('#jWorld.city') ? 'גררו את הדמות לכל מקום בעיר, או הקישו על מקום במפה.' : 'הקישו על מקום במפה כדי לרכוב אליו או לסמן מסלול.';
    cRoute.hidden = cGo.hidden = true;
  };
  cRoute.onclick = () => { const [la, lo] = place.ll; window.jTarget = { name: place.name, la, lo }; panel.close(); toast('המסלול סומן · ' + place.name); };
  cGo.onclick = () => place.go();

  addEventListener('resize', () => { layout(); if (!pause.hidden) placePause(); });
  layout();
  requestAnimationFrame(tick);
})();

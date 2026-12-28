'use strict';
// Wave 6: care around the game (ideas after CityMaker and Vesper, written fresh).
// 1. A real save in IndexedDB with a write queue, field checks and a "not saved" mark; "continue" on the
//    title screen goes back to where you stopped. 2. When the graphics context is lost, a message offers
//    to reload from the last save. 3. Settings: ambience volume, calmer motion, text size, pause when the
//    tab is hidden. 4. One hint at a time for new players. 5. Eye adaptation for tunnels and rooms (read
//    by three_post.js). 6. ?debug shows a performance panel.
// Reads street.js globals: p, yaw, hour, current, travelLand, freeSpot, toast, onMount.
(() => {
  const $id = (id) => document.getElementById(id);
  const fx = window.__frameFX || (window.__frameFX = []);
  const phone = matchMedia('(pointer: coarse)').matches;

  // ---------- 1. save ----------
  const DB = 'lastHouse', STORE = 'save', VER = 1;
  // The place and the hour also go to local storage (SLOT): iOS sometimes cuts the database off while the page stays open
  const SLOT = 'house.slot'; let why = '';
  let db = null, writing = false, pending = null, seq = 0, saved = null;
  const mark = document.createElement('div'); mark.id = 'jUnsaved'; mark.textContent = 'לא נשמר'; mark.hidden = true; document.body.append(mark);
  function openDB() {
    return new Promise((ok, no) => {
      if (!window.indexedDB) return no('none');
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE);
      r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
    });
  }
  const num = (v, lo, hi) => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi;
  function collect() {
    const keys = {};
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^(house\.|lastHouse\.)/.test(k) && k !== SLOT && k !== 'house.run') keys[k] = localStorage.getItem(k); }
    return { v: VER, seq: ++seq, t: Date.now(), pos: { ...(window.__room && window.__room.on ? window.__room.out : { x: p.x, y: p.y, z: p.z }), yaw, here: __src($id('here')) }, hour, keys };
  }
  // a broken or foreign save goes back to nothing, field by field
  function check(s) {
    if (!s || s.v !== VER || typeof s.keys !== 'object') return null;
    const pos = s.pos && num(s.pos.x, -60000, 60000) && num(s.pos.z, -60000, 60000) && num(s.pos.y, -500, 2000) && num(s.pos.yaw, -1e4, 1e4) ? s.pos : null;
    const keys = {}; for (const k in s.keys) if (/^(house\.|lastHouse\.)/.test(k) && typeof s.keys[k] === 'string' && s.keys[k].length < 200000) keys[k] = s.keys[k];
    return { v: VER, seq: num(s.seq, 0, 1e12) ? s.seq : 0, t: num(s.t, 0, 1e14) ? s.t : 0, pos, hour: num(s.hour, 0, 24) ? s.hour : null, keys };
  }
  // the queue: one write at a time, and only the newest waiting state is written next, so an old save never lands over a new one
  // nothing is saved until the player has left the title screen, so the opening spot never overwrites a real save
  let playing = false;
  function save() {
    if (!playing || typeof p === 'undefined' || !p) return;
    try { pending = collect(); } catch { return; }
    if (!writing) flush();
  }
  const small = (s) => { try { localStorage.setItem(SLOT, JSON.stringify({ ...s, keys: {} })); return true; } catch { return false; } };
  function flush(again) {
    if (!pending) { writing = false; return; }
    const s = pending, kept = small(s); pending = null; writing = true; mark.hidden = kept; if (kept) saved = s;
    const failed = (e) => { // once more on a fresh connection, then wait for the next save
      why = String((e && (e.name || (e.target && e.target.error && e.target.error.name))) || 'no database'); writing = false; mark.hidden = kept;
      if (!again) openDB().then((d) => { db = d; if (!writing) { pending = pending || s; flush(true); } }).catch(() => {});
    };
    if (!db) return failed();
    try {
      const tx = db.transaction(STORE, 'readwrite'); let over = false; tx.objectStore(STORE).put(s, 'slot'); if (tx.commit) tx.commit(); // at once, also when the page is closing
      tx.oncomplete = () => { mark.hidden = true; saved = s; why = ''; flush(); };
      tx.onerror = tx.onabort = (e) => { if (!over) { over = true; failed(tx.error || e); } };
    } catch (e) { failed(e); }
  }
  window.__saving = () => (saved ? Math.round((Date.now() - saved.t) / 1000) + ' s ago' : 'none yet') + (why ? ', database: ' + why : '') + (!mark.hidden ? ', NOT KEPT' : '');
  function load() {
    return new Promise((ok) => {
      try { const r = db.transaction(STORE).objectStore(STORE).get('slot'); r.onsuccess = () => ok(check(r.result)); r.onerror = () => ok(null); } catch { ok(null); }
    });
  }
  const start = async (d) => {
    db = d; const a = d ? await load() : null; let b = null; try { b = check(JSON.parse(localStorage.getItem(SLOT))); } catch {}
    saved = a && b ? (b.t > a.t ? b : a) : a || b;
    if (saved) {
      seq = saved.seq; hookTitle();
      // if the browser cleared local storage but kept the database, put the progress back once and restart
      try {
        const lost = a ? Object.keys(a.keys).filter((k) => localStorage.getItem(k) === null) : [];
        if (lost.length > 3 && !sessionStorage.getItem('house.restored')) { for (const k of lost) localStorage.setItem(k, a.keys[k]); sessionStorage.setItem('house.restored', '1'); location.reload(); return; }
      } catch {}
    }
    setInterval(() => { if (!document.hidden && $id('load')?.hidden) save(); }, 10000);
  };
  openDB().then(start, (e) => { why = String(e && e.name || e); return start(null); });
  addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });

  // "continue" on the title screen goes back to the saved spot
  let snap = null;
  function resume() {
    const from = snap || saved, s = from && from.pos; if (!s || Date.now() - from.t > 60 * 864e5) return false;
    const inCity = s.x > -937 && s.x < 325 && s.z > -980 && s.z < 1550;
    if (inCity) { p.x = s.x; p.z = s.z; if (typeof height === 'function') p.y = height(s.x, s.z); yaw = s.yaw; if (typeof freeSpot === 'function') freeSpot(); }
    else if (typeof travelLand === 'function') travelLand(s.here || 'המקום האחרון', 31.7781 + (s.x - 6) / 111000, 35.2354 + (s.z - 25) / 94370);
    return true;
  }
  const pause = $id('jPause');
  let hookTitle = () => {};
  // without a title screen (a ?at= link) play starts when loading ends
  if (__at() || /[?#&](battle=|story[=-]|notitle)/.test(location.search + location.hash)) { const go = () => { if ($id('load')?.hidden) playing = true; else setTimeout(go, 1000); }; go(); }
  if (pause && !__at() && !/[?#&](battle|story)=/.test(location.search + location.hash)) {
    let once = false;
    hookTitle = () => {
      if (once || !pause.classList.contains('title') || !saved || !saved.pos) return;
      const first = pause.querySelector('.panel button'); if (!first) return;
      once = true; snap = saved;
      const prog = $id('jProg'); if (prog) prog.textContent = 'מהמקום שבו עצרתם' + (saved.pos.here ? ' · ' + saved.pos.here : '');
      first.addEventListener('click', () => { resume(); }, { once: true });
    };
    new MutationObserver(() => { hookTitle(); if (pause.hidden && $id('load')?.hidden) playing = true; }).observe(pause, { attributes: true, attributeFilter: ['class', 'hidden'] });
  }

  // ---------- 2. lost graphics context ----------
  function watchCanvas(c) {
    if (c.__watched) return; c.__watched = true;
    c.addEventListener('webglcontextlost', () => {
      save();
      setTimeout(() => {
        if (window.__threeEng && window.__threeEng.gl && !window.__threeEng.gl.isContextLost()) return; // street.js recovered
        let box = $id('jLost');
        if (!box) {
          box = document.createElement('div'); box.id = 'jLost';
          box.innerHTML = '<div><b>התצוגה נקטעה</b><p>המכשיר עצר את הגרפיקה. ההתקדמות נשמרה.</p><button>טען מחדש כדי להמשיך מהשמירה האחרונה</button></div>';
          box.querySelector('button').onclick = () => location.reload();
          document.body.append(box);
        }
      }, 1500);
    });
  }
  const scanCanvases = () => document.querySelectorAll('canvas').forEach(watchCanvas);
  scanCanvases(); setTimeout(scanCanvases, 4000); setTimeout(scanCanvases, 15000);

  // ---------- 3. settings ----------
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch {} return null; };
  const card = (title) => [...document.querySelectorAll('#options .jSecT')].find((e) => __src(e) === title)?.parentElement;
  function addRow(box, html) { if (!box) return null; const l = document.createElement('label'); l.innerHTML = html; box.append(l); return l; }
  window.__ambVol = +(LS('house.ambVol') ?? 1);
  const amb = addRow(card('צליל'), 'אווירה וטבע<input type="range" id="ambVol" min="0" max="100">');
  if (amb) { const i = amb.querySelector('input'); i.value = Math.round(window.__ambVol * 100); i.oninput = () => { window.__ambVol = i.value / 100; LS('house.ambVol', String(window.__ambVol)); }; }
  const view = card('מצלמה ותצוגה');
  const calm = addRow(view, 'תנועה רגועה (בלי רעידות ואנימציות)<input type="checkbox" id="calmMotion">');
  const applyCalm = (on) => { document.body.classList.toggle('calm', on); window.__calm = on; };
  applyCalm(LS('house.calm') === '1' || (LS('house.calm') === null && matchMedia('(prefers-reduced-motion: reduce)').matches));
  if (calm) { const i = calm.querySelector('input'); i.checked = window.__calm; i.onchange = () => { applyCalm(i.checked); LS('house.calm', i.checked ? '1' : '0'); }; }
  const ts = addRow(view, 'גודל הטקסט<select id="textSize"><option value="1">רגיל</option><option value="1.15">גדול</option><option value="1.3">גדול מאוד</option></select>');
  const applyTs = (v) => document.documentElement.style.setProperty('--jText', v);
  applyTs(LS('house.textSize') || '1');
  if (ts) { const s = ts.querySelector('select'); s.value = LS('house.textSize') || '1'; s.onchange = () => { applyTs(s.value); LS('house.textSize', s.value); }; }
  // leaving the tab pauses the game, so nothing happens while you are away
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && pause && pause.hidden && $id('load')?.hidden && typeof window.hudPause === 'function' && !(typeof panel !== 'undefined' && panel.open)) window.hudPause();
  });

  // ---------- 4. hints, one at a time ----------
  const done = new Set((LS('house.hints') || '').split(',').filter(Boolean));
  const HINTS = [
    ['walk', phone ? 'גררו את הידית בצד שמאל כדי ללכת' : 'החצים או WASD כדי ללכת', () => moved > 6],
    ['look', phone ? 'גררו בצד ימין של המסך כדי להסתכל סביב' : 'גררו עם העכבר כדי להסתכל סביב', () => turned > 1.2],
    ['run', phone ? 'דחפו את הידית עד הסוף כדי לרוץ' : 'לחצו Shift כדי לרוץ', () => p.pace > 4],
    ['map', phone ? 'המדליון של המפה למעלה פותח את המפה' : 'המקש M פותח את המפה', () => opened],
  ];
  let moved = 0, turned = 0, opened = false, lx = null, lz = 0, lyaw = null, shown = null, shownFor = 0;
  addEventListener('keydown', (e) => { if (e.key === 'm' || e.key === 'M') opened = true; }, true);
  document.addEventListener('click', (e) => { if (e.target.closest?.('#jMap, [data-a=map], #openMap')) opened = true; }, true);
  const hint = document.createElement('div'); hint.id = 'jHint'; hint.hidden = true; document.body.append(hint);
  let hintT = 0;
  function hintTick(dt) {
    if (typeof p === 'undefined' || !$id('load')?.hidden || (pause && !pause.hidden)) return;
    const talk = !$id('chat').hidden || window.__room && !!document.querySelector('#rAct:not([hidden])'); // a hint would cover the words of the talk
    hint.hidden = !shown || talk;
    if (talk) return;
    if (lx !== null) { moved += Math.hypot(p.x - lx, p.z - lz); turned += Math.abs(yaw - lyaw); }
    lx = p.x; lz = p.z; lyaw = yaw;
    if (shown) {
      shownFor += dt;
      if (shown[2]() || shownFor > 12) { done.add(shown[0]); LS('house.hints', [...done].join(',')); shown = null; hint.hidden = true; hintT = 3; }
      return;
    }
    if ((hintT -= dt) > 0) return;
    const next = HINTS.find((h) => !done.has(h[0]));
    if (!next) return;
    if (next[2]()) { done.add(next[0]); return; }
    shown = next; shownFor = 0; hint.textContent = next[1]; hint.hidden = false;
  }

  // ---------- 5. the eye adapts ----------
  // Into a dark room or tunnel the eye opens slowly; back into the sun it closes fast, with a moment of glare.
  const eye = window.__eye = { k: 1, night: 0 };
  function eyeTick(dt, dayness) {
    const under = p.x < -184.4 && (Math.abs(p.z + 59) < 6.42 || Math.abs(p.z - 11) < 8.52) && p.y < -2;
    const room = typeof current !== 'undefined' && (current === 24 || current === 10 || current === 17 || current === 35 || current === 36 || current === 48);
    const home = window.__room && window.__room.on;
    let open = window.__lv && !home && dayness > 0.3 ? window.__lv.openAt(p.x, p.y, p.z) : -1; if (open < 0 && !home && dayness > 0.3 && window.__baked && __baked.openAt) open = __baked.openAt(p.x, p.z); const shade = open < 0 || open > 0.4 ? 1 : Math.min(3.4, (0.4 / (open + 0.01)) ** 0.88); // under a deep roof by day
    const target = home ? 1.15 + 0.5 * dayness : dayness > 0.3 ? open > 0.4 ? 1 : Math.max(shade, under ? 1.7 : room ? 1.3 : 1) : (under ? 1.25 : 1) * (1 + 0.3 * (window.__twi || 0));
    const tau = target > eye.k ? 2.6 : 0.5;
    eye.k += (target - eye.k) * Math.min(1, dt / tau);
    eye.night = Math.max(0, Math.min(1, (0.35 - dayness) / 0.3)) * (1 - (window.__twi || 0)) * (window.__calm ? 0.6 : 1);
  }

  // ---------- 6. ?debug ----------
  const debug = /[?&]debug/.test(location.search);
  let dbg = null, frames = 0, fpsT = performance.now(), fps = 0;
  if (debug) { dbg = document.createElement('pre'); dbg.id = 'jDebug'; document.body.append(dbg); }
  function debugTick() {
    const eng = window.__threeEng; if (!eng || !eng.renderer) return;
    const r = eng.renderer; r.info.autoReset = false;
    frames++; const now = performance.now();
    if (now - fpsT > 500) {
      fps = frames * 1000 / (now - fpsT); frames = 0; fpsT = now;
      const i = r.info, mem = performance.memory ? (performance.memory.usedJSHeapSize >> 20) + ' MB' : '?';
      const c = r.domElement;
      dbg.textContent = `FPS ${fps.toFixed(0)}\nציור ${i.render.calls}\nמשולשים ${(i.render.triangles / 1000).toFixed(0)}K\nגאומטריות ${i.memory.geometries}\nטקסטורות ${i.memory.textures}\nרזולוציה ${c.width}×${c.height}` +
        (typeof resPace !== 'undefined' ? ` (${resPace.scale.toFixed(2)})` : '') + `\nזיכרון JS ${mem}\nצליל ${typeof audio !== 'undefined' && audio ? audio.state : '—'}\nמיקום ${p.x.toFixed(0)}, ${p.z.toFixed(0)}`;
    }
    r.info.reset();
  }

  // ---------- 7. from parchment to the world (after Explore Painting) ----------
  // The loading painting stays until the first 3D frame is drawn, then zooms in and opens onto the city.
  const loadEl = $id('load');
  if (loadEl) {
    const reveal = window.__reveal = () => {
      const r = document.createElement('div'); r.id = 'jReveal'; r.innerHTML = '<i></i>'; document.body.append(r);
      requestAnimationFrame(() => requestAnimationFrame(() => r.classList.add('go')));
      setTimeout(() => r.remove(), 1700);
    };
    if (!loadEl.hidden) { const mo = new MutationObserver(() => { if (loadEl.hidden) { mo.disconnect(); setTimeout(() => { if (!pause || !pause.classList.contains('title')) reveal(); }); } // the title screen reveals the city itself, on "המשך"
      }); mo.observe(loadEl, { attributes: true, attributeFilter: ['hidden'] }); }
  }
  // Fast travel across the land: the parchment map, centred on the destination, covers the jump while the
  // place is built, then zooms in and fades into it.
  if (typeof travelLand === 'function') {
    const go = travelLand, MW = 1736;
    let veil = null, vt = 0;
    travelLand = function (name, la, lo) {
      const r = go.apply(this, arguments);
      if (name === 'ירושלים' || !$id('load')?.hidden || !isFinite(la)) return r;
      const px = (lo - 34.70) * 94370 / 50, py = (32.55 - la) * 111000 / 50;
      if (!veil) { veil = document.createElement('div'); veil.id = 'jVeil'; veil.innerHTML = '<b></b>'; document.body.append(veil); }
      const place = (sc) => { veil.style.backgroundSize = MW * sc + 'px auto'; veil.style.backgroundPosition = `${innerWidth / 2 - px * sc}px ${innerHeight / 2 - py * sc}px`; };
      veil.style.transition = 'none'; place(0.9); veil.querySelector('b').textContent = name || '';
      veil.offsetWidth; veil.style.transition = ''; veil.classList.add('on');
      clearTimeout(vt);
      vt = setTimeout(() => {
        if (!window.__calm) { veil.style.transition = 'opacity 1.1s ease-in, background-size 1.1s cubic-bezier(.5,0,.75,0), background-position 1.1s cubic-bezier(.5,0,.75,0)'; place(4); }
        veil.classList.remove('on');
      }, 1800);
      return r;
    };
  }

  let lastT = 0;
  fx.push((t, cam, player, dayness) => {
    const dt = lastT ? Math.min(0.25, t - lastT) : 0.016; lastT = t;
    try { eyeTick(dt, dayness ?? 1); hintTick(dt); if (debug) debugTick(); } catch (e) { console.warn('play', e); }
  });
  window.__play = { save, load: () => db && load(), get saved() { return saved; }, resume, eye };
})();

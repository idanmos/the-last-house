// Language and accessibility: the settings for both, the language button on the title screen, captions for sounds that matter,
// gentler fights, running with one press, and full keyboard use of the menus. Loads after play.js.
(() => {
'use strict';
const $id = (id) => document.getElementById(id), LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch {} return null; };
let captions = false, runToggle = false;
const en = window.__lang === 'en', body = document.body;

// ---------- settings ----------
const sec = [...document.querySelectorAll('#options .jSecT')].find((e) => __src(e) === 'מצלמה ותצוגה');
if (sec) {
  const card = sec.parentElement.cloneNode(false); card.id = 'jAccess'; card.removeAttribute('hidden');
  const h = sec.cloneNode(false); h.textContent = 'שפה ונגישות'; card.append(h); sec.parentElement.before(card);
  const row = (text, html) => { const l = document.createElement('label'); l.append(text); l.insertAdjacentHTML('beforeend', html); card.append(l); return l.lastElementChild; };
  const lang = row('שפה · Language', '<select id="langPick" data-keep><option value="he">עברית</option><option value="en">English</option></select>');
  lang.value = window.__lang; lang.onchange = () => __setLang(lang.value);
  const check = (text, id, key, apply) => { const i = row(text, `<input type="checkbox" id="${id}">`), on = LS(key) === '1'; i.checked = on; apply(on); i.onchange = () => { apply(i.checked); LS(key, i.checked ? '1' : '0'); }; };
  check('ניגודיות גבוהה', 'highContrast', 'house.contrast', (on) => body.classList.toggle('hc', on));
  check('כתוביות לצלילים', 'captions', 'house.captions', (on) => { captions = on; });
  check('קרבות קלים יותר', 'easyFight', 'house.easy', (on) => { window.__easy = on; });
  if (!/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)) check('ריצה בלחיצה אחת על Shift', 'runToggle', 'house.runToggle', (on) => { runToggle = on; });
}

// ---------- the language button on the title screen ----------
const pause = $id('jPause');
if (pause) { const b = document.createElement('button'); b.id = 'jLang'; b.dataset.keep = ''; b.textContent = en ? 'עברית' : 'שפה'; b.setAttribute('aria-label', en ? 'עברית' : 'English'); b.lang = 'he'; b.onclick = (e) => { e.stopPropagation(); __setLang(en ? 'he' : 'en'); }; pause.append(b); }

// ---------- captions ----------
const cap = document.createElement('div'); cap.id = 'jCap'; cap.setAttribute('role', 'status'); cap.hidden = true; body.append(cap);
let capT = 0;
window.__caption = (s) => { if (!captions) return; cap.textContent = '[' + s + ']'; cap.hidden = false; clearTimeout(capT); capT = setTimeout(() => { cap.hidden = true; }, 4000); };

// ---------- running with one press ----------
addEventListener('keydown', (e) => { if (runToggle && !e.repeat && /^Shift/.test(e.code) && !(e.target.closest && e.target.closest('input,select,textarea'))) { e.stopImmediatePropagation(); $id('run')?.click(); } }, true);

// ---------- choosing the keys (computers) ----------
// The game listens to fixed keys. A chosen key is turned into the fixed one before the game sees it.
const ACTS = [['הליכה קדימה', 'KeyW'], ['הליכה אחורה', 'KeyS'], ['הליכה שמאלה', 'KeyA'], ['הליכה ימינה', 'KeyD'], ['ריצה', 'ShiftLeft'], ['שיחה ומכה', 'KeyE'], ['מיקוד והדיפה', 'KeyQ'], ['החלפת נשק', 'KeyX'], ['רכיבה', 'KeyH'], ['נר שמן', 'KeyL'], ['מפה', 'KeyM'], ['יומן', 'KeyJ']];
let keys = {}; try { keys = JSON.parse(LS('house.keys') || '{}') || {}; } catch {}
const keyOf = (c) => keys[c] || c, name = (c) => c.replace(/^Key|^Digit/, '').replace('ShiftLeft', 'Shift').replace('ArrowUp', '↑').replace('ArrowDown', '↓').replace('ArrowLeft', '←').replace('ArrowRight', '→');
const bare = (t) => t.replace(/[[\]]/g, ''), labels = () => document.querySelectorAll('#jhud kbd').forEach((k) => { const c = k.dataset.code || (k.dataset.code = /^[A-Z]$/.test(bare(k.textContent)) ? 'Key' + bare(k.textContent) : k.textContent === 'Shift' ? 'ShiftLeft' : '-'); if (c !== '-') k.textContent = k.textContent.startsWith('[') ? '[' + name(keyOf(c)) + ']' : name(keyOf(c)); });
let waiting = null;
const remap = (e) => {
  if (e.__mapped || (e.target.closest && e.target.closest('input,select,textarea'))) return;
  if (waiting) { if (e.type === 'keydown') { e.preventDefault(); e.stopImmediatePropagation(); waiting(e.code); } return; }
  const hit = ACTS.find(([, c]) => keyOf(c) === e.code), moved = !hit && keys[e.code] && keys[e.code] !== e.code; // a fixed key whose action moved away does nothing
  if (moved) { e.stopImmediatePropagation(); return; }
  if (!hit || hit[1] === e.code) return;
  e.stopImmediatePropagation(); e.preventDefault();
  const c = hit[1], n = new KeyboardEvent(e.type, { code: c, key: c === 'ShiftLeft' ? 'Shift' : c.slice(3).toLowerCase(), repeat: e.repeat, bubbles: true, cancelable: true }); n.__mapped = true; e.target.dispatchEvent(n);
};
addEventListener('keydown', remap, true); addEventListener('keyup', remap, true);
const card = $id('jAccess');
if (card && !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)) {
  const d = document.createElement('details'); d.id = 'jKeyPick'; d.innerHTML = '<summary>בחירת מקשים</summary><p>לוחצים על פעולה ואז על המקש הרצוי.</p><div></div><button type="button">חזרה למקשים הרגילים</button>'; card.append(d);
  const box = d.querySelector('div'), draw = () => { box.textContent = ''; for (const [t, c] of ACTS) { const b = document.createElement('button'); b.type = 'button'; const s = document.createElement('span'), k = document.createElement('kbd'); s.textContent = t; k.textContent = name(keyOf(c)); b.append(s, k);
    b.onclick = () => { k.textContent = '…'; waiting = (code) => { waiting = null; if (code !== 'Escape' && code !== 'Tab') { const other = ACTS.find((a) => a[1] !== c && keyOf(a[1]) === code); if (other) keys[other[1]] = keyOf(c); keys[c] = code; for (const q in keys) if (keys[q] === q) delete keys[q]; LS('house.keys', JSON.stringify(keys)); } draw(); labels(); }; }; box.append(b); } };
  d.querySelector(':scope > button').onclick = () => { keys = {}; LS('house.keys', '{}'); draw(); labels(); };
  draw(); setTimeout(labels, 3000);
}

// ---------- a report to copy: how fast the game runs here, and what went wrong ----------
// Frames are counted in five-second pieces while the game is being played. Nothing leaves the device unless the player pastes it.
const pace = [], stops = []; let n5 = 0, t5 = 0, tl = 0; // stops: pauses of over half a second (loading, or the page was in the background)
(window.__frameFX || (window.__frameFX = [])).push(() => { const t = performance.now(), gap = t - tl; tl = t; if (gap > 500) { if (t5 && !document.hidden && stops.length < 50) stops.push(Math.round(gap)); t5 = t; n5 = 0; return; } if (!t5 || t - t5 > 9000 || document.hidden) { t5 = t; n5 = 0; return; } n5++; if (t - t5 >= 5000) { pace.push([Math.round(n5 * 10000 / (t - t5)) / 10, typeof p !== 'undefined' ? Math.round(p.x) + ',' + Math.round(p.z) : '']); if (pace.length > 120) pace.shift(); t5 = t; n5 = 0; } });
// The run is written down every five seconds, so after a restart the report can still tell about the run before it and how it ended
const RUN = 'house.run'; let past = null, left = ''; try { past = JSON.parse(localStorage.getItem(RUN)); } catch {}
const born = Date.now(), note = () => { if (document.getElementById('load')?.hidden) LS(RUN, JSON.stringify({ t: Date.now(), born, left, text: now().join('\n') })); };
setInterval(() => { if (!document.hidden) note(); }, 5000);
addEventListener('pagehide', () => { left = 'the page was closed or reloaded'; note(); }); addEventListener('pageshow', () => { left = ''; });
document.addEventListener('visibilitychange', () => { left = document.hidden ? 'the page was in the background' : ''; note(); });
const before = () => past && past.text ? ['', '--- the run before this one: ' + Math.round((past.t - past.born) / 1000) + ' s, ended ' + Math.round((born - past.t) / 1000) + ' s before this one began, ' + (past.left || 'cut off with no warning (the device may have closed it)'), String(past.text)] : [];
const report = window.__report = () => [...now(), ...before()].join('\n');
const now = () => {
  const E = window.__threeEng, c = E && E.renderer && E.renderer.domElement, S = pace.map((q) => q[0]).sort((a, b) => a - b), slow = [...pace].sort((a, b) => a[0] - b[0]).slice(0, 4), R = window.__perf || {}, ver = (document.querySelector('script[src^="three_engine"]') || {}).src || '';
  return ['The Last House, version ' + (ver.split('v=')[1] || '?'), navigator.userAgent, 'screen ' + innerWidth + 'x' + innerHeight + ' @' + devicePixelRatio + ', drawn ' + (c ? c.width + 'x' + c.height : '?'),
    S.length ? 'frames per second: middle ' + S[S.length >> 1] + ', highest ' + S[S.length - 1] + ' (' + S.length * 5 + ' s of play)\nslowest: ' + slow.map((q) => q[0] + ' at ' + q[1]).join(', ') + '\npauses: ' + (stops.length ? stops.length + ', longest ' + Math.max(...stops) + ' ms' : 'none') + '\nscript ' + (R.js || 0).toFixed(1) + ' ms a frame, ' + (typeof resPace !== 'undefined' ? 'aim ' + resPace.aim + ', scale ' + resPace.scale.toFixed(2) + ', detail ' + (window.__detail ?? 0).toFixed(2) + ', level ' + level + (window.__lowFx ? ', low effects' : '') : '') + ', people ' + (typeof visibleCrowd !== 'undefined' ? visibleCrowd.length : '?') + ', animals ' + (window.__gait ? window.__gait.drawn : '?') : 'frames per second: play for a few seconds first',
    'place ' + (typeof p !== 'undefined' ? [p.x, p.y, p.z].map(Math.round).join(',') : '?') + ', hour ' + (typeof hour !== 'undefined' ? hour.toFixed(1) : '?'), 'faults: ' + (window.__faults.list.map((f) => f.at + ' ' + f.m + (f.n > 1 ? ' x' + f.n : '')).join('\n  ') || 'none'), 'saved ' + (window.__saving ? window.__saving() : '?') + ', graphics ' + (R0() || '?')];
};
const R0 = () => { const E = window.__threeEng, m = E && E.renderer && E.renderer.info; return m && m.memory.geometries + ' shapes, ' + m.memory.textures + ' pictures, ' + m.programs.length + ' shaders'; };
if (card) {
  const d = document.createElement('details'); d.id = 'jReport'; d.innerHTML = '<summary>דוח ביצועים ותקלות</summary><p>כמה מהר המשחק רץ במכשיר הזה, ומה השתבש. הדוח נשאר אצלכם עד שתדביקו אותו למישהו.</p><pre data-keep dir="ltr"></pre><button type="button">העתקת הדוח</button>'; card.append(d);
  const out = d.querySelector('pre'), b = d.querySelector('button'); d.addEventListener('toggle', () => { if (d.open) out.textContent = report(); });
  b.onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(out.textContent); } catch { const r = document.createRange(); r.selectNodeContents(out); const q = getSelection(); q.removeAllRanges(); q.addRange(r); ok = document.execCommand('copy'); } b.textContent = ok ? 'הדוח הועתק' : 'סמנו את הטקסט והעתיקו'; setTimeout(() => { b.textContent = 'העתקת הדוח'; }, 2500); };
}

// ---------- keyboard in the menus: arrows move between the buttons ----------
addEventListener('keydown', (e) => {
  if (!pause || pause.hidden || !/^Arrow(Up|Down)$/.test(e.key)) return;
  const L = [...pause.querySelectorAll('button')].filter((b) => b.offsetParent !== null), i = L.indexOf(document.activeElement), n = L.length;
  if (n) { e.preventDefault(); e.stopImmediatePropagation(); L[(i + (e.key === 'ArrowDown' ? 1 : -1) + n) % n].focus(); }
}, true);
if (pause) { pause.setAttribute('role', 'dialog'); pause.setAttribute('aria-label', 'תפריט'); }
})();

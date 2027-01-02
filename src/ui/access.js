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
  if (window.__stickSide && (matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 1)) { const s = row('צד הידית', '<select id="stickSide"><option value="right">ימין</option><option value="left">שמאל, הכפתורים מימין</option></select>'); s.value = __stickSide(); s.onchange = () => __stickSide(s.value); }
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
const ACTS = [['הליכה קדימה', 'KeyW'], ['הליכה אחורה', 'KeyS'], ['הליכה שמאלה', 'KeyA'], ['הליכה ימינה', 'KeyD'], ['ריצה', 'ShiftLeft'], ['מעוף ונחיתה', 'KeyZ'], ['שיחה ומכה', 'KeyE'], ['מצלמה', 'KeyV'], ['הדיפה בקרב', 'KeyQ'], ['החלפת נשק', 'KeyX'], ['רכיבה', 'KeyH'], ['נר שמן', 'KeyL'], ['מפה', 'KeyM'], ['יומן', 'KeyJ']];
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
// What was built (window.__did) and which files were on the way tells what each pause was for.
const did = [], files = { asked: 0, now: new Map(), bad: [] }; // now: name -> { n, since }; a Set by name lost count when the same file was asked twice, and said nothing about how long window.__did = (what, ms) => { if (ms > 30) { did.push([performance.now(), what, Math.round(ms)]); if (did.length > 200) did.shift(); } };
{ const f0 = window.fetch, nameOf = (u) => String(u && u.url || u).split('?')[0].split('/').slice(-2).join('/').slice(-40);
  window.fetch = function (u) { const n = nameOf(u), t0 = performance.now(); files.asked++; const q = files.now.get(n) || { n: 0, since: t0 }; q.n++; q.since = Math.min(q.since, t0); files.now.set(n, q);
    const done = () => { if (--q.n <= 0) files.now.delete(n); };
    const bad = (e) => { if (files.bad.length < 12) files.bad.push(n + ' ' + (e && e.name === 'AbortError' ? 'aborted after ' + Math.round((performance.now() - t0) / 1000) + ' s' : e && e.message || e)); }; // an abort used to be left out, so a timed-out pack was invisible here
    return f0.apply(this, arguments).then((r) => { done(); if (!r.ok) bad(r.status); return r; }, (e) => { done(); bad(e); throw e; }); }; }
const onWay = () => { const t = performance.now(); return [...files.now].sort((a, b) => a[1].since - b[1].since).map(([n, q]) => n + (q.n > 1 ? ' x' + q.n : '') + ' ' + Math.round((t - q.since) / 1000) + 's'); };
// time in another tab is not a pause of the game
let awayMs = 0, awayAt = document.hidden ? performance.now() : 0; window.__away = () => awayMs + (awayAt ? performance.now() - awayAt : 0);
document.addEventListener('visibilitychange', () => { const t = performance.now(); if (document.hidden) awayAt ||= t; else { if (awayAt) awayMs += t - awayAt; awayAt = 0; tl = t; t5 = 0; } });
// a phone stops the frames before it tells the page that the player went to another app or locked the screen: a pause with such news in it, or just after it, is an absence
const news = () => { const t = performance.now(); lastNews = t; for (const q of stops) if (t - q.end < 1500) q.gone = true; }; let lastNews = -1e9;
for (const e of ['blur', 'focus', 'pagehide', 'pageshow']) addEventListener(e, news); document.addEventListener('visibilitychange', news);
// how even the frames are: an average of 60 hides one long frame in every twenty
// Frame gaps below 500 ms during play. Longer pauses have their own report.
// Fixed bins keep the cost independent of the length of the session.
function frameHistogram() {
  const bins = new Uint32Array(501);
  let total = 0;
  function add(ms) {
    if (ms > 0 && ms < 500) { bins[Math.ceil(ms)]++; total++; }
  }
  function percentile(fraction) {
    let left = Math.ceil(total * fraction);
    for (let i = 1; i < bins.length; i++) if ((left -= bins[i]) <= 0) return i;
  }
  function summary() {
    return total ? 'p50/p95/p99 (ms) ' + [0.5,0.95,0.99].map(percentile).join('/') + ' (' + total + ' frames)' : 'no samples';
  }
  return {add,summary};
}
const playGaps = frameHistogram(), turnGaps = frameHistogram();
function timingReport() {
  const playable = performance.getEntriesByName('house-playable')[0];
  return 'playable ' + (playable ? Math.round(playable.startTime) + ' ms' : 'pending') +
    '\nframe gaps under 500 ms: ' + playGaps.summary() + '\nturning: ' + turnGaps.summary();
}
const even = { n: 0, long: 0, turn: 0, turnLong: 0, yaw: 0, usual: 16.7 };
const pace = [], stops = []; let n5 = 0, t5 = 0, tl = 0; // stops: pauses of over half a second (loading, or the page was in the background)
window.__recordFrame = () => { const t = performance.now(), gap = t - tl; tl = t; { const turning = Math.abs(yaw - even.yaw) > 0.002; even.yaw = yaw; if (gap < 500 && !document.hidden && !window.__arriving && document.getElementById('load')?.hidden) { playGaps.add(gap); if (turning) turnGaps.add(gap); even.usual += (Math.min(gap, 50) - even.usual) * 0.01; const l = gap > even.usual * 1.6; even.n++; even.long += l; if (turning) { even.turn++; even.turnLong += l; } } } if (gap > 500) { if (t5 && !document.hidden && stops.length < 50) stops.push({ end: t, gone: lastNews > t - gap - 1500, ms: Math.round(gap), at: Math.round((t - gap) / 1000), arriving: !!window.__arriving || !document.getElementById('load')?.hidden, x: Math.round(p.x), z: Math.round(p.z), did: did.filter((q) => q[0] > t - gap - 50).map((q) => q[1] + ' ' + q[2]).slice(-4), files: onWay().slice(0, 3) }); t5 = t; n5 = 0; return; } if (!t5 || t - t5 > 9000 || document.hidden || window.__arriving) { t5 = t; n5 = 0; return; } n5++; if (t - t5 >= 5000) { pace.push([Math.round(n5 * 10000 / (t - t5)) / 10, typeof p !== 'undefined' ? Math.round(p.x) + ',' + Math.round(p.z) : '']); if (pace.length > 120) pace.shift(); t5 = t; n5 = 0; } };
// The run is written down every five seconds, so after a restart the report can still tell about the run before it and how it ended
const RUN = 'house.run'; let past = null, left = ''; try { past = JSON.parse(localStorage.getItem(RUN)); } catch {}
const born = Date.now(), note = () => { if (document.getElementById('load')?.hidden) LS(RUN, JSON.stringify({ t: Date.now(), born, left, text: now().join('\n') })); }, clock = (t) => new Date(t).toISOString().slice(11, 19) + ' UTC';
setInterval(() => { if (!document.hidden) note(); }, 5000);
addEventListener('pagehide', () => { left = 'the page was closed or reloaded'; note(); }); addEventListener('pageshow', () => { left = ''; });
document.addEventListener('visibilitychange', () => { left = document.hidden ? 'the page was in the background' : ''; note(); });
const before = () => past && past.text ? ['', '--- the run before this one: began ' + clock(past.born) + ', ' + Math.round((past.t - past.born) / 1000) + ' s, ended ' + Math.round((born - past.t) / 1000) + ' s before this one began, ' + (past.left || 'cut off with no warning (the device may have closed it)'), String(past.text)] : [];
const report = window.__report = () => [...now(), 'this run began ' + clock(born) + ', opened by ' + (performance.getEntriesByType('navigation')[0] || {}).type, ...before()].join('\n');
const now = () => {
  const E = window.__threeEng, c = E && E.renderer && E.renderer.domElement, S = pace.map((q) => q[0]).sort((a, b) => a - b), slow = [...pace].sort((a, b) => a[0] - b[0]).slice(0, 4), R = window.__perf || {};
  return ['The Last House, version ' + document.documentElement.dataset.version, navigator.userAgent, 'screen ' + innerWidth + 'x' + innerHeight + ' @' + devicePixelRatio + ', drawn ' + (c ? c.width + 'x' + c.height : '?'),
    timingReport(),
    S.length ? 'frames per second: middle ' + S[S.length >> 1] + ', highest ' + S[S.length - 1] + ' (' + S.length * 5 + ' s of play)\nslowest: ' + slow.map((q) => q[0] + ' at ' + q[1]).join(', ') + '\nuneven frames: ' + (100 * even.long / Math.max(1, even.n)).toFixed(1) + '% of all, ' + (100 * even.turnLong / Math.max(1, even.turn)).toFixed(1) + '% while the view turns' + (window.__shaderGate ? '; shaders made in play: ' + (window.__shaderGate.stats.late.length ? window.__shaderGate.stats.late.length + ' (' + window.__shaderGate.stats.late.slice(-6).join(', ') + ')' : 'none') : '') + '; graphics ' + chip() + '\npauses: ' + pauses() + '\nscript ' + (R.js || 0).toFixed(1) + ' ms a frame, ' + (typeof resPace !== 'undefined' ? 'aim ' + resPace.aim + ', scale ' + resPace.scale.toFixed(2) + ', detail ' + (window.__detail ?? 0).toFixed(2) + ', level ' + level + (window.__lowFx ? ', low effects' : '') : '') + ', animals ' + (window.__gait ? window.__gait.drawn : '?') : 'frames per second: play for a few seconds first',
    'place ' + (typeof p !== 'undefined' ? [p.x, p.y, p.z].map(Math.round).join(',') : '?') + ', hour ' + (typeof hour !== 'undefined' ? hour.toFixed(1) : '?'), ...where(), 'faults: ' + (window.__faults.list.map((f) => f.at + ' ' + f.m + (f.n > 1 ? ' x' + f.n : '')).join('\n  ') || 'none'), 'saved ' + (window.__saving ? window.__saving() : '?') + ', graphics ' + (R0() || '?')];
};
let chipName = ''; const chip = () => { if (!chipName) try { const g = window.__threeEng.renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); chipName = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)); } catch { return '?'; } return chipName; };
let mine = false; (window.__frameFX ||= []).push(() => { const E = window.__threeEng, i = E && E.renderer && E.renderer.info; if (!i || !i.autoReset && !mine || /[?&]debug/.test(location.search)) return; if (mine) window.__drawn = i.render.calls + ' draws, ' + Math.round(i.render.triangles / 1000) + ' thousand triangles a frame'; mine = true; i.autoReset = false; i.reset(); });
const pauses = () => { const A = stops.filter((q) => !q.arriving && !q.gone), B = stops.filter((q) => q.arriving && !q.gone).length, top = [...A].sort((a, b) => b.ms - a.ms).slice(0, 5).sort((a, b) => a.at - b.at);
  return (A.length ? A.length + ' in play' : 'none in play') + (B ? ', ' + B + ' behind the curtain' : '') + top.map((q) => '\n  ' + q.ms + ' ms at second ' + q.at + ', ' + q.x + ',' + q.z + (q.did.length ? ', ' + q.did.join(', ') : '') + (q.files.length ? ', files on the way: ' + q.files.join(' ') : '')).join(''); };
// the place, who is there, what is loaded and how long each arrival took
const where = () => { const L = [], E = window.__threeEng, i = E && E.renderer && E.renderer.info; if (typeof p === 'undefined') return L; const D = (x, z) => Math.hypot(x - p.x, z - p.z), sites = (window.__landSites || []).filter((s) => s.id !== 'temple'); // the Temple Mount is drawn with the city
  const near = sites.map((s) => { const [x, z] = landGame(s.lat, s.lon); return [Math.round(D(x, z)), s.id]; }).sort((a, b) => a[0] - b[0]).slice(0, 3), built = window.__builtSites;
  L.push('near: ' + near.map(([d, id]) => id + ' ' + d + ' m ' + (built && built.has(id) ? 'built' : built && built.has('x' + id) ? 'made by its own file' : 'NOT BUILT')).join(', '));
  if (window.__baked) for (const s of __baked.sites.values()) if (s.on || s.busy || s.failed) L.push('detailed site ' + s.id + ': ' + (s.failed ? 'FAILED' : s.busy ? 'loading' : s.list.map((c) => c.m).reduce((a, m) => (m.forEach((q, k) => { if (q) a[k]++; }), a), [0, 0, 0]).join('/') + ' of ' + s.list.length + ' pieces fine/middle/far'));
  const V = window.__avenue; L.push('people: ' + crowd.filter((n) => D(n.x, n.z) < 85).length + ' walking and ' + (V && V.near ? V.near(p.x, p.z, 85) : 0) + ' standing within 85 m, ' + (typeof visibleCrowd !== 'undefined' ? visibleCrowd.length : '?') + ' walking in view, cloth ' + (V && V.people ? 'ready' : 'not loaded'));
  const w = (window.__areaBusy || []).map((f) => { try { return f(p.x, p.z, true); } catch (e) { return 'error: ' + (e && e.message || e); } }).filter(Boolean); // peek: asking must not start the loading it asks about
  const way = onWay(); L.push('still loading: ' + (w.join(', ') || 'nothing') + '; files ' + files.asked + ' asked, ' + way.length + ' on the way' + (way.length ? ' (' + way.slice(0, 6).join(', ') + ')' : '') + ', failed: ' + (files.bad.join(', ') || 'none'));
  if (typeof districtStream !== 'undefined' && districtStream.active) { const q = districtStream.stats(); L.push('city packs: ' + q.pages + ' in, ' + (q.extra / 1048576).toFixed(1) + ' of ' + (q.limit / 1048576).toFixed(0) + ' MB' + (q.running ? ', loading ' + q.running + ' for ' + q.runningFor + ' s' : '') + (q.early.length ? ', fetched ahead ' + q.early.join(', ') : '') + (q.pending ? ', settling ' + q.pending : '') + (q.want && q.want !== q.running ? ', next wanted ' + q.want + (q.held ? ' (held for pace)' : '') : '') + (q.locked ? ', STOPPED after failures, tries again in ' + q.lockedFor + ' s' : '') + (q.previous ? ', last given up ' + q.previous : '')); }
  for (const a of (window.__arrivals || []).slice(-4)) L.push('arrival at ' + (a.name || '?') + ': ' + (a.ms / 1000).toFixed(1) + ' s (' + Object.entries(a.parts).filter((q) => q[1] > 200).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => k + ' ' + (v / 1000).toFixed(1)).join(', ') + ')' + (a.late ? ', OPENED WITHOUT ' + a.late : ''));
  if (did.length) L.push('longest work: ' + [...did].sort((a, b) => b[2] - a[2]).slice(0, 6).map((q) => q[1] + ' ' + q[2] + ' ms').join(', '));
  // A small picture that took 291 s could not be explained from its duration alone: say where the time went.
  // queued = before the request left, waiting = for the first byte, coming = the rest; fields a browser hides are left out.
  const big = performance.getEntriesByType('resource').sort((a, b) => b.duration - a.duration).slice(0, 3);
  if (big.length) L.push('slowest files: ' + big.map((r) => { const part = []; if (r.fetchStart > r.startTime) part.push('queued ' + ((r.fetchStart - r.startTime) / 1000).toFixed(1)); if (r.responseStart > 0 && r.requestStart > 0) part.push('waiting ' + ((r.responseStart - r.requestStart) / 1000).toFixed(1)); if (r.responseEnd > r.responseStart && r.responseStart > 0) part.push('coming ' + ((r.responseEnd - r.responseStart) / 1000).toFixed(1)); if (r.transferSize) part.push(Math.round(r.transferSize / 1024) + ' KB'); if (r.initiatorType) part.push(r.initiatorType); if (r.nextHopProtocol) part.push(r.nextHopProtocol);
    return r.name.split('?')[0].split('/').slice(-2).join('/').slice(-40) + ' ' + (r.duration / 1000).toFixed(1) + ' s' + (part.length ? ' (' + part.join(', ') + ')' : ''); }).join(', '));
  if (i) L.push('drawn: ' + (window.__drawn || '?') + (performance.memory ? ', memory ' + (performance.memory.usedJSHeapSize >> 20) + ' MB' : '')); const n = navigator.connection; if (n && n.effectiveType) L.push('network ' + n.effectiveType); return L; };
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

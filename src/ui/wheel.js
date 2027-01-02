// The wheel of the animals: one button for the eagle, the horse, the donkey and the camel.
// Press it, slide towards an animal and let go; or tap it, and tap an animal. The middle is for getting off. What an animal does is in game/mounts.js.
(() => { 'use strict';
const M = window.__mounts, btn = document.getElementById('jMount'), KINDS = ['eagle', 'horse', 'donkey', 'camel'], NAME = ['נשר', 'סוס', 'חמור', 'גמל']; // clockwise from the top
const SAY = ['ממריאים ונוחתים בכל מקום', 'המהיר ביותר בדרך', 'נוח בסמטה הצרה', 'מושב גבוה, צעד ארוך'], OFF = ['', 'מהסוס', 'מהחמור', 'מהגמל'];
const box = document.createElement('div'); box.id = 'mWheel'; box.hidden = true;
box.innerHTML = '<div class="wheel"><img src="ui/mounts_w.webp" alt=""><img class="lit" src="ui/mounts_l.webp" alt="">' + KINDS.map((k, i) => `<button class="s${i}"><img src="ui/an_${k}.webp?v=135" alt=""><b>${NAME[i]}</b></button>`).join('') + '<button class="mid"><b></b><small></small></button></div>';
document.body.append(box); for (const q of box.querySelectorAll('img')) q.draggable = false;
const ring = box.firstChild, lit = box.querySelector('.lit'), cells = [...box.querySelectorAll('button')], mid = cells[4], [head, note] = mid.children;
let approaching = null;
let sel = -1, held = null, from = 0; // sel: 0..3 an animal, 4 the middle, -1 nothing; held: where the press on the button began

function mark(i) {
  if (i === sel) return; sel = i; lit.style.display = i >= 0 && i < 4 ? '' : 'none'; lit.style.transform = `rotate(${i * 90}deg)`; cells.forEach((c, k) => c.classList.toggle('on', k === i)); if (i >= 0) pulseHaptic(8);
  const cur = KINDS.indexOf(M.now()), k = i >= 0 && i < 4 ? i : -1, no = k >= 0 && M.why(KINDS[k]);
  if (approaching && k < 0) {
    head.textContent = 'ביטול קריאה';
    note.textContent = NAME[KINDS.indexOf(approaching.mount)] + ' בדרך';
    return;
  }
  head.textContent = k < 0 ? (cur > 0 ? 'ירידה' : 'על מי עולים?') : k === cur ? 'ירידה' : NAME[k]; note.textContent = no || (k < 0 || k === cur ? OFF[Math.max(0, cur)] : SAY[k]); }
M.open = () => {
  if (!box.hidden) return; const no = M.why('eagle'); if (no) { toast(no + '.'); return; }
  approaching = M.approaching();
  const now = M.now();
  mid.setAttribute('aria-label', approaching ? 'ביטול קריאה' : now ? 'ירידה' : 'סגירה');
  KINDS.forEach((k, i) => { const w = M.why(k); cells[i].classList.toggle('no', !!w); cells[i].classList.toggle('now', k === now); cells[i].setAttribute('aria-label', NAME[i] + (w ? ' · ' + w : k === now ? ' · ירידה' : '')); });
  sel = -2; mark(-1); box.hidden = false; from = performance.now(); };
const shut = () => { box.hidden = true; held = null; };
const choose = (i) => { shut(); if (i === 4) { if (approaching) M.cancelCall(approaching); else M.off(); } else if (i >= 0) M.call(KINDS[i]); };
const way = (dx, dy) => Math.round(((Math.atan2(dx, -dy) / Math.PI * 2) + 4) % 4) % 4;
function at(x, y) { const r = ring.getBoundingClientRect(), dx = x - r.left - r.width / 2, dy = y - r.top - r.height / 2, d = Math.hypot(dx, dy) / r.width; return d < 0.19 ? 4 : d < 0.52 ? way(dx, dy) : -1; }
function slide(x, y) { const i = at(x, y), dx = x - held.x, dy = y - held.y; if (Math.hypot(dx, dy) > 26) held.moved = true; mark(i >= 0 ? i : Math.hypot(dx, dy) > 26 ? way(dx, dy) : -1); } // on the wheel it is what lies under the finger, elsewhere the direction of the slide

btn.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); if (M.now() === 'eagle') return M.call('eagle'); M.open(); if (box.hidden) return; held = { id: e.pointerId, x: e.clientX, y: e.clientY }; btn.setPointerCapture?.(e.pointerId); });
btn.addEventListener('pointermove', (e) => { if (held && e.pointerId === held.id) slide(e.clientX, e.clientY); });
btn.addEventListener('pointerup', (e) => { if (!held || e.pointerId !== held.id) return; const { moved } = held; held = null; if (moved) choose(sel); }); // a tap leaves the wheel open
btn.addEventListener('pointercancel', shut);
btn.addEventListener('click', (e) => { if (!e.detail) M.now() === 'eagle' ? M.call('eagle') : M.open(); }); // from the keyboard or a screen reader
box.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons) mark(at(e.clientX, e.clientY)); });
box.addEventListener('pointerdown', (e) => { e.preventDefault(); mark(at(e.clientX, e.clientY)); });
box.addEventListener('pointerup', (e) => { const i = at(e.clientX, e.clientY); mark(i); choose(i); });
cells.forEach((c, i) => c.addEventListener('click', (e) => { if (!e.detail && !box.hidden) choose(i); }));

// The key H and the button Y: held with the mouse or the stick, or tapped. A short tap while riding is getting off.
M.key = (down) => { if (down) { if (M.now() === 'eagle') return M.call('eagle'); if (box.hidden) M.open(); else shut(); return; } if (box.hidden) return; if (sel >= 0) choose(sel); else if ((p.riding || approaching) && performance.now() - from < 260) choose(4); };
M.stick = (q) => { if (box.hidden) return false; const x = q.lookX || q.x, y = q.lookY || q.y; if (Math.hypot(x, y) > 0.5) mark(way(x, -y)); q.x = q.y = q.lookX = q.lookY = 0; return true; };
M.pick = () => choose(sel); M.shut = shut;
addEventListener('keyup', (e) => { if (e.code === 'KeyH') M.key(false); });
addEventListener('keydown', (e) => { if (box.hidden) return; const n = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3 }[e.code], a = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 }[e.code];
  if (n != null) choose(n); else if (a != null) mark(a); else if (e.code === 'Enter' && sel >= 0) choose(sel); else if (e.code === 'Escape') shut(); else return; e.preventDefault(); e.stopImmediatePropagation(); }, true);
addEventListener('blur', shut);
$('ride').onclick = M.open;
})();

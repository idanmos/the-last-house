// The phone as a remote control, the side of the phone: the page of the link with #remote. The game itself is not loaded (see
// the first script of index.html). Everything it knows goes out as one small state, through the live room of the page:
// x, y the stick, lx, ly how far the finger has turned the view in all, b the buttons held (as on a gamepad), t the clock.
(() => {
'use strict';
let en = false; try { en = localStorage.getItem('house.lang') === 'en'; } catch {}
const T = en ? { find: 'Looking for the game on the computer', on: 'Connected to the game', none: 'The remote works on claude.ai, signed in to the same account as on the computer', look: 'Drag to look around', ms: 'delay' }
  : { find: 'מחפש את המשחק במחשב', on: 'מחובר למשחק', none: 'השלט עובד ב־claude.ai, באותו חשבון שמחובר במחשב', look: 'גררו כאן כדי להסתכל', ms: 'השהיה' };
const B = [[0, 'm_hand', en ? 'Talk, strike' : 'שיחה, מכה'], [3, 'm_dismount', en ? 'Animals' : 'חיות'], [1, 'm_center', en ? 'Back, parry' : 'חזרה, הדיפה'], [2, 'm_camera', en ? 'Camera' : 'מצלמה'], [8, 'm_map', en ? 'Map' : 'מפה']];
const css = `html,body{margin:0;height:100%;background:#17110b;color:#f0dfb8;font:15px/1.35 system-ui,sans-serif;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
#pad{position:fixed;inset:0;display:grid;direction:ltr;grid-template:1fr auto minmax(230px,42%)/1fr;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);background:radial-gradient(120% 70% at 50% 100%,#4a3319,#17110b 75%)}
#look{direction:${en ? "ltr" : "rtl"};position:relative;display:grid;place-content:center;text-align:center;color:#b79f74}#state{position:absolute;inset:14px 16px auto;color:#f0dfb8}
#keys{display:flex;justify-content:center;gap:10px;padding:6px 8px}#keys button{flex:0 1 74px;min-width:0;border:0;background:none;color:inherit;font:inherit;font-size:12px;padding:0;touch-action:none}#keys img{display:block;width:62px;height:62px;margin:0 auto 3px;pointer-events:none}#keys .on img{transform:scale(.9);filter:brightness(1.3)}
#zone{position:relative}#ring,#knob{position:absolute;border-radius:50%;pointer-events:none;translate:-50% -50%}#ring{width:170px;height:170px;border:3px solid #a98345;background:#0006;left:calc(100% - 130px);top:50%}#knob{width:74px;height:74px;left:50%;top:50%;background:radial-gradient(circle at 40% 32%,#e8c988,#8a642d)}#ring.run{border-color:#ffd98a;box-shadow:0 0 22px #ffcf7a80}
@media(orientation:landscape){#pad{grid-template:1fr auto/1fr minmax(250px,44%)}#zone{grid-area:1/2/3/3}#ring{left:55%}#keys{gap:14px}}`;
const start = () => {
  const room$ = Promise.resolve(window.claude?.use?.('room')).catch(() => null);
  document.title = en ? 'The Last House, remote' : 'הבית האחרון, שלט';
  document.head.append(Object.assign(document.createElement('style'), { textContent: css }));
  document.body.innerHTML = `<div id="pad" lang="${en ? 'en' : 'he'}"><div id="look"><div id="state" role="status">${T.find}</div>${T.look}</div><div id="keys">${B.map(([i, f, s]) => `<button data-i="${i}"><img src="ui/${f}.webp" alt="">${s}</button>`).join('')}</div><div id="zone"><div id="ring"><div id="knob"></div></div></div></div>`;
  const $ = (id) => document.getElementById(id), S = { pad: 1, x: 0, y: 0, lx: 0, ly: 0, b: 0, t: 0 }, say = (s) => { if ($('state').textContent !== s) $('state').textContent = s; };
  let room = null, run = 0, held = 0;
  const send = () => { S.b = held | run << 7; room?.presence(S).catch(() => {}); };
  // the stick comes to the thumb; pushed to the end, it runs
  let thumb = null, R = null; const ring = $('ring'), knob = $('knob');
  const push = (e) => { if (e.pointerId !== thumb) return; const x = (e.clientX - R.x) / 62, y = (e.clientY - R.y) / 62, m = Math.hypot(x, y), k = Math.max(1, m); S.x = +(x / k).toFixed(3); S.y = +(y / k).toFixed(3); run = m > 1.15 ? 1 : 0; ring.classList.toggle('run', !!run); knob.style.transform = `translate(${S.x * 52}px,${S.y * 52}px)`; send(); };
  $('zone').onpointerdown = (e) => { if (thumb !== null) return; thumb = e.pointerId; $('zone').setPointerCapture(thumb); const z = $('zone').getBoundingClientRect(); R = { x: e.clientX, y: e.clientY }; ring.style.left = e.clientX - z.left + 'px'; ring.style.top = e.clientY - z.top + 'px'; push(e); };
  $('zone').onpointermove = push;
  $('zone').onlostpointercapture = (e) => { if (e.pointerId !== thumb) return; thumb = null; S.x = S.y = run = 0; ring.className = ''; ring.style.left = ring.style.top = knob.style.transform = ''; send(); };
  // the view
  let eye = null; const L = $('look');
  L.onpointerdown = (e) => { if (eye) return; eye = { id: e.pointerId, x: e.clientX, y: e.clientY }; L.setPointerCapture(e.pointerId); };
  L.onpointermove = (e) => { if (e.pointerId !== eye?.id) return; S.lx += e.clientX - eye.x; S.ly += e.clientY - eye.y; eye.x = e.clientX; eye.y = e.clientY; send(); };
  L.onlostpointercapture = (e) => { if (e.pointerId === eye?.id) eye = null; };
  // the buttons; a quick tap is held long enough to arrive
  for (const b of $('keys').children) { const bit = 1 << b.dataset.i; let at = 0;
    b.onpointerdown = (e) => { b.setPointerCapture(e.pointerId); at = performance.now(); held |= bit; b.className = 'on'; send(); };
    b.onlostpointercapture = () => { b.className = ''; setTimeout(() => { held &= ~bit; send(); }, Math.max(0, 140 - (performance.now() - at))); }; }
  const drop = () => { held = run = S.x = S.y = 0; send(); }; addEventListener('blur', drop); document.addEventListener('visibilitychange', drop); document.oncontextmenu = (e) => e.preventDefault();
  const awake = () => { if (!document.hidden) navigator.wakeLock?.request('screen').catch(() => {}); }; addEventListener('pointerup', awake, { once: true });
  setInterval(() => { S.t = Math.round(performance.now()); send(); }, 300); // the game lets go of a remote that fell silent
  const none = () => { room = null; say(T.none); };
  let ms = 0; const slow = setTimeout(() => { if (!room) none(); }, 15000);
  room$.then((r) => { clearTimeout(slow); if (!r) return none(); room = r; say(T.find); send();
    r.onPeers(({ peers }) => { const g = peers.find((o) => o.isMe && !o.sameTab && o.presence.game); if (!g) return say(T.find);
      const e = g.presence.echo; if (Number.isFinite(e) && e !== push.last) { push.last = e; const d = (performance.now() - e) / 2; ms = ms ? ms * 0.8 + d * 0.2 : d; }
      say(`${T.on} · ${T.ms} ${Math.round(ms)} ms`); }, none); });
};
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start); else start();
})();

// Arriving at a place. Nothing may load or sharpen in front of the player, so every jump (a link, the map, a saved game, a story)
// goes behind a curtain that opens only when the whole area is ready: ground, buildings, people, shaders and pictures.
// Any part of the game that loads things of its own adds a function to window.__areaBusy: it returns a short word while
// something near the player is still on its way, otherwise a false value. Called with (x, z, true) it is only being
// asked, for the report: it must then start nothing, fetch nothing and build nothing, only say what is on its way.
(() => {
const busy = window.__areaBusy ||= [], $a = (id) => document.getElementById(id), log = window.__arrivals = [], sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const LIMIT = 90000, LEAP = 120; // a place that is still not ready after 90 seconds of waiting is shown as it is
let at = null, job = null;
const waiting = () => { const out = []; if (window.__linkWait) return ['place']; if (!window.__regions) out.push('land'); for (const f of busy) { let w = ''; try { w = f(p.x, p.z); } catch (e) { console.warn('arrival', e); window.__faults?.note('still-loading check failed: ' + (e && e.message || e)); } if (w) out.push(w); } return out; };
const frames = async (n) => { const f = framesShown, t = performance.now(); while (framesShown < f + n && performance.now() - t < 15000) await sleep(20); };

// waits until nothing is on its way for a few looks in a row; writes down how long each thing was waited for
async function settle(rec, show) {
  let quiet = 0, t = performance.now(), most = 1;
  while (quiet < 4) { await sleep(60); await frames(1); const now = performance.now(), dt = document.hidden ? 0 : now - t, w = waiting(); t = now; rec.ms += dt;
    for (const k of w) rec.parts[k] = (rec.parts[k] || 0) + dt; quiet = w.length ? 0 : quiet + 1; most = Math.max(most, w.length); show(1 - w.length / (most + 1));
    if (rec.ms > LIMIT) { rec.late = w.join(' '); return; } }
}
// out of any wall that was built round the player, looking down the open street
function stand(id) {
  const keep = window.__keepSpot; window.__keepSpot = null; if (keep) { [p.x, p.z] = keep; p.y = height(p.x, p.z); yaw = p.heading = keep[2]; if (typeof villageFolk === 'function') villageFolk(); if (!valid(p.x, p.z, p.y)) { freeSpot(); faceOpen(); } return; } // a saved game: the same spot and the same view
  const k = id && window.__villageKit && window.__villageKit[id], q = k && (k.arrive || k.north || k.court);
  if (q) { p.x = q[0] - (k.arrive ? 0 : 6); p.z = q[1]; p.y = height(p.x, p.z); const to = k.look || k.mid; if (to) yaw = p.heading = Math.atan2(to[0] - p.x, p.z - to[1]); }
  if (typeof villageFolk === 'function') villageFolk();
  if (!p.riding && !(q && k.look && valid(p.x, p.z, p.y))) { freeSpot(); faceOpen(); } // a spot chosen by hand, with its view, is kept: the search for open ground led out of the theatre
}
// one look in every direction sends all that is seen from here to the graphics chip
async function lookRound() { const y = yaw, end = performance.now() + 30000; for (let i = 1; i <= 6 && performance.now() < end; i++) { yaw = y + i * Math.PI / 3; await frames(2); if (window.__threeEng) await window.__threeEng.settled(Math.max(0, end - performance.now())); } yaw = y; await frames(2); } // capped: six looks at 15 s a frame-wait and 15 s a GPU-wait could hold the curtain for minutes

window.__areaReady = (show = () => {}, move = true) => job || (job = (async () => {
  const rec = { name: '', ms: 0, parts: {}, t: performance.now(), away: window.__away ? window.__away() : 0 }; window.__arriving = true; log.push(rec); if (log.length > 12) log.shift();
  try {
    await settle(rec, (k) => show(0.6 * k)); if (move) stand(window.__arriveAt); window.__arriveAt = null;
    await settle(rec, (k) => show(0.6 + 0.15 * k)); let t = performance.now();
    if (rec.late) { /* already waited the whole limit: open as it is, as promised, instead of warming and looking round on top */ }
    else if (window.__threeEng) { window.__making = true; try { await Promise.race([window.__threeEng.warm((k) => show(0.75 + 0.15 * k)), sleep(45000)]); } finally { window.__making = false; } } rec.parts.shaders = performance.now() - t; t = performance.now();
    if (!rec.late) await lookRound(); rec.parts.pictures = performance.now() - t; show(1);
  } catch (e) { console.warn('arrival', e); rec.late = String(e); }
  rec.name = window.__src ? window.__src($a('here')) : ''; rec.ms = Math.round(performance.now() - rec.t); if (window.__away) { const h = window.__away() - rec.away; if (h > 500) rec.parts['page in the background'] = h; } at = [p.x, p.z]; job = null; window.__arriving = false; if (typeof resPace !== 'undefined') resPace.ring.length = 0;
})());

// the curtain is the parchment map, drawn to the place where the player will stand
const MW = 1736; let veil = null, up = false;
async function curtain(name, x, z) {
  if (up || !$a('load')?.hidden) return; up = true;
  if (!veil) { veil = document.createElement('div'); veil.id = 'jVeil'; veil.innerHTML = '<b></b><i><s></s></i>'; document.body.append(veil); }
  const la = 31.7781 + (x - 6) / 111000, lo = 35.2354 + (z - 25) / 94370, mx = (lo - 34.70) * 94370 / 50, my = (32.55 - la) * 111000 / 50;
  const place = (sc) => { veil.style.backgroundSize = MW * sc + 'px auto'; veil.style.backgroundPosition = `${innerWidth / 2 - mx * sc}px ${innerHeight / 2 - my * sc}px`; };
  veil.style.transition = 'none'; place(0.9); veil.querySelector('b').textContent = name || ''; const bar = veil.querySelector('s'); bar.style.width = '0'; veil.classList.add('on'); veil.offsetWidth; veil.style.transition = '';
  await window.__areaReady((k) => { bar.style.width = Math.round(100 * k) + '%'; });
  if (!window.__calm) { veil.style.transition = 'opacity 1.1s ease-in, background-size 1.1s cubic-bezier(.5,0,.75,0), background-position 1.1s cubic-bezier(.5,0,.75,0)'; place(4); }
  veil.classList.remove('on'); up = false;
}
window.__curtain = curtain;
// whatever moved the player: a leap of more than LEAP metres between two frames is an arrival
(window.__frameFX ||= []).push(() => { const was = at; at = [p.x, p.z]; if (was && !job && Math.hypot(p.x - was[0], p.z - was[1]) > LEAP) curtain(window.__arriveName || '', p.x, p.z); window.__arriveName = ''; });
})();

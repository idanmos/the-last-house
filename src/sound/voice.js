// People speak: what a person says in the chat or in a mission is read aloud in Hebrew by the device's own voice, higher or
// lower and faster or slower for each person (an English voice in the English version). Where the device has no such voice, a soft wordless murmur follows the text.
(() => {
'use strict';
const $id = id => document.getElementById(id), KEY = 'house.voiceVol', EN = window.__lang === 'en', synth = window.speechSynthesis;
let vol = 0.9, voices = [], last = '', job = 0, busy = false; try { const v = localStorage.getItem(KEY); if (v !== null) vol = +v; } catch {}
const load = () => { voices = synth ? synth.getVoices().filter(v => (EN ? /^en/i : /^(he|iw)/i).test(v.lang)) : []; }; load(); if (synth && synth.addEventListener) synth.addEventListener('voiceschanged', load);
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h / 9973; };
const clean = s => s.replace(/[\u0370-\u03ff\u1f00-\u1fff]+[!.,]?/g, ' ').replace(/["״]/g, '').replace(/\s+/g, ' ').trim(); // Greek words stay on the page
const HER = /(סוחרת|תושבת|נוסעת|עולת|אישה|אשת|אלמנה|מרים|מרתא|שלומית|ברניקי|אורגת)/, HOARSE = /(עני|זקן|כוהן גדול|חנן)/;

function stop() { job++; busy = false; if (synth) synth.cancel(); }
function murmur(text, pitch, mine) { // vowels through two mouth formants, one per syllable
  if (typeof audio === 'undefined' || !audio || audio.state !== 'running' || !hall) return 0;
  const A = audio, n = Math.min(40, Math.round(text.replace(/[^\u05d0-\u05eaa-z]/gi, '').length / (EN ? 2.8 : 2.1))), g = A.createGain(), o = A.createOscillator(), F = [[700, 1150], [480, 1850], [330, 2250], [480, 880], [340, 800]], f = [0, 1].map(k => { const b = A.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = 6 + 2 * k; o.connect(b); b.connect(g); return b; });
  o.type = 'sawtooth'; g.gain.value = 0; g.connect(hall); let t = A.currentTime + 0.05; const t0 = t, base = 118 * pitch;
  for (let i = 0; i < n; i++) { const v = F[Math.floor(Math.random() * 5)], L = 0.13 + Math.random() * 0.09; f[0].frequency.setTargetAtTime(v[0], t, 0.02); f[1].frequency.setTargetAtTime(v[1], t, 0.02); o.frequency.setTargetAtTime(base * (1.12 - 0.25 * i / n + 0.1 * Math.random()), t, 0.04);
    g.gain.setTargetAtTime(1.5 * vol, t, 0.02); g.gain.setTargetAtTime(0.02, t + L * 0.7, 0.025); t += L + (i % 9 === 8 ? 0.25 : 0); }
  g.gain.setTargetAtTime(0, t, 0.03); o.start(t0); o.stop(t + 0.3); const iv = setInterval(() => { if (job !== mine) { g.gain.cancelScheduledValues(0); g.gain.setTargetAtTime(0, A.currentTime, 0.03); clearInterval(iv); } }, 80); setTimeout(() => clearInterval(iv), (t - t0) * 1000 + 300);
  return t - t0;
}
function speak(who, text, person) {
  stop(); const mine = job, say = clean(text); if (!say || vol <= 0 || (typeof muted !== 'undefined' && muted) || document.hidden) return;
  const h = hash(who + (person && person.id != null ? person.id : '')), her = HER.test(who), rough = HOARSE.test(who), pitch = her ? 1.12 + 0.2 * h : rough ? 0.62 + 0.1 * h : 0.72 + 0.28 * h, rate = (rough ? 0.84 : 0.92) + 0.14 * hash(who + 'r');
  const inChat = () => typeof speaking !== 'undefined' && speaking === person && !!person;
  const done = () => { if (job !== mine) return; busy = false; if (inChat()) person.talk = 0; else audioDuck(false); };
  busy = true; if (!person) audioDuck(true);
  if (voices.length) { const u = new SpeechSynthesisUtterance(say); u.voice = voices[Math.floor(hash(who) * voices.length)]; u.lang = u.voice.lang; u.pitch = pitch; u.rate = rate; u.volume = vol; u.onend = u.onerror = done; if (person) person.talk = 60; speak.u = u; synth.speak(u); } // speak.u: Safari drops an utterance nobody holds
  else { const s = murmur(say, her ? 1.7 : pitch * 1.15, mine); if (person && s) person.talk = s; setTimeout(done, s * 1000); }
}
function watch() {
  const chat = $id('chat'), words = $id('words'), name = $id('speaker'); if (!chat || !words) return;
  const look = () => { if (chat.hidden) { if (last) { last = ''; stop(); } return; } const t = words.textContent; if (t && t !== last) { last = t; speak(__src(name), t, typeof speaking !== 'undefined' ? speaking : null); } };
  new MutationObserver(look).observe(chat, { attributes: true, attributeFilter: ['hidden'], childList: true, characterData: true, subtree: true });
  const box = $id('mSay'); if (box) new MutationObserver(() => { const b = box.querySelector('b'), s = box.querySelector('span'); if (b && s && s.textContent && !box.hidden) speak(__src(b).replace(':', ''), s.textContent, null); }).observe(box, { childList: true, characterData: true, subtree: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  const row = $id('ambVol') && $id('ambVol').closest('label'); if (row) { const r = row.cloneNode(true), i = r.querySelector('input'); r.firstChild.textContent = 'קולות הדמויות'; i.id = 'voiceVol'; i.value = Math.round(vol * 100); i.oninput = () => { vol = i.value / 100; try { localStorage.setItem(KEY, String(vol)); } catch {} if (!vol) stop(); }; row.after(r); }
}
if (document.readyState === 'complete') watch(); else addEventListener('load', watch);
// Street calls: traders near you cry their wares, in Aramaic, or in Greek when they are Greek speakers. The words float over the
// caller with a translation. The device's Hebrew voice reads the Aramaic, its Greek voice the Greek; with no voice, a murmur carries it.
const CALLS = {
  arc: [['חמרא טבא! חמרא עתיקא!', 'יין טוב! יין ישן!'], ['משחא דכיא!', 'שמן טהור!'], ['לחמא חמימא!', 'לחם חם!'], ['נוניא! נוניא מן ימא!', 'דגים! דגים מן הים!'], ['עמרא חיורא, עמר נקא!', 'צמר לבן, צמר נקי!'], ['תא וחזי! תא וזבון!', 'בוא וראה! בוא וקנה!'], ['מן צחי? מיא קרירין!', 'מי צמא? מים קרים!'], ['תאניא ותמריא!', 'תאנים ותמרים!'], ['מלחא! מלחא טבתא!', 'מלח! מלח טוב!']],
  el: [['Οἶνος καλός!', 'יין טוב!'], ['Ἔλαιον καθαρόν!', 'שמן טהור!'], ['Ἄρτος θερμός!', 'לחם חם!'], ['Ἔρχου καὶ ἴδε!', 'בוא וראה!'], ['Χαῖρε, ξένε!', 'שלום לך, אורח!']]
};
let tag = null, caller = null, until = 0, nextCall = 6, lastCaller = null; const at = window.THREE ? new THREE.Vector3() : null;
const quiet = () => (typeof speaking !== 'undefined' && speaking) || (window.__mission && __mission.on) || (window.__battle && __battle.on) || (typeof panel !== 'undefined' && panel.open) || document.hidden;
function cry(n, d) {
  const el = n.group === 'greek', L = CALLS[el ? 'el' : 'arc'], [say, means] = L[Math.floor(Math.random() * L.length)], loud = vol * Math.max(0.12, 1 - d / 16), h = hash('' + n.id);
  tag.firstChild.textContent = say; tag.firstChild.lang = el ? 'el' : 'arc'; tag.firstChild.dir = el ? 'ltr' : 'rtl'; tag.lastChild.textContent = means; caller = lastCaller = n;
  const V = synth && loud > 0 && !(typeof muted !== 'undefined' && muted) ? synth.getVoices().filter(v => (el ? /^el/i : /^(he|iw)/i).test(v.lang)) : [];
  if (V.length) { const u = new SpeechSynthesisUtterance(say); u.voice = V[Math.floor(h * V.length)]; u.lang = u.voice.lang; u.volume = loud; u.pitch = (n.female ? 1.15 : 0.8) + 0.2 * h; u.rate = 0.95; speak.u = u; synth.speak(u); }
  else if (loud > 0 && !(typeof muted !== 'undefined' && muted)) { const v = vol; vol = loud * 0.6; murmur(say.normalize('NFD').replace(/[^\u05d0-\u05ea\u0370-\u03ff]/g, '').replace(/[\u0370-\u03ff]/g, 'a'), n.female ? 1.7 : 0.95 + 0.25 * h, job); vol = v; }
}
function callTick(t, camera, player) {
  if (!tag) { tag = document.createElement('div'); tag.id = 'cry'; tag.append(document.createElement('b'), document.createElement('span')); tag.firstChild.dataset.keep = ''; tag.hidden = true; document.body.append(tag); }
  if (caller && (t > until || quiet())) { caller = null; tag.hidden = true; }
  if (!caller && t > nextCall) {
    nextCall = t + 9 + Math.random() * 12; if (quiet() || busy || player.riding || !marketOpen()) return;
    const near = crowd.filter(n => n.kind === 'merchant' && !n.beggar && n !== lastCaller && Math.abs(n.y - player.y) < 3 && duty(n)).map(n => [Math.hypot(n.x - player.x, n.z - player.z), n]).filter(q => q[0] > 2.5 && q[0] < 14);
    if (!near.length) return; const q = near[Math.floor(Math.random() * near.length)]; cry(q[1], q[0]); until = t + 3.6;
  }
  if (!caller) return;
  at.set(caller.x, caller.y + 2.05, caller.z).project(camera); const on = at.z < 1 && Math.abs(at.x) < 0.95 && Math.abs(at.y) < 0.9; tag.hidden = !on;
  if (on) tag.style.transform = `translate(-50%,-100%) translate(${((at.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - at.y) / 2 * innerHeight).toFixed(1)}px)`;
}
if (at) (window.__frameFX || (window.__frameFX = [])).push((t, camera, player) => { try { callTick(t, camera, player); } catch (e) { console.warn('voice', e); } });
window.__cry = () => { nextCall = 0; };
window.__voice = { speak, stop, clean, get busy() { return busy; }, get vol() { return vol; }, get voices() { return voices; } };
})();

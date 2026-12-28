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
window.__voice = { speak, stop, clean, get busy() { return busy; }, get vol() { return vol; }, get voices() { return voices; } };
})();

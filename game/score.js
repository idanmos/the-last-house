// Music that follows the moment, played live in the browser: a lyre (kinnor), a double reed pipe (halil), a frame drum (tof)
// and a far choir of men for the Temple. Instruments known in Judea in 66 CE; the tunes are new, in one old-sounding mode on D.
// States: city, temple, land, night, stealth, battle. Reads street.js globals (audio, musicMix, ascentNode, hour, times, p, current).
(() => {
'use strict';
const MODE = [0, 2, 3, 5, 7, 9, 10], ROOT = 146.83; // D dorian
const hz = (d, o = 0) => ROOT * 2 ** (o + Math.floor(d / 7) + MODE[((d % 7) + 7) % 7] / 12);
let A = null, out, room, lyreBuf, noiseBuf, state = '', since = 0, next = 0, beat = 0, deg = 4, tick0 = 0;
const rnd = (a = 1, b = 0) => b + Math.random() * (a - b), pick = a => a[Math.floor(Math.random() * a.length)];
const gain = v => { const g = A.createGain(); g.gain.value = v; return g; };
const filt = (type, f, q = 0.7) => { const b = A.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };

function init() {
  A = audio; out = gain(0); out.connect(musicMix);
  const len = A.sampleRate * 2.6 | 0, ir = A.createBuffer(2, len, A.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < len; i++) { const k = i / len; lp += (Math.random() * 2 - 1 - lp) * (0.45 - 0.35 * k); d[i] = lp * (1 - k) ** 3; } }
  const conv = A.createConvolver(); conv.buffer = ir; room = gain(0.5); room.connect(conv); conv.connect(out);
  // one plucked gut string (Karplus-Strong) at D3; other notes change its speed
  const n = A.sampleRate * 2.4 | 0, N = Math.round(A.sampleRate / ROOT); lyreBuf = A.createBuffer(1, n, A.sampleRate); const d = lyreBuf.getChannelData(0); let q = 0;
  for (let i = 0; i < N; i++) { q += (Math.random() * 2 - 1 - q) * 0.55; d[i] = q * Math.sin(Math.PI * i / N) ** 0.3; }
  for (let i = N; i < n; i++) d[i] = 0.4975 * (d[i - N] + d[i - N + 1]);
  noiseBuf = A.createBuffer(1, A.sampleRate, A.sampleRate); const w = noiseBuf.getChannelData(0); for (let i = 0; i < w.length; i++) w[i] = Math.random() * 2 - 1;
}
const send = (node, dry = 1, wet = 0.6) => { const a = gain(dry), b = gain(wet); node.connect(a); a.connect(out); node.connect(b); b.connect(room); };
function lyre(t, f, v) { const s = A.createBufferSource(), g = gain(0), l = filt('lowpass', 900 + 3800 * v); s.buffer = lyreBuf; s.playbackRate.value = f / ROOT; g.gain.setValueAtTime(v * 0.75, t); g.gain.setTargetAtTime(0, t + 0.9, 0.5); s.connect(l); l.connect(g); send(g, 0.9, 0.5); s.start(t); s.stop(t + 3.2); }
function pipe(t, f, dur, v) { // two reeds a hair apart, a nasal body, and breath
  const g = gain(0), body = filt('bandpass', 1150, 1.1), low = filt('lowpass', 2600), vib = A.createOscillator(), depth = gain(0); vib.frequency.value = rnd(5.4, 4.6); vib.connect(depth); depth.gain.setValueAtTime(0, t); depth.gain.linearRampToValueAtTime(f * 0.009, t + Math.min(0.9, dur * 0.7));
  for (const k of [1, 1.004]) { const o = A.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * k * 0.965, t); o.frequency.exponentialRampToValueAtTime(f * k, t + 0.09); depth.connect(o.frequency); o.connect(body); o.start(t); o.stop(t + dur + 0.4); }
  const b = A.createBufferSource(), bf = filt('bandpass', f * 3, 2), bg = gain(0.1); b.buffer = noiseBuf; b.loop = true; b.connect(bf); bf.connect(bg); bg.connect(low); b.start(t); b.stop(t + dur + 0.4);
  vib.start(t); vib.stop(t + dur + 0.4); body.connect(low); low.connect(g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.08); g.gain.setTargetAtTime(v * 0.75, t + 0.1, 0.3); g.gain.setTargetAtTime(0, t + dur, 0.09); send(g, 0.35, 0.9);
}
function drum(t, v, edge) { // frame drum: the deep stroke in the middle or the dry one on the rim
  const g = gain(0), o = A.createOscillator(); o.frequency.setValueAtTime(edge ? 330 : 118, t); o.frequency.exponentialRampToValueAtTime(edge ? 240 : 64, t + 0.12); o.connect(g); o.start(t); o.stop(t + 0.7);
  g.gain.setValueAtTime(v * (edge ? 0.35 : 1), t); g.gain.setTargetAtTime(0, t + 0.01, edge ? 0.035 : 0.13); const s = A.createBufferSource(), f = filt(edge ? 'bandpass' : 'lowpass', edge ? 2100 : 420, 0.8), h = gain(0); s.buffer = noiseBuf; s.connect(f); f.connect(h);
  h.gain.setValueAtTime(v * (edge ? 0.5 : 0.35), t); h.gain.setTargetAtTime(0, t, edge ? 0.03 : 0.02); h.connect(out); s.start(t, rnd(0.6)); s.stop(t + 0.3); send(g, 0.9, 0.25);
}
function choir(t, f, dur, v) { // men singing "a" far off: detuned voices through three mouth formants
  const mix = gain(0), sum = gain(0.3); for (const c of [-9, -4, 3, 8]) { const o = A.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = c + rnd(3, -3); o.connect(sum); o.start(t); o.stop(t + dur + 2.5); }
  for (const [ff, q, a] of [[640, 7, 1], [1080, 9, 0.5], [2450, 10, 0.14]]) { const b = filt('bandpass', ff, q), g = gain(a); sum.connect(b); b.connect(g); g.connect(mix); }
  mix.gain.setValueAtTime(0, t); mix.gain.linearRampToValueAtTime(v, t + dur * 0.4); mix.gain.setTargetAtTime(0, t + dur, 0.7); send(mix, 0.15, 1);
}
function drone(t, f, dur, v) { const g = gain(0), l = filt('lowpass', 260); for (const k of [1, 1.003, 1.5]) { const o = A.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * k; o.connect(l); o.start(t); o.stop(t + dur + 3); } l.connect(g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + dur * 0.35); g.gain.setTargetAtTime(0, t + dur, 0.8); send(g, 0.6, 0.6); }

const step = () => { deg += pick([-2, -1, -1, 1, 1, 2]); if (deg > 9) deg -= 3; if (deg < 0) deg += 3; return deg; };
// each state writes one bar at time t and gives back the bar's length in seconds
const BARS = {
  city(t) { const b = 0.36; if (beat % 4 === 3) return b * 8; for (const i of pick([[0, 2, 3, 6], [0, 3, 4, 6], [0, 2, 4, 5, 7]])) lyre(t + i * b, hz(i ? step() : pick([0, 4])), rnd(0.5, 0.3)); drum(t, 0.16); drum(t + 3 * b, 0.12, 1); drum(t + 5 * b, 0.1, 1); return b * 8; },
  temple(t) { const c = [0, 3, 4, 2][beat % 4]; choir(t, hz(c, -1), 6.5, 0.3); choir(t + 0.4, hz(c + 4, -1), 6, 0.2); for (let i = 0; i < 6; i++) if (Math.random() < 0.7) lyre(t + 1 + i * 0.75, hz(c + pick([0, 2, 4, 7])), rnd(0.3, 0.15)); return 7.5; },
  land(t) { let at = t + rnd(1.5); if (beat % 2) for (let i = 0; i < 4; i++) lyre(t + i * 1.1, hz([0, 4, 7, 4][i], -1), 0.28); else for (const L of pick([[1.2, 0.5, 0.5, 2.2], [0.7, 0.7, 1.6], [1.8, 0.4, 0.4, 0.4, 2]])) { pipe(at, hz(step()), L * 0.94, 0.17); at += L; } return 8 + rnd(4); },
  night(t) { if (beat % 2 === 0) drone(t, hz(0, -1), 8, 0.08); for (let i = 0; i < 3; i++) lyre(t + 1 + i * rnd(2.4, 1.6), hz(pick([0, 2, 4, 6, 7])), rnd(0.24, 0.12)); return 10 + rnd(4); },
  stealth(t) { const b = 0.85; drone(t, hz(0, -1), b * 4, 0.1); drum(t, 0.3); drum(t + 0.28, 0.2); if (beat % 2) { lyre(t + b * 2, hz(1), 0.3); lyre(t + b * 2.5, hz(0), 0.26); } return b * 4; },
  // the pantomime in a theatre (pantomime.js): the double pipe leads, the iron-shod foot beats time, the chorus sings behind. While the crowd claps there is no tune
  stage(t) { const b = 0.3; if (!window.__stage?.plays()) return b * 4; let at = 0; for (const L of pick([[2, 1, 1, 4], [1, 1, 2, 1, 3], [3, 1, 2, 2], [1, 1, 1, 1, 4]])) { pipe(t + at * b, hz(step()), L * b * 0.95, 0.2); at += L; } for (let i = 0; i < 8; i += 2) drum(t + i * b, i ? 0.14 : 0.24, 1);
    if (beat % 2) choir(t, hz([0, 3, 4, 1][(beat >> 1) % 4], -1), b * 8, 0.3); return b * 8; },
  battle(t) { const b = 0.2; for (const [i, v, e] of [[0, 0.62, 0], [3, 0.38, 0], [4, 0.3, 1], [6, 0.55, 0], [8, 0.62, 0], [10, 0.32, 1], [11, 0.3, 1], [12, 0.5, 0], [14, 0.36, 1]]) drum(t + i * b, v * rnd(1.08, 0.9), e); drone(t, hz(0, -1), b * 15, 0.13);
    if (beat % 2) for (const [i, d] of [[0, 4], [3, 5], [6, 4], [8, 3], [11, 1]]) pipe(t + i * b, hz(d), b * 2.2, 0.13); else for (let i = 0; i < 16; i += 2) lyre(t + i * b, hz([0, 0, 4, 0, 3, 0, 2, 1][i / 2], -1), 0.42); return b * 16; },
};
const THEME = 0.3; // the recording is some 9 dB louder than the music played live, so it is brought down to it
const LEVEL = { city: 2.4, temple: 3.6, land: 3.4, night: 1.2, stealth: 1.1, battle: 0.8, stage: 2.6 }; // evens the states out to about -28 dB, battle at -20

function pickState() {
  const B = window.__combat && window.__combat.B, M = window.__mission; if ((B && B.on) || (window.__battle && window.__battle.on)) return 'battle';
  if (M && M.on && M.susp > 0.02) return 'stealth';
  if (window.__stage?.near()) return 'stage';
  const m = hour * 60, dark = typeof times !== 'undefined' && (m < times.rise - 20 || m > times.set + 25); if (dark) return 'night';
  if (p.x > -290 && p.x < 176 && p.z > -185 && p.z < 121 && p.y > -4) return 'temple';
  return p.x > -937 && p.x < 325 && p.z > -980 && p.z < 420 ? 'city' : 'land';
}
(window.__frameFX || (window.__frameFX = [])).push(() => {
  if (typeof audio === 'undefined' || !audio || !musicMix || audio.state !== 'running' || muted || performance.now() - tick0 < 120) return; tick0 = performance.now();
  if (!A) init();
  const now = A.currentTime, want = pickState();
  if (want !== state && (!state || want === 'battle' || now > since)) { // a fight cuts in; other changes wait, so the music does not flip at a border
    state = want; since = now + 14; beat = 0; next = Math.max(now + 0.05, want === 'battle' ? 0 : now + 1.5); out.gain.cancelScheduledValues(now); out.gain.setTargetAtTime(0, now, want === 'battle' ? 0.08 : 0.5); out.gain.setTargetAtTime(LEVEL[want], next, 0.3);
  }
  const theme = state === 'city' && Math.floor(now / 96) % 2 === 0; // the theme and the live lyre take turns
  A._theme.gain.setTargetAtTime(theme ? THEME : 0, now, theme ? 5 : 1.6);
  if (now > next - 0.25) { const t = Math.max(next, now + 0.03); next = t + (theme && ascentNode ? 3 : BARS[state](t)); beat++; }
});
window.__score = { get state() { return state; }, force(s) { state = s; beat = 0; since = 1e9; next = A ? A.currentTime + 0.05 : 0; if (A) { out.gain.cancelScheduledValues(0); out.gain.setTargetAtTime(LEVEL[s], A.currentTime, 0.05); } }, bars: BARS, out: () => out };
})();

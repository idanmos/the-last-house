'use strict';
// Wave 5: sounds made in the browser, no downloads (ideas after Three World, Explore Painting and Vesper).
// Wind that follows window.__wind, rain that follows sky.js, thunder that arrives after the flash at the
// speed of sound, the shofar from the Temple at its hours, doves and swifts by day, jackals at night, and a
// cave echo in the Siloam tunnel. Outdoor sounds are muffled behind walls (x0.42, 1100 Hz).
// Reads street.js globals: audio, volume, master, muted, hour, times, cal, current, p, onMount, calWeekday.
(() => {
  const fx = window.__frameFX || (window.__frameFX = []);
  let A = null, out, occl, wetSend, pink, brown, wind = {}, rain = {}, last = 0;
  let nextThunder = 0, nextCall = 0, nextJackal = 0, shofarDone = {};
  const TEMPLE = [6, 22]; // court of Israel, game x/z

  function noise(kind, sec) {
    const n = A.sampleRate * sec, b = A.createBuffer(1, n, A.sampleRate), d = b.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, br = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'brown') { br = (br + 0.02 * w) / 1.02; d[i] = br * 3.5; }
      else { b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.95 * b2 + w * 0.048; d[i] = (b0 + b1 + b2 + w * 0.018) * 2.2; }
    }
    return b;
  }
  function loop(buf, dest) { const s = A.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(dest); s.start(0, Math.random() * buf.duration); return s; }
  function filt(type, f, q = 0.7) { const b = A.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }
  function gain(v = 0) { const g = A.createGain(); g.gain.value = v; return g; }
  function set(param, v, tc = 0.5) { param.setTargetAtTime(v, A.currentTime, tc); }

  // a cave: 1.1 s of decaying noise, darker as it fades
  function caveImpulse() {
    const len = A.sampleRate * 1.1, b = A.createBuffer(2, len, A.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c); let lp = 0;
      for (let i = 0; i < len; i++) { const k = i / len; lp += (Math.random() * 2 - 1 - lp) * (0.5 - 0.42 * k); d[i] = lp * Math.pow(1 - k, 2.6); }
    }
    return b;
  }

  function init() {
    A = audio;
    out = gain(1); out.connect(audio._amb || volume);
    // everything outdoors passes the wall filter
    occl = filt('lowpass', 18000); occl.connect(out);
    pink = noise('pink', 4); brown = noise('brown', 4);
    // wind: a low rumble and a gust band that rises with the wind speed
    wind.rumble = gain();
    const r1 = filt('lowpass', 160); loop(brown, r1); r1.connect(wind.rumble); wind.rumble.connect(occl);
    wind.band = filt('bandpass', 300, 1.6); wind.gust = gain(); loop(pink, wind.band); wind.band.connect(wind.gust); wind.gust.connect(occl);
    // rain: hiss on the stones, a wash, and single drops
    rain.hiss = gain(); const h = filt('highpass', 2600); loop(pink, h); h.connect(rain.hiss); rain.hiss.connect(occl);
    rain.wash = gain(); const w = filt('bandpass', 700, 0.6); loop(brown, w); w.connect(rain.wash); rain.wash.connect(occl);
    // the cave echo listens to the whole mix and is opened only underground
    try {
      const conv = A.createConvolver(); conv.buffer = caveImpulse();
      wetSend = gain(); volume.connect(wetSend); wetSend.connect(conv); conv.connect(master);
    } catch { wetSend = null; }
  }

  function day0() { const m = hour * 60; return typeof times !== 'undefined' && m > times.rise && m < times.set; }
  function enclosed() {
    return !!(window.__room && window.__room.on) || current === 24 || current === 10 || current === 17 || current === 35 || current === 36 || current === 48 || (current === 4 && p.x > -270 && p.y < -1);
  }
  function underground() {
    return p.x < -184.4 && (Math.abs(p.z + 59) < 6.42 || Math.abs(p.z - 11) < 8.52) && p.y < -2;
  }
  function dist(x, z) { return Math.hypot(p.x - x, p.z - z); }
  function inCity() { return p.x > -937 && p.x < 325 && p.z > -980 && p.z < 1550; }

  // one short sound: a buffer of noise or an oscillator shaped by an envelope, placed at a distance
  function voice(make, at, d, vol) {
    const t = A.currentTime + at + d / 343, g = gain(0), lp = filt('lowpass', Math.max(500, 12000 * Math.min(1, 120 / Math.max(d, 1))));
    const v = vol * Math.min(1, 40 / Math.max(d, 8));
    if (v < 0.002) return;
    make(t, g, v); g.connect(lp); lp.connect(occl);
  }
  function tone(type, f0, f1, dur, t, g, v, vib = 0) {
    const o = A.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    if (vib) { const l = A.createOscillator(), lg = gain(vib); l.frequency.value = 5.5; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(0.08, dur * 0.2)); g.gain.setTargetAtTime(0, t + dur * 0.75, dur * 0.12);
    o.connect(g); o.start(t); o.stop(t + dur + 0.4);
  }

  const cap = (s) => window.__caption && window.__caption(s);
  function thunder() {
    cap('רעם');
    const d = 700 + Math.random() * 4000;
    voice((t, g, v) => {
      const s = A.createBufferSource(); s.buffer = brown; const lp = filt('lowpass', 80 + 3000 * 700 / d);
      s.connect(lp); lp.connect(g);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.15 + d / 8000);
      g.gain.setTargetAtTime(0, t + 0.8, 1.2 + d / 3000);
      s.start(t, Math.random() * 2); s.stop(t + 6);
    }, 0, d, 8);
  }

  // shofar: a ram's horn has a few strong harmonics over a breathy edge. tekiah (long), shevarim (three), tekiah.
  function shofar() {
    cap('תקיעת שופר מן המקדש');
    const d = dist(TEMPLE[0], TEMPLE[1]);
    const blast = (at, len, f) => voice((t, g, v) => {
      for (const [k, a] of [[1, 1], [2, 0.6], [3, 0.35], [4, 0.15]]) {
        const og = gain(a); og.connect(g); tone('sawtooth', f * k * 0.97, f * k, len, t, og, 1, 3);
      }
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.12); g.gain.setValueAtTime(v, t + len - 0.15); g.gain.linearRampToValueAtTime(0, t + len);
    }, at, d, 0.1);
    blast(0, 2.6, 232); blast(3.1, 0.7, 228); blast(4, 0.7, 228); blast(4.9, 0.7, 228); blast(6, 2.6, 232);
  }
  // the Temple's blasts: at dawn when the gates opened, at the afternoon offering, and on Friday before sunset
  function shofarTimes() {
    if (typeof times === 'undefined') return;
    const m = Math.floor(hour * 60), day = times.day, keys = [['dawn', times.rise - 20], ['tamid', times.set - 165]];
    if (calWeekday() === 5) keys.push(['shabbat', times.set - 30]);
    for (const [k, at] of keys) {
      const id = day + k;
      if (m >= at && m < at + 3 && !shofarDone[id]) { shofarDone[id] = 1; shofar(); }
    }
  }

  function dove(d) { // a rock dove's coo: two soft rising-falling hoots
    voice((t, g, v) => { const a = gain(1); a.connect(g); tone('sine', 470, 560, 0.35, t, a, 1); tone('sine', 560, 430, 0.6, t + 0.42, a, 1);
      g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + 1.1, 0.1); }, 0, d, 0.1);
  }
  function swifts(d) { // a screaming party of swifts
    for (let i = 0; i < 5; i++) voice((t, g, v) => tone('sine', 5200 + Math.random() * 1500, 3800 + Math.random() * 900, 0.18 + Math.random() * 0.2, t, g, v), i * (0.12 + Math.random() * 0.25), d, 0.05);
  }
  function jackals(d) { // a chorus of rising wails that break into yips
    cap('תנים מייללים מרחוק');
    const n = 3 + (Math.random() * 3 | 0);
    for (let i = 0; i < n; i++) {
      const f = 700 + Math.random() * 300, at = i * 0.35 + Math.random() * 0.5;
      voice((t, g, v) => tone('triangle', f * 0.7, f * 1.35, 1.6 + Math.random(), t, g, v, 18), at, d, 0.11);
      for (let j = 0; j < 4; j++) voice((t, g, v) => tone('triangle', f * 1.4, f * 0.9, 0.12, t, g, v), at + 2.2 + j * 0.2, d, 0.07);
    }
  }

  function crickets(n) { // field crickets out in the country: short 4.5 kHz pulses in threes
    for (let i = 0; i < n; i++) {
      const f = 4300 + Math.random() * 600, d = 4 + Math.random() * 25, at = Math.random() * 1.5;
      for (let j = 0; j < 3; j++) voice((t, g, v) => tone('sine', f, f * 0.98, 0.035, t, g, v), at + j * 0.06, d, 0.035);
    }
  }
  function bolt() { // a wooden bolt drawn on a house door
    cap('בריח עץ נסגר');
    voice((t, g, v) => { const s = A.createBufferSource(); s.buffer = brown; const bp = filt('bandpass', 380, 2); s.connect(bp); bp.connect(g);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.02); g.gain.setTargetAtTime(0, t + 0.18, 0.04);
      s.start(t, Math.random() * 3); s.stop(t + 0.4); }, 0, 1.5, 0.5);
    voice((t, g, v) => { const s = A.createBufferSource(); s.buffer = pink; const bp = filt('bandpass', 1900, 5); s.connect(bp); bp.connect(g);
      g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + 0.01, 0.03); s.start(t, Math.random() * 3); s.stop(t + 0.15); }, 0.2, 1.5, 0.6);
  }
  let wasInside = null, nextCricket = 0;
  function tick() {
    const t = A.currentTime, sky = window.__sky || {}, ws = (window.__wind || {}).speed || 2;
    const inside = enclosed(), under = underground(), outdoors = !inside && !under;
    // walls muffle the outside
    set(occl.frequency, outdoors ? 18000 : 1100, 0.25); set(out.gain, (outdoors ? 1 : 0.42) * (window.__ambVol ?? 1), 0.25);
    if (wetSend) set(wetSend.gain, under ? 0.55 : 0, 0.4);
    // wind: stronger on the ridges and outside the walls
    const exposed = !inCity() || p.y > 11 || p.z > 120 ? 1.6 : 1;
    set(wind.rumble.gain, 0.05 * exposed * Math.min(2, ws / 2.5), 0.8);
    set(wind.gust.gain, 0.035 * exposed * Math.min(2.2, ws / 2.5), 0.6);
    set(wind.band.frequency, 220 + 45 * ws, 0.6);
    // rain
    const r = sky.rain || 0;
    set(rain.hiss.gain, 0.16 * r, 1); set(rain.wash.gain, 0.12 * r, 1);
    if (r > 0.05 && Math.random() < r * 0.8) // single drops on stone close by
      voice((tt, g, v) => { const s = A.createBufferSource(); s.buffer = pink; const bp = filt('bandpass', 2500 + Math.random() * 3000, 4); s.connect(bp); bp.connect(g);
        g.gain.setValueAtTime(v, tt); g.gain.setTargetAtTime(0, tt + 0.005, 0.02); s.start(tt, Math.random() * 3); s.stop(tt + 0.12); }, Math.random() * 0.1, 3, 0.25);
    if (r > 0.55 && (sky.cover || 0) > 0.75 && t > nextThunder) { if (nextThunder) thunder(); nextThunder = t + 20 + Math.random() * 45; }
    if (wasInside !== null && inside !== wasInside) bolt();
    wasInside = inside;
    if (!day0() && r < 0.2 && !inCity() && t > nextCricket && typeof cal !== 'undefined' && cal.m >= 1 && cal.m <= 7) { crickets(2 + (Math.random() * 3 | 0)); nextCricket = t + 1.2 + Math.random() * 2.5; }
    // animals and the Temple
    shofarTimes();
    const m = hour * 60, day = typeof times !== 'undefined' && m > times.rise && m < times.set;
    if (t > nextCall) {
      nextCall = t + 4 + Math.random() * 9;
      const dT = dist(TEMPLE[0], TEMPLE[1]);
      if (day && r < 0.2 && dT < 400) dove(Math.max(12, dT * 0.5 + Math.random() * 30));
      const summer = typeof cal !== 'undefined' && cal.m >= 1 && cal.m <= 6;
      const dusk = typeof times !== 'undefined' && (Math.abs(m - times.set) < 80 || Math.abs(m - times.rise) < 60);
      if (summer && dusk && r < 0.2 && Math.random() < 0.6) swifts(15 + Math.random() * 60);
    }
    if (!day && r < 0.3 && t > nextJackal) {
      if (nextJackal) jackals(inCity() ? 500 + Math.random() * 700 : 120 + Math.random() * 600);
      nextJackal = t + 40 + Math.random() * 80;
    }
  }

  fx.push(() => {
    if (typeof audio === 'undefined' || !audio || audio.state !== 'running' || muted) return;
    if (!A) { try { init(); } catch (e) { console.warn('sound', e); A = null; return; } }
    const now = performance.now();
    if (now - last < 100) return; last = now;
    try { tick(); } catch (e) { console.warn('sound', e); }
  });
  window.__sound = { node: () => out, shofar: () => A && shofar(), thunder: () => A && thunder(), jackals: () => A && jackals(200), bolt: () => A && bolt(), crickets: () => A && crickets(4), dove: () => A && dove(20), swifts: () => A && swifts(30) };
})();

// pantomime.js: a show on the stage of a theatre, as it was in the first century: one masked dancer without a word plays every part, a chorus behind him
// sings the story, a piper blows the double pipe and beats time with a clapper under his foot (the scabellum), and the crowd in the seats answers.
// Told: one dancer for all the parts, the closed mouth of the mask, chorus, pipe and foot clapper (Lucian, On the Dance 27-30, 63, 68, 83). Lucian (63) tells
// of the love of Ares and Aphrodite danced before Nero's people, so that is the piece here. Guessed: that Caesarea saw it in the summer of 66, the
// steps, the tune, how many sang, and the hours of the show.
//   __stage.open(id, { at(a, b), y, a: [back, front], b: half, open() })   at() gives the game's x, z; a runs toward the seats, b along the stage
//   __stage.close(id)   __stage.near() is the player in the theatre while it is open   __stage.plays() is the dance going on
(() => {
'use strict';
const phone = matchMedia('(pointer: coarse)').matches, REACH = 220, HEAR = 60, ROUND = 96, DANCE = 80, BEAT = 0.6, PHRASE = 4 * BEAT;
let S = null, last = 0, mask = null, pipes = null, claps = null;
const inShow = (t) => t % ROUND < DANCE, rnd = (n) => { const q = Math.sin(n * 12.9898) * 43758.5453; return q - Math.floor(q); };
const G = window.__stage = { open(id, o) { G.close(); S = { id, ...o, men: [], on: false }; }, close(id) { if (!S || id && S.id !== id) return; leave(); S = null; if (claps) claps.g.gain.value = 0; }, near: () => !!S && S.on && Math.hypot(p.x - S.mid[0], p.z - S.mid[1]) < HEAR, plays: () => !!S && S.on && !S.halt && inShow(last), get men() { return S ? S.men : []; } };
// what the hands say, from the hips: right x, y, z, left x, y, z, how closed; then how far he leans forward and to the side
const SAY = [[0.6, 0.42, -0.2, -0.6, 0.42, -0.2, 0.05, 0, 0], [0.22, 0.95, -0.15, -0.1, 0.3, -0.32, 0.1, -0.05, 0.12], [0.09, 0.58, -0.27, -0.09, 0.54, -0.27, 0.1, 0.3, 0], [0.16, 0.44, -0.58, -0.22, 0.34, -0.55, 0.05, 0.16, 0], [0.55, 0.46, -0.3, -0.12, 0.46, -0.24, 0.9, 0, -0.1],
  [0.16, 1.0, -0.1, -0.16, 1.0, -0.1, 0.15, -0.08, 0], [0.5, 0.05, 0.12, -0.5, 0.62, -0.25, 0.1, 0.05, 0.16], [0.14, 0.3, -0.3, -0.1, 0.36, -0.28, 0.3, 0.05, -0.14], [-0.02, 0.4, -0.34, -0.55, 0.3, -0.3, 0.2, 0.02, 0.1]], BOW = [0.3, -0.1, -0.35, -0.3, -0.1, -0.35, 0.1, 0.75, 0], REST = [0.2, -0.06, -0.1, -0.2, -0.06, -0.1, 0.4, 0, 0];
const NAME = (name, father, trade) => ({ name, father, f: false, trade, home: null, met: 0 });
function man(i, a, b, job, wear, name) { const [x, z] = S.at(a, b), n = { x, z, y: S.y, visualY: S.y, id: 410000 + i, appearance: 15 * (71 + 7 * i) + (job === 'dance' ? 0 : 3 * (i % 4)), kind: 'local', group: 'greek', visitor: true, home: [x, z], path: null, index: 0, phase: 0, angle: S.face, look: 0, wave: 0, wait: 1e9, vx: 0, vz: 0, gait: 0, grace: 0, s: 1, pace: 1, cool: 1e9, stuck: 0, color: 0, talk: 0, chat: 0, buddy: null,
    hasBeast: true, seat: { stage: true }, cv() {}, a, b, job, _wear: { key: 'greeklocalfalse', stripe: 0, ...wear }, house: { hands: REST.slice(0, 7), lean: 0, tilt: 0 }, who: NAME(...name),
    says: { dance: { who: 'רקדן הפנטומימה', text: '...' }, pipe: { who: 'החלילן', text: 'לא עכשיו. אם אני עוצר, גם הרקדן עוצר.' }, sing: { who: 'זמר במקהלה', text: 'אנחנו שרים, הוא רוקד. את המילים כל העיר יודעת בעל פה.' } }[job] };
  crowd.push(n); S.men.push(n); }
function enter() { hands ||= G.make(); const pale = { tunic: 0xe4d8bc, mantle: 0x9db0a4 };
  man(0, S.a[0] + 1.6, 0, 'dance', { tunic: 0xc8872f, mantle: 0x93302c, stripe: 0x5a2540 }, ['מנסטר', 'אפולוניוס', 'רקדן']); man(1, S.a[0] + 0.7, -4.6, 'pipe', { tunic: 0x6f7f56, mantle: 0xd9c9a0 }, ['זנון', 'דמטריוס', 'חלילן']);
  for (let i = 0; i < (phone ? 3 : 5); i++) man(2 + i, S.a[0] + 0.65 + 0.12 * (i % 2), 3 + 0.85 * i, 'sing', pale, [['ניקנור', 'פילון', 'תאודורוס', 'הראקלידס', 'אפולוניוס'][i], 'זנון', 'זמר']); S.on = true; }
function leave() { if (!S) return; for (const n of S.men) { const i = crowd.indexOf(n); if (i >= 0) crowd.splice(i, 1); } S.men = []; S.on = false; wear(mask, null); wear(pipes, null); window.__audience?.mood(S.id, 0); }
// ---------- the mask and the pipes, held to the head of whoever wears them ----------
const std = (o) => new THREE.MeshStandardMaterial(o), wear = (o, n) => { if (!o) return; const r = n && n._rig && n._rig.who === n ? n._rig : null; if (o.rig !== r) { if (o.parent) o.parent.remove(o); if (r) r.bones[4].add(o); o.rig = r; } };
function makeMask() { // a woman's face of stiffened linen, painted: closed lips, open eyes, a high crown of locks (as on the masks of the reliefs)
  const g = window.__people.geo('f0', 0), P = g.attributes.position, N = g.attributes.normal, eye = window.__THREE_HUMANS__.mesh.f0[0].eyes[0], q = window.__people.cut(g, (A, i) => A.getY(i) > 1.49 && A.getY(i) < eye[1] + 0.075 && N.getZ(i) < 0.25 && A.getZ(i) < -0.02).clone(), A = q.attributes.position, C = new Float32Array(A.count * 3), V = q.attributes.normal, st = (a, b, x) => { const v = Math.max(0, Math.min(1, (x - a) / (b - a))); return v * v * (3 - 2 * v); };
  const pos = new Float32Array(A.count * 3); for (let i = 0; i < A.count; i++) { const x = A.getX(i), y = A.getY(i), z = A.getZ(i), up = y - eye[1], ex = Math.abs(x) - Math.abs(eye[0]); pos.set([x * 1.09, y + (y - 1.6) * 0.06, z * 1.03 - 0.014], i * 3);
    const lid = Math.hypot(ex / 0.017, up / 0.0085), brow = Math.hypot(ex / 0.024, (up - 0.024 - ex * 0.12) / 0.004), lip = Math.hypot(x / 0.024, (up + 0.0665) / 0.0095), cheek = Math.hypot((Math.abs(x) - 0.042) / 0.02, (up + 0.04) / 0.02); let c = [0.86, 0.74, 0.6]; const mix = (d, k) => { c = c.map((v, j) => v + (d[j] - v) * k); };
    mix([0.8, 0.42, 0.32], 0.5 * (1 - st(0.4, 1.3, cheek))); mix([0.02, 0.015, 0.012], 1 - st(0.85, 1.1, lid)); mix([0.1, 0.05, 0.03], 1 - st(0.8, 1.2, brow)); mix([0.5, 0.06, 0.05], 1 - st(0.85, 1.15, lip)); C.set(c, i * 3); }
  const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.BufferAttribute(pos, 3)); f.setAttribute('color', new THREE.BufferAttribute(C, 3)); f.setIndex(q.index); f.computeVertexNormals();
  const o = new THREE.Group(), m = new THREE.Mesh(f, std({ vertexColors: true, roughness: 0.55, side: THREE.DoubleSide })), h = window.__peopleRigs.male[0].spec.bones[4]; m.position.set(-h[0], -h[1], -h[2]); o.add(m);
  const curl = new THREE.SphereGeometry(0.021, 8, 6), hair = std({ color: 0x5a2f18, roughness: 0.7 }), at = new THREE.Object3D(), L = new THREE.InstancedMesh(curl, hair, 100); let k = 0; // five rows of locks, from the brow over the crown, the first ones hanging beside the face
  for (let r = 0; r < 5; r++) for (let i = 0; i < 20; i++) { const w = (i / 19 - 0.5) * Math.PI * (r < 3 ? 1.3 : 1.05), R = 0.088 - (r > 2 ? 0.008 * (r - 2) : 0); at.position.set(Math.sin(w) * R, eye[1] - 0.012 - (r ? 0 : 0.014) + (0.066 + 0.014 * Math.min(r, 3)) * Math.cos(w) - (Math.abs(w) > 1.5 ? (Math.abs(w) - 1.5) * 0.11 : 0), -0.104 + r * 0.027 + 0.028 * (1 - Math.cos(w))); at.updateMatrix(); L.setMatrixAt(k++, at.matrix); } const dark = std({ color: 0x120a07, roughness: 0.4 }); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.0135, 10, 8), dark); e.position.set(s * Math.abs(eye[0]) * 1.09 - h[0], eye[1] + (eye[1] - 1.6) * 0.06 - h[1], eye[2] * 1.03 - 0.0135 - h[2]); o.add(e); } // in the shade of the holes
  L.position.copy(m.position); L.frustumCulled = m.frustumCulled = false; m.castShadow = L.castShadow = true; o.add(L); return o; }
function makePipes() { const o = new THREE.Group(), g = new THREE.CylinderGeometry(0.0095, 0.007, 0.38, 10), m = std({ color: 0xc9a870, roughness: 0.5 }), h = window.__peopleRigs.male[0].spec.bones[4]; g.translate(0, -0.19, 0); // two pipes of bone from the lips, spread a little
  for (const s of [-1, 1]) { const q = new THREE.Mesh(g, m); q.position.set(s * 0.008 - h[0], 1.545 - h[1], -0.115 - h[2]); q.rotation.set(0.95, 0, s * 0.17, 'YXZ'); q.castShadow = true; q.frustumCulled = false; o.add(q); } return o; }
// ---------- the noise of the crowd: hands ----------
const RATE = 24000; let hands = null;
G.make = () => [0, 1].map(() => { const n = RATE * 4, d = new Float32Array(n); for (let k = 0; k < 900; k++) { const at = Math.random() * n | 0, v = 0.12 + 0.3 * Math.random() ** 3, len = RATE * (0.006 + 0.012 * Math.random()) | 0, w = 0.25 + 0.5 * Math.random(); let lp = 0; for (let i = 0; i < len * 5; i++) { lp += (Math.random() * 2 - 1 - lp) * w; d[(at + i) % n] += lp * v * Math.exp(-i / len); } } return d; }); // four seconds of nine hundred claps, made behind the curtain
function noise(clap) { if (typeof audio === 'undefined' || !audio || audio.state !== 'running') return;
  if (!claps) { const A = audio, b = A.createBuffer(2, hands[0].length, RATE), s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(); hands.forEach((d, c) => b.getChannelData(c).set(d)); f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 0.5; g.gain.value = 0; s.buffer = b; s.loop = true; s.connect(f); f.connect(g); g.connect(A._amb || volume); s.start(); claps = { g }; }
  const d = Math.hypot(p.x - S.crowd[0], p.z - S.crowd[1]); claps.g.gain.setTargetAtTime(muted ? 0 : clap * 0.9 * Math.min(1, 30 / Math.max(d, 1)), audio.currentTime, 0.35); }
// ---------- the show ----------
const mix = (a, b, k) => a + (b - a) * k, turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
function dance(n, t, dt, on) { const k = Math.floor(t / PHRASE), in_ = (t % PHRASE) / PHRASE, h = n.house, w = on ? SAY[Math.floor(rnd(k) * SAY.length)] : t % ROUND < DANCE + 6 ? BOW : REST, e = Math.min(1, dt * 4.2), sway = on ? Math.sin(t * Math.PI / BEAT) : 0;
  for (let i = 0; i < 7; i++) h.hands[i] = mix(h.hands[i], w[i] + (i % 3 === 1 && i < 6 ? 0.035 * sway : 0), e); h.lean = mix(h.lean, w[7], e); h.tilt = mix(h.tilt, w[8] + 0.05 * sway, e);
  // he crosses the boards in the first half of each phrase and stands, or whirls, in the second
  const tb = on ? (rnd(k + 0.5) - 0.5) * 1.5 * S.b : 0, ta = mix(S.a[0] + 1.5, S.a[1] - 0.9, on ? rnd(k + 0.25) : 0.6), u = ta - n.a, v = tb - n.b, l = Math.hypot(u, v); let to = S.face, m = 0;
  if (l > 0.12 && (in_ < 0.6 || !on) && !S.halt) { const s = Math.min(l, 1.5 * dt), [x, z] = S.at(n.a + u / l * s, n.b + v / l * s); to = Math.atan2(x - n.x, n.z - z); m = __way.step(n, x, z, 0.24); [n.a, n.b] = S.of(n.x, n.z); }
  if (on && in_ >= 0.6 && rnd(k + 0.75) > 0.6) n.angle += dt * Math.PI * 2 / (0.4 * PHRASE); else n.angle += Math.max(-dt * 5, Math.min(dt * 5, turnTo(n.angle, to)));
  n.phase += m * Math.PI * 2 / 1.39; n.gait += (Math.min(1, m / Math.max(dt, 1e-3) / 0.9) - n.gait) * Math.min(1, dt * 8); n.y = n.visualY = S.y; }
function play(t) { const dt = Math.min(0.1, Math.max(0, t - last)); last = t; const on = inShow(t) && !S.halt, D = S.men[0], beat = Math.sin(t * Math.PI / BEAT);
  const d = Math.hypot(p.x - D.x, p.z - D.z), close = Math.abs(p.y - S.y) < 1 && d < 2 && !window.__flight?.on; S.wait = close ? (S.wait || 0) + dt : Math.max(0, (S.wait || 0) - dt); // whoever stands in his way stops the show
  if (S.wait > 3 && !S.halt) { S.halt = true; toast('הקהל קורא לך לפנות את הבמה.'); } else if (S.halt && !close && S.wait < 1.5) S.halt = false;
  dance(D, t, dt, on);
  for (const n of S.men.slice(1)) { const h = n.house.hands, e = Math.min(1, dt * 5), i = n.id % 5, w = n.job === 'pipe' ? (on ? [0.07, 0.37 + 0.012 * beat, -0.3, -0.07, 0.37 - 0.012 * beat, -0.3, 1.1] : REST) : on && Math.floor(t / PHRASE) % 2 ? [0.26, 0.26 + 0.05 * Math.sin(t * 0.9 + i), -0.36, -0.2, 0.0, -0.18, 0.15] : REST; for (let q = 0; q < 7; q++) h[q] = mix(h[q], w[q], e);
    n.house.tilt = on ? 0.03 * beat : 0; n.nod = on && n.job === 'sing' ? 0.05 * Math.sin(t * 3.1 + i) : 0; n.angle += Math.max(-dt * 2, Math.min(dt * 2, turnTo(n.angle, S.face + (n.b > 0 ? -0.25 : 0.25)))); }
  const r = t % ROUND, clap = S.halt || r < DANCE ? 0 : Math.min(1, (r - DANCE) / 1.5) * Math.max(0, Math.min(1, (ROUND - 3 - r) / 3)); window.__audience?.mood(S.id, clap); noise(clap);
  mask ||= makeMask(); pipes ||= makePipes(); wear(mask, D); wear(pipes, on ? S.men[1] : null); }
(window.__frameFX ||= []).push((t, camera) => { if (!S || !window.__peopleRigs || typeof crowd === 'undefined') return; const d = Math.hypot(p.x - S.mid[0], p.z - S.mid[1]), far = d > REACH, on = S.open() && !far;
  if (on !== S.on && (far || window.__arriving || d > 90 || !inView(camera))) on ? enter() : leave(); if (S.on) play(t); });
const inView = (camera) => { const f = camera.getWorldDirection(new THREE.Vector3()), c = camera.position; return [-6, -2, 2, 6].some((b) => { const [x, z] = S.at(S.a[0] + 1.5, b), u = x - c.x, v = z - c.z; return u * f.x + v * f.z > 0.3 * Math.hypot(u, v); }); }; // nobody comes or goes on the boards while one looks at them
})();

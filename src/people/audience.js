// audience.js: people who sit and watch, by the hundred (part of throng.js, whose far figures it seats).
//   __audience.open(id, { seats: [{ x, y, z, yaw, who }], open() })   y = where the feet stand, the seat is SIT above it; who: 'notable' | 'man' | 'woman'; open(): is there a show now
//   __audience.close(id)    __audience.mood(id, clap)   clap 0..1: how much of the crowd claps
// Everyone is drawn from a few sitting poses in a texture, in one draw for each kind and distance. Those next to the player become full people of the
// crowd who can be spoken to. Nobody comes or goes in view: a seat fills and empties only when it cannot be seen.
const SIT = 0.4, A_CELL = phone ? [0.045, 0.1, 0.17] : [0.04, 0.09, 0.15], A_FAR = phone ? [6, 19] : [11, 32], A_NEAR = phone ? 4 : 6.5, A_MOST = phone ? 4 : 8;
// the hands from the hips: right x, y, z, left x, y, z, how closed. 0 at rest, 1 bent forward, 2 and 3 the two halves of a clap, 4 an arm thrown up, 5 pointing something out to a neighbour
const SEATED = [{ hands: [0.19, 0.08, -0.36, -0.19, 0.08, -0.36, 0.4] }, { lean: 0.24, chin: 0.2, hands: [0.13, 0.08, -0.42, -0.1, 0.1, -0.42, 0.6] }, { hands: [0.17, 0.36, -0.33, -0.17, 0.34, -0.33, 0.1] }, { hands: [0.02, 0.36, -0.36, -0.02, 0.34, -0.36, 0.1] },
  { hands: [0.3, 0.95, -0.16, -0.19, 0.08, -0.36, 0.2] }, { lean: 0.12, tilt: 0.1, hands: [0.3, 0.3, -0.42, -0.19, 0.08, -0.36, 0.3] }].map((h) => ({ sit: SIT, chin: 0.1, ...h }));
const A_KIND = [0, 1, 2, 4], crowds = new Map(); // which figures of build() sit: a man, a man in a mantle, a woman in a veil, a woman with her hair in a net
const uA = { uT: { value: 0 }, uClap: { value: 0 } }; let sat = null;
const A_HEAD = `attribute vec4 aP; attribute vec2 aS; attribute vec3 aTunic, aMantle, aHair, aSkin, aCol; attribute vec2 aVid; uniform sampler2D uVat; uniform float uT, uClap;
  vec3 vat(int f, int r) { return texelFetch(uVat, ivec2(int(aVid.x), f * 2 + r), 0).xyz; }
  vec3 pose(int r) { float s = aS.x, bend = smoothstep(0.1, 0.8, sin(uT * (0.05 + 0.04 * s) + s * 40.0)), turn = floor(uT / 11.0 + s * 9.0), say = step(0.9, fract(sin(turn * 12.9898 + s * 78.233) * 43758.5453)) * smoothstep(0.0, 0.08, fract(uT / 11.0 + s * 9.0)) * smoothstep(0.5, 0.42, fract(uT / 11.0 + s * 9.0));
    vec3 q = mix(mix(vat(0, r), vat(1, r), bend), vat(5, r), say); float clap = smoothstep(s * 0.8, s * 0.8 + 0.18, uClap); // some begin at once, some late
    if (clap > 0.0) q = mix(q, mix(vat(2, r), vat(3, r), 0.5 + 0.5 * sin(uT * (15.0 + 5.0 * s) + s * 90.0)), clap); float up = clap * step(0.93, fract(s * 7.3)); return up > 0.0 ? mix(q, vat(4, r), up) : q; }
  vec3 turn(vec3 p) { float c = cos(aP.w), s = sin(aP.w); return vec3(c * p.x - s * p.z, p.y, s * p.x + c * p.z); }\n`;
function seatedMaterial(THREE, vat, depth) {
  const m = depth ? new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ roughness: 0.88, side: THREE.DoubleSide, vertexColors: true });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, uA, { uVat: { value: vat } }); s.vertexShader = A_HEAD + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = turn(pose(0) * aS.y) + aP.xyz;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal = turn(pose(1));')
    .replace('#include <color_vertex>', 'vColor = aCol * (aVid.y < 0.5 ? aSkin : aVid.y < 1.5 ? aTunic : aVid.y < 2.5 ? aMantle : aHair);'); };
  m.customProgramCacheKey = () => 'seated' + !!depth; return m;
}
const A_INST = [['aP', 4], ['aS', 2], ['aTunic', 3], ['aMantle', 3], ['aHair', 3], ['aSkin', 3]];
function seatFigures(THREE) { // one kind in a frame, behind the curtain of the arrival
  sat ||= []; const k = sat.length; if (k === A_KIND.length) return true; const [rig, spec] = figures()[A_KIND[k]], vis = rig.root.visible;
  sat.push(A_CELL.map((cell, l) => { const { g, t, tris } = bake(THREE, rig, k === 1 ? { ...spec, beard: false } : spec, cell, SEATED), m = new THREE.Mesh(g, seatedMaterial(THREE, t)); g.instanceCount = 0; m.customDepthMaterial = seatedMaterial(THREE, t, true); m.frustumCulled = false; m.castShadow = !l; m.receiveShadow = true; m.visible = false; window.__scene.add(m); (window.__noDepth ||= []).push(m); return { m, g, I: null, n: 0, tris }; }));
  rig.root.visible = vis; return false;
}
const lookOf = (who, i) => { const r = Math.floor(rndOf(i) * 900) * 15; // the same person on the same seat every time. 3 = a woman, 0 = a man in a mantle, 2 = a man (put)
  return who === 'woman' ? { appearance: r + (rndOf(i + 0.3) < 0.2 ? 10 : 1 + 3 * Math.floor(rndOf(i + 0.4) * 3)), group: '' } : { appearance: r + 3 * Math.floor(rndOf(i + 0.4) * 5) + (who === 'notable' || rndOf(i + 0.2) < 0.4 ? 0 : 2), group: who === 'notable' ? 'greek' : '' }; };
const rndOf = (n) => { const q = Math.sin(n * 91.7 + 3.1) * 43758.5453; return q - Math.floor(q); };
function seatIn(C, q, i) { // the figure and the clothes, worked out once
  const L = lookOf(q.who, i), app = L.appearance, f = app % 3 === 1, net = f && app % 5 === 0, tint = {}; Object.assign(q, { i, id: 400000 + i, kind: 'local', ...L, k: net ? 3 : f ? 2 : L.group || app % 3 === 0 ? 1 : 0, s: (f ? 0.95 : 1) * (0.95 + 0.09 * rndOf(i + 0.6)), net, full: false, woke: null, _wear: q.who === 'notable' ? { key: 'greeklocalfalse', tunic: 0xe6dcc4, mantle: 0xf2ebdb, stripe: 0x5a2540 } : undefined });
  dress({ aTunic: of3(tint, 't'), aMantle: of3(tint, 'm'), aHair: of3(tint, 'h'), aSkin: of3(tint, 's') }, 0, q, net); q.tint = [tint.t, tint.m, tint.h, tint.s]; return q;
}
const of3 = (o, k) => ({ setXYZ: (_, a, b, c) => { o[k] = [a, b, c]; } });
function room(cap) { for (const K of sat) for (const L of K) { if (L.I && L.cap >= cap) continue; L.cap = cap; L.I = {}; for (const [n, s] of A_INST) L.g.setAttribute(n, L.I[n] = new THREE.InstancedBufferAttribute(new Float32Array(cap * s), s).setUsage(THREE.DynamicDrawUsage)); } }
const RAG = window.__audience = {
  open(id, o) { RAG.close(id); o.seats.forEach((q, i) => seatIn(o, q, i)); crowds.set(id, { ...o, first: true, clap: 0, stale: true }); },
  close(id) { const C = crowds.get(id); if (!C) return; for (const q of C.seats) if (q.woke) rise(q); crowds.delete(id); window.__way.things('audience ' + id, null, true); if (!crowds.size && sat) for (const K of sat) for (const L of K) L.m.visible = false; },
  mood(id, clap) { const C = crowds.get(id); if (C) C.clap = clap; },
  state: () => [...crowds].map(([id, C]) => [id, C.seats.length, C.seats.filter((q) => q.full).length, C.seats.filter((q) => q.woke).length, sat && sat.map((K) => K.map((L) => [L.tris, L.n]))]),
};
(window.__areaBusy ||= []).push(() => { for (const C of crowds.values()) if (C.first) return 'the audience'; return null; });
// the few beside the player: full figures with a name and a word to say
const WORDS = { man: ['רקדן אחד משחק את כולם, ובלי לומר מילה. תסתכל על הידיים שלו.', 'היום רוקדים את ארס ואפרודיטה. את הסיפור הזה מכירים כאן כולם.', 'כאן ישב המלך אגריפס בבגד של כסף, לפני עשרים ושתיים שנה. חמישה ימים אחר כך הוא מת.', 'תשב, תשב. לא רואים כלום.', 'בשורות הראשונות יושבים נכבדי העיר. אנחנו יושבים איפה שיש מקום.'],
  notable: ['Χαῖρε. המקום הזה שמור לחברי המועצה. אבל אם כבר באת, תסתכל.', 'את המקהלה הזאת אנחנו מממנים. החלילן, לפחות, שווה את הכסף.', 'היהודים כמעט לא באים לכאן. והשנה, גם בשוק כבר לא מדברים איתנו.'],
  woman: ['אנחנו יושבות למעלה. אבל מכאן רואים גם את הים.', 'כשהוא מכסה את הפנים, המקהלה שרה על הבושה של אפרודיטה.', 'המסכה שלו סגורה. מי ששר זאת המקהלה, לא הוא.'] };
const FOLKS = [['פילון', 'ניקנור', 'דמטריוס', 'תאודורוס', 'אפולוניוס', 'זנון'], ['בריניקי', 'קלאופטרה', 'אירנה']];
const nameOf = (i, f, trade) => { const of = (a, k) => a[Math.floor(rndOf(i + k) * a.length)]; return { name: of(FOLKS[f ? 1 : 0], 0.11), father: of(FOLKS[0], 0.77), f, trade, home: null, met: 0 }; };
function sitter(bearing, d, dt, t) { const n = this, q = n.seat, c = q.crowd.clap > 0.2 + 0.7 * rndOf(q.i), h = n.house.hands, k = Math.min(1, dt * 7), to = SEATED[c ? (Math.sin(t * (15 + 5 * rndOf(q.i))) > 0 ? 2 : 3) : 0].hands; // called by walkers() in crowd.js instead of the usual wandering
  for (let i = 0; i < 7; i++) h[i] += (to[i] - h[i]) * (c ? Math.min(1, dt * 22) : k); n.look += ((n.talk > 0 ? Math.max(-0.9, Math.min(0.9, Math.atan2(Math.sin(bearing - n.angle), Math.cos(bearing - n.angle)))) : 0) - n.look) * Math.min(1, dt * 5); }
function wakeSeat(q) { const f = q.k > 1, n = { ...person(q.x, q.y, q.z, q.yaw, { kind: 'local' }), thr: 0, id: q.id, appearance: q.appearance, group: q.group, gait: 0, s: q.s / (f ? 0.95 : 1), color: 0, _wear: q._wear, seat: q, visitor: true, cv: sitter, wait: 1e9, house: { sit: SIT, chin: 0.1, hands: [...SEATED[0].hands] }, who: q.name ||= nameOf(q.i, f, q.who === 'notable' ? (f ? '' : 'חבר מועצת העיר') : '') };
  const W = WORDS[q.who]; n.says = { who: { man: 'צופה בתיאטרון', woman: 'צופה בתיאטרון', notable: 'מנכבדי קיסריה' }[q.who], text: W[Math.floor(rndOf(q.i + 0.9) * W.length)] }; q.woke = n; crowd.push(n); }
function rise(q) { const i = crowd.indexOf(q.woke); if (i >= 0) crowd.splice(i, 1); q.woke = null; }
let aLast = 0, aLook = 0; const aDir = new THREE.Vector3(), aWas = new THREE.Vector3();
function audience(THREE, t, camera) { // every frame, after the frustum of the throng is known
  if (!crowds.size) return; if (!seatFigures(THREE)) return;
  const dt = Math.min(0.1, Math.max(0, t - aLast)); aLast = t; uA.uT.value = t % 3600; let clap = 0, moved = false;
  const cam = camera.position, seen = (q) => { ball.center.set(q.x, q.y + 0.8, q.z); return Math.hypot(q.x - cam.x, q.z - cam.z) < 160 && fr.intersectsSphere(ball); };
  for (const [id, C] of crowds) { const on = C.open(), hide = C.first || window.__arriving; let block = false; clap = Math.max(clap, C.clap);
    for (const q of C.seats) { q.crowd = C; if (q.full !== on && (hide || !seen(q))) { q.full = on; block = true; if (!on && q.woke && q.woke !== speaking) rise(q); } }
    if (block) { moved = true; C.wait = 0.5; } if (C.first || (C.wait > 0 && (C.wait -= dt) <= 0)) window.__way.things('audience ' + id, C.seats.filter((q) => q.full).map((q) => ({ shape: BODY, x: q.x, y: q.y + SIT, z: q.z, who: q })), true); C.first = false;
    if (t > aLook || aLook - t > 1) { moved = true; const near = C.seats.filter((q) => { q.d = Math.hypot(q.x - p.x, q.z - p.z) + Math.abs(q.y + SIT - p.y) * 2; if (q.woke && q.woke !== speaking && (q.d > A_NEAR * 1.35 || !q.full)) rise(q); return q.full && !q.woke && q.d < A_NEAR; }).sort((a, b) => a.d - b.d); let n = C.seats.filter((q) => q.woke).length; if (!window.__flight?.on) for (const q of near) if (n++ < A_MOST) wakeSeat(q); }
  }
  for (const C of crowds.values()) for (const q of C.seats) if (q.woke || q.shown) { const s = shown(q); if (s !== !!q.shown) { q.shown = s; moved = true; } } // the full figure has just come or gone
  if (t > aLook || aLook - t > 1) aLook = t + 0.25;
  uA.uClap.value += (clap - uA.uClap.value) * Math.min(1, dt * 1.6); camera.getWorldDirection(aDir); if (moved || aDir.dot(aWas) < 0.99) fill(camera);
}
const shown = (q) => { const r = q.woke && q.woke._rig; return !!r && r.who === q.woke && r.root.visible; }; // a full person is drawn in this seat
const BODY = window.__way.disc(0.24, 0.95);
function fill(camera) { // who is drawn, and how finely: looked at four times a second, and when the view has turned by 8 degrees
  const cam = camera.position, wide = Math.cos(Math.min(3, Math.atan(Math.tan(camera.fov * Math.PI / 360) * Math.hypot(1, camera.aspect)) + 0.35)); aWas.copy(aDir); let cap = 0; for (const C of crowds.values()) cap += C.seats.length; room(cap); for (const K of sat) for (const L of K) L.n = 0;
  for (const C of crowds.values()) for (const q of C.seats) { if (!q.full) continue; if (shown(q)) continue;
    const d = Math.hypot(q.x - cam.x, q.y - cam.y, q.z - cam.z); if (d > 420 || d > 6 && (q.x - cam.x) * aDir.x + (q.y + 0.8 - cam.y) * aDir.y + (q.z - cam.z) * aDir.z < wide * d) continue; // behind the view
    const L = sat[q.k][d < A_FAR[0] ? 0 : d < A_FAR[1] ? 1 : 2], i = L.n++, I = L.I; I.aP.setXYZW(i, q.x, q.y, q.z, q.yaw); I.aS.setXY(i, rndOf(q.i + 0.5), q.s); ['aTunic', 'aMantle', 'aHair', 'aSkin'].forEach((n, k) => I[n].setXYZ(i, ...q.tint[k])); }
  for (const K of sat) for (const L of K) { L.g.instanceCount = L.n; L.m.visible = L.n > 0; if (L.n) for (const [n, s] of A_INST) { const a = L.I[n]; a.clearUpdateRanges(); a.addUpdateRange(0, L.n * s); a.needsUpdate = true; } }
}

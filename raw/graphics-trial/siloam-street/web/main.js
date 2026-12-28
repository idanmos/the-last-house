import * as T from './three.module.min.js';
import { World, SunMap, U, SUN, LIGHT, SHADOW, loadTextures, skyMesh, setSun, worldMat, depthMat } from './world.js';
import { People } from './people.js';
const $ = s => document.querySelector(s), Q = new URLSearchParams(location.search), phone = matchMedia('(pointer:coarse)').matches, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = (r, dt) => 1 - Math.exp(-r * dt);
let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296, pick = a => a[rnd() * a.length | 0];
// ---- picture
const R = new T.WebGLRenderer({ canvas: $('#c'), antialias: true, powerPreference: 'high-performance' }); R.outputColorSpace = T.LinearSRGBColorSpace; R.shadowMap.enabled = false;
const S = new T.Scene(), SP = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, .1, 1600), world = new World(S), people = new People(S, SP); world.far = phone ? [14, 65] : [30, 95]; setSun(228, 36); S.add(skyMesh());
const near = new SunMap(U.uSh0, U.uM0, 2048, phone ? 22 : 26, 4), wide = new SunMap(U.uSh1, U.uM1, 2048, 110, 14), crowd = new SunMap(U.uShP, U.uMP, phone ? 1024 : 2048, 13, -1, 140, 215);
const full = Math.min(devicePixelRatio || 1, 2); let scale = 1;
function size() { const w = innerWidth, h = innerHeight; R.setPixelRatio(full * scale); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 66 : 54; cam.updateProjectionMatrix(); } addEventListener('resize', size); size();
// ---- ground: height grids, light for people
let G, H = [], PR; const floorAt = s => { if (s < 18) return 636 + (G.treads[0][2] - 636) * clamp((s - 2) / 16, 0, 1); let a = 0, b = G.treads.length - 1; while (a < b) { const m = (a + b + 1) >> 1; G.treads[m][0] <= s ? a = m : b = m - 1; } const t = G.treads[a]; return t[2] + (t[3] - t[2]) * clamp((s - t[0]) / (t[1] - t[0]), 0, 1); };
const bend = s => { const f = clamp((s + 100) / 2, 0, G.bend.length - 1.001), i = f | 0; return mix(G.bend[i], G.bend[i + 1], f - i); };
async function ground() {
  G = await (await fetch('w/street.json')).json(); const { z } = await window.decode('raw', { url: 'w/ground.txt' }); let o = 0;
  for (const g of G.grids) { const n = g.w * g.h, a = new Int16Array(n); for (let r = 0; r < g.h; r++) { let p = 0; for (let c = 0; c < g.w; c++) { const i = r * g.w + c; p = (p + (z[o + i] | z[o + n + i] << 8)) << 16 >> 16; a[i] = p; } } o += 2 * n; H.push({ ...g, a }); } PR = z.subarray(o);
}
const inside = (x, s) => s < -66 || s > 682 ? false : s < 1.2 ? Math.abs(x) < 33.4 : s < 18.2 ? Math.abs(x) < 15.4 : s < 556.8 ? Math.abs(x) < 3.75 : s < 557.4 ? Math.abs(x) < 3.75 : s < 563.4 ? x > -18.5 && x < 44 : s < 585.7 ? x > -5.1 && x < 44 : x > -5.1 && x < 4.5;
function groundAt(x, s) { x -= bend(s); if (!inside(x, s)) return null; for (const g of H) { const i = Math.floor((x - g.x) / g.z), j = Math.floor((s - g.s) / g.z); if (i < 0 || j < 0 || i >= g.w || j >= g.h) continue; const v = g.a[j * g.w + i]; if (v === 32767) return null; const y = 600 + v / 200; return y < 633.15 ? null : y; } return null; }
const half = s => s < 2 ? 31 : s < 18 ? 14 : s < 556 ? 3.5 : 4.6;
function lightAt(x, s, out = new Float32Array(12)) { const [ns, nk, s0, st] = G.probe, f = clamp((s - s0) / st, 0, ns - 1.001), k = clamp(((x - bend(s)) / half(s) + 1) / 2 * (nk - 1), 0, nk - 1.001), i = f | 0, j = k | 0, e = new Array(18).fill(0); for (const [a, b, w] of [[i, j, (1 - f + i) * (1 - k + j)], [i + 1, j, (f - i) * (1 - k + j)], [i, j + 1, (1 - f + i) * (k - j)], [i + 1, j + 1, (f - i) * (k - j)]]) for (let c = 0, q = (a * nk + b) * 18; c < 18; c++) { const v = PR[q + c] / 255; e[c] += v * v * 16 * w; }
  const lu = q => e[q] * .3 + e[q + 1] * .6 + e[q + 2] * .1, px = lu(0), pz = lu(6), mx = lu(9), mz = lu(15); for (let c = 0; c < 3; c++) { out[c] = e[3 + c]; out[4 + c] = (e[c] + e[6 + c] + e[9 + c] + e[15 + c]) / 4; out[8 + c] = e[12 + c]; } const m = (px + mx + pz + mz) / 4 + 1e-4; out[3] = clamp((px - mx) / 2 / m, -.9, .9); out[7] = clamp((pz - mz) / 2 / m, -.9, .9); return out; }
// ---- who is on the street
const c = (r, g, b) => [r, g, b].map(v => (v / 255) ** 2.2), TUN = [c(224, 212, 188), c(214, 198, 168), c(196, 172, 132), c(178, 146, 104), c(150, 92, 66), c(168, 128, 70), c(112, 118, 122), c(206, 188, 160)], MAN = [c(232, 224, 206), c(220, 206, 178), c(182, 154, 116), c(126, 92, 66), c(142, 66, 50), c(78, 92, 112), c(158, 134, 92)];
const dress = kind => ({ kind, t1: pick(TUN), t2: kind[0] === 'f' ? pick(MAN) : pick([MAN[0], MAN[0], MAN[1], MAN[2], MAN[3]]), tone: .82 + rnd() * .3, hair: kind === 'm3' ? pick([1, 2, 2]) : pick([0, 0, 1]), scale: (kind[0] === 'f' ? .95 : .98) + rnd() * .06, E: new Float32Array(12), lt: 0, f: rnd(), f2: 0, w: 0, clip: 'idle', clip2: 'idle', yaw: 0 });
const KINDS = ['m1', 'm2', 'm3', 'f0', 'f1', 'm1', 'm2', 'f0'], hero = { ...dress('m0'), t1: c(196, 170, 128), t2: c(228, 218, 198), tone: 1, hair: 0, scale: 1, x: 0, z: 0, y: 636, vx: 0, vz: 0, hy: 636, phase: 0 };
const stand = [], walk = [], N = phone ? 56 : 96, SPAN = phone ? 62 : 85;
function place(x, s, yaw, clip) { const g = groundAt(x, s); if (g === null || Math.abs(g - floorAt(s)) > .5 && s > 1) return; const p = dress(pick(KINDS)); Object.assign(p, { x, z: -s, y: g, yaw, clip, sp: (clip === 'talk' ? .1 : .0714) * (.9 + rnd() * .2) }); stand.push(p); return p; }
function settle() {
  const group = (x, s, n, r = .62) => { const a0 = rnd() * 6.3; for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283 + rnd() * .3, px = x + Math.cos(a) * r, ps = s + Math.sin(a) * r; place(px, ps, Math.atan2(px - x, -(ps - s)), i === 0 || rnd() < .3 ? 'talk' : 'idle'); } };
  for (const [x, s, side] of G.vend) { const b = bend(s); if (rnd() < .9) place(x + b, s - 1.15, side > 0 ? Math.PI * .8 : -Math.PI * .8, 'idle'); if (rnd() < .75) place(x + b - side * .95, s + rnd() * .5 - .25, side > 0 ? -Math.PI / 2 : Math.PI / 2, rnd() < .5 ? 'talk' : 'idle'); }
  for (let s = 26; s < 676; s += 11 + rnd() * 9) { const sd = rnd() < .5 ? -1 : 1; group(bend(s) + sd * (2.2 + rnd() * .5), s, 2 + (rnd() * 2 | 0)); }
  for (let i = 0; i < 20; i++) group((rnd() * 2 - 1) * 27, -10 + rnd() * 10.5, 2 + (rnd() * 3 | 0), .75); for (let i = 0; i < 26; i++) { const sd = rnd() < .5 ? -1 : 1, s = -14 - rnd() * 42, x = sd * (sd > 0 ? 18 + rnd() * 7 : 22 + rnd() * 7); group(x, s, 1 + (rnd() * 3 | 0), .6); } for (let i = 0; i < 18; i++) group(-24 + rnd() * 44, -13 - rnd() * 5, 1 + (rnd() * 2 | 0), .6); for (let i = 0; i < 8; i++) group(8 + rnd() * 30, 560 + rnd() * 24, 3, .8);
  for (let i = 0; i < N; i++) walk.push({ ...dress(KINDS[i % KINDS.length]), s: 0, u: 0, tu: 0, dir: 1, v: 1, out: true });
}
function spawn(w, s0, first) { w.dir = rnd() < .62 ? 1 : -1; const ahead = rnd() < .5 ? 1 : -1; w.s = s0 + (first ? (rnd() * 2 - 1) * SPAN : ahead * SPAN * (.92 + rnd() * .1)); if (w.s < -9 || w.s > 678) w.s = first ? clamp(s0 + (s0 > 300 ? -1 : 1) * rnd() * SPAN, -9, 678) : 2 * s0 - w.s; w.tu = w.u = w.dir * (.15 + rnd() * .62) * (rnd() < .12 ? -1 : 1); w.v = (w.kind === 'm3' ? .8 : 1) * (.88 + rnd() * .38); w.stop = 0; w.out = false; w.y = null; }
function crowdStep(dt, hs, near) {
  for (const w of walk) {
    if (w.out || Math.abs(w.s - hs) > SPAN * 1.06) spawn(w, hs, w.out);
    const hw = half(w.s) * (w.s < 18 ? .8 : .88), x = w.u * hw + bend(w.s); let push = 0, slow = 1;
    for (const o of near) if (o !== w) { const ds = (-o.z - w.s) * w.dir, dx = x - o.x; if (ds > -.3 && ds < 1.9 && Math.abs(dx) < .75) { push += (dx >= 0 ? 1 : -1) * (.75 - Math.abs(dx)) * (1.9 - ds) * 1.1; if (ds > 0 && ds < .75 && Math.abs(dx) < .42) slow = Math.min(slow, .25); } }
    const g1 = groundAt(x, w.s + w.dir * .7); if (g1 === null || Math.abs(g1 - floorAt(w.s + w.dir * .7)) > .3) push += -Math.sign(w.u || 1) * 1.6;
    w.u = clamp(w.u + (push / hw + (w.tu - w.u) * .12) * dt, -1, 1); w.vv = mix(w.vv ?? w.v, w.v * slow, ease(4, dt)); w.s += w.dir * w.vv * dt; if (w.s < -9 || w.s > 679) { w.dir *= -1; w.tu *= -1; w.s = clamp(w.s, -8.9, 678.9); }
    const nx = w.u * hw + bend(w.s), dx = nx - (w.x ?? nx), g = groundAt(nx, w.s), fl = floorAt(w.s), y = g !== null && Math.abs(g - fl) < .35 ? g : fl; w.x = nx; w.z = -w.s; w.y = w.y == null || Math.abs(w.y - y) > 2 ? y : mix(w.y, y, ease(9, dt));
    const yaw = Math.atan2(-dx / Math.max(dt, .001), w.dir * w.vv); w.yaw += Math.atan2(Math.sin(yaw - w.yaw), Math.cos(yaw - w.yaw)) * ease(5, dt); const m = people.kinds[w.kind]?.m; w.clip = 'walk'; w.f = (w.f + w.vv * dt / ((m?.stride || 1.4) * w.scale)) % 1;
  }
  for (const p of stand) p.f = (p.f + dt * p.sp) % 1;
}
// ---- controls
const keys = {}, joy = { x: 0, y: 0, id: null }, look = { yaw: 0, pitch: .06, id: null }; let on = false;
addEventListener('keydown', e => { keys[e.code] = 1; if (/Arrow|Space/.test(e.code)) e.preventDefault(); }); addEventListener('keyup', e => keys[e.code] = 0); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });
const cv = $('#c'), pad = $('#pad'), knob = $('#knob');
cv.addEventListener('pointerdown', e => { if (!on) return; cv.setPointerCapture(e.pointerId); if (e.pointerType !== 'mouse' && e.clientX < innerWidth * .5 && joy.id === null) { joy.id = e.pointerId; joy.x0 = e.clientX; joy.y0 = e.clientY; pad.style.cssText = `display:block;left:${e.clientX}px;top:${e.clientY}px`; } else if (look.id === null) { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; } });
cv.addEventListener('pointermove', e => { if (e.pointerId === joy.id) { let x = (e.clientX - joy.x0) / 52, y = (e.clientY - joy.y0) / 52; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } joy.x = x; joy.y = y; knob.style.transform = `translate(${x * 34}px,${y * 34}px)`; } else if (e.pointerId === look.id) { const k = e.pointerType === 'mouse' ? .0042 : .0062; look.yaw -= (e.clientX - look.x) * k; look.pitch = clamp(look.pitch + (e.clientY - look.y) * k * .8, -.75, .95); look.x = e.clientX; look.y = e.clientY; look.t = 0; } });
const up = e => { if (e.pointerId === joy.id) { joy.id = null; joy.x = joy.y = 0; pad.style.display = 'none'; knob.style.transform = ''; } if (e.pointerId === look.id) look.id = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
const free = (x, s, y) => { for (const [a, b] of [[0, 0], [.24, 0], [-.24, 0], [0, .24], [0, -.24]]) { const g = groundAt(x + a, s + b); if (g === null || g - y > .42 || y - g > .8) return false; } return true; };
const step = { t: 0, a: 'idle', b: 'idle', w: 0 };
function heroStep(dt) {
  let mx = joy.x + (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), my = -joy.y + (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0); const l = Math.hypot(mx, my), run = joy.id !== null ? l > .93 : !!(keys.ShiftLeft || keys.ShiftRight); let v = 0;
  if (l > .12) { mx /= l; my /= l; v = run ? 3.5 : 1.55 * Math.min(1, joy.id !== null ? l * 1.05 : 1); }
  const cs = Math.cos(look.yaw), sn = Math.sin(look.yaw), wx = mx * cs - my * sn, wz = -mx * sn - my * cs; hero.vx = mix(hero.vx, wx * v, ease(9, dt)); hero.vz = mix(hero.vz, wz * v, ease(9, dt));
  let sx = hero.vx * dt, sz = hero.vz * dt; const go = (x, z) => free(x, -z, hero.hy); if (go(hero.x + sx, hero.z + sz)) { hero.x += sx; hero.z += sz; } else if (go(hero.x + sx, hero.z)) { hero.x += sx; hero.vz *= .6; } else if (go(hero.x, hero.z + sz)) { hero.z += sz; hero.vx *= .6; } else { hero.vx *= .5; hero.vz *= .5; }
  for (const p of [...walk, ...stand]) { const dx = hero.x - p.x, dz = hero.z - p.z, d = Math.hypot(dx, dz); if (d < .5 && d > .01) { const k = (.5 - d) / d; if (go(hero.x + dx * k, hero.z + dz * k)) { hero.x += dx * k; hero.z += dz * k; } } }
  hero.hy = groundAt(hero.x, -hero.z) ?? hero.hy; hero.y = Math.abs(hero.y - hero.hy) > 2 ? hero.hy : mix(hero.y, hero.hy, ease(11, dt)); const sp = Math.hypot(hero.vx, hero.vz);
  if (sp > .15) { const y = Math.atan2(-hero.vx, -hero.vz); hero.yaw += Math.atan2(Math.sin(y - hero.yaw), Math.cos(y - hero.yaw)) * ease(9, dt); }
  const want = sp < .25 ? 'idle' : sp < 2.3 ? 'walk' : 'run'; if (want !== step.a) { step.b = step.a; step.a = want; step.w = 1; hero.f2 = hero.f; if (want === 'idle' || step.b === 'idle') hero.f = want === 'idle' ? 0 : .02; } step.w = Math.max(0, step.w - dt * 4.5); const M = people.kinds.m0?.m; const adv = k => k === 'idle' ? dt * .0714 : sp * dt / (k === 'walk' ? M?.stride || 1.5 : M?.rs || 2.55); hero.clip = step.a; hero.clip2 = step.b; hero.w = step.w * step.w * (3 - 2 * step.w); hero.f = (hero.f + adv(step.a)) % 1; hero.f2 = (hero.f2 + adv(step.b)) % 1;
  // the view drifts behind the walker when nobody steers it
  look.t = (look.t ?? 9) + dt; if (look.id === null && look.t > 1.2 && sp > .5 && my > -.3) { const d = Math.atan2(Math.sin(hero.yaw - look.yaw), Math.cos(hero.yaw - look.yaw)); look.yaw += d * ease(.9, dt); }
}
const head = new T.Vector3(), dir = new T.Vector3(); let dist = 3;
function camStep(dt) {
  const tall = innerWidth < innerHeight, side = tall ? .28 : .55; head.set(hero.x + Math.cos(look.yaw) * side, hero.y + 1.62, hero.z - Math.sin(look.yaw) * side); const cp = Math.cos(look.pitch); dir.set(Math.sin(look.yaw) * cp, Math.sin(look.pitch), Math.cos(look.yaw) * cp); const L = tall ? 3.5 : 3.1; let d = .3;
  for (; d < L; d += .12) { const x = head.x + dir.x * d, y = head.y + dir.y * d, s = -(head.z + dir.z * d), bx = x - bend(s), lim = s < 1.3 ? 33.4 : s < 18.2 ? 15.6 : s < 557 ? 3.82 : s < 586 ? 40 : 4.45, lo = s > 563.4 ? -5.05 : s > 556.8 ? -18 : -lim; if (bx > lim || bx < lo || s < -66.3) break; const g = groundAt(x, s) ?? floorAt(s); if (y < (s < 1 ? g : Math.max(g, floorAt(s))) + .22) break; } d = Math.max(.45, d - .16); dist = d < dist ? mix(dist, d, ease(20, dt)) : mix(dist, d, ease(2.5, dt)); cam.position.copy(head).addScaledVector(dir, dist); cam.lookAt(head.x, head.y, head.z); cam.updateMatrixWorld();
}
// ---- water of the pool: what stands above it is drawn again upside down
const WY = 633.72, water = (() => {
  const rt = new T.WebGLRenderTarget(phone ? 384 : 768, phone ? 640 : 512, { samples: 0 }), v = new T.PerspectiveCamera(), M = new T.Matrix4(), g = new T.PlaneGeometry(56, 54, 1, 1).rotateX(-Math.PI / 2), mat = new T.RawShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthWrite: false, uniforms: { ...U, uRef: { value: rt.texture }, uRM: { value: M } }, defines: { PEOPLE_SHADOW: 1 }, vertexShader: `precision highp float; in vec3 position; uniform mat4 modelMatrix,viewMatrix,projectionMatrix,uRM; out vec3 vP; out vec4 vR; void main(){ vec4 p=modelMatrix*vec4(position,1.); vP=p.xyz; vR=uRM*p; gl_Position=projectionMatrix*viewMatrix*p; }`,
    fragmentShader: `precision highp float; in vec3 vP; in vec4 vR; out vec4 o; uniform sampler2D uRef; ${LIGHT}${SHADOW} float h(vec2 p){ float t=uTime; return sin(p.x*1.7+t*1.1+sin(p.y*1.3+t*.7))*.5+sin(p.y*2.9-t*1.4+sin(p.x*2.1))*.3+sin((p.x+p.y)*5.7+t*2.3)*.13+sin((p.x*1.3-p.y)*11.+t*3.1)*.06; }
    void main(){ vec3 V=uCam-vP; float d=length(V); V/=d; float e=.03, k=.018/(1.+d*.03); vec2 p=vP.xz; vec2 g=vec2(h(p+vec2(e,0))-h(p-vec2(e,0)),h(p+vec2(0,e))-h(p-vec2(0,e)))/(2.*e)*k; vec3 N=normalize(vec3(-g.x,1.,-g.y)); float f=.02+.98*pow(1.-max(dot(N,V),0.),5.); vec3 r=texture(uRef,vR.xy/vR.w+g*1.4).rgb; float s=sunAt(vP,vec3(0,1,0),1.); vec3 H=normalize(V+uSun); float gl=pow(max(dot(N,H),0.),1400.)*160.*s; vec3 deep=vec3(.085,.115,.075)*(.5+s*1.4)*uExp*1.3; vec3 c=mix(pow(deep,vec3(1./2.2)),r,f)+film(uSunC*gl*f); float a=mix(.7,1.,f); o=vec4(c,a); }` }), m = new T.Mesh(g, mat); m.position.set(-2, WY, 39); m.renderOrder = 5; S.add(m); m.updateMatrixWorld(true); m.frustumCulled = true;
  const clip = new T.Vector4(), pl = new T.Plane(), q = new T.Vector4(); return { m, draw() {
    v.copy(cam, false); const t = head.clone(); v.position.set(cam.position.x, 2 * WY - cam.position.y, cam.position.z); t.y = 2 * WY - t.y; v.up.set(0, 1, 0); v.lookAt(t); v.updateMatrixWorld(); v.projectionMatrix.copy(cam.projectionMatrix); M.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
    pl.set(new T.Vector3(0, 1, 0), -WY + .01).applyMatrix4(v.matrixWorldInverse); clip.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const P = v.projectionMatrix, e = P.elements; q.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); clip.multiplyScalar(2 / clip.dot(q)); e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w; v.projectionMatrixInverse.copy(P).invert();
    U.uCam.value.copy(v.position); m.visible = false; R.setRenderTarget(rt); R.clear(); R.render(S, v); R.setRenderTarget(null); m.visible = true; U.uCam.value.copy(cam.position); } };
})();
// ---- dust hanging in the sun
const dust = (() => { const n = phone ? 160 : 320, g = new T.BufferGeometry(), a = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) a[i] = Math.random(); g.setAttribute('position', new T.BufferAttribute(a, 3)); const m = new T.Points(g, new T.RawShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, uPx: { value: 1 } }, vertexShader: `precision highp float; in vec3 position; uniform mat4 viewMatrix,projectionMatrix; uniform float uPx; out float vA; ${LIGHT}${SHADOW} void main(){ vec3 b=vec3(14.,6.,14.), p=position*b+vec3(sin(uTime*.23+position.x*40.)*.6,uTime*.03*(position.z-.3),uTime*.12); p=mod(p-uCam+b*.5,b)-b*.5; float d=length(p); vec3 w=p+uCam; vA=sunAt(w,vec3(0.),0.)*smoothstep(.5,1.6,d)*smoothstep(7.,4.,d)*.32; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); gl_PointSize=uPx*(3.+4.*position.y)/d; }`, fragmentShader: `precision highp float; in float vA; out vec4 o; void main(){ float r=length(gl_PointCoord-.5)*2.; o=vec4(vec3(1.,.86,.62)*vA*(1.-smoothstep(.2,1.,r)),1.); }` })); m.frustumCulled = false; m.renderOrder = 8; S.add(m); return m; })();
// ---- places and what is known about them
const PLACES = { pool: [0, 5, 0.25], market: [0, 118, 0], arch: [0, 560, 0] }, NOTES = [
  [-70, 'בריכת השילוח', 'שלוש סדרות של חמש מדרגות ומשטחים ביניהן נחשפו בחפירה. מפלס המים, הדקלים והסוכות הם שחזור.'],
  [18, 'הרחוב המדורג', 'שמונה מטרים רוחב, ותבנית של שתי מדרגות ומשטח ארוך. נבנה בסביבות שנת 30 לספירה, לפי המטבעות שמתחת לאבנים.'],
  [97, 'הבמה המדורגת', 'במה עם מדרגות משלושה צדדים נמצאה לצד הרחוב. מקומה המדויק ומידותיה כאן משוערים, ותפקידה לא ידוע.'],
  [112, 'בתי הרחוב', 'קווי הבתים, הגגות והחנויות הם שחזור לפי בתים מהתקופה. חזיתות הבתים כאן לא שרדו.'],
  [545, 'קשת רובינסון', 'רוחב הקשת כחמישה עשר מטרים, והיא נשאה מדרגות מן הרחוב אל הסטיו המלכותי. ארבע חנויות קטנות נמצאו בעמוד שלה.'],
  [625, 'הרחוב לאורך הכותל', 'שמונה וחצי מטרים בין אבני השפה, לוחות אבן באורך עד שלושה מטרים. הבתים ממול הם שחזור.']];
const START = [Q.get('at'), location.hash.slice(1)].find(k => k in PLACES) || 'pool'; { const b = $('#go button'); b.dataset.go = START; if (START !== 'pool') { b.textContent = 'להתחיל כאן'; const o = $(`#go [data-go=${START}]:not(:first-child)`); o.dataset.go = 'pool'; o.textContent = 'אל הבריכה'; } }
let note = -1; function notes() { const s = -hero.z; let k = 0; NOTES.forEach((n, i) => { if (s >= n[0]) k = i; }); if (k !== note) { note = k; $('#note b').textContent = NOTES[k][1]; $('#note p').textContent = NOTES[k][2]; $('#note').classList.add('show'); clearTimeout(notes.t); notes.t = setTimeout(() => $('#note').classList.remove('show'), 9000); } }
function goTo(k) { const [u, s, yaw] = PLACES[k]; hero.x = bend(s) + u; hero.z = -s; hero.hy = hero.y = groundAt(hero.x, s) ?? floorAt(s); hero.yaw = look.yaw = yaw; look.pitch = .04; hero.vx = hero.vz = 0; walk.forEach(w => w.out = true); note = -1; dist = 3; }
// ---- one frame
const feet = U.uFeet.value, v3 = new T.Vector3(), fr = new T.Frustum(), pm = new T.Matrix4(), sph = new T.Sphere(); let exp = .5, last = 0, frames = 0, tick = 0, slowT = 0, fastT = 0, cap = 1, acc = 0, cnt = 0;
function drawPeople() {
  fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); people.begin(); const all = [hero, ...walk, ...stand], list = [];
  for (const p of all) { if (p.y == null) continue; const d = Math.hypot(p.x - cam.position.x, p.z - cam.position.z); if (d > 120) continue; if (--p.lt < 0) { lightAt(p.x, -p.z, p.E); p.lt = d < 25 ? 6 : 40; } sph.center.set(p.x, p.y + .9, p.z); sph.radius = 1.1; const see = fr.intersectsSphere(sph) && !(p !== hero && d < .7) && !(p === hero && dist < .7), hd = Math.hypot(p.x - hero.x, p.z - hero.z); const l = p === hero ? (phone ? 0 : 0) : d < (phone ? 4.5 : 9) ? 0 : d < (phone ? 17 : 32) ? 1 : 2; if (see || hd < 15) people.put(p, l, see, hd < 15); if (d < 16) list.push([d + (see ? 0 : 6), p]); }
  people.end(); list.sort((a, b) => a[0] - b[0]); for (let i = 0; i < feet.length; i++) { const p = list[i]?.[1]; p ? feet[i].set(p.x, p.y, p.z, 1) : feet[i].set(0, -1e4, 0, 1); }
}
function quality(ms) { // keep it smooth first; never fall under 60% of full sharpness
  acc += ms; if (++cnt < 45) return; const a = acc / cnt; acc = cnt = 0; $('#fps').textContent = `${Math.round(1000 / a)} תמונות בשנייה, ${R.domElement.width}×${R.domElement.height}`; window.__fps = 1000 / a; if (Q.has('fix')) return;
  if (a > 19.5) { fastT = 0; if (++slowT >= 2 && scale > .6) { if (cap === scale) cap = scale; scale = Math.max(.6, scale - .1); cap = Math.max(cap - .05, scale); slowT = 0; size(); } } else { slowT = 0; if (a < 17.4 && ++fastT > 8 && scale < cap - .04) { scale = Math.min(cap, scale + .1); fastT = 0; size(); } }
}
function frame(t) {
  requestAnimationFrame(frame); const ms = t - last; last = t; const dt = clamp(ms / 1000, .001, .05); if (document.hidden) return; if (ms < 200) quality(ms); step1(dt);
}
function step1(dt) {
  U.uTime.value += dt; const hs = -hero.z; if (on) heroStep(dt); else { hero.f = (hero.f + dt * .28) % 1; } const nearP = walk.concat(hero, stand.filter(p => Math.abs(p.z - hero.z) < 40)); crowdStep(dt, hs, nearP); camStep(dt); U.uCam.value.copy(cam.position); drawPeople();
  v3.copy(cam.position); if ((tick++ & 7) === 0) world.update(v3);
  const L = lightAt(cam.position.x, -cam.position.z), lum = L[4] * .3 + L[5] * .6 + L[6] * .1; exp = mix(exp, clamp(.6 - lum * .055, .4, .62), ease(1.2, dt)); U.uExp.value = exp;
  const f = v3.set(hero.x - Math.sin(look.yaw) * 9, hero.y, hero.z - Math.cos(look.yaw) * 9), ver = world.version; if (ver !== step1.ver && (tick & 15) === 0 || !step1.ver) step1.ver = ver || 1; near.draw(R, S, f, step1.ver, depthMat); if (tick & 1) wide.draw(R, S, v3.set(hero.x, hero.y, hero.z), step1.ver, depthMat); crowd.draw(R, SP, v3.set(hero.x, hero.y + .5, hero.z), 1, null);
  dust.material.uniforms.uPx.value = R.domElement.height / 900; if (hs < 45) { if (!phone || tick & 1 || !step1.w) { water.draw(); step1.w = 1; } } water.m.visible = hs < 160; R.info.reset(); R.render(S, cam); if (on && (tick & 15) === 0) notes();
}
R.info.autoReset = false;
$('#c').addEventListener('webglcontextlost', e => { e.preventDefault(); on = false; document.body.classList.remove('on'); $('#go').style.display = 'none'; $('#msg').textContent = 'למכשיר נגמר הזיכרון הגרפי. כדאי לרענן את הדף ולסגור לשוניות אחרות.'; });
// ---- start
const bar = (() => { let n = 0; const all = 20 + 8; return () => { n++; $('#bar i').style.width = Math.min(100, n / all * 100) + '%'; }; })();
(async () => {
  if (!('DecompressionStream' in window) || !R.capabilities.isWebGL2) throw Error('old');
  await Promise.all([loadTextures(R, 1024, bar), ground().then(bar), people.init(R).then(bar)]); goTo(START); settle(); let k = 0; const pos = new T.Vector3(hero.x, hero.y, hero.z), first = world.load(() => { if (++k % 40 === 0) bar(); }); await Promise.all([first, people.load('m0').then(bar)]); world.update(pos); await people.load('f0').then(bar); while (!world.ready(pos)) await new Promise(r => setTimeout(r, 40)); world.update(pos); step1(.016); R.compile(S, cam); step1(.016); $('#bar').style.display = 'none'; $('#go').style.display = ''; document.title = document.title; window.ready = true; requestAnimationFrame(t => { last = t; frame(t); });
  for (const n of ['m2', 'm1', 'f1', 'm3']) await people.load(n); window.readyAll = true;
})().catch(e => { console.error(e); $('#msg').textContent = 'הדפדפן הזה לא הצליח לטעון את הרחוב. כדאי לעדכן אותו ולנסות שוב.'; });
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { goTo(b.dataset.go); begin(); }); const begin = () => { if (!window.ready) return; on = true; document.body.classList.add('on'); }; $('#menu').onclick = () => { on = false; document.body.classList.remove('on'); };
window.G = { heroStep, crowdStep, drawPeople, camStep, keys, groundAt, bend, floorAt, hero, look, world, people, goTo, begin, step1, R, cam, U, walk, stand, set on(v) { on = v; }, setScale(v) { scale = v; size(); } };

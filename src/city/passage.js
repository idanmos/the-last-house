// ---------- going in and out: one walk through a real door, without a cut ----------
// While somebody passes, the room stands behind its own door in the street. What is on the other side of the door is drawn from the
// same camera into a picture of its own (the portal), and that picture fills the opening. When the camera itself goes through, the two change places.
// All measures here are in the room's own frame: u to the side, v inwards, and the leaf of the door closes at v = LEAF.
const LEAF = -0.3, clamp1 = (v, a, b) => Math.max(a, Math.min(b, v)), soft1 = (a, b, v) => { const k = clamp1((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const eng = () => window.__threeEng, target = () => { const q = eng().post, c = eng().renderer.domElement; return q && q.enabled ? q.main : { width: c.width, height: c.height, samples: 0 }; };
const P = { rt: null, cam: null, quad: null, plane: null, clip: null, drawn: 0, mix: 0 }; let W = null; // W: the walk that is going on: { S, way: 'in' | 'out' | 'shut', T, u, v }

// ---- the closed door, measured and photographed from the street, so that the leaf that swings open is that very door
async function measure(d) { return !d.open && (await look(d, 0.35) || await look(d, 0.1)) || { rec: d.open ? 0.1 : 0.22, w: d.open ? 1.24 : 1.12, h: 2, b: 0.05, cx: 0, photo: null }; } // the second look is from close up, for when somebody stands before the door
const reader = () =>(P.read ||= new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform highp sampler2D t; varying vec2 v; void main(){ float d = min(texture2D(t, v).r, 0.99999) * 255.0; gl_FragColor = vec4(floor(d) / 255.0, fract(d), 0.0, 1.0); }' }));
async function look(d, OFF) {
  const R = eng().renderer, n = Math.hypot(d.nx, d.nz) || 1, nx = d.nx / n, nz = d.nz / n, X = 1.1, Y0 = -0.1, Y1 = 2.7, FAR = 1.3, NX = 88, NY = 112, c = new THREE.OrthographicCamera(-X, X, Y1, Y0, 0, FAR); c.position.set(d.x + nx * OFF, d.y, d.z + nz * OFF); c.lookAt(d.x, d.y, d.z); c.updateMatrixWorld();
  const photo = new THREE.WebGLRenderTarget(phone ? 384 : 640, phone ? 488 : 814, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(4, 4) }), deep = new THREE.WebGLRenderTarget(NX, NY, { magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter, depthBuffer: false });
  const people = eng().heroRig.root.parent, seen = people.visible, need = R.shadowMap.needsUpdate, old = R.getRenderTarget(); photo.depthTexture.type = THREE.UnsignedIntType; people.visible = false; R.shadowMap.needsUpdate = false; R.setRenderTarget(photo); R.render(window.__scene, c); people.visible = seen;
  reader().uniforms.t.value = photo.depthTexture; const s = new THREE.Scene(), m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), P.read); m.frustumCulled = false; s.add(m); R.setRenderTarget(deep); R.render(s, c); R.setRenderTarget(old); R.shadowMap.needsUpdate = need; m.geometry.dispose();
  const px = new Uint8Array(NX * NY * 4); try { await R.readRenderTargetPixelsAsync(deep, 0, 0, NX, NY, px); } catch { R.readRenderTargetPixels(deep, 0, 0, NX, NY, px); } deep.dispose();
  const z = (i, j) => { const o = (j * NX + i) * 4; return (px[o] + px[o + 1] / 255) / 255 * FAR; }, col = (x) => Math.floor((x + X) / (2 * X) * NX), row = (y) => Math.floor((y - Y0) / (Y1 - Y0) * NY), mid = (a) => a.sort((p, q) => p - q)[a.length >> 1];
  const face = []; for (let j = row(0.7); j < row(1.5); j++) for (let i = col(-0.2); i < col(0.2); i++) face.push(z(i, j)); face.sort((p, q) => p - q); const D = face[Math.floor(face.length * 0.04)], edge = D - 0.035; // the battens stand out a little from the planks
  if (D < OFF - 0.08 || D > OFF + 0.62) { photo.dispose(); return null; }
  const L = [], Q = [], T = [], B = []; for (let j = row(0.55); j < row(1.6); j++) { let i = col(0); while (i > 0 && z(i, j) > edge) i--; L.push((col(0) - i) / NX * 2 * X); i = col(0); while (i < NX - 1 && z(i, j) > edge) i++; Q.push((i - col(0)) / NX * 2 * X); }
  for (let i = col(-0.2); i < col(0.2); i++) { let j = row(1.2); while (j < NY - 1 && z(i, j) > edge) j++; T.push(Y0 + j / NY * (Y1 - Y0)); j = row(1.2); while (j > 0 && z(i, j) > edge) j--; B.push(Y0 + (j + 1) / NY * (Y1 - Y0)); }
  const l = mid(L), r = mid(Q), top = mid(T), low = mid(B); if (l < 0.3 || r < 0.3 || l > 0.95 || r > 0.95 || top < 1.7) { photo.dispose(); return null; }
  const b = clamp1(low, 0, 0.25), h = Math.min(top, 2.5) - b; return { rec: D - OFF - 0.006, w: l + r, h, b, cx: -(r - l) / 2, photo, uv: [(r - l) / 2 / (2 * X), (b - Y0) / (Y1 - Y0), (l + r) / (2 * X), h / (Y1 - Y0)] };
}
// the leaf: planks and battens that turn on the right-hand post. S.open: 0 closed, 1 against the side
function leaf(S, K) {
  const G = S.leaf = new THREE.Group(), w = S.hw * 2 - 0.02, h = S.hh - 0.02, n = 5, L = Kit(9, 9, 9), e = w / n; G.position.set(S.hw, 0, LEAF); S.group.add(G); S.shut = !S.d.open; S.open = S.shut ? 0 : 1;
  for (let i = 0; i < n; i++) L.slab('wood', 0.05, h, e - 0.006, mul(C.wood, 0.75 + 0.35 * hash(i, S.seed + 7)), 0.03, 0.01, (i + 0.5) * e, null, { flat: true }); for (const y of [0.4, h - 0.45]) L.slab('wood', 0.045, 0.11, w - 0.08, mul(C.wood, 0.6), 0.07, y, w / 2, null, { flat: true }); L.done(G);
  if (S.door.photo) { const [u, v, a, b] = S.door.uv, g = new THREE.PlaneGeometry(w + 0.02, h + 0.02), t = g.attributes.uv; for (let i = 0; i < 4; i++) t.setXY(i, u + 0.5 - a / 2 + a * t.getX(i), v + b * t.getY(i)); g.rotateY(-Math.PI / 2); g.translate(-0.002, h / 2, w / 2); const m = S.skin = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: S.door.photo.texture, toneMapped: false, transparent: true, side: THREE.DoubleSide })); m.renderOrder = 2; G.add(m); }
  K.solid(S.hw + 0.05, w / 2 + LEAF, 0.12, w, 2);
}
function swing(S) { const a = S.open; S.leaf.rotation.y = -(1 - a) * Math.PI / 2; if (S.skin) { S.skin.visible = a < 0.995; S.skin.material.opacity = 1 - soft1(0.45, 1, a); S.skin.material.color.setScalar(1 - 0.45 * soft1(0, 0.6, a)); } }

// ---- the ground and the free space on both sides of the door
const facade = (S) => LEAF - S.door.rec, floorIn = (x, z, y) => { const S = W && W.S; if (!S || Math.abs(y - S.y) > 1.6) return null; const [u, v] = S.toLocal(x, z); return v > facade(S) - 0.04 && v < S.D && Math.abs(u) < (v < 0 ? S.hw + 0.3 : S.W / 2 + 0.2) ? S.y : null; };
const eyeRoom = (S, u, v, h) => Math.abs(u) < (v < 0.12 ? Math.min(0.42, S.hw - 0.12) : S.W / 2 - 0.12) && (v > 0.12 || h < S.hh - 0.3) && v < S.D - 0.12 && h < S.Hh - 0.62 && !S.solids.some((s) => u > s[0] && u < s[2] && v > s[1] && v < s[3] && h < s[4] - 0.3);
const eyeFree = (S, u, v, y) => { if (v > facade(S) - 0.12) return eyeRoom(S, u, v, y - S.y - 0.37); if (v > facade(S) - 0.8) return Math.abs(u) < 0.9; /* right before the door it is always free */ const [x, z] = S.toWorld(u, v); return valid0(x, z, y - 0.37, 0.14) && y > height0(x, z, S.y) + 0.16; };

// ---- the walk
const shift = (S, y) => { const k = y - S.y; S.y = S.group.position.y = y; for (const n of S.people) { n.y += k; n.visualY += k; } p.y += k; simPrev = null; window.__flight?.shift?.(k); }; // the room, its people, the player and the view go together, so nothing is seen of it
const hush = () => { clearInput(); p.pace = Math.min(p.pace, 1.3); if (typeof stopTour === 'function') stopTour(); if (first) return; window.__flight?.glide?.(0.9); };
H.measure = measure; H.walk = () => W;
async function enter(d) {
  if (busy || H.on || W) return; if (hour > 22.5 || hour < 4.5) { toast('הבית ישן. חזרו אחרי עלות השחר.'); return; }
  busy = true; hush(); window.__sound?.bolt?.(); let S = null; const at = [p.x, p.z];
  try {
    const door = await measure(d); if (Math.hypot(p.x - at[0], p.z - at[1]) > 4) throw Error('gone');
    S = build(d, door); H.data = S; H.group = S.group; S.group.visible = false; window.__scene.add(S.group); settle(S); S.keep = distance;
    const e = 0.95; H.out = { x: d.x + S.nx * e, y: p.y, z: d.z + S.nz * e, yaw: Math.atan2(S.nx, -S.nz) }; S.home = S.y; portal(S);
    { const g = new THREE.PlaneGeometry(3.4, 3.4), v = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide })); v.position.set(0, 1.5, -1.15); v.scale.x = -1; v.visible = false; S.group.add(v); S.view = v; wantShot = d; }
    const [u, v] = S.toLocal(p.x, p.z); W = { S, way: 'in', T: 0, u, v, boom: 1, dist: 2.1 }; H.pass = true; P.drawn = 0; P.mix = S.skin ? 1 : 0; pressed = 0;
  } catch (q) { if (q.message !== 'gone') console.error('room', q); W = null; drop(); busy = false; }
}
function leave() {
  if (busy || !H.on) return Promise.resolve(); busy = true; const S = H.data; job = null; p.house = null; if (speaking) endChat(); hush(); H.on = false; shift(S, S.home); portal(S); P.drawn = P.mix = 0;
  let far = 0.95; for (let e = 1; e <= 2.31; e += 0.15) { const [x, z] = S.toWorld(0, facade(S) - e); if (!valid0(x, z, height0(x, z, S.y)) || Math.abs(height0(x, z, S.y) - S.y) > 0.8) break; far = e; }
  const [u, v] = S.toLocal(p.x, p.z); W = { S, way: 'out', T: 0, u, v, boom: 1, dist: distance, far: facade(S) - far, done: null }; H.pass = true; pressed = 0; return new Promise((r) => { W.done = r; });
}
function pass(dt) { // one step of the walk, in place of the player's own (core/motion.js)
  const { S, way } = W, [u, v] = S.toLocal(p.x, p.z), inward = Math.atan2(-S.nx, S.nz), go = (a, b, speed) => { const [x, z] = S.toWorld(a, b); const d = Math.hypot(x - p.x, z - p.z), k = Math.min(0.35, d) / (d || 1); W.held = canPass(p.x + (x - p.x) * k, p.z + (z - p.z) * k) ? 0 : (W.held || 0) + dt; return strollTo(x, z, dt, W.held && W.held < 1.4 ? 0 : speed); }; // somebody in the way is given a moment to move
  W.T += dt; const near = facade(S) - 0.72; if (Math.hypot(p.x - S.d.x, p.z - S.d.z) > 9) { stop(); return; }
  if (way === 'in') {
    const ready = P.drawn > 2, wide = S.open > 0.5; if (W.T > 0.2 && ready && P.mix >= 1) S.open = Math.min(1, S.open + dt * (0.35 + 1.3 * Math.sin(Math.PI * clamp1(S.open, 0.06, 0.94)))); if (!S.skin && ready) P.mix = Math.min(1, P.mix + dt * 3);
    p.house = S.shut && S.open < 0.62 && v > near - 0.7 ? { act: 'push' } : null;
    if (v < near - 0.06 || Math.abs(u) > 0.16 && v < near + 0.3) { if (go(0, Math.max(v, near), 1.45) < 0.12 && !wide) p.heading += deltaTurn(p.heading, inward) * Math.min(1, dt * 7); }
    else if (!wide) { strollTo(p.x, p.z, dt, 0); p.heading += deltaTurn(p.heading, inward) * Math.min(1, dt * 7); }
    else if (go(0, 1.72, 1.3) < 0.07 || W.T > 9) { finish(); return; }
  } else if (way === 'out') {
    P.mix = Math.min(1, P.mix + (P.drawn > 2 ? dt * 3.5 : 0)); if (v > 0.45 && Math.abs(u) > 0.12) go(0, 0.4, 1.3); else if (go(0, W.far, 1.35) < 0.08 || W.T > 9) { finish(); return; }
  } else { S.open = Math.max(0, S.open - dt * (0.35 + 1.3 * Math.sin(Math.PI * clamp1(S.open, 0.06, 0.94)))); if (S.open <= 0 || !S.shut) { stop(); return; } move1(dt); return; }
  const y = height(p.x, p.z, p.y); p.y += clamp1((y - p.y) * Math.min(1, dt * 12), -2.4 * dt, 2.4 * dt); p.vy = 0; yaw += clamp1(deltaTurn(yaw, way === 'in' ? inward : inward + Math.PI), -3.4 * dt, 3.4 * dt) * soft1(0, 0.35, W.T); pitch += (0.02 - pitch) * Math.min(1, dt * 3);
  integrateEffects(dt); sounds(false, false, dt);
}
function finish() {
  const { S, way, done } = W; p.house = null; H.pass = false;
  if (way === 'in') { W = null; H.inside = true; shift(S, DEEP); H.on = true; S.view.visible = true; S.open = 1; swing(S); distance = 2.1; camAuto.free = 1; camAuto.tilt = 0; window.__flight?.glide?.(0.8); P.quad.visible = false;
    toast(TITLE[S.kind]); const seen = new Set((localStorage.getItem('house.homes') || '').split('|').filter(Boolean)), key = Math.round(S.d.x) + ',' + Math.round(S.d.z); if (!seen.has(key)) { seen.add(key); try { localStorage.setItem('house.homes', [...seen].join('|')); } catch {} window.__prog?.add('lore', 1); } H.count = seen.size; busy = false; return; }
  H.inside = false; yaw = p.heading; distance = S.keep || distance; H.near = first ? 0 : W.dist * W.boom; if (typeof updatePlace === 'function') updatePlace(); window.__sound?.bolt?.(); W = { S, way: 'shut', T: 0 }; H.pass = true; done?.(); // the door closes by itself behind the player, who is free to go on
}
function stop() { const done = W && W.done; W = null; drop(); busy = false; done?.(); }
function drop() { // take the room apart
  const S = H.data; H.on = H.inside = H.pass = false; job = null; p.house = null; if (P.quad) P.quad.visible = false; if (P.rt) { P.rt.dispose(); P.rt = null; } if (!S) return; if (speaking && speaking.room) endChat();
  for (const n of S.people) { const i = crowd.indexOf(n); if (i >= 0) crowd.splice(i, 1); }
  window.__scene.remove(S.group); S.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); if (S.live) for (const o of S.live.children) o.material.dispose(); S.skyMat.dispose(); if (S.mosaic) { S.mosaic.map.dispose(); S.mosaic.dispose(); } if (S.view) S.view.material.dispose(); if (S.skin) S.skin.material.dispose(); S.door.photo?.dispose();
  if (S.keep && distance === 2.1) distance = S.keep; H.data = H.group = null; say.hidden = true;
}
const move1 = move; move = function (dt) { return W ? pass(dt) : move1(dt); };

// ---- the view: behind the player's back, through the same door
// just outside, the wall of the house is right behind: the view stays low behind the back and draws away with the player, until there is room for the usual one (H.near: how far it is)
const outside = (c, show, aspect) => {
  const now = performance.now(), dt = Math.min(0.1, (now - (H.nt ?? now)) / 1000), sn = Math.sin(yaw), cs = Math.cos(yaw), eye = (d) => Math.max(p.y + 1.7 - pitch * d, height(p.x - sn * d, p.z + cs * d, p.y) + 0.3); H.nt = now; let d = 0.75;
  if (first || p.riding || H.on || window.__flight?.on || cineSaved) { H.near = 0; window.__flight?.glide?.(0.9); return [c, show]; }
  while (d < distance && valid0(p.x - sn * (d + 0.3), p.z + cs * (d + 0.3), eye(d) - 0.37, 0.14)) d += 0.1; H.near += clamp1(d - H.near, -3.5 * dt, 1.6 * dt);
  if (H.near > distance - 0.1) { H.near = 0; window.__flight?.glide?.(1.2); return [c, show]; } const q = camAt(p.x - sn * H.near, eye(H.near), p.z + cs * H.near, yaw, pitch - 0.05, c.fh, aspect); return [q, H.near > 0.72]; };
H.view = (aspect, walk) => {
  const [c, show] = walk(aspect); if (!W || W.way === 'shut') return H.near ? outside(c, show, aspect) : [c, show]; const { S } = W, [pu, pv] = S.toLocal(p.x, p.z), now = performance.now(), dt = Math.min(0.1, (now - (W.t ?? now)) / 1000); W.t = now;
  let q; if (first) q = camAt(p.x, p.y + 1.62, p.z, yaw, pitch, c.fh, aspect); else {
    const long = W.way === 'in' ? 2.1 : pv > -1.4 ? 0.92 + 1.18 * soft1(-1.1, 0.9, pv) : Math.min(2.1, -pv - 0.5); W.dist += (long - W.dist) * Math.min(1, dt * 5);
    const [bu, bv] = S.toLocal(p.x - Math.sin(yaw) * W.dist, p.z + Math.cos(yaw) * W.dist), y0 = p.y + 1.5, y1 = p.y + 1.7 - pitch * W.dist; let f = 1; for (let i = 3; i <= 16; i++) { const t = i / 16; if (!eyeFree(S, pu + (bu - pu) * t, pv + (bv - pv) * t, y0 + (y1 - y0) * t)) { f = (i - 1) / 16; break; } }
    W.boom += (Math.max(0.3, f) - W.boom) * Math.min(1, dt * (f < W.boom ? 12 : 3)); const t = W.boom, [x, z] = S.toWorld(pu + (bu - pu) * t, pv + (bv - pv) * t); q = camAt(x, y0 + (y1 - y0) * t, z, yaw, pitch - 0.05, c.fh, aspect); }
  return [q, !first && Math.hypot(q.x - p.x, q.z - p.z) > 0.72];
};
H.seen = (c) => { // which side of the door the camera is on. Called with the final camera of the frame
  const cam = eng()?.camera; if (!cam) return; cam.near = 0.12; if (!W || !c) return; const { S, way } = W, [, v] = S.toLocal(c.x, c.z); W.cv = v; if (way === 'shut') { H.inside = false; return; } if (Math.abs(c.y - S.y - 1.5) > 6) return;
  H.inside = way === 'in' ? v > LEAF - 0.2 : v > LEAF + 0.14; if (!H.inside && v > LEAF - 0.05) cam.near = v - LEAF + 0.06; // the picture of the street starts on its own side of the door
};

// ---- the picture on the other side
function pane() { // the sheet that fills the opening
  if (!P.quad) { P.cam = new THREE.PerspectiveCamera(); P.plane = new THREE.Plane(); P.clip = new THREE.Vector4();
    const m = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, size: { value: new THREE.Vector2() }, mixed: { value: 0 } }, transparent: true, side: THREE.DoubleSide, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D t; uniform vec2 size; uniform float mixed; void main(){ gl_FragColor = vec4(texture2D(t, gl_FragCoord.xy / size).rgb, mixed);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    P.quad = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); P.quad.frustumCulled = false; P.quad.userData.indoor = true; P.quad.visible = false; P.quad.renderOrder = -5; window.__scene.add(P.quad); } return P.quad; }
function portal(S) { pane();
  const [x, z] = S.toWorld(0, LEAF - 0.004); P.quad.position.set(x, S.home + S.hh / 2, z); P.quad.rotation.y = S.group.rotation.y; P.quad.scale.set(S.hw * 2, S.hh, 1); P.quad.updateMatrixWorld(); if (P.rt) { P.rt.dispose(); P.rt = null; }
}
function through(camera, people) { // draw what lies behind the opening, seen from this very camera
  const { S } = W, q = target(), R = eng().renderer, inside = H.inside, away = W.cv - LEAF, open = inside ? away > 0.1 : away < 0; P.quad.visible = false; if (!open) return;
  if (P.rt && (P.rt.width !== q.width || P.rt.height !== q.height)) { P.rt.dispose(); P.rt = null; } P.rt ||= new THREE.WebGLRenderTarget(q.width, q.height, { type: THREE.HalfFloatType, samples: q.samples });
  const c = P.cam, sg = inside ? 1 : -1; c.copy(camera, false); c.matrixWorld.copy(camera.matrixWorld); c.matrixWorldInverse.copy(camera.matrixWorldInverse); c.matrixAutoUpdate = c.matrixWorldAutoUpdate = false;
  P.plane.setFromNormalAndCoplanarPoint(_v.set(S.nx * sg, 0, S.nz * sg), new THREE.Vector3(...((a) => [a[0], S.y, a[1]])(S.toWorld(0, LEAF - 0.008)))).applyMatrix4(c.matrixWorldInverse); // nothing on this side of the door gets into the picture (Lengyel's oblique near plane)
  const k = P.clip.set(P.plane.normal.x, P.plane.normal.y, P.plane.normal.z, P.plane.constant), M = c.projectionMatrix.elements, f = new THREE.Vector4((Math.sign(k.x) + M[8]) / M[0], (Math.sign(k.y) + M[9]) / M[5], -1, (1 + M[10]) / M[14]); k.multiplyScalar(2 / k.dot(f)); M[2] = k.x; M[6] = k.y; M[10] = k.z + 1; M[14] = k.w; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  const need = R.shadowMap.needsUpdate, old = R.getRenderTarget(), back = inside ? null : H.shade(c, people); if (!inside) S.view.visible = false; R.setRenderTarget(P.rt); R.render(window.__scene, c); R.setRenderTarget(old); if (back) back(); R.shadowMap.needsUpdate = inside ? false : need;
  P.drawn++; const m = P.quad.material.uniforms; m.t.value = P.rt.texture; m.size.value.set(q.width, q.height); m.mixed.value = P.drawn > 2 ? P.mix : 0; P.quad.visible = m.mixed.value > 0;
}
H.frame = (camera, people) => { // called once a frame, just before the picture is drawn (engine/frame.js). Gives back what puts the street's light in its place again
  if (!H.on && !W) return null; if (W) { swing(W.S); camera.updateMatrixWorld(); W.S.view.visible = H.inside && W.way === 'out'; through(camera, people); if (W.way === 'out' && H.inside) W.S.view.visible = P.mix < 1; }
  return H.on || H.inside ? H.shade(camera, people) : null;
};
let warm = 0; (window.__areaBusy ||= []).push((x, z, peek) => { if (peek) return warm !== 2 && eng()?.renderer ? 'rooms' : undefined; // the plaster, the wood and the clay of all rooms are ready behind the first curtain
  if (!eng()?.renderer || warm === 2) return; if (!warm) { warm = 1; const G = new THREE.Group(), K = Kit(4, 4, 3); material('plaster'); for (const k in mats) K.box(k, 0.1, 0.1, 0.1, C.lime, 0, 0, 1); K.done(G); const t = new THREE.DataTexture(new Uint8Array(4), 1, 1); t.needsUpdate = true;
    P.kept = [{ map: t, transparent: true }, { map: t }, {}].map((o) => new THREE.MeshBasicMaterial({ ...o, toneMapped: false, side: THREE.DoubleSide })); for (const m of [...P.kept, flameMat(), pane().material]) G.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m)); G.visible = false; warm = { G, t: performance.now() }; }
  if (Object.values(mats).some((m) => m.wants) && performance.now() - warm.t < 15000) return 'rooms'; const R = eng().renderer, old = R.getRenderTarget(), q = target(); R.setRenderTarget(q.texture ? q : null); try { warm.G.visible = true; R.compile(warm.G, eng().camera, window.__scene); const e = new THREE.Scene(); e.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), reader())); R.compile(e, eng().camera); } catch (e) { console.warn('rooms', e); } R.setRenderTarget(old); warm.G.traverse((o) => o.geometry?.dispose()); warm = 2; });

  // ---- the page
  const src = document.currentScript.src, q0 = (src.split('?')[1] || ''), near = (f) => new URL(f, src).href + (q0 ? '?' + q0 : ''), phone = matchMedia('(pointer:coarse)').matches || /iPhone|iPad|Android/.test(navigator.userAgent), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let unpack; { const wait = new Map(); let W = null, dead = false, n = 0; const fail = () => { dead = true; for (const q of wait.values()) run(q.job, q.a).then(q.ok, q.no); wait.clear(); }; let opened = null;
    const run = async (job, a) => { if (job === 'build' && !D) await (opened ||= open(near('gamla.txt'))); return jobs[job](a); };
    unpack = (job, a) => { if (!W && !dead) try { W = new Worker(src); W.onerror = fail; W.onmessage = (e) => { const q = wait.get(e.data.id); if (!q) return; wait.delete(e.data.id); e.data.err ? q.no(Error(e.data.err)) : q.ok(e.data.r); }; } catch (e) { dead = true; } return dead ? run(job, a) : new Promise((ok, no) => { const id = ++n; wait.set(id, { ok, no, job, a }); W.postMessage({ id, job, a }); }); }; }
  window.__gamla?.stop?.(); // a newer copy takes over (used while testing)
  let dead = false; const G = window.__gamla = { src: document.currentScript.src, stop() { dead = true; if (root) root.removeFromParent(); G.slopes?.removeFromParent(); const L = window.__landPatches; for (let i = L.length - 1; i >= 0; i--) if (L[i].id === 'gamla') L.splice(i, 1); }, ready: false, stats: {} }, X0 = 6 + (32.9019 - 31.7781) * 111000, Z0 = 25 + (35.7406 - 35.2354) * 94370; let T = null, THREE, root = null, yOff = 0, state = 1, M = {}, res = 0;
  const eng = () => window.__threeEng, U = { uMapD: { value: null }, uMapN: { value: null }, uDayT: { value: .5 }, uLite: { value: 0 }, uGA: { value: null }, uGB: { value: null }, uGR: { value: null } };

  // ---- the ground, walls and floors one walks on
  const cell = (E, N) => { const g = T.head.grid; return [(E - g[0]) / g[2] - .5, (N - g[1]) / g[2] - .5]; };
  function groundAt(E, N) { const g = T.head.grid, [a, b] = cell(E, N), i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= g[3] - 1 || j >= g[4] - 1) return null; const H = T.height, k = j * g[3] + i, p = H[k], q = H[k + 1], r = H[k + g[3]], s = H[k + g[3] + 1], u = a - i, v = b - j; if (Math.max(p, q, r, s) - Math.min(p, q, r, s) > 20) return 60 + H[Math.round(b) * g[3] + Math.round(a)] / 50; return 60 + ((p * (1 - u) + q * u) * (1 - v) + (r * (1 - u) + s * u) * v) / 50; }
  function wideAt(E, N) { const g = T.head.wide, a = (E - g[0]) / g[2], b = (N - g[1]) / g[2], i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= g[3] - 1 || j >= g[4] - 1) return null; const H = T.wide, k = j * g[3] + i, u = a - i, v = b - j; return 60 + ((H[k] * (1 - u) + H[k + 1] * u) * (1 - v) + (H[k + g[3]] * (1 - u) + H[k + g[3] + 1] * u) * v) / 50; }
  const hash = new Map(), fl = new Map(), HC = 4;
  function index() { hash.clear(); fl.clear(); const B = T.boxes, F = T.floors, add = (m, x, y, v) => { const k = x * 4096 + y; m.has(k) ? m.get(k).push(v) : m.set(k, [v]); };
    for (let i = 0; i < B.length; i += 7) { if (B[i + 5] && B[i + 5] !== state) continue; const b = { x: B[i] / 1e3, y: B[i + 1] / 1e3, w: B[i + 2] / 1e3, d: B[i + 3] / 1e3, c: Math.cos(B[i + 4] / 1e4), s: Math.sin(B[i + 4] / 1e4), top: B[i + 6] / 1e3 }, ex = Math.abs(b.c) * b.w + Math.abs(b.s) * b.d + .5, ey = Math.abs(b.s) * b.w + Math.abs(b.c) * b.d + .5; for (let x = Math.floor((b.x - ex) / HC); x <= Math.floor((b.x + ex) / HC); x++) for (let y = Math.floor((b.y - ey) / HC); y <= Math.floor((b.y + ey) / HC); y++) add(hash, x, y, b); }
    for (let i = 0; i < F.length; i += 13) { if (F[i + 12] && F[i + 12] !== state) continue; const P = [0, 3, 6, 9].map((k) => [F[i + k], F[i + k + 1], -F[i + k + 2]]), y = Math.max(...P.map((p) => p[1])), xs = P.map((p) => p[0]), ys = P.map((p) => p[2]); for (let a = Math.floor(Math.min(...xs) / HC); a <= Math.floor(Math.max(...xs) / HC); a++) for (let b = Math.floor(Math.min(...ys) / HC); b <= Math.floor(Math.max(...ys) / HC); b++) add(fl, a, b, { P, y }); } }
  function floorAt(E, N, y) { let best = null; for (const f of fl.get(Math.floor(E / HC) * 4096 + Math.floor(N / HC)) || []) { if (f.y > y + .6 || best !== null && f.y <= best) continue; let s = 0, ok = true; for (let i = 0; i < 4 && ok; i++) { const a = f.P[i], b = f.P[(i + 1) % 4], c = (b[0] - a[0]) * (N - a[2]) - (b[2] - a[2]) * (E - a[0]); if (Math.abs(c) < 1e-6) continue; if (!s) s = Math.sign(c); else if (Math.sign(c) !== s) ok = false; } if (ok) best = f.y; } return best; }
  const player = () => (typeof p !== 'undefined' ? p : null), mine = (x, z) => !dead && T && Math.abs(x - X0) < 270 && z > Z0 - 445 && z < Z0 + 220, byMe = (x, z) => { const q = player(); return q && Math.abs(q.x - x) < 2.5 && Math.abs(q.z - z) < 2.5 ? q.y - yOff : null; };
  // the ground underfoot: in the siege also the Roman bank of earth
  function footAt(E, N) { const g = groundAt(E, N), r = T.head.ramp; if (g === null || state !== 2) return g; const e = E - r.o[0], n = N - r.o[1], s = Math.abs(e * r.s[0] + n * r.s[1]), t = e * r.n[0] + n * r.n[1], L = r.t.length; if (t < r.t[0] || t > r.t[L - 1]) return g; let i = 0; while (i < L - 2 && t > r.t[i + 1]) i++; return Math.max(g, r.y[i] + (r.y[i + 1] - r.y[i]) * (t - r.t[i]) / (r.t[i + 1] - r.t[i]) - Math.max(0, s - (t <= 0 ? 4.2 : 1.3)) * r.k); }
  function hit(x, z, m) { const E = z - Z0, N = x - X0, g = footAt(E, N); if (g === null) return false; const me = byMe(x, z), y = me ?? g; if (me !== null && g > y + .75) return true;
    for (const b of hash.get(Math.floor(E / HC) * 4096 + Math.floor(N / HC)) || []) { if (y > b.top - .45) continue; const dx = E - b.x, dy = N - b.y; if (Math.abs(dx * b.c + dy * b.s) < b.w + m && Math.abs(-dx * b.s + dy * b.c) < b.d + m) return true; } return false; }
  function hooks() { const R = window.__regions, hA = R.heightAt; R.heightAt = (x, z) => { if (mine(x, z)) { const g = footAt(z - Z0, x - X0); if (g !== null) return g + yOff; } return hA(x, z); };
    const h0 = window.__siteHit, f0 = window.__siteFloor; window.__siteHit = (x, z, m = .3) => (mine(x, z) && hit(x, z, Math.min(m, .45))) || h0(x, z, m); window.__siteFloor = (x, z) => { const a = f0(x, z); if (!mine(x, z)) return a; const y = byMe(x, z); if (y === null) return a; const b = floorAt(z - Z0, x - X0, y); return b === null ? a : Math.max(a ?? -1e9, b + yOff); }; }

  // ---- materials: the game's own standard material with the street's surfaces, traced light, and a pattern of stones for far walls
  const HEAD = `
  uniform highp sampler2DArray uMapD, uMapN; uniform float uDayT, uLite, uNear;
  varying vec3 vWp; centroid varying vec4 vTint, vSuns, vLean; varying vec2 vTx; centroid varying float vW0; flat varying float vLay;
  vec3 avN0, avMap; float avSky, avSoft, avIn; vec4 gSuns; float gW0, gW1; float gh(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
  #ifdef G_GROUND
  uniform sampler2D uGA, uGB; uniform vec4 uGR;
  #endif`;
  function material(kind) {
    const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, side: kind === 'model' ? THREE.DoubleSide : THREE.FrontSide }), C = THREE.ShaderChunk, own = { uNear: { value: kind === 'mortar' ? 1 : 0 } }; if (kind === 'ground') m.defines = { ...m.defines, G_GROUND: 1 }; if (kind === 'model') m.defines = { ...m.defines, G_MODEL: 1 };
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U, own); const rep = (k, a, b) => { if (!sh[k].includes(a)) console.warn('gamla material: no', a); sh[k] = sh[k].replace(a, () => b); };
      rep('vertexShader', '#include <common>', `#include <common>
  attribute float aL, aW0; attribute vec4 aT, aS, aG; attribute vec2 aUV;
  #ifdef G_MODEL
  attribute vec4 iS, iT; attribute vec2 iW;
  #endif
  varying vec3 vWp; centroid varying vec4 vTint, vSuns, vLean; varying vec2 vTx; centroid varying float vW0; flat varying float vLay;`);
      rep('vertexShader', '#include <begin_vertex>', `#include <begin_vertex>
  #ifdef G_GROUND
  vLay = 6.0; vTx = position.xz * 0.42; vTint = vec4(1.0); vSuns = vec4(0.0); vW0 = 0.0; vLean = vec4(0.0, 0.0, 0.0, 1.0); vWp = position;
  #elif defined(G_MODEL)
  vLay = aL; vTx = aUV; vTint = vec4(pow(aT.rgb * iT.rgb, vec3(2.2)), aT.a * iT.a * iT.a); vSuns = iS * iS * aT.a; vW0 = iW.x; vLean = vec4(0.0, 0.0, 0.0, iW.y); vWp = (instanceMatrix * vec4(position, 1.0)).xyz;
  #else
  vLay = aL; vTx = aUV / 1500.0; vTint = vec4(pow(aT.rgb, vec3(2.2)), aT.a * aT.a); vSuns = aS * aS; vW0 = aW0; vLean = vec4(normalMatrix * aG.xyz, aG.w); vLean.xyz *= length(aG.xyz) / max(length(vLean.xyz), 1e-4); vWp = (modelMatrix * vec4(position, 1.0)).xyz - vec3(${X0.toFixed(1)}, 0.0, ${Z0.toFixed(1)});
  #endif`);
      rep('fragmentShader', '#include <common>', '#include <common>' + HEAD);
      rep('fragmentShader', '#include <map_fragment>', `
  float LY = floor(vLay + 0.5), pat = 1.0; gSuns = vSuns; gW0 = vW0; gW1 = vLean.w; vec3 tint = vTint.rgb; avSky = vTint.a;
  if (LY > 9.5) { vec2 q = vTx * 1.5, s = LY < 10.5 ? vec2(0.42, 0.24) : LY < 11.5 ? vec2(0.74, 0.38) : vec2(0.6, 0.36); float ry = q.y / s.y, row = floor(ry), rx = q.x / s.x + gh(vec2(row, 3.0)) * 7.0, col = floor(rx), wob = 0.18 * (gh(vec2(col, row)) - 0.5); vec2 f = vec2(fract(rx), fract(ry)), e = min(f, 1.0 - f) * s; float fw = max(fwidth(q.x), fwidth(q.y)), j = smoothstep(0.004, LY < 11.5 && LY > 10.5 ? 0.012 : 0.03, min(e.x, e.y) + wob * 0.03), t = 0.82 + 0.36 * gh(vec2(col, row) + 0.5);
    pat = mix(mix(0.38, 1.0, j) * t, 0.88, smoothstep(0.04, 0.2, fw)); pat = mix(pat, 0.5, uNear); LY = LY > 10.5 && LY < 11.5 ? 1.0 : 2.0; }
  vec4 avD = texture(uMapD, vec3(vTx, LY)); avMap = texture(uMapN, vec3(vTx, LY)).xyz; float avBig = texture(uMapD, vec3(vWp.xz * 0.021 + vWp.y * 0.017, 3.0)).g;
  #ifdef G_GROUND
  { vec2 g = vec2((vWp.x - uGR.x) / uGR.z, (-vWp.z - uGR.y) / uGR.w); vec4 A = texture2D(uGA, g), B = texture2D(uGB, g); gSuns = A * A; avSky = B.r * B.r; gW0 = B.g; gW1 = B.b; float m1 = texture(uMapD, vec3(vWp.xz * 0.09, 2.0)).g; tint = mix(vec3(0.27, 0.20, 0.135), vec3(0.21, 0.16, 0.115), smoothstep(0.4, 0.62, m1)); }
  #endif
  diffuseColor.rgb *= min(tint * pat * pow(avD.rgb, vec3(2.2)) * 2.2 * (0.72 + 1.12 * pow(avBig, 1.5)), vec3(0.88)); avSoft = mix(0.55, 1.0, smoothstep(0.1, 0.5, avD.g));
  { float lift = clamp(pow((avSky + dot(gSuns, vec4(0.2)) + 0.003) / 0.35, -0.45), 1.0, 6.0); avIn = exp(-avSky * 10.0); avSky = avSky * lift + 0.2 * exp(-avSky * 25.0); gSuns *= lift; } // the eye gets used to a dark room
  bool avCloth = LY == 5.0;`);
      rep('fragmentShader', '#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * clamp(avMap.z, 0.3, 1.0) * (LY == 0.0 ? 0.8 : 1.0);');
      rep('fragmentShader', '#include <normal_fragment_maps>', `avN0 = normal; {
    vec3 P = -vViewPosition, d1 = dFdx(P), d2 = dFdy(P); vec2 u1 = dFdx(vTx), u2 = dFdy(vTx); vec3 q1 = cross(d2, normal), q2 = cross(normal, d1), Tg = q1 * u1.x + q2 * u2.x, Bt = q1 * u1.y + q2 * u2.y;
    float iv = inversesqrt(max(max(dot(Tg, Tg), dot(Bt, Bt)), 1e-20)); vec2 t = avMap.xy * 2.0 - 1.0; normal = normalize(Tg * iv * t.x * 1.25 + Bt * iv * t.y * 1.25 + normal); }
  float avSunIn = smoothstep(gW0 - 0.03, gW0 + 0.03, uDayT) * (1.0 - smoothstep(gW1 - 0.03, gW1 + 0.03, uDayT));`);
      let L = C.lights_fragment_begin.replace('lightFromStones(-vViewPosition, geometryNormal)', 'vec3(0.0)'); const far = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow('; if (!L.includes(far)) console.warn('gamla material: no sun shadow');
      L = L.replace(far, `{ vec3 q = vDirectionalShadowCoord[ i ].xyz / vDirectionalShadowCoord[ i ].w; q = abs(q - 0.5); directLight.color *= mix(1.0, avSunIn, uLite * smoothstep(0.46, 0.5, max(q.x, q.y))) * smoothstep(-0.75, -0.2, gW1 - gW0); }\n\t\t` + far); rep('fragmentShader', '#include <lights_fragment_begin>', L);
      let F = C.lights_fragment_maps; if (F.indexOf('irradiance = mix(irradiance, hemisphereLights[0].skyColor') < 0) console.warn('gamla material: no light volume');
      F = F.replace(/irradiance = mix\(irradiance, hemisphereLights\[0\][^\n]*\n/, `{ float on = lvU[3].x, k = clamp(1.0 + 1.25 * dot(vLean.xyz, normal - avN0), 0.35, 1.9) * avSoft;
      vec3 sky = hemisphereLights[0].skyColor; sky = mix(sky, vec3(1.08, 1.0, 0.86) * dot(sky, vec3(0.3, 0.5, 0.2)), avIn * 0.8); // indoors the light has come off walls and floor
      irradiance = (sky * mix(vec3(1.6), lvU[3].yzw, on) * avSky + lvU[2].rgb * vec3(1.0, 0.86, 0.68) * 1.15 * dot(gSuns, lvU[1]) * on) * k; }\n`)
        .replace(/iblIrradiance \+= lvOn > 0\.0 \?[^\n]*\n?/, 'iblIrradiance += getIBLIrradiance(normalize(geometryNormal + (viewMatrix * vec4(0.0, 1.2, 0.0, 0.0)).xyz)) * avSky;\n').replace('float open = mix(1.0, smoothstep(0.0, 0.75, lvSeen(reflect(-geometryViewDir, geometryNormal))), lvOn);', 'float open = smoothstep(0.0, 0.75, avSky);'); rep('fragmentShader', '#include <lights_fragment_maps>', F);
      rep('fragmentShader', '#include <opaque_fragment>', 'outgoingLight = mix(vec3(0.0), min(outgoingLight, vec3(4.0)), vec3(greaterThanEqual(outgoingLight, vec3(0.0)))); if (any(isnan(outgoingLight))) outgoingLight = vec3(0.05);\n#include <opaque_fragment>'); // a sliver of a triangle must not flash
    };
    m.customProgramCacheKey = () => G.src + (kind === 'model' || kind === 'ground' ? kind : ''); return m;
  }
  const free = (o) => { const drop = function () { this.array = new this.array.constructor(0); }; o.onUpload ? o.onUpload(drop) : (o.onUploadCallback = drop); };
  function mesh(r, mat) {
    const g = new THREE.BufferGeometry(), i16 = new THREE.InterleavedBuffer(r.a, 6), i8 = new THREE.InterleavedBuffer(r.b, 8), u8 = new THREE.InterleavedBuffer(r.c, 8), to = (n, b, k, o, nm) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(b, k, o, nm));
    to('position', i16, 3, 0, false); to('aL', i16, 1, 3, false); to('aUV', i16, 2, 4, false); to('normal', i8, 3, 0, true); to('aW0', i8, 1, 3, true); to('aG', i8, 4, 4, true); to('aT', u8, 4, 0, true); to('aS', u8, 4, 4, true); g.setIndex(new THREE.BufferAttribute(r.I, 1));
    const P = r.a; let m2 = 0; for (let i = 0; i < P.length; i += 6) m2 = Math.max(m2, P[i] ** 2 + P[i + 1] ** 2 + P[i + 2] ** 2); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Math.sqrt(m2)); [i16, i8, u8, g.index].forEach(free);
    const m = new THREE.Mesh(g, mat); m.position.fromArray(r.org); m.scale.setScalar(1 / r.sc); m.matrixAutoUpdate = false; m.updateMatrix(); m.receiveShadow = true; m.visible = false; m.userData.tri = r.I.length / 3; root.add(m); m.updateMatrixWorld(true); return m;
  }
  // ---- pieces come and go with the player
  let cells = []; const LIVE = { fine: 0, flat: 0, wall: 0, inner: 0, far: 0 };
  const away = (c, x, z) => Math.hypot(Math.max(c.lo[0] - x, 0, x - c.hi[0]), Math.max(c.lo[2] - z, 0, z - c.hi[2]));
  let queue = 0; function want(c, what) { if (c.m[what] || c.busy[what] || queue > 9) return; queue++; const s = state; c.busy[what] = unpack('build', { size: c.size, key: c.key, what, state }).then((r) => { queue--; c.busy[what] = null; if (s !== state) return; if (!r.I.length) { c.m[what] = 0; c.none[what] = true; return; } const m = c.m[what] = mesh(r, what === 'wall' || what === 'inner' || what === 'far' ? M.wall : M.stone); m.name = 'gamla ' + what; m.castShadow = what === 'wall'; LIVE[what]++; tick = 0; if (what === 'wall') eng().renderer.shadowMap.needsUpdate = true; }).catch((e) => { queue--; console.warn('gamla', e); setTimeout(() => { c.busy[what] = null; }, 4000); }); }
  function drop(c, what) { const m = c.m[what]; if (!m) return; root.remove(m); m.geometry.dispose(); c.m[what] = null; LIVE[what]--; }
  const has = (c, w) => c.m[w] || c.none[w], show = (c, w, v) => { if (c.m[w]) c.m[w].visible = v; };
  function stream(x, z) {
    const d = window.__detail ?? (phone ? .6 : 1), Rf = phone ? 3 + 6 * d : 12 + 10 * d, Rq = phone ? 14 + 20 * d : 45 + 25 * d, Rw = phone ? 25 + 35 * d : 150, Ri = phone ? 10 + 12 * d : 34;
    for (const c of cells) c.d = away(c, x, z); cells.sort((a, b) => a.d - b.d);
    for (const c of cells) { const q = c.d;
      if (c.size === 48) { const w = q < Rw + (c.on ? 8 : 0); if (w) want(c, 'wall'); else want(c, 'far'); c.on = w; const s = has(c, 'wall') && (w || !has(c, 'far')); show(c, 'wall', !!s); show(c, 'far', !s); if (q > Rw + 40) drop(c, 'wall'); if (!w && q < 700) want(c, 'far'); }
      else if (c.size === 24) { const w = q < Ri + (c.on ? 4 : 0); c.on = w; if (w) want(c, 'inner'); show(c, 'inner', w); if (q > Ri + 25) drop(c, 'inner'); }
      else { const a = q < Rf + (c.f ? 2 : 0), b = q < Rq + (c.on ? 4 : 0); c.f = a; c.on = b; if (a) want(c, 'fine'); if (b) want(c, 'flat'); const f = a && has(c, 'fine'); show(c, 'fine', !!f); show(c, 'flat', b && !f); if (q > Rf + 15) drop(c, 'fine'); if (q > Rq + 25) drop(c, 'flat'); } }
    // a wall with its stones in front of it turns into mortar
    for (const c of cells) if (c.size === 48 && c.m.wall) c.m.wall.material = c.d < Rq * .35 && c.kids.every((k) => k.d > Rq || has(k, 'flat') || has(k, 'fine')) && c.kids.every((k) => k.d < Rq + 2) ? M.mortar : M.wall;
  }

  // ---- things that stand about: one draw for each kind, refilled as the player moves
  const kinds = [];
  function things() { const V = T.mverts, F = T.mfaces; let v = 0, f = 0; T.head.models.forEach(([name, nv, nf, s, rad], k) => { const g = new THREE.BufferGeometry(), P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), UV = new Float32Array(nv * 2), L = new Uint8Array(nv * 4), C = new Uint8Array(nv * 4), I = new Uint16Array(nf);
      for (let i = 0; i < nv; i++) { const o = (v + i) * 13; for (let q = 0; q < 3; q++) { P[i * 3 + q] = V[o + q] * s; N[i * 4 + q] = V[o + 3 + q]; C[i * 4 + q] = V[o + 9 + q]; } UV[i * 2] = V[o + 6] / 1500; UV[i * 2 + 1] = V[o + 7] / 1500; L[i * 4] = V[o + 8]; C[i * 4 + 3] = V[o + 12]; } for (let i = 0; i < nf; i++) I[i] = F[f + i]; v += nv; f += nf;
      g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('aUV', new THREE.BufferAttribute(UV, 2)); g.setAttribute('aL', new THREE.BufferAttribute(L, 4)); g.setAttribute('aT', new THREE.BufferAttribute(C, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); kinds.push({ name, g, rad, list: [], m: null, cap: 0 }); });
    const A = T.inst; for (let i = 0; i < A.length; i += 17) kinds[A[i]].list.push(i); }
  function place(x, z) { const A = T.inst, d = window.__detail ?? (phone ? .6 : 1), e = root.matrixWorld;
    for (const k of kinds) { const inside = /^(beam|slabbeam|truss|corbel|mat|jar|jar2|bowl|basket|ladder|mill|stand|lampstand|lintel)$/.test(k.name), big = k.rad > 1.5 && !inside || /^col|^ram|^arch|^syn/.test(k.name), R = inside ? (phone ? 14 + 14 * d : 45) : big ? (phone ? 60 : 130) : (phone ? 25 + 25 * d : 80), hit = []; for (const i of k.list) { if (A[i + 9] && A[i + 9] !== state) continue; const dx = A[i + 1] / 1e3 - x, dz = A[i + 3] / 1e3 - z; if (dx * dx + dz * dz < R * R) hit.push(i); }
      if (hit.length > k.cap) { if (k.m) { root.remove(k.m); k.m.dispose(); } k.cap = Math.ceil(hit.length * 1.4) + 8; const m = k.m = new THREE.InstancedMesh(k.g, M.model, k.cap); for (const [n, s] of [['iS', 4], ['iT', 4], ['iW', 2]]) k.g.setAttribute(n, new THREE.InstancedBufferAttribute(new Uint8Array(k.cap * 4), 4, true)); m.frustumCulled = false; m.castShadow = !inside; m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = 'gamla ' + k.name; root.add(m); m.updateMatrixWorld(true); }
      if (!k.m) continue; k.m.count = hit.length; k.m.visible = hit.length > 0; const S = k.g.attributes.iS, Q = k.g.attributes.iT, W = k.g.attributes.iW, E = k.m.instanceMatrix.array; if (!hit.length) continue;
      hit.forEach((i, n) => { const a = A[i + 4] / 1e3, s = A[i + 5] / 1e3, c = Math.cos(a) * s, si = Math.sin(a) * s, o = n * 16; E[o] = c; E[o + 1] = 0; E[o + 2] = -si; E[o + 4] = 0; E[o + 5] = s; E[o + 6] = 0; E[o + 8] = si; E[o + 9] = 0; E[o + 10] = c; E[o + 12] = A[i + 1] / 1e3; E[o + 13] = A[i + 2] / 1e3; E[o + 14] = A[i + 3] / 1e3; E[o + 3] = E[o + 7] = E[o + 11] = 0; E[o + 15] = 1; for (let q = 0; q < 4; q++) S.array[n * 4 + q] = A[i + 11 + q] * 4.04; for (let q = 0; q < 3; q++) Q.array[n * 4 + q] = Math.min(255, A[i + 6 + q] * 1.275); Q.array[n * 4 + 3] = A[i + 10] * 4.04; W.array[n * 4] = A[i + 15] * 6.7; W.array[n * 4 + 1] = A[i + 16] * 6.7; });
      S.needsUpdate = Q.needsUpdate = W.needsUpdate = k.m.instanceMatrix.needsUpdate = true; } }

  async function textures() { const R = eng().renderer, S = !phone ? 1024 : (window.__detail ?? .6) < .45 ? 256 : 512, url = new URL(phone ? 'street/tex5.txt?v=111' : 'street/tex.txt?v=111', document.baseURI).href, arr = async (from) => { const { data } = await unpack('layers', { url, from, S }), x = new THREE.DataArrayTexture(data, S, S, 10); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.minFilter = THREE.LinearMipmapLinearFilter; x.magFilter = THREE.LinearFilter; x.generateMipmaps = true; x.anisotropy = phone ? 2 : 4; x.needsUpdate = true; R.initTexture(x); x.image.data = null; return x; }; [U.uMapD.value, U.uMapN.value] = await Promise.all([arr(0), arr(10)]); }
  // the soil of the town is ours, the open slopes wear the look of the game's own land, so that no seam shows
  function ground() { const [gx, gn, gs, ni, nj] = T.head.grid, V = T.gverts, F = T.gfaces, n = V.length / 3, P = new Float32Array(n * 3), K = T.kind, land = new Uint8Array(n); for (let i = 0; i < n; i++) { const a = V[i * 3], b = V[i * 3 + 1]; P[i * 3] = gx + (a + .5) * gs; P[i * 3 + 1] = 60 + V[i * 3 + 2] / 50; P[i * 3 + 2] = -(gn + (b + .5) * gs); land[i] = K[b * ni + a] ? 0 : 1; }
    const all = new THREE.BufferGeometry(); all.setAttribute('position', new THREE.BufferAttribute(P, 3)); all.setIndex(new THREE.BufferAttribute(F, 1)); all.computeVertexNormals(); const N = all.attributes.normal.array;
    let look = null; window.__regions.group.traverse((o) => { if (o.isMesh && o.geometry.attributes.aW && (!look || o.geometry.boundingSphere === null)) look = o; });
    for (const side of [0, 1]) { const I = [], id = new Int32Array(n).fill(-1), list = []; for (let i = 0; i < F.length; i += 3) { const a = F[i], b = F[i + 1], c = F[i + 2], l = land[a] && land[b] && land[c] ? 1 : 0; if (l !== side) continue; for (const v of [a, b, c]) { if (id[v] < 0) { id[v] = list.length; list.push(v); } I.push(id[v]); } }
      const g = new THREE.BufferGeometry(), p = new Float32Array(list.length * 3), q = new Float32Array(list.length * 3), wild = side && look; if (wild) { const C = new Uint8Array(list.length * 4), W = new Uint8Array(list.length * 4), lc = look.geometry.attributes.color.array, m = Math.sqrt(lc.length / 4) | 0, cl = look.geometry.attributes.position.array[m * 3] - look.geometry.attributes.position.array[0], hf = cl * (m - 1) / 2, ox = X0 - look.position.x, oz = Z0 - look.position.z;
        list.forEach((v, i) => { const E = P[v * 3], Nn = -P[v * 3 + 2]; p[i * 3] = Nn; p[i * 3 + 1] = P[v * 3 + 1]; p[i * 3 + 2] = E; q[i * 3] = -N[v * 3 + 2]; q[i * 3 + 1] = N[v * 3 + 1]; q[i * 3 + 2] = N[v * 3]; const a = clamp(Math.round((Nn + ox + hf) / cl), 0, m - 1), b = clamp(Math.round((E + oz + hf) / cl), 0, m - 1), k = (a * m + b) * 4; C[i * 4] = lc[k]; C[i * 4 + 1] = lc[k + 1]; C[i * 4 + 2] = lc[k + 2]; C[i * 4 + 3] = 255; const s = V[v * 3 + 1] * ni + V[v * 3]; W[i * 4] = 255; W[i * 4 + 1] = Math.min(255, T.lb[s * 4] ** 2 / 255 * 1.15); W[i * 4 + 3] = 255; });
        g.setAttribute('color', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('aW', new THREE.BufferAttribute(W, 4, true)); }
      else list.forEach((v, i) => { for (let k = 0; k < 3; k++) { p[i * 3 + k] = P[v * 3 + k]; q[i * 3 + k] = N[v * 3 + k]; } });
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); g.setIndex(I); const m = new THREE.Mesh(g, wild ? look.material : M.ground); m.receiveShadow = true; m.castShadow = !phone; m.name = wild ? 'gamla slopes' : 'gamla ground'; m.matrixAutoUpdate = false; if (wild) { m.position.set(X0, yOff, Z0); m.updateMatrix(); m.matrixWorld.copy(m.matrix); m.matrixWorldAutoUpdate = false; G.slopes = m; window.__scene.add(m); } else { root.add(m); m.updateMatrixWorld(true); } }
    all.dispose(); const tx = (a) => { const t = new THREE.DataTexture(a, ni, nj); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }; U.uGA.value = tx(T.la); U.uGB.value = tx(T.lb); U.uGR.value = new THREE.Vector4(gx, gn, ni * gs, nj * gs); }
  async function start() {
    THREE = window.THREE; yOff = window.__regions.yOff; T = await unpack('open', { url: near('gamla.txt') }); await textures();
    root = new THREE.Group(); root.name = 'gamla'; root.position.set(X0, yOff, Z0); root.rotation.y = -Math.PI / 2; root.updateMatrixWorld(true); root.matrixAutoUpdate = false; window.__scene.add(root);
    M = { stone: material('stone'), wall: material('wall'), mortar: material('mortar'), model: material('model'), ground: material('ground') }; ground(); things(); index(); hooks();
    for (const s of [12, 24, 48]) for (const [key, lo, hi] of T.cells[s]) cells.push({ size: s, key, lo, hi, m: {}, busy: {}, none: {} }); for (const c of cells) if (c.size === 48) c.kids = cells.filter((k) => k.size === 12 && k.hi[0] > c.lo[0] && k.lo[0] < c.hi[0] && k.hi[2] > c.lo[2] && k.lo[2] < c.hi[2]);
    for (const [E, N, y, w, d, a] of T.head.water.map((q) => [q[0], q[1], ...q.slice(2)])) { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); g.rotateY(a); const n = g.attributes.position.count; g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(.3), 3)); const m = new THREE.Mesh(g, window.__matLib.get(7)); m.position.set(E, y, -N); m.name = 'gamla water'; root.add(m); m.updateMatrixWorld(true); }
    const P = window.__landPatches ||= [], g = T.head.grid, w = T.head.wide, W2 = (w[3] - 1) * w[2] / 2, H2 = (w[4] - 1) * w[2] / 2, w2 = g[3] * g[2] / 2 - .5, h2 = g[4] * g[2] / 2 - .5;
    P.push({ id: 'gamla', x: X0 + w[1] + H2, z: Z0 + w[0] + W2, hw: H2, hd: W2, rot: 0, fade: 60, h: (gx, gz) => wideAt(gz - Z0, gx - X0) }, { id: 'gamla', x: X0 + g[1] + h2, z: Z0 + g[0] + w2, hw: h2, hd: w2, rot: 0, fade: 0, mesh: true, bare: (gx, gz) => { if (!mine(gx, gz)) return 99; const g = T.head.grid, [a, b] = cell(gz - Z0, gx - X0), i = Math.round(a), j = Math.round(b); if (i < 1 || j < 1 || i > g[3] - 2 || j > g[4] - 2) return 99; const K = T.kind, k = j * g[3] + i; return (K[k] || K[k + 1] || K[k - 1] || K[k + g[3]] || K[k - g[3]]) || (() => { let lo = 1e9, hi = -1e9; for (const q of [-3, 0, 3]) for (const r of [-3, 0, 3]) { const h = T.height[k + q * g[3] + r]; lo = Math.min(lo, h); hi = Math.max(hi, h); } return hi - lo > 90; })() ? -1 : 99; }, h: (gx, gz) => groundAt(gz - Z0, gx - X0) }); window.__regions.repatch && window.__regions.repatch();
    const kit = {}; for (const [k, v] of Object.entries(T.head.kit)) kit[k] = [X0 + v[1], Z0 + v[0]]; kit.folk = { x: X0 - 20, z: Z0 - 120, r: 330, n: 90 }; kit.north = [X0 + ARRIVE[1] + 6, Z0 + ARRIVE[0]]; G.kit = kit; G.folk = folk; (window.__villageKit ||= {}).gamla = kit; G.T = T; G.ready = true; G.root = root; G.toGame = (E, N) => [X0 + N, Z0 + E]; G.cells = cells; G.kinds = kinds; G.live = LIVE; G.height = groundAt; G.U = U; G.M = M; trees();
    T.gverts = T.gfaces = T.mverts = T.mfaces = null;
  }
  function trees() { const Tr = window.__trees; if (!Tr || !Tr.vegMats) return; const by = new Map(), R = rng(66); for (const [t, E, N, y, s] of T.head.plants) { const k = t * 3 + (R() * 3 | 0); by.has(k) || by.set(k, []); by.get(k).push([E, (y ?? groundAt(E, N)) - .06, -N, s, R() * 6.28]); }
    const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), m4 = new THREE.Matrix4(); for (const [k, list] of by) { const geo = (phone ? Tr.vegLow : Tr.vegGeo)[k / 3 | 0]?.[k % 3]; if (!geo) continue; const im = new THREE.InstancedMesh(geo, Tr.vegMats, list.length); list.forEach((p, i) => { q.setFromAxisAngle(up, p[4]); im.setMatrixAt(i, m4.compose(new THREE.Vector3(p[0], p[1], p[2]), q, new THREE.Vector3(p[3], p[3], p[3]))); }); im.castShadow = im.receiveShadow = true; im.name = 'gamla trees'; im.computeBoundingSphere(); root.add(im); im.updateMatrixWorld(true); } }

  // the townspeople: a few who go up and down the streets round the player; the game's own crowd (throng.js) gathers more of their kind
  const folk = []; let folkT = 0;
  function people(t, x, z) { if (t - folkT < 1.5 || typeof addWalker !== 'function' || typeof crowd === 'undefined') return; folkT = t; const gone = (n) => { const i = crowd.indexOf(n); if (i >= 0) crowd.splice(i, 1); };
    const out = state === 2 || typeof solar !== 'undefined' && solar && solar.alt < -6; for (let i = folk.length - 1; i >= 0; i--) { const n = folk[i]; if (out || Math.hypot(n.x - X0 + z, n.z - Z0 - x) > 130) { gone(n); folk.splice(i, 1); } } if (out || folk.length >= (phone ? 8 : 16)) return;
    const near = []; for (const r of T.head.roads) r.forEach((q, i) => { const d = Math.hypot(q[0] - x, -q[1] - z); if (d > 14 && d < 75 && i > 1 && i < r.length - 2) near.push([r, i]); }); if (!near.length) return;
    for (let k = 0; k < 3; k++) { const [r, i] = near[Math.random() * near.length | 0], w = (q) => [X0 + q[1], Z0 + q[0]], a = Math.max(0, i - 2 - (Math.random() * 6 | 0)), b = Math.min(r.length - 1, i + 2 + (Math.random() * 6 | 0)), P = r.slice(i, b + 1).concat(r.slice(a, b).reverse(), r.slice(a, i)).map(w), n = addWalker(...w(r[i]), Math.random() < .2 ? 'merchant' : 'local', Math.random() < .5 ? P : P.reverse()); if (n) { n.people = 'judean'; n.villager = 1; n.group = 'villager'; n.pace = .7 + .4 * Math.random(); folk.push(n); } } }

  // who comes by the map or by the link stands on the saddle east of the wall, the whole town before him
  const ARRIVE = [190, 50, 5.85], SITE = [6 + (32.9014 - 31.7781) * 111000, 25 + (35.73789 - 35.2354) * 94370]; let px = 1e9, pz = 1e9;
  function arrive(pl) { const jump = Math.hypot(pl.x - px, pl.z - pz) > 25, near = (x, z) => Math.hypot(pl.x - x, pl.z - z) < 3, x = X0 + ARRIVE[1], z = Z0 + ARRIVE[0]; if (jump && (near(...SITE) || near(x, z)) && player() === pl) { pl.x = x; pl.z = z; pl.y = window.__regions.heightAt(x, z); if (typeof yaw === 'number') yaw = pl.heading = ARRIVE[2]; } px = pl.x; pz = pl.z; }

  let tick = 0, begun = false, lx = 1e9, lz = 1e9; const AZ = [90, 95, 100, 106, 113, 121, 131, 143, 157, 173, 187, 203, 217, 229, 239, 247, 254, 260, 265, 270];
  (window.__frameFX || (window.__frameFX = [])).push((t, camera, pl, dayness, light) => { if (dead) return;
    if (!begun && window.__regions && window.__scene && eng() && Math.hypot(pl.x - X0, pl.z - Z0) < 6000) { begun = true; start().catch((e) => { console.warn('gamla', e); setTimeout(() => { begun = false; }, 5000); }); } if (!G.ready) return; arrive(player() || pl);
    const x = pl.z - Z0, z = X0 - pl.x, far = Math.hypot(x, z); root.visible = far < 6000; if (G.slopes) G.slopes.visible = root.visible; if (!root.visible) { if (LIVE.wall) for (const c of cells) for (const w in c.m) drop(c, w); return; }
    { const s = light.sun, a = (Math.atan2(s[2], s[0]) * 57.2958 + 360) % 360; let k = 0; while (k < 18 && AZ[k + 1] < a) k++; U.uDayT.value = clamp((k + (a - AZ[k]) / (AZ[k + 1] - AZ[k])) / 19, 0, 1); U.uLite.value = window.__lowFx && s[1] > .03 ? 1 : 0; }
    const st = window.__siteState && window.__siteState.gamla === 'breached' ? 2 : 1; if (st !== state) { state = st; G.kit.folk.n = st === 2 ? 0 : 90; index(); for (const c of cells) { for (const w in c.m) drop(c, w); c.none = {}; } lx = 1e9; }
    people(t, x, z); if (Math.abs(t - tick) > .1) stream(camera.position.z - Z0, X0 - camera.position.x), tick = t; if (Math.hypot(x - lx, z - lz) > 3) { lx = x; lz = z; place(x, z); }
  });
  // the game's list of sites asks for a group; the town itself hangs on the scene
  (window.__siteBuild ||= {}).gamla = ({ THREE, grp, C, cx, cz, H }) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.1, .1, .1)); m.position.set(cx, (H(cx, cz) ?? 0) - 3, cz); m.userData.c = C.earth; grp.add(m); return grp; };

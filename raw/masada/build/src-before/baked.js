// Places outside the city whose every wall is real geometry with light traced beforehand (Masada, Gamla, Caesarea).
// One script for all of them: it streams the pieces round the player, holds the walking grid and draws the material.
// Made by the scripts in game-source/baked-sites (kit.py -> bake.py -> walk.py -> pack.mjs -> join.py).
// Mesh axes: x east, y metres above the sea, z south. Game: X = gx - z, Y = y + regions.yOff, Z = gz + x.
// This file is also its own worker: outside a page it only unpacks.
(() => {
  async function inflate(t) {
    let a; if (Uint8Array.fromBase64) a = Uint8Array.fromBase64(t); else { const s = atob(t); a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); }
    return new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  }
  const files = new Map(), lines = (url) => { let p = files.get(url); if (!p) { p = fetch(url).then((r) => { if (!r.ok) throw Error(url + ' ' + r.status); return r.text(); }).then((t) => t.split('\n')); files.set(url, p); p.catch(() => 0).then(() => setTimeout(() => files.delete(url), 30000)); } return p; };
  const img = (b64) => createImageBitmap(new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))]), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const AT = [...'aaaaaaaabbbbccccaaaaccccbbbb'].map((q, k, all) => ['abc'.indexOf(q), all.slice(0, k).filter((w) => w === q).length]); // which of the three buffers each of the 28 bytes goes to
  const jobs = {
    async piece({ url, line, text, n, ni }) {
      const z = await inflate(text || (await lines(url))[line]), b = [new Uint8Array(n * 12), new Uint8Array(n * 8), new Uint8Array(n * 8)], I = new Uint32Array(ni);
      for (let k = 0; k < 28; k++) { const [w, c] = AT[k], B = b[w], S = w ? 8 : 12; let p = 0; for (let i = 0, o = k * n; i < n; i++) { p = (p + z[o + i]) & 255; B[i * S + c] = p; } }
      for (let i = 0, p = 0, o = n * 28; i < ni; i++) { p = (p + (z[o + i] | z[o + ni + i] << 8 | z[o + 2 * ni + i] << 16 | z[o + 3 * ni + i] << 24)) | 0; I[i] = p; }
      return { a: b[0], b: b[1], c: b[2], I };
    },
    async part({ text, n, ni }) { // a house of the town kit: 46 rows of bytes -> place and picture, directions, tint, light for four turns
      const z = await inflate(text), out = { a: new Uint8Array(n * 12), b: new Uint8Array(n * 8), c: new Uint8Array(n * 4) }, I = new Uint32Array(ni), row = (k, B, S, c) => { for (let i = 0, p = 0, o = k * n; i < n; i++) { p = (p + z[o + i]) & 255; B[i * S + c] = p; } };
      for (let k = 0; k < 12; k++) row(k, out.a, 12, k); for (let k = 0; k < 6; k++) row(12 + k, out.b, 8, k + (k > 2 ? 1 : 0)); for (let k = 0; k < 4; k++) row(18 + k, out.c, 4, k);
      for (let t = 0; t < 4; t++) { const L = out['l' + t] = new Uint8Array(n * 8); for (let k = 0; k < 6; k++) row(22 + t * 6 + k, L, 8, k); }
      for (let i = 0, p = 0, o = n * 46; i < ni; i++) { p = (p + (z[o + i] | z[o + ni + i] << 8 | z[o + 2 * ni + i] << 16 | z[o + 3 * ni + i] << 24)) | 0; I[i] = p; } out.I = I; return out;
    },
    async raw({ text }) { return { a: await inflate(text) }; },
    async ground({ text, n }) { const z = await inflate(text), N = n * n, a = new Int16Array(N); for (let r = 0; r < n; r++) for (let c = 0, p = 0; c < n; c++) { const i = r * n + c; p = (p + (z[i] | z[N + i] << 8)) << 16 >> 16; a[i] = p; } return { a }; },
    async layers({ from, S }) { // pictures under each other as one block of pixels; from = [url, first line, count]...
      const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(S, S) : Object.assign(document.createElement('canvas'), { width: S, height: S }), g = cv.getContext('2d', { willReadFrequently: true }), data = new Uint8Array(S * S * 4 * from.reduce((s, f) => s + f[2], 0)); let k = 0;
      for (const [url, a, n] of from) { const L = await lines(url); for (let i = 0; i < n; i++) { const b = await img(L[a + i]); g.clearRect(0, 0, S, S); g.drawImage(b, 0, 0, S, S); data.set(g.getImageData(0, 0, S, S).data, k++ * S * S * 4); b.close(); } } return { data };
    },
  };
  if (typeof document === 'undefined') { self.onmessage = async (e) => { const { id, job, a } = e.data; try { const r = await jobs[job](a); self.postMessage({ id, r }, Object.values(r).map((v) => v.buffer)); } catch (x) { self.postMessage({ id, err: String(x) }); } }; return; }

  const me = document.currentScript.src, V = '?v=1', phone = matchMedia('(pointer:coarse)').matches || /iPhone|iPad|Android/.test(navigator.userAgent), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), abs = (u) => { const id = (window.__store || {})[u.split('?')[0]]; return new URL(id ? '/_blob/' + id : u, document.baseURI).href; }; // __store: files kept in the artifact's asset store (build.mjs)
  let unpack; { const W = [], wait = new Map(); let n = 0, dead = false;
    const fail = () => { if (dead) return; dead = true; for (const q of wait.values()) jobs[q.job](q.a).then(q.ok, q.no); wait.clear(); };
    unpack = (job, a) => { if (!W.length && !dead) try { for (let i = 0; i < 2; i++) { const w = new Worker(me); w.onerror = fail; w.onmessage = (e) => { const q = wait.get(e.data.id); if (!q) return; wait.delete(e.data.id); e.data.err ? jobs[q.job](q.a).then(q.ok, q.no) : q.ok(e.data.r); }; W.push(w); } } catch (e) { dead = true; }
      return dead ? jobs[job](a) : new Promise((ok, no) => { const id = ++n; wait.set(id, { ok, no, job, a }); W[(a.url ? a.url.length + a.url.charCodeAt(a.url.length - 9) : id) % W.length].postMessage({ id, job, a }); }); }; } // one file is always read by the same worker

  let THREE = null, tri = 0, tick = 0; const eng = () => window.__threeEng;
  const U = { uMapD: { value: null }, uMapN: { value: null }, uDayT: { value: 0.5 }, uLite: { value: 0 } };
  const B = window.__baked = { sites: new Map(), stats: {}, off: /[?&]baked=0/.test(location.search),
    // add('masada', { gx, gz, reach, ready(site), gone(site) }): called by the site's own file; the data is loaded when the player comes within reach metres
    add(id, o) { B.sites.set(id, { id, reach: 3500, on: false, ...o }); }, has: (id) => !B.off && B.sites.has(id) && !B.sites.get(id).failed };

  // ---- material: the game's own standard material with texture layers and traced light
  function material(art, many) { // many: parts drawn many times, each with its own place and one of four lights
    const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, side: THREE.FrontSide }), C = THREE.ShaderChunk, uArt = { value: art };
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U, { uArt }); const rep = (k, a, b) => { if (!sh[k].includes(a)) console.warn('baked material: no', a); sh[k] = sh[k].replace(a, () => b); };
      const VARY = 'varying vec3 vWp; centroid varying vec4 vTint, vSuns, vLean; centroid varying vec2 vTx; centroid varying float vW0; flat varying float vLay;';
      rep('vertexShader', '#include <common>', `#include <common>\n attribute float aL; attribute vec4 aT, aS; attribute vec2 aUV; ${many ? 'attribute vec3 aG; attribute vec2 aW;' : 'attribute float aW0; attribute vec4 aG;'} ${VARY}`);
      rep('vertexShader', '#include <begin_vertex>', `#include <begin_vertex>
  vLay = aL; vTx = aUV / (aL > 11.5 ? 16000.0 : 1500.0); vTint = vec4(pow(aT.rgb, vec3(2.2)), aT.a * aT.a); vSuns = aS * aS; ${many ? 'vW0 = aW.x; vLean = vec4(normalMatrix * (mat3(instanceMatrix) * aG), aW.y);' : 'vW0 = aW0; vLean = vec4(normalMatrix * aG.xyz, aG.w);'} vLean.xyz *= length(aG.xyz) / max(length(vLean.xyz), 1e-4); vWp = (modelMatrix * ${many ? 'instanceMatrix * ' : ''}vec4(position, 1.0)).xyz;`);
      rep('fragmentShader', '#include <common>', `#include <common>\n uniform highp sampler2DArray uMapD, uMapN; uniform sampler2D uArt; uniform float uDayT, uLite; ${VARY} vec3 avN0, avMap; float avSky, avSoft;`);
      rep('fragmentShader', '#include <map_fragment>', `
  float LY = floor(vLay + 0.5); bool avArt = LY > 11.5, avCloth = LY == 5.0 || LY == 9.0, avRock = LY == 10.0 || LY == 11.0; float LT = avArt ? 3.0 : LY; vec2 tx = avArt ? vWp.xz * 0.45 + vWp.y * 0.45 : vTx;
  vec4 avD = texture(uMapD, vec3(tx, LT)); avMap = texture(uMapN, vec3(tx, LT)).xyz; float avBig = texture(uMapD, vec3(vWp.xz * 0.021 + vWp.y * 0.017, 3.0)).g;
  if (avRock) { vec4 e = texture(uMapD, vec3(tx * 0.25, LT)); avD.rgb = mix(avD.rgb, e.rgb, 0.45); } // a second, larger scale hides the repeat
  diffuseColor.rgb *= min(vTint.rgb * (avArt ? pow(texture2D(uArt, vTx).rgb, vec3(2.2)) * (0.8 + 0.4 * avD.g) : pow(avD.rgb, vec3(2.2)) * 2.2) * (0.72 + 1.12 * pow(avBig, 1.5)), vec3(0.88)); avSky = vTint.a + 0.022 * (1.0 - smoothstep(0.0, 0.1, vTint.a)); avSoft = mix(0.55, 1.0, smoothstep(0.1, 0.5, avD.g));`);
      rep('fragmentShader', '#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * clamp(avMap.z, 0.3, 1.0) * (LY == 0.0 || avArt ? 0.72 : 1.0);');
      rep('fragmentShader', '#include <normal_fragment_maps>', `avN0 = normal; {
    vec3 P = -vViewPosition, d1 = dFdx(P), d2 = dFdy(P); vec2 u1 = dFdx(tx), u2 = dFdy(tx); vec3 q1 = cross(d2, normal), q2 = cross(normal, d1), Tg = q1 * u1.x + q2 * u2.x, Bt = q1 * u1.y + q2 * u2.y;
    float iv = inversesqrt(max(max(dot(Tg, Tg), dot(Bt, Bt)), 1e-20)); vec2 t = avMap.xy * 2.0 - 1.0; normal = normalize((Tg * iv * t.x + Bt * iv * t.y) * (avArt ? 0.5 : 1.25) + normal); }
  float avSunIn = smoothstep(vW0 - 0.03, vW0 + 0.03, uDayT) * (1.0 - smoothstep(vLean.w - 0.03, vLean.w + 0.03, uDayT));`);
      let L = C.lights_fragment_begin.replace('lightFromStones(-vViewPosition, geometryNormal)', 'vec3(0.0)'); const far = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow('; if (!L.includes(far)) console.warn('baked material: no sun shadow');
      L = L.replace(far, `{ vec3 q = vDirectionalShadowCoord[ i ].xyz / vDirectionalShadowCoord[ i ].w; q = abs(q - 0.5); directLight.color *= mix(1.0, avSunIn, uLite * smoothstep(0.46, 0.5, max(q.x, q.y))); }\n\t\t` + far); // past the shadow map the traced hours of sun take over
      rep('fragmentShader', '#include <lights_fragment_begin>', L);
      let M = C.lights_fragment_maps; if (!M.includes('irradiance = mix(irradiance, hemisphereLights[0].skyColor')) console.warn('baked material: no light volume');
      M = M.replace(/irradiance = mix\(irradiance, hemisphereLights\[0\][^\n]*\n/, `{ float on = lvU[3].x, k = clamp(1.0 + 1.25 * dot(vLean.xyz, normal - avN0), 0.35, 1.9) * avSoft;
      vec3 sk = hemisphereLights[0].skyColor * mix(vec3(1.6), lvU[3].yzw, on); sk = mix(dot(sk, vec3(0.3, 0.6, 0.1)) * vec3(1.08, 0.98, 0.82), sk, smoothstep(0.03, 0.5, vTint.a)); // deep in a room the light comes off the walls, not blue from the sky
      irradiance = (sk * avSky + lvU[2].rgb * vec3(1.0, 0.86, 0.68) * 1.15 * dot(vSuns, lvU[1]) * on) * k; }\n`)
        .replace(/iblIrradiance \+= lvOn > 0\.0 \?[^\n]*\n?/, 'iblIrradiance += getIBLIrradiance(normalize(geometryNormal + (viewMatrix * vec4(0.0, 1.2, 0.0, 0.0)).xyz)) * avSky;\n')
        .replace('float open = mix(1.0, smoothstep(0.0, 0.75, lvSeen(reflect(-geometryViewDir, geometryNormal))), lvOn);', 'float open = smoothstep(0.0, 0.75, avSky);');
      rep('fragmentShader', '#include <lights_fragment_maps>', M);
      rep('fragmentShader', '#include <lights_fragment_end>', `#include <lights_fragment_end>
  #if NUM_DIR_LIGHTS > 0
  if (avCloth) reflectedLight.directDiffuse += diffuseColor.rgb * directionalLights[0].color * max(-dot(avN0, directionalLights[0].direction), 0.0) * avSunIn * 0.13 * (0.7 + 0.6 * avD.g);
  #endif`);
    };
    m.customProgramCacheKey = () => many ? 'baked parts' : 'baked site'; return m;
  }
  let tex = null;
  const textures = () => tex || (tex = (async () => { // ten kinds of surface from the stepped street, and two of rock
    const R = eng().renderer, S = !phone ? 1024 : (window.__detail ?? 0.6) < 0.45 ? 256 : 512, st = abs((phone ? 'street/tex5.txt' : 'street/tex.txt') + '?v=111'), rk = abs('baked/rock.txt' + V);
    const arr = async (a, b) => { const { data } = await unpack('layers', { S, from: [[st, a, 10], [rk, b, 2]] }), x = new THREE.DataArrayTexture(data, S, S, 12); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.minFilter = THREE.LinearMipmapLinearFilter; x.magFilter = THREE.LinearFilter; x.generateMipmaps = true; x.anisotropy = phone ? 2 : 8; x.needsUpdate = true; R.initTexture(x); x.image.data = null; return x; };
    [U.uMapD.value, U.uMapN.value] = await Promise.all([arr(0, 0), arr(10, 2)]);
  })().catch((e) => { tex = null; throw e; }));

  B.kit = { unpack, textures: () => { THREE = window.THREE; return textures(); }, material, U, abs, phone }; // for the towns (town-kit.js)

  // ---- pieces, streamed by distance. The middle one also stands in for the finest in every shadow
  async function piece(s, c, l, text) {
    const q = c.l[l], { a, b, c: tints, I } = await unpack('piece', { ...(text ? { text } : { url: abs(`baked/${q.f}.txt?v=${s.v || 1}`), line: q.line }), n: q.n, ni: q.i });
    const g = new THREE.BufferGeometry(), i16 = new THREE.InterleavedBuffer(new Int16Array(a.buffer), 6), i8 = new THREE.InterleavedBuffer(new Int8Array(b.buffer), 8), u8 = new THREE.InterleavedBuffer(tints, 8), to = (n, buf, k, off, nm) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(buf, k, off, nm));
    to('position', i16, 3, 0, false); to('aL', i16, 1, 3, false); to('aUV', i16, 2, 4, false); to('normal', i8, 3, 0, true); to('aW0', i8, 1, 3, true); to('aG', i8, 4, 4, true); to('aT', u8, 4, 0, true); to('aS', u8, 4, 4, true);
    g.setIndex(new THREE.BufferAttribute(q.n < 65536 ? new Uint16Array(I) : I, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), c.r / c.sc);
    for (const a of [i16, i8, u8, g.index]) { const drop = function () { this.array = new this.array.constructor(0); }; a.onUpload ? a.onUpload(drop) : (a.onUploadCallback = drop); } // on the graphics chip once is enough
    const m = new THREE.Mesh(g, s.mat); m.position.fromArray(c.org); m.scale.setScalar(c.sc); m.matrixAutoUpdate = false; m.updateMatrix(); m.visible = false; m.receiveShadow = true; m.castShadow = l === 1;
    m.onBeforeRender = (R, S, cam) => { const main = cam === eng().camera, show = l === 0 ? main : l === c.show || l === 1 && c.show === 0 && !main; g.drawRange.count = show ? Infinity : 0; if (show && main) tri += q.i / 3; }; m.onBeforeShadow = () => { g.drawRange.count = Infinity; };
    s.root.add(m); m.updateMatrixWorld(true); return m;
  }
  const want = (s, c, l, text) => c.m[l] || !c.l[l].i ? null : c.busy[l] || (c.busy[l] = piece(s, c, l, text).then((m) => { c.busy[l] = null; if (!s.root) return m.geometry.dispose(); c.m[l] = m; eng().renderer.shadowMap.needsUpdate = true; }).catch((e) => { console.warn('baked', s.id, e); setTimeout(() => { c.busy[l] = null; }, 4000); if (text) throw e; }));
  const drop = (s, c, l) => { const m = c.m[l]; if (!m) return; s.root.remove(m); m.geometry.dispose(); c.m[l] = null; };
  function stream(s, cam) { // cam = the camera's place in the game
    const d = window.__detail ?? (phone ? 0.6 : 1), R0 = phone ? 4 + 10 * d : 14 + 22 * d, R1 = phone ? 26 + 40 * d : 75 + 75 * d, x = cam.z - s.gz, y = cam.y - s.yOff, z = s.gx - cam.x; let ok = true;
    for (const c of s.list) { const [a, b] = c.box; c.d = Math.hypot(Math.max(a[0] - x, 0, x - b[0]), Math.max(a[1] - y, 0, y - b[1]), Math.max(a[2] - z, 0, z - b[2])); } s.order.sort((a, b) => a.d - b.d); let asks = window.__arriving ? -30 : 0; s.wait = false; // the middle level of the whole site stays in memory, the finest is there well before it is shown
    for (const c of s.order) { const q = c.d, w = c.w = q < R0 + (c.w === 0 ? 3 : 0) ? 0 : q < R1 + (c.w <= 1 ? 6 : 0) ? 1 : 2;
      if (asks < 6 && !c.m[1] && !c.busy[1] && c.l[1].i) { asks++; want(s, c, 1); } if (asks < 6 && q < R0 + 40 && !c.m[0] && !c.busy[0] && c.l[0].i) { asks++; want(s, c, 0); } if (q < 400 && !c.m[1] && c.l[1].i || q < R0 + 40 && !c.m[0] && c.l[0].i) s.wait = true;
      let k = 2; for (const l of [w, 1, 2]) if (c.m[l]) { k = l; break; } if (w === 0 && !c.m[0]) ok = false; c.show = k;
      c.m.forEach((m, i) => { if (m) { m.visible = i === k || i === 1 && k === 0; m.castShadow = i === 1; } });
      if (q > R0 + 60) drop(s, c, 0); }
    return ok;
  }

  // ---- the walking grid: tiles of heights, unpacked near the player
  function cell(s, X, Z) { // undefined = not ours, null = not unpacked yet, 32767 = blocked
    const w = s.walk, i = Math.floor((Z - s.gz - w.x0) / w.z), j = Math.floor((s.gx - X - w.z0) / w.z), a = Math.floor(i / w.n), b = Math.floor(j / w.n), row = w.tiles[b]; if (!row || a < 0 || a >= row.length) return;
    const t = s.tiles.get(b * 4096 + a); if (t === undefined) return row[a] > 0 ? null : row[a] ? undefined : 32767; const v = t[(j - b * w.n) * w.n + i - a * w.n]; return v === -32768 ? undefined : v;
  }
  function tiles(s, X, Z) { const w = s.walk, T = w.n * w.z, a = (Z - s.gz - w.x0) / T, b = (s.gx - X - w.z0) / T, R = 90 / T, jobs = [];
    for (let j = Math.floor(b - R); j <= b + R; j++) for (let i = Math.floor(a - R); i <= a + R; i++) { const line = w.tiles[j] && w.tiles[j][i], k = j * 4096 + i; if (!(line > 0) || i < 0 || s.tiles.has(k) || s.asked.has(k)) continue; s.asked.add(k); jobs.push(unpack('ground', { text: s.lines[line], n: w.n }).then((r) => { s.tiles.set(k, r.a); })); }
    for (const k of s.tiles.keys()) if (Math.abs((k >> 12) + 0.5 - b) > 2 * R + 2 || Math.abs((k & 4095) + 0.5 - a) > 2 * R + 2) { s.tiles.delete(k); s.asked.delete(k); }
    return Promise.all(jobs); }
  B.openAt = (X, Z) => { // how much sky the floor under the player sees, 0..1, for the eye that adapts in dark halls; -1 = not here
    for (const s of B.sites.values()) if (s.on && s.sky) { const w = s.walk, i = Math.floor((Z - s.gz - w.x0) / 3), j = Math.floor((s.gx - X - w.z0) / 3); if (i < 0 || j < 0 || i >= w.sw) continue; const v = s.sky[j * w.sw + i]; if (v) return ((v - 1) / 254) ** 2; } return -1; };
  const D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [0.7, -0.7], [-0.7, 0.7], [-0.7, -0.7]];
  const col = (s) => ({ t: 'g', x: s.gx, z: s.gz, // for __siteHit and __siteFloor
    floor(X, Z) { const v = cell(s, X, Z); if (v == null) return null; if (v !== 32767) return v / 50 + s.walk.base + s.yOff; for (const [a, b] of D8) { const q = cell(s, X + a * s.walk.z * 1.5, Z + b * s.walk.z * 1.5); if (q != null && q !== 32767) return q / 50 + s.walk.base + s.yOff; } return null; },
    hit(X, Z, m) { const v = cell(s, X, Z); if (v === undefined) { const w = window.__seaAt; return !!w && Math.hypot(X - s.gx, Z - s.gz) < (s.sea || 0) && window.__regions.heightAt(X, Z) < w(X, Z) - 0.5; } // nobody walks into the sea
      if (v === null || v === 32767) return true; m = Math.min(m, 0.12); /* the grid itself keeps the shoulders off the walls */ for (const [a, b] of D8) { const q = cell(s, X + a * m, Z + b * m); if (q === 32767) return true; } return false; } });

  // ---- coming and going
  async function start(s) {
    s.busy = true; THREE = window.THREE; const url = abs(`baked/${s.id}.txt?v=${s.v || 1}`), L = await fetch(url).then((r) => { if (!r.ok) throw Error(r.status); return r.text(); }).then((t) => t.split('\n')), G = JSON.parse(L[0]); await textures();
    Object.assign(s, { gx: G.gx, gz: G.gz, yOff: window.__regions.yOff, walk: G.walk, extra: G.extra, lines: L, tiles: new Map(), asked: new Set(), list: G.pieces }); if (G.walk.sky) unpack('raw', { text: L[G.walk.sky] }).then((r) => { s.sky = r.a; }); s.order = s.list.slice(); s.list.forEach((c) => { c.m = []; c.busy = []; c.w = 2; c.show = 2; });
    const art = L[phone && G.art5 || G.art]; if (art) { const b = await img(art), x = s.art = new THREE.Texture(b); x.flipY = false; x.anisotropy = 8; x.needsUpdate = true; eng().renderer.initTexture(x); }
    s.mat = material(s.art || null); s.root = new THREE.Group(); s.root.rotation.y = -Math.PI / 2; s.root.position.set(s.gx, s.yOff, s.gz); s.root.matrixAutoUpdate = false; s.root.updateMatrix(); s.root.updateMatrixWorld(true); s.root.visible = false; s.root.name = 'site ' + s.id; window.__scene.add(s.root);
    await Promise.all([tiles(s, p.x, p.z), ...s.list.map((c) => want(s, c, 2, L[c.l[2].line]))]); for (const c of s.list) if (c.l[2].i) L[c.l[2].line] = '';
    const t0 = performance.now(); while (Math.hypot(p.x - s.gx, p.z - s.gz) < 1200 && !stream(s, eng().camera.position) && performance.now() - t0 < 9000) await new Promise((r) => setTimeout(r, 40));
    const k = col(s), w = s.walk, R = Math.hypot(w.tiles.length, w.tiles[0].length) * w.n * w.z; window.__siteCols.set('baked ' + s.id, { x: s.gx, z: s.gz, R, cols: [k], floors: [k] });
    s.on = true; s.busy = false; s.root.visible = true; if (s.extra.people && window.__avenue && __avenue.guests) __avenue.guests(s.id, s.extra.people.map(([x, y, z, yaw, a, job]) => ({ x: s.gx - z, y: y + s.yOff, z: s.gz + x, yaw: yaw + Math.PI / 2, a: a ? 'talk' : 'idle', job: ['', 'seller', 'sailor', 'soldier'][job], group: s.group && s.group(x, z, job) }))); if (s.ready) s.ready(s);
    if (cell(s, p.x, p.z) !== undefined) { p.y = height(p.x, p.z, p.y); if (!valid(p.x, p.z, p.y) && typeof freeSpot === 'function') freeSpot(); }
  }
  function stop(s) { s.on = false; if (s.gone) s.gone(s); if (window.__avenue && __avenue.guests) __avenue.guests(s.id, null); window.__siteCols.delete('baked ' + s.id); for (const c of s.list) for (const l of [0, 1, 2]) drop(s, c, l); window.__scene.remove(s.root); s.mat.dispose(); if (s.art) s.art.dispose(); s.sky = s.root = s.art = s.lines = s.list = s.order = null; s.tiles.clear();
    if (![...B.sites.values()].some((q) => q.on || q.busy) && !B.kit.used && tex) { U.uMapD.value.dispose(); U.uMapN.value.dispose(); tex = null; } }
  (window.__areaBusy ||= []).push((X, Z) => { if (B.off || !window.__siteCols) return; for (const s of B.sites.values()) { const d = Math.hypot(X - s.gx, Z - s.gz); if (s.failed || d > s.reach) continue; if (!s.on) return 'site ' + s.id; stream(s, eng().camera.position); if (s.wait) return 'stones of ' + s.id; } });
  const AZ = [90, 95, 100, 106, 113, 121, 131, 143, 157, 173, 187, 203, 217, 229, 239, 247, 254, 260, 265, 270]; // the hours the light was traced for, by the sun's bearing
  (window.__frameFX || (window.__frameFX = [])).push((t, camera, player, dayness, light) => {
    if (B.off || !window.__regions || !window.__siteCols || (tick++ & 7)) return;
    B.stats.tri = Math.round(tri / 8); tri = 0; const q = light.sun, z = (Math.atan2(q[2], q[0]) * 57.2958 + 360) % 360; let k = 0; while (k < 18 && AZ[k + 1] < z) k++; U.uDayT.value = clamp((k + (z - AZ[k]) / (AZ[k + 1] - AZ[k])) / 19, 0, 1); U.uLite.value = q[1] > 0.03 ? 1 : 0;
    if (window.__lv) { const u = window.__lv.U, o = B.openAt(player.x, player.z), k = o < 0 ? 1 : Math.min(1, o + 0.022); u[16] = player.x; u[17] = player.y + 1; u[18] = player.z; u[19] += (k - u[19]) * 0.4; }
    for (const s of B.sites.values()) { const d = Math.hypot(player.x - s.gx, player.z - s.gz);
      if (!s.on) { if (d < s.reach && !s.busy && !s.failed) start(s).catch((e) => { console.warn('baked site', s.id, e); s.busy = false; s.failed = true; if (window.__builtSites) window.__builtSites.delete('x' + s.id); }); continue; }
      if (d > s.reach + 1500) stop(s); else { stream(s, camera.position); tiles(s, player.x, player.z); } }
  });
})();

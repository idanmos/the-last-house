// The stepped street from the pool of Siloam to the Temple Mount: every stone a body of its own, light traced beforehand for
// four places of the sun, and people in cloth computed ahead of time. It takes the place of the older street in the city mesh.
// Street metres: x across (east +), s along (north +), live X = s - 866.5, live Z = x - 164.5 + bend(s), live y = height - 732.2.
// This file is also its own worker: outside a page it only unpacks.
(() => {
  // the triangles of a mesh that face up, lie below low and are larger than area: what a foot can stand on. st: numbers from one vertex to the next. both: a sheet that is drawn from both sides. Included where it is needed, also in workers
  const flat = (P, a, b, c, area = 0) => { const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], ny = uz * vx - ux * vz, nx = uy * vz - uz * vy, nz = ux * vy - uy * vx; return ny > 2 * area && ny * ny > 0.12 * (nx * nx + ny * ny + nz * nz); };
  const upward = (P, I, st = 3, low = 1e9, area = 0, both = false) => { const n = I ? I.length : P.length / st, L = []; for (let i = 0; i < n; i += 3) { const a = (I ? I[i] : i) * st, b = (I ? I[i + 1] : i + 1) * st, c = (I ? I[i + 2] : i + 2) * st; if (Math.min(P[a + 1], P[b + 1], P[c + 1]) >= low) continue; if (flat(P, a, b, c, area)) L.push(a, b, c); else if (both && flat(P, a, c, b, area)) L.push(a, c, b); }
    const out = new Float32Array(L.length * 3); for (let i = 0, o = 0; i < L.length; i++) for (let k = 0; k < 3; k++) out[o++] = P[L[i] + k]; return out; };
  // the same for one baked piece ({ a: its Int16 buffer, six to a vertex, I, sc, org, y }), in the axes of the game (north, up, east) from the middle of its place. Leaves out what is smaller than a coin
  const under = ({ a, I, sc, org, y }) => { const P = upward(new Int16Array(a.buffer), I, 6, 1e9, 4e-4 / sc / sc); for (let i = 0; i < P.length; i += 3) { const x = P[i] * sc + org[0]; P[i] = -P[i + 2] * sc - org[2]; P[i + 1] = P[i + 1] * sc + org[1] + y; P[i + 2] = x; } return { P }; };
// Decode directly into bytes. Older phones only need a small temporary
// binary string, even for the multi-megabyte landscape pack.
function packBytes(text) {
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(text);
  const data = text.replace(/[\t\n\f\r ]+/g, '');
  const size = 65536; // whole groups of four base64 characters
  const out = new Uint8Array(Math.floor(data.replace(/=+$/, '').length * 3 / 4));
  let offset = 0;
  for (let start = 0; start < data.length; start += size) {
    const part = data.slice(start, start + size);
    if (start + size < data.length && part.includes('=')) throw Error('Invalid pack padding');
    const bytes = atob(part);
    for (let i = 0; i < bytes.length; i++) out[offset++] = bytes.charCodeAt(i);
  }
  return out;
}
  // ---- shared/unpack.js: opens the packed pictures and pieces of stone. Runs in a page and in a worker, so it must not touch window or document.
  async function inflate(t) {
    const a = packBytes(t);
    return new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  }
  const img = (b64) => createImageBitmap(new Blob([packBytes(b64)]), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  // whole numbers kept as differences, their four bytes in four rows
  function indices(z, o, n) { const I = new Uint32Array(n); let p = 0; for (let i = 0; i < n; i++) { p = (p + (z[o + i] | z[o + n + i] << 8 | z[o + 2 * n + i] << 16 | z[o + 3 * n + i] << 24)) | 0; I[i] = p; } return I; }
  const AT = [...'aaaaaaaabbbbccccaaaaccccbbbb'].map((q, k, all) => ['abc'.indexOf(q), all.slice(0, k).filter((w) => w === q).length]); // which of the three buffers each of the 28 bytes goes to
  // a piece of n corners and ni indices: a = place, layer, picture; b = directions; c = tint and sun (tracedGeometry in shared/traced-light.js)
  // Read delta-coded byte planes straight into the final geometry. Holding a
  // second expanded copy of each piece is costly when workers finish together.
  async function unpackPiece(text, n, ni) {
    const b = [new Uint8Array(n * 12), new Uint8Array(n * 8), new Uint8Array(n * 8)];
    const I = new Uint32Array(ni);
    const reader = new Blob([packBytes(text)]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
    let plane = n ? 0 : 28, row = 0, delta = 0;
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        for (let j = 0; j < value.length;) {
          const vertices = plane < 28, count = vertices ? n : ni;
          if (plane >= 32 || !count) throw Error('Oversized geometry piece');
          const end = Math.min(value.length, j + count - row);
          if (vertices) {
            const [which, channel] = AT[plane], out = b[which], stride = which ? 8 : 12;
            for (; j < end; j++, row++) {
              delta = (delta + value[j]) & 255;
              out[row * stride + channel] = delta;
            }
          } else {
            const shift = (plane - 28) * 8;
            for (; j < end; j++, row++) I[row] |= value[j] << shift;
          }
          if (row === count) { plane++; row = delta = 0; }
        }
      }
    } catch (error) {
      await reader.cancel().catch(() => {});
      throw error;
    } finally { reader.releaseLock(); }
    if (plane !== (ni ? 32 : 28)) throw Error('Incomplete geometry piece');
    for (let j = 1; j < ni; j++) I[j] += I[j - 1];
    return { a: b[0], b: b[1], c: b[2], I };
  }
  // A single-use file lives only as long as its consumer. Only the six
  // neighbouring pieces in each half pack need to share decoded text.
  const texts = new Map();
  async function readStreet(url, preload = false) {
    const ctl = new AbortController();
    const timer = setTimeout(() => { console.warn('file given up after 180 s', url); ctl.abort(); }, 180000);
    try {
      const response = await fetch(url, { signal: ctl.signal });
      if (!response.ok) throw Error(url + ' ' + response.status);
      if (!preload) return await response.text();
      // Populate the HTTP cache without retaining another 26 MiB of text.
      if (!response.body) return;
      const reader = response.body.getReader();
      try {
        while (!(await reader.read()).done) { /* discard after each chunk */ }
      } finally { reader.releaseLock(); }
    } finally { clearTimeout(timer); }
  }
  function get(url) {
    if (!/\/half\d+\.txt/.test(url)) return readStreet(url);
    if (!texts.has(url)) {
      const job = readStreet(url);
      texts.set(url, job);
      job.then(() => setTimeout(() => texts.delete(url), 15000), () => texts.delete(url));
    }
    return texts.get(url);
  }
  const jobs = {
    async piece({ url, line, text, n, ni }) { return unpackPiece(text || (await get(url)).split('\n')[line], n, ni); },
    async person({ url, W, half }) {
      const t = await get(url), k = t.indexOf('\n'), m = JSON.parse(t.slice(0, k)), { nv, nf, idx } = m, keep = [], clips = []; { let o = 0; for (const [q, c] of m.clips) { const st = half && q !== 'talk' ? 2 : 1; for (let i = 0; i < c; i += st) keep.push(o + i); clips.push([q, Math.ceil(c / st)]); o += c; } }
      const z = await inflate(t.slice(k + 1)), N = nv * nf, H = Math.ceil(nv * keep.length / W), all = new Int16Array(N * 4), P = new Int16Array(W * H * 4);
      for (let a = 0; a < 4; a++) { const lo = a * 2 * N, hi = lo + N; for (let f = 0; f < nf; f++) for (let i = 0; i < nv; i++) { const q = f * nv + i, d = (z[lo + q] | z[hi + q] << 8) << 16 >> 16; all[q * 4 + a] = d + (f ? all[(q - nv) * 4 + a] : i ? all[(q - 1) * 4 + a] : 0); } } keep.forEach((f, i) => P.set(all.subarray(f * nv * 4, (f + 1) * nv * 4), i * nv * 4)); m.clips = clips;
      let o = N * 8; const A = z.slice(o, o += nv * 4), U = z.slice(o, o += nv * 4), I = idx.map((n) => { const q = indices(z, o, n); o += n * 4; return q; }); return { m, P, A, U, I, H };
    },
    async under(o) { return under(o); }, // what a foot stands on
    async raw({ text }) { return { z: await inflate(text) }; },
  };
  if (typeof document === 'undefined') { self.onmessage = async (e) => { const { id, job, a } = e.data; try { const r = await jobs[job](a), t = []; for (const v of Object.values(r)) (Array.isArray(v) ? v : [v]).forEach((q) => q && q.buffer && !t.includes(q.buffer) && t.push(q.buffer)); self.postMessage({ id, r }, t); } catch (x) { self.postMessage({ id, err: String(x) }); } }; return; }

  const self_ = document.currentScript.src, V = '?v=111', PIECES = '?v=112' /* the pieces */, phone = matchMedia('(pointer:coarse)').matches || /iPhone|iPad|Android/.test(navigator.userAgent), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  // ---- shared/traced-light.js: stones whose light was traced beforehand, drawn with the game's own standard material. Page only.
  // workers (many of them) that run the file's own jobs; pick(a, id) says which one, so that one packed file is always read by the same worker. Without workers the page does it.
  function workerPool(src, jobs, pick, many = 2) {
    const W = [], wait = new Map(); let n = 0, dead = false;
    const fail = () => { if (dead) return; dead = true; for (const q of wait.values()) jobs[q.job](q.a).then(q.ok, q.no); wait.clear(); };
    const start = () => { try { for (let i = 0; i < many; i++) { const w = new Worker(src); w.onerror = fail; w.onmessage = (e) => { const q = wait.get(e.data.id); if (!q) return; wait.delete(e.data.id); e.data.err ? jobs[q.job](q.a).then(q.ok, q.no) : q.ok(e.data.r); }; W.push(w); } } catch (e) { dead = true; } }; // apart from the jobs, or it would hold on to the text of the first one
    return (job, a) => {
      if (!W.length && !dead) start();
      return dead ? jobs[job](a) : new Promise((ok, no) => { const id = ++n; wait.set(id, { ok, no, job, a }); W[pick(a, id) % W.length].postMessage({ id, job, a }); });
    };
  }
  // the hours the light was traced for, by the sun's bearing -> uDayT, 0 to 1
  const AZ = [90, 95, 100, 106, 113, 121, 131, 143, 157, 173, 187, 203, 217, 229, 239, 247, 254, 260, 265, 270];
  function tracedHour(sun) { const z = (Math.atan2(sun[2], sun[0]) * 57.2958 + 360) % 360; let k = 0; while (k < 18 && AZ[k + 1] < z) k++; return Math.min(1, Math.max(0, (k + (z - AZ[k]) / (AZ[k + 1] - AZ[k])) / 19)); }
  // the copy in script is dropped once the graphics chip has it
  const freeOnUpload = (o) => { const drop = function () { this.array = new this.array.constructor(0); }; o.onUpload ? o.onUpload(drop) : (o.onUploadCallback = drop); };
  function tracedGeometry(THREE, a, b, c, index) { // a: Int16, b: Int8, c: Uint8, in the layout of unpackPiece
    const g = new THREE.BufferGeometry(), i16 = new THREE.InterleavedBuffer(a, 6), i8 = new THREE.InterleavedBuffer(b, 8), u8 = new THREE.InterleavedBuffer(c, 8), to = (n, buf, k, off, nm) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(buf, k, off, nm));
    to('position', i16, 3, 0, false); to('aL', i16, 1, 3, false); to('aUV', i16, 2, 4, false); to('normal', i8, 3, 0, true); to('aW0', i8, 1, 3, true); to('aG', i8, 4, 4, true); to('aT', u8, 4, 0, true); to('aS', u8, 4, 4, true);
    g.setIndex(new THREE.BufferAttribute(index, 1)); [i16, i8, u8, g.index].forEach(freeOnUpload); return g;
  }
  // replaces one line of a shader and says so when a new Three.js no longer has it
  const replacer = (sh, name) => (k, a, b) => { if (!sh[k].includes(a)) console.warn(name + ': no', a); sh[k] = sh[k].replace(a, () => b); };
  // puts the traced light into the standard material. irradiance: the shader line for sky and bounced sun; shade: an extra factor on the sun
  function tracedLight(C, rep, name, irradiance, shade = '') {
    let L = C.lights_fragment_begin.replace('lightFromStones(-vViewPosition, geometryNormal)', 'vec3(0.0)'); const far = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow('; if (!L.includes(far)) console.warn(name + ': no sun shadow');
    L = L.replace(far, `{ vec3 q = vDirectionalShadowCoord[ i ].xyz / vDirectionalShadowCoord[ i ].w; q = abs(q - 0.5); directLight.color *= mix(1.0, avSunIn, uLite * smoothstep(0.46, 0.5, max(q.x, q.y)))${shade}; }\n\t\t` + far); // past the shadow map the traced hours of sun take over
    rep('fragmentShader', '#include <lights_fragment_begin>', L);
    let M = C.lights_fragment_maps; if (!M.includes('irradiance = mix(irradiance, hemisphereLights[0].skyColor')) console.warn(name + ': no light volume');
    M = M.replace(/irradiance = mix\(irradiance, hemisphereLights\[0\][^\n]*\n/, `{ float on = lvU[3].x, k = clamp(1.0 + 1.25 * dot(vLean.xyz, normal - avN0), 0.35, 1.9) * avSoft;\n      ${irradiance} }\n`)
      .replace(/iblIrradiance \+= lvOn > 0\.0 \?[^\n]*\n?/, 'iblIrradiance += getIBLIrradiance(normalize(geometryNormal + (viewMatrix * vec4(0.0, 1.2, 0.0, 0.0)).xyz)) * avSky;\n')
      .replace('float open = mix(1.0, smoothstep(0.0, 0.75, lvSeen(reflect(-geometryViewDir, geometryNormal))), lvOn);', 'float open = smoothstep(0.0, 0.75, avSky);');
    rep('fragmentShader', '#include <lights_fragment_maps>', M);
  }
  // the sun shines through cloth from behind
  const sunThroughCloth = (rep) => rep('fragmentShader', '#include <lights_fragment_end>', `#include <lights_fragment_end>
  #if NUM_DIR_LIGHTS > 0
  if (avCloth) reflectedLight.directDiffuse += diffuseColor.rgb * directionalLights[0].color * max(-dot(avN0, directionalLights[0].direction), 0.0) * avSunIn * 0.13 * (0.7 + 0.6 * avD.g);
  #endif`);
  const pool = workerPool(self_, jobs, (a, id) => a.line != null ? (/half/.test(a.url) ? 0 : 1) : id), unpack = (job, a) => pool(job, a.url ? { ...a, url: new URL(a.url, document.baseURI).href } : a);

  const A = window.__avenue = { on: false, off: false, stats: {} }, YB = 732.2, XB = 866.5, ZB = 164.5, END = 803.4;
  let G = null, H = [], list = [], order = [], root = null, THREE = null, mat = null, tri = 0;
  const U = { uBreeze: { value: 0 }, uMapD: { value: null }, uMapN: { value: null }, uDayT: { value: 0.5 }, uLite: { value: 0 }, uSkin: { value: null }, uSkinA: { value: null } };

  // ---- the ground: baked height grids of the new stones
  const bend = (s) => { if (!G) return 0; const f = clamp((s + 100) / 2, 0, G.bend.length - 1.001), i = f | 0; return mix(G.bend[i], G.bend[i + 1], f - i); };
  const floorAt = (s) => { const T = G.treads; if (s < T[0][0]) return 636; let a = 0, b = T.length - 1; while (a < b) { const m = (a + b + 1) >> 1; T[m][0] <= s ? a = m : b = m - 1; } const t = T[a]; return t[2] + (t[3] - t[2]) * clamp((s - t[0]) / (t[1] - t[0]), 0, 1); };
  const grid = (k, x, s) => { const g = H[k], i = Math.floor((x - g.x) / g.z), j = Math.floor((s - g.s) / g.z); if (i < 0 || j < 0 || i >= g.w || j >= g.h) return null; const v = g.a[j * g.w + i]; return v === 32767 ? null : 600 + v / 200; };
  // the stairs over Robinson's Arch (street metres, before the bend)
  const XW = 7.45, SC = 596.4, A0 = SC + 12, A1 = SC + 27.2, F0 = A0 - 35, XR = XW - 12.7, XL = XR - 9.6, GA = SC + 15, GB = SC + 24.2, YS = 715.2, DK = YS + 15.5;
  // what stands at a place: undefined = not ours, else [height, blocked]
  function at(x, s, lev) {
    if (s < -62.9 || s > END) return; x -= bend(s);
    if (s < -3.5) { if (Math.abs(x) > 34.9) return; const h = grid(2, x, s); if (h === null) return [636, true]; return h < 633.15 ? [633.15, true] : [Math.min(h, 636.05), h > 636.3]; }
    const ax = Math.abs(x);
    if (s < 560) {
      const open = s < (x < 0 ? 17.5 : 19.6) || s > 524.7 && s < 538.3 || x < 0 && s > 173.2 && s < 177.8 || x > 0 && s > 353.9 && s < 365.1;
      if (ax > (open ? 4.5 : 17.6)) return; const f = floorAt(s), h = ax < 5.3 ? grid(0, x, s) : null; if (h === null || !open && ax > 3.88) return [f, true];
      if (G.podium && x > G.podium[0] && x < G.podium[1] && s > G.podium[2] && s < G.podium[3]) return [h, false]; return h > f + 0.42 ? [f, h - f] : [h, false];
    }
    if (x < -21.5) return; const up = lev > YS + 7;
    if (x > XL && x < XR && s > F0 && s < A1) { const top = s < A0 ? YS + Math.min(DK - YS, 0.2 * (1 + Math.floor((s - F0) / 35 * 77))) : DK; return [top, x < XL + 0.45 || x > XR - 0.3 && s < A0 || s > A1 - 0.45]; }
    if (up && x >= XR && x < XW && s > A0 && s < A1) return [Math.min(YB, DK + 0.2 * Math.floor((x - XR) / 12.7 * 8 + 0.02)), s < A0 + 0.35 || s > A1 - 0.4];
    if (s > SC && x >= XW - 0.02 && x < 9.55) return up ? [YB, s < GA || s > GB] : [YS, true];
    if (x > (s > 589.7 ? 7.5 : 4.6)) return; const h = grid(1, x, s); return h === null ? [YS, true] : h > YS + 0.45 ? [YS, h - YS] : [h, false];
  }
  A.height = (X, Z, lev) => { if (!A.on || X < -930 || X > -62 || Z < -200 || Z > -129) return; const q = at(Z + ZB, X + XB, lev === undefined ? -1e9 : lev + YB); return q && q[0] - YB; };
  const D4 = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
  // The east-side pool lamps in placeLamps() also exist in the packed city.
  // Their flames are drawn separately. Preserve the posts when cutting out
  // the old pavement, and give the new walking surface matching obstacles.
  const poolPosts = [-186, -168, -150, -132];
  function postTriangle(P, o) {
    if (Math.abs(P[o] + 876) > .36) return false;
    const z = poolPosts.find(q => Math.abs(q - P[o + 2]) <= .36);
    if (z === undefined) return false;
    for (let j = o; j < o + 9; j += 3) {
      if (Math.abs(P[j] + 876) > .36 || Math.abs(P[j + 2] - z) > .36 ||
          P[j + 1] < -96.5 || P[j + 1] > -93.8) return false;
    }
    return true;
  }
  A.valid = (X, Z, y, m = 0.31) => { if (!A.on || X < -930 || X > -62 || Z < -200 || Z > -129) return; m = Math.min(m, 0.45); let mine = false;
    if (Math.abs(X + 876) < .17 + m && y < -94 && poolPosts.some(z => Math.abs(Z - z) < .17 + m)) return false;
    for (const [a, b] of D4) { const q = at(Z + ZB + a * m, X + XB + b * m, y + YB); if (!q) { if (!a && !b) return; continue; } if (!a && !b) mine = true; const h = q[0] - YB; if (q[1] === true || q[1] && h + q[1] > y + 0.08) return false; if (!a && !b && h > y + 0.9) return false; }
    if (m > 0.2) for (const p of extras) if (p.near && Math.abs(p.x - X) < 0.36 && Math.abs(p.z - Z) < 0.36) return false;
    return mine || undefined; };

  // ---- the older street is cut out of the city mesh: convex pieces of ground, seen from above
  let holes = null;
  function makeHoles() { const h = [], R = 17.62, q = (X0, X1, a0, a1, b0, b1, y = -1e9) => h.push({ p: [[X0, a0 - ZB], [X1, a1 - ZB], [X1, b1 - ZB], [X0, b0 - ZB]], y });
    q(-929.6, -870, -35, -35, 35, 35);
    const strip = (X0, X1, lo, hi) => { for (let X = X0; X < X1 - 0.01;) { const N = Math.min(X1, X + 9), a = bend(X + XB), b = bend(N + XB); q(X, N, a + lo, b + lo, a + hi, b + hi); X = N; } };
    strip(-870, -849, -4.52, 4.52); strip(-849, -700.5, -R, R); strip(-700.5, -693.2, -9.75, R); strip(-693.2, -688.8, -4.52, R); strip(-688.8, -681.5, -9.75, R); strip(-681.5, -512.5, -R, R); strip(-512.5, -501.5, -R, 4.52); strip(-501.5, -320, -R, R);
    q(-320, -276.65, -R, -R, R, R); q(-276.65, -270.02, -R, -R, 9.5, 9.5); q(-270.02, -62, -R, -R, 11.55, 11.55); q(-270.3, -269.95, 9.4, 9.4, 55.3, 55.3, -10.9);
    for (const o of h) { const p = o.p; o.x0 = Math.min(...p.map((v) => v[0])); o.x1 = Math.max(...p.map((v) => v[0])); o.z0 = Math.min(...p.map((v) => v[1])); o.z1 = Math.max(...p.map((v) => v[1]));
      o.e = p.map((a, i) => { const b = p[(i + 1) % 4], nx = b[1] - a[1], nz = a[0] - b[0], l = Math.hypot(nx, nz); return [nx / l, nz / l, -(nx * a[0] + nz * a[1]) / l]; }); } // outside = positive
    holes = h; }
  A.touches = (x0, z0, x1, z1) => x1 > -930 && x0 < -61 && z1 > -200 && z0 < -108;
  function cutTri(T, out) { // T: three corners as arrays with x, y, z first; pushes what is left of it, false when nothing changes
    const x0 = Math.min(T[0][0], T[1][0], T[2][0]), x1 = Math.max(T[0][0], T[1][0], T[2][0]), z0 = Math.min(T[0][2], T[1][2], T[2][2]), z1 = Math.max(T[0][2], T[1][2], T[2][2]), top = Math.max(T[0][1], T[1][1], T[2][1]); let polys = [T], hit = false;
    for (const o of holes) { if (x1 <= o.x0 || x0 >= o.x1 || z1 <= o.z0 || z0 >= o.z1 || top < o.y) continue; const next = [];
      for (const P of polys) { let inn = P; const outs = [];
        for (const [a, b, c] of o.e) { const d = inn.map((v) => a * v[0] + b * v[2] + c); if (d.every((q) => q >= -1e-4)) { outs.length = 0; inn = null; break; } if (d.every((q) => q <= 1e-4)) continue; const I = [], O = [];
          for (let i = 0; i < inn.length; i++) { const j = (i + 1) % inn.length, u = inn[i], w = inn[j]; (d[i] > 0 ? O : I).push(u); if (d[i] > 0 !== d[j] > 0) { const t = d[i] / (d[i] - d[j]), m = u.map((v, k) => v + (w[k] - v) * t); I.push(m); O.push(m); } }
          if (O.length > 2) outs.push(O); inn = I; if (inn.length < 3) { inn = null; break; } }
        if (inn === null && !outs.length) next.push(P); else { hit = true; next.push(...outs); } }
      polys = next; if (!polys.length) break; }
    if (!hit) return false; for (const P of polys) for (let i = 1; i + 1 < P.length; i++) out.push(P[0], P[i], P[i + 1]); return true; }
  // buckets of three_engine.js: { pos, norm, uv, col } as plain arrays
  A.cut = (buckets) => { if (!A.on) return; for (const b of buckets.values()) { const n = b.pos.length / 9; let O = null; const add = (v) => { O.pos.push(v[0], v[1], v[2]); O.norm.push(v[3], v[4], v[5]); O.uv.push(v[6], v[7]); O.col.push(v[8], v[9], v[10]); }, vert = (i) => [b.pos[i * 3], b.pos[i * 3 + 1], b.pos[i * 3 + 2], b.norm[i * 3], b.norm[i * 3 + 1], b.norm[i * 3 + 2], b.uv[i * 2], b.uv[i * 2 + 1], b.col[i * 3], b.col[i * 3 + 1], b.col[i * 3 + 2]];
      const copy = (k) => { for (let i = k * 3; i < k * 3 + 3; i++) add(vert(i)); };
      for (let k = 0; k < n; k++) { const o = k * 9, p = b.pos; if (Math.max(p[o], p[o + 3], p[o + 6]) < -929.6 || Math.min(p[o], p[o + 3], p[o + 6]) > -62 || Math.max(p[o + 2], p[o + 5], p[o + 8]) < -188.3 || Math.min(p[o + 2], p[o + 5], p[o + 8]) > -109.2) { if (O) copy(k); continue; }
        if (postTriangle(p, o)) { if (O) copy(k); continue; }
        const left = [], T = [vert(k * 3), vert(k * 3 + 1), vert(k * 3 + 2)]; if (!cutTri(T, left)) { if (O) copy(k); continue; }
        if (!O) { O = { pos: b.pos.slice(0, o), norm: b.norm.slice(0, o), uv: b.uv.slice(0, k * 6), col: b.col.slice(0, o) }; } left.forEach(add); }
      if (O) Object.assign(b, O); } };
  A.inHole = (X, Z, pad = 0) => A.on && holes.some((o) => o.y < -1e8 && X > o.x0 - pad && X < o.x1 + pad && o.e.every(([a, b, c]) => a * X + b * Z + c < pad));
  // the light far city of the phones: faces whose middle lies in the street are left out
  A.farGone = (F, S) => { if (!A.on) return null; if (A.gone) return A.gone; const g = A.gone = new Uint8Array(F.V / 3), P = F.pos; for (let t = 0; t < g.length; t++) { const o = t * 12, X = (P[o] + P[o + 4] + P[o + 8]) / 3 * S[0], Z = (P[o + 2] + P[o + 6] + P[o + 10]) / 3 * S[2]; if (A.inHole(X, Z, 0.5)) g[t] = 1; } return g; };

  // ---- one material for all stones, cloth and leaves: the game's own standard material with our texture layers and traced light
  const HEAD = `
  uniform highp sampler2DArray uMapD, uMapN; uniform float uDayT, uLite;
  varying vec3 vWp; centroid varying vec4 vTint, vSuns, vLean; varying vec2 vTx; centroid varying float vW0; flat varying float vLay; // centroid: a sliver of stone must not take colour from beyond its edge
  vec3 avN0, avMap; float avSky, avSoft;`;
  // This pool is a single 49 by 66 metre plane with unit UVs, unlike the
  // tiled city basins. Keep their material and normal texture unmodified.
  function poolWater(base) {
    const m = base.clone();
    m.customProgramCacheKey = () => 'siloam-water';
    m.onBeforeCompile = (sh, renderer) => {
      base.onBeforeCompile(sh, renderer);
      sh.vertexShader = 'varying vec2 vBasin;\n' + sh.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n vBasin = uv * vec2(49.0, 66.0);');
      // Three expands includes after onBeforeCompile. Insert the two
      // crosswind ripples at the include itself, in metres per texture tile.
      sh.fragmentShader = 'varying vec2 vBasin;\n' + sh.fragmentShader
        .replace('#include <normal_fragment_maps>', `
          vec2 rippleUV = vBasin * 0.095;
          vec2 ripple = texture2D(normalMap, rippleUV + vec2(0.009,0.016) * uWaterT).xy * 2.0 - 1.0;
          vec2 crosswave = texture2D(normalMap, rippleUV.yx * 1.83 + vec2(-0.022,0.011) * uWaterT).yx * 2.0 - 1.0;
          vec2 slope = ripple + 0.48 * crosswave;
          normal = normalize(tbn * vec3(slope * normalScale, 1.0));
        `)
        .replace('gl_FragColor.rgb *= uWaterK;', `
          vec2 bank = min(vBasin, vec2(49.0,66.0) - vBasin);
          float depth = smoothstep(0.0, 6.5, min(bank.x,bank.y) + 0.5 * slope.x);
          float shimmer = smoothstep(0.13,0.32,dot(ripple,crosswave));
          gl_FragColor.rgb *= mix(vec3(0.98,1.12,0.96), vec3(0.46,0.83,0.89),depth);
          gl_FragColor.rgb += vec3(0.12,0.16,0.11) * (1.0-depth) * (0.25 + shimmer) * uWaterK;
          gl_FragColor.rgb *= uWaterK;
        `)
        .replace('0.34 + 0.6 * fres','0.34 + 0.28 * depth + 0.6 * fres');
    };
    return m;
  }

  function streetMat() {
    const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, side: THREE.FrontSide }), C = THREE.ShaderChunk;
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U); const rep = replacer(sh, 'street material');
      rep('vertexShader', '#include <common>', `#include <common>
  uniform float uBreeze;
  attribute float aL, aW0; attribute vec4 aT, aS, aG; attribute vec2 aUV;
  varying vec3 vWp; centroid varying vec4 vTint, vSuns, vLean; varying vec2 vTx; centroid varying float vW0; flat varying float vLay;`);
      rep('vertexShader', '#include <begin_vertex>', `#include <begin_vertex>
  vLay = mod(aL, 16.0); vTx = aUV / (aL > 15.5 ? 200.0 : 1500.0); vTint = vec4(pow(aT.rgb, vec3(2.2)), aT.a); vSuns = aS * aS; vW0 = aW0; vLean = vec4(normalMatrix * aG.xyz, aG.w); vLean.xyz *= length(aG.xyz) / max(length(vLean.xyz), 1e-4); vWp = (modelMatrix * vec4(position, 1.0)).xyz;
  // Hanging fabric only. Leave the seam pinned, displace the loose hem
  // by at most four centimetres in world space, independent of cell scale.
  if (vLay == 9.0 && uBreeze > 0.0) {
    float hem = smoothstep(0.0, 0.52, vTx.y);
    float phase = 1.6 * uBreeze + dot(vWp.xz,vec2(0.83,0.41));
    float sway = hem * (0.029 * sin(phase) + 0.009 * sin(2.3 * phase + vWp.y));
    transformed.x += sway / length(modelMatrix[0].xyz);
    vWp.z += sway;
  }`);
      rep('fragmentShader', '#include <common>', '#include <common>' + HEAD);
      rep('fragmentShader', '#include <map_fragment>', `
  float LY = floor(vLay + 0.5); vec4 avD = texture(uMapD, vec3(vTx, LY)); avMap = texture(uMapN, vec3(vTx, LY)).xyz;
  float avBig = texture(uMapD, vec3(vWp.xz * 0.021 + vWp.y * 0.017, 3.0)).g;
  diffuseColor.rgb *= min(vTint.rgb * pow(avD.rgb, vec3(2.2)) * 2.2 * (0.72 + 1.12 * pow(avBig, 1.5)), vec3(0.88)); avSky = vTint.a; avSoft = mix(0.55, 1.0, smoothstep(0.1, 0.5, avD.g));
  // Damp limestone at the pool, drying above the waterline and broken
  // by the existing mineral texture. No additional texture lookup.
  float damp = 0.0;
  if (LY == 0.0 && vWp.y < -95.8) {
    vec2 edge = abs(vWp.xz - vec2(-903.0,-164.5)) - vec2(24.5,33.0);
    float above = vWp.y + 98.48;
    damp = (1.0 - smoothstep(0.0, 1.6, max(edge.x,edge.y) + avD.r * 0.5))
         * (1.0 - smoothstep(1.5, 2.65, above + 0.5 * (avBig - 0.5)));
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.51,0.62,0.56), damp);
  }
  bool avCloth = LY == 5.0 || LY == 9.0;`);
      rep('fragmentShader', '#include <roughnessmap_fragment>', 'float roughnessFactor = roughness * clamp(avMap.z, 0.3, 1.0) * (LY == 0.0 ? 0.72 : 1.0) * (1.0 - 0.55 * damp);');
      rep('fragmentShader', '#include <normal_fragment_maps>', `avN0 = normal; {
    vec3 P = -vViewPosition, d1 = dFdx(P), d2 = dFdy(P); vec2 u1 = dFdx(vTx), u2 = dFdy(vTx); vec3 q1 = cross(d2, normal), q2 = cross(normal, d1), Tg = q1 * u1.x + q2 * u2.x, Bt = q1 * u1.y + q2 * u2.y;
    float iv = inversesqrt(max(max(dot(Tg, Tg), dot(Bt, Bt)), 1e-20)); vec2 t = avMap.xy * 2.0 - 1.0; normal = normalize(Tg * iv * t.x * 1.25 + Bt * iv * t.y * 1.25 + normal); }
  float avSunIn = smoothstep(vW0 - 0.03, vW0 + 0.03, uDayT) * (1.0 - smoothstep(vLean.w - 0.03, vLean.w + 0.03, uDayT));`);
      tracedLight(C, rep, 'street material', `irradiance = (hemisphereLights[0].skyColor * mix(vec3(1.6), lvU[3].yzw, on) * avSky + lvU[2].rgb * vec3(1.0, 0.86, 0.68) * 1.15 * dot(vSuns, lvU[1]) * on) * k;`);
      sunThroughCloth(rep);
    };
    m.customProgramCacheKey = () => 'avenue'; return m;
  }

  // dark ground and masonry close behind the stones, so no sky shows through the joints
  function backing() {
    const P = [], I = [], quad = (a, b, c, d) => { const n = P.length / 3; P.push(...a, ...b, ...c, ...d); I.push(n, n + 1, n + 2, n, n + 2, n + 3); }, v = (x, s, y) => [x + bend(s), y, -s], T = G.treads;
    const rows = T.filter((t) => t[1] > 17); for (const t of rows) for (const n = Math.max(1, Math.ceil((t[1] - t[0]) / 6)), st = { i: 0 }; st.i < n; st.i++) { const a = Math.max(17, t[0] + (t[1] - t[0]) * st.i / n + (st.i ? 0 : 0.12)), b = Math.min(END, t[0] + (t[1] - t[0]) * (st.i + 1) / n + 0.4), w = a > 546 ? 4.4 : 9; if (b <= a) continue; const e = Math.min(b, t[1] - 0.01), y = floorAt(a) - 0.16, z = floorAt(e) - 0.16; quad(v(-w, a, y), v(w, a, y), v(w, b, z), v(-w, b, z)); if (P.last !== undefined) quad(v(-w, a, P.last - 0.1), v(w, a, P.last - 0.1), v(w, a, y), v(-w, a, y)); P.last = z; }
    const x = 9.9; quad([x, 700, -SC - 0.4], [x, 700, -END], [x, 731.9, -END], [x, 731.9, -SC - 0.4]); quad([9.6, 700, -SC - 0.45], [30, 700, -SC - 0.45], [30, 731.9, -SC - 0.45], [9.6, 731.9, -SC - 0.45]); // inside the Temple Mount's wall
    const m = 3.05, c = YS + 7.85, q = 6.75, a0 = A0 + 0.35, a1 = A1 - 0.35; for (let i = 0; i < 20; i++) { const e = Math.PI * i / 20, f = Math.PI * (i + 1) / 20, u = (t) => [m + Math.cos(t) * q, c + Math.sin(t) * q]; const [p0, h0] = u(e), [p1, h1] = u(f); quad([p0, h0, -a0], [p1, h1, -a0], [p1, h1, -a1], [p0, h0, -a1]); } // in the arch
    for (const s0 of [A0 + 0.3, A1 - 0.3]) for (let i = 0; i < 16; i++) { const e = (i) => { const x = -3.3 + 12.7 * i / 16; return [x, c + Math.sqrt(Math.max(0, q * q - (x - m) ** 2)), DK + (YB - DK) * i / 16 + 0.75]; }, [p0, h0, t0] = e(i), [p1, h1, t1] = e(i + 1); quad([p0, h0, -s0], [p1, h1, -s0], [p1, t1, -s0], [p0, t0, -s0]); } // and its two faces
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    const k = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x33291e, roughness: 1, side: THREE.DoubleSide })); k.name = 'street backing'; k.matrixAutoUpdate = false; root.add(k); k.updateMatrixWorld(true);
    // a low retaining wall where the old market square meets the pool's pavement and the first steps
    const Q = [], N = [], C = [], W = [], side = (x0, s0, x1, s1, nx, nz) => { const L = Math.hypot(x1 - x0, s1 - s0), n = Math.ceil(L), pt = (i) => { const x = x0 + (x1 - x0) * i / n, s = s0 + (s1 - s0) * i / n, X = s - XB, Z = x - ZB; return [X, Z, height(X + nz * -0.06, Z - nx * 0.06), L * i / n]; }; for (let i = 0; i < n; i++) { const a = pt(i), b = pt(i + 1), v = [[a, -97.2], [b, -97.2], [b, b[2]], [a, -97.2], [b, b[2]], [a, a[2]]]; for (const [c, y] of v) { Q.push(c[0], y, c[1]); N.push(nz, 0, nx); C.push(0.86, 0.8, 0.68); W.push(c[3] / 2.2, y / 2.2); } } };
    for (const o of [-1, 1]) { side(o * 35, -3.5, o * 4.52, -3.5, 0, -1); side(o * 4.52, -3.5, o * 4.52, 17.6, -o, 0); }
    for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const X = -877 + i * 8.6, Z = -ZB - 35 + j * 70; Q.push(X, -96.31, Z); N.push(0, 1, 0); C.push(0.86, 0.8, 0.68); W.push(X / 2.2, Z / 2.2); }
    const w = new THREE.BufferGeometry(); w.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); w.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); w.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); w.setAttribute('uv', new THREE.Float32BufferAttribute(W, 2));
    const e = window.__matLib.get(2).clone(); e.side = THREE.DoubleSide; e.onBeforeCompile = window.__matLib.get(2).onBeforeCompile; e.customProgramCacheKey = window.__matLib.get(2).customProgramCacheKey; A.wall = new THREE.Mesh(w, e); A.wall.receiveShadow = true; A.wall.name = 'square edge'; A.wall.visible = false; window.__scene.add(A.wall);
  }

  // ---- pieces of the street, streamed by distance; the middle version also stands in for the full one in every shadow
  const eng = () => window.__threeEng;
  async function piece(c, l, text) {
    const q = c.l[l], src = text ? { text } : l ? { url: `street/half${c.i / 6 | 0}.txt${PIECES}`, line: c.i % 6 } : { url: `street/c${c.i}.txt${PIECES}`, line: 0 }, { a, b, c: tints, I } = await unpack('piece', { ...src, n: q.n, ni: q.i });
    if (l === 0) unpack('under', { a, I, sc: c.sc, org: c.org, y: -YB }).then((r) => { if (c.m[0]) window.__ground.skin('street ' + c.i, { x: -XB, z: -ZB, own: true }).add(r.P); }).catch((e) => console.warn('street ground', e));
    const g = tracedGeometry(THREE, new Int16Array(a.buffer), new Int8Array(b.buffer), tints, q.n < 65536 ? new Uint16Array(I) : I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), c.r / c.sc); g.boundingBox = null;
    const m = new THREE.Mesh(g, mat); m.position.fromArray(c.org); m.scale.setScalar(c.sc); m.matrixAutoUpdate = false; m.updateMatrix(); m.visible = false; m.receiveShadow = true; m.castShadow = l === 1; m.userData.wet0 = null;
    const n = q.i; m.onBeforeRender = (R, S, cam) => { const main = cam === eng().camera, show = l === 0 ? main : l === c.show || l === 1 && c.show === 0 && !main; g.drawRange.count = show ? Infinity : 0; if (show && main) tri += n / 3; }; m.onBeforeShadow = () => { g.drawRange.count = Infinity; };
    root.add(m); m.updateMatrixWorld(true); return m;
  }
  function want(c, l, text) { if (c.m[l] || c.busy[l]) return c.busy[l]; return c.busy[l] = piece(c, l, text).then((m) => { c.m[l] = m; c.busy[l] = null; eng().renderer.shadowMap.needsUpdate = true; }).catch((e) => { console.warn('street', e); setTimeout(() => { c.busy[l] = null; }, 4000); }); }
  const drop = (c, l) => { const m = c.m[l]; if (!m) return; root.remove(m); m.geometry.dispose(); c.m[l] = null; if (l === 0) window.__ground.remove('street ' + c.i); };
  const away = (c, x, z) => { const dx = Math.max(c.box[0][0] - x, 0, x - c.box[1][0]), dz = Math.max(c.box[0][2] - z, 0, z - c.box[1][2]); return Math.hypot(dx, dz); };
  function stream(X, Z, all) {
    const d = window.__detail ?? (phone ? 0.6 : 1), RM = phone ? 250 : 500, R0 = phone ? 3 + 10 * d : 12 + 22 * d, R1 = phone ? 18 + 36 * d : 60 + 60 * d, x = Z + ZB, z = -(X + XB); let ok = true;
    for (const c of list) c.d = away(c, x, z); order.sort((a, b) => a.d - b.d); let asks = window.__arriving ? -30 : 0; A.wait = false; // the nearest first; the middle level is kept far ahead of the player
    for (const c of order) { const q = c.d, keep = c.w === 0 ? 3 : 0, w = c.w = q < R0 + keep ? 0 : q < R1 + (c.w <= 1 ? 6 : 0) ? 1 : 2;
      if (asks < 6 && q < RM && !c.m[1] && !c.busy[1]) { asks++; want(c, 1); } if (asks < 6 && q < R0 + 40 && !c.m[0] && !c.busy[0]) { asks++; want(c, 0); } if (q < Math.min(300, RM) && !c.m[1] || q < R0 + 40 && !c.m[0]) A.wait = true; let s = 2; for (const l of [w, 1, 2]) if (c.m[l]) { s = l; break; }
      if (w === 0 && !c.m[0]) ok = false; c.show = s; c.m.forEach((m, i) => { if (m) { m.visible = i === s || i === 1 && s === 0; m.castShadow = i === 1; } });
      if (q > R0 + 60) drop(c, 0); if (q > RM + 100) drop(c, 1); }
    return ok;
  }

  // ---- textures: ten kinds of surface in two arrays, the same ones as in baked.js
  let surf = null; const textures = () => surf ||= loadTextures().catch((e) => { surf = null; throw e; }); // once, also for towns that lay their own stones (stone-town-page.js)
  A.surfaces = () => { THREE = window.THREE; return textures().then(() => U); };
  async function loadTextures() {
    const R = eng().renderer, url = (phone ? 'street/tex5.txt' : 'street/tex.txt') + V;
    const K = window.__baked.kit; await K.textures(); U.uMapD.value = K.U.uMapD.value; U.uMapN.value = K.U.uMapN.value; const L = (await get(url)).split('\n');
    const one = async (b64, s) => { const b = await img(b64), c = document.createElement('canvas'); c.width = c.height = Math.min(b.width, s); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); b.close(); const x = new THREE.CanvasTexture(c); x.flipY = false; x.anisotropy = 4; R.initTexture(x); return x; };
    U.uSkin.value = await one(L[20], phone ? 1024 : 2048); U.uSkinA.value = await one(L[21], phone ? 512 : 1024);
  }

  // ---- people: walks and cloth computed ahead of time, played back from textures; many share one draw
  const AW = 4096, F = 20, MAX = 90, kinds = {}, extras = []; let taken = [];
  const PV = `precision highp isampler2D; uniform isampler2D uAnim; uniform int uNV; attribute vec4 aA, iP, iQ, iR, iT1, iT2; attribute vec2 aU;
  ivec4 avAt(int f) { int i = f * uNV + gl_VertexID; return texelFetch(uAnim, ivec2(i % ${AW}, i / ${AW}), 0); }
  vec3 avOct(int w) { vec2 e = vec2(float(w & 255), float((w >> 8) & 255)) / 127.5 - 1.0; vec3 n = vec3(e, 1.0 - abs(e.x) - abs(e.y)); if (n.z < 0.0) n.xy = (1.0 - abs(n.yx)) * vec2(n.x >= 0.0 ? 1.0 : -1.0, n.y >= 0.0 ? 1.0 : -1.0); return normalize(n); }
  void avClip(vec3 q, out vec3 p, out vec3 n) { float f = mod(q.x, q.z), a = floor(f), t = f - a; int s = int(q.y + 0.5), l = int(q.z + 0.5), i = int(a); ivec4 A = avAt(s + i % l), B = avAt(s + (i + 1) % l); p = mix(vec3(A.xyz), vec3(B.xyz), t) / 16000.0; n = mix(avOct(A.w), avOct(B.w), t); }
  vec3 avP, avNn; float avY; void avPose() { vec3 p, n; avClip(iQ.xyz, p, n); if (iR.w > 0.001) { vec3 p2, n2; avClip(iR.xyz, p2, n2); p = mix(p, p2, iR.w); n = mix(n, n2, iR.w); } float c = cos(iP.w), s = sin(iP.w); mat3 M = mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); avY = p.y; avP = M * p * iQ.w + iP.xyz; avNn = M * normalize(n); }
  `;
  async function person(name) {
    const d = await unpack('person', { url: `street/${name}.txt${V}`, W: AW, half: phone }), m = d.m, R = eng().renderer, tx = new THREE.DataTexture(d.P, AW, d.H, THREE.RGBAIntegerFormat, THREE.ShortType);
    tx.internalFormat = 'RGBA16I'; tx.minFilter = tx.magFilter = THREE.NearestFilter; tx.generateMipmaps = false; tx.unpackAlignment = 8; tx.needsUpdate = true; R.initTexture(tx); tx.image.data = null;
    const own = { uAnim: { value: tx }, uNV: { value: m.nv } }, mt = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, side: THREE.DoubleSide }), dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
    mt.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, own, U); const rep = (k, a, b) => { if (!sh[k].includes(a)) console.warn('people: no', a); sh[k] = sh[k].replace(a, () => b); };
      rep('vertexShader', '#include <common>', '#include <common>\n' + PV + ' varying vec4 vA; varying vec2 vU; flat varying vec4 vT1, vT2; varying float vPy;');
      rep('vertexShader', '#include <beginnormal_vertex>', 'avPose(); vec3 objectNormal = avNn; vA = aA; vU = aU; vT1 = iT1; vT2 = iT2; vPy = avY;'); rep('vertexShader', '#include <begin_vertex>', 'vec3 transformed = avP;');
      rep('vertexShader', '#include <project_vertex>', `#include <project_vertex>
  if (aA.x > 0.5 && aA.x < 2.5 && (avY < 0.74 || aA.x > 1.5)) { vec4 e = mvPosition; e.z += avY < 0.8 ? (aA.x > 1.5 ? 0.07 : 0.035) : 0.018; vec4 q = projectionMatrix * e; gl_Position.z = q.z / q.w * gl_Position.w; }`);
      rep('fragmentShader', '#include <common>', '#include <common>\n uniform sampler2D uSkin, uSkinA; uniform highp sampler2DArray uMapD, uMapN; varying vec4 vA; varying vec2 vU; flat varying vec4 vT1, vT2; varying float vPy; float avK, avRo; vec3 avM;');
      rep('fragmentShader', '#include <map_fragment>', `avK = floor(vA.x + 0.5); avRo = 0.9; vec3 tex = pow(texture2D(uSkin, vU).rgb, vec3(2.2)), al; float ca = vA.z / 255.0; vec3 hair = vT2.w < 0.5 ? vec3(0.034, 0.023, 0.016) : vT2.w < 1.5 ? vec3(0.07, 0.042, 0.026) : vec3(0.27, 0.25, 0.22);
  if (avK == 0.0) { al = tex * vT1.w; avRo = 0.55; float b = vA.y / 255.0, hn = texture(uMapD, vec3(vU * vec2(26.0, 40.0), 8.0)).g; b *= 1.0 - smoothstep(0.62, 0.9, 1.0 - hn) * 0.3; b = smoothstep(0.3, 0.95, b); al = mix(al, hair * (0.7 + 1.6 * hn) + al * 0.07, b * 0.92); avRo = mix(avRo, 0.85, b); }
  else if (avK == 3.0) { if (texture2D(uSkinA, vU).r < 0.38) discard; al = hair * (0.6 + tex.g * 3.0); avRo = 0.6; }
  else if (avK == 4.0) al = vec3(0.13, 0.07, 0.038) * (0.7 + 0.6 * ca);
  else if (avK == 5.0) { al = vec3(ca * ca) * vec3(0.8, 0.76, 0.72); avRo = 0.15; }
  else { vec2 u = vU * 11.0; float d = texture(uMapD, vec3(u, 5.0)).g; avM = texture(uMapN, vec3(u, 5.0)).xyz; al = (avK == 1.0 ? vT1.rgb : vT2.rgb) * (0.72 + 0.5 * d) * mix(0.72, 1.0, smoothstep(0.0, 0.35, vPy)); avRo = 0.95; }
  diffuseColor.rgb *= al;`);
      rep('fragmentShader', '#include <roughnessmap_fragment>', 'float roughnessFactor = avRo;');
      rep('fragmentShader', '#include <normal_fragment_begin>', `float faceDirection = 1.0; vec3 normal = normalize(vNormal); if (!gl_FrontFacing && avK > 0.5 && avK < 3.5) normal = -normal;
  if (avK == 1.0 || avK == 2.0) { vec3 T1 = normalize(cross(normal, vec3(0.1, 1.0, 0.05))), B = cross(normal, T1); normal = normalize(normal + (T1 * (avM.x - 0.5) + B * (avM.y - 0.5)) * 0.5); } vec3 nonPerturbedNormal = normal;`); };
    mt.customProgramCacheKey = () => 'avenue people';
    dm.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, own); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + PV).replace('#include <begin_vertex>', 'avPose(); vec3 transformed = avP;'); }; dm.customProgramCacheKey = () => 'avenue people depth';
    const aA = new THREE.BufferAttribute(d.A, 4), aU = new THREE.BufferAttribute(new Uint16Array(d.U.buffer, d.U.byteOffset, m.nv * 2), 2, true);
    const lod = d.I.map((I) => { const ix = new THREE.BufferAttribute(m.nv < 65536 ? new Uint16Array(I) : I, 1), mk = (cast) => { const g = new THREE.InstancedBufferGeometry(), a = new Float32Array(F * MAX), b = new THREE.InstancedInterleavedBuffer(a, F); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aA', aA); g.setAttribute('aU', aU); ['iP', 'iQ', 'iR', 'iT1', 'iT2'].forEach((n, i) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(b, 4, i * 4))); g.setIndex(ix); g.instanceCount = 0;
      const q = new THREE.Mesh(g, mt), o = { g, a, b, q, n: 0 }; q.name = 'street people'; q.frustumCulled = false; q.matrixAutoUpdate = false; q.castShadow = cast; q.receiveShadow = !cast; q.visible = false; q.customDepthMaterial = dm; if (cast) { q.onBeforeRender = () => { g.instanceCount = 0; }; q.onBeforeShadow = () => { g.instanceCount = o.n; }; } window.__scene.add(q); (window.__noDepth || (window.__noDepth = [])).push(q); return o; }; return { see: mk(false), cast: mk(true) }; });
    let o = 0; const clip = {}; for (const [k, n] of m.clips) { clip[k] = [o, n]; o += n; } kinds[name] = { m, lod, clip, free() { tx.dispose(); mt.dispose(); dm.dispose(); } };
  }
  function put(p, l, see, cast) { const K = kinds[p.kind]; if (!K) return; const add = (o) => { if (o.n >= MAX) return; const a = o.a, i = o.n++ * F, c = K.clip[p.a], d = p.w > 0 ? K.clip[p.b] : c; a[i] = p.x; a[i + 1] = p.y; a[i + 2] = p.z; a[i + 3] = p.yaw; a[i + 4] = p.f * c[1]; a[i + 5] = c[0]; a[i + 6] = c[1]; a[i + 7] = p.scale; a[i + 8] = p.f2 * d[1]; a[i + 9] = d[0]; a[i + 10] = d[1]; a[i + 11] = p.w; a.set(p.t1, i + 12); a[i + 15] = p.tone; a.set(p.t2, i + 16); a[i + 19] = p.hair; }; if (see) add(K.lod[Math.min(l, K.lod.length - 1)].see); if (cast) add(K.lod[Math.min(l + 1, K.lod.length - 1)].cast); }
  const lin = (r, g, b) => [r, g, b].map((v) => (v / 255) ** 2.2), TUN = [[224, 212, 188], [214, 198, 168], [196, 172, 132], [178, 146, 104], [150, 92, 66], [168, 128, 70], [112, 118, 122], [206, 188, 160]].map((q) => lin(...q)), MAN = [[232, 224, 206], [220, 206, 178], [182, 154, 116], [126, 92, 66], [142, 66, 50], [78, 92, 112], [158, 134, 92]].map((q) => lin(...q));
  const hash = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
  function dress(id, female) { const r = (k) => hash(id * 7 + k), kind = female ? (r(1) < 0.5 ? 'f0' : 'f1') : ['m1', 'm2', 'm3'][r(1) * 3 | 0]; return { kind, t1: TUN[r(2) * 8 | 0], t2: female ? MAN[r(3) * 7 | 0] : MAN[[0, 0, 1, 2, 3][r(3) * 5 | 0]], tone: 0.82 + r(4) * 0.3, hair: kind === 'm3' ? 1 + (r(5) * 1.6 | 0) : r(5) < 0.66 ? 0 : 1, scale: (female ? 0.95 : 0.98) + r(6) * 0.06, a: 'idle', b: 'idle', w: 0, f: r(7), f2: 0, yaw: 0, x: 0, y: 0, z: 0 }; }
  const plain = (n) => !n.house && !(n.hk > 0 && n.ht > (window.__simT || 0) - 0.5) && (!n.group || n.stood) && !n.kid && !n.rider && !n.hasBeast && !n.combat && !n.courier && !n.cv && n.color !== A.ivory && (n.kind === 'pilgrim' || n.kind === 'local' || n.kind === 'merchant');
  // called by the renderer for every person in sight; true = drawn here
  A.take = (n, cam, t) => { window.__simT = t;
    if (!A.people || A.off || !plain(n)) return false; let q = n._av;
    if (q === undefined) { if (n._r2 < 1600 && A.settled && t > A.jump) return false; const app = n.appearance ?? n.id; q = n._av = dress(app, app % 3 === 1); q.t = t; }
    q.x = n.x; q.y = n.visualY ?? n.y; q.z = n.z; q.yaw = -n.angle; if (n.gait > 0.2 && n._r2 < 1200) for (const k of [0.17, -0.17]) { const h = height(n.x + Math.sin(n.angle) * k, n.z - Math.cos(n.angle) * k, n.y); if (h > q.y && h < n.y + 0.3) q.y = h; } /* these figures do not bend their legs to the ground: the higher foot decides */ q.scale = (n.s || 1) * (q.kind[0] === 'f' ? 0.96 : 1); const dt = clamp(t - q.t, 0, 0.1); q.t = t;
    const to = n.gait > 0.25 ? 'walk' : n.talk > 0 || n.chat > 0 ? 'talk' : 'idle', K = kinds[q.kind].m, cyc = (k) => k === 'walk' ? (n.phase / 6.2832 * (window.__stride ? __stride(n.id) : 1.39) / K.stride) % 1 : (t * (k === 'talk' ? 0.1 : 0.0714) + n.id * 0.37) % 1;
    q.v = Math.max(0, (q.v || 0) - dt * 3.5); if (to !== q.a && !q.v) { q.b = q.a; q.a = to; q.v = 1; } q.w = q.v * q.v * (3 - 2 * q.v); q.f = cyc(q.a); q.f2 = cyc(q.b);
    if ((q.x - cam.x) ** 2 + (q.z - cam.z) ** 2 > 0.8 || Math.abs(cam.y - q.y - 1) > 1.6) taken.push(q); return true;
  };
  function settle() { // sellers and people standing in talk, besides the walkers of the city
    let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const place = (x, s, yaw, clip, job) => { const q = at(x, s, -1e9); if (!q || q[1]) return; const X = s - XB, Z = x - ZB; if (extras.some((e) => Math.hypot(e.x - X, e.z - Z) < 0.5)) return; const female = job === 'seller' ? rnd() < 0.3 : rnd() < 0.42, id = 3 * (5000 + extras.length) + (female ? 1 : 0), p = dress(id, female); Object.assign(p, { app: id, x: X, z: Z, y: q[0] - YB, yaw: yaw - Math.PI / 2, a: clip, sp: (clip === 'talk' ? 0.1 : 0.0714) * (0.9 + rnd() * 0.2), job, r: rnd(), extra: true }); extras.push(p); };
    const group = (x, s, n, r = 0.62) => { const a0 = rnd() * 6.3; for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283 + rnd() * 0.3, px = x + Math.cos(a) * r, ps = s + Math.sin(a) * r; place(px, ps, Math.atan2(px - x, -(ps - s)), i === 0 || rnd() < 0.3 ? 'talk' : 'idle'); } };
    for (const [x, s, side] of G.vend) { const b = bend(s); if (rnd() < 0.9) place(x + b, s - 1.15, side > 0 ? Math.PI * 0.8 : -Math.PI * 0.8, 'idle', 'seller'); if (rnd() < 0.7) place(x + b - side * 0.95, s + rnd() * 0.5 - 0.25, side > 0 ? -Math.PI / 2 : Math.PI / 2, rnd() < 0.5 ? 'talk' : 'idle', 'buyer'); }
    for (let s = 26; s < 780; s += 14 + rnd() * 12) { const sd = rnd() < 0.5 ? -1 : 1; group(bend(s) + sd * (2.3 + rnd() * 0.5), s, 2 + (rnd() * 2 | 0)); }
    for (let i = 0; i < 9; i++) group((rnd() * 2 - 1) * 28, -10.5 + rnd() * 6, 2 + (rnd() * 3 | 0), 0.75); for (let i = 0; i < 16; i++) { const sd = rnd() < 0.5 ? -1 : 1; group(sd * (25 + rnd() * 6), -16 - rnd() * 40, 1 + (rnd() * 3 | 0)); }
  }
  // the old sellers stood where the new house fronts are: they move to a stall, the others to the middle of the street
  function resettle() { let k = 0; const spots = G.vend; for (const n of crowd) { if (n.lane !== undefined && n.x < -300) { n.lane *= 0.62; if (n.path) for (const q of n.path) q[1] = -ZB + n.lane; } if (!A.inHole(n.x, n.z)) continue; const y = height(n.x, n.z, n.y); if (valid(n.x, n.z, y, 0.35)) { n.y = n.visualY = y; continue; }
      if (n.kind === 'merchant' && k < spots.length) { const v = spots[(k++ * 3) % spots.length], s = v[1] + 1.2; n.x = s - XB; n.z = v[0] - ZB + bend(s) - v[2] * 0.9; } else for (const o of [1.4, -1.4, 0, 2.2, -2.2, 3, -3]) { const z = -ZB + bend(n.x + XB) + o; if (valid(n.x, z, height(n.x, z), 0.35)) { n.z = z; break; } }
      n.home = [n.x, n.z]; n.y = n.visualY = height(n.x, n.z); n.tx = undefined; } }

  // people live in memory only while the player is in or near the city
  let folkBusy = false;
  async function folk() { if (folkBusy || A.people || !window.THREE || !eng()) return; folkBusy = true; THREE = window.THREE;
    try { for (const n of ['m1', 'f0', 'm2', 'f1', 'm3']) if (!kinds[n]) await person(n); /* one after another: unpacking takes much memory */ A.settled = false; A.people = true; setTimeout(() => { A.settled = true; }, 1500); if (!A.stored && A.on) { A.stored = true; for (let i = 0; i * 6 < list.length; i++) await readStreet(`street/half${i}.txt${PIECES}`, true); } } // in the browser's store, for a jump to anywhere on the street
    catch (e) { console.warn('street people', e); } folkBusy = false; }
  function folkGone() { A.people = false; taken.length = 0; for (const k in kinds) { const K = kinds[k]; for (const l of K.lod) for (const o of [l.see, l.cast]) { window.__scene.remove(o.q); o.g.dispose(); const L = window.__noDepth, i = L.indexOf(o.q); if (i >= 0) L.splice(i, 1); } K.free(); delete kinds[k]; } }

  // people standing at other places (baked.js): the same cloth people, without the street itself
  const visitors = new Map(); let guests = null;
  A.near = (x, z, r) => (guests || (A.on ? extras : [])).filter((q) => Math.hypot(q.x - x, q.z - z) < r).length;
  A.stood = () => guests || (A.on && A.people ? extras : []); // all who stand about: npc.js wakes the ones near the player
  A.guests = (id, L) => { if (window.__way) { __way.people(id, L && L.filter((q) => !q.tour)); const T = L && L.filter((q) => q.tour); __way.movers('tour ' + id, T && T.length ? (add) => { for (const q of visitors.get(id) || []) if (q.tour) add(q, 0.2); } : null); } const col = (c) => lin(c >> 16, c >> 8 & 255, c & 255); if (L) visitors.set(id, L.map((q, i) => { const man = q.job === 'sailor' || q.job === 'soldier', female = !man && hash(i * 3.3) < (q.job === 'seller' ? 0.3 : 0.45), app = 3 * (9000 + i) + (female ? 1 : 0), w = npcDress({ id: app, group: q.group || '', kind: q.job === 'soldier' ? 'soldier' : 'local' });
      return Object.assign(dress(app, female), q, { app, t1: col(w.tunic), t2: col(w.mantle), sp: (q.a === 'talk' ? 0.1 : 0.0714) * (0.9 + hash(i) * 0.2), r: hash(i * 1.7), extra: true }, q.tour && { a: 'walk', leg: q.leg % q.tour.length, left: 0, len: 1, ox: 0, oz: 0 }); })); else visitors.delete(id);
    guests = visitors.size ? [].concat(...visitors.values()) : null; if (guests) { THREE = window.THREE; (U.uSkin.value ? Promise.resolve() : textures()).then(folk).catch((e) => console.warn('guests', e)); } };

  // a visitor with a tour (closed list of [x, y, z]) walks it for ever; side: metres off its middle line
  function stroll(q, T) { const P = q.tour, n = P.length; if (window.__way && q.len > 1) { const a = P[q.leg], b = P[(q.leg + 1) % n], u = (b[0] - a[0]) / q.len, v = (b[2] - a[2]) / q.len; let stop = false; __way.near(q.x + u * 0.45, q.z + v * 0.45, q.y, 0.2, q, (o, d) => { if ((o.o.x - q.x) * u + (o.o.z - q.z) * v > 0) stop = true; }); q.held = stop ? (q.held || 0) + T : 0; if (stop && q.held < 6) { q.sp = 0; return; } } q.left -= T * q.pace; let k = 0;
    while (q.left <= 0 && k++ < n) { q.leg = (q.leg + 1) % n; const a = P[q.leg], b = P[(q.leg + 1) % n]; q.len = Math.hypot(b[0] - a[0], b[2] - a[2]) || 0.01; q.left += q.len; }
    const a = P[q.leg], b = P[(q.leg + 1) % n], c = 1 - Math.max(q.left, 0) / q.len, dx = (b[0] - a[0]) / q.len, dz = (b[2] - a[2]) / q.len, e = Math.min(1, T * 4);
    q.ox += (-dz * q.side - q.ox) * e; q.oz += (dx * q.side - q.oz) * e; q.x = a[0] + (b[0] - a[0]) * c + q.ox; q.y = a[1] + (b[1] - a[1]) * c; q.z = a[2] + (b[2] - a[2]) * c + q.oz;
    const yaw = -Math.PI / 2 - Math.atan2(dz, dx), turn = ((yaw - q.yaw) % 6.2832 + 9.4248) % 6.2832 - 3.1416; q.yaw += turn * e; }

  // ---- start: the light version of the whole street first, then the old one goes and the near pieces stream in
  let started = null;
  A.start = () => started || (started = (async () => {
    if (/[?&]avenue=0/.test(location.search) || !('DecompressionStream' in window) || !eng()) return; THREE = window.THREE;
    const [base] = await Promise.all([get('street/base.txt' + V), textures()]), L = base.split('\n'); A.step = 'base'; G = JSON.parse(L[0]);
    const { z } = await unpack('raw', { text: L[1] }); let o = 0; for (const g of G.grids) { const n = g.w * g.h, a = new Int16Array(n); for (let r = 0; r < g.h; r++) { let p = 0; for (let c = 0; c < g.w; c++) { const i = r * g.w + c; p = (p + (z[o + i] | z[o + n + i] << 8)) << 16 >> 16; a[i] = p; } } o += 2 * n; H.push({ ...g, a }); }
    A.step = 'ground'; mat = streetMat(); root = new THREE.Group(); root.rotation.y = -Math.PI / 2; root.position.set(-XB, -YB, -ZB); root.matrixAutoUpdate = false; root.updateMatrix(); root.updateMatrixWorld(true); root.visible = false; root.name = 'stepped street'; window.__scene.add(root);
    list = G.cells; order = list.slice(); list.forEach((c, i) => { c.i = i; c.m = []; c.busy = []; c.w = 2; c.show = 2; }); await Promise.all(list.map((c, i) => want(c, 2, L[2 + i])));
    A.step = 'far'; const pool = new THREE.Mesh(new THREE.PlaneGeometry(49, 66).rotateX(-Math.PI / 2), poolWater(window.__matLib.get(7))); pool.position.set(-61 + 24.5 - XB, 633.72 - YB, -ZB); pool.updateMatrixWorld(true); pool.name = 'pool water'; pool.renderOrder = 2;
    backing(); makeHoles(); stream(p.x, p.z); const t0 = performance.now(); while (Math.abs(p.z + ZB) < 60 && p.x < -40 && !stream(p.x, p.z) && performance.now() - t0 < 9000) await new Promise((r) => setTimeout(r, 40));
    A.step = 'near'; A.ivory = typeof ivory === 'undefined' ? -1 : ivory; A.on = true; root.visible = A.wall.visible = true; window.__scene.add(pool); A.gone = null;
    for (const c of [...window.__cells.keys()]) if (A.touches(c.x, c.z, c.X, c.Z)) window.__cells.delete(c); if (window.__recut) window.__recut();
    if (window.__doorways) window.__doorways = window.__doorways.filter((d) => !A.inHole(d[0], d[2], 0.3));
    if (at(p.z + ZB, p.x + XB, p.y + YB)) { p.y = height(p.x, p.z, p.y); if (!valid(p.x, p.z, p.y) && typeof freeSpot === 'function') freeSpot(); }
    settle(); resettle(); folk();
  })().catch((e) => { console.warn('street', e); A.failed = String(e); }));

  // ---- what the houses of the street hide is not drawn: the open land is seen from here only down the street, to the south
  const GAPS = [[17, 20], [173, 178], [353, 366], [524, 539]]; let land = [], cover = 0, inside = false;
  const inStreet = (X, Z, y, top) => { const s = X + XB; if (!A.on || s < 26 || s > 512 || Math.abs(Z + ZB - bend(s)) > 5) return false; const f = floorAt(s) - YB; return y > f - 1 && y < f + top; };
  const kindOf = (o) => { const m = Array.isArray(o.material) ? o.material[o.material.length - 1] : o.material, k = m && m.customProgramCacheKey ? m.customProgramCacheKey() : ''; return k === 'leafFX' || k === 'barkFX' ? 1 : k === 'wildGround' ? 2 : 0; };
  function curtain(cam) {
    const was = inside; inside = inStreet(cam.position.x, cam.position.z, cam.position.y, 5);
    if ((tick & 31) === 0 || inside !== was) { for (const [o] of land) o.layers.enable(0); land = []; cover = 0; if (inside) window.__scene.traverse((o) => { if (o.isMesh && !o.castShadow) { const k = kindOf(o); if (k) land.push([o, k]); } }); }
    let c = 0; if (inside) { const e = cam.matrixWorldInverse.elements, h = Math.hypot(e[2], e[10]) || 1, north = -e[2] / h, half = Math.atan(cam.aspect * Math.tan(cam.fov * 0.00873)), s = cam.position.x + XB; // how far the view turns away from the open south end
      if (Math.acos(clamp(-north, -1, 1)) > half * 1.25 + 0.2) c = north > 0.6 && !GAPS.some((g) => s > g[0] - 8 && s < g[1] + 8) ? 3 : phone ? 1 : 0; }
    if (c !== cover) { cover = c; for (const [o, k] of land) c & k ? o.layers.disable(0) : o.layers.enable(0); }
  }
  // how far the raised stones of the older city's walls (facades.js) reach: little of them is seen between the houses, more near a side lane
  A.reach = (X, Z, y, far) => { if (!phone || !inStreet(X, Z, y, 2)) return far; const s = X + XB; return Math.min(far, Math.max(12, far - 1.2 * Math.min(...GAPS.map((g) => Math.max(g[0] - s, s - g[1], 0))))); };

  (window.__areaBusy ||= []).push((X, Z, peek) => { if (A.failed || /[?&]avenue=0/.test(location.search)) return; const near = X < 60 && X > -1300 && Math.abs(Z + ZB) < 420; const town = !near && !A.people && (window.__landSites || []).some((s) => (s.asked || s.id === 'masada') && Math.hypot(6 + (s.lat - 31.7781) * 111000 - X, 25 + (s.lon - 35.2354) * 94370 - Z) < 1500); if (town && !peek) folk(); /* people will be wanted there: they are fetched while the place is built */ if (near && !A.on) { if (!peek) A.start(); return 'street'; }
    if (near) { if (!peek) stream(X, Z); if (A.wait) return 'stones of the street'; } if ((near || guests) && !A.people) { if (!peek) folk(); return 'people'; } });
  let tick = 0;
  (window.__frameFX || (window.__frameFX = [])).push((t, camera, player, dayness, light) => {
    if (!A.on && !guests) { taken.length = 0; if (!started && (tick++ & 63) === 0 && !window.__linkWait && player.x < 60 && player.x > -1300 && Math.abs(player.z + ZB) < 420) A.start(); return; }
    A.list = list; A.mat = mat; A.stats.tri = Math.round(tri); tri = 0; if (A.on) curtain(camera); if (A.on && (tick++ & 7) === 0) stream((window.__lodAt || camera.position).x, (window.__lodAt || camera.position).z);
    U.uBreeze.value = window.__calm || window.__lowFx ? 0 : t;
    { const s = light.sun; U.uDayT.value = tracedHour(s); U.uLite.value = window.__lowFx && s[1] > 0.03 ? 1 : 0; }
    { const far = Math.hypot(Math.max(-1000 - player.x, 0, player.x - 350), Math.max(-900 - player.z, 0, player.z - 700)); if (far > 500 && root) root.visible = false; else if (far < 250 && root && A.on) root.visible = true; if (far > 500 && !guests && A.people && !folkBusy && !window.__arriving) folkGone(); else if ((far < 250 && A.on || guests) && !A.people) folk(); }
    if (!(Math.hypot(player.x - A.px, player.z - A.pz) < 25)) A.jump = t + 0.5; A.px = player.x; A.pz = player.z; // after a jump everyone may change dress at once
    if (!A.people) { taken.length = 0; return; }
    for (const k in kinds) for (const l of kinds[k].lod) l.see.n = l.cast.n = 0;
    const d = window.__detail ?? (phone ? 0.6 : 1), dt = 0.016, day = dayness > 0.12, open = typeof marketOpen === 'function' ? marketOpen() : day, e = camera.matrixWorldInverse.elements, L0 = phone ? 1.5 + 3 * d : 5 + 5 * d, L1 = phone ? 5 + 9 * d : 18 + 16 * d, far = phone ? 65 + 25 * d : 90;
    const show = (q, r, see) => { const h = Math.hypot(q.x - player.x, q.z - player.z), cast = h < (phone ? 9 : 22); q.lod = h < L0 * (q.lod === 0 ? 1.2 : 1) ? 0 : h < L1 * (q.lod < 2 ? 1.12 : 1) ? 1 : 2; if (see || cast) put(q, q.lod, see, cast); }; // by the distance from the player, with a margin
    for (const q of taken) show(q, Math.hypot(q.x - camera.position.x, q.z - camera.position.z), true); taken.length = 0;
    const T = A.lt === undefined ? dt : clamp(t - A.lt, 0, 0.1); A.lt = t;
    for (const q of guests || extras) { if (q.woke) { q.near = q.seen = false; continue; } q.seen = false; if (q.tour) { q.sp = q.pace / (kinds[q.kind].m.stride * q.scale); stroll(q, T); } const dx = q.x - camera.position.x, dz = q.z - camera.position.z, r = Math.hypot(dx, dz); q.near = false; if (r > far || q.r > 0.35 + 0.65 * d || !(q.job ? open : day)) continue; q.near = r < 12; q.seen = true; if (!q.tour && r < 45 && !(q.set > t - 6)) { const h = height(q.x, q.z, q.y); q.set = t + hash(q.x) * 3; if (h != null && Math.abs(h - q.y) < 0.6) q.y = h; } /* on what is really drawn under them */ q.f = (q.f + T * q.sp) % 1; const vz = e[2] * q.x + e[6] * (q.y + 0.9) + e[10] * q.z + e[14], vx = e[0] * q.x + e[4] * (q.y + 0.9) + e[8] * q.z + e[12]; show(q, r, r > 0.7 && vz < 1 && Math.abs(vx) < -vz * camera.aspect * Math.tan(camera.fov * 0.00873) + 1.5); }
    for (const k in kinds) for (const l of kinds[k].lod) { for (const o of [l.see, l.cast]) { o.q.visible = o.n > 0; o.g.instanceCount = o.n; if (o.n) { o.b.clearUpdateRanges(); o.b.addUpdateRange(0, o.n * F); o.b.needsUpdate = true; } } }
  });
})();

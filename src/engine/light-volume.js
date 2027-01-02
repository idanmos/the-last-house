// Light traced beforehand through the whole city (regions/light.txt): how much sky each place sees, and the sun thrown back
// by the stones for four places of the sun. Every standard material takes its soft light from here, people and animals too.
const lightVolume = (() => {
  const tex = (T, w, h, d, type) => { const t = d ? new THREE.Data3DTexture(new Uint8Array([128, 128, 128, 255]), 1, 1, 1) : new THREE.DataTexture(new Uint16Array(1), 1, 1, THREE.RedFormat, THREE.HalfFloatType);
    t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; if (d) t.wrapR = THREE.ClampToEdgeWrapping; t.unpackAlignment = 1; t.needsUpdate = true; t.clone = () => t; return t; }; // one texture for all materials
  const A = tex(0, 1, 1, 1), B = tex(0, 1, 1, 1), H = tex(), U = new Float32Array(20); U[19] = 1; // U: box (x0, z0, width, depth), sun weights, sun colour + layers, on, the player and how much sky is seen there (baked.js)
  const shared = { lvA: { value: A }, lvB: { value: B }, lvH: { value: H }, lvU: { value: U } };
  Object.assign(THREE.ShaderLib.physical.uniforms, shared);
  const C = THREE.ShaderChunk;
  C.lights_pars_begin += `
#ifdef STANDARD
  uniform highp sampler3D lvA, lvB; uniform highp sampler2D lvH; uniform vec4 lvU[5];
  vec4 lvSky = vec4(0.0, 0.0, 0.0, 1.0); vec3 lvUp = vec3(0.0, 1.0, 0.0); float lvOn = 0.0, lvRoom = 1.0;
  vec3 lightFromStones(vec3 viewPos, vec3 n) {
    vec3 w = cameraPosition + (vec4(viewPos, 0.0) * viewMatrix).xyz; float hall = mix(34.0, 14.0, smoothstep(0.1, 0.5, lvU[4].w)); lvRoom = mix(lvU[4].w, 1.0, smoothstep(hall - 6.0, hall, distance(w, lvU[4].xyz))); if (lvU[3].x <= 0.0) return vec3(0.0); // people in a dark hall outside Jerusalem are dark too
    vec3 wn = (vec4(n, 0.0) * viewMatrix).xyz; w += wn * vec3(1.3, 0.35, 1.3); // step off the wall, so the far side does not shine through
    vec2 uv = (w.xz - lvU[0].xy) / lvU[0].zw, e = min(uv, 1.0 - uv) * lvU[0].zw; float h = w.y - texture2D(lvH, uv).r;
    lvOn = smoothstep(0.0, 40.0, min(e.x, e.y)) * smoothstep(-6.0, -3.0, h) * lvU[3].x; if (lvOn <= 0.0) return vec3(0.0);
    vec3 p = vec3(uv, ((sqrt(1.0 + 1.52 * max(h - 0.4, 0.0)) - 1.0) / 0.76 + 0.5) / lvU[2].w);
    lvSky = texture(lvA, p); lvSky.xyz = lvSky.xyz * vec3(0.6, 0.55, 0.6) - vec3(0.3, 0.0, 0.3); lvUp = mat3(viewMatrix) * vec3(0.0, 1.0, 0.0);
    vec4 b = texture(lvB, p) * 0.8; float k = lvOn; lvSky.xyz = mat3(viewMatrix) * lvSky.xyz;
    return lvU[2].rgb * dot(b * b, lvU[1]) * k;
  }
  float lvSeen(vec3 n) { return clamp(lvSky.w + dot(lvSky.xyz, n), 0.02, 1.0); }
#endif
`;
  const swap = (k, a, b) => { if (!C[k].includes(a)) console.warn('light volume: no', a); C[k] = C[k].replace(a, b); };
  swap('lights_fragment_begin', 'vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );', `#ifdef STANDARD
    vec3 stones = lightFromStones(-vViewPosition, geometryNormal);
  #endif
  vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );`);
  swap('lights_fragment_maps', '#if defined( RE_IndirectDiffuse )', `#if defined( RE_IndirectDiffuse )
  #if defined( STANDARD ) && NUM_HEMI_LIGHTS > 0
    irradiance = mix(irradiance, hemisphereLights[0].skyColor * lvU[3].yzw * lvSeen(geometryNormal), lvOn) * lvRoom + stones;
  #endif`);
  swap('lights_fragment_maps', 'iblIrradiance += getIBLIrradiance( geometryNormal );', `
    iblIrradiance += lvOn > 0.0 ? getIBLIrradiance(normalize(geometryNormal + lvUp * 1.2 * lvOn)) * mix(1.0, lvSeen(geometryNormal), lvOn) : getIBLIrradiance(geometryNormal) * lvRoom;`);
  C.lights_fragment_maps += `
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular ) && defined( STANDARD )
  { float open = mix(1.0, smoothstep(0.0, 0.75, lvSeen(reflect(-geometryViewDir, geometryNormal))), lvOn); radiance *= open;
  #ifdef USE_CLEARCOAT
    clearcoatRadiance *= open;
  #endif
  }
#endif`;
  let ready = false, far = null, eyes = null; // eyes: how much sky is seen at head height, kept for the exposure
  // One decompression chunk and a reusable horizontal slice replace the
  // full expanded pack. Chunk boundaries can split even the header.
  async function readVolume(reader, renderer) {
    let chunk = new Uint8Array(0), at = 0;
    async function fill(out) {
      for (let written = 0; written < out.length;) {
        if (at === chunk.length) {
          const next = await reader.read();
          if (next.done) throw Error('Truncated city lighting');
          chunk = next.value;
          at = 0;
        }
        const size = Math.min(out.length - written, chunk.length - at);
        out.set(chunk.subarray(at, at + size), written);
        at += size;
        written += size;
      }
    }
    const header = new Int32Array(4);
    await fill(new Uint8Array(header.buffer));
    const [nx, nz, K] = header, n = nx * nz, N = n * K;
    if (nx < 1 || nz < 1 || K < 2 || N > 4 * 1024 * 1024) throw Error('Invalid city lighting dimensions');
    const pause = () => new Promise((f) => setTimeout(f, 0)), g = new Int16Array(n), hh = new Uint16Array(n);
    const bytes = new Uint8Array(g.buffer), slice = bytes.subarray(0, n);
    await fill(bytes);
    for (let j = 0; j < nz; j++) for (let i = 0, s = 0; i < nx; i++) { s += g[j * nx + i]; hh[j * nx + i] = THREE.DataUtils.toHalfFloat(s / 20); }
    const put = (t, data, w, h, dd) => { t.dispose(); t.image = dd ? { data, width: w, height: h, depth: dd } : { data, width: w, height: h }; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; };
    // The shader ignores the volume until both textures are ready. Only
    // reuse the first upload buffer after Three confirms the upload.
    const sky = new Uint8Array(n);
    let b;
    await pause(); const a = new Uint8Array(N * 4), full = [42, 42, 42, 85, 51, 51, 51, 51];
    for (let c = 0; c < 8; c++) { const out = c < 4 ? a : b, q = c & 3, m = 255 / full[c], row = new Uint8Array(nx);
      for (let k = 0; k < K; k++) { await fill(slice); row.fill(0); for (let j = 0; j < nz; j++) { let left = 0, corner = 0; const at = (k * nz + j) * nx;
        for (let i = 0; i < nx; i++) { const up = j ? row[i] : 0, v = (slice[j * nx + i] + (i ? left : 0) + (i && j ? up - corner : 0)) & 255; corner = up; left = row[i] = v; out[(at + i) * 4 + q] = v * m; } } }
      if (c === 3) {
        for (let i = 0; i < n; i++) sky[i] = a[(n + i) * 4 + 3];
        put(A, a, nx, nz, K);
        renderer?.initTexture(A);
        b = A.image.data === null ? a : new Uint8Array(N * 4);
      }
      await pause(); }
    // The optional far mesh is small and uses random-access byte planes.
    const parts = [chunk.subarray(at)];
    let length = chunk.length - at;
    if (length > 4 * 1024 * 1024) throw Error('Oversized distant city');
    for (;;) {
      const next = await reader.read();
      if (next.done) break;
      length += next.value.length;
      if (length > 4 * 1024 * 1024) throw Error('Oversized distant city');
      parts.push(next.value);
    }
    if (length) {
      const d = new Uint8Array(length);
      let o = 0;
      for (const part of parts) { d.set(part, o); o += part.length; }
      const m = new DataView(d.buffer).getUint32(0, true), q = 4 + m;
      const meta = JSON.parse(new TextDecoder().decode(d.subarray(4, q)));
      const T = meta.n.reduce((x, y) => x + y, 0), V = T * 3;
      if (!Number.isSafeInteger(T) || T < 0 || q + 6 * V + 3 * T !== length) throw Error('Invalid distant city');
      const pos = new Int16Array(V * 4), col = new Uint8Array(V * 4);
      for (let c = 0; c < 3; c++) for (let i = 0, s = 0; i < V; i++) { s = (s + d[q + c * V + i] + (d[q + (c + 3) * V + i] << 8)) & 65535; pos[i * 4 + c] = s; }
      for (let c = 0; c < 3; c++) for (let i = 0, s = 0; i < T; i++) { s = (s + d[q + 6 * V + c * T + i]) & 255; for (let k = 0; k < 3; k++) col[(i * 3 + k) * 4 + c] = s; }
      far = { ids: meta.ids, n: meta.n, pos, col, V }; await pause(); }
    eyes = { sky, g: hh, nx, nz };
    put(B, b, nx, nz, K); put(H, hh, nx, nz);
    U.set([-938 - 1.5, -980 - 1.5, nx * 3, nz * 3]); U[11] = K; ready = true;
  }
  async function load(renderer) {
    const ctl = new AbortController(), timer = setTimeout(() => {
      window.__faults?.note('light volume timed out');
      ctl.abort();
    }, 120000);
    let reader;
    try {
      const r = await fetch('regions/light.bin?v=113', { signal: ctl.signal });
      if (!r.ok || !r.body) throw Error('City lighting HTTP ' + r.status);
      reader = r.body.pipeThrough(new DecompressionStream('gzip')).getReader();
      await readVolume(reader, renderer);
    } finally {
      clearTimeout(timer);
      if (reader) {
        await reader.cancel().catch(() => {});
        reader.releaseLock();
      }
    }
  }
  const sm = THREE.MathUtils.smoothstep;
  // the share of the sky seen from a place, -1 where the volume does not reach
  const openAt = (x, y, z) => { const i = Math.round((x + 938) / 3), j = Math.round((z + 980) / 3); if (!eyes || i < 0 || j < 0 || i >= eyes.nx || j >= eyes.nz) return -1; const o = j * eyes.nx + i; return Math.abs(y - THREE.DataUtils.fromHalfFloat(eyes.g[o])) > 3 ? -1 : eyes.sky[o] / 255; };
  return { U, openAt, get far() { return far; }, load: renderer => load(renderer).catch((e) => console.warn('light volume', e)),
    // dir = towards the sun or the moon, x north, y up, z east
    sun(dir, color, power, day) { const hi = sm(Math.asin(Math.min(1, Math.max(0, dir[1]))) * 57.3, 18, 50), l = Math.hypot(dir[0], dir[2]) || 1, east = 0.5 + 0.5 * Math.max(-1, Math.min(1, dir[2] / l * 1.4));
      if (ready && U[12] < 1) U[12] = Math.min(1, U[12] + 0.04); U[4] = east * (1 - hi); U[5] = east * hi; U[6] = (1 - east) * hi; U[7] = (1 - east) * (1 - hi); const p = power * 1.4; U[8] = color.r * p * 1.06; U[9] = color.g * p * 0.98; U[10] = color.b * p * 0.85;
      const g = 1 - 0.7 * (window.__twi || 0); U[13] = g * (1.5 + 0.9 * day); U[14] = g * (1.65 + 0.6 * day); U[15] = g * (1.85 + 0.35 * day); // open sky: blue at night, evened out by haze and pale stone by day
    } };
})();
window.__lv = lightVolume;

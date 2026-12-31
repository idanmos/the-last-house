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
  async function load() {
    const ctl = new AbortController(), timer = setTimeout(() => { console.warn('light volume given up after 120 s'); window.__faults?.note('light volume timed out'); ctl.abort(); }, 120000);
    const r = await fetch('regions/light.bin?v=113', { signal: ctl.signal }), d = new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); clearTimeout(timer); const [nx, nz, K] = new Int32Array(d.buffer, 0, 3), n = nx * nz, N = n * K;
    const pause = () => new Promise((f) => setTimeout(f, 0)), g = new Int16Array(d.buffer, 16, n), hh = new Uint16Array(n);
    for (let j = 0; j < nz; j++) for (let i = 0, s = 0; i < nx; i++) { s += g[j * nx + i]; hh[j * nx + i] = THREE.DataUtils.toHalfFloat(s / 20); }
    await pause(); const a = new Uint8Array(N * 4), b = new Uint8Array(N * 4), full = [42, 42, 42, 85, 51, 51, 51, 51]; let o = 16 + n * 2;
    for (let c = 0; c < 8; c++) { const out = c < 4 ? a : b, q = c & 3, m = 255 / full[c], row = new Uint8Array(nx);
      for (let k = 0; k < K; k++) { row.fill(0); for (let j = 0; j < nz; j++) { let left = 0, corner = 0; const at = (k * nz + j) * nx;
        for (let i = 0; i < nx; i++) { const up = j ? row[i] : 0, v = (d[o++] + (i ? left : 0) + (i && j ? up - corner : 0)) & 255; corner = up; left = row[i] = v; out[(at + i) * 4 + q] = v * m; } } }
      await pause(); }
    if (o < d.length) { // the far city: large faces only, one colour each, in the order of the packs
      const m = new DataView(d.buffer).getUint32(o, true), meta = JSON.parse(new TextDecoder().decode(d.subarray(o + 4, o + 4 + m))), T = meta.n.reduce((x, y) => x + y, 0), V = T * 3, q = o + 4 + m, pos = new Int16Array(V * 4), col = new Uint8Array(V * 4);
      for (let c = 0; c < 3; c++) for (let i = 0, s = 0; i < V; i++) { s = (s + d[q + c * V + i] + (d[q + (c + 3) * V + i] << 8)) & 65535; pos[i * 4 + c] = s; }
      for (let c = 0; c < 3; c++) for (let i = 0, s = 0; i < T; i++) { s = (s + d[q + 6 * V + c * T + i]) & 255; for (let k = 0; k < 3; k++) col[(i * 3 + k) * 4 + c] = s; }
      far = { ids: meta.ids, n: meta.n, pos, col, V }; await pause(); }
    const sky = new Uint8Array(n); for (let i = 0; i < n; i++) sky[i] = a[(n + i) * 4 + 3]; eyes = { sky, g: hh, nx, nz };
    const put = (t, data, w, h, dd) => { t.dispose(); t.image = dd ? { data, width: w, height: h, depth: dd } : { data, width: w, height: h }; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; };
    put(A, a, nx, nz, K); put(B, b, nx, nz, K); put(H, hh, nx, nz);
    U.set([-938 - 1.5, -980 - 1.5, nx * 3, nz * 3]); U[11] = K; ready = true;
  }
  const sm = THREE.MathUtils.smoothstep;
  // the share of the sky seen from a place, -1 where the volume does not reach
  const openAt = (x, y, z) => { const i = Math.round((x + 938) / 3), j = Math.round((z + 980) / 3); if (!eyes || i < 0 || j < 0 || i >= eyes.nx || j >= eyes.nz) return -1; const o = j * eyes.nx + i; return Math.abs(y - THREE.DataUtils.fromHalfFloat(eyes.g[o])) > 3 ? -1 : eyes.sky[o] / 255; };
  return { U, openAt, get far() { return far; }, load: () => load().catch((e) => console.warn('light volume', e)),
    // dir = towards the sun or the moon, x north, y up, z east
    sun(dir, color, power, day) { const hi = sm(Math.asin(Math.min(1, Math.max(0, dir[1]))) * 57.3, 18, 50), l = Math.hypot(dir[0], dir[2]) || 1, east = 0.5 + 0.5 * Math.max(-1, Math.min(1, dir[2] / l * 1.4));
      if (ready && U[12] < 1) U[12] = Math.min(1, U[12] + 0.04); U[4] = east * (1 - hi); U[5] = east * hi; U[6] = (1 - east) * hi; U[7] = (1 - east) * (1 - hi); const p = power * 1.4; U[8] = color.r * p * 1.06; U[9] = color.g * p * 0.98; U[10] = color.b * p * 0.85;
      const g = 1 - 0.7 * (window.__twi || 0); U[13] = g * (1.5 + 0.9 * day); U[14] = g * (1.65 + 0.6 * day); U[15] = g * (1.85 + 0.35 * day); // open sky: blue at night, evened out by haze and pale stone by day
    } };
})();
window.__lv = lightVolume;

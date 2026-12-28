'use strict';
// Sky and weather of 66 CE (after Three World):
// - the real night sky over Jerusalem on the game's date: 5,080 stars of the Yale Bright Star Catalogue, precessed
//   to 66 CE and turned by the hour (astronomy-engine, MIT), coloured by temperature, hidden by twilight, moonlight
//   and cloud; the Milky Way; the Moon where it really stood, with its true phase (Passover and Sukkot fall at full moon).
// - clouds whose cover follows the season, and rain on the days the calendar brings it: the early rain after Sukkot,
//   the winter rains of Kislev to Shevat, the late rain of Nisan. Stone darkens as it gets wet and dries in the sun.
// - dust motes that show only against the sun, and bats at dusk.
// Reads street.js globals: hour, cal, calJD, calSunDay, localIL, weather, light, times.
(() => {
  const fx = window.__frameFX || (window.__frameFX = []);
  const A = window.Astronomy, LAT = 31.7781, LON = 35.2354, R = 1300;
  const phone = /Mobi|Android|iPhone|iPad/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent));
  const hash = (n) => { const h = Math.sin(n * 127.1 + 311.7) * 43758.5453; return h - Math.floor(h); };
  let THREE, scene, built = false, stars, milky, moon, moonLight, rain, motes, bats, dome;
  const U = { uRot: { value: null }, uT: { value: 0 }, uLimit: { value: 6 }, uCover: { value: 0.3 }, uDay: { value: 1 }, uSun: { value: null } };
  const sky = window.__sky = { cover: 0.3, rain: 0, wet: 0, moonUp: 0, moonPhase: 0, moonIllum: 0 };

  // ---- the astronomy: one update every game minute
  const obs = A ? new A.Observer(LAT, LON, 750) : null;
  let lastKey = '', rot = null;
  function astroTime() {
    // game hours are the local time the sun almanac uses (calendar day in today's year, Israel time); take that zone
    const zone = typeof localIL === 'function' && typeof calSunDay === 'function' ? localIL(calSunDay() + 12 * 3600e3).zone / 60 : 2;
    const jd = calJD() + (hour - zone) / 24; // calJD is the Julian Date at 0h of the civil day
    return new A.AstroTime(jd - 2451545.0);
  }
  function updateAstro() {
    if (!A || typeof cal === 'undefined' || typeof calJD !== 'function') return;
    const key = calJD() + ':' + Math.floor(hour * 60);
    if (key === lastKey) return; lastKey = key;
    const time = astroTime();
    const r = A.Rotation_EQJ_HOR(time, obs);
    // horizon frame (x north, y west, z up) to game axes (x north, y up, z east)
    const col = (v) => { const h = A.RotateVector(r, new A.Vector(v[0], v[1], v[2], time)); return [h.x, h.z, -h.y]; };
    const ex = col([1, 0, 0]), ey = col([0, 1, 0]), ez = col([0, 0, 1]);
    rot = new THREE.Matrix3().set(ex[0], ey[0], ez[0], ex[1], ey[1], ez[1], ex[2], ey[2], ez[2]);
    U.uRot.value = rot;
    const eq = A.Equator('Moon', time, obs, true, true), hor = A.Horizon(time, obs, eq.ra, eq.dec, 'normal');
    const alt = hor.altitude * Math.PI / 180, az = hor.azimuth * Math.PI / 180; // azimuth from north toward east
    sky.moonDir = [Math.cos(alt) * Math.cos(az), Math.sin(alt), Math.cos(alt) * Math.sin(az)];
    const ill = A.Illumination('Moon', time);
    sky.moonIllum = ill.phase_fraction; sky.moonPhase = A.MoonPhase(time); // 0 new, 180 full
    sky.moonUp = Math.max(0, Math.sin(alt));
    const se = A.Equator('Sun', time, obs, true, true), sh = A.Horizon(time, obs, se.ra, se.dec, 'normal'); sky.sunAlt = sh.altitude; sky.sunAz = sh.azimuth; { const sa = sh.altitude * Math.PI / 180, sz = sh.azimuth * Math.PI / 180; sky.sunDir = [Math.cos(sa) * Math.cos(sz), Math.sin(sa), Math.cos(sa) * Math.sin(sz)]; } // for checks against the game's sun
  }

  // ---- stars
  function buildStars() {
    const raw = atob(window.__STARS_B64 || ''), n = raw.length / 6, dv = new DataView(new ArrayBuffer(raw.length));
    for (let i = 0; i < raw.length; i++) dv.setUint8(i, raw.charCodeAt(i));
    const pos = new Float32Array(n * 3), mag = new Float32Array(n), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const ra = dv.getUint16(i * 6, true) / 65535 * 2 * Math.PI, de = dv.getInt16(i * 6 + 2, true) / 32767 * Math.PI / 2;
      pos[i * 3] = Math.cos(de) * Math.cos(ra); pos[i * 3 + 1] = Math.cos(de) * Math.sin(ra); pos[i * 3 + 2] = Math.sin(de);
      mag[i] = dv.getUint8(i * 6 + 4) / 30 - 1.5;
      const k = Math.max(25, dv.getUint8(i * 6 + 5)) * 100, c = kelvin(k); col.set(c, i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('mag', new THREE.BufferAttribute(mag, 1)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute float mag; attribute vec3 color; uniform mat3 uRot; uniform float uLimit, uT, uCover; varying vec3 vC; varying float vA;
        ${CLOUD}
        void main(){ vec3 d = normalize(uRot * position); float alt = d.y;
          float ext = 1.6 * (1.0 - smoothstep(0.0, 0.35, alt)); // the air near the horizon swallows the faint ones
          float b = pow(10.0, -0.4 * (mag + ext - uLimit)) - 1.0;
          float tw = 1.0 + (0.25 + 0.5 * (1.0 - alt)) * sin(uT * (9.0 + mag * 3.0) + mag * 91.0 + position.x * 400.0) * 0.4;
          vA = clamp(b * 0.35, 0.0, 1.0) * tw * step(0.0, alt) * (1.0 - cloudAt(d, uT, uCover));
          vC = color; gl_PointSize = clamp(2.6 - 0.32 * mag, 1.0, 3.6) * ${phone ? '1.0' : '1.2'};
          gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + d * ${R.toFixed(1)}, 1.0); if (vA < 0.01) gl_Position.w = -1.0; }`,
      fragmentShader: `varying vec3 vC; varying float vA; void main(){ vec2 q = gl_PointCoord - 0.5; float f = exp(-dot(q, q) * 14.0);
        gl_FragColor = vec4(vC * vA * f, 1.0); }` });
    stars = new THREE.Points(g, m); stars.frustumCulled = false; stars.renderOrder = -999; scene.add(stars);
    // the Milky Way: faint points spread round the galactic plane, thickest toward Sagittarius
    const N = phone ? 7000 : 14000, mp = new Float32Array(N * 3), mb = new Float32Array(N);
    const gp = [-0.8676, -0.1981, 0.4560], gc = [-0.0549, -0.8734, -0.4838]; // galactic pole and centre, J2000 (x, y, z)
    const gy = [gp[1] * gc[2] - gp[2] * gc[1], gp[2] * gc[0] - gp[0] * gc[2], gp[0] * gc[1] - gp[1] * gc[0]];
    for (let i = 0; i < N; i++) {
      const l = hash(i) * 2 * Math.PI, w = (hash(i + 0.5) + hash(i + 0.7) + hash(i + 0.9) - 1.5) * 0.22 * (1.0 + 0.6 * Math.cos(l));
      const cl = Math.cos(l), sl = Math.sin(l), cb = Math.cos(w), sb = Math.sin(w);
      for (let k = 0; k < 3; k++) mp[i * 3 + k] = cb * (cl * gc[k] + sl * gy[k]) + sb * gp[k];
      mb[i] = (0.4 + 0.6 * hash(i + 0.3)) * (0.55 + 0.45 * Math.cos(l)) * (1.0 - Math.abs(w) * 2.5);
    }
    const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3)); mg.setAttribute('b', new THREE.BufferAttribute(mb, 1));
    const mm = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute float b; uniform mat3 uRot; uniform float uLimit, uT, uCover; varying float vA;
        ${CLOUD}
        void main(){ vec3 d = normalize(uRot * position);
          vA = b * clamp((uLimit - 4.6) / 1.4, 0.0, 1.0) * smoothstep(0.02, 0.3, d.y) * (1.0 - cloudAt(d, uT, uCover)) * 0.09;
          gl_PointSize = ${phone ? '6.0' : '9.0'}; gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + d * ${(R - 5).toFixed(1)}, 1.0);
          if (vA < 0.002) gl_Position.w = -1.0; }`,
      fragmentShader: `varying float vA; void main(){ vec2 q = gl_PointCoord - 0.5; gl_FragColor = vec4(vec3(0.75, 0.78, 0.9) * vA * exp(-dot(q, q) * 9.0), 1.0); }` });
    milky = new THREE.Points(mg, mm); milky.frustumCulled = false; milky.renderOrder = -999; scene.add(milky);
  }
  function kelvin(k) { // rough star colour from temperature
    const t = Math.min(1, Math.max(0, (k - 3000) / 9000));
    return [1.0 - 0.35 * t + 0.1 * (1 - t), 0.78 + 0.18 * t, 0.55 + 0.45 * t].map((v) => Math.min(1, v));
  }
  // the same cloud field as the sky dome, so stars hide behind the clouds that are drawn
  const CLOUD = `float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hs(i), hs(i + vec2(1.0, 0.0)), f.x), mix(hs(i + vec2(0.0, 1.0)), hs(i + vec2(1.0, 1.0)), f.x), f.y); }
    float fb(vec2 p){ float a = 0.5, v = 0.0; mat2 m = mat2(1.6, 1.2, -1.2, 1.6); for (int i = 0; i < ${phone ? 3 : 5}; i++) { v += a * ns(p); p = m * p + 3.7; a *= 0.5; } return v * ${phone ? '1.143' : '1.032'}; }
    float cloudField(vec2 c, float cover){ float n = fb(c + 0.35 * vec2(ns(c * 1.3 + 9.0), ns(c * 1.3 + 27.0))); return smoothstep(1.0 - cover - 0.17, 1.0 - cover + 0.10, n * 0.9 + 0.05); }
    vec2 cloudUV(vec3 d, float t){ return d.xz / (d.y + 0.16) * 1.5 + vec2(t * 0.006, -t * 0.004); }
    float cloudAt(vec3 d, float t, float cover){ return d.y < 0.015 ? 0.0 : cloudField(cloudUV(d, t), cover) * smoothstep(0.015, 0.13, d.y); }`;

  // ---- the sky dome's clouds follow the season and the rain
  function patchDome() {
    scene.traverse((o) => { if (!dome && o.isMesh && o.material && o.material.uniforms && o.material.uniforms.uZenith) dome = o; });
    if (!dome) return;
    const m = dome.material; m.uniforms.uCover = U.uCover; m.uniforms.uDay = U.uDay; m.uniforms.uMoonDir = { value: new THREE.Vector3(0, -1, 0) }; m.uniforms.uMoonB = { value: 0 };
    m.fragmentShader = `uniform vec3 uSunDir, uZenith, uHorizon, uSunCol, uMoonDir; uniform float uTime, uCover, uDay, uMoonB; varying vec3 vDir;
      ${CLOUD}
      void main(){ vec3 d = normalize(vDir); float h = clamp(d.y, 0.0, 1.0);
        vec3 col = mix(uHorizon, uZenith, pow(h, 0.52));
        float grey = smoothstep(0.55, 1.0, uCover); col = mix(col, vec3(dot(col, vec3(0.3, 0.5, 0.2))) * 0.9, grey * 0.7); // overcast greys the sky
        float sd = max(0.0, dot(d, normalize(uSunDir)));
        col += uSunCol * (pow(sd, 10.0) * 0.16 + pow(sd, 90.0) * 0.28 * (1.0 - grey) + pow(sd, 900.0) * 0.6 * (1.0 - grey) + smoothstep(0.99986, 0.99994, sd) * 3.5 * (1.0 - grey));
        float md = max(0.0, dot(d, normalize(uMoonDir))); col += vec3(0.55, 0.62, 0.78) * uMoonB * (pow(md, 60.0) * 0.12 + pow(md, 8.0) * 0.03) * (1.0 - uDay);
        float low = clamp(1.0 - uSunDir.y * 2.2, 0.0, 1.0); // low sun: the air along the horizon glows on its side and turns to rose on the other
        col = mix(col, mix(col, vec3(1.02, 0.70, 0.42), 0.55), low * uDay * exp(-h * 7.0) * (0.25 + 0.75 * pow(sd, 2.0)) * (1.0 - grey));
        col = mix(col, col * vec3(1.06, 0.93, 0.98), low * uDay * exp(-abs(h - 0.14) * 11.0) * (1.0 - sd) * 0.7);
        if (d.y > 0.015) { vec2 c = cloudUV(d, uTime); // high ice cloud drawn out by the wind, then the heaped clouds
          float ci = fb(vec2(c.x * 0.35 + c.y * 0.16, c.y * 1.5 - c.x * 0.5) + 20.0) * fb(c * 0.6 + 50.0); ci = smoothstep(0.24, 0.52, ci) * smoothstep(0.05, 0.3, d.y) * (0.10 + 0.6 * smoothstep(0.05, 0.45, uCover));
          col = mix(col, mix(vec3(0.97, 0.97, 0.98), uSunCol, 0.35 * low) * (0.12 + 0.88 * uDay), ci * (1.0 - grey) * (0.25 + 0.75 * uDay));
          float cm = cloudAt(d, uTime, uCover);
          if (cm > 0.004) { vec2 sv = normalize(uSunDir.xz + 1e-4) * mix(0.10, 0.22, low); float thick = 0.6 * cloudField(c + sv, uCover + 0.06) + 0.4 * cloudField(c + sv * 2.3, uCover + 0.04), k = cm * 0.35 + thick * 0.65; // how much cloud lies toward the sun
            vec3 lit = mix(vec3(1.0, 0.985, 0.96), uSunCol * vec3(1.0, 0.86, 0.72), low * 0.8) * (0.4 + 0.62 * uDay), shade = mix(uHorizon * vec3(0.72, 0.76, 0.84), vec3(0.42, 0.44, 0.48) * (0.15 + 0.85 * uDay), max(grey, 0.25));
            vec3 cc = mix(lit, shade, smoothstep(0.25, 0.95, k) * 0.85) + uSunCol * pow(sd, 8.0) * (1.0 - k) * 0.55 * uDay;
            cc = mix(cc, vec3(0.06, 0.07, 0.09) + vec3(0.5, 0.55, 0.65) * uMoonB * 0.12, (1.0 - uDay) * 0.85); cc = mix(cc, uHorizon, exp(-d.y * 9.0) * 0.55 * uDay);
            col = mix(col, cc, cm * (0.86 + 0.12 * grey)); } }
        gl_FragColor = vec4(col, 1.0); }`;
    m.needsUpdate = true;
  }

  // ---- the Moon: a sphere lit by the sun, with maria, earthshine and a halo
  function buildMoon() {
    const g = new THREE.PlaneGeometry(1, 1);
    const mu = { uSunH: { value: new THREE.Vector3() }, uDay: U.uDay, uCover: U.uCover, uT: U.uT };
    const m = new THREE.ShaderMaterial({ uniforms: mu, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec2 vUv; varying vec3 vDir; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vDir = normalize(w.xyz - cameraPosition);
        gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform vec3 uSunH; uniform float uDay, uCover, uT; varying vec2 vUv; varying vec3 vDir;
        ${CLOUD}
        void main(){ vec2 p = (vUv - 0.5) * 2.0; float r2 = dot(p, p);
          float halo = exp(-r2 * 0.9) * 0.05;
          if (r2 > 0.1764) { if (halo < 0.004) discard; gl_FragColor = vec4(vec3(0.6, 0.65, 0.78) * halo * (1.0 - uDay), 1.0); return; }
          vec2 q = p / 0.42; vec3 n = vec3(q, sqrt(max(0.0, 1.0 - dot(q, q))));
          float lit = smoothstep(-0.03, 0.06, dot(n, uSunH));
          float mare = ns(q * 2.6 + 3.0) * 0.6 + ns(q * 6.0) * 0.4; vec3 alb = mix(vec3(0.95, 0.93, 0.88), vec3(0.62, 0.62, 0.62), smoothstep(0.45, 0.7, mare));
          vec3 c = alb * (lit * (0.6 + 0.4 * n.z) + 0.035); // earthshine on the dark part
          float cl = cloudAt(vDir, uT, uCover);
          c *= mix(1.0, 0.25, uDay) * (1.0 - 0.85 * cl);
          gl_FragColor = vec4(c, 1.0); }` });
    moon = new THREE.Mesh(g, m); moon.frustumCulled = false; moon.renderOrder = -998; scene.add(moon);
    moonLight = new THREE.DirectionalLight(0x8ea8d8, 0); moonLight.castShadow = false; scene.add(moonLight); scene.add(moonLight.target);
  }

  // ---- rain: drops in a box that travels with the camera, all moved in the shader
  function buildRain() {
    const N = phone ? 9000 : 16000, g = new THREE.InstancedBufferGeometry(), base = new THREE.PlaneGeometry(1, 1);
    g.index = base.index; g.attributes.position = base.attributes.position; g.attributes.uv = base.attributes.uv;
    const sd = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) sd[i] = hash(i * 1.37 + 0.11);
    g.setAttribute('seed', new THREE.InstancedBufferAttribute(sd, 3)); g.instanceCount = N;
    const ru = { uT: U.uT, uAmt: { value: 0 }, uWind: { value: new THREE.Vector3() }, uDay: U.uDay };
    const m = new THREE.ShaderMaterial({ uniforms: ru, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `attribute vec3 seed; uniform float uT, uAmt; uniform vec3 uWind; varying float vA; varying vec2 vUv;
        void main(){ vec3 box = vec3(36.0, 18.0, 36.0); vec3 vel = vec3(uWind.x, -8.5, uWind.z);
          vec3 p = seed * box + vel * uT; vec3 cam = cameraPosition - vec3(box.x * 0.5, box.y * 0.45, box.z * 0.5);
          p = mod(p - cam, box) + cam;
          vec3 dir = normalize(vel), side = normalize(cross(dir, normalize(p - cameraPosition) + vec3(0.0, 0.001, 0.0)));
          vec3 w = p + side * position.x * 0.0045 * (1.0 + 0.06 * distance(p, cameraPosition)) + dir * position.y * 0.55;
          float dc = distance(p, cameraPosition); vA = step(seed.x, uAmt) * 0.42 * smoothstep(3.0, 8.0, dc) * (1.0 - smoothstep(10.0, 18.0, dc)); vUv = uv;
          gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); if (vA < 0.01) gl_Position.w = -1.0; }`,
      fragmentShader: `uniform float uDay; varying float vA; varying vec2 vUv; void main(){ float e = 1.0 - abs(vUv.x - 0.5) * 2.0;
        gl_FragColor = vec4(vec3(0.75, 0.8, 0.86) * (0.3 + 0.7 * uDay), vA * e * smoothstep(0.0, 0.3, vUv.y)); }` });
    rain = new THREE.Mesh(g, m); rain.frustumCulled = false; rain.renderOrder = 5; rain.userData.u = ru; scene.add(rain);
  }
  // which days it rains: the early rain after Sukkot, the winter rains, the late rain of Nisan
  function rainToday() {
    if (typeof cal === 'undefined') return 0;
    if (typeof weather !== 'undefined' && weather === 'rain') return 1; // the player chose the rainy season
    const m = cal.m, d = cal.d, chance = { 6: d > 22 ? 0.25 : 0, 7: 0.3, 8: 0.45, 9: 0.5, 10: 0.45, 11: 0.3, 12: 0.3, 0: 0.12 }[m] || 0;
    return hash(calJD() * 0.731) < chance ? 0.4 + 0.6 * hash(calJD() * 1.13) : 0;
  }
  function rainNow(t) {
    const r = rainToday(); if (!r) return 0;
    const jd = calJD(), h = hour, a = 4 + 12 * hash(jd + 0.3), b = a + 3 + 9 * hash(jd + 0.6); // a spell of rain in the day
    const inSpell = h > a && h < b ? 1 : h > b && h < b + 6 * hash(jd + 0.9) ? 0.35 : 0;
    return Math.min(1, r * inSpell * (0.8 + 0.2 * Math.sin(t * 0.05)));
  }

  // ---- wet stone: darker and glossier while wet (×0.52 colour at full wet), drying in the sun and wind
  const wetMats = new Set(); let wetScan = 0, wetApplied = -1;
  function applyWet(w) {
    if ((wetScan++ % 300) === 0) scene.traverse((o) => { if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh && !o.userData.shared) return;
      for (const m of [].concat(o.material)) if (m && m.isMeshStandardMaterial && !m.transparent && !m.userData.wet0) { m.userData.wet0 = [m.color.clone(), m.roughness]; wetMats.add(m); } });
    if (Math.abs(w - wetApplied) < 0.02 && !(wetScan % 300 === 1)) return; wetApplied = w;
    for (const m of wetMats) { const [c, r] = m.userData.wet0; m.color.copy(c).multiplyScalar(1 - 0.48 * w); m.roughness = r * (1 - 0.55 * w); }
  }

  // ---- dust in the sunbeams and bats at dusk
  function buildMotes() {
    const N = phone ? 500 : 1200, pos = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) pos[i] = hash(i * 0.917 + 3.3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mu = { uT: U.uT, uSun: { value: new THREE.Vector3(0, 1, 0) }, uAmt: { value: 0 }, uWind: { value: new THREE.Vector3() } };
    const m = new THREE.ShaderMaterial({ uniforms: mu, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `uniform float uT, uAmt; uniform vec3 uSun, uWind; varying float vA;
        void main(){ vec3 box = vec3(14.0, 6.0, 14.0); vec3 p = position * box + uWind * uT * 0.3 + vec3(sin(uT * 0.3 + position.y * 40.0), sin(uT * 0.21 + position.x * 30.0) * 0.4, cos(uT * 0.27 + position.z * 50.0)) * 0.4;
          vec3 cam = cameraPosition - vec3(7.0, 2.0, 7.0); p = mod(p - cam, box) + cam;
          vec3 v = normalize(p - cameraPosition); float fw = pow(max(dot(v, uSun), 0.0), 8.0); // only against the light
          float d = distance(p, cameraPosition); vA = uAmt * fw * smoothstep(0.5, 2.0, d) * (1.0 - smoothstep(5.0, 7.0, d));
          gl_PointSize = 2.0; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); if (vA < 0.01) gl_Position.w = -1.0; }`,
      fragmentShader: `varying float vA; void main(){ gl_FragColor = vec4(vec3(1.0, 0.92, 0.75) * vA, 1.0); }` });
    motes = new THREE.Points(g, m); motes.frustumCulled = false; motes.userData.u = mu; scene.add(motes);
    // bats: a few small dark wings circling over the roofs at dusk
    const bg = new THREE.InstancedBufferGeometry(), bp = new Float32Array([0, 0, 0, -1, 0, -0.3, -0.5, 0, 0.35, 0, 0, 0, 1, 0, -0.3, 0.5, 0, 0.35]);
    bg.setAttribute('position', new THREE.BufferAttribute(bp, 3)); const ph = new Float32Array(9); for (let i = 0; i < 9; i++) ph[i] = hash(i + 7.7);
    bg.setAttribute('ph', new THREE.InstancedBufferAttribute(ph, 1)); bg.instanceCount = 9;
    const bu = { uT: U.uT, uC: { value: new THREE.Vector3() }, uOn: { value: 0 } };
    const bm = new THREE.ShaderMaterial({ uniforms: bu, side: THREE.DoubleSide,
      vertexShader: `attribute float ph; uniform float uT, uOn; uniform vec3 uC;
        void main(){ float a = uT * (1.1 + ph) + ph * 40.0, r = 9.0 + 14.0 * ph; vec3 c = uC + vec3(cos(a) * r + sin(a * 2.7) * 3.0, 9.0 + 5.0 * ph + sin(a * 3.1) * 1.5, sin(a) * r);
          vec3 p = position * 0.16; p.y += abs(position.x) * sin(uT * 22.0 + ph * 9.0) * 0.12; float h = a + 1.57;
          p.xz = mat2(cos(h), -sin(h), sin(h), cos(h)) * p.xz;
          gl_Position = projectionMatrix * viewMatrix * vec4(c + p, 1.0); if (uOn < 0.5) gl_Position.w = -1.0; }`,
      fragmentShader: `void main(){ gl_FragColor = vec4(0.03, 0.025, 0.02, 1.0); }` });
    bats = new THREE.Mesh(bg, bm); bats.frustumCulled = false; bats.userData.u = bu; scene.add(bats);
  }

  // ---- sunlight under cloud: scale street.js light while overcast, without compounding it
  let lightBase = null, lightOut = null;
  function dimLight(light, k) {
    const cur = light.direct;
    if (!lightOut || cur.some((v, i) => Math.abs(v - lightOut[i]) > 1e-6)) lightBase = cur.slice();
    lightOut = lightBase.map((v) => v * k); for (let i = 0; i < 3; i++) cur[i] = lightOut[i];
  }

  let lastT = 0;
  fx.push((t, camera, player, dayness, light) => {
    THREE = window.THREE; scene = window.__scene;
    if (!built) { if (!THREE || !scene || !window.__STARS_B64) return; built = true; buildStars(); buildMoon(); buildRain(); buildMotes(); patchDome(); }
    const dt = Math.min(0.5, Math.max(0, t - lastT)); lastT = t;
    updateAstro();
    U.uT.value = t; U.uDay.value = dayness;
    // weather
    const r = rainNow(t), m = typeof cal !== 'undefined' ? cal.m : 1;
    const seasonCover = { 3: 0.04, 4: 0.04, 5: 0.08, 6: 0.25, 7: 0.4, 8: 0.5, 9: 0.55, 10: 0.5, 11: 0.4, 12: 0.4, 0: 0.3, 1: 0.18, 2: 0.1 }[m] ?? 0.3;
    sky.rain += (r - sky.rain) * Math.min(1, dt * 0.2);
    sky.cover = Math.min(0.97, seasonCover + 0.25 * (rainToday() > 0 ? 1 : 0) + 0.45 * sky.rain);
    U.uCover.value += (sky.cover - U.uCover.value) * Math.min(1, dt * 0.3);
    const wind = window.__wind || { x: 0, z: 1, speed: 2 };
    sky.wet = Math.max(0, Math.min(1, sky.wet + dt / 60 * (sky.rain > 0.05 ? sky.rain * 0.9 : -(0.04 + 0.12 * dayness + 0.02 * wind.speed)))); // game minutes go by 30x
    window.__raining = sky.rain;
    applyWet(sky.wet);
    dimLight(light, 1 - 0.55 * smoothstep(0.55, 0.97, U.uCover.value));
    rain.userData.u.uAmt.value = sky.rain; rain.userData.u.uWind.value.set(wind.x * wind.speed * 0.5, 0, wind.z * wind.speed * 0.5); rain.visible = sky.rain > 0.02;
    // stars: the limiting magnitude falls with twilight, moonlight and cloud
    const moonB = sky.moonUp > 0 ? sky.moonIllum * Math.min(1, sky.moonUp * 3) : 0;
    U.uLimit.value = 6.2 - 9 * Math.pow(dayness, 0.5) - 1.6 * moonB - (player.x > -940 && player.x < 330 && player.z > -980 && player.z < 1550 ? 0.4 : 0); // lamps of the city
    stars.visible = milky.visible = U.uLimit.value > 0.5;
    // moon
    if (sky.moonDir) {
      const md = sky.moonDir, D = R - 20, size = D * Math.tan(0.00454) * 2 / 0.42 * (phone ? 2.6 : 2.2); // drawn larger than life, as the eye sees it near the horizon
      moon.position.set(camera.position.x + md[0] * D, camera.position.y + md[1] * D, camera.position.z + md[2] * D);
      moon.lookAt(camera.position); moon.scale.set(size, size, 1); moon.visible = md[1] > -0.02;
      // the sun's direction in the moon quad's frame (x right, y up, z toward the viewer), from the true sun even below the horizon
      const sd = sky.sunDir || [light.sun[0], light.sun[1], light.sun[2]];
      const toSun = new THREE.Vector3(sd[0], sd[1], sd[2]).multiplyScalar(1.496e8).sub(new THREE.Vector3(md[0], md[1], md[2]).multiplyScalar(3.84e5)).normalize();
      const zf = new THREE.Vector3(-md[0], -md[1], -md[2]).normalize(), xf = new THREE.Vector3(0, 1, 0).cross(zf).normalize(), yf = new THREE.Vector3().crossVectors(zf, xf);
      toSun.set(toSun.dot(xf), toSun.dot(yf), toSun.dot(zf));
      moon.material.uniforms.uSunH.value.copy(toSun);
      if (dome) { dome.material.uniforms.uMoonDir.value.set(md[0], md[1], md[2]); dome.material.uniforms.uMoonB.value = moonB; }
      moonLight.intensity = 0.35 * moonB * (1 - dayness) * (1 - 0.8 * U.uCover.value);
      moonLight.position.set(player.x + md[0] * 80, player.y + md[1] * 80, player.z + md[2] * 80); moonLight.target.position.set(player.x, player.y, player.z);
    }
    // dust and bats
    const sun = light.sun, summer = m >= 1 && m <= 6 ? 1 : 0.35;
    motes.userData.u.uSun.value.set(sun[0], sun[1], sun[2]).normalize();
    motes.userData.u.uAmt.value = dayness * summer * (1 - sky.wet) * (1 - THREE.MathUtils.smoothstep(sun[1], 0.25, 0.6)) * 0.55;
    motes.userData.u.uWind.value.set(wind.x, 0, wind.z);
    const mins = typeof times !== 'undefined' ? hour * 60 - times.set : 999;
    bats.userData.u.uOn.value = mins > -10 && mins < 70 && sky.rain < 0.1 ? 1 : 0; bats.userData.u.uC.value.set(player.x, player.y, player.z);
  });
  function smoothstep(a, b, x) { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
})();

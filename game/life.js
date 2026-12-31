'use strict';
// The city's economy (after The Free Game): workshops turn raw goods into wares on the Hebrew calendar,
// stocks move prices, and what people say comes from the state of the city, not from fixed lines.
// Runs after street.js and reads its globals: cal, hour, times, solar, feast, sabbathNow, calWeekday, calFeastName, Caravan.
(() => {
  // Loaf: a pundion, two issars (M. Peah 8:7). Sheep: a sela, with its libations (M. Menahot 13:8). Doves: a quarter denarius at the low (M. Keritot 1:7). The rest is a guess.
  // name: [Hebrew, base price in issars (24 to the denarius, a day's wage), target stock]
  const G = {
    olives: ['זיתים', 1, 40], oil: ['כד שמן', 6, 20], clay: ['חומר', 1, 30], jars: ['כד חרס', 4, 30],
    grain: ['שעורה וחיטה', 1, 40], flour: ['קמח', 1, 30], bread: ['כיכר לחם', 2, 40],
    wool: ['צמר', 2, 15], cloth: ['רצועה ארוגה', 3, 15], sheep: ['כבש', 96, 30], doves: ['זוג תורים', 6, 40],
  };
  const stock = {}; for (const k in G) stock[k] = G[k][2];
  const month = () => cal.m; // Nisan = 0
  const harvest = () => ({ olives: month() === 6 || month() === 7, barley: month() === 0, wheat: month() === 2 });
  const siege = () => month() === 6 || month() === 7; // Cestius Gallus, Tishrei to Marheshvan 66
  const erevShabbat = () => calWeekday() === 5 && hour * 60 < times.set;
  const working = () => !sabbathNow() && hour >= 6 && hour < 18;
  // workshops: inputs -> outputs per game hour while people work
  const shops = [
    { who: 'potter', use: { clay: 2 }, make: { jars: 2 } },
    { who: 'press', use: { olives: 4, jars: 1 }, make: { oil: 1 } },
    { who: 'mill', use: { grain: 3 }, make: { flour: 3 } },
    { who: 'baker', use: { flour: 2 }, make: { bread: 6 }, early: true },
    { who: 'weaver', use: { wool: 1 }, make: { cloth: 1 } },
  ];
  const state = {}; // who -> 'ok' | 'short:<good>' | 'full' | 'rest'
  let lastH = null;
  function step(dh) {
    const h = harvest(), sab = sabbathNow(), pilgrims = feast ? 4 : 1, cut = siege() ? 0.35 : 1;
    // what comes in from the fields, flocks and clay pits
    const add = (g, n) => { stock[g] = Math.min(G[g][2] * 3, stock[g] + n * dh); };
    if (!sab) {
      add('olives', (h.olives ? 8 : 0.5) * cut); add('grain', (h.barley || h.wheat ? 5 : 1.5) * cut);
      add('clay', 4 * cut); add('wool', 0.8 * cut); add('sheep', 0.65 * cut * (feast ? 6 : 1)); add('doves', 0.95 * cut * (feast ? 4 : 1)); // about what is bought, so the price rests near its base
    }
    // workshops
    for (const s of shops) {
      if (sab) { state[s.who] = 'rest'; continue; }
      if (!(working() || s.early && hour >= 3 && hour < 18)) { state[s.who] = 'rest'; continue; }
      const out = Object.keys(s.make)[0];
      if (stock[out] > G[out][2] * 2) { state[s.who] = 'full'; continue; }
      let f = (s.who === 'baker' && erevShabbat()) ? 2 : 1;
      const lack = Object.keys(s.use).find((g) => stock[g] < s.use[g] * f * dh);
      if (lack) { state[s.who] = 'short:' + lack; continue; }
      for (const g in s.use) stock[g] -= s.use[g] * f * dh;
      for (const g in s.make) stock[g] += s.make[g] * f * dh;
      state[s.who] = f > 1 ? 'double' : 'ok';
    }
    // what the city eats and buys; nothing is bought on the Sabbath
    if (!sab && hour >= 6 && hour < 21) {
      const take = (g, n) => { stock[g] = Math.max(0, stock[g] - n * dh); };
      take('bread', erevShabbat() ? 9 : 5); take('oil', 0.8); take('jars', 0.6); take('cloth', 0.3);
      take('sheep', 1 * pilgrims * (feast ? 2 : 1)); take('doves', 1.5 * pilgrims);
    }
  }
  // price = base × (target / stock)^0.5, kept between half and three times the base
  const price = (g) => { const [, base, target] = G[g]; return Math.max(1, Math.round(base * Math.min(3, Math.max(0.5, Math.sqrt(target / Math.max(1, stock[g])))))); };
  function tick() {
    if (typeof hour !== 'number' || typeof cal === 'undefined') return;
    if (lastH == null) { const h0 = hour; for (let d = 0; d < 2; d++) for (let i = 0; i < 24; i++) { hour = i; step(1); } hour = h0; lastH = hour; return; } // settle two days' worth on start
    let dh = hour - lastH; if (dh < 0) dh += 24; lastH = hour;
    if (dh < 6) step(dh); // dh = 0 while the clock is stopped still refreshes who is at work
    // the wares the player can buy follow the market, within half again of their old price, so the errands stay possible
    if (typeof Caravan !== 'undefined') {
      const keep = (k, g, base) => { Caravan.prices[k] = Math.max(Math.ceil(base * 0.5), Math.min(Math.floor(base * 1.5), price(g))); };
      keep('jug', 'jars', 4); keep('bread', 'bread', 2); keep('strap', 'cloth', 3);
    }
  }
  setInterval(tick, 2000); // a game minute
  // ---- what people say, from the state of the city ----
  const name = (g) => G[g][0];
  function reason(who) {
    const st = state[who] || 'ok';
    if (sabbathNow()) return null;
    if (who === 'potter') {
      if (st === 'short:clay') return siege() ? 'אין חומר. מאז שהרומאים חונים על הצופים, העגלות מגיא בן הינום לא עולות.' : 'אין חומר. העגלות מבורות החומר בגיא בן הינום עוד לא הגיעו.';
      if (st === 'full') return 'המדפים מלאים כדים. בית הבד עוד לא ביקש, אז אני מוכר בזול.';
      return 'בית הבד מחכה לכדים לשמן, אז אני ליד האובניים מהבוקר. כד אחד ב־' + price('jars') + ' איסרים.';
    }
    if (who === 'baker') {
      if (st === 'double') return 'ערב שבת, לחם כפול. עד השקיעה התנור לא נח.';
      if (st === 'short:flour') return 'הקמח נגמר. הטוחנים מחכים ל' + (harvest().barley ? 'שעורה החדשה' : 'שעורה ממישור החוף') + '.';
      return 'כיכר ב־' + price('bread') + ' איסרים' + (price('bread') > 2 ? '. הקמח התייקר, מה אעשה.' : '. הלחם עוד חם.');
    }
    if (who === 'weaver') {
      if (st === 'short:wool') return 'נגמר הצמר. הרועים מחכים לגזיזה.';
      return 'רצועה ארוגה ב־' + price('cloth') + ' איסרים. את הצמר צובעים לנו בשורש הפואה.';
    }
    if (who === 'merchant') {
      if (siege()) return 'הדרכים סגורות מאז שקסטיוס עלה על העיר. מה שיש במחסן, זה מה שיש. שמן ב־' + price('oil') + ' איסרים לכד.';
      if (harvest().olives) return 'עונת המסיק. בכל הכפרים מוציאים שמן, וכד עולה רק ' + price('oil') + ' איסרים.';
      if (feast) return 'העיר מלאה עולי רגל. כבש לקורבן עולה עכשיו ' + price('sheep') + ' איסרים, וזוג תורים ' + price('doves') + '.';
      return 'שמן ב־' + price('oil') + ' איסרים לכד, לחם ב־' + price('bread') + '. ' + (price('oil') > 6 ? 'השמן יקר השנה.' : 'המחירים הוגנים.');
    }
    if (who === 'local') {
      if (siege()) return price('bread') > 2 ? 'שמעת? הרומאים על הר הצופים. הלחם כבר עולה ' + price('bread') + ' איסרים.' : 'שמעת? הרומאים על הר הצופים. כולם קונים קמח ושמן למלאי.';
      if (erevShabbat() && hour > 12) return 'ערב שבת. כולם רצים לקנות לחם כפול לפני השקיעה.';
      if (__marketDay()) return 'יום שוק היום. בני הכפרים באו לעיר למכור, וגם לשמוע את התורה בבית הכנסת.';
      if (harvest().olives) return 'כל המשפחה שלי במסיק בהר הזיתים. בעיר נשארו רק הזקנים.';
      if (harvest().barley) return 'הביאו את העומר למקדש. עכשיו מותר לאכול מהשעורה החדשה.';
      if (harvest().wheat) return 'קציר החיטים. עוד מעט שבועות, והכפרים יעלו עם הביכורים.';
      return null;
    }
    if (who === 'pilgrim') {
      if (feast) return 'עלינו מהגליל לחג. את הכבש קנינו ב־' + price('sheep') + ' איסרים, יקר מאוד.';
      return null;
    }
    return null;
  }
  window.__marketDay = () => (calWeekday() === 1 || calWeekday() === 4) && hour > 6 && hour < 14 && !feast; // the villages come to town on Monday and Thursday (M. Megillah 1:1)
  window.cityEcon = { stock, price, reason, state, name };
})();

'use strict';
// The living city after dark and at the hearth (after WITHIN): lamps that burn in some homes and not others,
// the pools of light they throw on the street, smoke from courtyard ovens at baking time, and one wind for
// everything that moves in the air. Each effect is one instanced draw; the work is done in the shaders.
// Reads street.js globals: hour, times, sabbathNow, calWeekday, townsfolk, cityEcon (sim.js).
(() => {
  const fx = window.__frameFX || (window.__frameFX = []);
  // ---- one wind (Three World): the afternoon sea breeze comes from the west-northwest, the night wind
  // falls off the hills from the east. Direction is in game axes (+x north, +z east).
  const wind = window.__wind = { x: 0, z: 1, speed: 2 };
  function windStep(t) {
    const h = typeof hour === 'number' ? hour : 12;
    const sea = Math.max(0, Math.min(1, (h - 10) / 3)) * Math.max(0, Math.min(1, (21 - h) / 3));
    const a = (sea > 0.5 ? 1.37 : -1.6) + 0.25 * Math.sin(t * 0.013) + 0.1 * Math.sin(t * 0.071); // angle from +x
    wind.x = Math.cos(a); wind.z = Math.sin(a);
    wind.speed = (1.2 + 3.4 * sea) * (0.75 + 0.25 * Math.sin(t * 0.48) + 0.12 * Math.sin(t * 1.21 + 0.6));
  }

  // ---- how many homes have a lamp burning, from the hour and the day
  function lampShare() {
    if (typeof times === 'undefined') return 0.6;
    const m = hour * 60, set = times.set, rise = times.rise;
    const fri = calWeekday() === 5, sab = typeof sabbathNow === 'function' && sabbathNow();
    // Shabbat lamps are lit before sunset on Friday and burn through the night
    if (fri && m > set - 25 || sab && (m > set || m < rise)) return 0.95;
    if (m > set - 15 && m < set + 150) return 0.15 + 0.6 * Math.min(1, (m - set + 15) / 45);
    if (m >= set + 150) return Math.max(0.1, 0.75 - 0.65 * (m - set - 150) / 150); // people go to sleep
    if (m < rise && m > rise - 100) return 0.3; // bakers and the morning prayer
    return 0.1;
  }

  let built = false, pools = null, smoke = null, ovens = [], poolU = null, smokeU = null, lastOn = -1;
  function build() {
    const THREE = window.THREE, scene = window.__scene, kit = window.__villageKit && window.__villageKit.jerusalem; // the doors of the houses that stand today (city/houses.js), and the old ones that are left
    if (!THREE || !scene || !kit || !window.__doorways) return;
    const list = window.__doorways.concat(kit.doors.map((d) => [d.x, d.y, d.z, 0, 0, d.nx, d.nz, 1.46, 2.4])); if (!list.length) return;
    built = true;
    const n = list.length;
    // pools of lamplight on the street in front of lit doorways
    poolU = { uFlame: { value: 0 }, uLit: { value: 0.6 }, uT: { value: 0 } };
    const pg = new THREE.PlaneGeometry(1, 1); pg.rotateX(-Math.PI / 2);
    const pm = new THREE.ShaderMaterial({
      uniforms: poolU, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      vertexShader: `attribute float seed; varying vec2 vUv; varying float vOn; varying float vSeed; uniform float uLit;
        void main(){ vUv = uv; vSeed = seed; vOn = step(fract(seed * 0.731), uLit);
          gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform float uFlame, uT; varying vec2 vUv; varying float vOn; varying float vSeed;
        void main(){ if (vOn < 0.5) discard;
          vec2 p = vec2((vUv.x - 0.5) * 2.0, vUv.y * 1.25 - 0.05); // the light spreads out from the sill
          float f = exp(-3.2 * dot(p, p)) * smoothstep(0.0, 0.12, vUv.y);
          float fl = 1.0 + 0.1 * sin(uT * 11.0 + vSeed * 7.0) + 0.06 * sin(uT * 23.7 + vSeed);
          gl_FragColor = vec4(vec3(1.0, 0.55, 0.22) * f * uFlame * fl * 0.55, 1.0); }`,
    });
    pools = new THREE.InstancedMesh(pg, pm, n);
    const seeds = new Float32Array(n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    list.forEach((d, i) => {
      const nx = d[5], nz = d[6], L = Math.hypot(nx, nz) || 1, ox = nx / L, oz = nz / L;
      const w = (d[7] || 1.46) * 2.6, depth = 3.4;
      Q.setFromAxisAngle(up, Math.atan2(ox, oz)); // plane's +v (uv.y) runs out from the door
      P.set(d[0] + ox * depth * 0.5, d[1] + 0.03, d[2] + oz * depth * 0.5);
      // the plane's local z (after rotateX) points along -uv.y, so flip it to run outward
      S.set(w, 1, -depth); M.compose(P, Q, S); pools.setMatrixAt(i, M);
      seeds[i] = (i * 0.618) % 1 * 50; // the doorway mesh uses the same seed per door
    });
    pg.setAttribute('seed', new THREE.InstancedBufferAttribute(seeds, 1));
    pools.frustumCulled = false; pools.renderOrder = 2; scene.add(pools);

    // smoke from courtyard ovens (tabun) behind every fourth house, and from the baker's oven in the craft lane
    list.forEach((d, i) => {
      if (i % 4) return;
      const nx = d[5], nz = d[6], L = Math.hypot(nx, nz) || 1;
      ovens.push([d[0] - nx / L * 5, d[1] + 5.5, d[2] - nz / L * 5, seeds[i]]); // the plume shows above the roofs
    });
    if (typeof townsfolk !== 'undefined') ovens.push([-503.83, (typeof height === 'function' ? height(-503.83, -160.09) : 0) + 1.3, -160.09, 99]);
    const PER = 12, m = ovens.length * PER;
    smokeU = { uT: { value: 0 }, uWind: { value: new THREE.Vector3(0, 0, 1) }, uSun: { value: new THREE.Color(1, 1, 1) }, uDay: { value: 1 } };
    const sg = new THREE.PlaneGeometry(1, 1);
    const org = new Float32Array(m * 3), ph = new Float32Array(m), on = new Float32Array(m);
    ovens.forEach((o, k) => { for (let j = 0; j < PER; j++) { const i = k * PER + j; org[i * 3] = o[0]; org[i * 3 + 1] = o[1]; org[i * 3 + 2] = o[2]; ph[i] = j / PER + o[3] * 0.0137; } });
    sg.setAttribute('origin', new THREE.InstancedBufferAttribute(org, 3));
    sg.setAttribute('phase', new THREE.InstancedBufferAttribute(ph, 1));
    const onAttr = new THREE.InstancedBufferAttribute(on, 1); onAttr.setUsage(THREE.DynamicDrawUsage); sg.setAttribute('on', onAttr);
    const sm = new THREE.ShaderMaterial({
      uniforms: smokeU, transparent: true, depthWrite: false,
      vertexShader: `attribute vec3 origin; attribute float phase; attribute float on; uniform float uT; uniform vec3 uWind;
        varying vec2 vUv; varying float vA; varying float vU;
        void main(){ float u = fract(uT * 0.055 + phase); vU = u; vUv = uv;
          vec3 c = origin + vec3(0.0, u * 9.0, 0.0) + uWind * (u * u * 7.0) + vec3(sin(phase * 40.0 + uT * 0.6), 0.0, cos(phase * 31.0 + uT * 0.5)) * u * 0.6;
          float size = 1.0 + u * 3.6;
          vec4 mv = viewMatrix * vec4(c, 1.0); mv.xy += position.xy * size;
          vA = on * smoothstep(0.0, 0.08, u) * (1.0 - u) * 0.9;
          gl_Position = projectionMatrix * mv; if (on < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
      fragmentShader: `uniform vec3 uSun; uniform float uDay; varying vec2 vUv; varying float vA; varying float vU;
        void main(){ vec2 p = vUv - 0.5; float r = dot(p, p) * 4.0; float a = vA * exp(-3.0 * r) * (1.0 - smoothstep(0.7, 1.0, r));
          if (a < 0.01) discard;
          vec3 col = mix(vec3(0.2, 0.2, 0.22), vec3(0.55, 0.54, 0.56) * uSun, 0.35 + 0.4 * vU) * (0.18 + 0.82 * uDay); // wood smoke: dark at the vent, paler as it thins
          gl_FragColor = vec4(col, min(0.75, a * 1.1)); }`,
    });
    smoke = new THREE.InstancedMesh(sg, sm, m); smoke.frustumCulled = false; smoke.renderOrder = 3; scene.add(smoke);
    smoke.userData.on = onAttr; smoke.userData.per = PER;
  }
  // who is baking: the house ovens in the early morning and before dusk, never on the Sabbath; the baker by sim.js
  function ovenOn(k, seed) {
    if (typeof times === 'undefined' || (typeof sabbathNow === 'function' && sabbathNow())) return false;
    const m = hour * 60, fri = calWeekday() === 5;
    if (seed === 99) { const st = window.cityEcon && cityEcon.state.baker; return st ? st === 'ok' || st === 'double' : m > times.rise - 120 && m < times.noon; }
    const pick = (seed * 0.377) % 1;
    if (m > times.rise - 50 && m < times.rise + 110) return pick < 0.55;
    if (m > times.set - (fri ? 240 : 100) && m < times.set - 10) return pick < (fri ? 0.85 : 0.4); // Friday: everything for the Sabbath is baked before sunset
    return false;
  }
  fx.push((t, camera, player, dayness, light) => {
    windStep(t);
    if (!built) { build(); if (!built) return; }
    const flame = (1 - dayness) * (0.6 + 0.4 * (light.flame || 0)), share = lampShare();
    if (window.__doorU) window.__doorU.uLit.value = share;
    poolU.uFlame.value = flame; poolU.uLit.value = share; poolU.uT.value = t; pools.visible = flame > 0.02;
    smokeU.uT.value = t; smokeU.uWind.value.set(wind.x, 0, wind.z).multiplyScalar(0.3 + 0.2 * wind.speed);
    smokeU.uDay.value = 0.15 + 0.85 * dayness;
    const minute = Math.floor(hour * 60);
    if (minute !== lastOn) {
      lastOn = minute;
      const a = smoke.userData.on.array, per = smoke.userData.per; let any = false;
      ovens.forEach((o, k) => { const v = ovenOn(k, o[3]) ? 1 : 0; any = any || v > 0; for (let j = 0; j < per; j++) a[k * per + j] = v; });
      smoke.userData.on.needsUpdate = true; smoke.visible = any;
    }
  });

  // ---- fields of barley and wheat round the villages (after Explore Painting): real stalks near the player,
  // swaying in the one wind and pressed aside where the player or the horse walks; they thin out with distance.
  // The crop follows the Hebrew calendar: green in winter, barley ripe by the Omer in Nisan, wheat by Shavuot, stubble in summer.
  const phone = /Mobi|Android|iPhone|iPad/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent));
  const R = phone ? 10 : 14, STEP = phone ? 0.34 : 0.3, MAXN = Math.ceil(Math.PI * R * R / (STEP * STEP) * 1.05);
  const CR = phone ? 140 : 220, CS = phone ? 2 : 1.6; // the canopy: the field seen as a whole, out to CR metres
  let villages = null, field = null, canopy = null, fieldU = null, fieldAt = null, canopyAt = null;
  Promise.all(['sites', 'hamlets'].map((f) => { const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 60000); return fetch(`land/${f}.json?v=121`, { signal: ctl.signal }).then((r) => { if (!r.ok) throw Error(f + ' ' + r.status); return r.json(); }).finally(() => clearTimeout(timer)); })).then(([j, small]) => {
    const skip = new Set(['feshkha', 'engedi', 'jericho_town', 'phasaelis', 'archelais']); // oases of palms and balsam, not grain
    villages = j.sites.filter((v) => (v.type === 'village' || v.type === 'town') && !skip.has(v.id))
      .map((v) => [6 - v.z, v.x + 25, v.r || 95 + Math.sqrt(v.houses || 30) * 9]) // game x, z and the radius of the houses
      .concat(small.map(([, la, lo, n]) => [6 + (la - 31.7781) * 111000, 25 + (lo - 35.2354) * 94370, 45 + Math.sqrt(n) * 9, 150 + Math.sqrt(n) * 45])); // a hamlet tills less land
  }).catch((e) => { console.warn('villages', e); window.__faults?.note('villages not loaded: ' + (e && e.message || e)); });
  const hash = (x, z) => { const h = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return h - Math.floor(h); };
  // crop stage: [height in m, ripeness 0 green .. 1 gold, 1 = stubble] for barley and wheat
  function crop() {
    const m = typeof cal !== 'undefined' ? cal.m : 1, d = typeof cal !== 'undefined' ? cal.d : 16;
    const T = { 6: null, 7: null, 8: [0.12, 0, 0], 9: [0.25, 0, 0], 10: [0.4, 0, 0], 11: [0.6, 0.05, 0], 12: [0.6, 0.05, 0] };
    if (m in T) return T[m] && [T[m], T[m]];
    if (m === 0) return [[0.85, d > 10 ? 0.9 : 0.6, 0], [0.8, 0.15, 0]];
    if (m === 1) return [[0.14, 1, 1], [0.95, d > 10 ? 0.75 : 0.5, 0]];
    if (m === 2) return [[0.14, 1, 1], d > 15 ? [0.14, 1, 1] : [1.0, 1, 0]];
    return [[0.1, 1, 1], [0.1, 1, 1]]; // Tammuz to Elul: stubble, gleaned
  }
  // the villages whose fields may reach a square of 128 m, in the order of the list: over a thousand are too many to ask for every blade
  const nearby = new Map(), villagesAt = (x, z) => {
    const i = Math.floor(x / 128), k = Math.floor(z / 128), key = i * 65536 + k; let L = nearby.get(key);
    if (!L) { if (nearby.size > 500) nearby.clear(); const cx = (i + 0.5) * 128, cz = (k + 0.5) * 128; nearby.set(key, L = villages.filter((v) => Math.hypot(cx - v[0], cz - v[1]) < (v[3] || 560) + 91)); }
    return L;
  };
  function inField(x, z) {
    if (!villages || !window.__regions) return -1;
    if (Math.hypot(x - 11930, z + 11720) < 330) return -1; // not on the stony descent of Beth Horon
    if (x < 340 && x > -950 && z < 1560 && z > -990) return -1; // not inside the city box
    let near = null;
    for (const v of villagesAt(x, z)) { const d = Math.hypot(x - v[0], z - v[1]); if (d < (v[3] || 560) && d > v[2]) { near = v; break; } }
    if (!near) return -1;
    // plots of about 24 x 16 m with a path between; some lie fallow
    const px = Math.floor(x / 24), pz = Math.floor(z / 16), fx = x / 24 - px, fz = z / 16 - pz;
    if (fx < 0.05 || fz < 0.08) return -1;
    const ph = hash(px, pz); if (ph > 0.7) return -1;
    if (window.__regions.onRoad && window.__regions.onRoad(x, z, 4)) return -1; // asked last: it is the slow question
    return ph < 0.33 ? 0 : 1; // barley or wheat
  }
  // no field stands in the sea
  const flatAt = (x, z, y) => { const h = window.__regions.heightAt; return y > window.__seaAt(x, z) + 0.8 && Math.abs(h(x + 2, z) - y) < 0.5 && Math.abs(h(x, z + 2) - y) < 0.5; };
  const SHARED = `uniform float uT; uniform vec3 uWind, uB, uW; uniform vec4 uPush;
    vec3 stage(float kind){ return kind < 0.5 ? uB : uW; }
    float gustAt(vec2 xz){ vec2 w = normalize(uWind.xz + 1e-4); float s = dot(xz, w) * 0.16 - uT * (0.9 + 0.5 * uWind.y);
      return 0.5 + 0.5 * sin(s) * sin(s * 0.37 + dot(xz, vec2(-w.y, w.x)) * 0.05); }
    vec3 cropColor(float ripe, float seed, float top){
      vec3 green = mix(vec3(0.16, 0.25, 0.07), vec3(0.3, 0.37, 0.1), seed);
      vec3 gold = mix(vec3(0.6, 0.47, 0.2), vec3(0.76, 0.62, 0.32), seed);
      return mix(green, gold, clamp(ripe + (seed - 0.5) * 0.15, 0.0, 1.0)) * mix(1.0, mix(0.85, 1.15, ripe), top); }
    vec3 lightIt(vec3 c, float side, float ao){ return c * (uSunCol * (0.35 + 0.65 * max(uSun.y, 0.0) * (0.8 + 0.4 * side)) * uDay + vec3(0.12, 0.14, 0.18) * (0.4 + 0.6 * uDay)) * ao; }`;
  function buildField() {
    const THREE = window.THREE, scene = window.__scene;
    fieldU = { uT: { value: 0 }, uWind: { value: new THREE.Vector3(0, 0, 1) }, uPush: { value: new THREE.Vector4(0, 0, 0, 1) }, uCam: { value: new THREE.Vector3() },
      uR: { value: R }, uCR: { value: CR }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color(1, 1, 1) }, uDay: { value: 1 },
      uB: { value: new THREE.Vector3(0.8, 0.5, 0) }, uW: { value: new THREE.Vector3(0.8, 0.5, 0) } };
    // near: one clump of eight stalks, three bends each, an ear on top (uv.y > 0.8); one per STEP cell
    const pos = [], uv = [], idx = [];
    for (let k = 0; k < 8; k++) {
      const a = k * 2.4 + 0.3, r = 0.03 + 0.12 * ((k * 0.37) % 1), ox = Math.cos(a) * r, oz = Math.sin(a) * r, lean = 0.08 * ((k * 0.71) % 1 - 0.5);
      const rx = Math.cos(a + 1.3), rz = Math.sin(a + 1.3), base = pos.length / 3, hk = 0.85 + 0.3 * ((k * 0.53) % 1);
      for (let j = 0; j <= 3; j++) {
        const t = j / 3, w = t > 0.7 ? 0.02 : 0.009, y = t * hk;
        for (const sgn of [-1, 1]) { pos.push(ox + lean * t * t + rx * w * sgn, y, oz + rz * w * sgn); uv.push(sgn > 0 ? 1 : 0, t); }
      }
      for (let j = 0; j < 3; j++) { const q = base + j * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
    }
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const at = new THREE.InstancedBufferAttribute(new Float32Array(MAXN * 4), 4); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute('inst', at); g.instanceCount = 0;
    const mat = new THREE.ShaderMaterial({ uniforms: fieldU, side: THREE.DoubleSide,
      vertexShader: `attribute vec4 inst; uniform vec3 uCam; uniform float uR; uniform vec3 uSun, uSunCol; uniform float uDay;
        ${SHARED}
        varying vec3 vCol;
        void main(){ float kind = floor(inst.w / 4.0), seed = fract(inst.w); vec3 st = stage(kind);
          vec3 base = inst.xyz; float d = distance(base.xz, uCam.xz);
          float hgt = st.x * (0.9 + 0.2 * seed) * smoothstep(uR, uR * 0.7, d); // sink into the canopy between 0.7 R and R
          vec3 p = position; float a = seed * 6.283; p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
          p *= vec3(1.0 + 0.3 * st.x, hgt, 1.0 + 0.3 * st.x);
          float t = uv.y, bend = t * t, g = gustAt(base.xz);
          vec2 sway = uWind.xz * (0.03 + 0.16 * g) * uWind.y + vec2(sin(uT * 2.3 + seed * 9.0), cos(uT * 1.9 + seed * 7.0)) * 0.012;
          vec2 away = base.xz - uPush.xy; float pd = length(away);
          vec2 push = pd > 0.01 ? away / pd * (1.0 - smoothstep(0.1, uPush.w, pd)) * 0.8 : vec2(0.0);
          vec2 off = (sway * (1.0 - st.z) + push) * bend * max(hgt, 0.3);
          p.xz += off; p.y -= dot(off, off) * 0.5 * t;
          vCol = lightIt(cropColor(st.y, seed, step(0.75, t)), uv.x, 0.45 + 0.55 * t) * (0.9 + 0.2 * g);
          gl_Position = projectionMatrix * viewMatrix * vec4(base + p, 1.0); }`,
      fragmentShader: `varying vec3 vCol; void main(){ gl_FragColor = vec4(vCol, 1.0); }` });
    field = new THREE.Mesh(g, mat); field.frustumCulled = false; scene.add(field);
    // far: the canopy, a sheet over the ground at the height of the ears, only where there is a field
    const n = Math.ceil(2 * CR / CS) + 1, cg = new THREE.BufferGeometry();
    const cpos = new Float32Array(n * n * 3), cinf = new Float32Array(n * n * 2), cidx = [];
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < n - 1; k++) { const q = i * n + k; cidx.push(q, q + 1, q + n, q + 1, q + n + 1, q + n); }
    cg.setAttribute('position', new THREE.BufferAttribute(cpos, 3)); cg.setAttribute('info', new THREE.BufferAttribute(cinf, 2)); cg.setIndex(cidx);
    cg.attributes.position.setUsage(THREE.DynamicDrawUsage); cg.attributes.info.setUsage(THREE.DynamicDrawUsage);
    const cmat = new THREE.ShaderMaterial({ uniforms: fieldU,
      vertexShader: `attribute vec2 info; uniform vec3 uCam; uniform float uR, uCR; uniform vec3 uSun, uSunCol; uniform float uDay;
        ${SHARED}
        varying float vOn; varying vec3 vCol; varying vec2 vXZ;
        void main(){ float kind = info.x, seed = fract(sin(dot(position.xz, vec2(12.9898, 78.233))) * 43758.5); vec3 st = stage(max(kind, 0.0));
          float d = distance(position.xz, uCam.xz), g = gustAt(position.xz);
          vec2 away = position.xz - uPush.xy; float pd = length(away);
          float dip = smoothstep(uPush.w * 1.6, 0.0, pd) * 0.6; // the stalks round the player bend away, so the top sinks
          float h = st.x * (0.78 - dip) * smoothstep(uR * 0.45, uR * 0.85, d + 2.0 * (1.0 - smoothstep(0.0, 1.0, st.x)));
          vOn = info.y * step(-0.5, kind); vXZ = position.xz;
          // wind runs over the field in waves: the leaning stalks show their paler sides
          vCol = lightIt(cropColor(st.y, 0.5 + 0.3 * (seed - 0.5), 0.7), 0.5 + 0.5 * g, 0.85) * (0.82 + 0.3 * g * uWind.y * (1.0 - st.z));
          gl_Position = projectionMatrix * viewMatrix * vec4(position + vec3(0.0, h, 0.0), 1.0); }`,
      fragmentShader: `varying float vOn; varying vec3 vCol; varying vec2 vXZ;
        float hh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        void main(){ if (vOn < 0.3 + 0.55 * hh(floor(vXZ * 3.0))) discard; // a ragged edge, not a cut one
          vec2 c = floor(vXZ * 6.0); float n = hh(c) * 0.16 + hh(floor(vXZ * 1.3)) * 0.1; // stalk-scale and tuft-scale grain
          gl_FragColor = vec4(vCol * (0.66 + 1.6 * n), 1.0); }`,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    canopy = new THREE.Mesh(cg, cmat); canopy.frustumCulled = false; canopy.userData.n = n; scene.add(canopy);
  }
  function placeField(cx, cz) {
    const g = field.geometry, a = g.attributes.inst.array; let n = 0;
    const hAt = window.__regions.heightAt;
    const x0 = Math.floor((cx - R) / STEP), x1 = Math.ceil((cx + R) / STEP), z0 = Math.floor((cz - R) / STEP), z1 = Math.ceil((cz + R) / STEP);
    for (let i = x0; i <= x1 && n < MAXN; i++) for (let k = z0; k <= z1 && n < MAXN; k++) {
      const s = hash(i, k), x = (i + s) * STEP, z = (k + hash(k, i)) * STEP;
      if ((x - cx) ** 2 + (z - cz) ** 2 > R * R) continue;
      const kind = inField(x, z); if (kind < 0) continue;
      const y = hAt(x, z); if (y == null || !flatAt(x, z, y)) continue; // only on the flatter ground and terraces
      if (window.__siteHit && window.__siteHit(x, z, 0.4)) continue;
      a[n * 4] = x; a[n * 4 + 1] = y - 0.02; a[n * 4 + 2] = z; a[n * 4 + 3] = kind * 4 + s * 0.999; n++;
    }
    g.instanceCount = n; g.attributes.inst.needsUpdate = true; fieldAt = [cx, cz];
  }
  function placeCanopy(cx, cz) {
    const g = canopy.geometry, n = canopy.userData.n, P = g.attributes.position.array, I = g.attributes.info.array, hAt = window.__regions.heightAt;
    const ox = Math.round(cx / CS) * CS - CR, oz = Math.round(cz / CS) * CS - CR; let any = 0;
    for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) {
      const q = i * n + k, x = ox + i * CS, z = oz + k * CS, y = hAt(x, z);
      const kind = y == null ? -1 : inField(x, z), ok = kind >= 0 && flatAt(x, z, y) && !(window.__siteHit && window.__siteHit(x, z, 0.4));
      P[q * 3] = x; P[q * 3 + 1] = (y == null ? -1e4 : y) + 0.02; P[q * 3 + 2] = z; I[q * 2] = kind; I[q * 2 + 1] = ok ? 1 : 0; any += ok;
    }
    g.attributes.position.needsUpdate = true; g.attributes.info.needsUpdate = true; canopyAt = [cx, cz]; canopy.userData.any = any;
  }
  fx.push((t, camera, player, dayness, light) => {
    if (!villages || !window.__regions) return;
    const c = crop(), px = player.x, pz = player.z;
    const nearV = villages.some((v) => Math.hypot(px - v[0], pz - v[1]) < 560 + CR);
    if (!field) { if (!nearV) return; buildField(); }
    field.visible = canopy.visible = !!c && nearV;
    if (!c || !nearV) return;
    if (!fieldAt || Math.hypot(px - fieldAt[0], pz - fieldAt[1]) > 3) placeField(px, pz);
    if (!canopyAt || Math.hypot(px - canopyAt[0], pz - canopyAt[1]) > CR * 0.2) placeCanopy(px, pz);
    field.visible = field.geometry.instanceCount > 0; canopy.visible = canopy.userData.any > 0;
    fieldU.uB.value.set(...c[0]); fieldU.uW.value.set(...c[1]);
    fieldU.uT.value = t; fieldU.uWind.value.set(wind.x, Math.min(1.5, wind.speed / 3), wind.z);
    const riding = typeof p !== 'undefined' && p.riding;
    fieldU.uPush.value.set(px, pz, 0, riding ? 1.7 : 0.9); fieldU.uCam.value.copy(camera.position);
    if (light.sun) fieldU.uSun.value.set(light.sun[0], light.sun[1], light.sun[2]).normalize();
    fieldU.uDay.value = 0.2 + 0.8 * dayness;
  });
  window.__life = { lampShare, ovens: () => ovens, wind, crop, inField, fieldsKnown: () => !!villages, fieldCount: () => field ? field.geometry.instanceCount : 0 };
})();

/**
 * The Last House — Full Three.js r170.0 PBR Engine
 * Replaces the legacy custom WebGL 2 renderer with:
 *  - Full Three.js WebGLRenderer (ACES Filmic, sRGB, PCFSoftShadowMap)
 *  - PBR Materials + Normal/Bump Maps for all 39 Jerusalem city/Temple materials (compatible with all 614 .bin chunks)
 *  - Atmospheric Rayleigh/Mie Sky Dome + Dynamic Sun/Moon/Hemisphere Lighting + FogExp2
 *  - 23-bone Full-Body MakeHuman (CC0) Male & Female THREE.SkinnedMesh Characters
 *    with photographic 3D eyeballs, sculpted hair/beards, rigged Judean tunics & tallit, and full skeletal animation
 */
//@include shared/ground.js
(function(){
'use strict';
const THREE = window.THREE;

//@include engine/light-volume.js


//@include engine/textures.js

const ThreeHuman = window.__people.ThreeHuman; // three_people.js
//@include engine/porticoes.js
//@include shared/instances.js
//@include city/houses.js

//@include engine/city-cells.js

//@include engine/materials.js

//@include engine/sky-dome.js

//@include engine/squeeze.js

// Main Factory exposed globally as window.createThreeRenderer
window.createThreeRenderer = function createThreeRenderer(canvas, hooks) {
  const { portable, packedWorld, textures, waresRGB } = hooks;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !portable && /[?&]fx=0/.test(location.search), // the post chain does its own MSAA
    powerPreference: portable ? 'default' : 'high-performance',
    alpha: false,
    stencil: false,
  });
  if (portable) squeezer(renderer);
  renderer.setPixelRatio(1); // street.js picks the canvas resolution
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.debug.checkShaderErrors = /[?&]debug/.test(location.search); // asking after every new shader made the game wait for it
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene(); window.__scene = scene;
  const fog = new THREE.FogExp2(0xd8ccb8, 0.0011);
  scene.fog = fog;

  // Bake Procedural Mediterranean Environment Map via PMREMGenerator so Gold, Bronze, Water, Eyes & Horse Coat gleam!
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    const envSky = createSkyDome();
    envSky.scale.setScalar(0.05);
    envScene.add(envSky);
    const envGround = new THREE.Mesh(
      new THREE.SphereGeometry(60, 16, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5),
      new THREE.MeshBasicMaterial({ color: 0xcab08c, side: THREE.BackSide })
    );
    envScene.add(envGround);
    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.85;
    pmrem.dispose();
  } catch (e) {}

  // Real sky light: Poly Haven's Qwantani clear-sky HDRIs (CC0), one per part of the day, prefiltered for reflections.
  // Stored as 512x256 RGBE in base64 text; only the current one is in memory.
  let skyEnvName = '', skyEnvRT = null, skyEnvBusy = false;
  function loadSkyEnv(name) {
    if (skyEnvBusy || name === skyEnvName) return; skyEnvBusy = true;
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 60000);
    fetch('hdri/' + name + '.txt', { signal: ctl.signal }).then((r) => { if (!r.ok) throw Error('hdri ' + r.status); return r.text(); }).then((b64) => {
      const bin = atob(b64), W = 512, H = 256, n = W * H, f = new Float32Array(n * 3); let sum = 0;
      for (let i = 0; i < n; i++) { const e = bin.charCodeAt(i * 4 + 3); if (!e) continue; const k = Math.pow(2, e - 136);
        for (let c = 0; c < 3; c++) { const v = Math.min(40, bin.charCodeAt(i * 4 + c) * k); f[i * 3 + c] = v; sum += v; } }
      const norm = name === 'night' ? 1 : 1.1 / (sum / n), d = new Uint16Array(n * 4);
      for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) d[i * 4 + c] = THREE.DataUtils.toHalfFloat(f[i * 3 + c] * norm); d[i * 4 + 3] = 15360; }
      const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.HalfFloatType);
      t.mapping = THREE.EquirectangularReflectionMapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
      const pm = new THREE.PMREMGenerator(renderer), rt = pm.fromEquirectangular(t); pm.dispose(); t.dispose();
      if (skyEnvRT) skyEnvRT.dispose(); skyEnvRT = rt; scene.environment = rt.texture; skyEnvName = name;
    }).catch((e) => { console.warn('sky', name, e); window.__faults?.note('sky not loaded: ' + name); }).finally(() => { clearTimeout(timer); skyEnvBusy = false; });
  }

  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  let lastShadowX = 1e9, lastShadowZ = 1e9, shadowFrame = 0;

  const camera = new THREE.PerspectiveCamera(58, 16 / 9, 0.12, 9000);

  // Sky Dome
  const skyDome = createSkyDome();
  skyDome.renderOrder = -1000; // drawn first, so far real terrain beyond its radius still shows
  scene.add(skyDome); window.__sky = skyDome;


  // Lighting: Sun DirectionalLight + HemisphereLight + Soft Mediterranean Warm Fill
  const sunLight = new THREE.DirectionalLight(0xfff0d6, 2.5);
  sunLight.castShadow = true;
  const shSize = portable ? 1024 : 2048;
  sunLight.shadow.mapSize.set(shSize, shSize);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 220;
  const shSpan = portable ? 28 : 44;
  sunLight.shadow.camera.left = -shSpan;
  sunLight.shadow.camera.right = shSpan;
  sunLight.shadow.camera.top = shSpan;
  sunLight.shadow.camera.bottom = -shSpan;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.035;
  scene.add(sunLight);
  scene.add(sunLight.target);
  window.__light = { sun: sunLight }; // rooms.js lights its rooms with the same lamps
  // Post chain (three_post.js): HDR + MSAA, AO, far sun shadow, haze, bloom, neutral tone map
  const post = window.createPostFX ? window.createPostFX(THREE, renderer, scene, camera, { portable }) : null;
//@include engine/shader-gate.js
  if (post) scene.fog = null; // haze is drawn in the post pass from the same fog values
  const _sunDir = new THREE.Vector3(), _mistCol = new THREE.Color(), _warm = new THREE.Color(1, 0.8, 0.56);
  // Oil lamps, torches and braziers light their surroundings after dusk: a fixed pool of point lights
  // (fixed so shaders never recompile) moves to the lamps nearest the player and flickers with the flame.
  const lampPool = [], LAMPS = portable ? 3 : 6; let lampFrame = 0, lampPick = [];
  for (let i = 0; i < LAMPS; i++) { const l = new THREE.PointLight(0xff9844, 0, 11, 2); l.castShadow = false; scene.add(l); lampPool.push(l); }

  // Open doorways: a room seen in depth through the door (interior mapping). One quad per door that street.js marks
  // open; the fragment shader casts the view ray into a box room 3.6 x 2.7 x 4 m behind it and shades the plastered
  // walls, the beaten-earth floor and the beamed ceiling it meets, dim with depth, lit at night by the room's lamp.
  let doorMesh = null, doorsOf = null; const doorU = { uDay: { value: 1 }, uFlame: { value: 0 }, uLit: { value: 1 } }; window.__doorU = doorU; // uLit: share of homes with a lamp burning (life.js)
//@include engine/lamps.js
  // Local reflection probe for pool water: a small cube map captured around the player now and then, so the
  // pools mirror the colonnades, walls and people round them instead of only the sky. Desktop only.
  let probe = null, probeFrame = 0;
  if (!portable && !/[?&](fx|probe)=0/.test(location.search)) {
    // two cube targets taken in turn, so the water never samples the map that is being drawn (that feedback left NaNs)
    const mk = () => new THREE.WebGLCubeRenderTarget(192, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    const rts = [mk(), mk()];
    probe = { rts, k: 0, rt: rts[0], cam: new THREE.CubeCamera(0.5, 1500, rts[0]) }; // far enough to take in the sky dome (radius 1400), or its faces keep stale pixels
  }

  const hemiLight = new THREE.HemisphereLight(0xa4c8f0, 0xd8b58a, 0.95);
  scene.add(hemiLight);
  // On a phone the light volume (uploaded one texture at a time) waits until the city is on
  // screen, so it never adds to the peak while loading. The placeholders and the fade-in in
  // light-volume.js cover the first seconds. Not __arriving, unlike the wild pack in
  // land/wild.js: the first arrival runs behind the loading screen, so that would unpack it
  // inside the peak, and nothing waits for the light volume behind the curtain.
  if (portable) {
    const wait = setInterval(() => { const el = document.getElementById('load');
      if (!el || el.hidden) { clearInterval(wait); lightVolume.load(renderer); } }, 400);
  } else lightVolume.load(renderer);

  // Soft warm sandstone bounce fill so faces in shadow keep crisp 3D relief
  const fillLight = new THREE.DirectionalLight(0xf6dfbe, 0.55);
  fillLight.position.set(-30, 18, 40);
  scene.add(fillLight);

  // World Materials & Cached Static/Streaming City Cells
  Object.assign(window.__light, { hemi: hemiLight, fill: fillLight, lamps: lampPool, renderer, fog });
  const matLib = createWorldMaterialLibrary(textures, waresRGB, packedWorld);
  // Real terrain of Judea around the city (Copernicus DEM), streamed in tiles.
  let regions = null;
  if (window.createRegions && typeof height === 'function') {
    window.createRegions(THREE, scene, {
      base: 'land/',
      cityHeight: (x, z) => height(x, z),
      cityBox: { x0: -937, x1: 325, z0: -980, z1: 1550 },
      material: matLib.get(8), // the game's own hillside soil texture, tinted per slope
    }).then((r) => { regions = r; window.__regions = r; }).catch((e) => console.warn('regions', e));
  }

  // Villages and fortresses of 66 CE on the real terrain: flat-roofed fieldstone
  // courtyard houses, and Herod's round fortress on the Herodium mound.
  // Settlements of 66 CE from land/sites.json (regions thread). Each people builds in its own way.
  let landSites = [];
  const loadPlaces = (tries = 0) => Promise.all(['sites', 'hamlets'].map((f) => { const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 60000);
    return fetch(`land/${f}.json?v=${f === 'sites' ? 141 : 121}`, { signal: ctl.signal }).then((r) => { if (!r.ok) throw Error(f + ' ' + r.status); return r.json(); }).finally(() => clearTimeout(timer)); })).then(([j, small]) => {
    landSites = j.sites.filter((s) => !s.outside_terrain && s.id !== 'temple');
    // the small villages and farmsteads between them: 42 known names, the rest placed so that their number and size match the surveys (tools: hamlets.py)
    window.__hamlets = small.map(([id, lat, lon, houses, people, he]) => ({ id, lat, lon, houses, he: he || (houses < 5 ? 'חווה' : 'כפר קטן'), people: ['judean', 'idumean', 'samaritan'][people], type: 'village', hamlet: true, named: !!he, people_he: j.people && { 0: 'יהודים', 1: 'אדומים', 2: 'שומרונים' }[people], note66: 'כפר מן התקופה. המקום לפי המקורות והסקרים, והבתים שוחזרו לפי כפרים שנחפרו.' }));
    landSites.push(...window.__hamlets);
    // The lower aqueduct from Solomon's Pools to the city (Pontius Pilate repaired it): a covered channel that winds
    // along the slopes past Bethlehem and Ramat Rachel. Built in short pieces so only the near ones exist.
    // Places inside the city walls (game coordinates on open ground found in the baked city); built like land sites.
    for (const [id, x, z] of [['xystus', -140, -315], ['archive', -106, -288], ['hasmonean', -81, -476], ['theodotos', -693, -76], ['upmarket', -407, -482], ['woodmarket', 200, -190], ['woolmarket', 255, -296], ['gatshemanim', -15, 445], ['enrogel', -924, 162]])
      landSites.unshift({ id, type: 'cityplace', city: true, people: 'judean', houses: 0, lat: 31.7781 + (x - 6) / 111000, lon: 35.2354 + (z - 25) / 94370 });
    // Route traced on the DEM so the channel keeps a gentle fall along the slopes; flag 1 = that 50 m runs in a tunnel.
    const AQ = [[31.6898,35.1715,0],[31.689683,35.172009,0],[31.689561,35.172518,0],[31.689403,35.173014,0],[31.689225,35.173501,0],[31.689065,35.173994,0],[31.689051,35.174523,0],[31.689134,35.175043,0],[31.689256,35.175553,0],[31.689365,35.176066,0],[31.689436,35.176588,0],[31.689362,35.17711,0],[31.689266,35.177627,0],[31.689165,35.178143,0],[31.689096,35.178666,0],[31.689053,35.179192,0],[31.689036,35.179721,0],[31.68899,35.180248,0],[31.689008,35.180776,0],[31.689099,35.181294,0],[31.68937,35.181705,0],[31.689794,35.181868,0],[31.690243,35.181907,0],[31.690668,35.182064,0],[31.690984,35.182428,0],[31.69109,35.182937,0],[31.691122,35.183465,0],[31.691187,35.183989,0],[31.691307,35.184499,0],[31.691481,35.184987,0],[31.691725,35.185431,0],[31.691971,35.185875,0],[31.692155,35.186356,0],[31.692205,35.186879,0],[31.692164,35.187406,0],[31.692156,35.187935,0],[31.692252,35.188449,0],[31.692431,35.188934,0],[31.692681,35.189373,0],[31.693082,35.189615,0],[31.693486,35.189849,0],[31.693891,35.190082,0],[31.694304,35.19029,0],[31.694714,35.190507,0],[31.695118,35.190741,0],[31.695523,35.190974,0],[31.695927,35.191208,0],[31.696331,35.191442,0],[31.696735,35.191676,0],[31.697157,35.191849,0],[31.697561,35.192083,0],[31.697965,35.192317,0],[31.698369,35.192551,0],[31.698773,35.192785,0],[31.699177,35.193019,0],[31.699582,35.193254,0],[31.699986,35.193488,0],[31.70039,35.193722,0],[31.700794,35.193956,0],[31.701198,35.19419,0],[31.701602,35.194424,0],[31.702006,35.194658,0],[31.70241,35.194893,0],[31.702814,35.195127,0],[31.703218,35.195361,0],[31.703622,35.195595,0],[31.704026,35.195829,0],[31.704431,35.196063,0],[31.704835,35.196297,0],[31.705239,35.196531,0],[31.705643,35.196766,0],[31.706047,35.197,0],[31.706451,35.197234,0],[31.706855,35.197468,0],[31.707259,35.197702,0],[31.707663,35.197936,0],[31.708067,35.19817,0],[31.708471,35.198405,0],[31.708875,35.198639,0],[31.70928,35.198873,0],[31.709684,35.199107,0],[31.710088,35.199341,0],[31.710492,35.199575,0],[31.710896,35.199809,0],[31.7113,35.200044,0],[31.711704,35.200278,0],[31.712108,35.200512,0],[31.712512,35.200746,0],[31.712916,35.20098,0],[31.71332,35.201214,0],[31.713724,35.201448,0],[31.714128,35.201682,0],[31.714533,35.201917,0],[31.714937,35.202151,0],[31.715341,35.202385,0],[31.715745,35.202619,0],[31.716149,35.202853,0],[31.716553,35.203087,0],[31.716957,35.203321,0],[31.717361,35.203556,0],[31.717765,35.20379,0],[31.718169,35.204024,0],[31.718573,35.204258,0],[31.718985,35.204466,0],[31.719428,35.204561,0],[31.719869,35.204619,0],[31.720272,35.204856,0],[31.720674,35.205093,0],[31.721077,35.20533,0],[31.72148,35.205567,0],[31.721883,35.205804,0],[31.722286,35.206041,0],[31.722689,35.206278,0],[31.723092,35.206515,0],[31.723494,35.206752,0],[31.723897,35.20699,0],[31.7243,35.207227,0],[31.724703,35.207464,0],[31.725106,35.207701,0],[31.725457,35.207584,0],[31.725729,35.207161,0],[31.726039,35.206792,0],[31.726456,35.206793,0],[31.726906,35.206788,0],[31.727345,35.20684,0],[31.727739,35.207096,0],[31.728133,35.207352,0],[31.728528,35.207608,0],[31.728922,35.207864,0],[31.729316,35.20812,0],[31.729711,35.208377,0],[31.730105,35.208633,0],[31.730499,35.208889,0],[31.730894,35.209145,0],[31.731288,35.209401,0],[31.731682,35.209657,0],[31.732088,35.209869,0],[31.732533,35.209935,0],[31.732926,35.210193,0],[31.733131,35.210595,0],[31.733017,35.211107,0],[31.732917,35.211623,0],[31.732799,35.212134,0],[31.732695,35.212649,0],[31.732596,35.213166,0],[31.732503,35.213684,0],[31.732424,35.214204,0],[31.732593,35.214661,0],[31.733029,35.214708,0],[31.733476,35.21464,0],[31.733922,35.214575,0],[31.734362,35.21447,0],[31.734776,35.214263,0],[31.735152,35.213972,0],[31.735488,35.213621,0],[31.735828,35.213275,0],[31.736182,35.212949,0],[31.736585,35.213087,0],[31.736981,35.21334,0],[31.737258,35.213721,0],[31.737335,35.214236,0],[31.737232,35.214749,0],[31.737106,35.215257,1],[31.736985,35.215768,1],[31.736872,35.216281,1],[31.736765,35.216795,1],[31.736665,35.217312,1],[31.736572,35.21783,1],[31.736486,35.218351,1],[31.736407,35.218872,1],[31.736402,35.219376,1],[31.736828,35.219546,1],[31.737255,35.219717,1],[31.737681,35.219887,1],[31.738108,35.220057,1],[31.738535,35.220228,1],[31.738961,35.220398,1],[31.739388,35.220569,1],[31.739814,35.220739,1],[31.740225,35.220952,1],[31.740613,35.221221,1],[31.740989,35.221512,1],[31.741348,35.22183,0],[31.741738,35.22207,0],[31.742167,35.22223,0],[31.742599,35.222382,0],[31.743048,35.222416,0],[31.74344,35.222622,0],[31.743744,35.223012,0],[31.743955,35.223476,0],[31.744103,35.223976,0],[31.744411,35.22435,0],[31.744835,35.224515,0],[31.745281,35.224584,0],[31.745683,35.2248,0],[31.746036,35.225126,0],[31.746303,35.225534,0],[31.746293,35.226064,0],[31.746496,35.226508,0],[31.74694,35.226492,0],[31.747372,35.226344,0],[31.747814,35.226248,0],[31.748249,35.226365,0],[31.74864,35.226627,0],[31.748921,35.227034,0],[31.749122,35.227508,0],[31.749214,35.228021,1],[31.749244,35.228549,1],[31.749288,35.229077,1],[31.749541,35.229071,1],[31.749651,35.228557,1],[31.749775,35.228048,1],[31.749913,35.227544,1],[31.75017,35.227434,1],[31.750179,35.227964,1],[31.750203,35.228493,1],[31.750243,35.229021,1],[31.750298,35.229547,1],[31.750385,35.230066,1],[31.750471,35.230586,1],[31.750573,35.231102,1],[31.750691,35.231613,0],[31.751048,35.231906,0],[31.75146,35.23212,0],[31.751829,35.232418,0],[31.752106,35.232832,0],[31.752306,35.233306,0],[31.752501,35.233784,1],[31.752712,35.234252,1],[31.752939,35.234709,1],[31.753143,35.234557,1],[31.753061,35.234036,1],[31.752998,35.233512,1],[31.752954,35.232985,1],[31.752929,35.232456,1],[31.752923,35.231926,1],[31.752999,35.231431,1],[31.753237,35.231793,1],[31.753391,35.232291,1],[31.753716,35.232482,1],[31.754156,35.232364,1],[31.754601,35.232301,1],[31.755046,35.232379,1],[31.755472,35.232454,0],[31.75572,35.232014,0],[31.755941,35.231558,0],[31.755978,35.23103,0],[31.756012,35.230502,0],[31.756075,35.229977,0],[31.756165,35.229459,0],[31.756449,35.229065,0],[31.756702,35.228629,0],[31.757096,35.22839,0],[31.757516,35.228209,0],[31.757855,35.227862,0],[31.758275,35.22769,0],[31.758725,35.227676,0],[31.759156,35.227541,0],[31.759518,35.227228,0],[31.759941,35.227069,0],[31.76038,35.227175,0],[31.760806,35.227345,0],[31.761246,35.227452,0],[31.76169,35.227398,0],[31.762123,35.227255,0],[31.762552,35.227311,0],[31.762785,35.227742,0],[31.762884,35.228259,0],[31.762995,35.228771,0],[31.763229,35.229214,0],[31.763198,35.229419,0]];
    for (let i = 0; i + 1 < AQ.length; i += 20) { const path = AQ.slice(i, i + 21), m = path[path.length >> 1];
      landSites.push({ id: 'aq' + i, type: 'aqueduct', he: 'אמת המים התחתונה', people: 'judean', houses: 0, lat: m[0], lon: m[1], path }); }
    window.__landSites = j.sites;
  }).catch((e) => { console.warn('places', e); window.__faults?.note('places not loaded: ' + (e && e.message || e)); if (tries < 5) setTimeout(() => loadPlaces(tries + 1), 15000); }); // a silent catch here left the curtain waiting for 'places' for ever
  loadPlaces();
  const toGameLL = (la, lo) => [6 + (la - 31.7781) * 111000, 25 + (lo - 35.2354) * 94370];
  const rnd = (a, b) => { let h = Math.imul(a * 2654435761 ^ b * 40503, 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
  function stoneBox(w, h, d) { // box with UVs in metres so the stone texture keeps its scale
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, nrm = g.attributes.normal;
    for (let i = 0; i < uv.count; i++) {
      const nx = Math.abs(nrm.getX(i)), ny = Math.abs(nrm.getY(i));
      const su = nx > 0.5 ? d : w, sv = ny > 0.5 ? d : h;
      uv.setXY(i, uv.getX(i) * su / 8, uv.getY(i) * sv / 8);
    }
    g.userData.box = [w, h, d];
    return g;
  }
  // Colours: field stone, Herodian ashlar, Greek-city limestone, beaten earth, roof tile, goat-hair tents.
  const C = { field: [0.8, 0.68, 0.49], idum: [0.76, 0.63, 0.46], ashlar: [0.8, 0.75, 0.64], lime: [0.84, 0.8, 0.72],
    earth: [0.42, 0.34, 0.25], tile: [0.6, 0.3, 0.2], tent: [0.3, 0.25, 0.2], rampart: [0.55, 0.47, 0.36], water: [0.22, 0.34, 0.36] };
  // Site colliders and walkable floors, read by street.js valid() and height().
  // Shapes: b = rotated box, c = circle, a = ring arc; floors: d = disc, r = ramp.
  const siteCols = window.__siteCols = new Map(); let curCols = null, curFloors = null;
  const NONE = []; // the shapes of a place by squares of 8 m, so that a town of thousands costs no more than a farm
  function nearCols(s, x, z, m) {
    if (s.cols.length < 12 || m > 2) return s.cols;
    if (s.byN !== s.cols.length) {
      s.byN = s.cols.length;
      // A walking grid has no single square. Remember the full scan for
      // subsequent queries too, until the collider collection changes.
      if (s.cols.some(k => k.t === 'g')) { s.by = null; return s.cols; }
      s.by = new Map();
      for (const k of s.cols) {
        const e = 2 + (k.t === 'b' ? Math.hypot(k.hw, k.hd) : k.t === 'c' ? k.r : k.r1);
        for (let i = Math.floor((k.x - e) / 8); i <= Math.floor((k.x + e) / 8); i++) for (let j = Math.floor((k.z - e) / 8); j <= Math.floor((k.z + e) / 8); j++) { const q = i * 65536 + j, L = s.by.get(q); L ? L.push(k) : s.by.set(q, [k]); }
      }
    }
    if (!s.by) return s.cols;
    return s.by.get(Math.floor(x / 8) * 65536 + Math.floor(z / 8)) || NONE; }
  // Reject distant towns before calculating an exact distance for each walker.
  function outsideSite(s, x, z) {
    const dx = x - s.x, dz = z - s.z;
    return Math.abs(dx) > s.R || Math.abs(dz) > s.R || Math.hypot(dx, dz) > s.R;
  }
  window.__siteHit = (x, z, m = 0.3) => {
    for (const s of siteCols.values()) {
      if (outsideSite(s, x, z)) continue;
      for (const k of nearCols(s, x, z, m)) {
        if (k.t === 'g') { if (k.hit(x, z, m)) return true; continue; } // a walking grid (baked.js)
        const dx = x - k.x, dz = z - k.z;
        if (k.t === 'b') { const u = dx * k.c - dz * k.s, v = dx * k.s + dz * k.c; if (Math.abs(u) < k.hw + m && Math.abs(v) < k.hd + m) return true; }
        else if (k.t === 'c') { if (dx * dx + dz * dz < (k.r + m) ** 2) return true; }
        else { const d = Math.hypot(dx, dz); if (d > k.r0 - m && d < k.r1 + m) { let a = Math.atan2(dz, dx) - k.a0; a = ((a % 6.2832) + 6.2832) % 6.2832; if (a < k.a1 - k.a0) return true; } }
      }
    }
    return false;
  };
  window.__siteFloor = (x, z) => {
    let best = null;
    for (const s of siteCols.values()) {
      if (outsideSite(s, x, z)) continue;
      for (const f of s.floors) {
        let y = null;
        if (f.t === 'g') y = f.floor(x, z);
        else if (f.t === 'd') { if (Math.hypot(x - f.x, z - f.z) < f.r) y = f.y; }
        else if (f.t === 'k') { const d = Math.hypot(x - f.x, z - f.z); if (d >= f.r0 && d < f.r1) y = f.y0 - f.k * (d - f.r0); }
        else if (f.t === 'p') { if (Math.hypot(x - f.x, z - f.z) < f.r) { let inside = false; const P = f.pts;
          for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside; }
          if (inside) y = f.y; } }
        else if (f.t === 'q') { const dx = x - f.x, dz = z - f.z, u = dx * f.c - dz * f.s, v = dx * f.s + dz * f.c; if (Math.abs(u) < f.hw && Math.abs(v) < f.hd) y = f.y; }
        else { const ex = f.x1 - f.x0, ez = f.z1 - f.z0, L = Math.hypot(ex, ez), t = ((x - f.x0) * ex + (z - f.z0) * ez) / (L * L), side = Math.abs((x - f.x0) * ez - (z - f.z0) * ex) / L;
          if (t >= 0 && t <= 1 && side < f.w / 2) y = f.y0 + (f.y1 - f.y0) * t; }
        if (y != null && (best == null || y > best)) best = y;
      }
    }
    return best;
  };
//@include engine/sites/herodium.js

//@include engine/sites/camp.js
//@include engine/sites/site.js
//@include engine/sites/site-kit.js
//@include engine/sites/masada.js
//@include engine/sites/jericho.js
//@include engine/sites/qumran.js
//@include engine/sites/hill-fort.js
//@include engine/sites/hippodrome.js
//@include engine/sites/balsam.js
//@include engine/sites/rock-cut.js
//@include engine/sites/cities.js
//@include engine/sites/tombs.js
//@include engine/sites/village.js
//@include engine/sites/stream.js
//@include engine/city-mesh.js
  porticoes().build(scene, portable, portable ? 2 : 4);

//@include engine/moving.js

//@include engine/people-pools.js
  let lastW = 0, lastH = 0;

//@include engine/draw-moving.js

//@include engine/frame.js

  // One picture, behind the curtain, with one of every kind of thing in the place, also what now stands out of sight: each shader is used
  // once in the view and in both shadows. The chip finishes a shader only when something is drawn with it.
  function drawOnce(list) {
    if (!post || !post.enabled || !lastPost) return; const pick = new Set(list), was = []; for (const o of list) for (let q = o.parent; q; q = q.parent) pick.add(q);
    scene.traverse((o) => { if (o.isLight || o === scene) return; const thing = o.isMesh || o.isPoints || o.isLine || o.isSprite; was.push([o, o.visible, o.frustumCulled]); o.visible = thing ? pick.has(o) : true; if (thing) o.frustumCulled = false; });
    const seen = window.__onlySeen; window.__onlySeen = null; try { post.again(); renderer.shadowMap.needsUpdate = true; post.render(lastPost); } catch (e) { console.warn('draw once', e); } window.__onlySeen = seen;
    for (const [o, v, f] of was) { o.visible = v; o.frustumCulled = f; } post.again(); renderer.shadowMap.needsUpdate = true;
  }

  return {
    gl: renderer.getContext(),
    scene,
    camera,
    renderer,
    post,
    heroRig,
    cityMeshes,
    dynBuckets,
    renderFrame,
    // Build every shader while the loading screen is still up, a few per frame. The scene is drawn into the post chain's own
    // target, and a shader built for the screen instead is another shader: it would be thrown away and built again in play.
    async warm(step) {
      const list = [], seen = new Set(), wait = () => new Promise((r) => setTimeout(r, 0));
      for (let i = 0; i < 60 && !scene.environment; i++) await new Promise((r) => setTimeout(r, 50));
      scene.traverse((o) => { if (!o.material || !(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return; const k = [].concat(o.material).map((m) => shaderGate.sig(o, m, o.geometry)).join() + !!o.castShadow + (o.customDepthMaterial ? o.customDepthMaterial.uuid : ''); if (!seen.has(k)) { seen.add(k); list.push(o); } });
      const all = new Set();
      for (let i = 0; i < list.length; i += 3) {
        const old = renderer.getRenderTarget(); if (post && post.enabled) renderer.setRenderTarget(post.main);
        for (const o of list.slice(i, i + 3)) { const c = o.children; o.children = []; try { for (const m of renderer.compile(o, camera, scene)) all.add(m); } finally { o.children = c; } }
        renderer.setRenderTarget(old); step(0.8 * i / list.length); await wait();
      }
      for (let i = 0; i < 100; i++) { let left = 0; for (const p of renderer.info.programs) if (!p.isReady()) left++; if (!left) break; step(0.8 + 0.2 * (1 - left / renderer.info.programs.length)); await new Promise((r) => setTimeout(r, 60)); }
      drawOnce(list); await this.settled(30000);
    },
    // Resolves when the graphics chip has really finished all it was given. Script runs ahead of it: a curtain that opens on the script's word opens on a frozen picture.
    async settled(limit = 15000) {
      const gl = renderer.getContext(), s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), t = performance.now(); gl.flush(); if (!s) return 0;
      while (performance.now() - t < limit && gl.clientWaitSync(s, 0, 0) === gl.TIMEOUT_EXPIRED) await new Promise((r) => setTimeout(r, 12)); gl.deleteSync(s); return performance.now() - t;
    },
    uploadMaterials(ids) { matLib.refresh(ids); },
    dispose() { renderer.dispose(); },
  };
};
})();

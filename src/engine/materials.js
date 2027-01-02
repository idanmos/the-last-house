// Create PBR Material Library for all 39 Jerusalem world textures
function createWorldMaterialLibrary(textures, waresRGB, portable) {
  const cache = new Map();
  const maxAniso = portable ? 2 : 4;

  function pixelsFor(id) {
    const layer = textures?.[id]?.[0];
    const rgb = typeof waresRGB !== 'undefined' ? waresRGB?.[id]?.[0] : null;
    if (!layer && !rgb) return null;
    const cutout = id === 24 ? 73 : id === 25 ? 44 : 0;
    const data = new Uint8Array(256 * 256 * 4);
    for (let j = 0; j < 65536; j++) {
      if (rgb) {
        data[4 * j] = rgb[3 * j];
        data[4 * j + 1] = rgb[3 * j + 1];
        data[4 * j + 2] = rgb[3 * j + 2];
      } else if (cutout) {
        // Grass and leaf cards: dark texels are holes (same cut-off as the original shader)
        const val = layer[j];
        data[4 * j] = data[4 * j + 1] = data[4 * j + 2] = Math.min(255, 146 + val * 0.445);
        data[4 * j + 3] = val < cutout ? 0 : 255;
        continue;
      } else {
        const val = layer[j];
        data[4 * j] = data[4 * j + 1] = data[4 * j + 2] = val;
      }
      data[4 * j + 3] = 255;
    }
    return data;
  }

  // Keep the original luminance/RGB layers for software recovery. Expand
  // only when Three asks for upload bytes, including a later re-upload.
  function makeTex(id) {
    if (!textures?.[id]?.[0] && !waresRGB?.[id]?.[0]) return null;
    const tex = new THREE.DataTexture(null, 256, 256, THREE.RGBAFormat);
    let pixels = null;
    Object.defineProperty(tex.image, 'data', {
      enumerable: true, configurable: true,
      get() { return pixels ||= pixelsFor(id); }
    });
    tex.onUpdate = () => { pixels = null; };
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = maxAniso;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  // A cypress spray: upright feathered twigs, tip at v = 0, with open air between them
  function sprayTex() {
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.lineCap = 'round';
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 46; k++) {
      const x0 = S * (0.5 + (rnd() - 0.5) * 0.62), x1 = S * (0.5 + (x0 / S - 0.5) * 1.35 + (rnd() - 0.5) * 0.1), y0 = S * (0.72 + 0.28 * rnd()), top = S * (0.02 + 1.1 * (x1 / S - 0.5) ** 2 + 0.3 * rnd());
      const tone = 120 + k * 2.4 + rnd() * 20;
      for (let i = 0; i < 26; i++) {
        const t = i / 26, x = x0 + (x1 - x0) * t * t, y = y0 + (top - y0) * t, l = (1 - t * 0.75) * S * 0.062, v = Math.min(255, tone + 50 * t);
        g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 3.4 - 1.6 * t;
        for (const q of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + q * l * (0.55 + 0.4 * rnd()), y - l * (1 + 0.4 * rnd())); g.stroke(); }
      }
    }
    // the clear parts keep the leaf grey, so distant mip levels do not darken into outlines
    const im = g.getImageData(0, 0, S, S), d = im.data; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 110) d[i] = d[i + 1] = d[i + 2] = 165; }
    const tex = new THREE.DataTexture(new Uint8Array(d.buffer.slice(0)), S, S, THREE.RGBAFormat); tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.anisotropy = maxAniso; tex.colorSpace = THREE.SRGBColorSpace; tex.needsUpdate = true; return tex;
  }

  function get(id) {
    if (cache.has(id)) return cache.get(id);
    const map = id >= 100 ? null : id === 24 ? sprayTex() : makeTex(id);
    let mat;
    if (id >= 100) {
      mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, side: THREE.DoubleSide });
    } else if (id === 9) {
      // Temple Gold
      mat = new THREE.MeshStandardMaterial({ map, vertexColors: true, metalness: 0.90, roughness: 0.24, bumpMap: map, bumpScale: 0.015, side: THREE.DoubleSide });
    } else if (id === 29) {
      // Bronze / Brass
      mat = new THREE.MeshStandardMaterial({ map, vertexColors: true, metalness: 0.80, roughness: 0.34, bumpMap: map, bumpScale: 0.018, side: THREE.DoubleSide });
    } else if (id === 7) {
      // Reflective Animated Water
      // Still pool water: no colour texture, a deep green-blue body you see into near the edges,
      // the sky reflected by Fresnel, and fine wind ripples from a tileable normal map.
      mat = new THREE.MeshPhysicalMaterial({ color: 0x24474a, vertexColors: false, roughness: 0.1, metalness: 0, ior: 1.33, specularIntensity: 0.4,
        normalMap: rippleNormals(), normalScale: new THREE.Vector2(0.35, 0.35), transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, envMapIntensity: 0.5 });
      mat.normalMap.repeat.set(0.6, 0.6);
      waterLook(mat);
    } else if (id === 16 || id === 14) {
      // Warm Glowing Fire / Lanterns
      mat = new THREE.MeshStandardMaterial({ map, vertexColors: true, emissive: new THREE.Color(0xff8a24), emissiveIntensity: 0.9, roughness: 0.5, side: THREE.DoubleSide });
    } else if (id === 18 || id === 24 || id === 25) {
      // Foliage (Olive / Cypress / Grass)
      mat = new THREE.MeshStandardMaterial({ map, color: id === 24 ? 0xdccbb4 : 0xffffff, vertexColors: true, roughness: 0.78, metalness: 0.0, side: THREE.DoubleSide, alphaTest: id === 18 ? 0 : id === 24 ? 0.32 : 0.5, alphaToCoverage: id !== 18 });
    } else if (id === 21 || id === 22 || id === 26 || id === 27 || id === 28 || id === 31) {
      // Woven Fabric / Banners / Stalls
      mat = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.88, metalness: 0.0, bumpMap: map, bumpScale: 0.02, side: THREE.DoubleSide });
    } else {
      // Jerusalem Limestone, Ashlar, Marble, Cobbles, Wood, Terracotta
      const isPolished = id === 4;
      mat = new THREE.MeshStandardMaterial({
        map,
        vertexColors: true,
        roughness: isPolished ? 0.52 : 0.84,
        metalness: 0.0,
        bumpMap: map,
        bumpScale: id === 3 || id === 1 ? 0.045 : 0.028,
        side: THREE.DoubleSide,
      });
    }
    if (id === 8) antiTile(mat);
    if (id === 16) lattice(mat);
    if (id === 19) dirtRoad(mat);
    if (id === 1 || id === 2 || id === 3 || id === 4 || id === 100 || id === 10) weather(mat, id === 2 || id === 100);
    if (id !== 7 && id !== 8) seeThrough(mat);
    cache.set(id, mat);
    loadPBR(mat, id);
    return mat;
  }
  // Hides the repeat grid on wide ground: blends the soil texture with a rotated, larger copy of itself,
  // switched by a soft world-scale noise, and darkens/lightens large patches.
  // The earth road to the Mount of Olives: trodden soil and grit in metres, worn pale along the middle, its edges lost in the grass
  function dirtRoad(mat) {
    const L = new THREE.TextureLoader(), T = 2.6, img = (n, srgb) => { const t = L.load('pbr/dirt_floor/' + n + '.webp', undefined, undefined, () => { console.warn('picture not loaded', 'pbr/dirt_floor/' + n); window.__faults?.note('picture not loaded: pbr/dirt_floor/' + n + '.webp'); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = maxAniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
    mat.map = img('diff', true); mat.normalMap = img('nor'); mat.bumpMap = null; mat.normalScale = new THREE.Vector2(1.3, 1.3); mat.roughness = 0.96; mat.transparent = true; mat.depthWrite = false; mat.polygonOffset = true; mat.polygonOffsetFactor = -2; mat.polygonOffsetUnits = -2;
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = 'varying float vSide;\n' + sh.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n vSide = uv.x; vMapUv = position.xz / ${T.toFixed(1)}; vNormalMapUv = vMapUv;`);
      sh.fragmentShader = 'varying float vSide;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
        vec4 dA = texture2D(map, vMapUv), dB = texture2D(map, mat2(0.8, -0.6, 0.6, 0.8) * vMapUv * 0.31 + 0.3); float lum = dot(dA.rgb, vec3(0.33)), wide = dot(dB.rgb, vec3(0.33)), off = abs(vSide - 0.5) * 2.0;
        diffuseColor.rgb = mix(vec3(0.33, 0.285, 0.23), vec3(0.47, 0.43, 0.365), smoothstep(0.75, 0.2, off)) * (0.55 + 0.45 * lum / 0.18) * (0.75 + 0.25 * wide / 0.18);
        diffuseColor.a *= smoothstep(1.0, 0.72, off + (lum + wide - 0.36) * 1.1);`);
    };
    mat.customProgramCacheKey = () => 'road';
  }
  function antiTile(mat) {
    mat.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `
#ifdef USE_MAP
  vec2 uvA = vMapUv;
  vec2 uvB = mat2(0.8, -0.6, 0.6, 0.8) * vMapUv * 0.43 + vec2(0.37, 0.11);
  float nz = sin(vMapUv.x * 0.21 + sin(vMapUv.y * 0.17) * 2.0) * sin(vMapUv.y * 0.19 + sin(vMapUv.x * 0.13) * 2.0);
  float w = smoothstep(-0.35, 0.35, nz);
  vec4 tA = texture2D(map, uvA), tB = texture2D(map, uvB);
  vec4 sampledDiffuseColor = mix(tA, tB, w);
  sampledDiffuseColor.rgb *= 0.9 + 0.2 * (0.5 + 0.5 * sin(vMapUv.x * 0.071 + vMapUv.y * 0.053));
  diffuseColor *= sampledDiffuseColor;
#endif
  { // wild grass on the hills: green after the rains, straw in summer, thin on steep rock and toward the desert
    vec2 b0 = max(max(vec2(-945.0, -985.0) - vVegW.xz, vVegW.xz - vec2(335.0, 1555.0)), 0.0); float land = smoothstep(4.0, 60.0, length(b0));
    if (land > 0.0) { vec2 q = vVegW.xz; float a = vgN(q * 0.011), b = vgN(q * 0.06 + 9.0), c = vgN(q * 0.9), d = vgN(q * 6.0), arid = smoothstep(0.3, 0.52, vColor.g);
      float cover = land * smoothstep(0.32, 0.72, a * 0.45 + b * 0.35 + c * 0.2) * (1.0 - 0.85 * arid) * smoothstep(0.62, 0.9, vVegN), lum = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15)) * 2.1;
      vec3 veg = mix(vec3(0.30, 0.42, 0.10), vec3(0.62, 0.48, 0.23), clamp(uVeg + (b - 0.5) * 0.7, 0.0, 1.0)); diffuseColor.rgb = mix(diffuseColor.rgb, veg * lum * (0.72 + 0.56 * d), cover * 0.8); diffuseColor.rgb *= 0.86 + 0.28 * vgN(q * 0.024 + 3.0); } }`);
      if (window.__wildLayers) { window.__wildLayers.uNz.value = window.__noiseTex(); Object.assign(sh.uniforms, window.__wildLayers); // Kidron slopes and the fields south of the walls: the same earth and grass as the hills beyond
        sh.fragmentShader = 'uniform highp sampler2DArray uGD; uniform sampler2D uNz, uCT; uniform vec3 uCo; uniform float uOn;\nfloat wn1(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return textureLod(uNz, (i + f + 0.5) / 256.0, 0.0).r; }\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 q = vVegW.xz; float o = max(smoothstep(216.0, 232.0, q.x), smoothstep(163.0, 185.0, q.y)) * smoothstep(0.5, 0.75, vVegN) * uOn; vec2 dx = dFdx(q), dy = dFdy(q);
          if (o > 0.0) { float big = wn1(q * 0.021), mid = wn1(q * 0.16 + 7.0), sm = wn1(q * 0.9 + 3.0); vec3 t = mix(textureGrad(uGD, vec3(q / 3.1, 3.0), dx / 3.1, dy / 3.1).rgb, textureGrad(uGD, vec3(q.yx / 2.6, 1.0), dx.yx / 2.6, dy.yx / 2.6).rgb, smoothstep(0.35, 0.7, mid)), c = vec3(0.164, 0.134, 0.062) * (0.86 + 0.28 * big);
            vec3 g = mix(vec3(0.115, 0.155, 0.04), vec3(0.33, 0.25, 0.115), clamp(uVeg + (mid - 0.5) * 0.7, 0.0, 1.0)); c = mix(c, g * (0.8 + 0.4 * sm), smoothstep(0.34, 0.72, big * 0.45 + mid * 0.35 + sm * 0.2) * 0.72);
            { vec2 u = (q - uCo.xy) * uCo.z + 0.5, e = abs(u - 0.5); if (max(e.x, e.y) < 0.5) { vec2 k = textureLod(uCT, u, 0.0).rg * (1.0 - smoothstep(0.42, 0.5, max(e.x, e.y))); c = mix(c, vec3(0.17, 0.12, 0.065), k.g * 0.6) * (1.0 - 0.7 * k.r); } } // shade under stones and bushes
            diffuseColor.rgb = mix(diffuseColor.rgb, c * t * t * 4.0, o); } }`); }
      sh.uniforms.uVeg = window.__veg || (window.__veg = { value: 0.5 });
      sh.vertexShader = 'varying vec3 vVegW; varying float vVegN;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vVegW = (modelMatrix * vec4(transformed, 1.0)).xyz; vVegN = normal.y;');
      sh.fragmentShader = `varying vec3 vVegW; varying float vVegN; uniform float uVeg;
        float vgH(vec2 p){ vec3 q = fract(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
        float vgN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(vgH(i), vgH(i + vec2(1.0, 0.0)), f.x), mix(vgH(i + vec2(0.0, 1.0)), vgH(i + 1.0), f.x), f.y); }
        ` + sh.fragmentShader;
    };
  }
  // Photo-scanned PBR sets (Poly Haven, CC0) replace the 256 px procedural layers once they arrive:
  // colour (kept mostly neutral so the game's vertex tints still decide the hue), normal, AO/roughness.
  // [set, metres per texture tile of the set, metres per UV unit on this material]; Herodian courses run a little over a metre high
  const TSIZE = [1, 4.5, 5, 8, 3.4, 1.7, 2.8, 5, 4];
  const PBR = { 1: ['paving', 4.5], 2: ['sandstone_blocks_05', 3], 3: ['sandstone_blocks_08', 5.4], 4: ['paving', 3.4], 5: ['raw_plank_wall', 1.87], 8: ['dry_ground_rocks', 4], 100: ['old_stone_wall', 2] };
  const pbrDone = new Set();
  function loadPBR(mat, id) {
    const e = PBR[id]; if (!e) return;
    const [set, real] = e, rep = (id >= 100 ? 8 : TSIZE[id]) / real, L = new THREE.TextureLoader(), base = 'pbr/' + set + '/', street = id === 1 || id === 4, size = street ? (portable ? (id === 1 ? 1024 : 768) : 1536) : portable ? 512 : 1024;
    const prep = (t, srgb) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = maxAniso; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.needsUpdate = true; return t; };
    // street stone (made offline, pave/bake.py) is one picture: colour, normal, light and roughness side by side; slabs above, plain blocks below
    const load = (n, f) => { const k = ['diff', 'nor', 'arm'].indexOf(n), url = street && portable ? `pbr/paving_${id}_${n}.webp` : base + n + '.webp'; let done = false;
      const bad = () => { done = true; console.warn('picture not loaded', url); window.__faults?.note('picture not loaded: ' + url); }; // no onError before: the material silently stayed procedural and nothing said why
      setTimeout(() => { if (!done) { console.warn('picture still coming after 60 s', url); window.__faults?.note('picture slow: ' + url + ' over 60 s'); } }, 60000);
      const got = (t) => { done = true; f(t); };
      if (!street || portable) return L.load(url, got, undefined, bad);
      /* the one picture opens to 54 MB; for phones it is cut into six (raw/tests/paving-phone.py) */
      (loadPBR.pic || (loadPBR.pic = new Promise((ok, no) => L.load('pbr/paving.webp', ok, undefined, no)))).then((t) => { const w = t.image.height / 2, c = document.createElement('canvas'); c.width = c.height = w; c.getContext('2d').drawImage(t.image, -k * w, id === 1 ? 0 : -w); got({ image: c, dispose() {} }); }, bad); };
    const shrink = (img, f) => { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.drawImage(img, 0, 0, size, size); if (f) { const d = g.getImageData(0, 0, size, size); f(d.data); g.putImageData(d, 0, 0); } return c; };
    load('diff', (t) => {
      // ground: take out the photo's own large light and dark patches, which would repeat as bands across a hillside
      let low = null; if (id === 8) { const c = document.createElement('canvas'); c.width = c.height = 8; const g = c.getContext('2d'); g.drawImage(t.image, 0, 0, 8, 8);
        const u = document.createElement('canvas'); u.width = u.height = size; const h = u.getContext('2d'); h.imageSmoothingEnabled = true; h.drawImage(c, 0, 0, size, size); low = h.getImageData(0, 0, size, size).data; }
      const cv = shrink(t.image, (d) => {
        if (low) { let lm = 0; for (let i = 0; i < low.length; i += 4) lm += low[i] + low[i + 1] + low[i + 2]; lm /= low.length / 4;
          for (let i = 0; i < d.length; i += 4) { const f = lm / Math.max(30, low[i] + low[i + 1] + low[i + 2]); for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, d[i + j] * f); } } let m = 0; for (let i = 0; i < d.length; i += 4) m += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; m /= d.length / 4;
        const k = (id === 1 || id === 4 ? 180 : id === 100 ? 178 : 205) / m; for (let i = 0; i < d.length; i += 4) { const y = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11); for (let j = 0; j < 3; j++) d[i + j] = Math.min(255, (y * 0.75 + d[i + j] * 0.25) * k); } });
      t.dispose(); mat.map = prep(new THREE.CanvasTexture(cv), true); mat.bumpMap = null; mat.needsUpdate = true; pbrDone.add(id); });
    load('nor', (t) => { const c = shrink(t.image); t.dispose(); mat.normalMap = prep(new THREE.CanvasTexture(c), false); mat.normalScale = new THREE.Vector2(1, 1).multiplyScalar(id === 8 ? 0.6 : id === 3 ? 1.8 : 1); mat.needsUpdate = true; });
    load('arm', (t) => { const c = shrink(t.image); t.dispose(); const tx = prep(new THREE.CanvasTexture(c), false); mat.roughnessMap = tx; mat.aoMap = tx; mat.aoMapIntensity = id === 8 ? 0.25 : 0.7; mat.roughness = 1; mat.needsUpdate = true; });
  }

  // Age on the stone, by place and not by texture, so no two walls match: broad changes of tone, rain streaks and dust
  window.__weather = weather;
  // A window by night: lamplight behind a wooden lattice, brighter low in the room, a little different in every house
  function lattice(mat) {
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { vec3 gn = inverseTransformDirection(normalize(vNormal), viewMatrix); vec2 wp = vec2(dot(vOccW, vec3(gn.z, 0.0, -gn.x)), vOccW.y) / 0.15, fw = fwidth(wp);
          vec2 b = smoothstep(vec2(0.30), vec2(0.30) + fw + 0.02, 0.5 - abs(fract(wp) - 0.5) + 0.14); float open = mix(b.x * b.y, 0.62, clamp(max(fw.x, fw.y) * 1.4 - 0.3, 0.0, 1.0));
          float hs = fract(sin(dot(floor(vOccW.xz / 4.0), vec2(12.99, 78.23))) * 437.58);
          totalEmissiveRadiance *= open * (0.45 + 0.5 * hs); diffuseColor.rgb *= mix(0.35, 1.0, open);
          if (uDayW > 0.0) { // by day: sunlit cedar bars, and behind them a dim plastered room that shifts as you walk past
            vec3 v = normalize(vOccW - cameraPosition); float into = max(0.18, abs(dot(v, gn))); vec2 side = vec2(dot(v, vec3(gn.z, 0.0, -gn.x)), v.y) / into, room = vec2(dot(vOccW, vec3(gn.z, 0.0, -gn.x)), vOccW.y) + side * 1.6;
            float grain = 0.82 + 0.3 * fract(sin(dot(floor(wp), vec2(41.3, 289.1))) * 437.58), glow = smoothstep(0.9, 0.0, length(fract(room / vec2(2.6, 2.2)) - 0.5)) * (0.5 + 0.5 * hs);
            vec3 inside = mix(vec3(0.012, 0.010, 0.008), vec3(0.085, 0.064, 0.042), glow), wood = mix(vec3(0.20, 0.12, 0.065), vec3(0.30, 0.215, 0.135), hs) * grain;
            diffuseColor.rgb = mix(diffuseColor.rgb, mix(wood, inside, open), uDayW); } }`);
      sh.uniforms.uDayW = window.__dayW || (window.__dayW = { value: 1 }); sh.fragmentShader = 'uniform float uDayW;\n' + sh.fragmentShader;
    };
    mat.customProgramCacheKey = () => 'lattice';
  }
  // Flat roofs are rolled clay (aRoof), and with plaster = true many houses wear lime or mud plaster that has come off in places.
  function weather(mat, plaster) {
    const prev = mat.onBeforeCompile, key = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : () => '';
    mat.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      sh.vertexShader = 'attribute float aRoof; varying float vRoof;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vRoof = aRoof;');
      sh.fragmentShader = `varying float vRoof; float ageFlat = 0.0;
        float wH(vec2 p){ vec3 q = fract(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
        float wN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(wH(i), wH(i + vec2(1.0, 0.0)), f.x), mix(wH(i + vec2(0.0, 1.0)), wH(i + 1.0), f.x), f.y); }
        ` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 q = vOccW; float s = q.x + q.z, up = abs(inverseTransformDirection(normalize(vNormal), viewMatrix).y), wall = 1.0 - smoothstep(0.3, 0.6, up);
          vec2 e = mix(q.xz, vec2(s, q.y), wall); // along the wall and up it, or flat on the floor
          float big = wN(e * vec2(0.16, 0.21) + 5.0), mid = wN(e * 0.85 + 7.0);
          vec2 tb = max(abs(q.xz - vec2(-57.0, -32.0)) - vec2(233.0, 153.0), 0.0); float fresh = (1.0 - smoothstep(0.0, 14.0, length(tb))) * step(-4.0, q.y); // Herod's Temple Mount is new work: clean stone
          diffuseColor.rgb *= mix(0.80 + 0.26 * big + 0.12 * mid, 0.94 + 0.12 * big, fresh);
          diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(1.2, 1.25, 1.34), vec3(1.36, 1.31, 1.2), wN(q.xz * 0.45)), fresh * smoothstep(0.8, 0.95, up)); // the open court, paved with stones of every colour (War 5.192)
          diffuseColor.rgb *= min(1.0, 0.52 / max(0.01, max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)))); // sunlit limestone gives back about half the light, never more
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.06, 0.97, 0.84), smoothstep(0.45, 0.8, mid) * 0.7 * (1.0 - fresh));
          if (vRoof > 0.5) { // clay and straw, pressed smooth with a stone roller after the rains
            float fine = wN(q.xz * 9.0), track = wN(vec2(q.x * 0.5, q.z * 4.5)), crack = 1.0 - smoothstep(0.0, 0.035, abs(wN(q.xz * 1.7) - 0.5) + 0.03 * fine);
            vec3 clay = mix(vec3(0.42, 0.305, 0.17), vec3(0.53, 0.41, 0.25), wN(q.xz * 0.09 + 3.0));
            diffuseColor.rgb = clay * (0.72 + 0.2 * mid + 0.14 * track + 0.14 * fine) * (1.0 - 0.3 * crack); ageFlat = 1.0;
          }${plaster ? ` else if (wall > 0.5 && vRoof > -0.5) { // aRoof below nought: bare stone or wood, never plastered
            float lot = wN(q.xz * 0.05 + 21.0), wear = wN(e * 0.55 + 2.0) * 0.6 + wN(e * 2.3) * 0.28 + wN(e * 9.0) * 0.12;
            float k = smoothstep(0.0, 0.035, lot * 1.25 - 0.3 - wear * 0.85) * (1.0 - fresh) * step(1.0, max(abs(q.x + 115.0) / 60.0, abs(q.z + 320.0) / 85.0)); // public stone at the Xystus stays bare; whole on some houses, in patches on others, none on the rest
            if (k > 0.0) { float edge = 1.0 - smoothstep(0.0, 0.16, lot * 1.25 - 0.3 - wear * 0.85); vec3 lime = mix(vec3(0.46, 0.31, 0.16), vec3(0.63, 0.50, 0.305), smoothstep(0.35, 0.6, wN(q.xz * 0.035 + 40.0)));
              diffuseColor.rgb = mix(diffuseColor.rgb, lime * (0.80 + 0.16 * mid + 0.12 * wN(e * 6.0)) * (1.0 - 0.22 * edge), k); ageFlat = k; } }` : ''}
          float run = wN(vec2(s * 2.6, q.y * 0.16 + 3.0)) * wN(vec2(s * 0.5 + 11.0, q.y * 0.1)); diffuseColor.rgb *= 1.0 - 0.24 * wall * (1.0 - 0.85 * fresh) * smoothstep(0.34, 0.75, run); // streaks where the rain runs down
        }`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if (ageFlat > 0.0) { vec3 q = vOccW * 2.6; vec3 hand = vec3(wN(q.xy + q.z), wN(q.yz + q.x + 9.0), wN(q.zx + q.y + 17.0)) - 0.5; normal = normalize(mix(normal, nonPerturbedNormal + (viewMatrix * vec4(hand, 0.0)).xyz * 0.2, ageFlat)); } // laid on by hand`);
    };
    mat.customProgramCacheKey = () => key() + '|age' + !!plaster;
  }
  // Walls, arches and awnings between the camera and the player dissolve in a fine dither, so the player
  // stays in view in the narrow alleys. Only above the player's feet, and only inside a cone round the line of sight.
  const occU = { uOccCam: { value: new THREE.Vector3(0, -1e4, 0) }, uOccHead: { value: new THREE.Vector3() } }; window.__occU = occU; window.__seeThrough = (m) => seeThrough(m);
  function seeThrough(mat) {
    const prev = mat.onBeforeCompile;
    mat.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      Object.assign(sh.uniforms, occU);
      sh.vertexShader = 'varying vec3 vOccW;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 ow = vec4( transformed, 1.0 );
          #ifdef USE_INSTANCING
            ow = instanceMatrix * ow;
          #endif
          vOccW = ( modelMatrix * ow ).xyz; }`);
      sh.fragmentShader = 'uniform vec3 uOccCam, uOccHead;\nvarying vec3 vOccW;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        {
          vec3 d = uOccHead - uOccCam; float L2 = dot( d, d );
          if ( L2 > 1.0 && vOccW.y > uOccHead.y - 1.3 ) {
            float t = dot( vOccW - uOccCam, d ) / L2;
            if ( t > 0.0 && t < 0.9 ) {
              float r = length( vOccW - uOccCam - d * t ), R = 0.55 + 0.9 * t;
              float fade = smoothstep( R, R * 0.55, r ) * smoothstep( 0.0, 0.08, t );
              vec2 q = mod( floor( gl_FragCoord.xy ), 4.0 );
              float bayer = mod( q.x * 2.0 + q.y * 3.0 + floor( q.x * 0.5 ) * 7.0 + floor( q.y * 0.5 ) * 5.0, 16.0 ) / 16.0;
              if ( fade * 0.9 > bayer ) discard;
            }
          }
        }`);
    };
    const key = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : () => '';
    mat.customProgramCacheKey = () => key() + '|occ';
  }
  // Pool water: two ripple layers drifting apart, see-through when looking down and a mirror at a grazing angle
  // (Fresnel decides opacity), deeper blue-green where the view runs long through the water, and a sharp sun glint.
  const waterK = { value: 1 }; window.__waterK = waterK; // dark water under the night sky
  const waterT = { value: 0 }; window.__waterT = waterT;
  function waterLook(mat) {
    mat.roughness = 0.06; mat.envMapIntensity = 0.55; mat.opacity = 1;
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uWaterT = waterT; sh.uniforms.uWaterK = waterK; const sky = window.__sky ? window.__sky.material.uniforms : { uZenith: { value: new THREE.Color(0x2d66a8) }, uHorizon: { value: new THREE.Color(0xd6c4a8) } }; sh.uniforms.uZen = sky.uZenith; sh.uniforms.uHor = sky.uHorizon;
      sh.fragmentShader = 'uniform float uWaterT, uWaterK; uniform vec3 uZen, uHor;\n' + sh.fragmentShader
        .replace('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;',
          `vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
           vec3 mapN2 = texture2D( normalMap, vNormalMapUv * 2.37 + vec2( -0.021, 0.013 ) * uWaterT ).xyz * 2.0 - 1.0;
           mapN = normalize( vec3( mapN.xy + mapN2.xy * 0.6, mapN.z ) );`)
        .replace('#include <opaque_fragment>', `#include <opaque_fragment>
          {
            float nv = clamp( dot( normal, geometryViewDir ), 0.0, 1.0 );
            float fres = 0.03 + 0.97 * pow( 1.0 - nv, 5.0 );
            gl_FragColor.rgb *= mix( vec3( 0.95, 0.96, 0.86 ), vec3( 0.60, 0.70, 0.56 ), 1.0 - nv );   // a longer path through the water absorbs more red
            vec3 wr = inverseTransformDirection( reflect( -geometryViewDir, normal ), viewMatrix ); // the open sky in the water, over whatever the probe gives
            gl_FragColor.rgb += mix( uHor, uZen, pow( clamp( abs( wr.y ), 0.0, 1.0 ), 0.52 ) ) * min( fres, 0.6 ) * 0.75;
            gl_FragColor.rgb *= uWaterK;
            gl_FragColor.a = clamp( 0.34 + 0.6 * fres + 0.22 * ( 1.0 - nv ), 0.0, 0.97 );
            if ( any( isnan( gl_FragColor.rgb ) ) || any( isinf( gl_FragColor.rgb ) ) ) gl_FragColor.rgb = vec3( 0.07, 0.13, 0.12 );
          }`);
    };
    mat.customProgramCacheKey = () => 'poolWater';
  }
  function rippleNormals() { // tileable: a sum of sines with whole-number frequencies over the tile
    const N = 256, d = new Uint8Array(N * N * 4), W = [];
    let seed = 11; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 14; i++) { const kx = Math.round((r() - 0.5) * 2 * (3 + i)), ky = Math.round((r() - 0.5) * 2 * (3 + i)); if (kx || ky) W.push([kx, ky, 1 / (2 + i), r() * 6.283]); }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let gx = 0, gy = 0;
      for (const [kx, ky, a, ph] of W) { const c = Math.cos(6.283 * (kx * x + ky * y) / N + ph) * a; gx += c * kx; gy += c * ky; }
      const nx = -gx * 0.06, ny = -gy * 0.06, l = Math.hypot(nx, ny, 1), o = (y * N + x) * 4;
      d[o] = (nx / l * 0.5 + 0.5) * 255; d[o + 1] = (ny / l * 0.5 + 0.5) * 255; d[o + 2] = (1 / l * 0.5 + 0.5) * 255; d[o + 3] = 255; }
    const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
  }
  return { get, refresh(ids) { for (const id of ids) { const m = cache.get(id); if (m && id !== 7 && !pbrDone.has(id)) { const nt = makeTex(id); if (nt) { m.map?.dispose(); m.map = nt; m.bumpMap = nt; m.needsUpdate = true; } } } } };
}

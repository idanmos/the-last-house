s=open('old/game_t1/wild.js').read()
def R(a,b,n=1):
  global s
  assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
R("uOn: { value: 0 } };","uOn: { value: 0 }, uCT: { value: null }, uCo: { value: null } };")
R("// The wild land near the player: ledged hills, layered ground, scanned rocks, shrubs and grass.","// The wild land near the player: ledged hills, layered ground, scanned rocks, terrace walls stone by stone, shrubs and grass.\n// Light is traced beforehand (bake/kit.py, nplants.py, horizon.py): into every point of the stones and leaves, and the shadow of the hills over the whole land.")
# --- light of the hills
R("  // ---------- two rings of finer ground","""  // ---------- the shadow of the hills and the sky they leave open, traced beforehand for every 90 m of the land in 8 directions ----------
  const HN = 128, HD = new Uint8Array(HN * HN * 4), sunU = { uHT: { value: new THREE.DataTexture(HD, HN, HN) }, uHo: { value: new THREE.Vector3(0, 0, 1) }, uSun: { value: new THREE.Vector2(1, 1) } };
  { const t = sunU.uHT.value; t.minFilter = t.magFilter = THREE.LinearFilter; for (let i = 0; i < HD.length; i += 4) HD[i + 1] = 255; t.needsUpdate = true; }
  let hor = null, horAt = null; // horizon as sqrt(angle / 60 deg)
  function hills(az, px, pz) { // the part round the player, for the sun's present direction
    const { w, h, A, x0, z0, st } = hor, a = clamp((az * 57.2958 - 60) / 240 * 7, 0, 6.999), j = a | 0, f = a - j, [dx, dz] = toData(px, pz), cx = Math.round((dx - x0) / st) - HN / 2, cz = Math.round((dz - z0) / st) - HN / 2;
    for (let r = 0; r < HN; r++) for (let q = 0; q < HN; q++) { const X = clamp(cx + q, 0, w - 1), Z = clamp(cz + r, 0, h - 1), i = (Z * w + X) * 9, o = (r * HN + q) * 4, [gx, gz] = toGame(x0 + (cx + q) * st, z0 + (cz + r) * st), out = ss(0, 300, outside(gx, gz));
      HD[o] = (A[i + j] * (1 - f) + A[i + j + 1] * f) * out; HD[o + 1] = 255 - (255 - A[i + 8]) * out; }
    sunU.uHT.value.needsUpdate = true; const [ox, oz] = toGame(x0 + (cx - 0.5) * st, z0 + (cz - 0.5) * st); sunU.uHo.value.set(ox, oz, 1 / (HN * st)); horAt = [az, px, pz]; }
  const PASS = (v) => ss(-0.022, 0.022, v);
  function sunAt(sun, px, pz) { // how much of the sun reaches the player over the hills; the engine dims its lamp by this
    if (!hor || sun[1] <= 0) { sunU.uSun.value.set(1, -1); return 1; } let az = Math.atan2(sun[2], sun[0]); if (az < 0) az += 6.2832; const el = Math.asin(Math.min(1, sun[1]));
    if (!horAt || Math.abs(az - horAt[0]) > 0.012 || Math.hypot(px - horAt[1], pz - horAt[2]) > 1500) hills(az, px, pz);
    const o = sunU.uHo.value, u = (pz - o.y) * o.z * HN - 0.5, v = (o.x - px) * o.z * HN - 0.5, i = clamp(u | 0, 0, HN - 2), k = clamp(v | 0, 0, HN - 2), a = u - i, b = v - k, g = (q, r) => HD[(r * HN + q) * 4] / 255, m = (g(i, k) * (1 - a) + g(i + 1, k) * a) * (1 - b) + (g(i, k + 1) * (1 - a) + g(i + 1, k + 1) * a) * b;
    const S = Math.max(0.04, PASS(el - m * m * 1.0472)); sunU.uSun.value.set(S, el); return S; }
  const HILL = `uniform sampler2D uHT; uniform vec3 uHo; uniform vec2 uSun; vec2 hillLight(vec2 p){ vec2 h = textureLod(uHT, vec2(p.y - uHo.y, uHo.x - p.x) * uHo.z, 0.0).rg; return vec2(uSun.y < 0.0 ? 1.0 : smoothstep(-0.022, 0.022, uSun.y - h.r * h.r * 1.0472) / uSun.x, 0.3 + 0.7 * h.g); }\\n`; // x: sun, against the lamp already dimmed at the player; y: sky

  // ---------- two rings of finer ground""")
R("uVeg: window.__veg || (window.__veg = { value: 0.5 }), ...LAYERS };","uVeg: window.__veg || (window.__veg = { value: 0.5 }), ...LAYERS, ...sunU };")
R("vec3 gNrm; float gRough, gD;","vec3 gNrm; float gRough, gD, gC; uniform sampler2D uCT; uniform vec3 uCo; ${HILL}")
# ground: contact, litter, far terraces
R("          diffuseColor.rgb = base * tex;","""          gC = 1.0; { vec2 u = (P.xz - uCo.xy) * uCo.z + 0.5, e = abs(u - 0.5); if (max(e.x, e.y) < 0.5) { vec3 k = textureLod(uCT, u, 0.0).rgb; float f = 1.0 - smoothstep(0.42, 0.5, max(e.x, e.y)); gC = 1.0 - k.r * f; // the shade of stones and bushes on the soil, and the dry leaves under them
            base = mix(base, vec3(0.17, 0.12, 0.065) * (0.7 + 0.7 * sm), k.g * f * 0.75 * (0.55 + 0.45 * smoothstep(0.3, 0.6, gNo(P.xz * 6.0)))); } }
          { float yy = (P.y + ${(-(api.yOff)).toFixed(2)} + (big - 0.5) * 3.0 + (mid - 0.5) * 0.9) / 2.6, f = fract(yy), w = fwidth(yy); // farther off the terraces are only lines along the hill
            float k = smoothstep(${PH ? '45.0, 80.0' : '100.0, 170.0'}, dist) * (1.0 - smoothstep(0.16, 0.45, w)) * (1.0 - arid) * smoothstep(0.015, 0.05, sl) * (1.0 - smoothstep(0.16, 0.24, sl)) * (1.0 - wRoad) * smoothstep(0.35, 0.6, gNo(P.xz * 0.0071 + 5.0));
            base = mix(base, vec3(0.40, 0.355, 0.27) * (0.75 + 0.5 * sm), k * 0.75 * smoothstep(0.78, 0.86, f) * (1.0 - smoothstep(0.95, 1.0, f))); base *= 1.0 - 0.35 * k * smoothstep(0.62, 0.79, f) * (1.0 - smoothstep(0.79, 0.86, f)); }
          diffuseColor.rgb = base * tex;""")
R("{ float o = clamp(vA.y * 1.08, 0.0, 1.0); reflectedLight","{ vec2 hl = hillLight(vGW.xz); float o = clamp(vA.y * 1.08, 0.0, 1.0) * hl.y * gC; reflectedLight.directDiffuse *= hl.x * (0.45 + 0.55 * gC); reflectedLight")
# rocks: traced light
i=s.index("    rockMat.onBeforeCompile = (sh)");j=s.index("    rockMat.customProgramCacheKey")
s=s[:i]+"""    rockMat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { uBounce: U.uBounce }, sunU);
      sh.vertexShader = 'attribute vec4 aL; varying vec4 vL; varying float vUp; varying vec2 vHl;\\n' + HILL + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        { mat4 im = mat4(1.0);
        #ifdef USE_INSTANCING
          im = instanceMatrix;
        #endif
        vUp = normalize(mat3(im) * normal).y; vL = aL; vHl = hillLight(im[3].xz); }`);
      sh.fragmentShader = 'varying vec4 vL; varying float vUp; varying vec2 vHl; uniform vec3 uBounce;\\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\\n diffuseColor.rgb *= (1.0 + 0.18 * smoothstep(0.3, 0.9, vUp)) * (vL.z * 2.0); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.33))) * vec3(1.14, 1.0, 0.80), 0.8);') // each stone its own shade; dust settles on top
        .replace('#include <aomap_fragment>', `{ float o = clamp(vL.x / (0.56 + 0.5 * vUp), 0.0, 1.05) * vHl.y; reflectedLight.indirectDiffuse *= 0.10 + 0.90 * o; reflectedLight.indirectSpecular *= o; reflectedLight.directDiffuse *= vHl.x * mix(0.35, 1.0, smoothstep(0.01, 0.16, vL.x)); reflectedLight.directSpecular *= 0.3 * vHl.x * smoothstep(0.02, 0.2, vL.x);
          reflectedLight.indirectDiffuse += diffuseColor.rgb * uBounce * vL.y * 2.0; }`); };
"""+s[j:]
R("const pp = new Float32Array(nv * 3)","G.setAttribute('aL', light(p.head.kitm.rocks[ri][l], nv)); const pp = new Float32Array(nv * 3)")
R("geos = p.head.meta.map((r) => ({","light = (o, n) => { const s = new Uint8Array(p.u.buffer, p.head.kit[0] + o, n * 2), d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { d[i * 4] = s[i * 2]; d[i * 4 + 1] = s[i * 2 + 1]; d[i * 4 + 2] = 128; } return new THREE.BufferAttribute(d, 4, true); },\n      geos = p.head.meta.map((r, ri) => ({")
R(".map(([nv, ni, a, b, c, d]) => { const G",".map(([nv, ni, a, b, c, d], l) => { const G")
R("    // plants: three crossed cards","""    // terrace walls, verges and pebbles: laid stone by stone beforehand, each with its own shade and the traced light
    const made = (bin) => ([nv, ni, a, b, c, d, e, k]) => { const G = new THREE.BufferGeometry(), o = p.head[bin][0], A = (C, q, n) => new C(p.u.buffer, o + q, n), q = A(Int16Array, a, nv * 4), P = new Float32Array(nv * 3); for (let i = 0; i < nv; i++) for (let j = 0; j < 3; j++) P[i * 3 + j] = q[i * 4 + j] / 32700 * k;
      G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(A(Int8Array, b, nv * 4), 4, true)); G.setAttribute('uv', new THREE.BufferAttribute(A(Uint16Array, c, nv * 2), 2, true)); G.setAttribute('aL', new THREE.BufferAttribute(A(Uint8Array, e, nv * 4), 4, true)); G.setIndex(new THREE.BufferAttribute(A(Uint16Array, d, ni), 1)); return G; };
    const km = p.head.kitm, walls = [0, 1, 2].map((l) => km.wall.map((w) => new Pool(made('kit')(w.lod[l]), rockMat, PH ? [1, 24, 130][l] : [14, 70, 420][l], l < 2)));
    WH = km.wall.map((w) => w.h);
    // plants: three crossed cards""")
R("    kit = { big:","""    // the nearest plants have real leaves; a card and its twin trade places at one distance, in the shader
    const nearN = PH ? [8, 5.5] : [20, 11], nMat = new THREE.MeshStandardMaterial({ map: tex(im.nplant, true, false), roughness: 0.85, metalness: 0, side: THREE.DoubleSide, alphaTest: 0.45, envMapIntensity: 0.5 });
    nMat.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, { uBounce: U.uBounce, uWT: api.time, uEye: EYE }, sunU);
      sh.vertexShader = 'attribute vec4 aL; attribute vec3 aCell; varying vec4 vL; varying vec3 vCell; varying vec2 vHl; uniform float uWT; uniform vec2 uEye;\\n' + HILL + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec3 o = instanceMatrix[3].xyz; float s = sin(uWT * 1.7 + o.x * 0.35 + o.z * 0.27) + 0.5 * sin(uWT * 3.9 + o.x * 1.3 + position.x * 9.0); transformed.xz += s * 0.02 * position.y * position.y; if (distance(o.xz, uEye) > aCell.x) transformed *= 0.0; vL = aL; vCell = aCell; vHl = hillLight(o.xz); }`);
      sh.fragmentShader = 'varying vec4 vL; varying vec3 vCell; varying vec2 vHl; uniform vec3 uBounce;\\n' + sh.fragmentShader
        .replace('#include <map_fragment>', 'vec4 tx = texture2D(map, vMapUv); diffuseColor.a = tx.a; tx.rgb = mix(tx.rgb, vec3(dot(tx.rgb, vec3(0.35, 0.5, 0.15))) * 3.2, vCell.y); diffuseColor.rgb *= tx.rgb;')
        .replace('#include <aomap_fragment>', '{ float o = clamp(vL.x * 1.9, 0.0, 1.05); reflectedLight.indirectDiffuse *= (0.15 + 0.85 * o) * vHl.y; reflectedLight.directDiffuse *= vHl.x * (0.35 + 0.65 * smoothstep(0.05, 0.4, vL.x)); reflectedLight.indirectDiffuse += diffuseColor.rgb * uBounce * (0.25 + 1.6 * vL.y); }'); };
    nMat.customProgramCacheKey = () => 'wildLeaf'; const NC = PH ? [14, 90] : [60, 330];
    const twin = p.head.np.map((n, i) => { const G = made('nplants')(n.lod[0]), cap = NC[i < 2 ? 0 : 1]; G.setAttribute('aCell', new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3)); return new Pool(G, nMat, cap, false); }); NEARR = nearN; NH = p.head.np.map((n) => n.size[1]);
    if (p.head.hor) { const ims = await Promise.all([0, 1, 2].map((i) => p.img('hor' + i))), { w, h } = p.head.hor, A = new Uint8Array(w * h * 9); cv.width = w; cv.height = h; ims.forEach((b, i) => { g.drawImage(b, 0, 0); const D = g.getImageData(0, 0, w, h).data; for (let k = 0; k < w * h; k++) for (let c = 0; c < 3; c++) A[k * 9 + i * 3 + c] = D[k * 4 + c]; b.close(); }); hor = { ...p.head.hor, A }; cv.width = 1; }
    kit = { walls, verge: [0, 1].map((l) => km.verge.map((w) => new Pool(made('kit')(w.lod[l]), rockMat, PH ? [1, 40][l] : [18, 90][l], !l))), litter: km.litter.map((w) => new Pool(made('kit')(w.lod[PH ? 1 : 0]), rockMat, PH ? 26 : 90, false)), twin,
      big:""")
R("'plant_n'], im = {}","'plant_n', 'nplant'], im = {}")
# cards step aside for their twins
R("Object.assign(sh.uniforms, { uPN: { value: pn }, uBounce: U.uBounce, uWT: api.time });","Object.assign(sh.uniforms, { uPN: { value: pn }, uBounce: U.uBounce, uWT: api.time, uEye: EYE }, sunU);")
R("varying float vH; uniform float uWT;\\n' + sh.vertexShader","varying float vH; varying vec2 vHl; uniform float uWT; uniform vec2 uEye;\\n' + HILL + sh.vertexShader")
R("transformed.xz += s * 0.018 * position.y * position.y; }')","transformed.xz += s * 0.018 * position.y * position.y; if (distance(o.xz, uEye) < aCell.z) transformed *= 0.0; vHl = hillLight(o.xz); }')")
R("varying vec3 vAxW; varying float vH;\\n' + sh.fragmentShader","varying vec3 vAxW; varying float vH; varying vec2 vHl;\\n' + sh.fragmentShader")
R("reflectedLight.indirectDiffuse *= pa; reflectedLight.directDiffuse *= 0.55 + 0.45 * pa;","reflectedLight.indirectDiffuse *= pa * vHl.y; reflectedLight.directDiffuse *= (0.55 + 0.45 * pa) * vHl.x;")
R("  let kit = null;","""  let kit = null, WH, NEARR = [0, 0], NH; const EYE = { value: new THREE.Vector2() }, Qd = (a, b) => (PH ? a : b) * (0.55 + 0.45 * (window.__detail ?? 1)); // the game may ask for less while it runs
  // the shade that stones, walls and bushes leave on the soil round the player: r dark, g fallen leaves
  const CN = PH ? 224 : 384, CS = PH ? 56 : 96, CD = new Uint8Array(CN * CN * 4), CT = new THREE.DataTexture(CD, CN, CN), spots = {}; CT.minFilter = CT.magFilter = THREE.LinearFilter; CT.needsUpdate = true; LAYERS.uCT.value = CT; LAYERS.uCo.value = new THREE.Vector3(1e9, 1e9, 1 / CS); let soil = null, soilAt = [1e9, 1e9];
  function shade(px, pz) { const c = CS / CN, x0 = Math.round(px / c) * c, z0 = Math.round(pz / c) * c; CD.fill(0); soil = null; soilAt = [px, pz]; LAYERS.uCo.value.set(x0, z0, 1 / CS);
    for (const k in spots) for (const [x, z, r, a, b, ux, uz, len, half] of spots[k]) { const e = r + (len || 0) + (half || 0), i0 = Math.max(0, Math.floor((x - e - x0) / c + CN / 2)), i1 = Math.min(CN - 1, Math.ceil((x + e - x0) / c + CN / 2)), k0 = Math.max(0, Math.floor((z - e - z0) / c + CN / 2)), k1 = Math.min(CN - 1, Math.ceil((z + e - z0) / c + CN / 2));
      for (let q = k0; q <= k1; q++) for (let i = i0; i <= i1; i++) { let dx = (i + 0.5 - CN / 2) * c + x0 - x, dz = (q + 0.5 - CN / 2) * c + z0 - z; if (len) { const t = clamp(dx * ux + dz * uz, -len, len); dx -= t * ux; dz -= t * uz; } const d = Math.max(0, Math.hypot(dx, dz) - (half || 0)) / r; if (d >= 1) continue; const f = (1 - d * d) * (1 - d * d), o = (q * CN + i) * 4; CD[o] = 255 - (255 - CD[o]) * (1 - a * f); if (b) CD[o + 1] = 255 - (255 - CD[o + 1]) * (1 - b * f); } }
    CT.needsUpdate = true; }
  const spot = (k, px, pz, d, ...s) => { if (d < CS * 0.62) (spots[k] ||= []).push(s); };""")
import re
s,n=re.subn(r"const R = PH \? ([\d.]+) : ([\d.]+)(, st|;|,)",r"const R = Qd(\1, \2)\3",s);print('radii',n)
# spots
R("    big(px, pz) { const R","    big(px, pz) { spots.big = []; const R")
R("stoneTint(z - api.anchor.z, 0.8 + 0.4 * hash(k * 13, i), CO)); });","stoneTint(z - api.anchor.z, 0.8 + 0.4 * hash(k * 13, i), CO)); spot('big', px, pz, d, x, z, r * 1.75, 0.62, 0); });")
R("    mid(px, pz) { const R","    mid(px, pz) { spots.mid = []; const R")
R("stoneTint(z - api.anchor.z, 0.75 + 0.5 * hash(k * 7, i), CO)); });","stoneTint(z - api.anchor.z, 0.75 + 0.5 * hash(k * 7, i), CO)); spot('mid', px, pz, d, x, z, r * 1.8, 0.5, 0); });")
R("    shrub(px, pz) { const R","    shrub(px, pz) { spots.shrub = []; TW.shrub = []; const R")
R("kit.shrub.add(x, y - 0.05, z, 0, v * 40, 0, w, h, w, CO, [cell, green ? 0.22 : 0.45, 0]); });","{ const tw = h < 1.25 && (green || cell === 3 || cell === 15 || cell < 7) ? NEARR[0] : 0; kit.shrub.add(x, y - 0.05, z, 0, v * 40, 0, w, h, w, CO, [cell, green ? 0.22 : 0.45, tw]); if (tw) TW.shrub.push([x, y, z, v * 40, h, green ? 0 : 1, CO.r, CO.g, CO.b, green ? 0.22 : 0.45]); } spot('shrub', px, pz, d, x, z, w * 0.62, 0.55, 0.7); });")
R("    grass(px, pz) { const R","    grass(px, pz) { TW.grass = []; const R")
R("kit.grass.add(x, y - 0.03, z, 0, v * 50, 0, w, cell === 9 ? h : h * 1.6, w, CO, [cell, 0.8, 0]); });","kit.grass.add(x, y - 0.03, z, 0, v * 50, 0, w, cell === 9 ? h : h * 1.6, w, CO, [cell, 0.8, NEARR[1]]); if (d < NEARR[1] + (PH ? 9 : 15)) TW.grass.push([x, y, z, v * 50, cell === 9 ? h : h * 0.72, cell === 9 ? 3 : 2, CO.r, CO.g, CO.b, 0.8]); });")
# replace single pebbles by patches, add walls, verges, twins
i=s.index("    peb(px, pz) {");j=s.index("    shrub(px, pz) {")
s=s[:i]+"""    litter(px, pz) { const R = Qd(10, 22), st = 1.55; // pebbles and grit, by patches
      grid(px, pz, R, st, (i, k) => { const u = hash(i + 9, k + 17), x = (i + hash(i, k + 5)) * st, z = (k + hash(k + 5, i)) * st; if (Math.hypot(x - px, z - pz) > R || !open(x, z)) return; const rd = roadDist(x, z), a = ss(3500, 9000, z - api.anchor.z); if (u > (rd < 0 ? 0.12 : 0.18 + 0.75 * noise(x / 5.3, z / 5.3 + 80) * (0.6 + 0.5 * a))) return; const y = landY(x, z); if (!ground(y)) return; const s = slopeAt(x, z, y, 0.8); if (!s || Math.hypot(...s) > 0.8) return;
        const r = 0.8 + 0.6 * hash(k, i * 3); lay(kit.litter[(hash(i * 3 + 8, k) * 3) | 0], x, y - 0.004, z, s, u * 40, r, r, r, stoneTint(z - api.anchor.z, 0.72 + 0.4 * hash(i, k * 5), CO)); });
      kit.litter.forEach((p) => p.done()); },
    verge(px, pz) { spots.verge = []; const R = Qd(46, 100); // stones cleared to both edges of the road, as they still lie along the old tracks
      for (const r of sites.roads) for (let i = 0; i + 1 < r.game.length; i++) { const a = r.game[i], b = r.game[i + 1], L = Math.hypot(b[0] - a[0], b[2] - a[2]); if (Math.hypot((a[0] + b[0]) / 2 - px, (a[2] + b[2]) / 2 - pz) > R + L / 2) continue; const ux = (b[0] - a[0]) / L, uz = (b[2] - a[2]) / L, w = (HALF[r.id] || 2.5) + 0.35;
        for (let j = 0, t = 0.95; t < L; t += 1.9, j++) for (const sd of [-1, 1]) { const x = a[0] + ux * t - uz * w * sd, z = a[2] + uz * t + ux * w * sd, d = Math.hypot(x - px, z - pz); if (d > R || !open(x, z) || (inCity(x, z) && onCityRoad(x, z, 18)) || roadDist(x, z) < 0.1 || noise(x / 6 + 60, z / 6) + 0.3 * hash(i * 97 + j, sd) < 0.5) continue; const y = landY(x, z), s = y == null ? null : slopeAt(x, z, y, 1); if (!s || !ground(y)) continue;
          const h = hash(i * 31 + j, sd + 5); lay(kit.verge[!PH && d < 16 ? 0 : 1][(h * 3) | 0], x, y - 0.02, z, s, Math.atan2(-uz, ux) + (hash(j, i) > 0.5 ? 3.1416 : 0), 1, 0.8 + 0.5 * h, 1, stoneTint(z - api.anchor.z, 0.85 + 0.3 * h, CO)); spot('verge', px, pz, d, x, z, 0.42, 0.5, 0.15, ux, uz, 0.85); } }
      kit.verge.flat().forEach((p) => p.done()); },
    twin(px, pz) { for (const [k, R] of [['shrub', NEARR[0] + 5], ['grass', NEARR[1] + 3]]) for (const [x, y, z, a, h, n, r, g, b, q] of TW[k] || []) if ((x - px) ** 2 + (z - pz) ** 2 < R * R) { const s = h / NH[n]; CO.setRGB(r, g, b); kit.twin[n].add(x, y - 0.03, z, 0, a, 0, s, s, s, CO, [k === 'shrub' ? NEARR[0] : NEARR[1], q, 0]); }
      kit.twin.forEach((p) => p.done()); },
"""+s[j:]
R("  const LAY = {","""  const TW = {}, UP = new THREE.Vector3(0, 1, 0), SN = new THREE.Vector3(), Q2 = new THREE.Quaternion();
  const lay = (pool, x, y, z, s, yaw, sx, sy, sz, c) => { if (pool.k >= pool.cap) return; Q.setFromUnitVectors(UP, SN.set(-s[0], 1, -s[1]).normalize()).multiply(Q2.setFromAxisAngle(UP, yaw)); M4.compose(V.set(x, y, z), Q, W.set(sx, sy, sz)); pool.im.setMatrixAt(pool.k, M4); pool.im.instanceColor.setXYZ(pool.k, c.r, c.g, c.b); pool.k++; }; // set down along the slope
  // ---------- the farmers' terraces: a dry-stone wall along every step of the hill, built again each time from the same dice ----------
  const WC = 2.4; let wallJob = null;
  function* wallLines(px, pz) { const R = Qd(64, 165), i0 = Math.floor((px - R) / WC), k0 = Math.floor((pz - R) / WC), n = Math.ceil(2 * R / WC) + 1, G = new Float32Array(n * n), out = [], KH = (i, k) => i * 1e6 + k;
    const level = (x, z) => { let h; if (inCity(x, z)) { h = window.height(x, z); if (h == null) return NaN; h -= api.yOff; } else { if (!sample(x, z)) return NaN; h = at.c; } return (h + (noise(x / 85, z / 85) - 0.5) * 3 + (noise(x / 21 + 9, z / 21) - 0.5) * 0.9) / 2.6 - 0.9; };
    for (let i = 0; i < n; i++) { for (let k = 0; k < n; k++) G[i * n + k] = level((i0 + i) * WC, (k0 + k) * WC); if (i % 4 === 3) yield; }
    for (let i = 0; i + 1 < n; i++) { for (let k = 0; k + 1 < n; k++) { const a = G[i * n + k], b = G[(i + 1) * n + k], c = G[(i + 1) * n + k + 1], d = G[i * n + k + 1], lo = Math.min(a, b, c, d), hi = Math.max(a, b, c, d); if (!(Math.floor(hi) > Math.floor(lo)) || hi - lo > 0.95) continue; const L = Math.floor(hi), E = [];
        const e = (p, q, x0, z0, x1, z1) => { if ((p < L) !== (q < L)) { const t = (L - p) / (q - p); E.push([x0 + (x1 - x0) * t, z0 + (z1 - z0) * t]); } }; e(a, b, 0, 0, 1, 0); e(b, c, 1, 0, 1, 1); e(c, d, 1, 1, 0, 1); e(d, a, 0, 1, 0, 0); if (E.length !== 2) continue;
        const ux = E[1][0] - E[0][0], uz = E[1][1] - E[0][1], len = Math.hypot(ux, uz) * WC; if (len < 0.85) continue; const x = (i0 + i + (E[0][0] + E[1][0]) / 2) * WC, z = (k0 + k + (E[0][1] + E[1][1]) / 2) * WC, r = Math.hypot(x - px, z - pz); if (r > R) continue;
        if (noise(x / 150 + 40, z / 150) < 0.40 || noise(x / 8 + 3, z / 8) > 0.62 || ss(3500, 9000, z - api.anchor.z) > 0.3 || !free(x, z, 3.5) || (inCity(x, z) && (onCityRoad(x, z, 4) || Math.hypot(x + 22, z - 379) < 24 || (window.__siteHit && window.__siteHit(x, z, 2))))) continue; // not every hill, and with openings to pass through
        let gx = (b + c - a - d), gz = (c + d - a - b), gl = Math.hypot(gx, gz) || 1; gx /= -gl; gz /= -gl; let wx = -uz * WC / len, wz = ux * WC / len; if (wx * gx + wz * gz < 0) { wx = -wx; wz = -wz; } // w points down the hill
        const F = 1.1, y0 = landY(x + wx * F, z + wz * F), city = inCity(x, z), y1 = landY(x + wx * (city ? 0.2 : -0.9), z + wz * (city ? 0.2 : -0.9)), tx = wz, tz = -wx, ya = landY(x + wx * F + tx, z + wz * F + tz), yb = landY(x + wx * F - tx, z + wz * F - tz); if (y0 == null || y1 == null || ya == null || yb == null || !ground(y0)) continue; const dr = y1 - y0, H = clamp(dr + 0.2, 0.6, 1.6); if (dr < (city ? 0.13 : 0.28)) continue;
        out.push([x + wx * 0.75, z + wz * 0.75, Math.min(y0, y1 + 0.16 - H) - (PH && city ? 0.3 : 0), H, wx, wz, clamp((ya - yb) / 2, -0.4, 0.4), hash(i0 + i, k0 + k), Math.max(1, len / 2.35)]); } if (i % 6 === 5) yield; }
    return out; }
  let wallList = [];
  function setWalls(px, pz) { spots.walls = []; for (const [x, z, y, H, wx, wz, tilt, u, ex] of wallList) { const d = Math.hypot(x - px, z - pz); let n = 0, b = 9; for (let j = 0; j < 5; j++) { const q = Math.abs(H / WH[j] - 1) + 0.25 * hash(j * 7 + 1, (u * 1e6) | 0); if (q < b) { b = q; n = j; } }
      const l = d < (PH ? 0 : 13) ? 0 : d < (PH ? 17 : 42) ? 1 : 2, tx = wz, tz = -wx; M4.set(tx * ex, 0, wx, x, tilt * ex, 1, 0, y, tz * ex, 0, wz, z, 0, 0, 0, 1); const p = kit.walls[l][n]; if (p.k < p.cap) { const sy = clamp(H / WH[n], 0.7, 1.35); M4.elements[4] *= sy; M4.elements[5] *= sy; M4.elements[6] *= sy; p.im.setMatrixAt(p.k, M4); stoneTint(z - api.anchor.z, 0.82 + 0.26 * u, CO); p.im.instanceColor.setXYZ(p.k++, CO.r, CO.g, CO.b); }
      spot('walls', px, pz, d, x + wx * 0.12, z + wz * 0.12, 0.85, 0.72, 0.3, tx, tz, 1.1); }
    kit.walls.flat().forEach((p) => p.done()); }
  const LAY = {
    walls(px, pz) { setWalls(px, pz); },
    houses(px, pz) { spots.houses = []; for (const s of (window.__siteCols || new Map()).values()) if (Math.hypot(px - s.x, pz - s.z) < s.R + CS) for (const k of s.cols) { const d = Math.hypot(k.x - px, k.z - pz); if (k.t === 'c') spot('houses', px, pz, d, k.x, k.z, 1, 0.5, 0.2, 0, 0, 0, k.r); // the foot of every house in the villages
        else if (k.t === 'b') { const w = k.hw > k.hd; spot('houses', px, pz, d - Math.max(k.hw, k.hd), k.x, k.z, 1.3, 0.55, 0.25, w ? k.c : k.s, w ? -k.s : k.c, Math.abs(k.hw - k.hd), Math.min(k.hw, k.hd)); } } },""")
R("peb: 3,","houses: PH ? 9 : 14, litter: 3, verge: PH ? 12 : 20, walls: PH ? 5 : 8, twin: PH ? 2 : 2.5,")
R("  const grow = (px, pz) => { for","""  let wallsAt = null;
  const grow = (px, pz) => { EYE.value.set(px, pz);
    if (!wallJob && (!wallsAt || Math.hypot(px - wallsAt[0], pz - wallsAt[1]) > 26)) { wallJob = wallLines(px, pz); wallsAt = [px, pz]; }
    if (wallJob) { const t = performance.now() + 2; do { const r = wallJob.next(); if (r.done) { wallList = r.value; wallJob = null; was.walls = null; break; } } while (performance.now() < t); }
    for""")
R("LAY[k](px, pz); was[k] = [px, pz]; return; } } };","LAY[k](px, pz); was[k] = [px, pz]; if (k === 'shrub' || k === 'grass') was.twin = null; if (spots[k]) soil = 1; return; } } if (soil || Math.hypot(px - soilAt[0], pz - soilAt[1]) > CS * 0.09) shade(px, pz); };")
R("for (const k in LAY) { [kit[k]].flat(2).forEach((p) => { p.k = 0; p.done(); }); was[k] = null; }","for (const k in LAY) { if (kit[k]) [kit[k]].flat(2).forEach((p) => { p.k = 0; p.done(); }); was[k] = null; } if (active && !near) { wallsAt = wallJob = null; wallList = []; }")
R("redo() {","sunAt, get stats() { return { walls: wallList.length, spots: Object.fromEntries(Object.entries(spots).map(([k, v]) => [k, v.length])) }; }, redo() {")
R("const g = Math.hypot(...s); if (g < 0.95 || !free(x, z, 3)) return;","const g = Math.hypot(...s); if (g < 0.95 || !free(x, z, 3)) return; { const b = landY(x + s[0] / g * 2.2, z + s[1] / g * 2.2); if (b == null || b < y + 1.5) return; } // only where the hill goes on rising behind it")
s=s.replace("uCo: { value: null }","uCo: { value: [1e9, 1e9, 1] }").replace(" peb: [pool(peb, 1, PH ? 160 : 700, false)],","").replace(", peb = by([7])","")
R("(x > 228 || z > 172) && window.valid","(x > 228 || z > 172) && !onCityRoad(x, z, 0.5) && window.valid")
R("  const inCity = (x, z) => outside(x, z) === 0,","  const onCityRoad = (x, z, m) => typeof roadEast === 'function' && z < 880 && Math.abs(x - roadEast(z)) < roadWidth(z) + m;\n  const inCity = (x, z) => outside(x, z) === 0,")
R("  const free = (x, z, m) =>","  const openV = (x, z) => open(x, z) || (inPlace(x, z) && outside(x, z) > 25 && roadDist(x, z) > 0 && !(window.__siteHit && window.__siteHit(x, z, 0.35))); // small things lie about in the villages too\n  const free = (x, z, m) =>")
for a in ["if (d > R || !open(x, z)) return; const rd = roadDist(x, z); if (rd < 0.05) return;","if (Math.hypot(x - px, z - pz) > R || !open(x, z)) return; const rd","if (d > R || !open(x, z)) return; const oasis"]:R(a,a.replace("!open(","!openV("))
# desktop ground: slanted (costly) texture reads only within 45 m, relief to 70 m
R("if (w < ${PH ? '0.1' : '0.03'}) return;","if (w < ${PH ? '0.1' : '0.06'}) return;")
R("`vec3 c = textureGrad(uGD, vec3(uv, l), dx, dy).rgb;`","`float lod = 0.5 * log2(max(dot(dx, dx), dot(dy, dy))) + 9.6; bool nr1 = gD < 45.0; vec3 c = nr1 ? textureGrad(uGD, vec3(uv, l), dx, dy).rgb : textureLod(uGD, vec3(uv, l), lod - 0.6).rgb;`")
R("if (gD < ${PH ? '40.0' : '110.0'})","if (gD < ${PH ? '40.0' : '70.0'})")
R("'textureGrad(uGN, vec3(uv, l), dx, dy)'","'(nr1 ? textureGrad(uGN, vec3(uv, l), dx, dy) : textureLod(uGN, vec3(uv, l), lod - 0.6))'")
R("'70.0, 110.0'","'45.0, 70.0'")
open('game/wild.js','w').write(s)
t=open('base109/life.js').read();a="void main(){ if (vOn < 0.5) discard;\n          vec2 c = floor";b="if (vOn < 0.5) discard;";assert t.count(a)==1
t=t.replace(a,"void main(){ if (vOn < 0.3 + 0.55 * hh(floor(vXZ * 3.0))) discard; // a ragged edge, not a cut one\n          vec2 c = floor").replace('vec4(vCol * (0.88 + n), 1.0); }`,\n      polygonOffset','vec4(vCol * (0.66 + 1.6 * n), 1.0); }`,\n      polygonOffset');open('game/life.js','w').write(t)
# engine and movement
p='game/three_engine.js';t=open('te_109.js').read();a="    lightVolume.sun(light.sun, sunLight.color";assert t.count(a)==1
t=t.replace(a,"    if (window.__wild) { const v = window.__wild.sunAt(light.sun, player.x, player.z); sunLight.intensity *= v; if (window.__wildU) window.__wildU.uBounce.value.multiplyScalar(0.35 + 0.65 * v); } // the hills stand between the sun and the player\n"+a)
a="            diffuseColor.rgb = mix(diffuseColor.rgb, c * t * t * 4.0, o); } }`); }";assert t.count(a)==1
t=t.replace(a,"""            { vec2 u = (q - uCo.xy) * uCo.z + 0.5, e = abs(u - 0.5); if (max(e.x, e.y) < 0.5) { vec2 k = textureLod(uCT, u, 0.0).rg * (1.0 - smoothstep(0.42, 0.5, max(e.x, e.y))); c = mix(c, vec3(0.17, 0.12, 0.065), k.g * 0.6) * (1.0 - 0.7 * k.r); } } // shade under stones and bushes
"""+a).replace("'uniform highp sampler2DArray uGD; uniform sampler2D uNz; uniform float uOn;\\n","'uniform highp sampler2DArray uGD; uniform sampler2D uNz, uCT; uniform vec3 uCo; uniform float uOn;\\n")
a='const siteCols = new Map();';assert t.count(a)==1;t=t.replace(a,'const siteCols = window.__siteCols = new Map();')
open(p,'w').write(t)

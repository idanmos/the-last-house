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

  function buildDoorways(list) {
    const n = list.length, geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, 0.5, 0);
    const mat = new THREE.ShaderMaterial({ uniforms: doorU, side: THREE.DoubleSide, vertexShader: `
      attribute float seed; varying vec2 vUv; varying vec3 vDir; varying float vSeed; varying float vDist;
      void main(){ mat4 m = modelMatrix * instanceMatrix; vec4 wp = m * vec4(position, 1.0);
        vec3 R = normalize(m[0].xyz), U = normalize(m[1].xyz), N = normalize(m[2].xyz), v = wp.xyz - cameraPosition;
        vDir = vec3(dot(v, R), dot(v, U), -dot(v, N)); vUv = uv; vSeed = seed; vDist = length(v);
        gl_Position = projectionMatrix * viewMatrix * wp; }`,
      fragmentShader: `
      uniform float uDay, uFlame, uLit; varying vec2 vUv; varying vec3 vDir; varying float vSeed; varying float vDist;
      float h1(float x){ return fract(sin(x * 91.3) * 43758.5); }
      void main(){
        vec3 room = vec3(3.6, 2.7, 3.4 + 1.4 * h1(vSeed));
        vec3 p = vec3((vUv.x - 0.5) * 1.46, vUv.y * 2.41, 0.0), d = normalize(vDir);
        vec3 t3 = vec3(d.x > 0.0 ? (room.x * 0.5 - p.x) / d.x : (-room.x * 0.5 - p.x) / d.x,
                       d.y > 0.0 ? (room.y - p.y) / d.y : -p.y / min(d.y, -1e-4), (room.z - p.z) / max(d.z, 1e-4));
        float t = min(min(t3.x, t3.y), t3.z); vec3 q = p + d * t;
        vec3 plaster = mix(vec3(0.62, 0.55, 0.44), vec3(0.7, 0.64, 0.52), h1(vSeed + 3.0));
        vec3 c; float k = 1.0;
        if (t == t3.y && d.y < 0.0) { c = vec3(0.36, 0.29, 0.21) * (0.85 + 0.15 * h1(floor(q.x * 3.0) + floor(q.z * 3.0) * 7.0)); }
        else if (t == t3.y) { c = mix(vec3(0.3, 0.22, 0.15), vec3(0.16, 0.11, 0.07), step(0.62, fract(q.z * 1.6 + h1(vSeed)))); }
        else { c = plaster * (0.92 + 0.08 * sin(q.y * 23.0 + q.x * 5.0)); if (t == t3.x) c *= 0.8; // side walls take less of the door's light
          if (q.y < 0.42) c *= 0.72; // a low bench of mud brick along the walls
          if (t == t3.z) { float jar = 1.0 - smoothstep(0.38, 0.42, length(vec2((q.x - (h1(vSeed + 5.0) - 0.5) * 2.0) * 1.6, (q.y - 0.75) * 1.1))); c = mix(c, vec3(0.5, 0.3, 0.18), jar); } }
        float depth = max(q.z, 0.0); vec3 lamp = vec3(1.0, 0.62, 0.3) * uFlame * step(fract(vSeed * 0.731), uLit) * 1.6 * exp(-0.35 * length(q - vec3(0.0, 1.9, room.z * 0.6)));
        vec3 day = vec3(0.5, 0.47, 0.42) * uDay * (0.07 + 0.55 * exp(-0.7 * depth)) * (0.75 + 0.25 * smoothstep(0.0, 1.5, q.y));
        vec3 col = c * (day + lamp + 0.015);
        col *= smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.95, vUv.x) * 0.25 + 0.75; // jamb shadow
        gl_FragColor = vec4(col, 1.0); }` });
    const mesh = new THREE.InstancedMesh(geo, mat, n), seeds = new Float32Array(n), M = new THREE.Matrix4();
    const R = new THREE.Vector3(), U = new THREE.Vector3(0, 1, 0), N = new THREE.Vector3(), P = new THREE.Vector3();
    list.forEach((d, i) => { R.set(d[3], 0, d[4]).normalize(); N.set(d[5], 0, d[6]).normalize(); P.set(d[0], d[1], d[2]);
      M.makeBasis(R.clone().multiplyScalar(d[7]), U.clone().multiplyScalar(d[8]), N); M.setPosition(P); mesh.setMatrixAt(i, M); seeds[i] = (i * 0.618) % 1 * 50; });
    geo.setAttribute('seed', new THREE.InstancedBufferAttribute(seeds, 1));
    mesh.frustumCulled = false; mesh.receiveShadow = false; mesh.castShadow = false; scene.add(mesh); return mesh;
  }
  function updateLamps(player, flame, t) {
    const list = typeof lamps !== 'undefined' ? lamps : null; // street.js keeps every lamp, torch and brazier here
    if (!list || flame <= 0.03) { for (const l of lampPool) l.intensity = 0; lampPick = []; return; }
    if (lampFrame++ % 20 === 0) {
      const near = [];
      for (const a of list) { const d = (a.x - player.x) ** 2 + (a.z - player.z) ** 2; if (d < 70 * 70) near.push([d, a]); }
      near.sort((p, q) => p[0] - q[0]); lampPick = near.slice(0, LAMPS).map((e) => e[1]);
    }
    for (let i = 0; i < LAMPS; i++) {
      const l = lampPool[i], a = lampPick[i];
      if (!a) { l.intensity = 0; continue; }
      const fl = 1 + 0.12 * Math.sin(t * 11 + a.phase * 7) + 0.07 * Math.sin(t * 23.7 + a.phase * 3);
      const big = Math.min(2.5, a.size || 1);
      l.position.set(a.x, a.y + 0.35 * big, a.z); l.distance = 7 + 5 * big; l.intensity = 9 * big * flame * fl;
    }
  }

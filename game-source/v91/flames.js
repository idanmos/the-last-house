// Fire: every lamp, torch and altar flame is one soft card that turns to the camera, with noise-driven tongues.
// street.js burning() pushes x, y, z, scale, phase into window.__flames each frame.
(function () {
'use strict';
const list = [], CAP = 160; let mesh = null;
function make(THREE) {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.attributes.position = q.attributes.position; g.attributes.uv = q.attributes.uv;
  g.setAttribute('aF', new THREE.InstancedBufferAttribute(new Float32Array(CAP * 4), 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(CAP), 1).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = 0;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uWind: { value: 0 }, uDay: { value: 1 } },
    vertexShader: `attribute vec4 aF; attribute float aP; varying vec2 vU; varying float vP; uniform float uT, uWind;
      void main(){ vU = uv; vP = aP; float h = uv.y; vec3 r = normalize(vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]));
        vec3 w = aF.xyz + r * position.x * aF.w * 0.62 + vec3(0.0, (h - 0.06) * aF.w * 0.98, 0.0); w += r * h * h * aF.w * (0.10 * sin(uT * 5.3 + aP * 9.0) + 0.05 * sin(uT * 11.0 + aP) + uWind * 0.12);
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
    fragmentShader: `varying vec2 vU; varying float vP; uniform float uT, uDay;
      float h1(vec2 p){ vec3 q = fract(p.xyx * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float n1(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1.0, 0.0)), f.x), mix(h1(i + vec2(0.0, 1.0)), h1(i + 1.0), f.x), f.y); }
      void main(){ float y = vU.y, s = uT * 1.9; vec2 q = vec2(vU.x * 3.2 + vP * 17.0, y * 2.4 - s);
        float n = n1(q) * 0.6 + n1(q * 2.3 + 5.0) * 0.4 - 0.5, x = (vU.x - 0.5) * 2.0 + n * 0.75 * y;
        float w = 0.52 * pow(clamp(y * 5.0, 0.0, 1.0), 0.5) * pow(clamp(1.0 - y * (0.98 + 0.5 * n), 0.0, 1.0), 0.75);
        float d = 1.0 - abs(x) / max(w, 1e-3), body = smoothstep(0.0, 0.5, d); if (body < 0.03) discard;
        float core = smoothstep(0.25, 1.0, d) * (1.0 - smoothstep(0.25, 0.85, y));
        vec3 c = mix(vec3(1.3, 0.16, 0.01), vec3(1.9, 0.56, 0.04), smoothstep(0.05, 0.6, d)); c = mix(c, vec3(2.4, 1.35, 0.3), core); c = mix(c, c * vec3(0.35, 0.5, 1.6), (1.0 - smoothstep(0.03, 0.12, y)) * 0.6);
        gl_FragColor = vec4(c * body * mix(1.0, 0.55, uDay), body * mix(0.55, 0.25, uDay)); }` });
  mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 5; window.__scene.add(mesh); window.__flames = list; // only once the engine runs; the fallback renderer keeps its own flames
}
(window.__frameFX || (window.__frameFX = [])).push((t, camera, player, dayness) => {
  const THREE = window.THREE; if (!THREE || !window.__scene) return; if (!mesh) make(THREE);
  const n = Math.min(CAP, list.length / 5), F = mesh.geometry.attributes.aF, P = mesh.geometry.attributes.aP;
  for (let i = 0; i < n; i++) { F.array[i * 4] = list[i * 5]; F.array[i * 4 + 1] = list[i * 5 + 1]; F.array[i * 4 + 2] = list[i * 5 + 2]; F.array[i * 4 + 3] = list[i * 5 + 3]; P.array[i] = list[i * 5 + 4] % 7; }
  mesh.geometry.instanceCount = n; mesh.visible = n > 0; F.needsUpdate = P.needsUpdate = n > 0; list.length = 0;
  const u = mesh.material.uniforms; u.uT.value = t % 1000; u.uDay.value = dayness; u.uWind.value = Math.min(2, (window.__wind ? window.__wind.speed : 0) * 0.3);
});
})();

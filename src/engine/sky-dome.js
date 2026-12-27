// Procedural Three.js Atmospheric Mediterranean Sky Dome
function createSkyDome() {
  const geo = new THREE.SphereGeometry(1400, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uSunDir: { value: new THREE.Vector3(0.5, 0.5, -0.5) },
      uZenith: { value: new THREE.Color(0x2d66a8) },
      uHorizon: { value: new THREE.Color(0xd6c4a8) },
      uSunCol: { value: new THREE.Color(0xfff1d0) },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec3 vDir;
      void main(){
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uSunDir, uZenith, uHorizon, uSunCol;
      uniform float uTime;
      varying vec3 vDir;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i+vec2(1.,0.)), f.x), mix(hash(i+vec2(0.,1.)), hash(i+vec2(1.,1.)), f.x), f.y);
      }
      void main(){
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);
        vec3 col = mix(uHorizon, uZenith, pow(h * h / (h + 0.07) * 1.07, 0.52)); // leaves the horizon gently: a steep start showed as a line in the sky from high places and over the sea
        float sd = max(0.0, dot(d, normalize(uSunDir)));
        col += uSunCol * (pow(sd, 10.0) * 0.16 + pow(sd, 90.0) * 0.28 + pow(sd, 900.0) * 0.6 + smoothstep(0.99986, 0.99994, sd) * 3.5);
        if (d.y > 0.04) {
          vec2 cuv = d.xz / (d.y + 0.22) * 1.35 + vec2(uTime * 0.008, -uTime * 0.005);
          float cl = noise(cuv) * 0.6 + noise(cuv * 2.3 + 4.1) * 0.4;
          float cm = smoothstep(0.54, 0.82, cl) * smoothstep(0.04, 0.25, d.y);
          col = mix(col, mix(uHorizon * 1.08, vec3(1.0, 0.97, 0.92), 0.65), cm * 0.55);
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

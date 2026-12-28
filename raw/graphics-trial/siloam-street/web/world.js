// The stone world: one material for everything, light traced ahead of time, sun shadows drawn only when the player moves on.
import * as T from './three.module.min.js';
export const SUN = new T.Vector3(), U = { uSun: { value: SUN }, uSunC: { value: new T.Color(11.5, 8.6, 5.5) }, uCam: { value: new T.Vector3() }, uExp: { value: .46 }, uTime: { value: 0 },
  uMapD: { value: null }, uMapN: { value: null }, uSky: { value: null }, uSh0: { value: null }, uSh1: { value: null }, uShP: { value: null }, uM0: { value: new T.Matrix4() }, uM1: { value: new T.Matrix4() }, uMP: { value: new T.Matrix4() }, uFar: { value: 1 }, uFeet: { value: [...Array(12)].map(() => new T.Vector4(0, -1e4, 0, 1)) } };
export function setSun(az, el) { az *= Math.PI / 180; el *= Math.PI / 180; SUN.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); }
// ---- shared light code
export const LIGHT = `
uniform vec3 uSun, uSunC, uCam; uniform float uExp, uTime;
uniform sampler2D uSky; vec3 skyColor(vec3 d){ float h=length(uSun.xz); vec2 a=uSun.xz/h, b=normalize(d.xz+1e-5); float u=atan(a.x*b.y-a.y*b.x,dot(a,b))/6.2831853, v=acos(clamp(d.y,0.,1.))/3.1415927*2.; vec3 c=textureGrad(uSky,vec2(u,1.-v),vec2(.0004,0),vec2(0,.0008)).rgb; return pow(c,vec3(2.4))*8.; }
vec3 haze(vec3 c, vec3 p){ vec3 d=p-uCam; float l=length(d); d/=l; float g=max(dot(normalize(d.xz),normalize(uSun.xz)),0.), k=pow(g,3.), a=1.-exp(-max(l-8.,0.)*.0016*(1.+1.2*k)); vec3 h=vec3(1.02,.96,.88)+vec3(1.7,1.5,1.15)*k; return mix(c,h,a); }
vec3 film(vec3 c){ c*=uExp; c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c; c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081); c=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c; c=clamp(c,0.,1.); c=pow(c,vec3(1./2.2)); return c; }`;
export const SHADOW = `
uniform highp sampler2DShadow uSh0,uSh1,uShP; uniform mat4 uM0,uM1,uMP;
float tap(highp sampler2DShadow s, vec3 q, float r){ float a=0.; a+=texture(s,q+vec3(-r,-r*.4,0)); a+=texture(s,q+vec3(r*.4,-r,0)); a+=texture(s,q+vec3(r,r*.4,0)); a+=texture(s,q+vec3(-r*.4,r,0)); return a*.25; }
float sunAt(vec3 p, vec3 n, float base){ vec3 o=p+n*.03; vec3 q=(uM0*vec4(o,1.)).xyz; vec2 e=abs(q.xy-.5); float m=max(e.x,e.y), s;
  if(m<.485) s=tap(uSh0,q-vec3(0,0,.0004),.00055); else { q=(uM1*vec4(p+n*.12,1.)).xyz; e=abs(q.xy-.5); m=max(e.x,e.y); s=m<.49?tap(uSh1,q-vec3(0,0,.0008),.0004):base; }
#ifdef PEOPLE_SHADOW
  q=(uMP*vec4(p+n*.02,1.)).xyz; e=abs(q.xy-.5); if(max(e.x,e.y)<.49) s=min(s,tap(uShP,q-vec3(0,0,.0012),.0012));
#endif
  return s; }`;
const VS = `precision highp float; precision highp int; uniform mat4 modelMatrix,viewMatrix,projectionMatrix;
in vec4 aP; in vec3 aN; in vec4 aT; in vec2 aUV; in vec4 aE; in vec3 aG; out vec3 vP,vN,vT,vE,vG; out vec2 vUV; out float vS; flat out float vL; uniform float uTime;
void main(){ vec3 p=(modelMatrix*vec4(aP.xyz,1.)).xyz; vL=mod(aP.w,16.); vP=p; vN=aN; vT=pow(aT.rgb,vec3(2.2)); vS=aT.a; vUV=aUV/(aP.w>15.5?200.:1500.); float m=aE.a; vE=aE.rgb*m; vE=vE*vE*16.; vG=aG;
#ifdef DEPTH
#endif
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
const FS = `precision highp float; precision highp sampler2DArray; uniform vec4 uFeet[12]; in vec3 vP,vN,vT,vE,vG; in vec2 vUV; in float vS; flat in float vL; out vec4 o; uniform sampler2DArray uMapD,uMapN;
${LIGHT}${SHADOW}
void main(){ float L=floor(vL+.5); vec3 V=normalize(uCam-vP), Nv=normalize(vN); vec4 d=texture(uMapD,vec3(vUV,L)), m=texture(uMapN,vec3(vUV,L));
  vec3 dp1=dFdx(vP),dp2=dFdy(vP); vec2 du1=dFdx(vUV),du2=dFdy(vUV); vec3 q1=cross(dp2,Nv),q2=cross(Nv,dp1); vec3 Tg=q1*du1.x+q2*du2.x, Bt=q1*du1.y+q2*du2.y; float iv=inversesqrt(max(max(dot(Tg,Tg),dot(Bt,Bt)),1e-20)); vec2 t=m.xy*2.-1.; vec3 N=normalize(Tg*iv*t.x*1.25+Bt*iv*t.y*1.25+Nv);
  vec3 big=texture(uMapD,vec3(vP.xz*.021+vP.y*.017,3.)).rgb; vec3 al=vT*pow(d.rgb,vec3(2.2))*2.2*(.72+.56*pow(big.g,1.5)*2.); al=min(al,vec3(.88)); float ro=clamp(m.z,.3,1.); bool cloth=L==5.||L==9.;
  if(L==0.) ro*=.62;
  float s=sunAt(vP,Nv,vS), nl=dot(N,uSun); vec3 E=vE*clamp(1.+1.25*dot(vG,N-Nv),.35,1.9); float cav=mix(.55,1.,smoothstep(.1,.5,d.g)); for(int i=0;i<NFEET;i++){ vec3 q=vP-uFeet[i].xyz; E*=1.-.62*exp(-dot(q.xz,q.xz)*7.)*smoothstep(.5,.0,abs(q.y)); }
  vec3 c=al*(E*cav+uSunC*max(nl,0.)*s)/3.14159;
  if(cloth){ float b=max(-dot(Nv,uSun),0.); c+=al*uSunC*b*vS*.115*(.7+.6*d.g); }
  // worn stone shines toward the light
  vec3 H=normalize(V+uSun); float a2=ro*ro; a2*=a2; float nh=max(dot(N,H),0.), nv=max(dot(N,V),.05), den=nh*nh*(a2-1.)+1., f=.04+.96*pow(1.-max(dot(V,H),0.),5.); float k=ro*ro*.5+.01; c+=uSunC*s*max(nl,0.)*min(a2/(3.14159*den*den),30.)*f*.25/((nv*(1.-k)+k)*(max(nl,0.)*(1.-k)+k));
  vec3 Rf=reflect(-V,N); float fr=.04+(max(1.-ro,.04)-.04)*pow(1.-nv,5.), occ=clamp(dot(E,vec3(.3,.6,.1))*.55,0.,1.); c+=mix(E*.25,skyColor(vec3(Rf.x,abs(Rf.y),Rf.z)),smoothstep(-.1,.5,Rf.y)*occ)*fr*(cloth?.2:1.);
  o=vec4(film(haze(c,vP)),1.); }`;
export const worldMat = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VS, fragmentShader: FS, uniforms: U, defines: { PEOPLE_SHADOW: 1, NFEET: matchMedia('(pointer:coarse)').matches ? 6 : 12 } });
export const depthMat = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: `precision highp float; uniform mat4 modelMatrix,viewMatrix,projectionMatrix; in vec4 aP; void main(){ gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(aP.xyz,1.); }`, fragmentShader: `precision highp float; out vec4 o; void main(){ o=vec4(1.); }`, side: T.DoubleSide, colorWrite: false });
// ---- textures: ten kinds of surface in two texture arrays
export async function loadTextures(R, size, onStep) {
  const n = 10, mk = async (name, srgb) => { const cv = new OffscreenCanvas(size, size), g = cv.getContext('2d', { willReadFrequently: true }), data = new Uint8Array(size * size * 4 * n);
    const im = await Promise.all([...Array(n)].map(async (_, i) => { const b = await (await fetch(`t/${name}${i}.${srgb ? 'webp' : 'jpg'}`)).blob(); onStep?.(); return createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); }));
    im.forEach((b, i) => { g.drawImage(b, 0, 0, size, size); data.set(g.getImageData(0, 0, size, size).data, i * size * size * 4); b.close(); });
    const t = new T.DataArrayTexture(data, size, size, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; R.initTexture(t); t.image.data = null; return t; };
  const sk = await new T.TextureLoader().loadAsync('t/sky.webp'); sk.wrapS = T.RepeatWrapping; sk.generateMipmaps = false; sk.minFilter = T.LinearFilter; U.uSky.value = sk;
  U.uMapD.value = await mk('d', 1); U.uMapN.value = await mk('n', 0);
}
// ---- pieces of the street, streamed by distance
async function piece(name, n, ni, r, text) {
  const { b, I } = await window.decode('piece', { url: `w/${name}.txt`, text, n, ni });
  const g = new T.BufferGeometry(), i16 = new T.InterleavedBuffer(new Int16Array(b.buffer), 14), i8 = new T.InterleavedBuffer(new Int8Array(b.buffer), 28), u8 = new T.InterleavedBuffer(b, 28); const at = (n, buf, sz, off, nm) => g.setAttribute(n, new T.InterleavedBufferAttribute(buf, sz, off, nm));
  at('aP', i16, 4, 0, false); at('aUV', i16, 2, 8, false); at('aN', i8, 3, 8, true); at('aG', i8, 3, 24, true); at('aT', u8, 4, 12, true); at('aE', u8, 4, 20, true); g.setIndex(new T.BufferAttribute(I, 1)); g.boundingSphere = new T.Sphere(new T.Vector3(), r); return g;
}
export class World {
  constructor(scene) { this.scene = scene; this.list = []; this.version = 0; this.far = [28, 95]; }
  async load(onStep) { this.list = await (await fetch('w/list.json')).json(); for (const c of this.list) { c.m = []; c.want = -1; c.busy = {}; } const far = (await (await fetch('w/far.txt')).text()).split('\n'); await Promise.all(this.list.map((c, i) => this.get(c, 2, far[i]).then(onStep))); }
  async get(c, l, text) { if (c.m[l] || c.busy[l]) return c.busy[l]; return c.busy[l] = piece(`${c.k}_${l}`, c.l[l].n, c.l[l].i, c.r / c.sc, text).then(g => { const m = new T.Mesh(g, worldMat); m.position.fromArray(c.org); m.scale.setScalar(c.sc); m.matrixAutoUpdate = false; m.updateMatrix(); m.visible = false; m.layers.enable(1); this.scene.add(m); c.m[l] = m; c.busy[l] = null; this.version++; }).catch(e => { console.warn(e); setTimeout(() => c.busy[l] = null, 3000); }); }
  dist(c, p) { let d = 0; for (const a of [0, 2]) { const v = a ? p.z : p.x, q = Math.max(c.box[0][a] - v, 0, v - c.box[1][a]); d += q * q; } return Math.sqrt(d); }
  update(p, all) { for (const c of this.list) { const d = this.dist(c, p), w = d < this.far[0] ? 0 : d < this.far[1] ? 1 : 2; this.get(c, w); if (d < this.far[0] + 22) this.get(c, 0); let s = -1; for (const l of [w, 1, 0, 2]) if (c.m[l]) { s = l; break; }
      if (s !== c.show) { c.show = s; this.version++; } c.m.forEach((m, i) => m && (m.visible = i === s)); if (d > this.far[0] + 60 && c.m[0]) { this.scene.remove(c.m[0]); c.m[0].geometry.dispose(); c.m[0] = null; } } }
  ready(p) { return this.list.every(c => this.dist(c, p) > this.far[0] || c.m[0]); }
}
// ---- sun shadows: a sharp map near the player and a wide one, drawn again only after a few metres
export class SunMap {
  constructor(uTex, uMat, size, half, step, near = 1, far = 400) { Object.assign(this, { size, half, step, uMat }); this.rt = new T.WebGLRenderTarget(size, size, { depthTexture: new T.DepthTexture(size, size, T.UnsignedIntType) }); const d = this.rt.depthTexture; d.compareFunction = T.LessEqualCompare; d.minFilter = d.magFilter = T.LinearFilter; uTex.value = d; this.cam = new T.OrthographicCamera(-half, half, half, -half, near, far); this.at = new T.Vector3(1e9, 0, 0); this.v = -1; }
  aim(p) { const c = this.cam; c.position.copy(p).addScaledVector(SUN, 180); c.up.set(0, 1, 0); c.lookAt(p); c.updateMatrixWorld(); const t = this.half * 2 / this.size, q = p.clone().applyMatrix4(c.matrixWorldInverse.copy(c.matrixWorld).invert()), o = new T.Vector3().applyMatrix4(c.matrixWorldInverse); const dx = o.x - Math.round(o.x / t) * t, dy = o.y - Math.round(o.y / t) * t; c.position.addScaledVector(new T.Vector3().setFromMatrixColumn(c.matrixWorld, 0), dx).addScaledVector(new T.Vector3().setFromMatrixColumn(c.matrixWorld, 1), dy); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert(); this.uMat.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse); }
  draw(R, scene, p, version, mat) { if (version === this.v && p.distanceTo(this.at) < this.step) return false; this.v = version; this.at.copy(p); this.aim(p); const o = scene.overrideMaterial; scene.overrideMaterial = mat; this.cam.layers.set(1); R.setRenderTarget(this.rt); R.clear(); R.render(scene, this.cam); R.setRenderTarget(null); scene.overrideMaterial = o; return true; }
}
export function skyMesh() { const m = new T.Mesh(new T.SphereGeometry(1, 48, 24), new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: U, side: T.BackSide, depthWrite: false, depthTest: true, vertexShader: `precision highp float; in vec3 position; uniform mat4 projectionMatrix,viewMatrix; out vec3 vD; void main(){ vD=position; vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=q.xyww; }`,
  fragmentShader: `precision highp float; in vec3 vD; out vec4 o; ${LIGHT} void main(){ vec3 d=normalize(vD), c=skyColor(d);  o=vec4(film(c),1.); }` })); m.frustumCulled = false; m.renderOrder = 9; return m; }

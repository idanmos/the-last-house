// People: recorded walks and cloth computed ahead of time, played back from textures. Many can share one draw.
import * as T from './three.module.min.js';
import { U, LIGHT, SHADOW } from './world.js';
const W = 4096, F = 32;   // F = numbers per person in the instance buffer
const VS = `precision highp float; precision highp int; precision highp isampler2D; uniform mat4 viewMatrix,projectionMatrix; uniform isampler2D uAnim; uniform int uNV;
in vec4 aA; in vec2 aU; in vec4 iP,iQ,iR,iT1,iT2,iE0,iE1,iE2; out vec3 vP,vN,vL0,vL1,vL2; out vec4 vA; out vec2 vUV,vLean; flat out vec4 vT1,vT2; out float vY;
ivec4 at(int f){ int i=f*uNV+gl_VertexID; return texelFetch(uAnim,ivec2(i%${W},i/${W}),0); }
vec3 oct(int w){ vec2 e=vec2(float(w&255),float((w>>8)&255))/127.5-1.; vec3 n=vec3(e,1.-abs(e.x)-abs(e.y)); if(n.z<0.) n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.); return normalize(n); }
void clip(vec3 q, out vec3 p, out vec3 n){ float f=mod(q.x,q.z), a=floor(f), t=f-a; int s=int(q.y+.5), l=int(q.z+.5), i=int(a); ivec4 A=at(s+i%l), B=at(s+(i+1)%l); p=mix(vec3(A.xyz),vec3(B.xyz),t)/16000.; n=mix(oct(A.w),oct(B.w),t); }
void main(){ vec3 p,n; clip(iQ.xyz,p,n); if(iR.w>.001){ vec3 p2,n2; clip(iR.xyz,p2,n2); p=mix(p,p2,iR.w); n=mix(n,n2,iR.w); }
  float c=cos(iP.w), s=sin(iP.w); mat3 M=mat3(c,0.,-s, 0.,1.,0., s,0.,c); vY=p.y; vP=M*p*iQ.w+iP.xyz; vN=M*normalize(n); vA=aA; vUV=aU; vT1=iT1; vT2=iT2; vL0=iE0.rgb; vL1=iE1.rgb; vL2=iE2.rgb; vLean=vec2(iE0.w,iE1.w); vec4 e=viewMatrix*vec4(vP,1.); gl_Position=projectionMatrix*e; if(aA.x>.5&&aA.x<2.5&&(p.y<.74||aA.x>1.5)){ e.z+=p.y<.8?(aA.x>1.5?.07:.035):.018; vec4 q=projectionMatrix*e; gl_Position.z=q.z/q.w*gl_Position.w; } }`;
const FS = `precision highp float; precision highp sampler2DArray; in vec3 vP,vN,vL0,vL1,vL2; in vec4 vA; in vec2 vUV,vLean; flat in vec4 vT1,vT2; in float vY; out vec4 o; uniform sampler2D uSkin,uSkinA; uniform sampler2DArray uMapD,uMapN;
${LIGHT}${SHADOW}
void main(){ float K=floor(vA.x+.5); vec3 V=normalize(uCam-vP), N=normalize(vN); if(!gl_FrontFacing&&(K==1.||K==2.||K==3.)) N=-N; vec3 al; float ro=.85, sss=0., sheen=0., thin=0.; vec3 tex=pow(texture(uSkin,vUV).rgb,vec3(2.2)); float ca=vA.z/255.;
  vec3 hair=vT2.w<.5?vec3(.034,.023,.016):vT2.w<1.5?vec3(.07,.042,.026):vec3(.27,.25,.22);
  if(K==0.){ al=tex*vT1.w; sss=.55; ro=.5; float b=vA.y/255.; float hn=texture(uMapD,vec3(vUV*vec2(26.,40.),8.)).g; b*=1.-smoothstep(.62,.9,1.-hn)*.3; al=mix(al,hair*(.7+1.6*hn)+al*.07,smoothstep(.3,.95,b)*.92); ro=mix(ro,.8,b); sss*=1.-b; }
  else if(K==3.){ if(texture(uSkinA,vUV).r<.38) discard; al=hair*(.6+tex.g*3.); ro=.55; }
  else if(K==4.) al=vec3(.13,.07,.038)*(.7+.6*ca);
  else if(K==5.){ al=vec3(ca*ca)*vec3(1.,.95,.9)*.8; ro=.12; }
  else { vec2 u=vUV*11.; vec4 d=texture(uMapD,vec3(u,5.)); vec3 m=texture(uMapN,vec3(u,5.)).xyz; vec3 T1=normalize(cross(N,vec3(.1,1.,.05))), B=cross(N,T1); N=normalize(N+(T1*(m.x-.5)+B*(m.y-.5))*.5); al=(K==1.?vT1.rgb:vT2.rgb)*(.72+.5*d.g); ro=.95; sheen=.18; thin=.1; al*=mix(.72,1.,smoothstep(.0,.35,vY)); }
  float s=sunAt(vP,normalize(vN),1.), nl=dot(N,uSun); vec3 a=N*N; vec3 E=a.y*(N.y>0.?vL0:vL2)+(a.x+a.z)*vL1*max(.15,1.+dot(vLean,N.xz)); E*=mix(.62,1.,smoothstep(-.3,.6,N.y))*(K==1.&&vY<.9&&vY>.1?.86:1.);
  vec3 sun=vec3(max(nl,0.)); if(sss>0.) sun=mix(sun,clamp((nl+vec3(.26,.12,.07))/(1.+vec3(.26,.12,.07)),0.,1.),sss*1.6>1.?1.:sss*1.6);
  vec3 c=al*(E+uSunC*sun*s)/3.14159; if(thin>0.) c+=al*uSunC*max(-nl,0.)*s*thin/3.14159;
  vec3 H=normalize(V+uSun); float a2=ro*ro; a2*=a2; float nh=max(dot(N,H),0.), nv=max(dot(N,V),.05), den=nh*nh*(a2-1.)+1., f=.035+.965*pow(1.-max(dot(V,H),0.),5.); c+=uSunC*s*max(nl,0.)*min(a2/(3.14159*den*den),30.)*f*.25/(max(nl,0.)*.6+.4)/(nv*.6+.4);
  c+=(E*.1+al*E*.5)*pow(1.-nv,4.)*(sheen+.05); if(K==5.) c+=skyColor(reflect(-V,N))*.03;
  o=vec4(film(haze(c,vP)),1.); }`;
export class People {
  constructor(scene, shadowScene, max = 170) { this.S = scene; this.D = shadowScene; this.max = max; this.kinds = {}; this.u = { ...U, uSkin: { value: null }, uSkinA: { value: null } }; }
  async init(R) {
    this.R = R; const L = new T.TextureLoader(), t = await Promise.all([L.loadAsync('t/skin.webp'), L.loadAsync('t/skina.png')]); t.forEach(q => { q.flipY = false; q.anisotropy = 4; }); this.u.uSkin.value = t[0]; this.u.uSkinA.value = t[1]; this.list = await (await fetch('p/list.json')).json();
  }
  async load(name) {
    const m = this.list[name], d = await window.decode('person', { url: `p/${name}.txt`, nv: m.nv, nf: m.nf, idx: m.idx, W }), tx = new T.DataTexture(d.P, W, d.H, T.RGBAIntegerFormat, T.ShortType); tx.internalFormat = 'RGBA16I'; tx.minFilter = tx.magFilter = T.NearestFilter; tx.generateMipmaps = false; tx.unpackAlignment = 8; tx.needsUpdate = true; this.R.initTexture(tx); tx.image.data = null;
    const u = { ...this.u, uAnim: { value: tx }, uNV: { value: m.nv } }, mat = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VS, fragmentShader: FS, uniforms: u, side: T.DoubleSide, defines: { PEOPLE_SHADOW: 1 } }), sh = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VS, fragmentShader: `precision highp float; out vec4 o; void main(){ o=vec4(1.); }`, uniforms: u, side: T.DoubleSide, colorWrite: false });
    const A = new T.BufferAttribute(d.A, 4), Uv = new T.BufferAttribute(new Uint16Array(d.U.buffer, d.U.byteOffset, m.nv * 2), 2, true), pos = new T.BufferAttribute(new Uint8Array(m.nv * 3), 3);
    const lod = d.I.map((I, l) => { const mk = (scene, material) => { const g = new T.InstancedBufferGeometry(), a = new Float32Array(F * this.max), b = new T.InstancedInterleavedBuffer(a, F); b.setUsage(T.DynamicDrawUsage); g.setAttribute('aA', A); g.setAttribute('aU', Uv); ['iP', 'iQ', 'iR', 'iT1', 'iT2', 'iE0', 'iE1', 'iE2'].forEach((n, i) => g.setAttribute(n, new T.InterleavedBufferAttribute(b, 4, i * 4))); g.setIndex(m.nv < 65536 ? new T.BufferAttribute(new Uint16Array(I), 1) : new T.BufferAttribute(I, 1)); g.instanceCount = 0; const q = new T.Mesh(g, material); q.frustumCulled = false; q.layers.enable(1); q.visible = false; scene.add(q); return { g, a, b, q, n: 0 }; }; return { see: mk(this.S, mat), cast: mk(this.D, sh) }; });
    this.kinds[name] = { m, lod, clip: Object.fromEntries(m.clips.map(([k, n], i) => [k, [m.clips.slice(0, i).reduce((a, c) => a + c[1], 0), n]])) };
  }
  begin() { for (const k of Object.values(this.kinds)) for (const l of k.lod) l.see.n = l.cast.n = 0; }
  // p: {kind,x,y,z,yaw,clip,f,clip2,f2,w,scale,t1,t2,tone,hair,E}
  put(p, l, see, cast) {
    const K = this.kinds[p.kind]; if (!K) return; const add = o => { if (o.n >= this.max) return; const a = o.a, i = o.n++ * F, c = K.clip[p.clip], d = p.w > 0 ? K.clip[p.clip2] : c; a[i] = p.x; a[i + 1] = p.y; a[i + 2] = p.z; a[i + 3] = p.yaw; a[i + 4] = p.f * c[1]; a[i + 5] = c[0]; a[i + 6] = c[1]; a[i + 7] = p.scale; a[i + 8] = (p.f2 || 0) * d[1]; a[i + 9] = d[0]; a[i + 10] = d[1]; a[i + 11] = p.w || 0; a.set(p.t1, i + 12); a[i + 15] = p.tone; a.set(p.t2, i + 16); a[i + 19] = p.hair; a.set(p.E, i + 20); };
    if (see) add(K.lod[Math.min(l, K.lod.length - 1)].see); if (cast) add(K.lod[Math.min(l + 1, K.lod.length - 1)].cast);
  }
  end() { for (const k of Object.values(this.kinds)) for (const l of k.lod) for (const o of [l.see, l.cast]) { o.g.instanceCount = o.n; o.q.visible = o.n > 0; if (o.n) { o.b.clearUpdateRanges(); o.b.addUpdateRange(0, o.n * F); o.b.needsUpdate = true; } } }
}

// how far the drawn ground stands above (+) or below (-) the height a person walks at. In the page: PROBE.at(x,z,y)
window.PROBE=(()=>{const N=48;let rt,q,qs,qc,out;const T=()=>window.THREE;
function init(){const t=T();rt=new t.WebGLRenderTarget(N,N,{type:t.HalfFloatType});rt.depthTexture=new t.DepthTexture(N,N,t.UnsignedIntType);out=new t.WebGLRenderTarget(N,N,{type:t.FloatType,minFilter:t.NearestFilter,magFilter:t.NearestFilter});
 qs=new t.Scene();qc=new t.OrthographicCamera(-1,1,1,-1,0,1);q=new t.Mesh(new t.PlaneGeometry(2,2),new t.ShaderMaterial({uniforms:{d:{value:rt.depthTexture}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;uniform highp sampler2D d;void main(){gl_FragColor=vec4(texture2D(d,v).r,0.,0.,1.);}'}));qs.add(q)}
// a square of 2*R metres; the eye is UP metres over y and sees DOWN metres. returns function (x,z)->drawn y, null where nothing, 'top' where cut
function shot(x,z,y,R=2,UP=.6,DOWN=2.4,hide){if(!rt)init();const t=T(),r=__threeEng.renderer,s=__scene,c=new t.OrthographicCamera(-R,R,R,-R,0,UP+DOWN);c.position.set(x,y+UP,z);c.up.set(1,0,0);c.lookAt(x,y-1,z);c.updateMatrixWorld();
 const off=[];for(const o of hide||hidden())if(o.visible){o.visible=false;off.push(o)}const old=r.getRenderTarget(),am=r.shadowMap.autoUpdate,nu=r.shadowMap.needsUpdate;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=false;const fog=s.fog;
 r.setRenderTarget(rt);r.clear();r.render(s,c);r.setRenderTarget(out);r.render(qs,qc);const a=new Float32Array(N*N*4);r.readRenderTargetPixels(out,0,0,N,N,a);r.setRenderTarget(old);r.shadowMap.autoUpdate=am;r.shadowMap.needsUpdate=nu;for(const o of off)o.visible=true;
 const m=c.matrixWorld.elements; // right = m0..2, up = m4..6
 return (X,Z)=>{const dx=X-x,dz=Z-z,u=((dx*m[0]+dz*m[2])/R+1)/2*N,v=((dx*m[4]+dz*m[6])/R+1)/2*N,i=u|0,j=v|0;if(i<0||j<0||i>=N||j>=N)return;const d=a[(j*N+i)*4];return d>=.99999?null:d<=1e-4?'top':y+UP-d*(UP+DOWN)}}
let H=null;const RE=/^(?!)/;function hidden(){if(!H){H=[];if(window.HIDE)window.HIDE(H)}return H}
return{shot,reset(){H=null}}})();

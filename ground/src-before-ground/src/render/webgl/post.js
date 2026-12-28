 const postProg=prog(`
 out vec2 uv;
 void main(){
   vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
   uv=p*.5+.5;
   gl_Position=vec4(p,0.,1.);
 }`,`
 in vec2 uv;
 uniform sampler2D sceneTex;
 uniform vec2 invRes;
 uniform float bloomStr;
 uniform vec3 sunScreen;
 out vec4 pixel;
 const vec3 LUMA=vec3(.299,.587,.114);
 vec3 brightSample(vec2 p){
   vec3 c=texture(sceneTex,p).rgb;
   return c*smoothstep(.76,1.02,dot(c,LUMA));
 }
 void main(){
   vec3 base=texture(sceneTex,uv).rgb;
   // CAS-lite contrast-adaptive micro-sharpening for crisp Retina limestone & gold detail
   vec3 sN=texture(sceneTex,uv+vec2(0.,invRes.y)).rgb;
   vec3 sS=texture(sceneTex,uv-vec2(0.,invRes.y)).rgb;
   vec3 sE=texture(sceneTex,uv+vec2(invRes.x,0.)).rgb;
   vec3 sW=texture(sceneTex,uv-vec2(invRes.x,0.)).rgb;
   vec3 sharpAvg=(sN+sS+sE+sW)*.25;
   vec3 sharpDelta=clamp(base-sharpAvg,vec3(-.065),vec3(.065));
   base=clamp(base+sharpDelta*.38,0.,1.5);
   vec3 bloom=vec3(0.);
   if(bloomStr>.001){
     vec2 r1=invRes*4.4;
     vec3 b1=brightSample(uv+vec2(r1.x,r1.y))+brightSample(uv-vec2(r1.x,r1.y))+brightSample(uv+vec2(r1.x,-r1.y))+brightSample(uv+vec2(-r1.x,r1.y));
     bloom=b1*(bloomStr*.27)*vec3(1.03,.98,.90);
   }
   vec3 rays=vec3(0.);
   if(sunScreen.z>.08&&bloomStr>.001){
     vec2 delta=(uv-sunScreen.xy)*.135;
     vec2 tc=uv;
     float decay=1.;
     for(int i=0;i<4;i++){
       tc-=delta;
       vec3 s=texture(sceneTex,tc).rgb;
       rays+=s*smoothstep(.74,1.05,dot(s,LUMA))*decay;
       decay*=.74;
     }
     rays*=sunScreen.z*.062*vec3(1.06,.94,.76);
   }
   vec3 col=base+bloom+rays;
   // Subtle warm cinematic vignette
   vec2 d=uv-.5;
   float vig=1.-dot(d,d)*.24;
   col*=clamp(vig,.82,1.);
   pixel=vec4(col/(1.+max(col-.94,vec3(0.))*.55),1.);
 }`);
 const postSceneLoc=gl.getUniformLocation(postProg,'sceneTex');
 const postInvResLoc=gl.getUniformLocation(postProg,'invRes');
 const postBloomLoc=gl.getUniformLocation(postProg,'bloomStr');
 const postSunLoc=gl.getUniformLocation(postProg,'sunScreen');
 gl.useProgram(postProg);gl.uniform1i(postSceneLoc,6);
 const mainWetLoc=gl.getUniformLocation(main,'wetness');
 const mainShadowMetaLoc=gl.getUniformLocation(main,'shadowMeta');
 const mainLampOscLoc=gl.getUniformLocation(main,'lampOsc');
 const mainWindGustLoc=gl.getUniformLocation(main,'windGust');
 let postFbo=null,postTex=null,postDepth=null,postW=0,postH=0,postOk=true,postIdle=0;
 function releasePost(){
   if(!postFbo)return;
   gl.deleteFramebuffer(postFbo);gl.deleteTexture(postTex);gl.deleteRenderbuffer(postDepth);
   postFbo=postTex=postDepth=null;postW=postH=0;postIdle=0;
 }
 function ensurePost(w,h){
   if(!postOk)return false;
   if(postFbo&&postW===w&&postH===h)return true;
   if(postFbo){gl.deleteFramebuffer(postFbo);gl.deleteTexture(postTex);gl.deleteRenderbuffer(postDepth);}
   postFbo=gl.createFramebuffer();postTex=gl.createTexture();postDepth=gl.createRenderbuffer();
   gl.activeTexture(gl.TEXTURE6);gl.bindTexture(tt,postTex);
   gl.texParameteri(tt,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(tt,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texParameteri(tt,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(tt,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texImage2D(tt,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   gl.bindRenderbuffer(gl.RENDERBUFFER,postDepth);
   gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
   gl.bindFramebuffer(gl.FRAMEBUFFER,postFbo);
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,tt,postTex,0);
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,postDepth);
   const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);
   gl.activeTexture(gl.TEXTURE0);
   if(!ok){postOk=false;return false;}
   postW=w;postH=h;return true;
 }

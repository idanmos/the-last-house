 const depthSize=iosLiteWorld?512:isIOS?768:portable?896:gl.drawingBufferWidth>900?2048:1536;
 function depthLayer(unit,depthSize,compact=false){
 const closeBuffer=gl.createFramebuffer();
 gl.bindFramebuffer(gl.FRAMEBUFFER,closeBuffer);
 tex(unit,tt,gl.LINEAR);
 gl.texImage2D(tt,0,compact?gl.DEPTH_COMPONENT16:gl.DEPTH_COMPONENT24,depthSize,depthSize,0,gl.DEPTH_COMPONENT,compact?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,null);
 gl.texParameteri(tt,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
 gl.texParameteri(tt,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
 gl.texParameteri(tt,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(tt,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,tt,gl.getParameter(gl.TEXTURE_BINDING_2D),0);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
 const shadows=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 return {frame:closeBuffer,ok:shadows}
 }
 const globalLayer=depthLayer(1,SM,true);
 const closeLayer=depthLayer(4,depthSize),closeBuffer=closeLayer.frame,shadows=closeLayer.ok;
 const actorSize=iosLiteWorld?256:isIOS?384:portable?512:1024,actorLayer=depthLayer(5,actorSize);
 const centerLoc=gl.getUniformLocation(depthProg,'center'),tiltLoc=gl.getUniformLocation(depthProg,'tilt'),spanLoc=gl.getUniformLocation(depthProg,'span');
 let centerX=Infinity,centerZ=Infinity,lastTilt=-1,lastStyle=0,enabled=false;
 function uniforms(p){
  gl.useProgram(p);
  let u=name=>gl.getUniformLocation(p,name);
  for(let [k,n] of [['tex',0],['globalDepth',1],['sk',2],['lamps',3],['closeDepth',4],['actorDepth',5]]){let loc=u(k);if(loc!==null)gl.uniform1i(loc,n)}
  return {p,eye:u('eye'),ang:u('ang'),fov:u('fov'),tm:u('tm'),env:u('env'),sun:u('beamSun'),fogCol:u('fogCol'),solar:u('solar'),tilt:u('tilt'),fire:u('fire'),nearField:u('nearField'),focusPoint:u('focusPoint')}
 }
 const mu=uniforms(main),su=uniforms(heavens);
 function set(u,c,t){gl.useProgram(u.p);gl.uniform4f(u.ang,c.si,c.co,c.sp,c.cp);gl.uniform2f(u.fov,c.fw,c.fh);gl.uniform1f(u.tm,t)}

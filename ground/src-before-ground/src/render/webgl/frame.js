 gl.useProgram(main);
 gl.uniform4f(mainShadowMetaLoc,1.135*SM/3072,SM-1,1.15/depthSize,1.12/actorSize);
 const skyBytes=new Uint8Array(sky.buffer);
 const casters=[];
 const fogGraded=new Float32Array(3);
 function gradeFogCPU(h){
   let r=max(0,h[0]/255),g=max(0,h[1]/255),b=max(0,h[2]/255);
   const ac=v=>clamp((v*(2.51*v+.03))/(v*(2.43*v+.59)+.14),0,1);
   const gr=v=>mix(v/(1+max(v-.84,0)*.69),pow(ac(v),.86),.66);
   r=gr(r);g=gr(g);b=gr(b);
   const luma=r*.299+g*.587+b*.114;
   const st=smooth(.15,.78,luma);
   r*=mix(.95,1.04,st);g*=mix(.98,1.00,st);b*=mix(1.05,.94,st);
   fogGraded[0]=clamp(mix(luma,r,1.09),0,1);
   fogGraded[1]=clamp(mix(luma,g,1.09),0,1);
   fogGraded[2]=clamp(mix(luma,b,1.09),0,1);
 }
 liveShadows=actorLayer.ok;
 return function(c,objects,actors,t){
   if(oldSky!==skyVersion){
    gl.activeTexture(gl.TEXTURE2);gl.texSubImage2D(tt,0,0,0,1024,256,gl.RGBA,gl.UNSIGNED_BYTE,skyBytes);oldSky=skyVersion
   }
   if(globalLayer.ok&&(oldField!==fieldVersion||lastGlobalStyle!==variant)){
    oldField=fieldVersion;lastGlobalStyle=variant;
    gl.bindFramebuffer(gl.FRAMEBUFFER,globalLayer.frame);gl.viewport(0,0,SM,SM);
    gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
    gl.useProgram(depthProg);gl.uniform1f(spanLoc,1353.303965);gl.uniform2f(centerLoc,233.303965,243.303965);gl.uniform2f(tiltLoc,SX,SZ);
    gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2.);
    bindVao(vaoBase);if(packedWorld)gl.bindBuffer(buf,base);
    casters.length=0;
    for(let o of cells.values()){
      if(!layerActive(o.style))continue;
      if(packedWorld&&o.parts){for(let k=0;k<o.parts.length;k++)casters.push(o.parts[k])}else casters.push(o)
    }
    drawBatches(casters);
    gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   }
   enabled=shadows&&quality!=='low'&&level>.5;
   let cx=c.x-c.y*SX,cz=c.z-c.y*SZ;
   const shadowShift=portable?10:6;
   if(enabled&&(abs(cx-centerX)>shadowShift||abs(cz-centerZ)>shadowShift||lastTilt!==fieldVersion||lastStyle!==variant)){
     centerX=cx;centerZ=cz;lastTilt=fieldVersion;lastStyle=variant;
     gl.bindFramebuffer(gl.FRAMEBUFFER,closeBuffer);gl.viewport(0,0,depthSize,depthSize);
     gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
     gl.useProgram(depthProg);gl.uniform1f(spanLoc,38);gl.uniform2f(centerLoc,cx,cz);gl.uniform2f(tiltLoc,SX,SZ);
     gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.54,2.);
     bindVao(vaoBase);if(packedWorld)gl.bindBuffer(buf,base);
     casters.length=0;
     const cRad=portable?34:39,sxP=1+abs(SX),szP=1+abs(SZ);
     for(let o of cells.values()){
       if(!layerActive(o.style))continue;
       if(abs(o.cx-o.cy*SX-cx)>cRad+o.rad*sxP||abs(o.cz-o.cy*SZ-cz)>cRad+o.rad*szP)continue;
       if(packedWorld&&o.parts){for(let k=0;k<o.parts.length;k++)casters.push(o.parts[k])}else casters.push(o)
     }
     drawBatches(casters);
     gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   }
   bindVao(vaoStream);gl.bindBuffer(buf,stream);
   if(actors.byteLength>streamCap){
     streamCap=max(262144,1<<ceil(Math.log2(actors.byteLength)));
     gl.bufferData(buf,streamCap,gl.DYNAMIC_DRAW)
   }
   if(actors.byteLength)gl.bufferSubData(buf,0,actors);
   const ax=round(cx*32)/32,az=round(cz*32)/32;
   const actorShadows=liveShadows&&quality!=='low'&&level>.35;
   if(actorShadows){
     gl.bindFramebuffer(gl.FRAMEBUFFER,actorLayer.frame);
     gl.viewport(0,0,actorSize,actorSize);gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
     gl.useProgram(depthProg);gl.uniform1f(spanLoc,16);gl.uniform2f(centerLoc,ax,az);gl.uniform2f(tiltLoc,SX,SZ);
     gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.22,2.);
     gl.drawArrays(gl.TRIANGLES,0,actors.opaque/10);
     gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   }
   const rw=gl.drawingBufferWidth,rh=gl.drawingBufferHeight;
   const allowPost=!safeView&&quality!=='low'&&(!portable||quality==='high')&&level>.65&&frameCost<30;
   const usePost=allowPost&&ensurePost(rw,rh);
   if(usePost)postIdle=0;else if(postFbo&&++postIdle>180)releasePost();
   gl.bindFramebuffer(gl.FRAMEBUFFER,usePost?postFbo:null);
   gl.viewport(0,0,rw,rh);gl.clear(gl.DEPTH_BUFFER_BIT);
   // 1) Draw opaque geometry FIRST so hardware Early-Z skips 65-85% of sky/cloud pixels!
   gl.enable(gl.DEPTH_TEST);set(mu,c,t);gl.uniform3f(mu.eye,c.x,c.y,c.z);
   gl.uniform3f(mu.focusPoint,ax,az,actorShadows?1:0);
   gl.uniform3f(mu.nearField,enabled?centerX:0,enabled?centerZ:0,enabled?1:0);
   gl.uniform3fv(mu.env,light.ambient);gl.uniform3fv(mu.sun,light.direct);gl.uniform3fv(mu.solar,light.sun);
   gradeFogCPU(light.haze);gl.uniform3fv(mu.fogCol,fogGraded);
   gl.uniform2f(mu.tilt,SX,SZ);gl.uniform1f(mu.fire,light.flame);gl.uniform1f(mainWetLoc,weather==='rain'?.88:0.);
   gl.uniform2f(mainLampOscLoc,sin(t*8),cos(t*8));
   gl.uniform1f(mainWindGustLoc,.52+.26*sin(t*.48)+.16*sin(t*1.21+.61)+.06*cos(t*3.1));
   bindVao(vaoStream);gl.drawArrays(gl.TRIANGLES,0,actors.opaque/10);
   bindVao(vaoBase);if(packedWorld)gl.bindBuffer(buf,base);drawBatches(objects);
   // 2) Draw sky & volumetric clouds ONLY on uncovered depth==1.0 pixels (Early-Z LEQUAL)
   gl.depthFunc(gl.LEQUAL);gl.depthMask(false);
   bindVao(vaoEmpty);
   set(su,c,t);gl.uniform1f(heavensNightLoc,light.flame);gl.uniform1f(heavensOvercastLoc,weather==='rain'?.85:weather==='summer'?.28:.12);
   gl.drawArrays(gl.TRIANGLES,0,3);
   gl.depthFunc(gl.LESS);
   // 3) Draw additive transparent actors (flames, smoke, halos) over opaque + sky
   const addVerts=(actors.length-actors.opaque)/10;
   if(addVerts>0){
     gl.useProgram(mu.p);bindVao(vaoStream);
     gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
     gl.drawArrays(gl.TRIANGLES,actors.opaque/10,addVerts);
     gl.disable(gl.BLEND);
   }
   gl.depthMask(true);
   if(usePost){
     gl.bindFramebuffer(gl.FRAMEBUFFER,null);
     gl.viewport(0,0,rw,rh);gl.disable(gl.DEPTH_TEST);
     bindVao(vaoEmpty);
     gl.useProgram(postProg);
     gl.uniform2f(postInvResLoc,1/rw,1/rh);
     gl.uniform1f(postBloomLoc,light.flame>.2?.52:.34);
     const sdir=light.sun||[0,1,0];
     const sf=sdir[0]*c.si-sdir[2]*c.co;
     const sz=sdir[1]*c.sp+sf*c.cp;
     let sunVis=0,sunU=.5,sunV=.5;
     if(sz>.15&&sdir[1]>.02&&weather!=='rain'){
       const sx=(sdir[0]*c.co+sdir[2]*c.si)/(c.fw*sz);
       const sy=(sdir[1]*c.cp-sf*c.sp)/(c.fh*sz);
       sunU=sx*.5+.5;sunV=sy*.5+.5;
       const off=max(abs(sx),abs(sy));
       sunVis=clamp(1.-off*.65,0,1)*clamp((1.-light.flame)*1.2,0,1)*clamp(sdir[1]*3.2,0,1);
     }
     gl.uniform3f(postSunLoc,sunU,sunV,sunVis);
     gl.drawArrays(gl.TRIANGLES,0,3);
   }
 }

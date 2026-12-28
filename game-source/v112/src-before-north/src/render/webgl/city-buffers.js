 const base=gl.createBuffer(),element=gl.ELEMENT_ARRAY_BUFFER;
 let elemBuf=null;
 if(packedWorld){
   staging=new Uint8Array(isIOS?524288:1048576);
   splitBatches=true;
   staticMeshBytes=arenaVertices*siteStride;
   gl.bindBuffer(buf,base);gl.bufferData(buf,staticMeshBytes,gl.DYNAMIC_DRAW);
   if(gl.getBufferParameter(buf,gl.BUFFER_SIZE)!==staticMeshBytes||gl.getError()!==gl.NO_ERROR)throw Error('City buffer unavailable')
 }else{
 let {indices,unique}=indexSite(cells);
 elemBuf=gl.createBuffer();gl.bindBuffer(element,elemBuf);gl.bufferData(element,indices,gl.STATIC_DRAW);
 if(gl.getBufferParameter(element,gl.BUFFER_SIZE)!==indices.byteLength)throw Error('Insufficient index memory');
 gl.bindBuffer(buf,base);gl.bufferData(buf,unique*siteStride,gl.STATIC_DRAW);
 if(gl.getBufferParameter(buf,gl.BUFFER_SIZE)!==unique*siteStride)throw Error('Insufficient GPU memory');
 let stage;
 for(let c of cells.values()){
   stage=packSite(c,stage,indices);
   gl.bufferSubData(buf,c.vertexStart*siteStride,stage,0,c.vertexCount*siteStride)
 }
 staticMeshBytes=indices.byteLength+unique*siteStride;
 stage=indices=null;
 if(gl.getError()!==gl.NO_ERROR)throw Error('Invalid GPU upload');
 splitBatches=!!multi;
 for(let c of cells.values()){
   if(!gpuGlobalShadow)c.casters=shadowPositions(c.v);
   c.v=null;
   if(c.parts)for(let run of c.parts){run.start=c.start+run.offset;run.v=null}
 }
 }
 // WebGL 2 VAOs: zero per-frame vertexAttribPointer overhead & zero array allocations
 const vaoBase=gl.createVertexArray();
 gl.bindVertexArray(vaoBase);
 gl.bindBuffer(buf,base);
 if(elemBuf)gl.bindBuffer(element,elemBuf);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,siteStride,0);
 gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,siteStride,12);
 gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,false,siteStride,20);
 gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,false,siteStride,24);
 const vaoStream=gl.createVertexArray();
 gl.bindVertexArray(vaoStream);
 gl.bindBuffer(buf,stream);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,40,0);
 gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,40,12);
 gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,3,gl.FLOAT,false,40,20);
 gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.FLOAT,false,40,32);
 const vaoEmpty=gl.createVertexArray();
 gl.bindVertexArray(null);
 let curVao=null;
 function bindVao(v){if(curVao!==v){gl.bindVertexArray(v);curVao=v}}

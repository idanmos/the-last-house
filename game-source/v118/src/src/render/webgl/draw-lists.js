 const buf=gl.ARRAY_BUFFER,stream=gl.createBuffer();let streamCap=0;
 const multi=!packedWorld&&gl.getExtension('WEBGL_multi_draw');
 let capacity=0;
 for(let c of cells.values())capacity+=c.parts?.length||1;
 const starts=new Int32Array(capacity),counts=new Int32Array(capacity);
 // Mobile: one 28 MiB vertex arena, populated on demand. Rewinding
 // invalidates addresses, never the CPU world or the current game state.
 const arenaVertices=iosLiteWorld?262144:isIOS?524288:portable?1048575:2796201;
 let epoch=1,write=0,staging;
 function drawNearby(objects){
   let at=write,used=0;
   function submit(){
     if(!used)return;
     gl.bufferSubData(buf,at*siteStride,staging.subarray(0,used));used=0;at=write
   }
   for(const o of objects){
     if(o.resident===epoch)continue;
     if(write+o.count>arenaVertices){submit();break}
     if(used+o.bytes.length>staging.length)submit();
     if(o.bytes.length>staging.length){
       gl.bufferSubData(buf,write*siteStride,o.bytes);at=write+o.count
     }else{staging.set(o.bytes,used);used+=o.bytes.length}
     o.resident=epoch;o.start=write;write+=o.count
   }
   submit();
   let first=0,n=0;
   function draw(){if(n)gl.drawArrays(gl.TRIANGLES,first,n);n=0}
   for(const o of objects){
     if(o.resident!==epoch){
       draw();
       if(o.count>arenaVertices)throw Error('Oversized city cell');
       if(write+o.count>arenaVertices){epoch++;write=0}
       gl.bufferSubData(buf,write*siteStride,o.bytes);
       o.resident=epoch;o.start=write;write+=o.count
     }
     if(first+n!==o.start){draw();first=o.start}
     n+=o.count
   }
   draw()
 }
 function drawBatches(objects){
   if(packedWorld){drawNearby(objects);return}
   if(!multi){for(let o of objects)gl.drawElements(gl.TRIANGLES,o.count,gl.UNSIGNED_INT,4*o.start);return}
   let j=0;
   for(let o of objects){
     if(j&&starts[j-1]+4*counts[j-1]===4*o.start)counts[j-1]+=o.count;
     else{starts[j]=4*o.start;counts[j]=o.count;j++}
   }
   if(j)multi.multiDrawElementsWEBGL(gl.TRIANGLES,counts,0,gl.UNSIGNED_INT,starts,0,j)
 }

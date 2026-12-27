 function tex(unit,target,filter){
  gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(target,gl.createTexture());
  gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,filter);gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,filter)
 }
 const tt=gl.TEXTURE_2D,ta=gl.TEXTURE_2D_ARRAY;
 tex(0,ta,gl.LINEAR);
 gl.texStorage3D(ta,9,gl.RGBA8,256,256,textures.length);
 const rgba=new Uint8Array(256*256*4);
 const mipScratch=[new Uint8Array(128*128*4),new Uint8Array(64*64*4)];
 function putLayer([layer],i,withMips=false){
   for(let j=0;j<65536;j++){
     let x=j&255,y=j&65280;
     rgba[4*j]=layer[j];
     rgba[4*j+1]=clamp(128+2*(layer[y|((x+1)&255)]-layer[y|((x-1)&255)]),0,255);
     rgba[4*j+2]=clamp(128+2*(layer[(j+256)&65535]-layer[(j-256)&65535]),0,255);
     rgba[4*j+3]=255
   }
   const rgb=typeof waresRGB==='undefined'?null:waresRGB[i]?.[0];
   const bump=typeof studyNormals==='undefined'?null:studyNormals[i];
   if(rgb)for(let j=0;j<65536;j++){
     rgba[4*j]=rgb[3*j];rgba[4*j+1]=rgb[3*j+1];rgba[4*j+2]=rgb[3*j+2]
   }
   if(bump)for(let j=0;j<65536;j++){
     rgba[4*j+1]=bump[3*j+1];rgba[4*j+2]=bump[3*j+2]
   }
   gl.texSubImage3D(ta,0,0,0,i,256,256,1,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
   if(withMips){
     let src=rgba,w=128,lvl=1;
     while(w>=1){
       const dst=mipScratch[lvl-1]||new Uint8Array(w*w*4);
       if(lvl<=2)mipScratch[lvl-1]=dst;
       const row=w*8;
       for(let y=0;y<w;y++){
         const sy=y*2*row,dy=y*w*4;
         for(let x=0;x<w;x++){
           const s=sy+x*8,d=dy+x*4;
           dst[d]=(src[s]+src[s+4]+src[s+row]+src[s+row+4]+2)>>2;
           dst[d+1]=(src[s+1]+src[s+5]+src[s+row+1]+src[s+row+5]+2)>>2;
           dst[d+2]=(src[s+2]+src[s+6]+src[s+row+2]+src[s+row+6]+2)>>2;
           dst[d+3]=255
         }
       }
       gl.texSubImage3D(ta,lvl,0,0,i,w,w,1,gl.RGBA,gl.UNSIGNED_BYTE,dst);
       src=dst;w>>=1;lvl++
     }
   }
 }
 textures.forEach((t,i)=>putLayer(t,i,false));
 uploadMaterials=ids=>{
   if(gl.isContextLost())return;
   gl.activeTexture(gl.TEXTURE0);
   for(const i of ids)putLayer(textures[i],i,true);
 };
 const af=gl.getExtension('EXT_texture_filter_anisotropic');
 if(af)gl.texParameterf(ta,af.TEXTURE_MAX_ANISOTROPY_EXT,min(4,gl.getParameter(af.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
 gl.generateMipmap(ta);gl.texParameteri(ta,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 tex(2,tt,gl.LINEAR);gl.texImage2D(tt,0,gl.RGBA,1024,256,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(sky.buffer));gl.texParameteri(tt,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 tex(3,tt,gl.LINEAR);gl.texImage2D(tt,0,gl.RGBA,1024,1024,0,gl.RGBA,gl.UNSIGNED_BYTE,lampMap);
 gl.texParameteri(tt,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(tt,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 if(!safeView)lampMap=null;
 let oldSky=skyVersion,oldField=-1,lastGlobalStyle=-1;

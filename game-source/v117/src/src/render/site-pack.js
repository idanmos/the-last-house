// Static surfaces keep exact positions, UVs and all 24 packed normal
// bits. Colour is quantized with 31% highlight headroom. The upload staging
// array is reused one cell at a time, leaving CPU fallback geometry intact
// until the entire buffer has been accepted.
const siteStride=28;
let staticMeshBytes=0;
// Store exact within-cell matches once. A hash collision only loses a
// reuse opportunity. Never weld across a UV seam, tint or normal split.
function indexSite(collection){
 let size=0;
 for(const c of collection.values()){c.start=size;c.count=c.v.length/10;size+=c.count}
 const indices=new Uint32Array(size),cache=new Int32Array(8192);
 let unique=0;
 for(const c of collection.values()){
   const data=new Uint32Array(c.v.buffer,c.v.byteOffset,c.v.length);
   c.vertexStart=unique;
   for(let i=0,k=c.start;i<data.length;i+=10,k++){
     const h=(Math.imul(data[i],73856093)^Math.imul(data[i+1],19349663)^Math.imul(data[i+2],83492791)^data[i+9])>>>19;
     const previous=cache[h]-1,off=(previous-c.start)*10;
     if(off>=0&&data[i]===data[off]&&data[i+1]===data[off+1]&&data[i+2]===data[off+2]&&
        data[i+3]===data[off+3]&&data[i+4]===data[off+4]&&data[i+5]===data[off+5]&&data[i+6]===data[off+6]&&
        data[i+7]===data[off+7]&&data[i+8]===data[off+8]&&data[i+9]===data[off+9]){
       indices[k]=indices[previous]
     }else{
       cache[h]=k+1;indices[k]=unique++
     }
   }
   c.vertexCount=unique-c.vertexStart
 }
 return {indices,unique}
}
function packSite(c,stage,indices){
 const v=c.v,bytes=c.vertexCount*siteStride;
 if(!stage||stage.byteLength<bytes)stage=new Uint8Array(bytes);
 const f=new Float32Array(stage.buffer);
 let next=c.vertexStart;
 for(let i=0,q=c.start;i<v.length;i+=10,q++){
   if(indices[q]!==next)continue;
   const n=next++-c.vertexStart,j=n*7,k=n*siteStride;
   f[j]=v[i];f[j+1]=v[i+1];f[j+2]=v[i+2];f[j+3]=v[i+3];f[j+4]=v[i+4];
   stage[k+20]=clamp(round(v[i+5]/1.3125),0,255);stage[k+21]=clamp(round(v[i+6]/1.3125),0,255);
   stage[k+22]=clamp(round(v[i+7]/1.3125),0,255);stage[k+23]=255;
   let normal=v[i+9]|0;
   stage[k+24]=v[i+8];stage[k+25]=normal>>16;stage[k+26]=normal>>8;stage[k+27]=normal
 }
 return stage
}

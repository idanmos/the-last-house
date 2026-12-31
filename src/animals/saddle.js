// saddle.js
'use strict';
// Two indexed meshes produced by offline/charger.py and offline/portrait.py. Decode the declared glTF
// subset, retaining the original low LOD for distant people and slow devices.
const smallBay={...bayHorse,ix:bayHorse.ix.slice()},smallHead={...faceSculpt};
// The low LOD comes wound the other way round from its normals; turn its triangles so lighting is not read off the back face.
for(let t=0;t<smallBay.ix.length;t+=3){const k=smallBay.ix[t+1];smallBay.ix[t+1]=smallBay.ix[t+2];smallBay.ix[t+2]=k}
function readBronze(buffer){
 const header=new DataView(buffer);
 if(header.getUint32(0,true)!==0x46546c67||header.getUint32(4,true)!==2)throw Error('GLB');
 const size=header.getUint32(12,true),base=28+size;
 const gltf=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,size)));
 function view(i){
  const ac=gltf.accessors[i],bv=gltf.bufferViews[ac.bufferView],start=base+(bv.byteOffset||0)+(ac.byteOffset||0);
  if(bv.byteStride)throw Error('interleaved mesh');
  return ac.componentType===5123?new Uint16Array(buffer,start,ac.count):new Float32Array(buffer,start,ac.count*3)
 }
 return ['Bay','Pilgrim'].map(name=>{
  const {attributes:a,indices}=gltf.meshes.find(m=>m.name===name).primitives[0];
  const pos=view(a.POSITION),norm=view(a.NORMAL),color=view(a.COLOR_0),ix=view(indices),count=pos.length/3;
  const b=new Float32Array(count*9);
  for(let k=0;k<count;k++)for(let c=0;c<3;c++){
   b[k*9+c]=pos[k*3+c];b[k*9+c+3]=norm[k*3+c];b[k*9+c+6]=255*color[k*3+c]
  }
  if(!b.every(Number.isFinite)||!ix.every(i=>i<count))throw Error('Invalid mesh');
  const _n=count*10;return {b,ix,headRig:gltf.meshes.find(m=>m.name===name).extras?.headRig,get temp(){return getSculptTemp(_n)}}
 })
}
async function refineSculpt(){
 if(window.__STANDALONE_LIVE__)return;
 try{
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),30000);
  const reply=await fetch('rider.glb',{signal:ctl.signal});
  if(!reply.ok)return;
  const [bay,face]=readBronze(await reply.arrayBuffer());clearTimeout(timer);
  Object.assign(bayHorse,bay);Object.assign(faceSculpt,face)
 }catch{/* The small LOD is available synchronously. */}
}
// A clay flask in a leather sling. Gravity, the moving strap anchor and
// collision with the saddle determine its swing. Simulation runs at 60 Hz.
function waterSling(p,t,bob,oval,rod){
 let [dx,dy,dz]=[.007*sin(2*t),-.255,.055*p.gait*sin(p.phase)];
 let x=.423+dx,y=1.488+bob+dy,z=.341+dz;
 for(let side of [-1,1]){
  rod([.319,1.51+bob,.34+side*.082],[x,y+.061,z+side*.044],.009,0x5c3825);
  rod([x,y+.061,z+side*.044],[x,y-.04,z+side*.069],.008,0x633c28)
 }
 oval(x,y,z,.059,.096,.078,0xa65b35,12);
 oval(x,y+.086,z,.033,.041,.031,0x874128);
 oval(x,y+.123,z,.036,.012,.035,0xc98657);
 oval(x,y+.136,z,.025,.013,.024,0x563420);
 for(let j=0;j<16;j++){
  let pt=i=>[x+.061*cos(i*PI/8),y+.001,z+.078*sin(i*PI/8)];
  rod(pt(j),pt(j+1),.006,0x542f21)
 }
}

;

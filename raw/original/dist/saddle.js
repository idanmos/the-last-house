'use strict';
// Two indexed meshes produced by offline/charger.py and offline/portrait.py. Decode the declared glTF
// subset, retaining the original low LOD for distant people and slow devices.
const smallBay={...bayHorse},smallHead={...faceSculpt};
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
  return {b,ix,headRig:gltf.meshes.find(m=>m.name===name).extras?.headRig,temp:new Float32Array(count*10)}
 })
}
async function refineSculpt(){
 try{
  const reply=await fetch('rider.glb');
  if(!reply.ok)return;
  const [bay,face]=readBronze(await reply.arrayBuffer());
  Object.assign(bayHorse,bay);Object.assign(faceSculpt,face)
 }catch{/* The small LOD is available synchronously. */}
}
// A clay flask in a leather sling. Gravity, the moving strap anchor and
// collision with the saddle determine its swing. Simulation runs at 60 Hz.
let slingMode=0,slingStep;
function slingPhysics(R){
 const w=new R.World({x:0,y:-9.81,z:0});
 w.timestep=1/60;
 const anchor=w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased());
 const load=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(0,-.259,0).setLinearDamping(1.47).setAngularDamping(1.8));
 w.createCollider(R.ColliderDesc.ball(.074).setRestitution(.09).setDensity(304),load);
 w.createCollider(R.ColliderDesc.cuboid(.12,.44,.47).setTranslation(-.212,-.25,0),anchor);
 w.createImpulseJoint(R.JointData.spherical({x:0,y:0,z:0},{x:0,y:.259,z:0}),anchor,load,true);
 let next=0,previous;
 return (p,t,bob)=>{
  if(!previous||previous!==p||t<next-.1||t>next+.22)next=t;
  previous=p;
  while(next<=t){
   w.gravity={x:-4.5*(p.bank||0)+p.gait*.78*sin(p.phase),y:-9.81,z:clamp(p.accel||0,-5,5)};
   anchor.setNextKinematicTranslation({x:.012*sin(3*next),y:bob,z:p.gait*.031*sin(p.phase-.4)});
   w.step();next+=w.timestep
  }
  const q=load.translation(),ref=anchor.translation();
  return [clamp(q.x-ref.x,-.041,.145),clamp(q.y-ref.y,-.28,-.106),clamp(q.z-ref.z,-.235,.235)]
 }
}
function waterSling(p,t,bob,oval,rod){
 if(!slingMode&&!portable&&typeof window!=='undefined'){
  slingMode=1;
  import('./vendor/rapier.js').then(async R=>{await R.init();slingStep=slingPhysics(R);slingMode=2}).catch(()=>slingMode=-1)
 }
 let [dx,dy,dz]=slingStep&&!p.idle?slingStep(p,t,bob):[.007*sin(2*t),-.255,.055*p.gait*sin(p.phase)];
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

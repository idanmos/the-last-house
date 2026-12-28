// stable.js
'use strict';
const stable=$('stable'),gaits=[0,1.5,3.9,9.8];
let stage,stageLock=false,stageRenderer,studioTime=0,angle=1.99,elevation=.094,studyZoom=1,targetPace=1.5,lastStudio=0,studyFocus=0;
const model={x:-335,z:96,y:0,pace:0,phase:0,gait:0,accel:0,heading:0,study:true};
function makeStream(){
 dynamic=streamMesh;dynamic.used=0;const shadows=liveShadows;liveShadows=true;
 try{horse(model,studioTime);const v=dynamic.v.subarray(0,dynamic.used);v.opaque=v.length;return v}
 finally{dynamic=null;liveShadows=shadows}
}
// Bin the moving mesh by finish so the whole rider fits in four draw calls.
// The main game and this viewer share a single gait, reins, skin and cloth model.
function makeDisplay(T,renderer){
 const world=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.045,75);
 world.background=new T.Color(0xefd6ae);world.fog=new T.Fog(0xefd6ae,6,18);
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.06;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 const key=new T.DirectionalLight(0xffe1b8,3.12);
 key.position.set(3.1,5.2,-2.8);key.castShadow=true;
 key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.009;key.shadow.bias=-.00032;
 Object.assign(key.shadow.camera,{top:3.36,bottom:-2,left:-3.3,right:3.3,far:17});key.shadow.camera.updateProjectionMatrix();
 const rim=new T.DirectionalLight(0xffe6c2,2.08);rim.position.set(-3,2,2);
 world.add(key,rim,new T.HemisphereLight(0xeaf7ff,0xdaaa87,1.76));
 const texture=document.createElement('canvas');texture.width=texture.height=256;
 const c=texture.getContext('2d'),d=c.createImageData(256,256);
 for(let j=0;j<65536;j++){
   let i=j*4,x=j%256,y=j>>8,grain=225+13*sin(j*4.702)+6*cos(x*.44+y*.73)+5*sin(x*9+y);
   d.data.set([grain,grain,grain,255],i)
 }
 c.putImageData(d,0,0);let mat=new T.CanvasTexture(texture);
 mat.wrapS=mat.wrapT=T.RepeatWrapping;mat.colorSpace=T.SRGBColorSpace;mat.repeat.set(26,26);
 const earth=new T.Mesh(new T.PlaneGeometry(70,70),new T.MeshStandardMaterial({color:0xbc9a77,map:mat,roughness:.97}));
 earth.rotation.x=-PI/2;earth.receiveShadow=true;world.add(earth);
 for(let [r,h,y,col]of [[2.29,.12,-.084,0x947356],[2.235,.018,-.018,0xc8954c],[2.201,.012,-.007,0xd8bc96]]){
  let ring=new T.Mesh(new T.CylinderGeometry(r,r,h,120),new T.MeshStandardMaterial({color:col,roughness:.85}));
  ring.position.y=y;ring.receiveShadow=true;world.add(ring)
 }
 earth.position.y=-.138;
 const parts=[[.49,.02],[.84,0],[.318,.68],[.53,.036]].map(([roughness,metalness])=>{
   let g=new T.BufferGeometry(),m=new T.Mesh(g,new T.MeshStandardMaterial({roughness,metalness,side:T.DoubleSide,vertexColors:true}));
   m.frustumCulled=false;m.receiveShadow=m.castShadow=true;world.add(m);return {m,g,n:0,cap:0}
 });
 const bin=id=>id===29||id===9?2:id===22||id===23?0:id===30||id===32?3:1;
 let lw=0,lh=0;
 const linear=Float32Array.from({length:256},(_,i)=>Math.pow(i/255,2.17));
 return (v,dx,dy,dz,cy,cz,fh,w,h)=>{
  if(lw!==w||lh!==h){renderer.setSize(w,h,false);lw=w;lh=h}
  for(let a of parts)a.n=0;
  for(let i=0;i<v.length;i+=30)parts[bin(v[i+8])].n+=9;
  for(let a of parts){
   if(a.n>a.cap){
    if(a.cap){a.g.dispose();a.g=a.m.geometry=new T.BufferGeometry()}
    a.cap=Math.ceil(a.n/900)*900;
    for(let name of ['position','color','normal'])a.g.setAttribute(name,new T.BufferAttribute(new Float32Array(a.cap),3))
   }
   a.g.setDrawRange(0,a.n/3);a.stride=0;a.m.visible=!!a.n
  }
  for(let i=0;i<v.length;i+=30){
   let part=parts[bin(v[i+8])],attrs=part.g.attributes,P=attrs.position.array,C=attrs.color.array,N=attrs.normal.array;
   for(let j=i;j<i+30;j+=10){
    const off=part.stride,n=v[j+9];
    P[off]=v[j]-model.x;P[off+1]=v[j+1]-model.y;P[off+2]=v[j+2]-model.z;
    N[off]=((n>>16)-127)/126;N[off+1]=((n>>8&255)-127)/126;N[off+2]=((n&255)-127)/126;
    for(let k=0;k<3;k++)C[off+k]=linear[clamp(round(v[j+5+k]),0,255)];
    part.stride+=3
   }
   // The game emits double-sided triangles with explicit outward normals.
   // Match winding so Three's back-face normal reversal remains correct.
   let k=part.stride-9,ax=P[k+3]-P[k],ay=P[k+4]-P[k+1],az=P[k+5]-P[k+2],bx=P[k+6]-P[k],by=P[k+7]-P[k+1],bz=P[k+8]-P[k+2];
   if((ay*bz-az*by)*N[k]+(az*bx-ax*bz)*N[k+1]+(ax*by-ay*bx)*N[k+2]<0){
    for(let j=k;j<k+3;j++)for(let a of [P,N,C]){let x=a[j];a[j]=a[j+3];a[j+3]=x}
   }
  }
  for(let a of parts)if(a.n)for(let b of Object.values(a.g.attributes))b.needsUpdate=true;
  cam.position.set(dx,cy+dy,cz+dz);cam.lookAt(0,cy,cz);cam.aspect=w/h;cam.fov=360/PI*Math.atan(fh);cam.updateProjectionMatrix();
  renderer.render(world,cam)
 }
}
function directMode(){
 stage=null;$('stage').hidden=true;$('tech').textContent=gpu?'WebGL 2':'תצוגת תוכנה';
 if(!stageLock)stageRenderer?.dispose()
}
async function prepareStudio(){
 if(stage||stageLock)return;
 if(portable){directMode();return}
 stageLock=true;
 try{
  const T=await import('./vendor/three.js');
  const renderer=new T.WebGPURenderer({canvas:$('stage'),antialias:true,powerPreference:'high-performance'});
  await renderer.init();stageRenderer=renderer;stage=makeDisplay(T,renderer);
  $('tech').textContent='Three.js · '+(renderer.backend.isWebGPUBackend?'WebGPU':'WebGL 2')
 }catch{directMode()}
}
function inspectRider(){
 clearInput();endChat();clockOpen(false);panel.close();
 model.y=height(model.x,model.z);lastStudio=0;
 stable.showModal();document.body.classList.add('studying');prepareStudio()
}
function studioFrame(now){
 if(!stable.open||document.hidden)return;
 if(!stage&&!gpu&&lastStudio&&now-lastStudio<70)return;
 const dt=lastStudio?min(.125,(now-lastStudio)/1000):0;lastStudio=now;
 const m=model;studioTime+=dt;m.accel=clamp((targetPace-m.pace)*5,-7,7);
 m.pace+=dt*m.accel;m.gait=smooth(.06,1.18,m.pace);
 let phase=m.phase;m.phase+=dt*TAU*m.pace/strideLength(m.pace);
 if(m.pace>.2)for(let k=0;k<4;k++){
  const step=TAU*hoofCycle(m.pace,k);
  if(floor((m.phase-step)/TAU)!==floor((phase-step)/TAU))hoofSound(k%2?1:-1,'earth',0,k>1,m)
 }
 let w=innerWidth,h=innerHeight,aspect=w/h,fh=.335,scale=min(devicePixelRatio,sqrt((portable?(gpu?940000:340000):stage||gpu?2050000:730000)/(w*h)));
 let W=round(w*scale),H=round(h*scale);
 let [cy,cz,r]=[[1.285,-.17,2.05],[1.843,-1.177,.75],[2.192,-.088,.68]][studyFocus];
 let dist=r/min(1,aspect)/fh/studyZoom,dx=dist*sin(angle)*cos(elevation),dy=dist*sin(elevation),dz=dist*cos(angle)*cos(elevation);
 const v=makeStream();
 if(stage){
  try{stage(v,dx,dy,dz,cy,cz,fh,W,H);$('stage').hidden=false;return}catch{directMode()}
 }
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 const c=camAt(m.x+dx,m.y+cy+dy,m.z+cz+dz,-angle,-elevation,fh,aspect);
 render(c,visible(c),v,studioTime)
}
stable.onclose=()=>{document.body.classList.remove('studying');simMark=performance.now();prev='';clearInput()};
$('lookHorse').onclick=inspectRider;$('backWorld').onclick=()=>stable.close();
$('rideOut').onclick=()=>{stable.close();chooseTime(563);rideFromGate(true)};
const orbit=$('orbit');let orbitDrag;
orbit.onpointerdown=e=>{orbit.setPointerCapture(e.pointerId);orbitDrag=[e.clientX,e.clientY]};
orbit.onpointermove=e=>{
 if(!orbitDrag)return;
 angle-=(e.clientX-orbitDrag[0])*.008;elevation=clamp(elevation+(e.clientY-orbitDrag[1])*.006,-.11,.77);orbitDrag=[e.clientX,e.clientY]
};
orbit.onlostpointercapture=()=>orbitDrag=null;
orbit.onwheel=e=>{e.preventDefault();studyZoom=clamp(studyZoom*Math.exp(-e.deltaY*.0012),.78,2.25)};
for(let attr of ['pace','focus'])for(let b of stable.querySelectorAll('[data-'+attr+']'))b.onclick=()=>{
 const n=+b.dataset[attr];
 if(attr==='pace')targetPace=gaits[n];else{studyFocus=n;studyZoom=1;angle=n===2?PI-.41:n===1?2.21:1.99;elevation=.077}
 for(let a of stable.querySelectorAll('[data-'+attr+']'))a.setAttribute('aria-pressed',String(a===b))
}

;

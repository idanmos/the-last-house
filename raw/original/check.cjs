// Run with node check.cjs. Use the same geometry and walking rules as the game.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=file=>fs.readFileSync('dist/'+file+'.js','utf8');
const world=['light-cache','engine','scans','marketday','nature','render','light','carving','nicanor','temple','quarter','ewer','wares','garden','valley','quarterNorth','artisan','joinery','relief','ridge','city','districts','fountain','porch','westshops','trail','sculpt','saddle','neighbours','people','horse','motion','routes'].map(source).join('\n');
const sites=source('game').split('const sites=')[1].split('];')[0]+']';
const closeups=source('game').split('const closeups=')[1].split('};')[0]+'}';
const validate=`
const [bay,headShape]=readBronze(fs.readFileSync('dist/rider.glb').buffer);Object.assign(bayHorse,bay);Object.assign(faceSculpt,headShape);
surfaces();sky=atmosphere();temple();city();placeLamps();finalize();illuminate(hour,true);populate();
const places=${sites};
for(let [role,[name,job,x,z,angle,id,col,place,X,Z]]of Object.entries(locals)){
 let n=townsfolk[role];assert.ok(n,'Missing '+role);assert.ok(valid(X,Z,height(X,Z)),'Approach '+role);
 assert.ok(sight(x,z,n.y,X,Z),'View '+role);assert.ok(hypot(x-X,z-Z)<3.24,role);
}
assert.equal(jugData.byteLength%28,0);
assert.equal(textures.length,Tsize.length);
assert.ok(valid(-858.16,-153.77,height(-858.16,-153.77)),'Jug viewing position');
for(let speed of [1.3,2.7,4.1,5.9,7.2,10.8]){
 const slow=smooth(4.8,7.2,speed),tr=smooth(1.8,3.23,speed)*(1-slow);
 assert.ok(abs(2*reachAt(speed)-strideLength(speed)*(.59-.19*tr-.336*slow))<1e-6);
 for(let i=0;i<4;i++)assert.ok(Number.isFinite(hoofCycle(speed,i)));
}

for(const cell of cells.values()){
 assert.equal(cell.v.length%30,0);
 assert.ok(cell.v.every(Number.isFinite));
 for(let j=8;j<cell.v.length;j+=30)assert.ok(textures[cell.v[j]],'Material '+cell.v[j]);
}
const vis=new Proxy({},{get:()=>true}),idx=()=>0,num=0;
const p={x:0,y:0,z:0,heading:0,phase:0,gait:0,pace:0,riding:false,pedometer:0};
const ctrl=()=>({classList:{remove(){},add(){}},setAttribute(){},style:{}}),$=ctrl;
let yaw=0,pitch=0,first=false,running=false,keys=new Set(),dx=0,dz=1,distance=4.45;
function down(){return 0}function toast(s){}function updatePlace(){}function sounds(){}function note(){}function endChat(){}function changeView(){}
${source('journey').split('function horseClear')[1].split("$('ride').onclick")[0].replace(/^/,'function horseClear')}
let drag=null,time=0;
const Wt=320,Ht=180;
let result;
const render=software({width:Wt,height:Ht,getContext:()=>({createImageData:(w,h)=>({data:new Uint8Array(w*h*4)}),putImageData:im=>result=new Uint32Array(im.data.buffer)})});
for(let [name,x,z,a,b] of places){
 let y=height(x,z);
 assert.ok(valid(x,z,y)&&vis[idx(x,z)],'Cannot walk to '+name);
 const pov=places.findIndex(h=>h[0]===name)>=15;
 let c=pov?camAt(x,y+1.62,z,a,b,.62,Wt/Ht):camAt(x-4*sin(a),y+1.4,z+4*cos(a),a,b,.62,Wt/Ht),actorMesh=actors({x,y,z,heading:a,gait:.8,phase:.5},1,c,!pov);
 assert.ok(actorMesh.every(Number.isFinite));render(c,visible(c),actorMesh,1);
 assert.ok(new Set(result).size>100,name);
}
for(let h of [0,5.5,10,12,15,17.5,19.9,23.999,24]){
 illuminate(h,true);
 const c=camAt(4.8,3.8,69,-.13,.19,.62,1.6);
 const v=actors({x:4,y:2.4,z:65,heading:0,phase:2,gait:.5},5,c,true);
 assert.ok(v.every(Number.isFinite));render(c,visible(c),v,5);
 assert.ok(new Set(result).size>100);console.log('hour',h,'fire',light.flame.toFixed(2),'sun',SZ.toFixed(2));
}
function clearRoute(x,z,b,d){
 for(let i=0;i<=1000;i++){
  let u=mix(x,b,i/1000),v=mix(z,d,i/1000);assert.ok(valid(u,v,height(u,v)),[u,v].join(','));
 }
}
function walkRoute(x,z,b,d,level=0){
 let count=ceil(hypot(b-x,d-z)*8),y=height(x,z,level);
 for(let i=0;i<=count;i++){
   let u=mix(x,b,i/count),v=mix(z,d,i/count),h=height(u,v,y);
   assert.ok(abs(h-y)<.54&&valid(u,v,h),'blocked '+[u,v,h,y].join(','));
   y=h
 }
}
for(let route of routes){
 let [,a,b]=places[route.start];
 for(let [x,z] of route.nodes){walkRoute(a,b,x,z,a===-278?-11:0);a=x;b=z}
}
walkRoute(186,97,211,97);walkRoute(211,97,211,39);walkRoute(211,39,245.5,39);
walkRoute(245.5,39,245.5,53);walkRoute(-506.85,pilgrimZ(-506.85),-506.85,-155.5);
walkRoute(-55,-418,-55,-472);walkRoute(-55,-472,-35,-472);walkRoute(-35,-472,-35,-479);
walkRoute(-859,roadZ,-859,-154);walkRoute(-884.3,roadZ,-870,roadZ);
for(let x=-870;x< -270;x++)walkRoute(x,pilgrimZ(x),x+1,pilgrimZ(x+1));walkRoute(-335,roadZ,-335,125);
walkRoute(-312,roadZ,-312,-56);walkRoute(-312,-56,-177,-56);
walkRoute(-312,13,-177,13);
walkRoute(-55,-418,-55,-150);
walkRoute(-310,-178,-260,-178);walkRoute(-260,-178,-260,-149,0);
walkRoute(0,119,0,34);walkRoute(0,9,0,-14);
for(let z=125;z<760;z++)walkRoute(roadEast(z),z,roadEast(z+1),z+1);
for(let [i,site]of places.entries()){
 let [name,x,z,a]=site;
 Object.assign(p,{x,z,y:height(x,z),heading:a,pace:0,gait:0,phase:0,riding:false});
 toggleRide();assert.ok(!footOnly(x,z)||!p.riding,name);
 if(i===11||i===5||i===14)assert.ok(p.riding,name);
 let c=camAt(x-6*sin(a),p.y+2.7,z+6*cos(a),a,-.065,.62,1.6);
 let model=actors(p,2,c,true);assert.ok(model.every(Number.isFinite));render(c,visible(c),model,2)
}
for(let [x,z,a]of [[-315,-56,PI*.5],[-55,-318,PI],[-315,-178,PI*.5]]){
 Object.assign(p,{x,z,y:height(x,z),heading:a,pace:0,riding:false});yaw=a;toggleRide();assert.ok(p.riding,'mount '+x+','+z);
 for(let j=0;j<420;j++){move(.04);assert.ok(!(p.riding&&footOnly(p.x,p.z)))}
 assert.ok(!p.riding,'dismount '+x+','+z)
}
for(weather of ['spring','rain','summer']){
 assert.equal(wet(-44,333),weather==='rain');
 assert.equal(surfaceAt(-44,333)==='water',weather==='rain');
 for(let k=3;k<=5;k++)assert.equal(layerActive(k),['rain','spring','summer'][k-3]===weather)
}
weather='rain';
for(let fast of [true,false])for(let dir of [1,-1]){
  let z=dir>0?96:744,x=roadEast(z),a=dir>0?PI:0;
  resetMotion();restingHorse=null;
  Object.assign(p,{x,z,y:height(x,z),heading:a,pace:0,riding:false});
  yaw=a;dz=0;running=fast;toggleRide();assert.ok(p.riding);
  trailSwitch(dir);let water=false,high=0;
  for(let i=0;i<13000&&trailSign;i++){
    move(.037);time+=.037;water ||=wet(p.x,p.z);
    high=max(high,p.pace);
    assert.ok(valid(p.x,p.z,p.y)&&p.riding&&!footOnly(p.x,p.z),JSON.stringify(p));
  }
  console.log('trail',fast,dir,p.x,p.z,'peak m/s',high,'crossed water',water);
  assert.ok(water&&(dir>0?p.z>=742:p.z<=98));
  toggleRide();assert.ok(restingHorse&&!p.riding);toggleRide();assert.ok(!restingHorse&&p.riding)
}
for(let i of [1,5,11,13]){
 let [,x,z,a]=places[i];Object.assign(p,{x,z,y:height(x,z),heading:a,pace:1.4,riding:false});
 for(let k=0;k<280;k++)walkers(p,.04,k*.04);
 for(let n of crowd)assert.ok(Number.isFinite(n.x+n.z+n.y+n.phase)&&valid(n.x,n.z,n.y,.3))
}
let timesTest=almanac(Date.UTC(2026,11,12));console.log('Jerusalem',hhmm(timesTest.rise),hhmm(timesTest.set));
assert.ok(abs(timesTest.rise-389)<2&&abs(timesTest.set-995)<2);
const views=${closeups};
for(variant of [1,2]){
 illuminate(9.42,true);
 const [,x,z,a]=places[1];
 clearRoute(x,z,x+Math.tan(a)*(z+9.5),-9.5);
 assert.ok(valid(4.75,-.58,base,.01)===(variant===2),'door width');
 assert.ok(valid(14.25,-29,court,.01)===(variant===2),'rear width');
 for(let [id,[u,v,r,s]] of Object.entries(views)){
  const y=height(u,v);
  assert.ok(valid(u,v,y)&&vis[idx(u,v)],'Cannot walk to '+id);
  let c=camAt(u,y+1.62,v,r,s,.62,Wt/Ht);
  let draw=visible(c);
  assert.ok(draw.every(cell=>layerActive(cell.style)));
  render(c,draw,actors({x:u,y,z:v,heading:r,gait:0,phase:0},1,c,false),1);
  assert.ok(new Set(result).size>100,id);
 }
 console.log('Source',variant,'closeups, exterior silhouette, walk through the gate passed');
}
// Full-sized portrait and landscape projection, including eyes on horseback.
${source('game').slice(source('game').indexOf("function camera"),source('game').indexOf("const clockMenu"))}
let current=11;
for(let ratio of [390/844,844/390,820/1180,1180/820,16/9]){
 for(let ride of [true,false]){
  for(const key of cameraOrder){
   lens=key;first=key==='first';autoLook=key!=='manual';
   persona=ride?'fighter':'pilgrim';
   let [,x,z,a]=places[11];yaw=a;pitch=-.09;distance=ride?5.47:4.23;
   Object.assign(p,{x,z,y:height(x,z),heading:a,riding:ride,gait:.83,phase:2.3,pace:ride?9:4.4,bank:.14,accel:.03});
   const [cam,show]=camera(ratio);assert.ok(cam.fh>0&&cam.fw>0&&Number.isFinite(cam.x+cam.y+cam.z));
   assert.equal(show,!first,'outside visibility in '+lens);
   if(lens==='high')assert(cam.y-p.y>7);
   if(lens==='follow')assert(cam.y-p.y>1.96);
   let draw=actors(p,time,cam,show);
   assert.ok(draw.every(Number.isFinite)&&draw.length%30===0);
  }
 }
}
let slots=fs.readFileSync('dist/steps.wav');assert.equal(slots.length,44+40*32000);
for(let i=0;i<40;i++){
 let power=0;
 for(let j=44+i*32000;j<44+(i+1)*32000;j+=2)power+=slots.readInt16LE(j)**2;
 assert.ok(power>800000000,'silent contact '+i)
}
for(let name of ['ascent','pulse'])assert.ok(fs.statSync('dist/'+name+'.mp3').size>110000);
// Compare the exact rendered pixels and submitted triangle counts with and
// without fine clipping. Include a close-up, the opening and an open vista.
let submitted=0,kept=0;
for(let [x,z,yaw,tilt] of [[-55.35,-359.7,PI-.034,-.08],[-58.946,-355.06,-1.628,-.56],[.7,53.4,-.035,.264],[0,744,0,-.078]]){
 let view=camAt(x,height(x,z)+1.62,z,yaw,tilt,.62,Wt/Ht);
 let baseline;
 for(let active of [0,1,2]){
  objectClipping=active!==0;splitBatches=active===2;
  const pieces=visible(view),count=pieces.reduce((a,o)=>a+o.v.length/30,0);
  render(view,pieces,new Float32Array(0),.36);
  if(!active){submitted+=count;baseline=result.slice()}
  else {if(splitBatches)kept+=count;assert.deepEqual(result,baseline)}
 }
}
assert(kept<submitted);
console.log('Static triangles, matched CPU pixels before and after',submitted,kept);
let before=0,after=0,expected=field;
let upload,bytes=0,peakError=0;
const tBuild=performance.now(),{indices,unique}=indexSite(cells);
console.log('Index ms',performance.now()-tBuild);
for(let c of cells.values()){
 const v=c.v;upload=packSite(c,upload,indices);
 bytes+=siteStride*c.vertexCount;
 const data=new Float32Array(upload.buffer);
 for(let k=0,q=c.start;k<v.length;k+=10,q++){
   const j=indices[q]-c.vertexStart;
   if(j<0||j>=c.vertexCount)throw Error('Vertex outside cell');
   const r=7*j,b=j*siteStride;
   for(let i=0;i<5;i++)if(data[r+i]!==v[k+i])throw Error('surface position/uv mismatch');
   for(let i=0;i<3;i++)peakError=max(peakError,abs(upload[b+20+i]*1.3125-v[k+5+i]));
   if(!upload[b+26]||upload[b+24]!==v[k+8]||((upload[b+25]<<16)|(upload[b+26]<<8)|upload[b+27])!==v[k+9])throw Error('invalid packed normal')
 }
}
assert(peakError<=.657);
assert.equal(bytes,siteStride*unique);
bytes+=indices.byteLength;
assert(bytes*10<=7*[...cells.values()].reduce((sum,c)=>sum+c.v.byteLength,0));
console.log('WebGL vertex count before/after',indices.length,unique);
console.log('Checked static WebGL bytes incl. indices, worst highlight quantization',bytes,peakError);
for(let j=33;j<=38;j++){assert.equal(waresRGB[j].length,9);assert.equal(waresRGB[j][0].length,196608)}
assert.equal(faceSculpt.headRig,2);
for(let c of cells.values()){
 before+=c.v.byteLength;c.casters=shadowPositions(c.v);after+=c.casters.byteLength;c.v=null;if(c.parts)for(let run of c.parts)run.v=null
}
let gen=makeShadowField(SX,SZ),part;
do{part=gen.next()}while(!part.done);
assert.deepEqual(part.value,expected);
console.log('Shadow positions identical. Static CPU geometry before and after, bytes',before,after);
console.log('Phone, tablet and desktop poses, horse and foot contact samples verified');
console.log(places.length+' reachable landmarks, verified routes, render and walking tests passed.');
`;
new Function('assert','fs',world+'\n'+validate)(assert,fs);

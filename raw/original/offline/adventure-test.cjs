// Exercise actual page callbacks and walking physics without a graphics device.
const fs=require('fs'),assert=require('node:assert/strict');
const source=file=>fs.readFileSync('dist/'+file,'utf8');
const scripts=['layout.js','scans.js','ewer.js','light-cache.js'].map(source).join('\n')+'\n'+[...source('index.html').matchAll(/<script src="([a-zA-Z-]+\.js)(?:\?v=\d+)?"/g)].map(m=>source(m[1])).join('\n');
const mock=`
const elements={},storage={};
function element(tag=''){
 return {tag,style:{setProperty(){}},classList:{remove(){},add(){},toggle(){}},dataset:{},children:[],hidden:false,textContent:'',
 append(...a){this.children.push(...a)},appendChild(a){this.append(a);return a},prepend(x){this.children.unshift(x)},after(){},replaceChildren(){this.children=[]},
 showModal(){this.open=true},close(){this.open=false},querySelector(){return element()},querySelectorAll(){return []},setAttribute(){},addEventListener(){},getContext(){return {fillRect(){},fillText(){},getImageData(){return {data:new Uint8Array(262144)}}}}}
}
const localStorage={setItem(k,v){storage[k]=v},getItem(k){return storage[k]}};
const document={getElementById:k=>elements[k]??=element(),createElement:element,querySelectorAll:()=>[],addEventListener(){}};
const window=globalThis,addEventListener=()=>{},setTimeout=()=>0,clearTimeout=()=>{},location={hash:''};
`;
const test=`
surfaces();sky=atmosphere();temple();city();placeLamps();finalize();illuminate(9,true);populate();
paintHUD=()=>{};
function spot(x,z){Object.assign(p,{x,z,y:height(x,z),pace:0,riding:false})}
const button=(txt)=>{const b=$('quests').children.find(n=>n.tag==='button'&&n.textContent.includes(txt));assert(b,'Button '+txt);b.onclick()};
const puzzleRow=c=>$('quests').children.find(n=>n.className===c);
function steer(x,z){
 const u=x-p.x,v=z-p.z;
 stickBasis=null;yaw=atan2(u,-v);dz=1;dx=0;
 move(.035);time+=.035;updateTour();tickSeal();
}
function walkGuide(){
 running=true;
 for(let i=0;tour&&i<3700;i++){
  const [x,z]=tour.route.nodes[tour.at];steer(x,z);
 }
 assert(!tour,'Waypoint '+tour?.at+' blocked from '+[p.x,p.z]);dz=0;p.pace=0;
}
// Full controls on the same street: compare the first 100 ms, then held speed.
function sideways(key,analog,dt=.01){
 keys.clear();resetMotion();running=false;dz=dx=0;spot(-55.35,-356);p.heading=yaw=PI;
 if(key)keys.add(key);else dx=analog;
 let angle;
 for(let j=0;j<100;j++){
  move(dt);time+=dt;
  if(j===9)angle=deltaTurn(PI,p.heading)
 }
 dx=0;keys.clear();return [angle,p.pace]
}
for(const [letter,arrow,dir] of [['KeyA','ArrowLeft',-1],['KeyD','ArrowRight',1]]){
 const [angled,speed]=sideways(letter),[analogue,ref]=sideways(null,dir);
 assert(Math.abs(angled)<Math.abs(analogue)&&angled*dir>0);
 assert(Math.abs(speed-ref)<.01);assert(Math.abs(sideways(arrow)[0]-angled)<1e-6);
 console.log(letter,'initial rotation vs stick',Math.abs(angled/analogue).toFixed(2),'held speed',speed.toFixed(2))
}
for(const key of cameraOrder){
 $('cameraSelect').onchange({target:{value:key}});time+=.4;assert.equal(lens,key);
 if(!first){changeView(true);assert(first);changeView(false);assert.equal(lens,key)}
}
userCamera('follow');
for(let order of [['roof','water'],['water','roof']]){
 seal=decodeSeal(null);saveSeal();westStart();chooseRole(order[0]==='water'?'fighter':'pilgrim');stories();button('חותם');assert(panel.open);
 for(let dest of order){
  pursue(dest);assert(tour);walkGuide();
  assert(bySeal(dest),dest+' '+[p.x,p.z]);
  if(dest==='roof'){
   assert(sealAction());yaw=0;checkFocus();time+=3;checkFocus();assert.equal(seal.bits&1,0);
   yaw=atan2(-p.x,p.z+17);pitch=.015;checkFocus();time+=1.3;checkFocus();assert(seal.bits&1)
  }else{
   assert(sealAction());puzzleRow('menurow').children[0].onclick();assert.equal(seal.bits&2,0);
   puzzleRow('menurow').children[2].onclick();assert(seal.bits&2)
  }
  assert.deepEqual(seal,decodeSeal(storage[sealKey]));
 }
 pursue('shop');walkGuide();assert(sealAction());
 button('הטבעת');assert(!seal.won);
 for(let i of [0,0,1,1,1])puzzleRow('coffer').children[i].onclick();
 button('הטבעת');assert(sealWon&&decodeSeal(storage[sealKey]).won);
 console.log('Exploration, gaze, water and casket',order.join(' then '),'passed')
}
startRelay();walkGuide();assert(!relay&&seal.best>0);console.log('Relay completed in',seal.best.toFixed(1));
const best=seal.best;startRelay();visit(23);assert(!relay&&seal.best===best);
startRelay();p.riding=true;tickSeal();assert(!relay&&seal.best===best);
assert.equal(decodeSeal('bad').won,false);
console.log('Relay interrupts, role selection and save reload passed');
for(const k of [false,true]){
 startThread();assert(courier);p.pedometer+=1;
 for(let i=0;i<1350&&courier&&!courier.done;i++){
   const z=courier.z-(k?11:2.2);
   spot(-55,z);time+=.05;tickSeal();
   if(courier){
    assert(valid(courier.x,courier.z,height(courier.x,courier.z)),'blocked courier at '+courier.z);
    if(i%160===0){let c=camAt(p.x,p.y+1.7,z,PI,0,.65,1);assert(actors(p,time,c,true).every(Number.isFinite))}
   }
 }
 if(!k){assert(!courier&&!threadWon,'Too close');continue}
 assert(courier.done);spot(-55,-299.4);assert(sealAction());assert(threadWon&&storage['house.blue']==='1')
}
console.log('Courier detection, path, meeting, reward passed');
for(weather of ['summer','rain']){
 trip.state.stage=5;trip.state.goods.letter=1;
 p.riding=true;p.pace=2;p.x=roadEast(333);
 for(const z of [326,331,333,331,326,332,335]){p.z=z;fordCheck();assert.equal(trip.step,5)}
 p.z=337;fordCheck();assert.equal(trip.step,6);
}
const refs=new Set(placeNotes.flat());
assert.equal(refs.size,sourceNotes.length);
assert.equal(refs.size,53);
for(const id of refs)assert(sourceNotes[id-1]?.[1],'invalid place reference '+id);
for(const i of [11,12,13,14])assert(placeNotes[i].some(id=>sourceNotes[id-1][0].includes('Copernicus')));
assert(placeNotes[0].some(id=>sourceNotes[id-1][0].includes('מכון המקדש')));
const path=pathSection();
assert(path.distance>975&&path.distance<1010);
assert(path.pts[648].y-path.pts[237].y>100);
for(let i=1;i<path.pts.length;i++)assert(abs(path.pts[i].y-path.pts[i-1].y)<1);
for(let x=-380;x<268;x+=1)assert(streamBed(x+.5)>=streamBed(x));
for(let site of ['produce','nikanor']){
 inspectPlace(site);assert(first&&valid(p.x,p.z,p.y));assert.equal(current,site==='produce'?22:0)
}
$('ridgeSummit').onclick();assert.equal(current,14);assert(first);
$('ridgeRide').onclick();assert(p.riding&&trailSign===1);assert(!first);
console.log('Crossing, seasons, new landmarks, riding profile and '+refs.size+' source entries passed');
`;
new Function('assert',mock+scripts+'\n'+test)(assert);

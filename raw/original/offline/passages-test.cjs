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
passageMenu();assert(panel.open);
takePassage(1);assert(tour.auto);
move(.04);keys.add('KeyD');move(.033);keys.clear();assert(!tour.auto);
$('autoFoot').onclick();assert(tour.auto);stopTour();assert(!tour);
const continuous=()=>{
 let steps=0,done=[],dist=p.pedometer;
 while(tour&&steps<37000){
  if(speaking){
    let role=speaking.role;
    done.push(role);
    const tap=label=>{const b=$('responses').children.find(q=>q.textContent.includes(label));assert(b,role+': '+label+' '+$('words').textContent);b.onclick()};
    if(role==='alexandria')tap('אעלה');
    if(role==='herald'){tap('חרוז');assert.equal(parcelState,1);tap('ארגמן')}
    if(role==='brother')tap('להחזיר');
    if(tour.story==='west')tap(streetStories[role][1]);
    tap('להמשך');continue
  }
  if(!tour.auto){throw Error('Stuck '+[tour.at,tour.route.label,p.x,p.y,p.z,tour.route.nodes[tour.at]])}
  const dt=steps%3===0?.067:.041;
  time+=dt;move(dt);
  if(tour.story)walkers(p,dt,time);
  updateTour();tickSeal();updateJourney();steps++
 }
 console.log('Route result',steps,round(p.pedometer-dist),done.join(' '),current);
 assert(!tour);return done
};
for(const fast of [true,false]){
 paceChoice=fast;
 for(let i=0;i<routes.length;i++){
   console.log('route',i,'run',fast);
   takePassage(i);continuous()
 }
}
for(let i of [3,0]){
 parcelState=i===3?3:0;
 paceChoice=true;takePassage(i,true);const stops=continuous();
 if(i===3)assert.equal(parcelState,3);
 assert.deepEqual(stops,i===3?['rome','caravaner','cyrene']:roadMeetings)
}
assert.equal(parcelState,4);
assert.equal(storage[parcelKey],'4');
for(let phase=1;phase<=3;phase++){
 parcelState=phase;takePassage(0,true);assert.equal(tour.at,roadStops[phase-1]+1);
 const [x,z]=routes[0].nodes[tour.at-1];assert(hypot(p.x-x,p.z-z)<.05);stopTour()
}
console.log('Automatic walks, pauses, resume, meetings, choices and reward passed');
`;
new Function('assert',mock+scripts+'\n'+test)(assert);

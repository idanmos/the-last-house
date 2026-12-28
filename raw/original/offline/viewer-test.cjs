// Verify real Three.js geometry, material ranges and the different gait streams.
// The renderer is replaced by assertions, so this test needs no graphics device.
const fs=require('fs'),assert=require('node:assert/strict');
const source=f=>fs.readFileSync('dist/'+f+'.js','utf8');
const stable=source('stable');
const src=['engine','nature','render','light','temple','city','districts','fountain','porch','westshops','sculpt','saddle','people','horse'].map(source).join('\n');
const test=`
const [bay,head]=readBronze(fs.readFileSync('dist/rider.glb').buffer);
Object.assign(bayHorse,bay);Object.assign(faceSculpt,head);
let stageLock=false,stageRenderer,studioTime=0;
`+stable.slice(stable.indexOf('const model='),stable.indexOf('function directMode'))+`
let expected=0;
const renderer={shadowMap:{},setSize(){},render(scene,camera){
 let total=0;
 scene.traverse(m=>{
  if(!m.isMesh||!m.visible||!m.material.vertexColors)return;
  const g=m.geometry;
  for(let a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
  assert(g.drawRange.count<=g.attributes.position.count);
  total+=g.drawRange.count;
 });
 assert.equal(total,expected);
 assert(camera.projectionMatrix.elements.every(Number.isFinite))
}};
const document={createElement:()=>({getContext:()=>({createImageData:(w,h)=>({data:new Uint8Array(w*h*4)}),putImageData(){}})})};
const display=makeDisplay(three,renderer);
for(let [i,speed] of [0,1.5,3.9,9.8].entries()){
 model.pace=speed;model.phase=i*1.91;model.gait=speed?1:0;studioTime=i+.5;
 const v=makeStream();expected=v.length/10;
 display(v,3.5,.4,-1.7,1.3,0,.335,390,844);
 console.log('Three.js body and tack',speed,expected/3)
}
`;
import('../dist/vendor/three.js').then(three=>new Function('fs','assert','three',src+'\n'+test)(fs,assert,three));

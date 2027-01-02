import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const window={};
new Function('window',readFileSync('game/three.min.js','utf8'))(window);
const create=new Function('window','THREE',readFileSync('src/engine/materials.js','utf8')+';return createWorldMaterialLibrary;')(window,window.THREE);
const layers=[], colors=[];
const pattern=n=>Uint8Array.from({length:n},(_,i)=>i%256);
layers[12]=[pattern(65536)];
layers[25]=[pattern(65536)];
colors[34]=[pattern(65536*3)];
const world=create(layers,colors,true);
for(const id of [12,25,34]){
  const tex=world.get(id).map;
  const data=tex.image.data;
  assert.equal(data,tex.image.data);
  for(let j=0;j<256;j++){
    const gray=id===25?Math.min(255,Math.trunc(146+j*.445)):j;
    const rgb=id===34?Array.from(colors[id][0].subarray(3*j,3*j+3)):[gray,gray,gray];
    assert.deepEqual(Array.from(data.subarray(4*j,4*j+4)),[...rgb,id===25&&j<44?0:255]);
  }
  tex.onUpdate(tex);
  assert.notEqual(tex.image.data,data);
  assert.deepEqual(tex.image.data,data);
  tex.onUpdate(tex);
}
layers[12]=[new Uint8Array(65536).fill(9)];
world.refresh([12]);
assert.equal(world.get(12).map.image.data[0],9);
console.log('PASS world upload, re-upload, foliage holes, RGB and refresh');

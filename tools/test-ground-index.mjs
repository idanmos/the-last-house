// Compare the two-level ground index against the original fine grid.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../src/shared/'+f+'.js',import.meta.url),'utf8');
const source=read('ground').replace('//@include shared/up.js',()=>read('up'));
function plaza(code){
  const window={};
  new Function('window',code)(window);
  const skin=window.__ground.skin('test',{x:100,z:-50});
  const square=(r,y,slope)=>{
    skin.add(new Float32Array([-r,y,-r,-r,y,r,r,y+slope,r,r,y+slope,-r]),[0,1,2,0,2,3]);
    skin.sort(skin.src.length-1,0);
    skin.sort(skin.src.length-1,3);
  };
  square(150,1,3);
  square(48,4,0);
  square(3,5,0);
  assert.equal(skin.at(100,-50,6),5);
  square(60,7,0); // invalidate a previously queried cell
  assert.equal(skin.at(100,-50,8),7);
  return skin;
}
const actual=plaza(source);
const fine=plaza(process.argv[2]?readFileSync(process.argv[2],'utf8').replace('//@include shared/up.js',()=>read('up')):source.replace(/const wide = .*?;/,'const wide = false;'));
const cells=actual.cells.size+actual.broad.size;
assert.ok(cells < fine.cells.size/20);
let checks=0;
for(let x=-153;x<=153;x+=1.5) for(let z=-153;z<=153;z+=1.5){
  const lim=1+checks%8;
  assert.equal(actual.at(x+100,z-50,lim),fine.at(x+100,z-50,lim));
  checks++;
}
console.log('PASS',checks,'height checks. Bins:',fine.cells.size,'to',cells);
// At the centre the broad grid contains three pairs of triangles. The
// first pair uses bare offsets and the other four have source markers.
const centre=actual.broad.get(0);
assert.deepEqual(Array.from(centre),[0,3,-1,0,-1,3,-3,0,-3,3]);
assert.equal(centre.F.length,6*9);

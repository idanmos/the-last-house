import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const window={};
new Function('window',read('game/three.min.js'))(window);
const T=window.THREE;
const publish=new Function(read('src/shared/instances.js')+'; return publishInstances')();
const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),100);
mesh.setColorAt(0,new T.Color(1,0,0));
const extra=new T.InstancedBufferAttribute(new Float32Array(400),4);
for(const n of [50,10,0,100,1]){
  publish(mesh,n,extra);
  assert.equal(mesh.visible,n>0);
  assert.equal(mesh.count,n);
  if(n)for(const a of [mesh.instanceMatrix,mesh.instanceColor,extra]){
    assert.deepEqual(a.updateRanges,[{start:0,count:n*a.itemSize}]);
  }
}
console.log('PASS Three r170 instance upload ranges across shrink, hide and reuse');

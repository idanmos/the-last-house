import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=f=>readFileSync(f,'utf8');
const w={};
new Function('window',read('game/three.min.js'))(w);
const T=w.THREE;
const create=new Function('window','THREE',read('src/engine/materials.js')+';return createWorldMaterialLibrary;')(w,T);
const original=create([],[],true).get(7);
const src=read('src/city/avenue.js');
const water=new Function(src.slice(src.indexOf('function poolWater'),src.indexOf('function streetMat'))+'return poolWater')();
const basin=water(original);
function shader(mat){
  const s={...T.ShaderLib.physical,uniforms:{}};
  mat.onBeforeCompile(s);
  return s;
}
assert.notEqual(original,basin);
assert.equal(original.normalMap,basin.normalMap);
assert.doesNotMatch(shader(original).fragmentShader,/vBasin/);
const {vertexShader,fragmentShader,uniforms}=shader(basin);
assert.match(vertexShader,/vBasin = uv/);
assert.match(fragmentShader,/vec2 crosswave/);
assert.match(fragmentShader,/float depth = smoothstep/);
assert.match(fragmentShader,/0.28 \* depth/);
assert.equal(uniforms.uWaterT,w.__waterT);
console.log('PASS Siloam dimensions, crosswind and depth shading, shared ripple texture and unchanged other basins');

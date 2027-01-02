import {readFileSync as read} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
let packed=Buffer.from(read('game/regions/light.bin.txt','utf8'),'base64');
const w={};
new Function('window',read('game/three.min.js','utf8'))(w);
const T=w.THREE;
const src=read('src/engine/light-volume.js','utf8');
const errors=[];
new Function('window','THREE','fetch','console',src)(w,T,async()=>new Response(packed),{warn:(...a)=>errors.push(a)});
await w.__lv.load();
assert.deepEqual(errors,[]);
const {lvA,lvB,lvH}=T.ShaderLib.physical.uniforms;
const far=w.__lv.far;
const buffers=[lvA,lvB,lvH].map(t=>t.value.image.data).concat(far.pos,far.col);
const hash=createHash('sha256');
for(const b of buffers) hash.update(b);
hash.update(JSON.stringify([far.ids,far.n,far.V]));
// Reference captured from the v170 full-buffer decoder on the same pack.
assert.equal(hash.digest('hex'),'18eba915c6adb2782de298dfa5bc86e8d062fdf1012e5026ea9c3e11953af3b5');
let staging;
await w.__lv.load({initTexture(t){
  staging=t.image.data;
  assert.deepEqual(staging,buffers[0]);
  t.onUpdate(t);
}});
assert.deepEqual(errors,[]);
assert.equal(lvA.value.image.data,null);
assert.equal(lvB.value.image.data,staging);
assert.deepEqual(staging,buffers[1]);
assert.deepEqual(lvH.value.image.data,buffers[2]);
const old=lvA.value.image;
const {gzipSync}=await import('node:zlib');
for (const header of [[422,845,8,0],[1,2,0,0],[65536,65536,32,0]]) {
  packed=gzipSync(Buffer.from(new Int32Array(header).buffer));
  await w.__lv.load();
  assert.equal(errors.length,1);
  assert.match(errors.pop()[1].message,/Invalid city lighting|Truncated city lighting/);
  assert.equal(lvA.value.image,old);
}
console.log('PASS full lighting, height, far city and rejected broken packs');

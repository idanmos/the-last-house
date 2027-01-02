import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const packed=gunzipSync(Buffer.from(read('game/regions/start.bin.txt'),'base64'));
const lamps=JSON.parse(packed.subarray(4,4+packed.readUInt32LE())).lamps.filter(l=>l.x===-876 && l.z>=-186 && !l.kind);
assert.equal(lamps.length,4);
const avenue=read('src/city/avenue.js');
const A={on:true};
const keep=new Function('A','D4','extras',avenue.slice(avenue.indexOf('  const poolPosts'),avenue.indexOf('  // ---- the older street'))+';return postTriangle')(A,[],[]);
for(const {x,y,z} of lamps){
  assert.ok(keep([x,y,z,x-.35,y,z,x,y-2.26,z],0));
  assert.equal(keep([x,y,z,x-.35,y,z,x,y,z+2],0),false);
  assert.equal(A.valid(x,z,y-2),false);
  assert.notEqual(A.valid(x+1,z,y-2),false);
}
A.on=false;
assert.equal(A.valid(-876,-168,-96),undefined);
console.log('PASS four lamp positions, adjacent pavement and disabled avenue');

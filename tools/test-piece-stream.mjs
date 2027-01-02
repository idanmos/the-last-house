import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {inflateRawSync, deflateRawSync} from 'node:zlib';
const read = path => readFileSync(path, 'utf8');
const code = read('src/shared/pack-bytes.js') + '\n' + read('src/shared/unpack.js');
const unpack = new Function(code + '\nreturn unpackPiece;')();
const cells = JSON.parse(read('game/street/base.txt').split('\n', 1)[0]).cells;
let largest = 0, pieces = 0;
async function check(text, n, ni) {
  const z = inflateRawSync(Buffer.from(text, 'base64'));
  largest = Math.max(largest, z.length);
  const {a,b,c,I} = await unpack(text, n, ni);
  // Independent reference: undo differences, then match each interleaved channel.
  let offset = 0;
  for (const [out,stride,start,width] of [[a,12,0,8],[b,8,0,4],[c,8,0,4],[a,12,8,4],[c,8,4,4],[b,8,4,4]]) {
    for(let j=start;j<start+width;j++){
      let v=0;
      for(let i=0;i<n;i++) {
        v=(v+z[offset++])&255;
        assert.equal(out[i*stride+j],v);
      }
    }
  }
  let index=0;
  for(let i=0;i<ni;i++){
    for(let j=0;j<4;j++) index=(index+z[offset+i+ni*j]*256**j)>>>0;
    assert.equal(I[i],index);
  }
  assert.equal(offset+4*ni,z.length);
  pieces++;
}
let half;
for(const [i,cell] of cells.entries()){
  const {n,i:ni}=cell.l[0];
  await check(read('game/street/c'+i+'.txt'),n,ni);
  if(i%6===0) half=read('game/street/half'+Math.floor(i/6)+'.txt').split('\n');
  await check(half[i%6], cell.l[1].n, cell.l[1].i);
}
const pack = n => deflateRawSync(Buffer.alloc(n,253)).toString('base64');
await check(pack(28),1,0);
await assert.rejects(unpack(pack(31),1,1),/Incomplete/);
await assert.rejects(unpack(pack(33),1,1),/Oversized/);
console.log('PASS',pieces,'geometry pieces, largest intermediate avoided',largest,'bytes');

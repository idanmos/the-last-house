// Check every region and material against the same decoder used by the game.
'use strict';
const fs=require('node:fs'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const file=id=>fs.readFileSync('dist/regions/'+id+'.bin');
const inflate=id=>new Uint8Array(zlib.gunzipSync(file(id)));
const source=id=>fs.readFileSync('dist/'+id+'.js','utf8');
const reader=new Function('navigator',source('engine')+'\n'+
 source('stream').replace('return {open,begin','return {decode,decodeMaterial,open,begin')+
 '\nreturn districtStream')({userAgent:'Mobile'});
const {meta,size}=reader.decode(inflate('start'),'start');
assert.equal(inflate('first').length,4096*57);
assert(size<12*1024*1024);
const ids=new Set(),mats=new Set();
for(const [id,tier,x,z,raw,transfer]of meta.pages){
 assert(!ids.has(id)&&[1,2].includes(tier)&&Number.isFinite(x+z));
 ids.add(id);assert.equal(file(id).length,transfer);
 assert(raw<=1024*1024);const page=reader.decode(inflate(id),id,raw);
 assert.equal(page.size,raw);
}
for(let i=0;i<8;i++){
 for(const item of reader.decodeMaterial(inflate('mat'+i))){
   assert(!mats.has(item.id));mats.add(item.id)
 }
}
assert.equal(mats.size,38);
assert.equal(ids.size+10,fs.readdirSync('dist/regions').length);
console.log(ids.size,'district packs and',mats.size,'materials validated. Opening bytes',file('first').length+file('start').length)

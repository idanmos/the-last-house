// Run with Node 24 and Godot 4. Tests geometry portability only, not rendering speed.
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const unpack=new Function(read('src/shared/pack-bytes.js')+read('src/shared/unpack.js')+';return unpackPiece')();
const cell=JSON.parse(read('game/street/base.txt').split('\n')[0]).cells[4];
const {n,i}=cell.l[0];
const {a,I}=await unpack(read('game/street/c4.txt'),n,i);
const packed=new Int16Array(a.buffer);
const xyz=Float32Array.from({length:n*3},(_,k)=>packed[6*Math.floor(k/3)+k%3]*cell.sc);
const w={};
new Function('window',read('game/three.min.js'))(w);
const T=w.THREE, geo=new T.BufferGeometry();
geo.setAttribute('position',new T.BufferAttribute(xyz,3));
geo.setIndex(new T.BufferAttribute(I,1));
geo.computeBoundingBox();
const size=geo.boundingBox.getSize(new T.Vector3()).toArray();
// Godot uses clockwise front faces.
const clockwise=I.map((v,k)=>k%3===0?v:I[k%3===1?k+1:k-1]);
const dir=mkdtempSync(tmpdir()+'/house-');
try {
 const path=dir+'/mesh.bin';
 writeFileSync(path,Buffer.concat([new Uint32Array([n]),xyz,clockwise].map(arr=>Buffer.from(arr.buffer))));
 writeFileSync(dir+'/project.godot','config_version=5\n');
 const script=fileURLToPath(new URL('engine-probe.gd',import.meta.url));
 const log=execFileSync('godot',['--headless','--path',dir,'--script',script,'--',path],{encoding:'utf8',timeout:20000});
 const result=JSON.parse(log.trim().split('\n').at(-1));
 assert.deepEqual(result.slice(0,3),[geo.attributes.position.count,geo.index.count,i]);
 size.forEach((v,k)=>assert.ok(Math.abs(v-result[k+3])<0.001));
 console.log('PASS Jerusalem cell 4, vertices, triangles, local dimensions in metres',n,i/3,size);
} finally {rmSync(dir,{recursive:true,force:true})}

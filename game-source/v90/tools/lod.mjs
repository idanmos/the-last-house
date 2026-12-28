// LODs with meshoptimizer: every level keeps a subset of the baked vertices, so skin, cloth shading and face shapes stay exact.
import {MeshoptSimplifier as S} from 'meshoptimizer'; import fs from 'fs'; import {execSync} from 'child_process';
await S.ready; const plan=JSON.parse(fs.readFileSync('plan.json')); const out={};
for(const [k,q] of Object.entries(plan)){ const m=JSON.parse(fs.readFileSync(`raw/${k}.json`)),f=n=>new Float32Array(new Uint8Array(fs.readFileSync(`raw/${k}.${n}.f32`)).buffer),pos=f('p'),nor=f('n'),uv=f('uv'),idx=new Uint32Array(new Uint8Array(fs.readFileSync(`raw/${k}.tri.u32`)).buffer),N=pos.length/3;
 const at=new Float32Array(N*5);for(let i=0;i<N;i++){at.set(nor.subarray(i*3,i*3+3),i*5);at.set(uv.subarray(i*2,i*2+2),i*5+3)}
 q.forEach((t,l)=>{let r=idx,e=0; if(t*3<idx.length)[r,e]=S.simplifyWithAttributes(idx,pos,3,at,5,[.25,.25,.25,.5,.5],null,t*3,1,[]);
  fs.writeFileSync(`raw/${k}.lod${l}.u32`,Buffer.from(r.buffer,r.byteOffset,r.byteLength)); console.log(k,l,r.length/3,e.toFixed(4))})}

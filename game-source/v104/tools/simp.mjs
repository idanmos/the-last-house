import {MeshoptSimplifier as S} from 'meshoptimizer';import fs from 'fs';await S.ready;
const f=n=>{const b=fs.readFileSync(n);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};const v=new Float32Array(f('s_v.bin')),i=new Uint32Array(f('s_i.bin')),n=new Float32Array(f('s_n.bin'));
const [r,e]=S.simplifyWithAttributes(i,v,3,n,3,[.6,.6,.6],null,+process.argv[2],1,[]);console.log('tris',r.length/3,'err',e);fs.writeFileSync('s_o.bin',new Uint8Array(r.buffer,r.byteOffset,r.byteLength));

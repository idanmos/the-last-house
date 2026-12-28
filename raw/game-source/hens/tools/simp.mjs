import {MeshoptSimplifier as S} from 'meshoptimizer';import fs from 'fs';await S.ready;
const f=n=>{const b=fs.readFileSync(n);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};const v=new Float32Array(f(process.argv[2]+'v')),i=new Uint32Array(f(process.argv[2]+'i')),n=new Float32Array(f(process.argv[2]+'n'));
const [r,e]=S.simplifyWithAttributes(i,v,3,n,3,[.6,.6,.6],null,+process.argv[3],1,[]);console.log('tris',r.length/3,'err',e);fs.writeFileSync(process.argv[2]+'o',new Uint8Array(r.buffer,r.byteOffset,r.byteLength));

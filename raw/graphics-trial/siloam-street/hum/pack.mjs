import fs from 'fs';import zlib from 'zlib';import {MeshoptSimplifier as MS,MeshoptEncoder as ME} from 'meshoptimizer';await MS.ready;await ME.ready;
const out='../web/p/';fs.mkdirSync(out,{recursive:true});const list={};
for(const n of process.argv.slice(2)){const m=JSON.parse(fs.readFileSync(`raw/${n}.json`)),rd=(k,C)=>{const b=fs.readFileSync(`raw/${n}_${k}.bin`);return new C(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
 let P=rd('P',Int16Array),A=rd('A',Uint8Array),U=rd('U',Uint16Array),F=rd('F',Uint32Array);const nv=m.nv,nf=m.nf,p0=new Float32Array(nv*3),at=new Float32Array(nv*3);
 for(let i=0;i<nv;i++)for(let a=0;a<3;a++){p0[i*3+a]=P[i*4+a]/16000;at[i*3+a]=a==0?A[i*4]*4:0}
 const [rm,un]=ME.reorderMesh(F,true,true),re=(S,w,C)=>{const o=new C(S.length);for(let f=0;f<S.length/(nv*w);f++)for(let i=0;i<nv;i++)for(let a=0;a<w;a++)o[(f*nv+rm[i])*w+a]=S[(f*nv+i)*w+a];return o};
 P=re(P,4,Int16Array);A=re(A,4,Uint8Array);U=re(U,2,Uint16Array);const q0=re(p0,3,Float32Array),qa=re(at,3,Float32Array);
 const lod=r=>r===1?F:MS.simplifyWithAttributes(F,q0,3,qa,3,[1,0,0],null,Math.floor(F.length*r/3)*3,.03/1,['Prune'])[0],L=(m.hero?[1,.4]:[1,.3,.07]).map(lod);
 const parts=[];const D=new Int16Array(P.length);for(let f=0;f<nf;f++)for(let i=0;i<nv*4;i++)D[f*nv*4+i]=f?P[f*nv*4+i]-P[(f-1)*nv*4+i]:(i>=4?P[i]-P[i-4]:P[i]);
 const planes=Buffer.alloc(D.length*2);{const b=Buffer.from(D.buffer),N=D.length;let o=0;for(let a=0;a<4;a++)for(let h=0;h<2;h++)for(let i=0;i<N/4;i++)planes[o++]=b[(i*4+a)*2+h]}
 for(const I of L){const d=new Int32Array(I.length);let p=0;for(let i=0;i<I.length;i++){d[i]=I[i]-p;p=I[i]}const b=Buffer.from(d.buffer),z=Buffer.alloc(b.length);for(let k=0;k<4;k++)for(let i=0;i<I.length;i++)z[k*I.length+i]=b[i*4+k];parts.push(z)}
 const z=zlib.deflateRawSync(Buffer.concat([planes,Buffer.from(A.buffer),Buffer.from(U.buffer),...parts]),{level:9});fs.writeFileSync(out+n+'.txt',z.toString('base64'));list[n]={...m,idx:L.map(q=>q.length)};console.log(n,nv,nf,L.map(q=>q.length/3),Math.round(z.length*4/3/1024)+'kb')}
fs.writeFileSync(out+'list.json',JSON.stringify(list));

// scanned rocks -> normalised, simplified, one 4x2 atlas. out: rocks.bin + rocks.json
import fs from 'fs';import {MeshoptSimplifier as Sm} from 'meshoptimizer';await Sm.ready;
const SL=['namaqualand_boulder_03','namaqualand_boulder_05','namaqualand_boulder_04','namaqualand_boulders_01','namaqualand_cliff_01','namaqualand_rocks_01','rock_face_02','namaqualand_stones_01'];
const LODS=[[1500,300,60],[1500,300,60],[1800,320,60],[1300,260,60],[6000,1400,260],[700,160,40],[3500,800,160],[260,70,24]];
const out=[],bufs=[];let off=0;const put=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength);const pad=(4-b.length%4)%4;bufs.push(b,Buffer.alloc(pad));const o=off;off+=b.length+pad;return o};
SL.forEach((s,si)=>{let g,bin;if(fs.existsSync(`src/${s}/m.gltf`)){g=JSON.parse(fs.readFileSync(`src/${s}/m.gltf`));bin=fs.readFileSync(`src/${s}/${decodeURIComponent(g.buffers[0].uri)}`)}
else{const b=fs.readFileSync(`src/${s}/m.glb`),n=b.readUInt32LE(12);g=JSON.parse(b.subarray(20,20+n));bin=b.subarray(28+n);for(const im of g.images){const v=g.bufferViews[im.bufferView];fs.writeFileSync(`src/${s}/${/nor/.test(im.name)?'nor':/diff/.test(im.name)?'diff':'arm'}.webp`,bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength))}}
const acc=i=>{const a=g.accessors[i],v=g.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],C={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType],o=(v.byteOffset||0)+(a.byteOffset||0);return new C(bin.buffer.slice(bin.byteOffset+o,bin.byteOffset+o+a.count*n*C.BYTES_PER_ELEMENT))};
let first=true;for(const nd of g.nodes){if(nd.mesh==null)continue;const pr=g.meshes[nd.mesh].primitives[0],P=acc(pr.attributes.POSITION),N=acc(pr.attributes.NORMAL),U=acc(pr.attributes.TEXCOORD_0),I=Uint32Array.from(acc(pr.indices));
let lo=[9e9,9e9,9e9],hi=[-9e9,-9e9,-9e9],ul=[9,9],uh=[-9,-9];for(let i=0;i<P.length;i++){lo[i%3]=Math.min(lo[i%3],P[i]);hi[i%3]=Math.max(hi[i%3],P[i])}for(let i=0;i<U.length;i++){ul[i%2]=Math.min(ul[i%2],U[i]);uh[i%2]=Math.max(uh[i%2],U[i])}
const c=lo.map((v,i)=>(v+hi[i])/2),r=Math.max(...lo.map((v,i)=>hi[i]-v))/2;const M={s:si,size:lo.map((v,i)=>+(hi[i]-v).toFixed(2)),lod:[]};
for(const t of LODS[si]){let [ix,er]=Sm.simplify(I,P,3,Math.min(I.length,t*3),1,['Prune']);if(ix.length>t*3*1.4)for(let q=t;q<t*9;q*=1.3){[ix,er]=Sm.simplifySloppy(I,P,3,null,Math.floor(q)*3,1);if(ix.length>t*1.5)break}
const mp=new Map(),V=[];const J=new Uint16Array(ix.length);for(let k=0;k<ix.length;k++){let q=mp.get(ix[k]);if(q==null){q=V.length;V.push(ix[k]);mp.set(ix[k],q)}J[k]=q}
const p=new Int16Array(V.length*4),n=new Int8Array(V.length*4),u=new Uint16Array(V.length*2);V.forEach((v,k)=>{for(let j=0;j<3;j++){p[k*4+j]=Math.round((P[v*3+j]-c[j])/r*32700);n[k*4+j]=Math.round(N[v*3+j]*127)}
const uu=[U[v*2],U[v*2+1]].map(q=>Math.min(1,Math.max(0,q))*.984+.008);u[k*2]=Math.round((si%4+uu[0])/4*65535);u[k*2+1]=Math.round(((si>>2)+uu[1])/2*65535)});
M.lod.push([V.length,J.length,put(p),put(n),put(u),put(J)]);}
out.push(M);console.log(s,nd.name,M.size.join('x'),'uv',ul.map(v=>v.toFixed(2)),uh.map(v=>v.toFixed(2)),M.lod.map(l=>l[1]/3).join('/'))}});
fs.writeFileSync('rocks.bin',Buffer.concat(bufs));fs.writeFileSync('rocks.json',JSON.stringify(out));console.log(off/1e3,'KB')

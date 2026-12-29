// a stand-in for baked/caesarea.txt (the real one can't be fetched here): the ground round the theatre as the generator has it, and no stones
import fs from 'fs'; import zlib from 'zlib';
const z=.5,n=64,x0=-134-96,z0=489-96,W=6,base=0,c=Math.cos(21.5*Math.PI/180),s=Math.sin(21.5*Math.PI/180),L=['',zlib.deflateRawSync(Buffer.alloc(4096)).toString('base64')],tiles=[];
for(let b=0;b<W;b++){tiles.push([]);for(let a=0;a<W;a++){const A=new Int16Array(n*n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const e=x0+(a*n+i+.5)*z+134,N=-(z0+(b*n+j+.5)*z)+489,p=e*c-N*s,q=e*s+N*c,r=Math.hypot(p,q);
 let v=32767; if(p>=0&&r<9.6||p<0&&p>-5.6&&Math.abs(q)<33)v=Math.round(5.63*50); else if(p>0&&r>41||p<=0&&(p<-20||Math.abs(q)>34))v=Math.round(4.8*50); A[j*n+i]=v;}
 const o=Buffer.alloc(n*n*2);for(let j=0;j<n;j++)for(let i=0,l=0;i<n;i++){const k=j*n+i,d=(A[k]-l)&65535;l=A[k];o[k]=d&255;o[n*n+k]=d>>8;}
 tiles[b].push(L.push(zlib.deflateRawSync(o).toString('base64'))-1);}}
const e={i:0,n:0,f:'caesarea',line:1};
L[0]=JSON.stringify({gx:80192,gz:-32335,walk:{x0,z0,z,n,base,tiles},extra:{people:[],lamps:[[-130,5.6,487]],tours:[]},pieces:[{box:[[-140,5,480],[-130,6,490]],sc:.001,org:[-135,5.5,485],r:5,l:[e,e,{f:'caesarea',line:1,n:3,i:3}]}]});
for(const r of tiles)for(let i=0;i<40;i++)r.push(-1);for(let i=0;i<30;i++)tiles.push(Array(46).fill(-1));L[0]=JSON.stringify({...JSON.parse(L[0]),walk:{x0,z0,z,n,base,tiles}});
fs.mkdirSync('/root/lh/town-stand/baked',{recursive:true});fs.writeFileSync('/root/lh/town-stand/baked/caesarea.txt',L.join('\n'));

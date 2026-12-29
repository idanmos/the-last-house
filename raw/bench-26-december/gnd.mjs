import fs from 'fs'; import vm from 'vm';
const src=fs.readFileSync('/root/lh/v122/assets-changed/baked/caesarea.js','utf8');
const w={__landPatches:[],Math,console,atob,Uint8Array,Int16Array,DecompressionStream,Response,Blob,setTimeout}; w.window=w; vm.createContext(w); vm.runInContext(src,w); await new Promise(r=>setTimeout(r,1500));
const P=w.__landPatches[0], c=Math.cos(21.5*Math.PI/180), s=Math.sin(21.5*Math.PI/180);
for(const b of[-52,-46,-40,-36,-30,-24,-20,0,20,24,30,36,40,46,52]){let o='b '+String(b).padStart(4)+' ';for(const a of[-30,-24,-18,-12,-9,-6,0,10,30,42,48]){const n=-489-a*s+b*c,e=-134+a*c+b*s;o+=(' '+(P.h(80192+n,-32335+e,0)+1.3).toFixed(1)).padStart(7)}console.log(o)}

// Rebuild the optional indirect-light cache with node offline/light.cjs
// from the repository root. Requires a C++17 compiler with OpenMP.
const fs=require('node:fs'),cp=require('node:child_process'),os=require('node:os'),path=require('node:path');
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'courts-'));
const src=['engine','scans','marketday','nature','render','light','carving','nicanor','temple','quarter','ewer','wares','garden','valley','quarterNorth','artisan','joinery','relief','ridge','city','districts','fountain','porch','westshops','people','horse','trail'].filter(n=>fs.existsSync('dist/'+n+'.js')).map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n');
const cells=new Function(src+'\nsurfaces();sky=atmosphere();temple();city();placeLamps();finalize();return cells')();
const f=fs.openSync(folder+'/mesh','w'), included=[];
for(const [k,c] of cells){
 let inside=Math.abs(c.cx)<370&&Math.abs(c.cz)<205||Math.abs(c.cz+165)<46||Math.abs(c.cx+55)<38||Math.abs(c.cz+880)<102||Math.abs(c.cz-336)<64;
 if(!inside||c.detail===9)continue;
 const ar=new Float32Array(c.v.length/10*5);
 for(let i=0,j=0;i<c.v.length;i+=10){ar[j++]=c.v[i];ar[j++]=c.v[i+1];ar[j++]=c.v[i+2];ar[j++]=c.v[i+9];ar[j++]=c.style}
 fs.writeSync(f,ar);included.push([k,ar.length/5])
}
fs.closeSync(f);
cp.execFileSync('g++',['-fopenmp','-O3','-march=native','-std=c++17','offline/bake.cpp','-o',folder+'/bake']);
cp.execFileSync(folder+'/bake',[],{cwd:folder,stdio:'inherit'});
let data=fs.readFileSync(folder+'/light','ascii'),at=0;
const out={};
for(let [key,count] of included){let chunk=data.slice(at,at+count);if(/[^A]/.test(chunk))out[key]=chunk;at+=count}
if(at!==data.length)throw Error('incomplete cache');
fs.writeFileSync('dist/light-cache.js','const indirectLight='+JSON.stringify(out)+';\n');
fs.rmSync(folder,{recursive:true})

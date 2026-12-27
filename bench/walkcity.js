// The virtual visitor inside Jerusalem: every place of the city's own list, and every quay. node walkcity.js <part> <parts>
const fs=require('fs');fs.mkdirSync(__dirname+'/out/walk',{recursive:true});(async()=>{const [part,parts]=[+process.argv[2],+process.argv[3]];
const B=globalThis.B=await require('./bench.js')({out:process.env.OUT,fake:true,phone:!!process.env.PHONE});B.blind(true);(0,eval)(fs.readFileSync(__dirname+'/flood.js','utf8'));
for(let i=part;i<sites.length;i+=parts){const t=Date.now(),e0=B.errs.length;visit(i);await B.go(700);await B.go(25000,()=>!window.__arriving);await B.go(300);const r={i,n:sites[i][0],x:+p.x.toFixed(1),z:+p.z.toFixed(1),y:+p.y.toFixed(2),g:+height(p.x,p.z,p.y).toFixed(2),ok:valid(p.x,p.z,p.y),...FLOOD(60),errs:B.errs.slice(e0,e0+2).map(e=>String(e).slice(0,200)),ms:Date.now()-t};r.pits=r.pits.filter(q=>q[0]>3);fs.appendFileSync(__dirname+'/out/walk/city.txt',JSON.stringify(r)+'\n')}
B.say('done');process.exit(0)})();

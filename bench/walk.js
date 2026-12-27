// The virtual visitor: arrives at every place, spreads over all the ground a person can reach there, and reports where one is shut in.
// node walk.js <part> <parts> [ids,with,commas]   -> out/walk/<id>.json
const fs=require('fs');fs.mkdirSync(__dirname+'/out/walk',{recursive:true});(async()=>{const [part,parts,only]=[+process.argv[2],+process.argv[3],process.argv[4]];
const B=globalThis.B=await require('./bench.js')({out:process.env.OUT,fake:true,phone:!!process.env.PHONE});B.blind(true);
(0,eval)(fs.readFileSync(__dirname+'/flood.js','utf8'));
const S=__landSites.filter(s=>s.x!==undefined&&(only?only.split(',').includes(s.id):true)).filter((_,i)=>i%parts===part);
for(const s of S){if(!only&&fs.existsSync(__dirname+'/out/walk/'+s.id+'.json'))continue;const t=Date.now(),e0=B.errs.length;window.__arriveAt=null;travelLand(s.he,s.lat,s.lon);await B.go(1500);await B.go(40000,()=>!window.__arriving);await B.go(1200);
 const r={id:s.id,x:+p.x.toFixed(1),z:+p.z.toFixed(1),y:+p.y.toFixed(2),g:+height(p.x,p.z,p.y).toFixed(2),ok:valid(p.x,p.z,p.y),arr:!window.__arriving,far:+Math.hypot(p.x-s.x,p.z-s.z).toFixed(0),...FLOOD(),errs:B.errs.slice(e0,e0+3).map(e=>String(e).slice(0,300)),ms:Date.now()-t};
 fs.writeFileSync(__dirname+'/out/walk/'+s.id+'.json',JSON.stringify(r));B.say(JSON.stringify(r))}
process.exit(0)})();

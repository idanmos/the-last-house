const fs=require('fs'),assert=require('assert');
(async()=>{
 const R=await import('../dist/vendor/rapier.js'),Three=await import('../dist/vendor/three.js');
 await R.init();assert.equal(typeof Three.WebGPURenderer,'function');
 new Function('fs','R','assert',['engine','sculpt','saddle'].map(s=>fs.readFileSync('dist/'+s+'.js','utf8')).join('\n')+`
 const [bay,head]=readBronze(fs.readFileSync('dist/rider.glb').buffer);
 assert(bay.b.length>bayHorse.b.length&&head.b.length>faceSculpt.b.length);
 const sling=slingPhysics(R),p={gait:1,phase:0,bank:.1,accel:1};let lo=1,hi=-1;
 for(let i=0;i<260;i++){
 p.phase=i*.13;p.accel=i<130?4:-4;let q=sling(p,i/60,.05*Math.sin(p.phase));
 assert(q.every(Number.isFinite));lo=Math.min(lo,q[2]);hi=Math.max(hi,q[2])
 }
 assert(hi-lo>.04);console.log('Blender meshes',bay.ix.length/3,head.ix.length/3,'Rapier excursion',hi-lo)
 `)(fs,R,assert)
})()

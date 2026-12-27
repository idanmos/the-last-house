// node srv.js <port> <hash> : keeps the game up; POST javascript to run it. 'B' is the bench.
(async()=>{const B=globalThis.B=await require('./bench.js')({out:process.env.OUT||'/root/lh/out122',hash:process.argv[3]||'',W:+(process.env.W||800),H:+(process.env.H||450),fake:!!process.env.FAKE,phone:!!process.env.PHONE});
B.req=require;let q=Promise.resolve();B.pic=async(f,n=2)=>{B.blind(false);for(let i=0;i<n;i++){__threeEng.renderer.shadowMap.needsUpdate=true;await B.frame()}B.shot('/root/lh/h/'+f+'.jpg');B.blind(true)};
B.at=async(x,z,y,yw=0,pt=-.05,dist)=>{p.x=x;p.z=z;p.y=height(x,z,y??1e4);yaw=p.heading=yw;pitch=pt;if(dist!=null)distance=dist;if(p.riding)toggleRide();await B.go(500);await B.go(40000,()=>!window.__arriving)};
B.eval=(code)=>(0,eval)('(async()=>{'+code+'})()');
B.idle=setInterval(()=>{q=q.then(()=>B.frame())},400);
require('http').createServer((r,s)=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{q=q.then(async()=>{const e0=B.errs.length;let o;try{o=await B.eval(b)}catch(e){o='ERR '+e.stack}s.end((typeof o==='string'?o:JSON.stringify(o))+(B.errs.length>e0?'\nERRS '+B.errs.slice(e0,e0+4).join('\n').slice(0,900):'')+'\n')})})}).listen(+process.argv[2]);B.say('listening')})();

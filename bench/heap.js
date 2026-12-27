// real heap after a collection: node --expose-gc heap.js <out>
(async()=>{const B=await require('./bench.js')({out:process.argv[2],phone:true,fake:true,hash:''});await B.go(6000);gc();gc();const m=process.memoryUsage();console.log('HEAP',process.argv[2],Math.round(m.heapUsed/1e6),'MB, buffers',Math.round(m.arrayBuffers/1e6));process.exit(0)})();

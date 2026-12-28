// GL calls per frame on the phone build: node glcount.js PORT x z yaw low minute frames
const {chromium}=require('playwright');const [,,PORT,x,z,yw,low,HOUR='345']=process.argv;(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const pg=await b.newPage({viewport:{width:440,height:724},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',hasTouch:true,isMobile:true});pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.addInitScript(([l])=>{if(l==='1'){localStorage.setItem('house.lowfx','1');localStorage.setItem('house.res','.64');localStorage.setItem('house.pace','{"s":0.64,"aim":30,"low":true}')}
 const P=WebGL2RenderingContext.prototype,C=window.__C={n:{},drew:0,breaks:0,brk:{},by:0,pass:0};
 for(const k of Object.getOwnPropertyNames(P)){let d=Object.getOwnPropertyDescriptor(P,k);if(typeof d.value!=='function')continue;const f=d.value;P[k]=function(...a){C.n[k]=(C.n[k]||0)+1;
  if(k==='bindFramebuffer'||k==='blitFramebuffer'){if(C.drew)C.pass++;C.drew=0}
  if(/^draw(Arrays|Elements)/.test(k))C.drew=1;
  if(/^(texSubImage|texImage|bufferSubData|bufferData|generateMipmap|readPixels|copyTex)/.test(k)){let by=0;for(const v of a)if(ArrayBuffer.isView(v))by=v.byteLength;if(k==='bufferSubData'&&a[4])by=a[4]*(a[2].BYTES_PER_ELEMENT||1);if(k==='bufferData'&&typeof a[1]==='number')by=a[1];C.by+=by;if(C.drew){C.breaks++;C.brk[k]=(C.brk[k]||0)+1}}
  return f.apply(this,a)}}},[low]);
await pg.goto(`http://localhost:${PORT}/index.html?notitle`,{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:200000});
await pg.evaluate(async([x,z,y,HR])=>{chooseTime(HR);p.x=x;p.z=z||pilgrimZ(x);p.y=height(x,p.z);freeSpot();yaw=p.heading=y;distance=5;pitch=.05;await new Promise(r=>setTimeout(r,25000))},[+x,+z,+yw,+HOUR]);
await pg.evaluate(()=>{const C=__C;C.n={};C.breaks=C.pass=C.by=0;C.brk={};window._f=0;__frameFX.push(()=>_f++)});await pg.waitForTimeout(20000);
console.log(await pg.evaluate(()=>{const C=__C,F=_f;const r=o=>Object.entries(o).map(([k,v])=>[k,+(v/F).toFixed(1)]).filter(q=>q[1]>=.1).sort((a,b)=>b[1]-a[1]).map(q=>q.join(' ')).join(', ');return 'frames '+F+' passes '+(C.pass/F).toFixed(1)+' midpass uploads '+(C.breaks/F).toFixed(1)+' KB '+(C.by/F/1024|0)+'\nmid: '+r(C.brk)+'\nall: '+r(C.n)}));await b.close()})();

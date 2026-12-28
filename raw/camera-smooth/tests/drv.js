// keeps game pages open: POST /<name>?at=..&kind=..&port=..  opens; POST /<name>/eval runs a body of an async function; /<name>/shot?f=
const {chromium,devices}=require('playwright'),http=require('http');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const P={};
http.createServer(async(q,r)=>{const u=new URL(q.url,'http://x'),[,n,op]=u.pathname.split('/');let s='';for await(const c of q)s+=c;try{let out='ok';
 if(!op){const kind=u.searchParams.get('kind')||'pc',at=u.searchParams.get('at'),port=u.searchParams.get('port')||8768;const w=+(u.searchParams.get('w')||320),h=+(u.searchParams.get('h')||180);
  const c=await b.newContext(kind==='phone'?{...devices['iPhone 13'],viewport:{width:200,height:360},deviceScaleFactor:1}:{viewport:{width:w,height:h}});const g=P[n]=await c.newPage();g.log=[];g.on('pageerror',e=>g.log.push('ERR '+e.message));g.on('console',m=>{if(/warn|error/.test(m.type())&&!/GL Driver|GPU stall/.test(m.text()))g.log.push(m.text().slice(0,300))});
  g.goto(`http://localhost:${port}/index.html?notitle`+(kind==='phone'?'':'&packs=0')+(at?'&at='+at:'')).catch(e=>g.log.push(String(e)))}
 else if(op==='wait'){await P[n].waitForFunction(()=>document.getElementById('load').hidden&&!window.__arriving,null,{timeout:500000,polling:500})}
 else if(op==='eval')out=JSON.stringify(await P[n].evaluate('(async()=>{'+s+'})()'));
 else if(op==='log')out=P[n].log.join('\n');
 else if(op==='shot')await P[n].screenshot({path:u.searchParams.get('f')});
 else if(op==='close')await P[n].context().close();
 r.end(String(out)+'\n')}catch(e){r.end('FAIL '+e.message+'\n')}}).listen(9000)})();

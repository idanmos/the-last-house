const fs=require('fs');const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const pre=process.argv[2]||'';
for(const f of fs.readdirSync(__dirname+'/html').filter(f=>f.startsWith(pre)&&f.endsWith('.html'))){
 const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:2});
 await p.goto('file://'+__dirname+'/html/'+f);await p.waitForTimeout(1200);
 await p.screenshot({path:__dirname+'/shots/'+f.replace('.html','.jpg'),type:'jpeg',quality:85});await p.close();}
await b.close();})();

const {chromium}=require('playwright'),http=require('http'),fs=require('fs');
http.createServer((q,r)=>{const f='/tmp/ar/'+q.url.split('?')[0].slice(1);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.setHeader('content-type',f.endsWith('html')?'text/html':f.endsWith('js')?'text/javascript':'application/octet-stream');r.end(d)})}).listen(8123);
const H={
 walk1:{id:1,gait:1,phase:.4,cloth:0xcbb189,head:0xe8dcc0,skin:0xa26c49},walk2:{id:2,gait:1,phase:2.1,cloth:0x9a5b3c,head:0xd9c9a4,skin:0xb5744d,mantle:1,mantleC:0x6d3b2c},
 walk3:{id:4,gait:1,phase:3.6,cloth:0x6f7f86,head:0xefe6d2,skin:0xa0603b},walk4:{id:6,gait:1,phase:5,cloth:0xe3d3b0,skin:0xbf8a62,mantle:1,mantleC:0xefe4cc},
 stand1:{id:3,t:5,cloth:0xb08a55,head:0xc9b489,skin:0xa26c49},stand2:{id:8,t:9,cloth:0xe8dcc2,mantle:1,mantleC:0x8d2f2a,skin:0xbf8a62},stand3:{id:9,t:2,cloth:0x54708a,skin:0xd2996d,mantle:1,mantleC:0xe9dcc0},
 talk1:{id:10,t:4,cloth:0xd9c39a,head:0xe9dfca,skin:0xa0603b,pose:{talk:1}},talk2:{id:11,t:7,cloth:0x7c3f2e,skin:0xb5744d,mantle:1,mantleC:0xd8c49c,pose:{talk:1}},point:{id:12,t:4,cloth:0xe6d8b8,skin:0xbf8a62,mantle:1,mantleC:0x35506b,pose:{wave:.8}},
 w1:{id:13,f:1,gait:1,phase:.9,cloth:0x9c6b4a,mantleC:0xe2cfa6,skin:0xbf8a62},w2:{id:14,f:1,t:6,cloth:0x6b7d5a,mantleC:0xc7a36b,skin:0xd2996d},w3:{id:16,f:1,gait:1,phase:3.4,cloth:0xa8492f,mantleC:0xeee0c4,skin:0xa26c49},
 sit1:{id:15,t:3,cloth:0xc7ae82,head:0xe6d9bb,skin:0xa26c49,pose:{house:{sit:.42,act:'rest'}}},soldier:{id:17,t:3,cloth:0x9b3a2a,soldier:1,skin:0xbf8a62},soldier2:{id:18,t:8,cloth:0x9b3a2a,soldier:1,skin:0xb5744d}};
const C={c_walk1:{gait:1,phase:.1,load:0,k:0,id:1},c_walk2:{gait:1,phase:.45,load:1,k:3,id:2},c_walk3:{gait:1,phase:.75,load:2,k:2,id:3},c_stand:{load:3,k:1,id:4,look:.5},c_sit:{sit:1,load:-1,saddled:1,k:4,id:5,look:-.4},c_sit2:{sit:1,load:1,k:3,id:6,look:.3},camp:{camp:1}};
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('console',m=>console.log(m.text().slice(0,300)));p.on('pageerror',e=>console.log('ERR',e.message.slice(0,400)));
await p.goto('http://localhost:8123/ex.html');await p.waitForTimeout(500);for(const o of Object.values(H))await p.evaluate(o=>{human(o)},o);await p.waitForTimeout(2500);
for(const [k,o] of Object.entries(H)){try{const r=await p.evaluate(o=>human(o),o);fs.writeFileSync('ex/'+k+'.json',JSON.stringify(r));if(k==='walk1'||k==='w1'||k==='soldier')console.log(k,r.map(x=>x.name+':'+x.tex+':'+(x.attrs||'')).join(' '))}catch(e){console.log(k,e.message.slice(0,500))}}
for(const [k,o] of Object.entries(C)){try{const r=await p.evaluate(o=>camel(o),o);fs.writeFileSync('ex/'+k+'.json',JSON.stringify(r));console.log(k,r.map(x=>x.name).join(','))}catch(e){console.log(k,e.message.slice(0,500))}}
await b.close();process.exit()})();

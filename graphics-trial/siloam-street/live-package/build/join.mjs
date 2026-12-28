// Joins the packed pieces into the files the live game loads (street/*.txt), and leaves room for few file slots.
import fs from 'fs'; import zlib from 'zlib'; import {execSync} from 'child_process';
const out='../../live/street/'; fs.mkdirSync(out,{recursive:true}); let a=[]; for(let i=0;i<4;i++)a.push(...JSON.parse(fs.readFileSync(`w/list_${i}.json`))); a.sort((x,y)=>x.k-y.k); const rd=n=>fs.readFileSync('w/'+n+'.txt','utf8');
const [head,ground]=execSync('python3 ground.py',{maxBuffer:1e9}).toString().split('\n');
fs.writeFileSync(out+'base.txt',[JSON.stringify({...JSON.parse(head),cells:a}),ground,...a.map(c=>rd(c.k+'_2'))].join('\n'));
for(let j=0;j*6<a.length;j++)fs.writeFileSync(out+`half${j}.txt`,a.slice(j*6,j*6+6).map(c=>rd(c.k+'_1')).join('\n'));
a.forEach((c,i)=>fs.writeFileSync(out+`c${i}.txt`,rd(c.k+'_0')));
const b=f=>fs.readFileSync('../web/t/'+f).toString('base64'); fs.writeFileSync(out+'tex.txt',[...Array(10)].map((_,i)=>b(`d${i}.webp`)).concat([...Array(10)].map((_,i)=>b(`n${i}.jpg`)),b('skin.webp'),b('skina.png')).join('\n'));
const P=JSON.parse(fs.readFileSync('../web/p/list.json')); delete P.m0; for(const k in P)fs.writeFileSync(out+k+'.txt',JSON.stringify(P[k])+'\n'+fs.readFileSync(`../web/p/${k}.txt`));
let n=0,s=0; for(const f of fs.readdirSync(out)){n++;s+=fs.statSync(out+f).size} console.log(n,'files',(s/1e6).toFixed(1),'MB, cells',a.length,'triangles',[0,1,2].map(l=>a.reduce((x,c)=>x+c.l[l].i/3,0)|0));

// node ex1.js file... : Hebrew string literals that have no English yet
const fs=require('fs');global.window={};eval(fs.readFileSync('../gnew/lang_en.js','utf8'));const seen=new Set();
for(const f of process.argv.slice(2)){const s=fs.readFileSync(f,'utf8').replace(/^\s*\/\/.*$/gm,'').replace(/ \/\/ [^'"`\n]*$/gm,'');for(const m of s.matchAll(/'((?:[^'\\\n]|\\.)*)'|`([^`]*)`/g)){const q=(m[1]??m[2]).replace(/\\'/g,"'");if(/[א-ת]/.test(q)&&!window.__EN[q]&&!seen.has(q)){seen.add(q);console.log(q)}}}

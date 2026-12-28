rm -rf ../web/w; for i in 0 1 2 3; do node pack.mjs $i/4 >/dev/null & done; wait
node -e "const fs=require('fs');let a=[];for(let i=0;i<4;i++){a.push(...JSON.parse(fs.readFileSync('../web/w/list_'+i+'.json')));fs.unlinkSync('../web/w/list_'+i+'.json')}a.sort((x,y)=>x.k-y.k);fs.writeFileSync('../web/w/list.json',JSON.stringify(a));console.log(a.length,'pieces')"
python3 ground.py | tail -1
node -e "const fs=require('fs'),a=require('../web/w/list.json');fs.writeFileSync('../web/w/far.txt',a.map(c=>fs.readFileSync('../web/w/'+c.k+'_2.txt','utf8')).join('\n'));a.forEach(c=>fs.unlinkSync('../web/w/'+c.k+'_2.txt'))"

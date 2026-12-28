// Run node offline/render-test.cjs from the repository root. Times are diagnostic only.
const fs=require('fs'),source=f=>fs.readFileSync('dist/'+f+'.js','utf8');
const s=fs.readFileSync('check.cjs','utf8'),world=new Function('fs',s.slice(s.indexOf('const source='),s.indexOf('const sites='))+';return world')(fs);
// Alternate order to reduce timing bias. Check every output byte, including animated water and motion.
const cam=source('game').slice(source('game').indexOf('function camera'),source('game').indexOf('const clockMenu')),sites=source('game').split('const sites=')[1].split('];')[0]+']';
new Function('fs',world+'\n'+cam+'\n' + `
const [bay,headShape]=readBronze(fs.readFileSync('dist/rider.glb').buffer);Object.assign(bayHorse,bay);Object.assign(faceSculpt,headShape);
surfaces();sky=atmosphere();temple();city();placeLamps();finalize();flow=false;illuminate(9.15,true);populate();
let current=22,first=false,time=0,distance=4.23,yaw=PI-.034,pitch=.007;
const p={riding:false,gait:0,pace:0,phase:0,heading:yaw};
const places=${sites};
const W=776,H=533;
let res;
function callback(){return {width:W,height:H,getContext:()=>({createImageData:(w,h)=>({data:new Uint8Array(w*h*4)}),putImageData:im=>res=Buffer.from(im.data.buffer)})}}
let engines=[software(callback(),false),software(callback(),true)],tot=[0,0];
for(let [file,idx,dist,pose] of [
 ['warm',22,4.23],['warm',22,4.23],['start',22,4.23],['steps',6,4.23,[-859,-164.4,PI/2,-.10]],['dialog',6,0,[-859,-154.61,PI/2,-.106]],['gate',0,0,[.7,53.4,-.035,.264]],['ridge',14,4.9,[0,744,0,-.041]],['produce',22,0,[-58.895,-355.28,-1.596,-.515]],['water',12,3.76,[roadEast(327.3),327.3,atan2(roadEast(336)-roadEast(327.3),-8.7),-.18]]
]){
 current=idx;lens='follow';let [x,z,a,b]=pose||places[idx].slice(1);yaw=a;pitch=b;distance=dist;first=!distance;
 Object.assign(p,{x,z,heading:yaw,y:height(x,z)});
 let [c,show]=camera(W/H),parts=visible(c),meshes=actors(p,1,c,show),times=[[],[]];
 for(let n=0;n<6;n++){
   let prev;
   for(let i=0;i<2;i++){
     let id=(n+i)%2,begin=performance.now();
     engines[id](c,parts,meshes,1+n*.15);let ms=performance.now()-begin;
     times[id].push(ms);if(!i)prev=res;else if(!prev.equals(res))throw Error('pixels differ in '+file)
   }
 }
 let median=times.map(a=>Math.round((a.sort((a,b)=>a-b)[2]+a[3])/2));
 if(file!=='warm')for(let i=0;i<2;i++)tot[i]+=median[i];
 console.log(file,parts.length,median)
}
console.log('Matched every pixel. Sum of seven median times, CPU ms',tot,'reduction %',(100-100*tot[1]/tot[0]).toFixed(1))
`)(fs)

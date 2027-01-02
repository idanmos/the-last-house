import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync('src/people/draw.js','utf8');
const calls=[];
let done=false, ready=false;
const splash={hidden:false,classList:{contains:key=>key==='done'&&done}};
const w={__threeEng:{}};
const gait={on:true,put(){calls.push('queue');return ready}};
const draw=new Function('window','$','horse','ridden',src.slice(0,src.indexOf('function actors('))+'return drawMount;')(
  w,()=>splash,(_q,_t,hide)=>calls.push(['fallback',hide]),(_q,_t,hide)=>calls.push(['rider',hide]));
function check(g,rider,expected){
  calls.length=0;
  draw({},0,g,rider,rider);
  assert.deepEqual(calls,expected);
}
check(gait,false,['queue']);
check(gait,true,['queue']);
check(null,false,[['fallback',false]]);
check({...gait,on:false},true,['queue',['fallback',true]]);
w.__threeEng=null;
check(gait,true,['queue',['fallback',true]]);
w.__threeEng={};
done=true;
check(gait,false,['queue',['fallback',false]]);
done=false;
splash.hidden=true;
check(gait,true,['queue',['fallback',true]]);
ready=true;
check(gait,true,['queue',['rider',true]]);
check(gait,false,['queue']);
console.log('PASS mount queue, loading curtain, fade, fallback, rider and idle mount');

// remote.js: the phone as a remote control. The page of #remote alone (jsdom), and then the game, both in a pretended live room.
const fs=require('fs'),path=require('path'),{JSDOM,VirtualConsole}=require('jsdom'),out=path.join(__dirname,'../game');
const zz=(n)=>new Promise(r=>setTimeout(r,n)),ok=(n,p,i='')=>console.log((p?'PASS ':'FAIL ')+n+'  '+i);
// a room of two devices of one person
const all={},ears=[],tell=()=>ears.forEach(f=>f());
const side=(me)=>({presence:async(q)=>{const a=all[me]||={presence:{}};a.presence={...a.presence,...q};a.updatedAt=Date.now();setTimeout(tell,20)},
 onPeers(f){const g=()=>f({peers:Object.entries(all).map(([k,v])=>({peer:k,isMe:true,sameTab:k===me,...v}))});ears.push(g);setTimeout(g,5)}});
(async()=>{
 const ran=[],vc=new VirtualConsole(),bad=[];vc.on('jsdomError',e=>bad.push(String(e.message).slice(0,200)));
 const web=require('http').createServer((q,r)=>{const f=q.url.slice(1).split('?')[0];ran.push(f);if(!fs.existsSync(out+'/'+f)){r.statusCode=404;return r.end()}r.end(fs.readFileSync(out+'/'+f))});await new Promise(r=>web.listen(8911,'127.0.0.1',r));
 const dom=new JSDOM(fs.readFileSync(out+'/index.html','utf8').replace('<head>','<head><script>window.claude={use:async()=>window.__room}</script>'),{url:'http://127.0.0.1:8911/index.html#remote',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,
  resources:'usable',
  beforeParse(w){w.__room=side('phone');w.fetch=(u)=>{ran.push('fetch '+u);return new Promise(()=>{})};w.HTMLElement.prototype.setPointerCapture=function(){}}});
 const w=dom.window,d=w.document;await zz(1500);
 ok('only the remote is loaded',ran.filter(f=>/js|fetch/.test(f)).join()==='pad.js',ran.join(' '));ok('its page is there',d.querySelectorAll('#keys button').length===5&&!d.getElementById('game'),d.getElementById('state').textContent);
 const ev=(el,t,x,y)=>{const e=new w.Event(t,{bubbles:true});Object.assign(e,{pointerId:1,clientX:x,clientY:y});el.dispatchEvent(e)},S=()=>all.phone.presence,$=(i)=>d.getElementById(i),key=(i)=>d.querySelector(`#keys [data-i="${i}"]`);
 if(process.argv[2]==='pad'){console.log(bad);process.exit(0)}
 const B=await (async()=>{globalThis.claude={use:async()=>side('computer')};return require('./bench.js')({hash:'',fake:true})})();
 await B.go(1500);B.go2=async(ms)=>{const e=Date.now()+ms;while(Date.now()<e)await B.frame()};
 ok('the game answers',S&&all.computer?.presence.game===1);ok('the phone says so',/·/.test($('state').textContent),$('state').textContent);
 crowd.length=0;p.x=-140;p.z=-315;p.y=height(p.x,p.z,1e4);yaw=1.1;freeSpot();await B.go2(1500);const at=()=>[p.x,p.z],far=(a)=>Math.hypot(p.x-a[0],p.z-a[1]);
 let a=at(),y0=yaw;ev($('zone'),'pointerdown',100,100);ev($('zone'),'pointermove',100,40);await B.go2(1500);const walk=far(a);ok('the stick walks',walk>0.8,walk.toFixed(2)+' m');
 ev($('zone'),'pointermove',100,10);p.x=-140;p.z=-315;p.y=height(p.x,p.z,1e4);yaw=1.1;freeSpot();await B.go2(500);a=at();await B.go2(1500);ok('pushed to the end, faster',far(a)>walk*1.3&&pad.dash,far(a).toFixed(2)+' m');
 ev($('zone'),'lostpointercapture',100,10);await B.go2(700);a=at();await B.go2(700);ok('let go, stands',far(a)<0.05);
 y0=yaw;ev($('look'),'pointerdown',50,50);ev($('look'),'pointermove',110,50);ev($('look'),'lostpointercapture',110,50);await B.go2(900);ok('a drag turns the view',Math.abs(yaw-y0)>0.1,(yaw-y0).toFixed(2));
 ev(key(8),'pointerdown',0,0);ev(key(8),'lostpointercapture',0,0);await B.go2(500);ok('map opens',panel.open);ev(key(1),'pointerdown',0,0);ev(key(1),'lostpointercapture',0,0);await B.go2(500);ok('and closes',!panel.open);
 ev(key(3),'pointerdown',0,0);ev(key(3),'lostpointercapture',0,0);await B.go2(500);const box=B.d.getElementById('mWheel');ok('the wheel of the animals',box&&!box.hidden,'');
 ev(key(1),'pointerdown',0,0);ev(key(1),'lostpointercapture',0,0);await B.go2(400);
 let hits=[];const was=__battle.pad,on=__battle.on;__battle.on=true;__battle.pad=(c)=>hits.push(c);for(const i of [0,1,3]){ev(key(i),'pointerdown',0,0);ev(key(i),'lostpointercapture',0,0);await B.go2(400)}__battle.on=on;__battle.pad=was;ok('in a fight: strike, parry, weapon',hits.join()==='KeyE,KeyQ,KeyX',hits.join());
 ev($('zone'),'pointerdown',100,100);ev($('zone'),'pointermove',100,40);await B.go2(300);w.close();await B.go2(1600);a=at();await B.go2(700);ok('a phone that falls silent lets go',far(a)<0.05,far(a).toFixed(2));
 delete all.phone;tell();ok('and is told goodbye',/נותק/.test(B.d.getElementById('toast').innerText||B.d.getElementById('toast').textContent));
 ok('no errors',!B.errs.length&&!bad.length,[...B.errs,...bad].slice(0,3).join(' | ').slice(0,500));process.exit(0)})().catch(e=>{console.log(e.stack);process.exit(1)});

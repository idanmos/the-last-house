// game.js
'use strict';
const $=id=>document.getElementById(id);
// Frame pacing: the average of 45 frame times (without the 5 longest) sets the render resolution, so a picture that jumps between 30 and 60 counts as slow.
// The first 25 seconds of play measure the device (up to 50 while it is still far too slow) and turn two knobs: the resolution (scale) and window.__detail, 0 to 1: how much of the city
// is held in full detail, how many people are full figures, the size of the crowd and the reach of trees and plants. Then the level is held:
// changes in mid-play look bad. If play stays choppy for about ten seconds, it steps down once, behind an open menu when there is one, and never back up.
// The held level is remembered (the next start only checks it, 8 seconds), with the level that proved too much (cap); a new version measures again.
// Measuring: one test tells whether pixels are what holds it back. If they are, resolution goes first; if not, detail. Only when both are spent
// does it settle for 30. window.__lowFx (no AO, far shadow and bloom, see three_post.js) is for devices that miss 30 even at the lowest setting.
const resPace={scale:1,aim:60,trying:false,before:0,again:false,helps:null,top:9,dTop:9,last:'',ring:[],wait:0,ms:0,V:1460,left:25000,held:false,bad:0,stepped:false,cap:null,
 init(){let s=1,d=portable?.6:1;try{const n=window.houseLaunch?.renderer||'';
   if(/Mali-(T|G[1-5]\d)|Adreno \(TM\) [3-5]\d\d|PowerVR/i.test(n)){s=.72;d=.3}else if(/Mali|Adreno \(TM\) 6/i.test(n)){s=.84;d=.45}else if(/Intel/i.test(n)){s=.88;d=.7}
   const k=JSON.parse(localStorage.getItem('house.pace')||'null');if(k&&k.v===this.V&&Number.isFinite(k.s)&&Number.isFinite(k.d)){s=clamp(k.s,.64,1.2);this.aim=k.aim===30?30:60;d=clamp(k.d,0,1);this.left=8000;if(Array.isArray(k.cap)&&k.cap.length===2&&k.cap.every(Number.isFinite)){this.cap=k.cap;this.top=k.cap[0]+.001;this.dTop=k.cap[1]+.001}window.__lowFx0=!!k.low}}catch{}window.__lowFx=!!window.__lowFx0;window.__detail=d;this.scale=s},
 set(s,aim=this.aim,low=!!window.__lowFx,d=window.__detail){this.last=d>window.__detail?'d':s>this.scale?'s':'';this.wait=d===window.__detail?20:45;this.scale=s;this.aim=aim;window.__lowFx=low;window.__detail=d;this.ring.length=0;
  if(!this.trying)this.save()},
 save(){try{localStorage.setItem('house.pace',JSON.stringify({v:this.V,s:+this.scale.toFixed(3),aim:this.aim,d:+window.__detail.toFixed(2),low:!!window.__lowFx,cap:this.cap}))}catch{}},
 less(by=.2){this.set(this.scale,this.aim,!!window.__lowFx,max(0,window.__detail-by))},
 more(){if(window.__detail+.1<min(1.001,this.dTop)){this.set(this.scale,this.aim,!!window.__lowFx,min(1,window.__detail+.1));return true}},
 // held: ten seconds in a row far below the aim are worth one step down, at once in an open menu, else after sixteen
 watch(m){const slow=m>(this.aim===60?27:42);this.bad=slow?this.bad+m*.045:0;if(this.stepped||this.bad<10||!document.querySelector('dialog[open]')&&this.bad<16)return;
  this.stepped=true;const s=max(.64,this.scale*.88),d=max(0,window.__detail-.25);this.cap=[s,d];this.set(s,30,!!window.__lowFx||d===0&&s===.64,d)},
 add(ms){if(!(ms>0&&ms<250))return;this.left-=ms;if(this.wait>0){this.wait--;return}const r=this.ring;r.push(ms);if(r.length<45)return;
  const m=this.ms=[...r].sort((a,b)=>a-b).slice(0,40).reduce((a,b)=>a+b)/40,s=this.scale,d=window.__detail;r.length=0;
  if(this.held)return this.watch(m);
  if(this.left<=0&&!this.trying&&(m<=(this.aim===30?34.5:38)||this.left<-25000)){this.held=true;this.save();return}
  // Retain a useful reduction or restore the actual pre-probe scale.
  if(this.trying){this.trying=false;this.helps=m<=20.5||m<this.before*.8;this.set(this.helps?s:this.beforeScale);return}
  if(this.aim===60){
   if(m>20.5){
    if(this.last==='d'){this.dTop=d-.01;this.less(.1);return}            // the last bit of detail was too much
    this.top=s-.02;
    if(this.helps===null&&m>27&&s>.8){this.trying=true;this.beforeScale=s;this.before=m;this.set(.64)}  // the one test
    else if(this.helps!==false&&s>.8)this.set(max(.64,s*.92));
    else if(d>.01){this.dTop=d-.01;this.less()}
    else if(this.helps!==false&&s>.64)this.set(max(.64,s*.92));else this.set(min(s,.88),30,false,.3)}
   else if(m<18.4){this.last='';if(s+.068<min(1.2,this.top))this.set(s+.068);else if(!this.more()){this.top+=.001;this.dTop+=.002}} // what was too much a while ago may fit now
  }else if(m<18.4){this.top=this.dTop=9;this.set(s,60,false)}
  // between 38 and 55 pictures a second with a sharp picture: a little less sharp may give the full 60, so that is tried once before more pixels are
  else if(m<27&&s>.8&&!this.again&&!window.__lowFx){this.again=true;this.helps=true;this.top=this.dTop=9;this.left=max(this.left,15000);this.set(max(.8,s*.85),60,false)}
  else if(m>34.5){if(this.last==='d')this.dTop=d-.01;if(d>.01)this.less();else if(s>.64)this.set(max(.64,s*.88));else if(!window.__lowFx)this.set(s,30,true)}
  else if(m<31.5&&!window.__lowFx){this.last='';if(s<1.2)this.set(min(1.2,s+.068));else if(!this.more())this.dTop+=.002}}};
resPace.init();

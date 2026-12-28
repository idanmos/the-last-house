// mind-beasts.js: the wits of the animals: sheep and goats as a flock, the dog that guards it, the strays of the streets, donkeys and mules on the halter.
// Hens have their own (country.js). As in mind.js nothing is moved here: b.tx, b.tz and b.want (metres a second) go to the mover, and
// b.low, b.lie, b.turnTo tell the picture where the head is and whether the animal lies down.
// Sheep keep together, run together from what frightens them and lie down to chew in the midday heat; goats range wider and are bolder.
{
const M=__mind,R=M.R,far=M.far,me=M.me;
// the shepherd looks for the next pasture: open ground, not a field that is sown (Mishnah Bava Kamma 6:2) nor a road; at noon he stays, at dusk he goes back
M.pasture=(n,W)=>{const h=n.fold??=[n.x,n.z],back=W.dusk||W.night,at=back?h:null;if(W.heat>.75&&n.grazed>2){n.grazed=0;return {stand:1,face:n.angle,stay:R(60,110),house:{sit:0}}}
 for(let i=0;i<14;i++){const a=R(0,6.283),d=R(9,22),x=at?at[0]+cos(a)*3:n.x+cos(a)*d,z=at?at[1]+sin(a)*3:n.z+sin(a)*d;
  if(!at&&(hypot(x-h[0],z-h[1])>70||window.__life?.inField(x,z)>=0||window.__regions?.onRoad?.(x,z,5)))continue;if(M.standing(x,z,n.y,.6)==null||!M.reach(n,x,z))continue;n.grazed=(n.grazed||0)+1;return {x,z,stay:back?R(60,120):R(25,55)}}
 return null};
const clear=(x,z,y)=>M.standing(x,z,y,.3)!=null;
const head=(b,x,z,v)=>{b.tx=x;b.tz=z;b.want=v};
const away=(b,x,z,d,v)=>{const a=atan2(b.z-z,b.x-x);for(const o of [0,.6,-.6,1.3,-1.3]){const u=b.x+cos(a+o)*d,w=b.z+sin(a+o)*d;if(clear(u,w,b.y)){head(b,u,w,v);return}}};
// the flock as a whole: its middle, and what frightened it
const herds=new Map();
const herdOf=L=>{let h=herds.get(L);if(!h)herds.set(L,h={at:-1,list:[],fear:0});if(time-h.at>.5){h.at=time;h.list=flock.filter(b=>b.leader===L&&!b.dog);let x=0,z=0;for(const b of h.list){x+=b.x;z+=b.z}const k=h.list.length||1;h.x=x/k;h.z=z/k;if(herds.size>40)for(const q of herds.keys())if(!crowd.includes(q))herds.delete(q)}return h};
const scare=(b,r)=>{const d=hypot(me.x-b.x,me.z-b.z);return me.fast&&d<r*(me.riding?1.7:1.2)||d<r*.28&&me.sp>1.2&&!(b.trust>.3)?d:0};
function sheepMind(b,h,W){
 const L=b.leader,wide=b.goat?1.5:1,dL=far(b,L),walks=L.goal&&!L.goal.here&&L.tx!==undefined||L.gait>.4,dog=h.dog;
 const s=scare(b,b.goat?7:8.5);
 if(s){h.fear=time+1.6;h.fx=me.x;h.fz=me.z}
 if(h.fear>time&&hypot(b.x-h.fx,b.z-h.fz)<16){b.st='flee';b.until=time+R(.8,1.6);const a=atan2(b.z-h.fz,b.x-h.fx),x=b.x+cos(a)*6+(h.x-b.x)*.5,z=b.z+sin(a)*6+(h.z-b.z)*.5;clear(x,z,b.y)?head(b,x,z,R(2.6,3.4)):away(b,h.fx,h.fz,5,3);return} // together, and away
 if(b.st==='flee'){b.st='alert';b.until=time+R(2,4);b.want=0;b.turnTo=[h.fx,h.fz];return}
 if(b.until>time&&!(walks&&dL>4*wide&&b.st!=='walk'))return;b.turnTo=null;
 if(walks&&dL>2.6*wide||dL>(b.goat?13:9)){b.st='walk';b.until=time+R(1,2.2);const a=b.id*2.4,r=1.4+(b.id%5)*.7*wide;head(b,L.x+cos(a)*r-sin(L.angle)*1.8,L.z+sin(a)*r+cos(L.angle)*1.8,dL>12?2:1.15);return} // after the shepherd, each in its place behind him
 const rest=(W.heat>.7||W.night)&&!walks;
 if(rest&&Math.random()<.75){b.st='lie';b.until=time+R(20,60);b.want=0;return}
 if(Math.random()<.16){b.st='alert';b.until=time+R(1.5,4);b.want=0;const d=hypot(me.x-b.x,me.z-b.z);b.turnTo=d<18?[me.x,me.z]:null;return}
 {const d=hypot(me.x-b.x,me.z-b.z);if(me.sp<.2&&d<8&&d>1.3&&Math.random()<(b.trust?.6:b.goat?.22:.07)){b.st='walk';b.until=time+R(3,6);const k=1.1/d;head(b,me.x+(b.x-me.x)*k,me.z+(b.z-me.z)*k,.8);b.turnTo=[me.x,me.z];return}} // someone stands still: the bold ones come to smell him
 b.st='graze';b.until=time+R(3,9);const a=(b.course??=R(0,6.283))+R(-.7,.7),d=R(.5,1.6)*wide;b.course=a;let x=b.x+cos(a)*d,z=b.z+sin(a)*d;if(hypot(x-L.x,z-L.z)>7*wide){b.course=atan2(L.z-b.z,L.x-b.x);x=b.x+cos(b.course)*d;z=b.z+sin(b.course)*d}head(b,x,z,.32) // a few steps, a mouthful, a few steps
}
// the dog of the flock: rounds up stragglers, and stands between the flock and a stranger
function guardMind(b,h,W){
 const d=hypot(me.x-h.x,me.z-h.z),lost=h.list.find(s=>far(s,b.leader)>(s.goat?15:11));
 if(d<15&&h.list.length&&!b.tame){const k=min(1,4.5/max(d,1));b.st='guard';b.until=time+.4;const x=h.x+(me.x-h.x)*k,z=h.z+(me.z-h.z)*k;hypot(x-b.x,z-b.z)>1&&clear(x,z,b.y)?head(b,x,z,3):(b.want=0);b.turnTo=[me.x,me.z];if((b.bark||0)<time&&d<11){b.bark=time+R(1.6,5);animalCall('dog',b.x,b.z,.6)}return}
 if(b.until>time)return;b.turnTo=null;
 if(lost){b.st='round';b.until=time+1;const a=atan2(lost.z-h.z,lost.x-h.x);head(b,lost.x+cos(a)*2,lost.z+sin(a)*2,3.2);if(far(b,lost)<3.5){lost.st='walk';lost.until=time+3;head(lost,h.x,h.z,1.9)}return}
 if(W.heat>.6||Math.random()<.5){b.st='lie';b.until=time+R(12,35);b.want=0;return}
 b.st='walk';b.until=time+R(4,8);const a=R(0,6.283);head(b,h.x+cos(a)*7,h.z+sin(a)*7,1.2)
}
// a stray: sleeps in the shade by day, noses about at the ends of the day, keeps its distance and slinks off from whoever comes fast
function strayMind(b,W){
 const d=hypot(me.x-b.x,me.z-b.z),H=b.leader.home;
 if(b.friend>time&&d<40){ // whoever stroked it has a companion for a while
  b.leader.x=H[0]=b.x;b.leader.z=H[1]=b.z;b.until=time+.3;b.turnTo=[me.x,me.z];if(d>2.2){b.st='walk';const a=atan2(b.z-me.z,b.x-me.x);head(b,me.x+cos(a)*1.5,me.z+sin(a)*1.5,min(5,.9+d*.6))}else{b.st='alert';b.want=0}return}
 if(me.fast&&d<9||d<1.6&&!b.tame&&me.sp>1.1){b.st='flee';b.until=time+1.5;away(b,me.x,me.z,8,3.6);if(d<3&&(b.bark||0)<time){b.bark=time+6;animalCall('dog',b.x,b.z,.4)}return}
 if(b.until>time)return;b.turnTo=null;
 if(d<9&&Math.random()<.5){b.st='alert';b.until=time+R(1.5,4);b.want=0;b.turnTo=[me.x,me.z];return}
 if((W.heat>.3||W.night)&&Math.random()<.7){const s=W.night?null:M.shade({x:b.x,z:b.z,y:b.y},10);if(s&&!b.cooled){b.cooled=1;b.st='walk';b.until=time+9;head(b,s.x,s.z,1);return}b.cooled=0;b.st='lie';b.until=time+R(25,70);b.want=0;return}
 b.st='nose';b.until=time+R(3,8);const a=R(0,6.283),r=R(1,b.roam||10),x=H[0]+cos(a)*r,z=H[1]+sin(a)*r;if(clear(x,z,b.y))head(b,x,z,1.1);else b.until=time+.3
}
M.beast=b=>{ // called for each animal of a flock, two or three times a second
 if((b.next||0)>time)return;b.next=time+R(.25,.45);const W=M.look();b.until??=0;b.st??='graze';
 if(!b.dog)sheepMind(b,herdOf(b.leader),W);else if(b.roam)strayMind(b,W);else guardMind(b,herdOf(b.leader),W)};
// the animal that treads the threshing floor or turns the stone of the oil press: it works in spells and rests between them, stands at night, on the Sabbath
// (Exodus 23:12) and, on the open floor, in the rain; it stops for whoever stands in its way and shies at a horse that comes fast. Gives 0 to 1: how much of its pace
M.tread=(g,dt)=>{const b=g.beast,W=M.look(),d=hypot(me.x-g.x,me.z-g.z),X=g.x+sin(g.angle)*1.2,Z=g.z-cos(g.angle)*1.2;let go=1;
 g.spell??=time+R(20,120);if(g.spell<time){g.idle=!g.idle;g.spell=time+(g.idle?R(15,40):R(70,160))}
 if(g.idle||W.sab||W.night||g.open&&W.rain>.3)go=0;
 if(me.fast&&d<9&&(b?.calm||0)<time){g.shy=time+R(2,4);if(b){b.calm=g.shy+12;if(Math.random()<.4)animalCall('donkey',b.x,b.z,.6)}}
 if(g.shy>time||hypot(me.x-X,me.z-Z)<1.5||b&&hypot(me.x-b.x,me.z-b.z)<1.5)go=0;
 if(b)b.turnTo=!go&&d<7?[me.x,me.z]:null;
 return g.go=mix(g.go??go,go,min(1,dt*2.5))};
// the donkey on the halter: balks at a horse that comes fast, looks at what passes, and crops the wayside when its man stands still
M.donkey=(b,dt)=>{const L=b.leader;if(!b.lead)return 1;const d=hypot(me.x-b.x,me.z-b.z);
 if((b.balk||0)>time){if(far(b,L)>1.3){L.wait=max(L.wait,.5);if(!L.talk&&!L.chat)L.angle+=clamp(deltaTurn(L.angle,atan2(b.x-L.x,L.z-b.z)),-dt*2.5,dt*2.5)}b.turnTo=[me.x,me.z];return 0} // the man turns round and waits for it
 if(me.fast&&d<9&&(b.calm||0)<time){b.balk=time+R(1.6,4);b.calm=b.balk+12;M.tell(L,'balk');if(Math.random()<.4)animalCall('donkey',b.x,b.z,.6);return 0}
 b.turnTo=b.idle&&d<7?[me.x,me.z]:null;return 1};
}

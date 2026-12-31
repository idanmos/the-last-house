// mind-people.js: what people want and how they answer what happens round them (mind.js does the thinking).
// Sources of the habits: women drew water toward evening (Genesis 24:11); prayer at the hour of the afternoon offering, hands spread out (Acts 3:1,
// Ezra 9:5, 1 Kings 8:22); no trade and no work on the Sabbath (Mishnah Shabbat 7); Jews and Samaritans kept apart (John 4:9); beggars sat at the gates
// and by the ways (Acts 3:2, Mark 10:46); Essenes kept quiet and did not chat (War 2.132-133). The weights are guesses.
{
const M=__mind,R=M.R,far=M.far;
// how much each sort of person cares for each thing (1 = as anyone does)
Object.assign(M.kinds,{
 local:   {errand:.9,kin:.8,water:1,buy:1,talk:1,shade:1,eat:.7,pray:.5,alms:.4,home:.5,stroll:.6},
 villager:{errand:1,kin:.8,water:1.3,talk:1.1,shade:1,eat:.8,pray:.4,buy:.6,home:.7,stroll:.6},
 pilgrim: {errand:.4,kin:.9,stroll:1,buy:.8,talk:.8,pray:1.1,water:.6,shade:.8,eat:.7,alms:.7},
 traveler:{kin:1.2,stroll:1.1,shade:1,water:.8,eat:.8,talk:.5},
 pharisee:{errand:.6,pray:2,alms:1.2,talk:.8,stroll:.7,shade:.5,buy:.4,home:.3},
 essene:  {stroll:1,pray:1.6,water:.6,shade:.4,home:.3},
 greek:   {buy:1.3,talk:1,stroll:.9,shade:1,eat:.8,home:.3},
 nabatean:{buy:.8,shade:1.2,talk:.8,stroll:.8,eat:.7},
 farmer:  {work:2.4,water:.9,shade:1,eat:.8,talk:.5,pray:.3,home:.2},
 shepherd:{herd:1.6,shade:1,eat:.6},
 kid:     {kin:1.6,play:2,follow:1.3,water:.4,home:.3,stroll:.8},
 priest:  {stroll:1,talk:.5,pray:.8},
 merchant:{rest:.6},beggar:{},publican:{},soldier:{guard:1.4,patrol:1.25,talk:.15},bandit:{stroll:.6,talk:.6},
});
const folkOf=n=>n.group==='greek'||n.kind==='soldier'?'greek':n.group==='nabatean'?'nabatean':n.people==='samaritan'?'samaritan':'jew';
const lady=n=>!n.kid&&n.kind!=='priest'&&(!n.group||n.group==='villager')&&(n.appearance??n.id)%3===1;
const idle=o=>!o.role&&!o.goal?.with&&!o.talk&&!o.chat&&!o.combat&&!o.cv&&!o.gather&&!o.leaving&&!o.inside&&!o.run&&!o.beggar;
// people near by, from this step's list of walkers (crowd.js)
const round=(n,r,ok)=>{let best=null,b=r*r;for(const o of _walkerList){if(o===n)continue;const dx=o.x-n.x,dz=o.z-n.z,d2=dx*dx+dz*dz;if(d2<b&&abs(o.y-n.y)<1.3&&ok(o)){b=d2;best=o}}return best}; // squared: the whole list is scanned, and hypot is dear
M.round=round;
M.mates=(a,b)=>idle(a)&&idle(b)&&a.group!=='essene'&&b.group!=='essene'&&folkOf(a)===folkOf(b)&&(lady(a)===lady(b)||a.kin===b||b.kin===a)&&(!a.goal||a.goal.do==='stroll')&&(!b.goal||b.goal.do==='stroll'); // who falls into talk with whom
const holy=n=>folkOf(n)==='samaritan'?landGame(32.2009,35.2731):[0,-20]; // Mount Gerizim or the house in Jerusalem
Object.assign(M.wishes,{
 // every = seconds until the wish is full again; when = how much the hour adds; find = where to; there = what happens on arrival
 water:{every:420,when:(n,W)=>W.sab?.1:(W.morning||W.m>times.set-150?1.4:.6+W.heat)*(lady(n)?1.4:.7),
  find:n=>{const s=M.nearest(n,'well',85);if(!s)return null;const q=M.beside(n,s,s.ring||1.2)||M.beside(n,s,2)||M.room(s,n)&&{x:s.x,z:s.z};if(!q)return null;s.by=n;s.till=time+60;return {...q,spot:s,stay:R(9,16),house:{act:'draw'}}}},
 buy:{every:300,when:(n,W)=>W.sab?0:marketOpen()?W.erev?2:1:0,
  find:n=>{const s=round(n,40,o=>o.kind==='merchant'&&!o.beggar&&o.group!=='publican'&&!o.goal?.with&&!o.talk&&!(o.buyer&&o.till>time));if(!s)return null;
   for(const r of [1.15,1.6,2.1])for(const a of [0,.45,-.45]){const x=s.x+sin(s.angle+a)*r,z=s.z-cos(s.angle+a)*r;if(M.standing(x,z,s.y)!=null){s.buyer=n;s.till=time+50;return {x,z,face:atan2(s.x-x,z-s.z),stay:R(7,15),seller:s}}}
   return null},
  there:(n,g)=>{const s=g.seller;if(far(n,s)>3.2)return;n.chat=s.chat=g.stay;n.buddy=s;s.buddy=n;s.cool=n.cool=g.stay+8}},
 talk:{every:200,when:(n,W)=>W.prayer?.4:1,
  find:n=>{if(n.cool>0)return null;const o=round(n,16,o=>idle(o)&&o.cool<=0&&folkOf(o)===folkOf(n)&&lady(o)===lady(n)&&!o.kid&&!o.beggar&&(o.kind==='soldier')===(n.kind==='soldier')&&o.kind!=='merchant'&&o.group!=='publican'&&o.group!=='essene'&&o.kind!=='priest'===(n.kind!=='priest'));if(!o)return null;
   const q=M.beside(n,o,1.15);if(!q)return null;M.quit(o);o.tx=undefined;o.goal={do:'wait',with:n};o.wait=min(12,far(n,o)/n.pace+2);return {...q,with:o,stay:R(9,20)}},
  there:(n,g)=>{const o=g.with;o.goal=null;if(far(n,o)>2.4)return;n.chat=o.chat=g.stay;n.buddy=o;o.buddy=n;o.wait=g.stay;n.cool=o.cool=g.stay+30}},
 shade:{every:260,when:(n,W)=>W.heat*1.5,find:n=>{const s=M.shade(n,15);return s&&{...s,stay:R(20,45),house:n.id%3?{sit:0}:undefined}}},
 eat:{every:500,when:(n,W)=>W.fast||W.rain>.3?0:abs(W.m-times.noon)<80||W.dusk?1:.25,find:(n,W)=>{const s=M.shade(n,12);return s&&{...s,stay:R(18,35),house:{sit:0,act:'eat'}}}},
 pray:{every:900,when:(n,W)=>n.group==='greek'||n.group==='nabatean'?0:W.prayer?2.4:W.m<times.rise+60?.8:.05,
  find:n=>{const [x,z]=holy(n);return {stand:1,face:atan2(x-n.x,n.z-z),stay:R(14,28),house:{act:'pray'}}}},
 kin:{every:12,when:n=>{const k=n.kin;return !k||k.inside||!crowd.includes(k)||far(n,k)>30?0:far(n,k)>3.2?2.5:.1},find:n=>{const k=n.kin,q=M.beside(n,k,1.1);return q&&{...q,run:n.kid&&far(n,k)>6?2.2:0,stay:R(2,5)}}}, // a family keeps together
 alms:{every:600,when:(n,W)=>W.sab?0:1,find:n=>{const b=round(n,24,o=>o.group==='beggar'&&!(o.buyer&&o.till>time));if(!b)return null;const q=M.beside(n,b,1.05);if(!q)return null;b.buyer=n;b.till=time+30;return {...q,stay:R(3,5),poor:b,house:{act:'give'}}},
  there:(n,g)=>{g.poor.chat=2.5;g.poor.buddy=n}},
 home:{every:900,when:(n,W)=>n.leaving?99:W.rain>.45?6:W.night||W.dusk?3:W.erev?1.2:.5,
  find:(n,W,m)=>{const s=M.nearest(n,'door',n.leaving?95:60,s=>!m.shut?.has(s.x)&&M.room(s,n));
   if(s)return {x:s.x,z:s.z,face:s.face,stay:.5,run:W.rain>.45?2.2:0};
   if(!n.leaving)return null;const a=atan2(n.z-p.z,n.x-p.x);for(const o of [0,.5,-.5,1,-1])for(const r of [22,10]){const x=n.x+cos(a+o)*r,z=n.z+sin(a+o)*r;if(M.reach(n,x,z))return {x,z,stay:.1}}return null}, // no door in reach: away down the street
  there:(n,g)=>{if(g.face!=null)M.enter(n,R(60,180))}},
 work:{every:60,when:(n,W)=>W.sab||W.night||W.rain>.3?0:1.2-W.heat*.8,
  find:n=>{const act={barley:'reap',wheat:'reap',thresh:'winnow',plough:'sow'}[n.job]||'pick';for(let i=0;i<5;i++){const a=(n.row??=R(0,6.28))+(i?R(-2,2):0),x=n.x+cos(a)*1.3,z=n.z+sin(a)*1.3;
    if(hypot(x-n.home[0],z-n.home[1])<14&&M.standing(x,z,n.y)!=null)return {x,z,face:a+PI/2,stay:R(5,10),house:{act}};n.row=a+PI+R(-.3,.3)}return null}}, // along the row, and back on the next one
 play:{every:20,when:(n,W)=>W.night||W.rain>.45?0:1,
  find:n=>{const o=round(n,14,o=>o.kid&&!o.inside);if(!o)return null;const run=R(2.2,2.9);if(o.goal?.do!=='play'||o.goal.away){const x=o.x+R(-.8,.8),z=o.z+R(-.8,.8);return {x,z,run,stay:R(.3,1.2)}} // the one who chases
   const a=atan2(n.z-o.z,n.x-o.x)+R(-.8,.8),d=R(4,8);return {x:n.x+cos(a)*d,z:n.z+sin(a)*d,run,away:1,stay:R(.2,.8)}}},
 follow:{every:90,when:(n,W,m)=>me().fast||far(n,p)>16||W.night?0:.5+m.bold,find:n=>{const a=atan2(n.z-p.z,n.x-p.x)+R(-.5,.5),x=p.x+cos(a)*2.9,z=p.z+sin(a)*2.9;return far(n,p)<3.6?{stand:1,face:atan2(p.x-n.x,n.z-p.z),stay:R(2,5)}:{x,z,face:atan2(p.x-x,z-p.z),run:p.pace>1.4?2.4:0,stay:R(1.5,4)}}},
 rest:{every:300,when:(n,W)=>W.heat,find:n=>({stand:1,face:n.angle,stay:R(20,50),house:{sit:0}})},
 herd:{every:45,when:()=>1,find:(n,W)=>M.pasture(n,W)},
 errand:{every:170,when:(n,W)=>W.night||W.rain>.45?0:W.sab?.7:1.1,find:n=>{const s=M.some(n,'door',10,60,s=>M.room(s,n));return s&&{x:s.x,z:s.z,face:s.face,stay:R(4,9),visit:Math.random()<.45}},
  there:(n,g)=>{if(g.visit)M.enter(n,R(30,90))}}, // to a neighbour's door: some are asked in
 // a soldier on duty: he stands at his place and looks outward, walks over to the next man, and now and then the two change places
 guard:{every:45,when:()=>1,find:n=>{const s=n.spot??={x:n.home[0],z:n.home[1]},g={face:s.face??outward(n,s),stay:R(25,60)};return far(n,s)<1?{...g,stand:1}:{...g,x:s.x,z:s.z}}},
 patrol:{every:110,when:(n,W)=>W.night?1.4:1,find:n=>{const l=crowd.filter(o=>o!==n&&n.post&&o.post===n.post&&o.spot&&o.goal?.do==='guard'&&far(o,n)<45),o=l[Math.random()*l.length|0];
   if(o){const q=M.beside(n,o,1.3);return q&&{...q,stay:R(5,9),mate:o}}
   const s=n.spot||{x:n.x,z:n.z};for(let k=0;k<6;k++){const a=R(0,TAU),d=R(6,16),x=s.x+cos(a)*d,z=s.z+sin(a)*d;if(M.standing(x,z,n.y)!=null&&M.reach(n,x,z))return {x,z,face:outward(n,{x,z}),stay:R(4,9)}}return null},
  there:(n,g)=>{const o=g.mate;n.mind.need.guard=1;if(!o||far(n,o)>2.4||o.talk||o.goal?.do!=='guard')return;n.chat=o.chat=g.stay;n.buddy=o;o.buddy=n;if(Math.random()<.4){[n.spot,o.spot]=[o.spot,n.spot];M.quit(o);o.wait=g.stay;M.of(o).need.guard=1;M.tell(n,'relieve')}}},
 stroll:{every:40,when:()=>.6,find:n=>{if(n.path){const v=n.path[n.index];return {x:v[0],z:v[1],step:1,stay:R(1,4)}} // someone on his way keeps to it
   for(let k=0;k<6;k++){const a=R(0,TAU),d=R(7,24);let x=n.home[0]+cos(a)*d,z=n.home[1]+sin(a)*d;if(n.kind==='priest'&&(abs(x)>21||z<7||z>30))continue;if(n.kind==='traveler'&&n.home[1]>350)x=roadEast(z)+R(-2,2);if(M.standing(x,z,n.y)!=null&&M.reach(n,x,z))return {x,z,stay:R(1.5,5)}}return null},
  there:(n,g)=>{if(g.step&&n.path)n.index=(n.index+1)%n.path.length}},
});
const me=()=>M.me;
// away from the middle of the post: a guard has his fellows behind him
const outward=(n,s)=>{let x=0,z=0,k=0;for(const o of crowd)if(n.post&&o.post===n.post&&o.spot){x+=o.spot.x;z+=o.spot.z;k++}x=s.x-x/(k||1);z=s.z-z/(k||1);return hypot(x,z)>.5?atan2(x,-z):n.angle};
// a guard and the player: his eyes follow whoever comes near. Who comes armed, at a run or in the dark is stopped once by one man of the post, and who lingers is sent on
const guard=(n,m,W,d)=>{const E=M.me,q=n.post||n,g=n.goal,arms=!!window.__gear?.armed?.(),near=!window.__flight?.on&&abs(p.y-n.y)<2.5&&d<(arms||W.night||E.fast?10:6),face=atan2(E.x-n.x,n.z-E.z);
 if(g?.here&&(g.do==='guard'||g.do==='halt')){g.out??=g.face;g.face=near?face:g.out}
 if(!near||g?.do==='arms'||n.chat){n.linger=0;return}
 if((arms||W.night||E.fast)&&d<8&&!((q.warned||0)>time)){q.warned=time+90;const k=min(1,2.6/max(d,.1)),x=E.x+(n.x-E.x)*k,z=E.z+(n.z-E.z)*k;
  if(d<3||!M.go(n,{do:'halt',x,z,face,run:1.9,stay:6}))M.go0(n,{do:'halt',face,stay:6});m.need.guard=1;
  toast(E.fast?'החייל: עצור! לאן אתה ממהר?':W.night?'החייל: עצור. מי הולך בחושך?':'החייל: עצור. אני רואה שאתה חמוש.');return}
 n.linger=d<3.5&&E.sp<.2?(n.linger||0)+.4:0;if(n.linger>20&&!((q.sent||0)>time)){q.sent=time+120;n.linger=0;n.grace=1;toast('החייל: אל תעמוד כאן. המשך בדרכך.')}};
// what people far off set out for. What they do there cannot be seen from afar, so only wishes that lead somewhere, or turn to prayer
const ABROAD=new Set(['water','buy','errand','home','alms','pray']);
M.abroad=n=>M.next(n,ABROAD);
M.keeps=n=>!!n.goal&&!n.goal.with&&ABROAD.has(n.goal.do); // goes on with it when the player leaves
// ---------- answers to what happens ----------
const flee=(n,x,z,d,run,why)=>{const a=atan2(n.z-z,n.x-x);for(const o of [0,.5,-.5,1,-1,1.5,-1.5]){const X=n.x+cos(a+o)*d,Z=n.z+sin(a+o)*d;if(M.standing(X,Z,n.y)==null)continue;if(M.go(n,{do:why,x:X,z:Z,run,stay:R(2,4),face:atan2(x-X,Z-z)}))return true}return false};
M.flee=flee;
M.react=(n,m,K,W,d)=>{
 const E=M.me,P=M.wishes,busy=n.talk>0||n===speaking;if(busy)return;
 const moving=n.leaving||n.coming,settled=!moving&&(n.role||n.gather||n.beggar||n.kind==='merchant'||n.post);
 // a horse at a trot, or a runner, straight at him: out of the way first, then a look after the rider
 if(d<22&&m.scared<time){const s=M.inPath(n,E.riding?2.4:1.3,E.riding?2.1:1.1);if(s&&!settled){m.scared=time+3;n.chat=0;
   for(const q of [s,-s])for(const w of [2.6,1.7])if(M.go(n,{do:'aside',x:n.x-E.hz*q*w,z:n.z+E.hx*q*w,run:2.6,stay:R(2,3.5),face:atan2(E.x-n.x,n.z-E.z),after:1}))return}}
 if(n.goal?.do==='aside'&&n.goal.here){n.goal.face=atan2(E.x-n.x,n.z-E.z);if(E.riding&&d<9&&m.bold>.55&&n.grace<=0)n.grace=.6;return}
 for(const a of M.alarms){const r=hypot(n.x-a.x,n.z-a.z);if(r>a.r||m.heard===a)continue;m.heard=a;
  if(a.what==='horn'){if(!n.goal?.run&&!settled){const [x,z]=holy(n);if(folkOf(n)==='jew')M.go0(n,{do:'listen',face:atan2(x-n.x,n.z-z),stay:R(3,6)})}continue}
  if(n.kind==='soldier'){if((a.men=(a.men||0)+1)>2){M.go0(n,{do:'watch',face:atan2(a.x-n.x,n.z-a.z),stay:6});continue}m.need.guard=1;M.go(n,{do:'arms',x:n.x+(a.x-n.x)*.5,z:n.z+(a.z-n.z)*.5,run:2.4,stay:8,face:atan2(a.x-n.x,n.z-a.z)});return}
  if(n.group==='beggar'||n.role||n.coming)continue;n.chat=0;m.scared=time+6;flee(n,a.x,a.z,a.r*.8+R(0,4),R(2.4,3.1),'flee');return}
 if(!moving&&(n.group==='beggar'||n.group==='publican')){const o=n.buyer&&n.till>time?n.buyer:d<5?p:round(n,5,o=>!o.beggar&&!o.kid&&o.kind!=='soldier');
  n.goal=o?{do:'beg',here:true,face:atan2(o.x-n.x,n.z-o.z)}:null;n.home0=n.group==='beggar'?{sit:0}:undefined;n.house=n.group==='beggar'?(o?{sit:0,act:'beg'}:n.home0):undefined;return}
 if(n.kind==='merchant'&&!n.role&&!moving){if(n.chat||n.goal?.do==='rest'&&d>6)return; // the seller turns to whoever stops or passes, and calls out now and then
  const o=n.buyer&&n.till>time?n.buyer:d<4.5&&!E.riding?p:round(n,4.5,o=>o.kind!=='merchant'&&!o.beggar);if(o&&marketOpen()){if(n.goal?.do==='rest'){M.quit(n);n.wait=1}n.goal={do:'sell',here:true,face:atan2(o.x-n.x,n.z-o.z)};if(n.grace<=0&&Math.random()<.05)n.grace=1.1}else if(n.goal?.do==='sell')n.goal=null;return}
 if(n.kind==='soldier'){guard(n,m,W,d);return}
 if(settled)return;
 if(n.kid&&d<14&&E.fast&&!n.run){flee(n,E.x,E.z,6,2.8,'flee');return}
 if(!(m.tried>time)&&(n.leaving&&n.goal?.do!=='home'||W.rain>.45&&n.goal&&n.goal.do!=='home'&&P.home&&K?.home)){if(!n.goal?.run)M.of(n).need.home=9,M.quit(n),n.tx=undefined,n.wait=min(n.wait,.8);return}
 // people keep clear of the soldiers of Rome
 if(!n.goal?.with&&n.kind!=='priest'&&folkOf(n)==='jew'&&!n.run){const s=round(n,2.4,o=>o.kind==='soldier');if(s)flee(n,s.x,s.z,4,0,'keep off')}
};
// something done on the spot
M.go0=(n,g)=>{if(n.goal?.do===g.do){n.goal.face=g.face;n.wait=max(n.wait,g.stay);return}M.quit(n);n.goal=g;n.tx=undefined;n.goal.here=true;n.wait=g.stay;M.tell(n,g.do)};
// a traveller on the road goes where the road goes
M.bound=n=>{const G=n.rd,[x,,z]=G[n.sg>0?G.length-1:0];if(hypot(x,z)<1000)return 'ירושלים';let best=null,b=3000;for(const s of landVillages()){if(s.hamlet&&!s.named||s.id==='temple')continue;const [u,v]=landGame(s.lat,s.lon),d=hypot(u-x,v-z)+(s.houses?0:1500);if(d<b){b=d;best=s}}return best&&best.he.split(/[,(]/)[0].replace(/^תל | העתיקה$/g,'').trim()};
// what a person would answer to "where are you going?"
const SAY={water:'אני הולך לבאר לשאוב מים.',buy:'אני קונה משהו לבית. המוכר הזה הוגן.',talk:'עצרתי לדבר עם שכן.',shade:'חם היום. ישבתי רגע בצל.',eat:'אני אוכל פת לחם, ואחר כך ממשיך.',pray:'זו שעת התפילה.',alms:'נתתי פרוטה לעני שיושב שם.',home:'אני חוזר הביתה.',errand:'אני הולך לבית של קרוב משפחה.',work:'יש עוד הרבה עבודה עד השקיעה.',play:'אנחנו משחקים תופסת!',follow:'רציתי לראות מי אתה.',herd:'אני מעביר את העדר למרעה טוב יותר.',aside:'כמעט דרסת אותי עם הסוס!',flee:'ברחתי. שמעתי שם קטטה.',guard:'זה המקום שלי עד חילוף המשמר.',patrol:'אני עובר בין אנשי המשמר.',halt:'קודם תגיד מי אתה.',arms:'שמענו חרב. תתרחק מכאן.'};
const SHE={water:'אני הולכת לבאר לשאוב מים.',buy:'אני קונה משהו לבית. המוכר הזה הוגן.',talk:'עצרתי לדבר עם שכנה.',eat:'אני אוכלת פת לחם, ואחר כך ממשיכה.',alms:'נתתי פרוטה לעני שיושב שם.',home:'אני חוזרת הביתה.',errand:'אני הולכת לבית של קרובת משפחה.'};
M.say=n=>{const d=n.goal?.do;if(!d&&n.rd){const t=M.bound(n);return t&&['אני בדרך','ל'+t+'.']}return d?lady(n)&&SHE[d]||SAY[d]||null:null};
}

// mind.js: what every person and every animal wants, notices and decides. One shared part for every place in the game.
//   The far crowd (throng.js) thinks with the same mind: whoever walks to a door far away still walks to it when the player comes near.
//   The mind never moves a body. It writes n.goal = {do, x, z, stay, face, house, run}; the mover takes the steps (crowd.js, throng.js,
//   town-life.js) and calls __mind.arrive(n) at the end of the way.
//   A new sort of person is one line in PEOPLE, a new wish one entry in WISHES (mind-people.js). Animals are in mind-beasts.js.
//   Wells, doors and shade are found from what each place already reports (__villageKit, __doorways); more with __mind.place(kind, x, z).
//   __mind.alarm(x, z, r, what) tells everyone within r metres that something happened.
//   __mind.log = [] starts a record of decisions, for tests.
const __mind=window.__mind=(()=>{
const M={kinds:{},wishes:{},alarms:[],log:null,cost:0},R=(a,b)=>a+(b-a)*Math.random(),far=(a,b)=>hypot(a.x-b.x,a.z-b.z);
// ---------- the hour: what everyone knows ----------
const W=M.world={at:-9};
function look(){
 if(time-W.at<1&&time>=W.at)return W;
 const m=hour*60,sab=sabbathNow(),mo=cal.m,noon=times.noon,sun=light.sun;
 W.at=time;W.m=m;W.sab=sab;W.night=(solar?.alt??5)<-6;W.day=m>times.rise&&m<times.set;
 W.dusk=m>times.set-25&&m<times.set+60;W.erev=calWeekday()===5&&m>times.set-150&&m<times.set;W.morning=m>times.rise-20&&m<times.rise+150;
 W.rain=window.__raining||0;W.heat=W.rain?0:[.25,.5,.8,1,1,.8,.45,.15,0,0,0,.1,.1][mo]*max(0,1-abs(m-noon-60)/210);
 W.prayer=gatherOn('tamid');W.fast=mo===6&&cal.d===10||mo===4&&cal.d===9;W.sx=sun[0];W.sz=sun[2];W.sy=sun[1];
 return W
}
// ---------- places ----------
let spots=[],spotKey='',own=[];
M.place=(kind,x,z,o)=>{own.push({kind,x,z,...o});spotKey=''};
const side=(d,k)=>{const l=hypot(d.nx,d.nz)||1;return {kind:'door',x:d.x+d.nx/l*k,z:d.z+d.nz/l*k,y:d.y,face:atan2(-d.nx,d.nz)}}; // where one stands before the threshold
function places(){ // what lies within 260 m, listed again after 60 m or when a new place is built
 const K=window.__villageKit||{},D=window.__doorways||[],key=round(p.x/60)+','+round(p.z/60)+','+Object.keys(K).length+','+D.length+','+own.length;
 if(key===spotKey)return spots;spotKey=key;spots=[];
 const near=(x,z)=>abs(x-p.x)<260&&abs(z-p.z)<260,put=s=>{if(near(s.x,s.z))spots.push(s)};
 for(const s of own)put(s);
 for(const d of D)if(near(d[0],d[2]))put(side({x:d[0],y:d[1],z:d[2],nx:d[5],nz:d[6]},.5));
 for(const id in K){const k=K[id];
  for(const d of k.doors||[])if(near(d.x,d.z))put(side(d,.5));
  for(const c of k.comps||[])if(c.gate)put({kind:'door',x:c.gate[0],z:c.gate[1],face:c.gate[2]??atan2(c.x-c.gate[0],c.gate[1]-c.z)});
  for(const w of k.wells||[])put({kind:'well',x:w[0],z:w[1],ring:1.35})}
 return spots
}
// the nearest free place of a kind that can be walked to
M.nearest=(n,kind,reach,ok)=>{let best=null,b=reach;for(const s of places()){if(s.kind!==kind||s.no>1||s.by&&s.by!==n&&s.till>time)continue;const d=far(s,n);if(d<b&&(!ok||ok(s))){b=d;best=s}}return best};
// any place of a kind between two distances, not always the same one
M.some=(n,kind,a,b,ok)=>{const l=places().filter(s=>s.kind===kind&&!(s.no>1)&&far(s,n)>a&&far(s,n)<b);for(let i=0;i<4&&l.length;i++){const s=l[Math.random()*l.length|0];if(!ok||ok(s))return s}return null};
const standing=(x,z,y,r=.4)=>{const h=height(x,z,y);return h!=null&&abs(h-y)<1.6&&__way.free(x,z,h,min(r,.3),null)?h:null};
M.standing=standing;
// is there room to stand at a known place, on its own ground (towns climb hills)
M.room=(s,n)=>standing(s.x,s.z,s.y??height(s.x,s.z,n.y),.3)!=null;
// a free spot round something, the side nearest to the comer first
M.beside=(n,s,r)=>{const a=atan2(n.z-s.z,n.x-s.x);for(const o of [0,.6,-.6,1.2,-1.2,1.9,-1.9,3.1]){const x=s.x+cos(a+o)*r,z=s.z+sin(a+o)*r;if(M.room({x,z},n))return {x,z,face:atan2(s.x-x,z-s.z)}}return null};
// shade: a wall must stand between the spot and the sun, close by. The one who rests has the wall behind.
M.shade=(n,reach)=>{const l=hypot(W.sx,W.sz);if(W.sy<.05||l<.1)return null;const ux=W.sx/l,uz=W.sz/l;
 for(let i=0;i<10;i++){const a=R(0,TAU),d=R(2,reach),x=n.x+cos(a)*d,z=n.z+sin(a)*d;if(standing(x,z,n.y)==null)continue;
  for(let k=.5;k<4;k+=.45){const u=x+ux*k,v=z+uz*k,h=height(u,v,n.y);if(valid(u,v,h,.36))continue;const e=max(0,k-.62),X=x+ux*e,Z=z+uz*e;if(standing(X,Z,n.y)!=null&&M.reach(n,X,Z))return {x:X,z:Z,face:atan2(-ux,uz)};break}}
 return null};
M.reach=(n,x,z)=>__way.line([n.x,n.z],[x,z],.26,n.y);
// ---------- what goes on round a body ----------
M.alarm=(x,z,r,what,o)=>{M.alarms.push({x,z,r,what,till:time+3,...o});if(M.alarms.length>12)M.alarms.shift()};
let armed=0;
// the player as others see him: where he is going to be, and whether he is a danger
const me=M.me={};
function watch(){
 me.x=p.x;me.z=p.z;me.sp=p.pace||0;me.hx=sin(p.heading);me.hz=-cos(p.heading);me.fast=p.riding?me.sp>3:me.sp>3.2;me.riding=p.riding;
 const hit=!!p.strike;if(hit&&!armed)M.alarm(p.x,p.z,14,'blade');armed=hit;
 while(M.alarms.length&&M.alarms[0].till<time)M.alarms.shift()
}
// is someone in the way of the rider or the runner, and to which side is it shorter to step
M.inPath=(n,ahead,wide)=>{if(!me.fast)return 0;const dx=n.x-me.x,dz=n.z-me.z,a=dx*me.hx+dz*me.hz,o=dz*me.hx-dx*me.hz;return a>-.5&&a<me.sp*ahead&&abs(o)<wide?(o>0?1:-1):0};
// ---------- thinking ----------
const kindOf=n=>n.mindKind||(n.shepherd?'shepherd':n.kid?'kid':n.group&&M.kinds[n.group]?n.group:M.kinds[n.kind]?n.kind:'local');
M.of=n=>{let m=n.mind;const k=kindOf(n);if(!m||m.kind!==k){
  m=n.mind={kind:k,need:{},at:time-R(20,90),next:0,scared:0,done:{}};for(const w in M.wishes)m.need[w]=Math.random();m.bold=Math.random()}
 return m};
M.tell=(n,what)=>{if(M.log&&M.log.length<5000)M.log.push([round(time*10)/10,n.id,n.mind?.kind||'',what])};
// set out for a place. The way there is a straight line, or the legs that way.js finds; while they are sought one stands and thinks
M.go=(n,g)=>{
 const set=way=>{n.way=way;n.tx=g.x;n.tz=g.z;n.wait=0;n.run=g.run||0;M.tell(n,g.do)};
 if(M.reach(n,g.x,g.z)){M.quit(n);n.goal=g;set(null);return true}
 if(g.run||!__way.ask([n.x,n.z,n.y],[g.x,g.z],.27,q=>{if(n.goal!==g||n.tx!==undefined||n.inside)return;if(q)set({x:g.x,z:g.z,p:q});else{M.lost(g);M.fail(n);n.wait=.3}},far(n,p)<14))return false;
 M.quit(n);n.goal=g;n.tx=undefined;n.wait=5;return true};
// nobody could get there twice: the place is left alone
M.lost=g=>{const s=spots.find(s=>s.x===g.x&&s.z===g.z)||g.spot;if(s)s.no=(s.no||0)+1};
M.quit=n=>{const g=n.goal;if(g?.spot&&g.spot.by===n)g.spot.by=null;if(g?.with?.goal?.with===n){g.with.wait=min(g.with.wait,.6)}n.goal=null;n.way=null;n.house=n.home0;n.run=0};
M.fail=n=>{const g=n.goal;n.coming=0;if(!g)return;if(g.do==='home'&&n.mind)(n.mind.shut??=new Set()).add(g.x); // that door cannot be reached: another one next time
 M.tell(n,'gave up '+g.do);if(n.mind)n.mind.need[g.do]=0;M.quit(n)}; // could not get there: it is let go for a while
// at the end of the way: turn, take the pose, stay as long as the thing takes
M.arrive=n=>{const g=n.goal;if(!g)return false;if(g.do==='post')n.coming=0;g.here=true;n.run=0;n.wait=g.stay;if(g.house)n.house=g.house;const w=M.wishes[g.do];if(w){n.mind.need[g.do]=0;if(w.there)w.there(n,g)}return true};
// one who has a place of his own (a stall, a seat among the listeners) and is in it
M.fixed=n=>!!(n.role||n.gather)&&!n.leaving&&!n.coming;
// when nothing is being done: weigh every wish of this sort of person by how strong it is now, and take the strongest that can be carried out
// among: only these wishes (the far crowd)
M.next=(n,among)=>{
 const m=M.of(n),K=M.kinds[m.kind];if(!K||M.fixed(n)||n.combat||n.cv||n.courier||n.visitor)return false;
 look();M.quit(n);const dh=min(90,time-m.at);m.at=time;
 if(n.coming){n.coming=0;if(far(n,{x:n.home[0],z:n.home[1]})>.5&&M.go(n,{do:'post',x:n.home[0],z:n.home[1],stay:.2})){n.coming=1;return true}return false} // back to the stall or the bench
 if(n.leaving){const g=M.wishes.home.find(n,W,m);if(g&&M.go(n,Object.assign(g,{do:'home'})))return true;m.tried=time+6} // no way in: he walks on and looks again
 const list=[];for(const w in K){const q=M.wishes[w];if(!q||among&&!among.has(w))continue;m.need[w]=min(1,(m.need[w]??.5)+dh/q.every);const s=m.need[w]*K[w]*(q.when?q.when(n,W,m):1)*R(.75,1.25);if(s>.12)list.push([s,w])}
 list.sort((a,b)=>b[0]-a[0]);
 for(let i=0;i<list.length&&i<3;i++){const w=list[i][1],g=M.wishes[w].find(n,W,m);if(g){g.do=w;if(g.stand){M.quit(n);n.goal=g;n.tx=undefined;M.arrive(n);M.tell(n,w);return true}if(M.go(n,g))return true}m.need[w]*=.4}
 return false};
// a look round, two or three times a second, for those who are near the player: danger first, then whoever passes by
M.sense=(n,d)=>{
 const m=n.mind||M.of(n);if(m.next>time||n.combat||n.cv||n.gather&&d>9)return;m.next=time+R(.28,.5)*(d>30?2.5:1);const t0=M.timing?performance.now():0;look();
 const K=M.kinds[m.kind],r=M.react?.(n,m,K,W,d);if(M.timing)M.cost+=performance.now()-t0;return r};
let age=0,was=[0,0,0];const slow=matchMedia('(pointer: coarse)').matches; // milliseconds a step for finding ways
M.step=()=>{__way.think(slow?.7:1.2);const h=abs(hour-was[2]);if(window.__arriving||hypot(p.x-was[0],p.z-was[1])>25||min(h,24-h)>.1)age++;was=[p.x,p.z,hour];watch();if(time-(M.lastBeat||0)>4){M.lastBeat=time;places()}};
// ---------- coming and going: nobody fades out in the open. Who has finished goes in at a door, who begins comes out of one ----------
const seen=n=>{const dx=n.x-p.x,dz=n.z-p.z,d=hypot(dx,dz);return d<75&&(d<9||dx*sin(yaw)-dz*cos(yaw)>-4)};
M.gone=n=>!!n.inside||n.out===1||!seen(n); // may be taken out of the world: nobody will see it
M.duty=(n,on)=>{
 if(n.combat)return on; // fighters, people of a mission and the family at home are led by others
 if(n.age!==age){n.age=age;n.inside=n.leaving=n.coming=0;n.out=on||n.thr?0:1;if(on||!n.thr)return on} // the player has come from elsewhere, or hours have passed: everyone is where he should be
 if(n.inside){if(n.inside>time||!on)return false;n.inside=0;n.goal=null;n.wait=R(.2,1);return true}
 if(on){
  if(n.out===1){ // begins now: from a door near by, or where nobody looks
   if(seen(n)){const s=M.nearest(n,'door',45);if(!s||far(s,p)<2){if(far(n,p)<60)return false}else{n.home1??=[n.x,n.z];n.x=s.x;n.z=s.z;n.y=n.visualY=height(s.x,s.z,s.y??n.y);n.angle=s.face+PI;n.tx=undefined;n.wait=R(0,3);n.coming=n.role||n.gather||n.kind==='merchant'?1:0}}
   }
  n.out=0;
  n.leaving=0;return true}
 if(n.out!==0||n.festival||!seen(n)){n.out=1;n.leaving=0;return false}
 if(!n.leaving){n.leaving=time+45;M.quit(n);n.tx=undefined;n.wait=R(0,2);M.of(n).need.home=9}
 if(n.leaving+30<time&&far(n,p)>60){n.out=1;n.leaving=0;return false} // no door was found: out of sight will do
 return true};
M.enter=(n,s)=>{n.inside=time+s;n.house=n.home0;n.goal=null;n.tx=undefined;n.vx=n.vz=0;M.tell(n,'inside')};
M.R=R;M.far=far;M.look=look;M.places=places;
return M})();

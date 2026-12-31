function mapGround(ctx){
 ctx.fillStyle='#d8c194';ctx.fillRect(-1200,-720,3000,2080);
 { // painted hillshade of the whole sheet, light from the north-west as on old survey maps; one pixel per 12 m, smoothed up
  const H=(x,z)=>{try{return z<125?cityHeight(x,z):hillFormula(x,z)}catch(e){return 0}};
  const c=document.createElement('canvas');c.width=250;c.height=174;const g=c.getContext('2d'),d=g.createImageData(250,174);
  for(let j=0;j<174;j++)for(let i=0;i<250;i++){
   const x=-(-720+j*12),z=-1200+i*12,h=H(x,z),sl=((H(x,z+6)-h)-(H(x+6,z)-h))/6*0.7,o=(j*250+i)*4;
   if(!isFinite(sl))continue;
   if(sl>0){d.data[o]=255;d.data[o+1]=241;d.data[o+2]=206;d.data[o+3]=min(.42,sl*.9)*255}else{d.data[o]=92;d.data[o+1]=62;d.data[o+2]=30;d.data[o+3]=min(.38,-sl*.8)*255}
  }
  g.putImageData(d,0,0);ctx.imageSmoothingEnabled=true;ctx.drawImage(c,-1200,-720,3000,2088)
 }
 drawElevations(ctx);
 ctx.fillStyle='#efdcaf';ctx.beginPath();for(let [u,v] of [[-983,-327],[160,-327],[125,939],[-320,939],[-320,540],[-983,540]])ctx.lineTo(u,v);ctx.fill();
 ctx.fillStyle='#fae7be';ctx.fillRect(-155,-214,280,484);
 ctx.lineWidth=12;ctx.strokeStyle='#76613988';ctx.beginPath();ctx.moveTo(333,-327);ctx.lineTo(333,939);ctx.stroke();
 for(let [width,c] of [[12,'#94663f'],[7,'#fff0bf']]){
  ctx.lineWidth=width;ctx.strokeStyle=c;ctx.beginPath();
  for(let j=125;j<=1550;j+=2)ctx.lineTo(j,-roadEast(j));ctx.stroke()
 }
 for(let z=440;z<1535;z+=13){
   let x=roadEast(z)+(21+19*cos(.7*z))*(z%2?1:-1);
   ctx.fillStyle='#76824783';ctx.beginPath();ctx.arc(z,-x,7,0,TAU);ctx.fill()
 }
 // Buildings drawn like an illustrated survey: a soft cast shadow, a warm wash per roof, an ink outline.
 for(let [x,z,w,d,type]of mapped){ctx.fillStyle='rgba(60,38,16,.22)';ctx.fillRect(z-d*.5+2.2,-x-w*.5+2.2,d,w)}
 for(let [x,z,w,d,type]of mapped){
  const k=(abs(sin(x*12.9898+z*78.233))*43758.5)%1;
  ctx.fillStyle=type==='house'?['#cfae82','#c49f73','#d6b98f','#bf9a6c'][(k*4)|0]:{tower:'#8a6440',keep:'#b08353',wall:'#94704a',pool:'#5d8e8a',court:'#e6cfa2',altar:'#b88a52'}[type];
  ctx.fillRect(z-d*.5,-x-w*.5,d,w);
  if(type==='court'){ctx.fillStyle='#f2e0b8';ctx.fillRect(z-d*.5+3,-x-w*.5+3,d-6,w-6)}
  if(type==='pool'){ctx.fillStyle='rgba(220,240,232,.35)';ctx.fillRect(z-d*.5+1.5,-x-w*.5+1.5,d-3,2)}
  ctx.lineWidth=type==='house'?.8:1.6;ctx.strokeStyle=type==='house'?'#5a3b1d70':'#4a2e14b0';ctx.strokeRect(z-d*.5,-x-w*.5,d,w)
 }
 ctx.fillStyle='#a77138';ctx.beginPath();ctx.lineWidth=8.1;ctx.strokeStyle='#a77138';for(let x=-876;x<=-270;x+=2)ctx.lineTo(pilgrimZ(x),-x);ctx.stroke();ctx.fillRect(-40,-17,43,34);
 ctx.fillStyle='#edc18a';ctx.fillRect(-30,-6,30,12)
}
let atlas,mapArea='all';
const mapDensity=safeView?.34:portable?.5:1;
const mapAreas={all:[300,310,2700],town:[-396,313,1970],mount:[82,49,700],east:[952,140,1530]};
for(const name of Object.keys(mapAreas)){
 $('area-'+name).onclick=()=>{mapArea=name;paintMap()}
}
// The whole land of Judea and Samaria, over a real hillshade (Copernicus DEM).
var landRose=new Image();landRose.onerror=()=>{console.warn('picture not loaded','ui/rosette.webp');window.__faults?.note('picture not loaded: ui/rosette.webp')};landRose.src='ui/rosette.webp';
const landRelief=new Image();landRelief.onerror=()=>{console.warn('picture not loaded','relief.jpg');window.__faults?.note('picture not loaded: relief.jpg')};landRelief.src='relief.jpg';landRelief.onload=()=>{if(mapArea==='land'&&!$('chart').hidden)paintMap()};
$('area-land').onclick=()=>{mapArea='land';paintMap()};
const landPlaces=[
 ['ירושלים',31.778,35.235,3],['בית לחם',31.704,35.207,2],['הרודיון',31.666,35.241,2],['חברון',31.524,35.11,2],
 ['יריחו',31.857,35.444,2],['קומראן',31.741,35.459,1],['עין גדי',31.461,35.392,1],['מצדה',31.316,35.354,2],
 ['אמאוס',31.839,34.989,1],['לוד',31.951,34.889,1],['יפו',32.054,34.752,2],['קיסריה',32.5,34.892,2],
 ['סבסטיה · שומרון',32.276,35.197,2],['שכם',32.213,35.282,2],['בית אל',31.927,35.238,1],['גבעון',31.847,35.185,1],
 ['בית חורון',31.885,35.124,1],['גופנה',31.958,35.213,1],['מודיעין',31.931,34.987,1],['בית שמש',31.751,34.976,1],
 ['לכיש',31.565,34.849,1],['אנטיפטריס',32.105,34.93,1]];
const landRoads=[['ירושלים','בית חורון','גבעון','לוד','יפו'],['ירושלים','יריחו'],['ירושלים','בית לחם','חברון'],
 ['ירושלים','גבעון','בית אל','גופנה','שכם','סבסטיה · שומרון'],['לוד','אנטיפטריס','קיסריה'],['יריחו','קומראן','עין גדי','מצדה'],['ירושלים','אמאוס','לוד']];
// Every 66 CE site from land/sites.json that is not already one of the named places above.
let landExtraCache=null;
function landExtras(){
 const L=window.__landSites;if(!L)return [];if(landExtraCache)return landExtraCache;
 return landExtraCache=landVillages().filter(s=>!s.hamlet||s.named).filter(s=>s.id!=='temple'&&!landPlaces.some(([,la,lo])=>hypot((la-s.lat)*111,(lo-s.lon)*94.4)<2.5)).map(s=>[s.he,s.lat,s.lon,0,s]);
}
const allLandPlaces=()=>landPlaces.concat(landExtras());
function landNote(name){const s=landVillages().filter(s=>!s.hamlet||s.named).find(s=>s.he===name||s.he.startsWith(name)||name.startsWith(s.he));if(!s)return '';const h=siteHolder(s.id);return (h?h.people_he+' ('+calShort()+')':s.people_he)+' · '+s.note66}
// Places with real terrain loaded around them can be reached by tapping them on the land map.
const landGame=(la,lo)=>[6+(la-31.7781)*111000,25+(lo-35.2354)*94370];
function landReachable(la,lo){
 const m=window.__regions&&window.__regions.meta;if(!m)return false;
 const x=(lo-35.2354)*94370,z=-(la-31.7781)*111000,T=m.tile.size_m;
 return x>=m.ix[0]*T+T&&x<=(m.ix[1]+1)*T-T&&z>=m.iz[0]*T+T&&z<=(m.iz[1]+1)*T-T;
}
let landHits=[],landTrip=0;
// Fog of war on the land map: 1 km cells the player has walked through, kept between visits.
const landSeen=new Set((()=>{try{return JSON.parse(localStorage.getItem('house.explored')||'[]')}catch{return []}})());
let exploredSave=0;
function markExplored(){
 const k=round(p.x/1000)+'_'+round(p.z/1000);
 if(!landSeen.has(k)){landSeen.add(k);clearTimeout(exploredSave);exploredSave=setTimeout(()=>{try{localStorage.setItem('house.explored',JSON.stringify([...landSeen]))}catch{}},2000)}
}
setInterval(()=>{if(typeof p!=='undefined')markExplored()},2000);
function travelLand(name,la,lo,keep){ // keep: [x, z, view] of a saved game
 if(name==='ירושלים'){visit(2);return}
 let [gx,gz]=landGame(la,lo);const trip=++landTrip;window.__arriveName=name;window.__keepSpot=keep&&hypot(p.x-gx,p.z-gz)>120?keep:null;
 if(name==='קיסריה'&&!keep&&hypot(gx-80192,gz+32335)<120){ // one always comes to Caesarea on the stage of its theatre
  const k=window.__villageKit?.theatre;if(k)[gx,gz]=k.arrive;
  if(k&&hypot(p.x-gx,p.z-gz)<120){if(panel.open)panel.close();dismount(false);p.x=gx;p.z=gz;p.y=height(gx,gz);yaw=p.heading=atan2(k.look[0]-gx,gz-k.look[1]);return}
  window.__arriveAt='theatre'}
 if(name==='מערת המכפלה'){gx-=34;yaw=p.heading=PI/2} // its wall has no gate, so one arrives in front of it
 if(typeof triggerTravelFade==='function')triggerTravelFade(name);
 stopTour();resetMotion();dismount(false);endChat();running=false;p.pace=0;
 p.x=gx;p.z=gz;p.y=height(gx,gz)+40;p.gait=0;if(first)changeView(false);distance=4.45;pitch=-.05;
 if(panel.open)panel.close();
 const t0=performance.now();
 (function settle(){
  if(trip!==landTrip)return;
  const h=window.__regions&&window.__regions.heightAt(p.x,p.z);
  if(h!=null){p.y=height(p.x,p.z);updatePlace();paintHUD();toast(name+(landNote(name)?' · '+landNote(name):''));
   freeSpot();faceOpen();return}
  if(performance.now()-t0<120000)setTimeout(settle,150);
 })();
}
$('cityMap').addEventListener('click',e=>{
 if(mapArea!=='land')return;
 const c=e.currentTarget,r=c.getBoundingClientRect();
 const x=(e.clientX-r.left)*c.width/r.width/(portable?.5:1),y=(e.clientY-r.top)*c.height/r.height/(portable?.5:1);
 let best=null,bd=70;
 for(const h of landHits){const d=hypot(h[1]-x,h[2]-y);if(d<bd){bd=d;best=h}}
 if(best){if(window.jShowCard)jShowCard(best[0],best[3],best[4]);else travelLand(best[0],best[3],best[4])}
});
function paintLand(ctx){
 const W=2030,H=1375;
 const g=ctx.createRadialGradient(W/2,H/2,200,W/2,H/2,1300);g.addColorStop(0,'#f3e4c2');g.addColorStop(1,'#b99a66');
 ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // Fit the relief: show from the coast to beyond the Jordan.
 // Crop to Judea and Samaria: 31.25-32.45 N, 34.70-35.62 E.
 const N=32.45,S=31.25,Wl=34.7,E=35.62,sx=(Wl-34.6)/1.05*1303,sw=(E-Wl)/1.05*1303,sy=(32.6-N)/1.4*2048,sh=(N-S)/1.4*2048;
 const ih=H-60,iw=sw*ih/sh,ix=(W-iw)/2,iy=30;
 ctx.save();ctx.shadowColor='#2a1d0c88';ctx.shadowBlur=40;ctx.fillStyle='#000';ctx.fillRect(ix,iy,iw,ih);ctx.restore();
 if(landRelief.complete&&landRelief.naturalWidth){ctx.drawImage(landRelief,sx,sy,sw,sh,ix,iy,iw,ih);
  // tint the satellite-like relief into an inked, sepia sheet
  ctx.save();ctx.globalCompositeOperation='multiply';ctx.fillStyle='#ecd5a4';ctx.fillRect(ix,iy,iw,ih);
  ctx.globalCompositeOperation='soft-light';ctx.fillStyle='rgba(255,236,190,.55)';ctx.fillRect(ix,iy,iw,ih);
  ctx.globalCompositeOperation='screen';ctx.fillStyle='rgba(120,96,60,.35)';ctx.fillRect(ix,iy,iw,ih);ctx.restore()}
 
 { // fog: darkness everywhere except around walked cells and Jerusalem
  const fog=document.createElement('canvas');fog.width=iw;fog.height=ih;const f=fog.getContext('2d');
  f.fillStyle='rgba(58,42,22,.62)';f.fillRect(0,0,iw,ih);f.globalCompositeOperation='destination-out';
  const R=iw/((E-Wl)*94.4)*4.5,hole=(lat,lon)=>{const x=(lon-Wl)/(E-Wl)*iw,y=(N-lat)/(N-S)*ih,gr=f.createRadialGradient(x,y,R*.3,x,y,R);gr.addColorStop(0,'#000');gr.addColorStop(1,'#0000');f.fillStyle=gr;f.fillRect(x-R,y-R,2*R,2*R)};
  hole(31.778,35.235);for(const k of landSeen){const [a,b]=k.split('_').map(Number);hole(31.7781+(a*1000-6)/111000,35.2354+(b*1000-25)/94370)}
  ctx.drawImage(fog,ix,iy);
 }
 ctx.strokeStyle='#5b4220';ctx.lineWidth=6;ctx.strokeRect(ix,iy,iw,ih);ctx.strokeStyle='#e8cf98';ctx.lineWidth=2;ctx.strokeRect(ix-10,iy-10,iw+20,ih+20);
 const P=(lat,lon)=>[ix+(lon-Wl)/(E-Wl)*iw,iy+(N-lat)/(N-S)*ih];
 const at={};for(const [n,la,lo] of landPlaces)at[n]=P(la,lo);
 ctx.setLineDash([14,10]);ctx.lineWidth=4;ctx.strokeStyle='#6e2f12cc';ctx.lineCap='round';
 for(const r of landRoads){ctx.beginPath();for(const n of r)ctx.lineTo(...at[n]);ctx.stroke()}
 ctx.setLineDash([]);
 ctx.font='italic 600 34px Georgia,serif';ctx.fillStyle='#24506a';ctx.textAlign='center';
 {const [sx2,sy2]=P(31.86,34.717);ctx.save();ctx.translate(sx2,sy2);ctx.rotate(-PI/2);ctx.font='italic 700 30px Frank,Georgia,serif';ctx.fillText('הַיָּם הַגָּדוֹל',0,0);ctx.restore()}ctx.fillStyle='#e9f4f7';ctx.fillText('ים המלח',...P(31.62,35.5));
 ctx.direction='rtl';landHits=[];
 const seen=(la,lo)=>[...landSeen].some(k=>{const [a,b]=k.split('_').map(Number);return hypot((31.7781+(a*1000-6)/111000-la)*111,(35.2354+(b*1000-25)/94370-lo)*94.4)<5})||hypot((la-31.778)*111,(lo-35.235)*94.4)<5;
 // Labels in ink with a thin paper halo, placed beside their mark on whichever side is free.
 const used=[];
 const label=(n,x,y,r,font)=>{
  ctx.font=font;const w=ctx.measureText(n).width,h=parseInt(font.match(/(\d+)px/)[1]);
  for(const [dx,dy] of [[-r-10-w/2,h*.35],[r+10+w/2,h*.35],[0,-r-8],[0,r+h]]){
   const bx=[x+dx-w/2-3,y+dy-h,x+dx+w/2+3,y+dy+4];
   if(used.some(b=>bx[0]<b[2]&&bx[2]>b[0]&&bx[1]<b[3]&&bx[3]>b[1]))continue;
   used.push(bx);ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=h/6;ctx.strokeStyle='rgba(243,229,193,.82)';
   ctx.strokeText(n,x+dx,y+dy);ctx.fillStyle='#2a1a08';ctx.fillText(n,x+dx,y+dy);return true}
  return false};
 for(const [n,la,lo,rank] of landPlaces){
   const [x,y]=at[n],r=rank===3?13:rank===2?8:6;
   const go=n==='ירושלים'||landReachable(la,lo);
   if(go){landHits.push([n,x,y,la,lo]);ctx.beginPath();ctx.arc(x,y,r+6,0,TAU);ctx.lineWidth=2.5;ctx.strokeStyle='#b08a3e';ctx.stroke()}
   ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=rank===3?'#8E2F2A':'#3a2610';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#f3e5c1';ctx.stroke();
   label(n,x,y,r,(rank===3?'900 60px ':rank===2?'800 40px ':'700 32px ')+'Frank,Georgia,serif');
 }
 for(const [n,la,lo,rank] of landExtras()){ // smaller 66 CE sites; unexplored ones are a dashed question mark
   const [x,y]=P(la,lo),go=landReachable(la,lo);
   if(go)landHits.push([n,x,y,la,lo]);
   if(!seen(la,lo)){ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(x,y,9,0,TAU);ctx.lineWidth=1.6;ctx.strokeStyle='#3a2610aa';ctx.stroke();ctx.setLineDash([]);
    ctx.font='900 13px Frank,Georgia';ctx.fillStyle='#3a2610';ctx.textAlign='center';ctx.fillText('?',x,y+5);continue}
   ctx.beginPath();ctx.arc(x,y,4.5,0,TAU);ctx.fillStyle='#3a2610';ctx.fill();
   label(n,x,y,4.5,'600 27px Frank,Georgia,serif');
 }
 ctx.direction='ltr';ctx.textAlign='center';
 // Player: the game's Temple (6,25) sits at 31.7781 N 35.2354 E.
 const [px,py]=P(31.7781+(p.x-6)/111000,35.2354+(p.z-25)/94370);
 const t=performance.now()/600;ctx.beginPath();ctx.arc(px,py,22,0,TAU);ctx.fillStyle='#264B73';ctx.fill();ctx.strokeStyle='#fff3d6';ctx.lineWidth=5;ctx.stroke();ctx.beginPath();ctx.arc(px,py,30+6*sin(t),0,TAU);ctx.strokeStyle='rgba(142,47,42,.6)';ctx.lineWidth=3;ctx.stroke();
 // Scale bar (20 km) and north arrow.
 const km=iw/((E-Wl)*94.4);ctx.fillStyle='#2a1a08';ctx.fillRect(ix+iw+40,H-90,20*km,10);ctx.font='800 34px Frank,Georgia';ctx.textAlign='center';ctx.fillText('20 ק״מ',ix+iw+40+10*km,H-105);
 if(landRose.complete&&landRose.naturalWidth)ctx.drawImage(landRose,ix+iw+40,40,150,150);
 ctx.font='900 34px Frank,Georgia';ctx.textAlign='center';ctx.fillText('צפון',ix+iw+115,230);
 ctx.font='900 52px Frank,Georgia,serif';ctx.fillStyle='#2a1a08';ctx.textAlign='right';ctx.direction='rtl';
 ctx.fillText('ארץ יהודה',ix-40,90);ctx.font='600 30px David,Georgia,serif';ctx.fillStyle='#4a3418';ctx.fillText('יהודה ושומרון · שנת 66 לספירה',ix-40,150);ctx.fillText('תבליט אמיתי: Copernicus DEM',ix-40,190);
 if(landHits.length>1){ctx.font='700 30px Frank,Georgia,serif';ctx.fillStyle='#7a5512';ctx.fillText('טבעת זהב: לחצו לפרטים ולרכיבה',ix-40,260);ctx.fillStyle='#4a3418';ctx.fillText('? = מקום שעוד לא ביקרתם',ix-40,300)}
 { // legend
  const lx=ix-60,ly=H-330;ctx.font='800 32px Frank,Georgia';ctx.fillStyle='#2a1a08';ctx.fillText('מקרא',lx,ly);ctx.font='600 26px David,Georgia';
  const row=(y,t,draw)=>{draw(lx-14,y-9);ctx.fillStyle='#3a2610';ctx.fillText(t,lx-40,y)};
  row(ly+50,'עיר הבירה',(x,y)=>{ctx.beginPath();ctx.arc(x,y,11,0,TAU);ctx.fillStyle='#8E2F2A';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#f3e5c1';ctx.stroke()});
  row(ly+95,'עיר או מבצר',(x,y)=>{ctx.beginPath();ctx.arc(x,y,8,0,TAU);ctx.fillStyle='#3a2610';ctx.fill()});
  row(ly+140,'אפשר לרכוב לשם',(x,y)=>{ctx.beginPath();ctx.arc(x,y,11,0,TAU);ctx.lineWidth=2.5;ctx.strokeStyle='#b08a3e';ctx.stroke()});
  row(ly+185,'דרך ראשית',(x,y)=>{ctx.setLineDash([10,7]);ctx.lineWidth=4;ctx.strokeStyle='#6e2f12cc';ctx.beginPath();ctx.moveTo(x-18,y);ctx.lineTo(x+14,y);ctx.stroke();ctx.setLineDash([])});
  row(ly+230,'עוד לא נחקר',(x,y)=>{ctx.setLineDash([4,4]);ctx.beginPath();ctx.arc(x,y,9,0,TAU);ctx.lineWidth=1.6;ctx.strokeStyle='#3a2610';ctx.stroke();ctx.setLineDash([])});
 }
 ctx.direction='ltr';
}
function charts(){
 atlas=document.createElement('canvas');atlas.width=3000*mapDensity;atlas.height=2080*mapDensity;let g=atlas.getContext('2d');
 g.scale(mapDensity,mapDensity);g.translate(1200,720);mapGround(g);
 if(typeof createImageBitmap==='function'){
   const srcAtlas=atlas;
   createImageBitmap(srcAtlas).then(bmp=>{atlas=bmp;srcAtlas.width=1;srcAtlas.height=1}).catch(()=>{});
 }
 sites.forEach(([name,x,z],i)=>{
  let b=document.createElement('button');b.setAttribute('aria-label','מעבר אל '+name);b.innerHTML='<b></b>'+name;
  if(i===10)b.append(' · סיור חופשי');b.onclick=()=>visit(i);$('places').appendChild(b);
  let pin=document.createElement('button');pin.setAttribute('aria-label','סמן '+name);pin.dataset.name=name;pin.title=name;pin.innerHTML='<i></i><span>'+name+'</span>';

  pin.onclick=()=>visit(i);$('pins').appendChild(pin)
 })
}
function pointer(ctx,x,y,scale){
 ctx.save();ctx.translate(x,y);ctx.rotate(yaw-PI/2);ctx.scale(scale,scale);ctx.strokeStyle='#fff4c9';ctx.lineWidth=2.7;ctx.fillStyle='#0b5968';
 ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(13,13);ctx.lineTo(0,7);ctx.lineTo(-13,13);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()
}
// Old-paper finish: fibre grain multiplied over the sheet and a darkened, foxed edge.
let paperGrain=null;
function paperFinish(ctx){
 if(!paperGrain){
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),d=g.createImageData(256,256);
  let seed=7;const r=()=>(seed=(seed*16807)%2147483647)/2147483647;
  for(let i=0;i<d.data.length;i+=4){const v=232+r()*23;d.data[i]=v;d.data[i+1]=v-6;d.data[i+2]=v-18;d.data[i+3]=255}
  g.putImageData(d,0,0);g.strokeStyle='rgba(120,90,50,.08)';for(let i=0;i<70;i++){g.beginPath();const x=r()*256,y=r()*256;g.moveTo(x,y);g.lineTo(x+r()*30-15,y+r()*8-4);g.stroke()}
  paperGrain=ctx.createPattern(c,'repeat')
 }
 ctx.save();ctx.setTransform(portable?.5:1,0,0,portable?.5:1,0,0);
 ctx.globalCompositeOperation='multiply';ctx.fillStyle=paperGrain;ctx.fillRect(0,0,2030,1375);
 const v=ctx.createRadialGradient(1015,688,500,1015,688,1250);v.addColorStop(0,'rgba(255,255,255,0)');v.addColorStop(1,'rgba(120,80,35,.55)');
 ctx.fillStyle=v;ctx.fillRect(0,0,2030,1375);ctx.restore()
}
function paintMap(){
 paintSection();
 for(let id of ['pins','places'])Array.from($(id).children).forEach((el,i)=>el.classList.toggle('current',i===current));
 const mapCanvas=$('cityMap');
 const mw=portable?1015:2030,mh=portable?688:1375;
 if(mapCanvas.width!==mw||mapCanvas.height!==mh){mapCanvas.width=mw;mapCanvas.height=mh}
 let ctx=mapCanvas.getContext('2d');
 ctx.setTransform(portable?.5:1,0,0,portable?.5:1,0,0);
 $('area-land').setAttribute('aria-pressed',String(mapArea==='land'));
 if(mapArea==='land'){
  for(const name of Object.keys(mapAreas))$('area-'+name).setAttribute('aria-pressed','false');
  for(const el of $('pins').children)el.hidden=true;for(const el of $('places').children)el.hidden=false;
  paintLand(ctx);paperFinish(ctx);return
 }
 let [cx,cy,w]=mapAreas[mapArea],h=w*1375/2030,scale=2030/w;
 let left=cx-w/2,top=cy-h/2,x0=-left*scale,y0=-top*scale;
 for(const name of Object.keys(mapAreas))$('area-'+name).setAttribute('aria-pressed',String(name===mapArea));
 ctx.drawImage(atlas,(1200+left)*mapDensity,(720+top)*mapDensity,w*mapDensity,h*mapDensity,0,0,2030,1375);
 drawRoute(ctx,x0,y0,scale);storyMarker(ctx,x0,y0,scale);
 const pins=$('pins').children,places=$('places').children,marked=[];
 const size=max(224,$('mapFrame').clientWidth||350);
 // Give the current place and guide destinations priority in dense quarters.
 const order=[...new Set([current,1,32,33,35,37,39,41,45,47,49,50,51,11,14,22,31,29,30,6,8,18,12,13, ...sites.keys()])].filter(i=>sites[i]);
 for(let i of order){
   const [,x,z]=sites[i],U=(z-left)/w,V=(-x-top)/h;
   const out=U<0||U>1||V<0||V>1;
   const pin=pins[i];places[i].hidden=out;
   // label box in frame pixels: a dot with the name centred under it; skip any that would overlap
   const px=U*size,py=V*size*1375/2030,lw=sites[i][0].length*6.6+14,box=[px-lw/2,py-6,px+lw/2,py+24];
   pin.hidden=out||U<.03||U>.97||V<.04||V>.95||marked.some(b=>box[0]<b[2]&&box[2]>b[0]&&box[1]<b[3]&&box[3]>b[1]);
   if(!pin.hidden){
     pin.style.left=U*100+'%';pin.style.top=V*100+'%';marked.push(box)
   }
 }
 const m=w<900?80:200;
 ctx.fillStyle='#342816';ctx.fillRect(67,1296,m*scale,10);ctx.font='800 50px Frank,Georgia';ctx.textAlign='center';ctx.fillText(m+' מ׳',67+m*scale/2,1268);
 if(landRose.complete&&landRose.naturalWidth)ctx.drawImage(landRose,1830,40,150,150);ctx.font='900 38px Frank,Georgia';ctx.fillText('צפון',1905,232);
 pointer(ctx,x0+p.z*scale,y0-p.x*scale,3.35);
 paperFinish(ctx)

}

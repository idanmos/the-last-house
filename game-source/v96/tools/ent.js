// translate every composed string the game makes: walk missions, dialogs, maps in English and list what stays Hebrew
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const pg=await b.newPage({viewport:{width:1280,height:720}});pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.goto('http://localhost:8767/index.html?packs=0&notitle&lang=en',{waitUntil:'commit'});await pg.waitForFunction(()=>document.getElementById('load')?.hidden,null,{timeout:90000});
const r=await pg.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),H=/[א-ת]/,left=new Set(),scan=()=>{const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode())if(H.test(n.nodeValue)&&!n.parentNode.closest('script,style,[data-keep]'))left.add(n.nodeValue.trim().slice(0,120))};
 const T=[];const say=s=>{const t=__tr(s);if(H.test(t))left.add('TR '+t.slice(0,140));T.push(t)};
 for(let m=0;m<12;m++)for(const d of [1,9,15,16,21,29]){cal={m,d};say(calLabel());say(calShort())}
 for(const s of sites){for(const q of s)if(typeof q==='string')say(q);say('בדרך ל'+s[0]);say('מיקוד · '+s[0]+' · 120 מ׳')}
 for(const s of landVillages().filter(s=>!s.hamlet||s.named)){say(s.he);say('הגעתם · '+s.he);try{say(landNote(s.he))}catch(e){}}
 const btn=[...document.querySelectorAll('#panel button')].length;
 openPanel('chart');await W(800);for(const e of [...document.querySelectorAll('#jWorld .rb.s66')].slice(0,400)){e.onclick&&e.onclick();await W(0);const c=document.getElementById('jCard');if(c&&H.test(c.textContent))left.add('CARD '+c.textContent.slice(0,200))}
 for(const t of ['options','quests','journal','information'])openPanel(t),await W(300),scan();
 document.getElementById('codexBtn')?.click();await W(600);for(const b of document.querySelectorAll('.codex-tabs button')){b.click();await W(200);scan()}
 return {n:left.size,left:[...left].slice(0,60),miss:[...__langMiss].slice(0,60),sample:T.filter((_,i)=>i%37===0).slice(0,40)}});
console.log(JSON.stringify(r,null,1));await pg.screenshot({path:'ent.jpg',type:'jpeg'});await b.close()})()
